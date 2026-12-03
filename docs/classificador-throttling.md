# Regras do classificador de throttling

Especificação das regras do classificador definidas na tarefa B1, implementadas na tarefa B2 e revisadas na tarefa B3 com as medições de D1, M1 e M3. O classificador combina a temperatura da bateria, as frequências da CPU, o uso da CPU e o status térmico do Android. A temperatura vem do detector da v1 e serve como evidência indireta de aquecimento. [Tarefa B1](https://github.com/celiobenj/hornet-seldon/issues/37) · [Tarefa B3](https://github.com/celiobenj/hornet-seldon/issues/39)

## Entradas

O classificador recebe uma `AmostraTelemetria` e a `Avaliacao` produzida pelo `BaselineDetector` para a temperatura da mesma amostra. Cada classificação considera uma amostra. O resultado é um `ResultadoThrottling`, com o estado e um motivo em português que identifica a regra aplicada. [Contrato v2](contrato-core.md#6-contrato-v2-telemetria-e-classificador-de-throttling) · [Contrato do detector](contrato-core.md)

| Entrada | Significado |
|---|---|
| `instanteMs` | Identifica o instante da coleta. A decisão usa os sinais dessa amostra. |
| `temperaturaBateria` | Temperatura da bateria em °C. |
| `frequenciaAtualKhz` | Frequência atual da CPU em kHz, obtida de `scaling_cur_freq`. |
| `frequenciaMaximaKhz` | Frequência máxima de fábrica em kHz, obtida de `cpuinfo_max_freq`. |
| `tetoFrequenciaKhz` | Teto de frequência em kHz, obtido de `scaling_max_freq`. |
| `usoCpuPercentual` | Uso da CPU em percentual, de 0 a 100, inclusive. No Android sem privilégios (plano B, confirmado em M1 e M3), mede somente o processo do próprio app Hornet via `Process.getElapsedCpuTime()`. |
| `statusTermico` | Código térmico do Android, de 0 (`NONE`) a 6 (`SHUTDOWN`), inclusive. |
| `carregando` | Estado de carregamento da bateria (`Boolean? = null`, adicionado na issue #78): `true` se carregando ou conectado a uma fonte de energia, `false` fora da tomada e `null` se indisponível. É apenas metadado informativo da telemetria e não altera as regras do classificador. |
| `avaliacaoTemperatura` | `Avaliacao` do detector da v1. `INVALIDA` indica uma temperatura inválida. `PICO` e `LIMIAR_EXCEDIDO` indicam anomalia térmica. |

A razão de frequência é `frequenciaAtualKhz / frequenciaMaximaKhz`. A razão do teto é `tetoFrequenciaKhz / frequenciaMaximaKhz`. As duas divisões usam ponto flutuante. Uma razão de teto abaixo de `razaoTetoImposto` indica um teto imposto para fins da classificação. Use as razões sem arredondar antes da comparação.

## Ordem de decisão

A primeira regra cuja condição é satisfeita determina o estado e o motivo.

1. Se a avaliação da temperatura for `INVALIDA`, retorna `INDETERMINADO`. A classificação exige uma temperatura válida, mesmo quando há um status térmico elevado.
2. Se o status térmico for pelo menos `statusTermicoMinimo`, retorna `THROTTLING_CONFIRMADO`. O motivo informa o nível térmico reportado pelo Android. Com o parâmetro padrão, a confirmação começa em `MODERATE` (2).
3. Se houver teto imposto e a temperatura atingir `temperaturaMinimaConfirmacaoCelsius`, retorna `THROTTLING_CONFIRMADO`. O classificador infere throttling pela combinação do teto reduzido com a bateria quente. O motivo identifica o teto e a temperatura observados.
4. Se houver teto imposto e a temperatura atingir `temperaturaMinimaAquecimentoCelsius`, retorna `THROTTLING_PROVAVEL`. O teto reduzido coincide com aquecimento da bateria.
5. Se o uso da CPU estiver disponível, a razão de frequência for menor que `razaoFrequenciaBaixa`, o uso for pelo menos `usoCpuAltoPercentual` e a temperatura atingir `temperaturaMinimaAquecimentoCelsius`, retorna `THROTTLING_PROVAVEL`. Com o plano B confirmado em M1 e M3, `usoCpuPercentual` mede apenas o próprio app Hornet: a regra aciona sob carga gerada dentro do app e informa o uso do app no motivo, mas não aciona quando outro aplicativo (como um jogo) gera a carga.
6. Se a avaliação da temperatura indicar `PICO` ou `LIMIAR_EXCEDIDO`, ou se a temperatura atingir `temperaturaMinimaAquecimentoCelsius`, retorna `AQUECENDO`. A temperatura subiu de forma anormal ou atingiu o limiar de aquecimento.
7. Nos demais casos, retorna `NORMAL`. Frequência baixa com uso baixo é compatível com economia de energia. Quando há sinais ausentes, o estado indica que as evidências disponíveis não acionaram as regras anteriores.

## Sinais ausentes

- Dados opcionais indisponíveis ficam `null`. Uma frequência nula, zero ou negativa torna ausente toda razão que dependa dela. Se a frequência máxima faltar, as duas razões ficam ausentes. Se faltar apenas a frequência atual ou o teto, a outra razão ainda pode ser calculada.
- Uso da CPU fora de 0 a 100, NaN ou infinito é ausente. Um uso de 0% é válido. Status térmico fora de 0 a 6 é ausente. O código 0 é válido.
- Uma regra que depende de um sinal ausente é ignorada, sem lançar exceção. Sem uso da CPU, uma frequência baixa não aciona a regra 5. Sem teto de frequência (como observado no POCO X8 Pro em M3), as regras 3 e 4 não acionam e a confirmação depende do status térmico.
- Uma temperatura inválida é tratada pela regra 1. Uma avaliação `SEM_BASE` indica uma leitura válida durante a calibração e permite aplicar as regras que usam o valor absoluto em °C.
- O campo opcional `carregando: Boolean? = null` (issue #78) em `AmostraTelemetria` é tratado apenas como metadado informativo da telemetria (lido pelo adaptador Android e incluído na exportação CSV). Ele é ignorado pelas regras 1 a 7 do classificador, independentemente de ser `true`, `false` ou `null`.

## Vetores de teste

As frequências da tabela estão em kHz. `null` indica um sinal indisponível. O status da avaliação é uma entrada de cada vetor, produzida pelo detector com o histórico correspondente. A coluna Regra registra a primeira condição satisfeita com os valores padrão.

| ID | Temp. (°C) | Avaliação | Atual | Máxima | Teto | Uso (%) | Status térmico | Regra | Estado esperado |
|---|---:|---|---:|---:|---:|---:|---:|---:|---|
| T-01 | 61,0 | `INVALIDA` | 1 000 000 | 2 000 000 | 1 600 000 | 90 | 6 | 1 | `INDETERMINADO` |
| T-02 | 35,0 | `NORMAL` | null | null | null | null | 2 | 2 | `THROTTLING_CONFIRMADO` |
| T-03 | 35,0 | `NORMAL` | null | null | null | null | 1 | 7 | `NORMAL` |
| T-04 | 40,0 | `NORMAL` | null | 2 000 000 | 1 780 000 | null | null | 3 | `THROTTLING_CONFIRMADO` |
| T-05 | 39,9 | `NORMAL` | null | 2 000 000 | 1 780 000 | null | null | 4 | `THROTTLING_PROVAVEL` |
| T-06 | 38,0 | `NORMAL` | null | 2 000 000 | 1 780 000 | null | 0 | 4 | `THROTTLING_PROVAVEL` |
| T-07 | 37,9 | `NORMAL` | null | 2 000 000 | 1 780 000 | null | 0 | 7 | `NORMAL` |
| T-08 | 40,0 | `NORMAL` | null | 2 000 000 | 1 800 000 | null | null | 6 | `AQUECENDO` |
| T-09 | 38,0 | `NORMAL` | 1 380 000 | 2 000 000 | null | 70 | null | 5 | `THROTTLING_PROVAVEL` |
| T-10 | 38,0 | `NORMAL` | 1 400 000 | 2 000 000 | null | 70 | 0 | 6 | `AQUECENDO` |
| T-11 | 38,0 | `NORMAL` | 1 380 000 | 2 000 000 | null | 69,9 | 0 | 6 | `AQUECENDO` |
| T-12 | 38,0 | `NORMAL` | 1 380 000 | 2 000 000 | null | null | 0 | 6 | `AQUECENDO` |
| T-13 | 36,0 | `PICO` | null | null | null | null | null | 6 | `AQUECENDO` |
| T-14 | 45,0 | `LIMIAR_EXCEDIDO` | null | null | null | null | null | 6 | `AQUECENDO` |
| T-15 | 35,0 | `NORMAL` | 1 000 000 | 2 000 000 | 2 000 000 | 10 | 0 | 7 | `NORMAL` |
| T-16 | 37,9 | `SEM_BASE` | null | null | null | null | null | 7 | `NORMAL` |
| T-17 | 38,0 | `SEM_BASE` | null | null | null | null | null | 6 | `AQUECENDO` |
| T-18 | 40,0 | `NORMAL` | 1 000 000 | 0 | 1 600 000 | 80 | 7 | 6 | `AQUECENDO` |
| T-19 | 38,0 | `NORMAL` | 1 380 000 | 2 000 000 | null | 101 | 0 | 6 | `AQUECENDO` |
| T-20 | 41,0 | `NORMAL` | 1 000 000 | 2 000 000 | 1 600 000 | 90 | 2 | 2 | `THROTTLING_CONFIRMADO` |
| T-21 | 40,0 | `NORMAL` | 1 000 000 | 2 000 000 | 1 600 000 | 90 | 1 | 3 | `THROTTLING_CONFIRMADO` |
| T-22 | 37,9 | `NORMAL` | 1 380 000 | 2 000 000 | null | 70 | null | 7 | `NORMAL` |
| T-23 | 38,0 | `NORMAL` | 1 380 000 | 2 000 000 | 1 780 000 | 70 | null | 4 | `THROTTLING_PROVAVEL` |

T-08 usa razão de teto igual a 0,90. T-10 usa razão de frequência igual a 0,70. T-09 e T-22 têm a mesma frequência e o mesmo uso da CPU. A diferença de 0,1 °C entre as amostras muda o resultado na fronteira da regra 5.

Nos casos de sobreposição, confira também a evidência que o campo `motivo` deve comunicar. A redação pode variar.

| Vetor | Regra que vence | Evidência esperada no motivo |
|---|---:|---|
| T-20 | 2 | O Android reportou nível térmico 2 (`MODERATE`). |
| T-21 | 3 | O teto foi reduzido a 80% do máximo e a bateria atingiu 40 °C. |
| T-23 | 4 | O teto foi reduzido a 89% do máximo e a bateria atingiu 38 °C. A regra 4 tem prioridade sobre a regra 5, que também se aplica. |

## Parâmetros finais de `ConfiguracaoThrottling` (B3)

Os valores abaixo foram revisados na tarefa B3 comparando o rascunho da B1 com as observações de [D1](validacao/frequencia-e-status-termico.md) (Moto G60, Android 12), [M1](validacao/uso-cpu.md) (emulador API 37) e [M3](evidencias/telemetria-aparelho.md) (POCO X8 Pro, Android 16). Nenhum throttling real foi provocado nas sessões, então os limiares sem observação de acionamento foram mantidos do rascunho sem inventar medições.

| Parâmetro | Valor anterior | Valor final | Situação (B3) | Observação que justifica |
|---|---:|---:|---|---|
| `temperaturaMinimaAquecimentoCelsius` | 38,0 °C | 38,0 °C | Mantido do rascunho | No Moto G60 (D1) a bateria ficou entre 33,9 e 34,3 °C. No POCO X8 Pro (M3) o máximo real foi 37,3 °C em repouso no USB (36,5 a 37,3 °C no sistema) e 36,3 °C na carga de 60 s. Nenhuma amostra real atingiu 38,0 °C; o valor evitou falsos positivos em todas as amostras de repouso e carga. |
| `temperaturaMinimaConfirmacaoCelsius` | 40,0 °C | 40,0 °C | Mantido do rascunho | Máxima real observada de 34,3 °C no Moto G60 (D1) e 37,3 °C no POCO X8 Pro (M3), sem throttling real nem teto reduzido. |
| `razaoTetoImposto` | 0,90 | 0,90 | Mantido do rascunho | No Moto G60 (D1) `scaling_max_freq` ficou em 1,00 (100%) nas 86 amostras. No POCO X8 Pro (M3) `scaling_max_freq` devolveu `Permission denied` nas três policies, ficando ausente. Não houve observação real de teto abaixo de 1,00. |
| `razaoFrequenciaBaixa` | 0,70 | 0,70 | Mantido do rascunho (validado apenas em carga normal) | No POCO X8 Pro (M3), em repouso a razão ficou abaixo de 0,70 em 29 de 30 amostras (0,29 a 0,96, média 0,41); sob carga de 60 s sem throttling ficou entre 0,75 e 0,82 (média 0,76, 0 de 12 abaixo de 0,70), e de 0,78 a 0,875 na preliminar. No Moto G60 (D1), a `policy0` manteve 1,00 nas 35 amostras de carga. O limite `< 0,70` não gerou falso positivo em carga normal, mas não houve throttling real para medir a queda sob estrangulamento. |
| `usoCpuAltoPercentual` | 70,0% | 70,0% | Mantido com respaldo do plano B | Em M1 (emulador API 37) e M3 (POCO X8 Pro), `/proc/stat` e `/proc/loadavg` falharam com `EACCES`/`Permission denied` e o plano B (`Process.getElapsedCpuTime()`) mediu o próprio app. Em M1: 0,04% a 0,34% ocioso, 93,29% a 98,31% sob carga e 65,99% na transição pós-carga. Em M3: 0% a 3% em repouso (média 0,1%), 52% na entrada da carga, 94% a 95% nas 11 amostras sustentadas (77% a 94% na sessão preliminar) e 38% na recuperação. O limiar de 70,0% separa repouso e transições da carga sustentada do app. |
| `statusTermicoMinimo` | 2 (`MODERATE`) | 2 (`MODERATE`) | Mantido do rascunho | `PowerManager.getCurrentThermalStatus()` funcionou sem root no Moto G60 (API 31, D1) e no POCO X8 Pro (API 36, M3), mas retornou 0 (`NONE`) em todas as amostras reais. |

Para verificar que a implementação usa a configuração recebida, repita T-09 com `temperaturaMinimaAquecimentoCelsius` em 39,0 °C e os demais parâmetros no padrão. A amostra de 38,0 °C passa à regra 7 e o resultado esperado é `NORMAL`.

## Resumo das medições observadas e limitações (B3)

### Medições reais consideradas

| Fonte e aparelho | Fase | Temperatura da bateria (°C) | Razão de frequência | Teto (`scaling_max_freq`) | Uso da CPU (%) | Status térmico |
|---|---|---|---|---|---|---|
| D1: Motorola Moto G60 (Android 12, API 31) | Repouso (49 amostras) | 33,9 a 34,1 | `policy0` méd. 0,69; `policy6` méd. 0,40 | 1,00 (100%) | não medido | 0 (`NONE`) |
| D1: Motorola Moto G60 (Android 12, API 31) | Carga 3 min (35 amostras) | 34,1 a 34,3 | `policy0` 1,00; `policy6` mediana 0,94 (mín. 0,43) | 1,00 (100%) | não medido | 0 (`NONE`) |
| M1: Emulador API 37 (6 núcleos) | Ocioso / carga 3 min | não aplicável | não medido | não medido | ocioso 0,04 a 0,34; carga 93,29 a 98,31 (plano B) | não medido |
| M3: Xiaomi POCO X8 Pro (Android 16, API 36) | Repouso (30 amostras) | sistema 36,5 / 36,75 / 37,3 (tela fixa em 37,3) | 0,29 / 0,41 / 0,96 (29/30 abaixo de 0,70) | `Permission denied` (`null`) | 0 / 0,1 / 3 (plano B; 1ª `null`) | 0 (`NONE`) |
| M3: Xiaomi POCO X8 Pro (Android 16, API 36) | Carga 60 s (12 amostras) | 36,3 fixa | 0,75 / 0,76 / 0,82 (0/12 abaixo de 0,70) | `Permission denied` (`null`) | 52 / 91,2 / 95 (94 a 95 sustentado) | 0 (`NONE`) |

Dados brutos da sessão do POCO X8 Pro: [sessao-poco-x8-pro.csv](evidencias/aparelho/sessao-poco-x8-pro.csv).

### Pontos críticos e limitações observadas

1. **Teto bloqueado em parte dos aparelhos:** no POCO X8 Pro, `scaling_max_freq` devolve `Permission denied` nas três policies (`2200`, `3200` e `3400 MHz`). Nesses aparelhos, `tetoFrequenciaKhz` fica `null`, as regras 3 e 4 nunca acionam e a confirmação de throttling depende exclusivamente do status térmico (regra 2).
2. **Dependência dos filtros na regra 5:** em repouso no POCO X8 Pro, a razão de frequência ficou abaixo de `0,70` em 29 de 30 amostras (mínimo de `0,29`). A regra 5 só evita falsos positivos porque exige simultaneamente uso alto da CPU (`>= 70,0%`) e temperatura mínima (`>= 38,0 °C`).
3. **Escopo do uso da CPU no plano B:** como `/proc/stat` e `/proc/loadavg` são bloqueados em apps comuns, `usoCpuPercentual` mede apenas o processo do próprio Hornet. Em um jogo ou outro aplicativo pesado, esse valor fica próximo de `0%` e a regra 5 não aciona. Nesses casos, a detecção depende do status térmico (regra 2), do teto quando legível (regras 3 e 4) e da temperatura da bateria (regra 6).
4. **Saltos de atualização da bateria e piso de 0,1 °C do detector:** no POCO X8 Pro (problemas P2 e P3 de M3), `ACTION_BATTERY_CHANGED` ficou parado em `37,3 °C` por 150 s enquanto o sistema caía para `36,5 °C`, e na sessão preliminar saltou de `32,3 °C` para `33,7 °C`. Com a janela constante no `BaselineDetector` e o piso de desvio de `0,1 °C`, o salto gerou `z = 14`, status `PICO` e estado `AQUECENDO` pela regra 6 (falso positivo). O piso de `0,1 °C` pertence ao contrato v1 (`ConfiguracaoDetector.kt`, fora do escopo da B3), e retirar `PICO` da regra 6 abaixo de `38,0 °C` quebraria o comportamento esperado do botão `Simular pico` e o cenário CT-27. No R7, o app passou a configurar o detector com `variacaoMinimaPicoCelsius = 2,0`: o z acima de k só vira `PICO` se a leitura também ficar pelo menos 2,0 °C acima da média da janela. O salto de 1,4 °C deixa de ser pico e o botão `Simular pico` (+6 °C) continua funcionando. O padrão do core permanece 0,0, e o valor de 2,0 °C é provisório até a validação no aparelho e o veredito do R1.
5. **Ausência de throttling real nas medições:** nos dois aparelhos físicos, o status térmico permaneceu em `0` e a bateria não passou de `37,3 °C`. Os limiares de `38,0 °C`, `40,0 °C`, razão do teto `0,90`, queda de frequência abaixo de `0,70` sob estrangulamento e status térmico `2` ainda precisam ser calibrados em coletas futuras com carga prolongada de CPU e GPU que provoquem throttling real.
