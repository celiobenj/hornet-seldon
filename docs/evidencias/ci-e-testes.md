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

Executados em 28/11/2026 no Xiaomi POCO X8 Pro, com Android 16 (API 36), usando o build da `develop` no commit `f5ab193`. Valores, capturas e problemas encontrados em [telemetria-aparelho.md](telemetria-aparelho.md).

| Caso | Resultado | Observação |
|---|---|---|
| CT-42 | SUCESSO | `Normal` em repouso, os quatro cards visíveis. Uso `indisponível` só na primeira amostra. |
| CT-43 | SUCESSO | Uso de 0% para até 95%, frequência a 75% a 82% do máximo, estado `Normal` com 36,3 °C e status térmico 0. |
| CT-44 | SUCESSO | `Aquecendo` no modo demonstração (38,2 °C) e no `Simular pico` (42,3 °C). |
| CT-45 | SUCESSO | `Throttling provável` com teto a 85% do máximo. O roteiro não tem o cenário de frequência baixa com uso alto. |
| CT-46 | SUCESSO | `Throttling confirmado` com status térmico 2. O roteiro não tem o cenário de teto 0,80 com 40 °C. |
| CT-47 | NÃO EXECUTADO | O modo demonstração não tem temperatura inválida, e 61 °C definido por `adb` encerrou o app. |
| CT-48 | PARCIAL | 345 décimos apareceram como 34,5 °C e a frequência aparece em MHz. Falta um cenário com sinais ausentes. |
