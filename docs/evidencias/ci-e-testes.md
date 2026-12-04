# Evidências de CI e testes manuais

Responsável: Marcelo Almeida (QA). Este arquivo registra a execução verde do CI e os casos manuais CT-20 a CT-24 e CT-42 a CT-48 de `docs/testes.md`.

## Pipeline

- Execução verde do CI: https://github.com/celiobenj/hornet-seldon/actions/runs/45072070324
- Artefato `apk-e-relatorios`: https://github.com/celiobenj/hornet-seldon/actions/runs/45072070324/artifacts/14772978845

### Fase 2: `develop` em 27/11/2026

- Execução verde do CI no commit `f5ab193` (merge do PR #61), em 27/11/2026: https://github.com/celiobenj/hornet-seldon/actions/runs/46012231800
- Comando local `./gradlew assembleDebug testDebugUnitTest :core:test` no mesmo commit, em 28/11/2026: `BUILD SUCCESSFUL`.

| Módulo | Tarefa | Testes | Falhas | Erros | Ignorados |
|---|---|---:|---:|---:|---:|
| `core` | `:core:test` | 98 | 0 | 0 | 0 |
| `app` | `testDebugUnitTest` | 80 | 0 | 0 | 0 |
| Total | | 178 | 0 | 0 | 0 |

A contagem vem dos relatórios XML em `core/build/test-results/test/` e `app/build/test-results/testDebugUnitTest/`.

### Fase 3: após o congelamento de 03/12/2026

- Comando local `./gradlew assembleDebug testDebugUnitTest :core:test` em 04/12/2026, depois do congelamento de 03/12/2026 às 12h: `BUILD SUCCESSFUL`.
- Contagem extraída dos relatórios XML gerados pelo comando.

| Módulo | Tarefa | Testes | Falhas | Erros | Ignorados |
|---|---|---:|---:|---:|---:|
| `core` | `:core:test` | 111 | 0 | 0 | 0 |
| `app` | `testDebugUnitTest` | 116 | 0 | 0 | 0 |
| Total | | 227 | 0 | 0 | 0 |

## Métricas de sucesso

Os valores medidos pelo teste automatizado `AvaliacaoSinteticaTest` estão registrados em [metrica-sintetica.md](metrica-sintetica.md). A meta vem da seção 6 de `docs/escopo.md`.

| Métrica | Meta | Valor medido | Situação |
|---|---|---|---|
| Recall nos picos injetados | Pelo menos 90% | 100% (5 de 5 picos) | Atingida |
| Taxa de falsos positivos | No máximo 5% | 2,70% (5 de 185 leituras) | Atingida |

Esses números vêm da série sintética determinística do módulo `core`. Não foram recalculados no emulador, porque a temperatura foi definida manualmente com `adb` e não há rótulos independentes nesse cenario.

## Testes manuais

| Caso | Resultado | Observação |
|---|---|---|
| CT-20 | SUCESSO | Sem observação adicional informada. |
| CT-21 | SUCESSO | Sem observação adicional informada. |
| CT-22 | SUCESSO | Sem observação adicional informada. |
| CT-23 | SUCESSO | Sem observação adicional informada. |
| CT-24 | SUCESSO | Sem observação adicional informada. |

### Tela multi-sinal no aparelho físico (CT-42 a CT-48)

CT-42 a CT-46 foram executados em 28/11/2026 no Xiaomi POCO X8 Pro, com Android 16 (API 36), usando o build da `develop` no commit `f5ab193`. CT-47 e CT-48 foram registrados como verificados em 03/12/2026, sem captura arquivada. Valores, capturas e problemas de CT-42 a CT-46 em [telemetria-aparelho.md](telemetria-aparelho.md).

| Caso | Resultado | Observação |
|---|---|---|
| CT-42 | SUCESSO | `Normal` em repouso, os quatro cards visíveis. Uso `indisponível` só na primeira amostra. |
| CT-43 | SUCESSO | Uso de 0% para até 95%, frequência a 75% a 82% do máximo, estado `Normal` com 36,3 °C e status térmico 0. |
| CT-44 | SUCESSO | `Aquecendo` no modo demonstração (38,2 °C) e no `Simular pico` (42,3 °C). |
| CT-45 | SUCESSO | `Throttling provável` com teto a 85% do máximo. O roteiro não tem o cenário de frequência baixa com uso alto. |
| CT-46 | SUCESSO | `Throttling confirmado` com status térmico 2. O roteiro não tem o cenário de teto 0,80 com 40 °C. |
| CT-47 | VERIFICADO, SEM CAPTURA | Marcado como "Manual verificado" em `docs/testes.md`. Não há captura ou log arquivado nesta pasta. |
| CT-48 | VERIFICADO, SEM CAPTURA | Marcado como "Manual verificado" em `docs/testes.md`. Os 345 décimos apareceram como 34,5 °C e a frequência aparece em MHz. Não há captura ou log arquivado nesta pasta. |

A análise da coleta da V1 e a situação detalhada de P3, P4, P5 e P8 ficam em [avaliacao-poc.md](../validacao/avaliacao-poc.md).
