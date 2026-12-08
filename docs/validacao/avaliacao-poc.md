# Avaliação da POC no aparelho (V1)

**Issue:** #79
**Responsáveis:** Marcelo (roteiro, análise e documento) e Bruno (coleta no aparelho físico)
**Revisor:** Célio
**Branch:** `feature/qa-validacao-poc`
**Status:** método definido e uma sessão real analisada (seção 5). A sessão não tem rótulo de cenário nem leituras `sys_*`, e foi feita no Samsung Galaxy S24 FE do Bruno, não no POCO X8 Pro do M3. As lacunas estão nas seções 5.5 e 9.

## 1. Objetivo

Registrar se o Hornet detecta e classifica o aquecimento do aparelho como esperado, com números de acertos, falsos alertas e atraso. O resultado alimenta a síntese (#69), o artigo (#81) e a apresentação (#82).

Este documento segue o protocolo da seção 8 do R4 (`docs/pesquisa/R4-avaliacao-validacao.md`). Ele não altera o detector, o classificador nem os testes automatizados.

## 2. O que este documento responde

- Quais sinais foram coletados em cada cenário e em quais condições.
- Como as referências foram registradas em colunas separadas.
- O que foi observado em P3, P4, P5 e P8.
- O que permanece como limitação.

## 3. Aparelho e build

| Item | Valor |
|---|---|
| Aparelho | Xiaomi POCO X8 Pro, modelo `2511FPC34G`, codinome `klee` |
| Android | 16 (API 36) |
| Build do app | `develop` após o merge da #78 (A1) |
| Commit do APK | não consta no CSV. Confirmar com o Bruno |
| Pacote | `dev.hornet.observability` |
| Conexão | USB com depuração ativada, salvo indicação contrária na planilha |
| Aparelho da sessão de 03/12 | Samsung Galaxy S24 FE do Bruno (confirmado pela equipe em 08/12/2026; o CSV não registra o modelo). Coerente com os dados: frequência máxima de 3110 MHz (o POCO tem grupos de 2200, 3200 e 3400 MHz) e teto de frequência legível (no POCO a leitura é negada, P1). Versão do Android ainda não registrada |

## 4. Referências separadas

### 4.1 Status térmico maior ou igual a 2

Referência principal: `sys_status_termico >= 2`, lido de `dumpsys thermalservice` pelo script de coleta.

Essa referência não é tratada como verdade absoluta. O R4 registra que o status térmico é um sinal útil, mas não equivale sozinho a perda de desempenho observada.

### 4.2 Teto reduzido

Referência secundária: razão `sys_tetos_khz / sys_maximos_khz` abaixo de 0,90 em pelo menos uma policy.

Quando o aparelho nega a leitura de `scaling_max_freq`, a coluna `sys_tetos_khz` fica com `-` e a referência por teto fica indisponível. Isso deve ser registrado como limitação do aparelho, não como ausência de throttling.

### 4.3 Frequência efetiva e desempenho observado

Quando possível, registrar também a frequência efetiva e um indicador de desempenho, como queda de quadros ou tempo de tarefa. O app atual não mede quadros perdidos. Se não houver medida externa, essa coluna fica como indisponível.

## 5. Resultados

Sigla usada nesta seção: VP, FP, FN e VN são as quatro contagens da matriz de confusão. VP é alerta do app com throttling na referência, FP é alerta sem throttling, FN é ausência de alerta com throttling e VN é ausência de alerta sem throttling. "Alerta do app" significa estado `THROTTLING_PROVAVEL` ou `THROTTLING_CONFIRMADO`.

### 5.1 Sessão analisada

| Item | Valor |
|---|---|
| Arquivo | `docs/evidencias/aparelho/hornet-telemetria-20261203-161331.csv`, exportado pelo botão "Exportar CSV" do app e enviado pelo Bruno |
| Período | 03/12/2026, das 15:46:32 às 16:13:32 (UTC), 27 min |
| Amostras | 324, uma a cada 5 s (mediana 5,01 s, sem lacunas) |
| Modo demonstração | Desligado em todas as amostras |
| Carregando | Sim em todas as amostras |
| Cenário | Sem rótulo. O CSV do app não registra o cenário. É uma sessão contínua que já começa com status térmico 3 |

### 5.2 O que a sessão registrou

| Sinal | Resultado |
|---|---|
| Temperatura da bateria | 41,0 a 44,9 °C, média 43,64 °C. Nenhuma amostra chegou ao limiar de 45 °C |
| Status térmico do Android | 3 (Severo) em 153 amostras (47,2%), 2 (Moderado) em 169 (52,2%) e 1 (Leve) em 2 (0,6%). Status 2 ou mais em 322 de 324 (99,4%) |
| Estado do app | `THROTTLING_CONFIRMADO` em 322 amostras e `AQUECENDO` em 2 (as duas últimas, com status 1). Nenhuma amostra `NORMAL`, `THROTTLING_PROVAVEL` ou `INDETERMINADO` |
| Detector estatístico | `SEM_BASE` em 10 (janela de 10 leituras), `NORMAL` em 314, nenhuma `PICO` e nenhuma `LIMIAR_EXCEDIDO`. Escore z entre -2,96 e +2,84, com 3 amostras acima de 2,5 e nenhuma acima de 3 |
| Frequência máxima | 3110 MHz em todas as amostras |
| Frequência atual | 20 valores distintos, de 672 a 3110 MHz. 672 MHz em 185 amostras (57,1%) |
| Teto de frequência | Legível. Abaixo de 90% do máximo (teto reduzido) em 176 amostras (54,3%) |
| Uso da CPU do app | Ausente na primeira amostra. Pelo menos 70% em 121 amostras (37,3%), máximo de 97,87% |

### 5.3 Matrizes de confusão

As referências são as da seção 4, com uma diferença: como o CSV do app não tem as colunas `sys_*`, A, B e C foram calculadas com as colunas do próprio app (`status_termico`, `teto_freq_mhz`, `freq_max_mhz`, `freq_atual_mhz` e `uso_cpu_pct`). Elas não são leituras independentes do app. A referência C é a frequência atual abaixo de 70% do máximo com uso da CPU de pelo menos 70%.

| Comparação | VP | FP | FN | VN | Recall | Precisão | Taxa de FP |
|---|---:|---:|---:|---:|---:|---:|---:|
| App contra A (status térmico 2 ou mais) | 322 | 0 | 0 | 2 | 100% | 100% | 0% |
| App contra B (teto reduzido) | 176 | 146 | 0 | 2 | 100% | 54,7% | 98,6% |
| App contra C (frequência baixa com uso alto) | 44 | 278 | 0 | 2 | 100% | 13,7% | 99,3% |
| Detector de temperatura sozinho contra A | 0 | 0 | 322 | 2 | 0% | indefinida | 0% |
| Detector de temperatura sozinho contra B | 0 | 0 | 176 | 148 | 0% | indefinida | 0% |

No detector de temperatura sozinho, o alerta é `PICO` ou `LIMIAR_EXCEDIDO`.

Como ler a tabela:

- **Contra A, o resultado é circular.** A regra do classificador confirma o throttling quando o status térmico é 2 ou mais, e o motivo registrado em todas as amostras confirmadas cita esse status. O recall e a precisão de 100% valem por construção e não são validação independente. O R4 já avisa que o status térmico não é verdade absoluta.
- **A e B discordam em 146 de 322 amostras (45,3%).** Nelas o Android reportava status 2 ou 3 com o teto de frequência em 90% do máximo ou mais. Como o app confirma pelo status, essas amostras contam como falso positivo contra B. Isso é divergência entre referências, não prova de erro do app.
- **Só há 2 amostras sem throttling (VN).** A taxa de falsos positivos não tem base estatística nesta sessão. Faltam repouso e recuperação.
- **O detector de temperatura sozinho não detectou nada, e isso é esperado.** Ele procura pico (z acima de 3) ou 45 °C, e a bateria ficou entre 41,0 e 44,9 °C sem pico. O resultado mostra por que o app combina sinais: em 322 amostras o Android reportava throttling e a temperatura, isolada, respondia `NORMAL`.
- **O tempo até o primeiro alerta não é mensurável.** A sessão começou em status 3 e o app confirmou na primeira amostra (0 s). Não há início de aquecimento observado.
- **O estado `THROTTLING_PROVAVEL` e a regra de frequência baixa com uso alto não foram exercitados.** Com status 2 ou mais, a regra do status vem primeiro e esconde as demais.

### 5.4 Situação de P3, P4, P5 e P8

| Problema | Resultado observado | Situação |
|---|---|---|
| P3, falso positivo por salto da temperatura | A temperatura subiu 1,2 a 1,4 °C entre amostras consecutivas em 8 ocasiões, depois de trechos estáveis. O escore z máximo foi 2,84, abaixo de k = 3, e a maior subida (1,4 °C) ficou abaixo da variação mínima de 2,0 °C. Nenhum `PICO` foi gerado, e os dois `AQUECENDO` vieram da faixa de 38 °C, com 42,2 e 41,0 °C | Validado para saltos até 1,4 °C. Saltos de 2,0 °C ou mais não ocorreram na sessão |
| P4, frequência parada na recuperação | O CSV do app não tem a leitura bruta do sistema (`sys_frequencias_khz`) para comparar com a tela, e a sessão não tem trecho de recuperação rotulado. A frequência atual não ficou parada: 20 valores distintos | Não confirmado nem refutado. Continua adiado |
| P5, frequência máxima que muda | `freq_max_mhz` ficou em 3110 MHz nas 324 amostras | Validado em um aparelho |
| P8, throttling real não provocado | O Android reportou status 2 ou 3 em 322 amostras (99,4%), com o aparelho carregando. O app confirmou o throttling com o motivo do status térmico | Parcial. O throttling real foi observado, mas não foi provocado em cenário controlado e não há medida de desempenho (quadros) |

### 5.5 O que a sessão não cobre

- Repouso, carga no app, jogo e recuperação não estão separados. Não há linha de base fria nem transição de Normal para throttling.
- O aparelho estava carregando em todas as amostras, o que aumenta a temperatura e pode ter mantido o status térmico alto.
- O CSV não tem as colunas `sys_*` nem a coluna de cenário que o script de `docs/validacao/coleta/` gera. A comparação com a leitura direta pelo `adb` não foi feita.
- É uma sessão de um único aparelho (Galaxy S24 FE), sem a versão do Android registrada.

### 5.6 Registros pontuais de throttling real no Galaxy S25 Ultra

Além da sessão do S24 FE, há duas capturas de tela com throttling real, feitas pelo Eduardo no Samsung Galaxy S25 Ultra (SM-S938B). São registros pontuais: não há CSV, cenário rotulado nem hora de início da carga.

| Item | Captura da tela multi-sinal (fase 2) | Captura do APK final (fase 3) |
|---|---|---|
| Arquivo | `docs/evidencias/app/multisinal-carga-confirmado-real.png` | `docs/evidencias/app/apk-final-carga-confirmado-real.png` (gráficos em `apk-final-carga-confirmado-real-graficos.png`) |
| Data do commit | 27/11/2026 | 07/12/2026 |
| Versão do app | Interface anterior, antes da fixação do grupo de maior máximo (P5) | Versão final, com a nova interface |
| Estado | Throttling confirmado, motivo "O Android reportou nível térmico 2" | Throttling confirmado, mesmo motivo |
| Status térmico | Moderado (2) | Moderado (2) |
| Bateria | 35,3 °C | 34,5 °C, na bateria (sem carregador) |
| Frequência | 2918 de 3532 MHz (83%) | 2841 de 4473 MHz (64%); teto de 2841 MHz (64% do máximo) |
| Uso da CPU do app | 98% | 98% |

Leitura:

- As duas capturas mostram o Android confirmando throttling com a bateria abaixo dos limiares de 38 e 40 °C do classificador, o que apoia H1 e a prioridade da regra 2.
- Na captura do APK final, o aparelho estava na bateria e o teto caiu para 64% do máximo. Aqui o status térmico e o teto reduzido (referência B) concordam, ao contrário das 146 amostras divergentes da sessão do S24 FE, que estava carregando.
- O máximo de 3532 MHz na primeira captura e o de 4473 MHz na segunda são do mesmo aparelho. O SoC do S25 Ultra tem grupos de núcleos com máximos diferentes, e a versão anterior do app podia ler um grupo que não era o de maior máximo. A versão final fixa a leitura no grupo de maior máximo (P5).
- Por serem capturas isoladas, não entram nas matrizes de confusão da seção 5.3.

## 6. CT-47 e CT-48

| Caso | Situação | Observação |
|---|---|---|
| CT-47, modo demonstração para `INDETERMINADO` | Registrado como manual verificado | `docs/testes.md` registra "Manual verificado". Não há captura ou log arquivado nesta pasta. |
| CT-48, sinais ausentes e unidades na tela | Registrado como manual verificado | `docs/testes.md` registra "Manual verificado". Os 345 décimos apareceram como 34,5 °C e a frequência aparece em MHz. Não há captura ou log arquivado nesta pasta. |

A ausência de captura arquivada é uma limitação de evidência, não uma conclusão de que o caso não foi executado. O registro disponível é o do documento de testes.

## 7. Ameaças à validade

- Um aparelho só, com Android 16 da Xiaomi. O comportamento pode variar em outros fabricantes.
- O cabo USB mantém o aparelho carregando durante a coleta, o que altera o regime térmico. Registrar a forma de conexão e, se possível, desativar o carregamento nas opções de desenvolvedor.
- A leitura da tela e a leitura do sistema ocorrem no mesmo ciclo, mas não no mesmo instante. Diferenças pequenas podem ser defasagem.
- O intervalo de 5 s pode perder transições rápidas.
- O status térmico do Android é um sinal do sistema, não uma medida independente de perda de desempenho.
- A classe positiva pode ser rara. Precisão e recall são mais informativos que acurácia.
- O app mede a temperatura da bateria, não a temperatura de carcaça ou de pele.
- O uso de CPU é o do próprio processo, não a carga total do sistema.
- O tempo até o primeiro alerta depende da marca de início do cenário e da primeira amostra com referência positiva.

## 8. Critérios de aceite da #79

| Critério | Situação |
|---|---|
| CSVs brutos em `docs/evidencias/aparelho/` | Disponível: um CSV exportado pelo app, com 324 amostras |
| Documento com as métricas | Atendido com ressalva: matrizes de confusão contra três referências na seção 5.3, com resultado circular contra A e sem tempo até o primeiro alerta |
| Cada resultado indica sessão e cenário | Sessão indicada pelo nome do arquivo. Cenário não rotulado (seção 5.1) |
| P3, P4, P5 e P8 registrados | Registrados na seção 5.4. P4 não pôde ser verificado |
| CT-47 e CT-48 executados ou justificados | registrados em `docs/testes.md`, sem captura arquivada |
| Contagem de testes atualizada | atualizada em `docs/evidencias/ci-e-testes.md` |

## 9. Limitações

- Não existe verdade de referência independente. As três referências da seção 4 são sinais do próprio sistema, e a métrica contra A é circular.
- O CSV exportado pelo app, sozinho, não atende aos critérios da V1 porque não tem cenário nem leituras `sys_*`.
- A referência por teto pode ficar indisponível no POCO X8 Pro, conforme P1 do M3.
- O protocolo do R4 não define latência alvo, número mínimo de repetições nem tempo de estabilização térmica. Essas lacunas permanecem.

## 10. Referências internas

- `docs/pesquisa/R4-avaliacao-validacao.md`, protocolo da seção 8 e ameaças da seção 10.
- `docs/evidencias/telemetria-aparelho.md`, evidências do M3 e problemas P1 a P8.
- `docs/testes.md`, catálogo de casos de teste.
- `docs/evidencias/ci-e-testes.md`, contagem de testes e situação dos casos manuais.
