"""Coleta de sessão no aparelho para a validação da POC (issue #79).

Repete o método do M3 (docs/evidencias/telemetria-aparelho.md, seção 2): a cada intervalo,
lê os textos da tela do app com o uiautomator e, na mesma rodada, as leituras brutas do
sistema pelo adb (frequência de cada policy, temperatura e estado de carga da bateria e
status térmico). Cada chamada grava um cenário e acrescenta as linhas ao mesmo CSV.

Requisitos: Python 3.8 ou superior, adb no PATH (vem com o Android Studio, em
platform-tools) e o aparelho com depuração USB ativada. Só usa a biblioteca padrão.

Exemplos:
    python coletar_sessao.py --cenario repouso --duracao 300 --saida sessao.csv
    python coletar_sessao.py --cenario carga-app --duracao 120 --tocar "Gerar carga por 60 s" --saida sessao.csv
    python coletar_sessao.py --cenario jogo --duracao 900 --saida sessao.csv
    python coletar_sessao.py --cenario recuperacao --duracao 300 --saida sessao.csv

Não use "adb shell dumpsys battery set temp 610" no aparelho (problema P6 do M3).
"""

import argparse
import csv
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from datetime import datetime

PACOTE_APP = "dev.hornet.observability"
ARQUIVO_DUMP = "/sdcard/hornet_janela.xml"
ESTADOS = (
    "Normal",
    "Aquecendo",
    "Throttling provável",
    "Throttling confirmado",
    "Dados insuficientes",
)
COLUNAS = [
    "amostra",
    "data_hora",
    "segundos",
    "cenario",
    "estado",
    "motivo",
    "temperatura",
    "frequencia",
    "percentual_maximo",
    "uso_cpu",
    "status_termico",
    "simulacao",
    "sys_frequencias_khz",
    "sys_maximos_khz",
    "sys_tetos_khz",
    "sys_bateria_decimos",
    "sys_carregando",
    "sys_status_termico",
    "textos_tela",
]


def adb(*argumentos, serial=None, tempo_limite=15):
    """Executa um comando adb e devolve a saída como texto (vazio em caso de falha)."""
    comando = ["adb"] + (["-s", serial] if serial else []) + list(argumentos)
    try:
        resultado = subprocess.run(
            comando, capture_output=True, text=True, encoding="utf-8",
            errors="replace", timeout=tempo_limite,
        )
        return resultado.stdout
    except (subprocess.TimeoutExpired, FileNotFoundError):
        return ""


def ler_textos_da_tela(serial):
    """Lê os textos visíveis do app, na ordem da tela, e as posições de cada um."""
    adb("shell", "uiautomator", "dump", ARQUIVO_DUMP, serial=serial)
    xml = adb("exec-out", "cat", ARQUIVO_DUMP, serial=serial)
    return extrair_textos(xml)


def extrair_textos(xml):
    """Extrai (texto, centro) dos nós do pacote do app. Usa text e content-desc."""
    inicio = xml.find("<?xml")
    if inicio < 0:
        return []
    try:
        raiz = ET.fromstring(xml[inicio:].strip())
    except ET.ParseError:
        return []
    textos = []
    for no in raiz.iter("node"):
        if no.get("package") != PACOTE_APP:
            continue
        for atributo in ("text", "content-desc"):
            valor = (no.get(atributo) or "").strip()
            if valor:
                textos.append((valor, centro(no.get("bounds", ""))))
    return textos


