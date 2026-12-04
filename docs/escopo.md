# Escopo do projeto Hornet

Documento de referência. Escopo da fase 1 fechado pela equipe em 19/11/2026, com entrega e apresentação em 23/11/2026. A fase 2, de 25/11/2026 em diante, ampliou o escopo para o classificador de throttling com vários sinais, com entrega e apresentação da POC em 04/12/2026. As seções 1 a 10 descrevem a fase 1 e continuam valendo para o detector de temperatura. As seções 11 a 16 descrevem a fase 2, e as seções 17 a 20 descrevem o fechamento da POC (fase 3). Qualquer mudança deve ser combinada no grupo e registrada aqui.

## 1. Problema
Aparelhos Android reduzem o desempenho (thermal throttling) quando esquentam. Em partidas longas de jogos o aquecimento é gradual e a pessoa só percebe a queda de fluidez quando o sistema já está limitando o aparelho. Falta, dentro do próprio app, uma forma simples de saber se a temperatura da bateria saiu do comportamento recente ou passou de um limite seguro.

## 2. Público
Pessoas que exigem muito do celular, em especial gamers mobile. Secundário: qualquer pessoa afetada por superaquecimento.

## 3. Objetivo desta fase
Construir a **linha de base** de detecção de aquecimento anormal, sem modelo de IA. A linha de base é a referência para comparar um modelo no futuro, medindo falsos positivos.

## 4. Requisitos
**Funcionais**
- RF-01: ler a temperatura da bateria do aparelho a cada 5 segundos (adaptador Android).
- RF-02: representar a temperatura em °C e aceitar °F e décimos de °C por fábricas no core.
- RF-03: classificar cada leitura como INVALIDA, LIMIAR_EXCEDIDO, SEM_BASE, PICO ou NORMAL (regras em docs/contrato-core.md).
- RF-04: mostrar no app a temperatura atual, o status e as últimas leituras.
- RF-05: mostrar um gráfico da série histórica (últimas 60 leituras), com a linha do limiar e as leituras anômalas destacadas.
- RF-06: oferecer um botão "Simular pico" (leitura atual + 6 °C) para demonstração.

**Não funcionais**
- RNF-01: o `core` não depende de Android e seus testes rodam na JVM.
- RNF-02: o detector é determinístico: a mesma série de entrada gera os mesmos status.
- RNF-03: o CI executa build e testes a cada PR.
- RNF-04: o processamento acontece no aparelho, sem envio de dados a terceiros e sem permissões especiais.

## 5. Limites (fora do escopo)
Limites da fase 1. A fase 2 incluiu a frequência e o uso da CPU e o status térmico (seção 11), e mantém os demais limites (seção 14).
- Modelo de IA ou aprendizado de máquina.
- Temperatura de CPU, GPU ou ambiente.
- Medir o throttling em si. A bateria é um indicador indireto do aquecimento do aparelho.
- Persistência de histórico, notificações, serviço em segundo plano e testes instrumentados.

## 6. Métrica de sucesso
Série sintética determinística: semente 42, 200 leituras em torno de 30 °C com ruído gaussiano de desvio 0,3 °C (arredondado a 0,1 °C, como o sensor), e 5 picos de +6 °C injetados nos índices 40, 80, 120, 150 e 180. Meta:
- detectar (status PICO) pelo menos 90% dos picos injetados;
- no máximo 5% de falsos positivos (PICO ou LIMIAR_EXCEDIDO) entre as leituras não injetadas após a calibração.

Um teste automatizado calcula as duas taxas e falha se a meta não for atingida. Os dados sintéticos provam o funcionamento do detector, não a eficácia em campo.

