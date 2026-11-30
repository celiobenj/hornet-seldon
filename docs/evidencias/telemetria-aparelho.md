# Telemetria no aparelho físico (M3)

Responsável: Marcelo Almeida (QA). Execução da tarefa M3 ([issue #48](https://github.com/celiobenj/hornet-seldon/issues/48)) em 28/11/2026, seguindo o protocolo da seção 5 de [docs/testes.md](../testes.md). As regras de comparação vêm de [docs/classificador-throttling.md](../classificador-throttling.md).

## 1. Aparelho e build

| Item | Valor |
|---|---|
| Aparelho | Xiaomi POCO X8 Pro (modelo `2511FPC34G`, codinome `klee`) |
| Processador | MediaTek `mt6899`, 8 núcleos em 3 grupos: `policy0` (núcleos 0 a 3, máximo 2200 MHz), `policy4` (núcleos 4 a 6, máximo 3200 MHz) e `policy7` (núcleo 7, máximo 3400 MHz) |
| Android | 16 (API 36) |
| Tipo | Aparelho físico, não emulador |
| Build | APK de depuração da `develop` no commit `f5ab193` (merge do PR #61), instalado por `adb install` |
| Alimentação | Cabo USB conectado ao computador durante toda a sessão (`USB powered: true`), bateria em 61% |

## 2. Método

1. O app foi instalado, encerrado e aberto de novo para começar sem histórico.
2. Um script no computador leu a tela a cada 5 s com `uiautomator dump` (os mesmos textos que o leitor de tela anuncia) e, na mesma rodada, leu pelo `adb` os dados brutos do sistema: `scaling_cur_freq` das três policies, a temperatura de `dumpsys battery` e o status de `dumpsys thermalservice`. Os botões foram tocados pelo script com `input tap`.
3. Cenários, nesta ordem, sem intervenção manual no aparelho:
   - (a) repouso por 150 s (30 amostras);
   - (b) botão `Gerar carga por 60 s`, observado por 60 s (12 amostras), e 30 s de recuperação (6 amostras);
   - (c) botão `Simular pico`, observado por 30 s;
   - (d) botão `Modo demonstração` por 75 s, cobrindo o roteiro inteiro de 12 amostras, e saída do modo;
   - (e) temperatura definida por `adb shell dumpsys battery set temp 345` (CT-48) e depois `610` (CT-47), seguida de `dumpsys battery reset`.
4. Dados brutos da sessão principal: [sessao-poco-x8-pro.csv](aparelho/sessao-poco-x8-pro.csv), com uma linha por amostra. As colunas `estado` até `status_termico` são o que a tela mostrou. As colunas `sys_*` são as leituras do sistema pelo `adb`, no mesmo segundo, mas não no mesmo instante da leitura do app.
5. Uma sessão preliminar, 13 minutos antes e com a bateria em 32,3 °C, ficou registrada só com os textos da tela em [sessao-preliminar-poco-x8-pro.txt](aparelho/sessao-preliminar-poco-x8-pro.txt), porque o CSV dela não foi gravado. Ela é usada apenas no problema P3.

## 3. Uso da CPU no aparelho físico

A validação M1 ([docs/validacao/uso-cpu.md](../validacao/uso-cpu.md)) foi feita em emulador. No POCO X8 Pro o resultado se repetiu.

| Verificação | Resultado no aparelho |
|---|---|
| `/proc/stat` lido com o usuário do app (`adb shell run-as dev.hornet.observability cat /proc/stat`) | Bloqueado: `Permission denied` |
| `/proc/loadavg` lido da mesma forma | Bloqueado: `Permission denied` |
| Uso do próprio processo (plano B) na tela | Funciona. Primeira amostra `indisponível`, como previsto. Depois, de 0% a 3% em repouso e de 52% a 95% durante a carga do próprio app |

Conclusão: a decisão `go com plano B` continua válida no aparelho físico. O card mede só o app Hornet. Uma carga de outro app, como um jogo, não aparece nele.

## 4. Sinais disponíveis no aparelho

| Sinal | Arquivo ou API | Situação no POCO X8 Pro |
|---|---|---|
| Temperatura da bateria | `ACTION_BATTERY_CHANGED` | Disponível, com atualização em saltos (problema P2) |
| Frequência atual | `policyN/scaling_cur_freq` | Disponível nas três policies |
| Frequência máxima de fábrica | `policyN/cpuinfo_max_freq` | Disponível: 2.200.000, 3.200.000 e 3.400.000 kHz |
| Teto de frequência | `policyN/scaling_max_freq` | **Indisponível**: `Permission denied` para o app e para o `adb shell`, nas três policies |
| Uso da CPU | `Process.getElapsedCpuTime()` | Disponível (plano B, só o próprio app) |
| Status térmico | `PowerManager.getCurrentThermalStatus()` | Disponível: `Nenhum (0)` em todas as amostras reais |

Sem o teto, as regras 3 e 4 do classificador nunca acionam neste aparelho. A tela não mostra o teto em nenhum card, então essa ausência não aparece para quem usa o app.

## 5. Medições por cenário

Valores mínimo, médio e máximo das amostras de cada cenário, como mostrados na tela. A coluna "Sistema" traz a leitura bruta pelo `adb` para comparação.

| Cenário | Amostras | Temperatura na tela (°C) | Temperatura no sistema (°C) | Frequência atual na tela (MHz) | % do máximo na tela | Uso da CPU na tela (%) | Status térmico | Estado mostrado |
|---|---:|---|---|---|---|---|---|---|
| (a) Repouso, 18:43:15 a 18:45:40 | 30 | 37,3 / 37,3 / 37,3 | 36,5 / 36,75 / 37,3 | 900 / 1258 / 3250 | 29 / 40,7 / 96 | 0 / 0,1 / 3 (1 amostra `indisponível`) | `Nenhum (0)` | `Normal` em 30 de 30 |
| (b) Carga, 18:45:54 a 18:46:50 | 12 | 36,3 / 36,3 / 36,3 | 36,3 / 36,3 / 36,3 | 1800 / 2350 / 2400 | 75 / 75,6 / 82 | 52 / 91,2 / 95 | `Nenhum (0)` | `Normal` em 12 de 12 |
| (b) Recuperação, 18:46:55 a 18:47:20 | 6 | 36,3 / 36,3 / 36,3 | 36,3 / 36,3 / 36,3 | 2400 / 2400 / 2400 | 75 / 75 / 75 | 0 / 6,3 / 38 | `Nenhum (0)` | `Normal` em 6 de 6 |
| (c) Simular pico, 18:47:33 | 1 | 42,3 | 36,3 | 2400 | 75 | 2 | `Nenhum (0)` | `Aquecendo`, motivo "Pico de temperatura da bateria a 42,3 °C." |
| (c) Após o pico, 18:47:38 a 18:47:58 | 5 | 36,3 / 36,3 / 36,3 | 36,3 / 36,5 / 36,7 | 1200 / 2000 / 2400 | 55 / 66 / 75 | 0 / 0,8 / 4 | `Nenhum (0)` | `Normal` em 5 de 5 |

Frequência máxima mostrada na tela: muda entre 2200, 3200 e 3400 MHz conforme o grupo de núcleos escolhido em cada amostra (problema P5). Frequências brutas pelo `adb` no repouso: `policy0` de 300 a 1200 MHz, `policy4` de 700 a 2400 MHz e `policy7` de 1000 a 2400 MHz. Na carga: `policy0` de 300 a 1200 MHz, `policy4` de 1600 a 2400 MHz e `policy7` de 1000 a 2400 MHz.

A bateria começou a sessão a 37,3 °C porque o aparelho tinha acabado de passar pela sessão preliminar e estava carregando pelo USB. Ela esfriou durante a sessão. Nenhuma amostra real chegou a 38 °C.

### Modo demonstração (E3)

O roteiro tem 4 fases de 3 amostras. Todas apareceram com a faixa `Simulação` no topo.

| Fase | Temperatura (°C) | Frequência (MHz) | Uso (%) | Status térmico | Estado mostrado | Motivo mostrado |
|---|---|---|---|---|---|---|
| Repouso | 31,0 a 31,1 | 900 a 950 de 2000 | 15 a 18 | `Nenhum (0)` | `Normal` | Os sinais disponíveis são compatíveis com operação normal. |
| Aquecendo | 38,2 a 39,0 | 1750 a 1800 de 2000 | 60 a 64 | `Nenhum (0)` e `Leve (1)` | `Aquecendo` | A bateria atingiu a faixa de aquecimento a 38,2 °C (e 38,6 °C, 39,0 °C). |
| Teto imposto | 39,2 a 39,8 | 1600 a 1700 de 2000 | 80 a 85 | `Leve (1)` | `Throttling provável` | Teto de frequência imposto a 85% do máximo e bateria a 39,2 °C (e 39,5 °C, 39,8 °C). |
| Status moderado | 40,5 a 41,2 | 1200 a 1300 de 2000 | 88 a 90 | `Moderado (2)` | `Throttling confirmado` | O Android reportou nível térmico 2. |

Depois da quarta fase o roteiro recomeçou em `Normal`, como descrito em `FonteDemonstracao`. Ao sair do modo, a faixa `Simulação` sumiu e a tela voltou aos dados do aparelho (36,3 °C, `Normal`).

### Temperatura definida por `adb`

| Comando | O que a tela mostrou | Observação |
|---|---|---|
| `dumpsys battery set temp 345` | `34,5 °C`, estado `Normal` | O valor apareceu na segunda amostra após o comando |
| `dumpsys battery set temp 610` | Nada foi lido | O app foi encerrado e a conexão `adb` caiu logo após o comando. Aconteceu nas duas sessões (problema P6) |
| `dumpsys battery reset` | | Executado ao reconectar. O sistema voltou a informar a temperatura real (36,2 °C) |

## 6. Comparação com as regras do classificador

| Cenário | Entradas relevantes | Regra esperada | Estado esperado | Estado mostrado | Confere |
|---|---|---|---|---|---|
| Repouso | 37,3 °C `NORMAL`, teto ausente, uso de 0% a 3%, status 0 | 7 | `NORMAL` | `Normal` | Sim |
| Carga | 36,3 °C, razão de frequência de 0,75 a 0,82, uso até 95%, status 0, teto ausente | 7 (a regra 5 exige 38 °C e razão abaixo de 0,70) | `NORMAL` | `Normal` | Sim |
| Recuperação | 36,3 °C, uso cai a 0%, status 0 | 7 | `NORMAL` | `Normal` | Sim |
| Simular pico | 42,3 °C com avaliação `PICO` (36,3 + 6,0 °C) | 6 | `AQUECENDO` | `Aquecendo`, motivo cita o pico | Sim |
| Demonstração: repouso | 31,0 °C, teto 100%, uso 15% a 18%, status 0 | 7 | `NORMAL` | `Normal` | Sim |
| Demonstração: aquecendo | 38,2 a 39,0 °C, teto 100%, uso abaixo de 70%, status 0 ou 1 | 6 | `AQUECENDO` | `Aquecendo` | Sim |
| Demonstração: teto imposto | 39,2 a 39,8 °C, teto 0,85, status 1 | 4 | `THROTTLING_PROVAVEL` | `Throttling provável`, motivo cita teto e temperatura | Sim |
| Demonstração: status moderado | 40,5 a 41,2 °C, teto 0,75, status 2 | 2 (vence a regra 3, que também se aplica) | `THROTTLING_CONFIRMADO` | `Throttling confirmado`, motivo cita nível 2 | Sim |
| `adb` 345 décimos | 34,5 °C | 7 | `NORMAL` | `Normal` | Sim |
| Sessão preliminar: salto real de 32,3 para 33,7 °C | janela constante em 32,3 °C, desvio no piso de 0,1 °C, z de 14 | 6, por `PICO` | `AQUECENDO` | `Aquecendo`, "Pico de temperatura da bateria a 33,7 °C." | Sim pelas regras, mas é um falso positivo (P3) |

Em todos os casos executados, o estado mostrado bate com a ordem de decisão. As divergências encontradas estão nos dados de entrada e na cobertura dos cenários, não no classificador.

## 7. Casos de teste

| Caso | Resultado | Evidência |
|---|---|---|
| CT-42 Repouso | Manual verificado. `Normal`, os quatro cards visíveis, uso `indisponível` só na primeira amostra | [repouso-poco-x8-pro.png](aparelho/repouso-poco-x8-pro.png) |
| CT-43 Carga de 60 s | Manual verificado. Uso subiu de 0% para 95%, a frequência subiu para 75% a 82% do máximo, estado `Normal` com 36,3 °C e status 0. O uso voltou a 0% 10 s após o fim | [carga-poco-x8-pro.png](aparelho/carga-poco-x8-pro.png), [recuperacao-poco-x8-pro.png](aparelho/recuperacao-poco-x8-pro.png) |
| CT-44 Aquecendo | Manual verificado pelo modo demonstração e pelo `Simular pico` | [demonstracao-aquecendo-poco-x8-pro.png](aparelho/demonstracao-aquecendo-poco-x8-pro.png), [simular-pico-grafico-poco-x8-pro.png](aparelho/simular-pico-grafico-poco-x8-pro.png) |
| CT-45 Throttling provável | Manual verificado pelo cenário de teto reduzido. O roteiro não tem o cenário de frequência baixa com uso alto | [demonstracao-throttling-provavel-poco-x8-pro.png](aparelho/demonstracao-throttling-provavel-poco-x8-pro.png) |
| CT-46 Throttling confirmado | Manual verificado pelo status térmico 2. O roteiro não tem o cenário de teto 0,80 com 40 °C sem status 2 | [demonstracao-throttling-confirmado-poco-x8-pro.png](aparelho/demonstracao-throttling-confirmado-poco-x8-pro.png) |
| CT-47 Dados insuficientes | Não executado. O roteiro da E3 não tem temperatura inválida, e a tentativa por `adb` encerrou o app (P6) | |
| CT-48 Sinais ausentes e unidades | Parcial. 345 décimos apareceram como 34,5 °C, a frequência aparece em MHz, e o uso apareceu como `indisponível`, nunca como zero, na primeira amostra. Falta um cenário com uso, status e frequência ausentes juntos | [adb-temperatura-345-decimos-poco-x8-pro.png](aparelho/adb-temperatura-345-decimos-poco-x8-pro.png) |

Captura extra do roteiro: [demonstracao-normal-poco-x8-pro.png](aparelho/demonstracao-normal-poco-x8-pro.png).

A captura do pico foi feita uma amostra depois do `Aquecendo`. Ela mostra o estado já de volta a `Normal` e o ponto do pico em vermelho no gráfico. O `Aquecendo` está registrado na amostra 49 do CSV.

## 8. Problemas encontrados

- **P1. Teto de frequência bloqueado.** `scaling_max_freq` devolve `Permission denied` nas três policies, tanto para o app quanto para o `adb shell`. O adaptador trata o erro e envia `tetoFrequenciaKhz` nulo, sem exceção. Mas as regras 3 e 4 nunca acionam neste aparelho, e a tela não indica que o teto está indisponível.
- **P2. A temperatura da tela atualiza em saltos.** No repouso, a tela ficou em 37,3 °C por 30 amostras (150 s), enquanto o `dumpsys battery` caiu de 37,3 para 36,5 °C. Depois, a tela ficou em 36,3 °C enquanto o sistema marcava 36,7 °C (amostras 52 a 54 do CSV). O app lê o último `ACTION_BATTERY_CHANGED` retido pelo sistema, e nesse aparelho ele não acompanha cada mudança da temperatura. A causa exata (limite de envio desse aviso no Android 16 ou na MIUI) não foi confirmada.
- **P3. Falso positivo causado pelos saltos.** Na sessão preliminar, a tela ficou em 32,3 °C por vários minutos e depois saltou para 33,7 °C, sem nenhum toque no aparelho nesse intervalo. Com a janela constante, o desvio ficou no piso de 0,1 °C e o z chegou a 14: o detector marcou `PICO` e a tela mostrou `Aquecendo` a 33,7 °C. O classificador seguiu as regras, mas o aquecimento não foi real.
- **P4. Frequência parada na recuperação.** Nas 6 amostras após a carga, a tela mostrou sempre `2400 de 3200 MHz`, enquanto a `policy4` lida pelo `adb` variou de 1400 a 2400 MHz e o uso caiu a 0%. O adaptador lê o arquivo a cada amostra, então pode ser efeito do próprio app acordando um núcleo grande no instante da leitura. Não foi confirmado.
- **P5. A frequência máxima da tela muda de valor.** Como vence o grupo de maior razão atual/máximo, o card alterna entre 2200, 3200 e 3400 MHz, e o percentual em repouso oscilou de 29% a 96%. Isso segue o contrato, mas confunde a leitura. A razão de frequência em repouso fica abaixo de 0,70 em boa parte das amostras.
- **P6. Temperatura de 61 °C por `adb` encerra o app.** Depois de `dumpsys battery set temp 610`, o processo do app sumiu e a conexão `adb` caiu, nas duas sessões. Não foi possível ver a tela `Dados insuficientes`. Não repita esse comando no aparelho.
- **P7. Cobertura do roteiro da E3.** O modo demonstração não tem temperatura inválida (CT-47), frequência baixa com uso alto (segunda forma do CT-45), teto 0,80 com 40 °C sem status 2 (segunda forma do CT-46) nem sinais ausentes (CT-48).
- **P8. Throttling real não foi provocado.** Em nenhuma amostra real o status térmico saiu de `Nenhum (0)`, e a bateria não passou de 37,3 °C. A carga de 60 s não aqueceu a bateria: ela continuou esfriando de 36,5 °C, que era o valor do sistema no fim do repouso, para 36,3 °C.

## 9. Medições parciais para o ajuste de limiares (B3)

Resumo para o Bruno, com os dados reais (sem o modo demonstração):

| Fase | Temperatura do sistema (°C) mín / méd / máx | Frequência atual na tela (MHz) mín / méd / máx | Razão de frequência na tela | Uso do app (%) mín / méd / máx | Status térmico |
|---|---|---|---|---|---|
| Repouso (30 amostras) | 36,5 / 36,75 / 37,3 | 900 / 1258 / 3250 | 0,29 / 0,41 / 0,96 | 0 / 0,1 / 3 | 0 |
| Carga de 60 s (12 amostras) | 36,3 / 36,3 / 36,3 | 1800 / 2350 / 2400 | 0,75 / 0,76 / 0,82 | 52 / 91,2 / 95 | 0 |

Pontos para o B3:
- Com o teto indisponível, o throttling só pode ser confirmado pelo status térmico neste aparelho.
- A razão de frequência em repouso fica muitas vezes abaixo de 0,70, então a regra 5 depende de verdade do uso alto e dos 38 °C.
- O uso medido é só o do app. Num jogo, ele ficaria perto de 0%, e a regra 5 não acionaria.
- Com a temperatura atualizando em saltos, o piso de 0,1 °C do desvio faz um salto de 1,4 °C virar `PICO` (P3).

## 10. Limitações

- Um aparelho só, com Android 16 da Xiaomi. Outros fabricantes podem liberar o teto e entregar a temperatura de outra forma.
- O aparelho ficou ligado ao USB e carregando, o que contraria o pré-requisito "sem carregador" da seção 5.1 de `docs/testes.md`. A conexão era necessária para coletar os dados pelo `adb`.
- O repouso começou com a bateria morna (37,3 °C) e esfriando, sem os 5 minutos de temperatura estável pedidos no protocolo.
- As leituras `sys_*` do CSV são feitas pelo `adb` no mesmo segundo da leitura da tela, mas não no mesmo instante da leitura do app. Frequências mudam em milissegundos, então só servem como referência.
- A carga de 60 s usa só a CPU e não aqueceu a bateria. Nenhum estado de throttling real foi observado.

## 11. Correções do R7 (#70)

Feitas na branch `fix/app-correcoes-m3`: P1, P6, P7 e o código da v1 em 28/11/2026, e P3 e P5 em 30/11/2026, depois do B3 mesclado (PR #73). P2 fica mitigado pelo P3, e P4 e P8 ficam adiados com a justificativa abaixo.

| Item | Situação | O que mudou | Teste |
|---|---|---|---|
| P1 | Corrigido | O card de frequência mostra a linha do teto (`Teto: 1700 MHz (85 % do máximo)`) ou `Teto: indisponível. As regras de teto não se aplicam.`. Sem teto, o motivo do estado ganha o aviso `Teto de frequência indisponível neste aparelho: as regras de teto não se aplicam.`, exceto em `Dados insuficientes`. O classificador do core não mudou. | `MapeadorTelaMultiSinalTest` |
| P6 | Causa no app descartada, causa provável no sistema | O caminho do app com 610 décimos (adaptador, ViewModel, detector, classificador e tela) termina em `Dados insuficientes`, com o motivo `Temperatura da bateria inválida.` e sem exceção. No CSV, o `dumpsys battery` deixou de responder na amostra 78 e o `adb` ficou 45 s sem o aparelho (amostras 77 a 81), o que indica que o próprio Android reagiu à temperatura, não só o app. O `BatteryService` do Android desliga o aparelho quando a bateria passa do limite de desligamento do fabricante, e 61 °C pode estar acima desse limite no POCO X8 Pro. Isso ainda não foi confirmado com `logcat`. | `TelemetriaViewModelIntegracaoTest` |
| P7 | Corrigido | O roteiro da demonstração passou de 4 para 8 fases (24 amostras, 2 min): repouso, sinais ausentes a 34,5 °C, aquecendo, frequência baixa com uso alto, teto a 85%, teto a 80% com 40 °C, status térmico 2 e temperatura inválida (61 °C) com status térmico 3. Assim, CT-45 a CT-48 podem ser feitos só com o modo demonstração. | `FonteDemonstracaoTest` |
| P3 | Corrigido no app | O `BaselineDetector` ganhou o parâmetro `variacaoMinimaPicoCelsius` (padrão 0,0 no core, o que mantém a v1). O app usa 2,0 °C: o z acima de k só vira `PICO` se a leitura também ficar pelo menos 2,0 °C acima da média da janela. O salto de 1,4 °C (32,3 para 33,7 °C) passa a `NORMAL` e entra na janela, e o pico simulado de +6 °C continua detectado. O valor de 2,0 °C é provisório: vem do salto observado no M3, sem veredito do R1 (nem o R1 nem o R4 foram entregues) e sem validação no aparelho. | `BaselineDetectorTest` (salto de 1,4 °C, janela que acompanha o degrau, pico de 6 °C e fronteira de 2,0 °C) |
| P2 | Mitigado | A causa é a entrega de `ACTION_BATTERY_CHANGED` pelo sistema (limite de envio do Android 16 ou da MIUI), que o app não controla. O efeito sobre o detector é tratado no P3. A tela continua mostrando o último valor retido pelo sistema. | Cobertura do P3 |
| P5 | Corrigido | `selecionarGrupoFrequencia` escolhe sempre o grupo de maior `cpuinfo_max_freq` (cluster de maior desempenho), conforme a recomendação do R2 (F01, F06 e F07) e do R3. O máximo exibido deixa de alternar entre 2200, 3200 e 3400 MHz, e a razão deixa de oscilar entre grupos. Entre grupos com o mesmo máximo vale o critério anterior. O contrato v2 e a arquitetura foram atualizados. Efeito esperado: em repouso, a razão do cluster de maior desempenho fica baixa, então a regra 5 continua dependendo do uso alto e dos 38 °C. | `FrequenciaCpuSourceTest` (grupo de maior máximo, estabilidade entre leituras, grupo de maior máximo sem frequência atual) |
| P4 | Adiado | Exige comparar a leitura do app com a leitura bruta do `adb` no aparelho, no mesmo instante, para saber se a frequência parada em 2400 MHz é efeito do próprio app. Não há aparelho conectado nesta etapa. Registrar o resultado quando houver. | Sem teste |
| P8 | Adiado | Exige o protocolo de carga e aquecimento mais forte do R4 (sessão acima de 10 minutos com CPU e GPU, sem carregador quando possível), que não foi entregue. Sem esse protocolo, nenhum estado de throttling real pode ser afirmado. | Sem teste |
| Código da v1 | Removido | `TelaTemperatura`, `TemperaturaUiState` e `TemperaturaViewModel` não eram usados pela `MainActivity` desde a v2, e foram removidos com o `TemperaturaViewModelTest`. Também saíram os testes de exemplo do modelo do Android Studio (`ExampleUnitTest` e `ExampleInstrumentedTest`), porque o escopo não tem testes instrumentados. O diagrama do `README.md` e o `docs/arquitetura.md` agora citam o `TelemetriaViewModel`. | Contagem do app: 80 antes, 83 depois (5 removidos e 8 novos) |

Para confirmar o P6 sem arriscar o app, teste antes um valor menor, por exemplo `adb shell dumpsys battery set temp 590`, e compare `adb shell cat /proc/uptime` antes e depois. Se o aparelho tiver reiniciado, o uptime volta a poucos segundos. CT-47 não depende mais desse comando, porque o modo demonstração já tem a temperatura inválida.
