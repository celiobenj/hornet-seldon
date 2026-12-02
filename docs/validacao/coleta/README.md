# Coleta de sessão no aparelho (issue #79)

Script para a coleta da validação da POC. Ele repete o método do M3 (seção 2 de `docs/evidencias/telemetria-aparelho.md`): a cada 5 segundos, lê os textos da tela do app e, na mesma rodada, as leituras brutas do sistema pelo `adb`. Cada execução grava um cenário e acrescenta as linhas ao mesmo CSV.

## Pré-requisitos

- Python 3.8 ou superior. Só usa a biblioteca padrão.
- `adb` no PATH. Ele vem com o Android Studio, na pasta `platform-tools` do SDK (no Windows, em geral `%LOCALAPPDATA%\Android\Sdk\platform-tools`).
- Aparelho com a depuração USB ativada e o APK de `develop` instalado depois do merge da #78.
- Confira a conexão com `adb devices`. Se houver mais de um aparelho, use `--serial`.

## Roteiro da sessão

Antes de começar, registre na planilha do Marcelo: modelo e Android do aparelho, temperatura ambiente aproximada, capa (sim ou não), posição do aparelho e nível da bateria. Abra o app, saia do modo demonstração e espere 1 minuto.

O cabo USB é necessário para o `adb`, mas o aparelho estará carregando enquanto estiver ligado ao computador. A coluna `sys_carregando` registra isso. Se puder, desative o carregamento nas opções de desenvolvedor ou use `adb tcpip` e o depurador sem fio, e anote qual opção foi usada.

No Windows (PowerShell), dentro desta pasta:

```powershell
python coletar_sessao.py --cenario repouso --duracao 300 --saida sessao-poc.csv
python coletar_sessao.py --cenario carga-app --duracao 120 --tocar "Gerar carga por 60 s" --saida sessao-poc.csv
```

Para o cenário 3, abra um jogo pesado ou outra carga de CPU e GPU e rode o script ao mesmo tempo. Como a tela mostra o jogo, as colunas da tela ficam vazias nesse trecho, e valem as colunas `sys_*`. Volte ao Hornet no fim.

```powershell
python coletar_sessao.py --cenario jogo --duracao 900 --saida sessao-poc.csv
python coletar_sessao.py --cenario recuperacao --duracao 300 --saida sessao-poc.csv
```

| Cenário | Duração | O que observar |
|---|---|---|
| `repouso` | 5 min | Estado `Normal`, máximo da frequência fixo (P5), nenhum `Aquecendo` falso por salto da bateria (P3) |
| `carga-app` | 2 min | Uso da CPU sobe, frequência responde, estado de acordo com as regras |
| `jogo` | 10 a 15 min | Tentativa de throttling real (P8): `sys_status_termico` e `sys_bateria_decimos` |
| `recuperacao` | 5 min | Comparar `frequencia` (tela) com `sys_frequencias_khz` (sistema) para o P4 |

Não use `adb shell dumpsys battery set temp 610` (problema P6).

## Colunas do CSV

| Coluna | Origem |
|---|---|
| `amostra`, `data_hora`, `segundos`, `cenario` | Controle da coleta |
| `estado`, `motivo`, `temperatura`, `frequencia`, `percentual_maximo`, `uso_cpu`, `status_termico`, `simulacao` | Textos da tela do app |
| `sys_frequencias_khz` | `scaling_cur_freq` de cada `policy` |
| `sys_maximos_khz` | `cpuinfo_max_freq` de cada `policy` |
| `sys_tetos_khz` | `scaling_max_freq` de cada `policy`; `-` quando a leitura é negada, como no POCO X8 Pro (P1) |
| `sys_bateria_decimos` | `dumpsys battery`, temperatura em décimos de °C |
| `sys_carregando` | `dumpsys battery`, `sim` se alguma fonte de energia estiver ligada |
| `sys_status_termico` | `dumpsys thermalservice` |
| `textos_tela` | Todos os textos do app, na ordem da tela, para conferência |

As colunas da tela dependem dos textos atuais do app. Se o visual mudar (#80), os valores continuam em `textos_tela`. As leituras `sys_*` são feitas no mesmo segundo da leitura da tela, mas não no mesmo instante da leitura do app.

## Entrega

Copie o CSV para `docs/evidencias/aparelho/` com o nome `sessao-poc-<aparelho>.csv` e avise o Marcelo, que faz a análise na #79.