## 7. Decisões fechadas
| ID | Decisão |
|---|---|
| D-01 | Métrica única: temperatura da bateria, indicador indireto de aquecimento. |
| D-02 | Regra de pico: z-score sobre janela móvel; só subidas contam. |
| D-03 | Parâmetros: janela N = 10, k = 3, piso do desvio 0,1 °C, desvio populacional. |
| D-04 | Leituras que não são NORMAL ou SEM_BASE não entram na janela. |
| D-05 | Limiar absoluto de 45 °C, inclusivo, válido desde a primeira leitura. Escolha de projeto fundamentada nas fontes da seção 9. |
| D-06 | Faixa plausível de 0 a 60 °C. Fora dela, ou NaN e infinito, é leitura inválida e não anomalia. |
| D-07 | O core guarda °C e oferece fábricas para °C, °F e décimos de °C. O Android entrega décimos de °C. |
| D-08 | Intervalo de leitura do app: 5 segundos. |
| D-09 | App com leitura real, status, lista de leituras, gráfico em Canvas (60 leituras) e botão "Simular pico" (+6 °C). |
| D-10 | Dois módulos (`app` e `core`), hexagonal leve, duas portas: `AnomalyDetector` e `TemperatureSource`. |
| D-11 | Avaliação por série sintética (seção 6). |
| D-12 | Git: `develop` como branch padrão, `feature/*`, PR com uma aprovação, merge commit. |
| D-13 | Apresentação mostrando o README. Representante: Célio Benjamim. |

## 8. Limitações conhecidas (devem constar na apresentação)
- Aquecimento lento passa pela regra de pico, porque a janela acompanha a subida. Só o limiar cobre esse caso.
- Uma mudança permanente de patamar abaixo do limiar continua sinalizada como pico, porque leituras anômalas não entram na janela.
- A janela de 10 leituras é pequena: média e desvio são estimativas ruidosas, e a taxa real de falsos positivos fica acima do valor teórico da regra dos três desvios. Por isso a medimos.
- Não há filtragem de ruído além do piso do desvio. O sensor tem resolução de 0,1 °C.
- A bateria pode esquentar sem throttling e o contrário também.
- A temperatura ambiente não é considerada.
- Dados sintéticos não substituem dados de campo.

## 9. Referências (limiar e unidades)
- Battery University, BU-410, "Charging at High and Low Temperatures": para Li-ion, carga entre 0 °C e 45 °C e descarga entre -20 °C e 60 °C. https://batteryuniversity.com/article/bu-410-charging-at-high-and-low-temperatures
- Battery University, BU-502, "Discharging at High and Low Temperatures": carregar e descarregar a 45 °C reduz a vida útil em ciclos à metade, em comparação a 20 °C. https://batteryuniversity.com/article/bu-502-discharging-at-high-and-low-temperatures
- Wevolver, "How to charge a lithium-ion battery safely and efficiently": a maioria das químicas Li-ion deve ser carregada entre 0 °C e 45 °C, e acima de 45 °C a perda de capacidade se acelera. https://wevolver.com/article/how-to-charge-a-lithium-ion-battery-safely-and-efficiently
- Android, BatteryManager.EXTRA_TEMPERATURE: a documentação oficial diz apenas "inteiro com a temperatura atual". A unidade de décimos de °C é amplamente relatada pela comunidade e deve ser confirmada no aparelho (valor bruto da ordem de 300 a 400). https://developer.android.com/reference/android/os/BatteryManager

Observação: as fontes tratam da célula da bateria (carga e descarga), e não do throttling do sistema. Os valores 45 °C (limiar) e 0 a 60 °C (faixa) são escolhas de projeto fundamentadas nelas, não limites oficiais do Android.

## 10. Trabalho futuro
A leitura do estado térmico do sistema (PowerManager.getCurrentThermalStatus, Android 10 ou superior) foi feita na fase 2 (seção 11). Seguem como trabalho futuro: temperatura ambiente, taxa de variação (°C por minuto), modelos de aprendizado de máquina comparados à linha de base, persistência de histórico e notificações.

## 11. Fase 2: escopo (classificador com vários sinais)
Objetivo: classificar o thermal throttling combinando quatro sinais do aparelho, ainda sem modelo de IA. O detector de temperatura da fase 1 continua sendo a fonte da avaliação da temperatura.

