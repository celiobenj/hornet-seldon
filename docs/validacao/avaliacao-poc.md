# Avaliação da POC no aparelho (V1)

**Issue:** #79
**Responsáveis:** Marcelo (roteiro, análise e documento) e Bruno (coleta no aparelho físico)
**Revisor:** Célio
**Branch:** `feature/qa-validacao-poc`
**Status:** estrutura e método definidos. Os valores dos cenários reais dependem da coleta no aparelho.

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
| Commit do APK | preencher na coleta |
| Pacote | `dev.hornet.observability` |
| Conexão | USB com depuração ativada, salvo indicação contrária na planilha |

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

As métricas a serem calculadas precisam de uma *ground truth*, não presente nos dados apresentados.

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
| CSVs brutos em `docs/evidencias/aparelho/` | Disponíveis |
| Documento com as métricas | Não disponível (necessário *ground truth*) |
| Cada resultado indica sessão e cenário | o CSV tem `cenario`; a planilha da seção 4 liga sessão, cenário e condições |
| P3, P4, P5 e P8 registrados | Necessita da avaliação das métricas |
| CT-47 e CT-48 executados ou justificados | registrados em `docs/testes.md`, sem captura arquivada |
| Contagem de testes atualizada | atualizada em `docs/evidencias/ci-e-testes.md` |

## 9. Limitações

- As métricas só podem ser calculadas com dados que apresentem *ground truth*.
- O CSV exportado pelo app, sozinho, não atende aos critérios da V1 porque não tem cenário nem leituras `sys_*`.
- A referência por teto pode ficar indisponível no POCO X8 Pro, conforme P1 do M3.
- O protocolo do R4 não define latência alvo, número mínimo de repetições nem tempo de estabilização térmica. Essas lacunas permanecem.

## 10. Referências internas

- `docs/pesquisa/R4-avaliacao-validacao.md`, protocolo da seção 8 e ameaças da seção 10.
- `docs/evidencias/telemetria-aparelho.md`, evidências do M3 e problemas P1 a P8.
- `docs/testes.md`, catálogo de casos de teste.
- `docs/evidencias/ci-e-testes.md`, contagem de testes e situação dos casos manuais.