def centro(bounds):
    numeros = [int(n) for n in re.findall(r"\d+", bounds)]
    if len(numeros) != 4:
        return None
    return ((numeros[0] + numeros[2]) // 2, (numeros[1] + numeros[3]) // 2)


def interpretar_tela(textos):
    """Separa os campos conhecidos. O que não for reconhecido fica em textos_tela."""
    lista = [t for t, _ in textos]
    campos = {
        "estado": "", "motivo": "", "temperatura": "", "frequencia": "",
        "percentual_maximo": "", "uso_cpu": "", "status_termico": "",
        "simulacao": "sim" if any(t.startswith("Simulação") for t in lista) else "nao",
    }
    for indice, texto in enumerate(lista):
        if not campos["estado"] and texto in ESTADOS:
            campos["estado"] = texto
            if indice + 1 < len(lista):
                campos["motivo"] = lista[indice + 1]
        elif not campos["temperatura"] and re.fullmatch(r"-?\d+([.,]\d)? °C", texto):
            campos["temperatura"] = texto
        elif not campos["frequencia"] and re.search(r"\d+ de \d+ MHz", texto):
            campos["frequencia"] = texto
        elif not campos["percentual_maximo"] and re.search(r"% do máximo", texto):
            campos["percentual_maximo"] = texto
        elif not campos["status_termico"] and re.fullmatch(r"\D+ \(\d\)", texto):
            campos["status_termico"] = texto
    campos["uso_cpu"] = valor_depois_do_rotulo(lista, "Uso da CPU")
    return campos


def valor_depois_do_rotulo(lista, rotulo):
    for indice, texto in enumerate(lista):
        if texto.startswith(rotulo) and indice + 1 < len(lista):
            return lista[indice + 1]
    return ""


def ler_sistema(serial):
    """Leituras brutas do sistema pelo adb, no mesmo segundo da leitura da tela."""
    comando = (
        "for p in /sys/devices/system/cpu/cpufreq/policy*; do "
        "echo $(basename $p) $(cat $p/scaling_cur_freq 2>/dev/null || echo -) "
        "$(cat $p/cpuinfo_max_freq 2>/dev/null || echo -) $(cat $p/scaling_max_freq 2>/dev/null || echo -); done"
    )
    frequencias, maximos, tetos = [], [], []
    for linha in adb("shell", comando, serial=serial).splitlines():
        partes = linha.split()
        if len(partes) != 4:
            continue
        frequencias.append(f"{partes[0]}={partes[1]}")
        maximos.append(f"{partes[0]}={partes[2]}")
        tetos.append(f"{partes[0]}={partes[3]}")
    bateria = adb("shell", "dumpsys", "battery", serial=serial)
    termico = adb("shell", "dumpsys", "thermalservice", serial=serial)
    return {
        "sys_frequencias_khz": " ".join(frequencias),
        "sys_maximos_khz": " ".join(maximos),
        "sys_tetos_khz": " ".join(tetos),
        "sys_bateria_decimos": primeiro_grupo(r"temperature: (\d+)", bateria),
        "sys_carregando": carregando(bateria),
        "sys_status_termico": primeiro_grupo(r"Thermal Status: (\d+)", termico),
    }


def primeiro_grupo(padrao, texto):
    encontrado = re.search(padrao, texto)
    return encontrado.group(1) if encontrado else ""


def carregando(bateria):
    fontes = re.findall(r"(AC|USB|Wireless|Dock) powered: (true|false)", bateria)
    if not fontes:
        return ""
    return "sim" if any(valor == "true" for _, valor in fontes) else "nao"


def tocar_botao(serial, rotulo):
    """Toca no primeiro elemento cujo texto começa com o rótulo informado."""
    for texto, posicao in ler_textos_da_tela(serial):
        if texto.startswith(rotulo) and posicao:
            adb("shell", "input", "tap", str(posicao[0]), str(posicao[1]), serial=serial)
            return True
    return False


def proxima_amostra(caminho):
    if not os.path.exists(caminho):
        return 1
    with open(caminho, encoding="utf-8", newline="") as arquivo:
        return sum(1 for _ in csv.DictReader(arquivo)) + 1


def coletar(args):
    if not adb("get-state", serial=args.serial).strip():
        sys.exit("Nenhum aparelho encontrado pelo adb. Confira o cabo e a depuração USB.")
    novo = not os.path.exists(args.saida)
    amostra = proxima_amostra(args.saida)
    if args.tocar and not tocar_botao(args.serial, args.tocar):
        print(f"Aviso: botão '{args.tocar}' não encontrado na tela.", file=sys.stderr)
    inicio = time.monotonic()
    with open(args.saida, "a", encoding="utf-8", newline="") as arquivo:
        escritor = csv.DictWriter(arquivo, fieldnames=COLUNAS)
        if novo:
            escritor.writeheader()
        while time.monotonic() - inicio < args.duracao:
            rodada = time.monotonic()
            textos = ler_textos_da_tela(args.serial)
            linha = {
                "amostra": amostra,
                "data_hora": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "segundos": round(rodada - inicio),
                "cenario": args.cenario,
                **interpretar_tela(textos),
                **ler_sistema(args.serial),
                "textos_tela": " | ".join(t for t, _ in textos),
            }
            escritor.writerow(linha)
            arquivo.flush()
            print(f"{linha['amostra']:>4} {linha['segundos']:>4}s {linha['estado'] or '?':<22} "
                  f"{linha['temperatura']:<8} sys={linha['sys_bateria_decimos']} "
                  f"carregando={linha['sys_carregando']} termico={linha['sys_status_termico']}")
            amostra += 1
            time.sleep(max(0.0, args.intervalo - (time.monotonic() - rodada)))


def main():
    parser = argparse.ArgumentParser(description="Coleta de sessão do Hornet pelo adb (issue #79).")
    parser.add_argument("--cenario", required=True, help="nome do cenário, ex.: repouso, carga-app, jogo, recuperacao")
    parser.add_argument("--duracao", type=int, required=True, help="duração em segundos")
    parser.add_argument("--saida", default="sessao.csv", help="CSV de saída (acrescenta se já existir)")
    parser.add_argument("--intervalo", type=float, default=5.0, help="segundos entre amostras (padrão 5, igual ao app)")
    parser.add_argument("--tocar", help="texto do botão a tocar no início do cenário")
    parser.add_argument("--serial", help="serial do aparelho, se houver mais de um conectado")
    coletar(parser.parse_args())


if __name__ == "__main__":
    main()