**Funcionais**
- RF-07: ler a cada 5 segundos, sem root e sem permissões adicionais, a frequência atual, o teto e o máximo da CPU (cpufreq no sysfs), o uso da CPU e o status térmico do Android (PowerManager, API 29 ou superior).
- RF-08: classificar cada amostra como NORMAL, AQUECENDO, THROTTLING_PROVAVEL, THROTTLING_CONFIRMADO ou INDETERMINADO, com um motivo em português que identifica a regra aplicada (7 regras em ordem, em docs/classificador-throttling.md).
- RF-09: mostrar o estado e o motivo, os quatro sinais em cards, os gráficos da temperatura e da frequência (% do máximo) e os botões "Simular pico" e "Gerar carga por 60 s".
- RF-10: mostrar um sinal ausente como "indisponível" e ignorar as regras que dependem dele, sem lançar exceção.
- RF-11: oferecer um modo demonstração, com roteiro de 8 fases e faixa "Simulação", para mostrar os estados sem depender de aquecimento real.

**Não funcionais.** Valem RNF-01 a RNF-04. O core continua sem dependência de Android, e as razões de frequência são calculadas em kHz, sem arredondar.

## 12. Fase 2: decisões fechadas
| ID | Decisão |
|---|---|
| D-14 | Quatro sinais e cinco estados. A primeira regra satisfeita decide, na ordem de docs/classificador-throttling.md. |
| D-15 | Contrato v2 no core: `AmostraTelemetria`, `EstadoThrottling`, `ResultadoThrottling` e as portas `TelemetriaSource` e `ThrottlingClassifier` (docs/contrato-core.md). |
| D-16 | Uso da CPU do próprio processo (`Process.getElapsedCpuTime()`), porque `/proc/stat` e `/proc/loadavg` falharam com `EACCES`. Decisão "go com plano B" em docs/validacao/uso-cpu.md. |
| D-17 | Em CPUs com grupos de máximos diferentes, o app usa o grupo de maior frequência máxima, e os três valores de frequência vêm do mesmo grupo. |
| D-18 | Limiares provisórios mantidos na revisão da B3: 38 °C (aquecimento), 40 °C (confirmação), razão do teto abaixo de 0,90, razão de frequência abaixo de 0,70, uso de 70% e status térmico 2. Nenhum throttling real foi provocado para calibrá-los. |
| D-19 | O app configura o detector com variação mínima de 2,0 °C acima da média para um PICO, para que os saltos de atualização da bateria não virem pico. Valor provisório, ainda sem validação no aparelho. O padrão do core permanece 0,0, que mantém o comportamento da fase 1. |

## 13. Fase 2: o que entra e o que não entra
- Entram: os quatro sinais, o classificador, a tela multi-sinal, o modo demonstração, os testes unitários e manuais e a validação em aparelho.
- Pesquisa de estado da arte em docs/pesquisa/, incluindo a viabilidade de previsão de vida útil da bateria. Previsão de vida útil não entra como funcionalidade nesta fase.

## 14. Fase 2: limites (fora do escopo)
- Modelo de IA ou aprendizado de máquina.
- Root, uso global da CPU e qualquer permissão especial.
- Temperatura de GPU ou ambiente, e `getThermalHeadroom` (retornou NaN no Moto G60).
- Persistência de histórico, notificações, serviço em segundo plano e testes instrumentados.
- Medir throttling real em campo com dados rotulados.

## 15. Fase 2: validação
- Frequência e status térmico no Moto G60 com Android 12 (docs/validacao/frequencia-e-status-termico.md).
- Uso da CPU no emulador com API 37 (docs/validacao/uso-cpu.md).
- Tela multi-sinal e casos CT-42 a CT-46 no Xiaomi POCO X8 Pro com Android 16 (docs/evidencias/telemetria-aparelho.md). Os problemas P1 a P8 e o tratamento de cada um estão na seção 11 desse documento. CT-47 e CT-48 constam como verificados manualmente em 03/12/2026 (docs/testes.md), sem captura ou log arquivado.

## 16. Fase 2: trabalho futuro
Teste de campo longo, com CPU e GPU ou jogo real e sem carregador, para provocar e observar throttling real. Calibração dos limiares com dados rotulados. Confirmar no aparelho os valores provisórios (D-18 e D-19). Estudo de viabilidade da previsão de vida útil da bateria.

## 17. Fase 3: escopo (fechamento da POC)
Objetivo: fechar a POC em 04/12/2026 com a pesquisa que fundamenta as decisões, os ajustes do detector e da telemetria, o novo visual, a ferramenta de coleta e a validação no aparelho. Continua sem modelo de IA.

**Funcionais**
- RF-12: mostrar se o aparelho está carregando, em um card "Bateria" ("Carregando", "Na bateria" ou "indisponível"), porque carregar também aquece a bateria.
- RF-13: exportar a sessão em CSV pelo botão "Exportar CSV", com uma linha por amostra (avaliação, estado, motivo e sinais), para a análise da validação.
- RF-14: seguir o tema claro ou escuro do celular, com o visual novo definido no Figma.

**Pesquisa.** Seis documentos em docs/pesquisa/ (R1 a R6), com vereditos para as hipóteses H1 a H7 em docs/pesquisa/sintese-estado-da-arte.md.

## 18. Fase 3: decisões fechadas
| ID | Decisão |
|---|---|
| D-20 | Perfil do detector no app: piso do desvio de 0,5 °C e variação mínima de 2,0 °C para um PICO, definidos na `MainActivity`. O padrão do core permanece 0,1 °C e 0,0, o que mantém os vetores de teste da fase 1. Valores provisórios, ainda sem validação no aparelho. |
| D-21 | O estado de carregamento é informativo: aparece na tela e no CSV e não entra nas regras do classificador. |
| D-22 | A exportação em CSV guarda as amostras só em memória, durante a sessão. Não há persistência entre execuções do app. |
| D-23 | Previsão de vida útil da bateria (SoH e RUL) fica fora da POC. A hipótese H7 foi considerada parcialmente apoiada, como trabalho futuro, porque exige tensão, corrente, histórico e uma referência de capacidade (docs/pesquisa/R5-vida-util-bateria.md). |
| D-24 | Não há modelo de IA na POC. A linha de base estatística vem antes e é a referência para comparar um modelo no futuro, medindo falsos positivos (ADR-002 e docs/pesquisa/R1-anomalia-limiares.md). |

## 19. Fase 3: validação
- Pesquisa R1 a R6 e vereditos de H1 a H7 em docs/pesquisa/.
- Capturas do APK final em docs/evidencias/app/ (arquivos `apk-final-*`).
- Validação da metodologia de avaliação no aparelho (V1, issue #79), com o script de docs/validacao/coleta/. docs/validacao/avaliacao-poc.md define o método e as limitações. Traz também a análise de uma sessão real de 27 minutos (324 amostras, aparelho carregando), com resultados em parte circulares e sem rótulo de cenário. Cenários controlados e outros aparelhos ficam como trabalho futuro.

## 20. Fase 3: limites e trabalho futuro
Os limites da seção 14 continuam valendo. Também ficam fora da POC a previsão de vida útil e o uso da exportação como histórico persistente.

Trabalho futuro, conforme docs/pesquisa/sintese-estado-da-arte.md: coleta rotulada em vários aparelhos para calibrar os limiares e, depois, comparar um modelo leve de aprendizado de máquina com a linha de base; mecanismo contra o travamento da janela em degraus permanentes e taxa de aquecimento em °C por minuto; folga térmica do Android (`getThermalHeadroom`); indicação de quantos sinais estavam disponíveis em cada decisão; e a previsão de vida útil da bateria.
