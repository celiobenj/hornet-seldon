# AGENTS.md: contexto do projeto Hornet

Leia este arquivo inteiro antes de qualquer tarefa. Ele vale para Codex, Claude Code, Antigravity e qualquer outro agente de IA usado neste repositório. No Claude Code, o arquivo CLAUDE.md importa este.

## O que é o projeto
Equipe Hornet, Trilha A (Inteligência Artificial), Missão 01 do SELDON (Engenharia em equipe).

Projeto Android de observabilidade térmica, sem modelo de IA, em três fases:
- Fase 1 (até 23/11): linha de base estatística (média móvel e desvio padrão) mais um limiar absoluto para detectar aquecimento anormal da bateria. Release `v1.0.0`.
- Fase 2 (25/11 a 30/11): classificador de thermal throttling com quatro sinais (temperatura da bateria, frequência da CPU, uso da CPU do próprio app e status térmico do Android), tela multi-sinal e modo demonstração.
- Fase 3 (01/12 a 04/12): pesquisa de estado da arte (R1 a R6 em `docs/pesquisa/`), ajustes finais, validação da metodologia, artigo, apresentação e release `v2.0.0`.

Público: pessoas que exigem muito do celular, especialmente gamers mobile, afetadas por thermal throttling (redução de desempenho por superaquecimento).

Entrega final: sexta-feira, 04/12/2026, às 10h. A release `v2.0.0` sai até 9h30, e cada integrante apresenta a própria parte do trabalho desde a fase 1. O cronograma, a divisão e as regras da reta final estão na issue #84 (Guia da fase 3).

Leia também: docs/escopo.md (escopo das fases 1 e 2), docs/arquitetura.md e docs/contrato-core.md (código do contrato e regras do detector). As tarefas de cada pessoa estão nas issues do GitHub (aba Issues, filtro `assignee:@me`), e o fluxo de Git, PR e cronograma está na issue fixada "Guia do time".

## Stack
Kotlin, Jetpack Compose, Gradle (Kotlin DSL), JUnit 4, Java 17 (Temurin). Apenas dois módulos: `app` (Android) e `core` (Kotlin puro, sem Android). Não crie outros módulos.

## Arquitetura em uma frase
Hexagonal leve: o `core` define as regras e as interfaces (portas `AnomalyDetector` e `TemperatureSource`); o `app` implementa a leitura da bateria (adaptador) e a interface. O `app` depende do `core`; o `core` nunca depende do `app` nem de qualquer coisa do Android.

Na fase 2 o `core` ganhou o contrato v2: `AmostraTelemetria`, `EstadoThrottling`, `ResultadoThrottling` e as portas `TelemetriaSource` e `ThrottlingClassifier` (frequência da CPU, uso da CPU e status térmico, além da temperatura). O `app` implementa a `TelemetriaSource` com adaptadores do Android. Detalhes em `docs/contrato-core.md` (seção 6) e `docs/classificador-throttling.md`.

## Regras do detector (resumo; detalhes e vetores de teste em docs/contrato-core.md)
Ordem de decisão para cada leitura (parâmetros padrão: janela N = 10, k = 3, piso do desvio 0,1 °C, limiar 45 °C, faixa válida 0 a 60 °C):
1. Valor não finito (NaN, infinito) ou fora da faixa: INVALIDA. Não entra na janela.
2. Valor maior ou igual ao limiar: LIMIAR_EXCEDIDO. Vale mesmo sem base e não entra na janela.
3. Janela com menos de N leituras: SEM_BASE. A leitura entra na janela.
4. z = (x - média) / max(desvio, piso), com desvio populacional da janela. Se z > k: PICO. Não entra na janela. Só subidas contam; queda brusca não é anomalia.
5. Caso contrário: NORMAL. Entra na janela e a mais antiga sai.

Esses são os padrões do `core`, usados pelos vetores de teste V-01 a V-14. O app configura o detector com um perfil próprio: `variacaoMinimaPicoCelsius = 2.0` (correção do P3, pesquisa R1) e, depois da issue #78, `pisoDesvioCelsius = 0.5`. Não mude os padrões do `core` para ajustar o app.

O Android entrega a temperatura da bateria em décimos de °C (345 significa 34,5 °C) e nunca em °F.

## Idioma e estilo
- Respostas, comentários, mensagens de commit e documentação em português do Brasil.
- Identificadores de código em português sem acentos (Temperatura, Avaliacao), como no contrato.
- Sem emojis e sem travessão. Use vírgula, dois-pontos ou hífen.
- Código simples e legível, funções curtas, sem bibliotecas novas sem necessidade.

## Comandos
```bash
./gradlew assembleDebug testDebugUnitTest :core:test
```
No Windows: `.\gradlew.bat assembleDebug testDebugUnitTest :core:test`. O comando precisa passar antes de qualquer PR. `testDebugUnitTest` roda os testes do módulo `app` e `:core:test` roda os do módulo `core`.

## Git (obrigatório)
- Nunca faça commit direto em `main` ou `develop`. Trabalhe em uma `feature/*` criada a partir de `develop`.
- Commits atômicos (uma mudança lógica por commit), em Conventional Commits, em português, no imperativo, sem ponto final, até 72 caracteres. Exemplo: `feat(core): aplica limiar absoluto no detector`. Tipos: feat, fix, docs, test, refactor, chore, ci.
- Não inclua trailers de coautoria nem links de conversa nas mensagens de commit. O uso de IA é registrado na descrição do PR.
- Antes de abrir o PR: `git fetch origin`, `git merge origin/develop`, rodar o comando de testes e `git push`.
- Todo PR usa o template de .github/pull_request_template.md e precisa de uma aprovação de outro integrante e do CI verde.
- Nunca use `git push --force`.

## Posse de arquivos (evita conflito de merge)
Edite apenas os arquivos da sua posse. Se precisar mudar um arquivo de outra pessoa, peça no grupo.

| Pessoa | GitHub | Arquivos |
|---|---|---|
| Célio (líder, Backend) | celiobenj | `settings.gradle.kts`, `build.gradle.kts` (raiz), `gradle/wrapper/`, `gradlew`, `core/build.gradle.kts`, contrato do core (`Temperatura.kt`, `StatusLeitura.kt`, `Avaliacao.kt`, `ConfiguracaoDetector.kt`, `AnomalyDetector.kt`, `TemperatureSource.kt`) e `TemperaturaBasicaTest.kt`, `.github/`, `.gitattributes`, `AGENTS.md`, `CLAUDE.md`, `README.md` e todo o `docs/` exceto os arquivos das outras pessoas |
| Bruno (Backend) | Bruno-Bras | `core/src/main/kotlin/dev/hornet/observability/core/BaselineDetector.kt`, `JanelaMovel.kt`, `core/src/test/kotlin/dev/hornet/observability/core/BaselineDetectorTest.kt`, `JanelaMovelTest.kt`, `docs/decisoes/ADR-002.md`, `docs/evidencias/sessao-real.md` |
| Eduardo (Frontend) | ewmneng25 | `app/` inteiro, `gradle/libs.versions.toml` (depois da fundação) e `docs/evidencias/app/` |
| David (QA, Full Stack) | DavidIsrael1026 | em `core/src/test/kotlin/dev/hornet/observability/core/`: `SerieSintetica.kt`, `SerieSinteticaTest.kt` e `AvaliacaoSinteticaTest.kt`; além de `docs/evidencias/metrica-sintetica.md` |
| Marcelo (QA) | Marcelo-Heitor-de-Almeida-Lira | em `core/src/test/kotlin/dev/hornet/observability/core/`: `TemperaturaConversaoTest.kt` e `CenariosDeUnidadeTest.kt`; além de `docs/testes.md` e `docs/evidencias/ci-e-testes.md` |

### Posse de arquivos na fase 2 (25/11 a 27/11)
Vale além da tabela acima. Arquivos novos, por pessoa:

| Pessoa | Arquivos novos da fase 2 |
|---|---|
| Célio | em `core/src/main/kotlin/dev/hornet/observability/core/`: `AmostraTelemetria.kt`, `EstadoThrottling.kt`, `ResultadoThrottling.kt`, `TelemetriaSource.kt` e `ThrottlingClassifier.kt`; em `core/src/test/kotlin/dev/hornet/observability/core/`: `AmostraTelemetriaTest.kt`; além de `README.md`, `docs/arquitetura.md`, `docs/escopo.md` e `docs/contrato-core.md` |
| Bruno | em `core/src/main/kotlin/dev/hornet/observability/core/`: `ClassificadorThrottling.kt` e `ConfiguracaoThrottling.kt`; em `core/src/test/kotlin/dev/hornet/observability/core/`: `ClassificadorThrottlingTest.kt`; além de `docs/classificador-throttling.md` |
| David | em `app/src/main/java/dev/hornet/observability/data/`: `FrequenciaCpuSource.kt`, `UsoCpuSource.kt`, `StatusTermicoSource.kt` e `TelemetriaAndroidSource.kt`; em `app/src/test/java/dev/hornet/observability/data/`: os testes novos dos leitores; além de `docs/validacao/frequencia-e-status-termico.md` |
| Eduardo | o restante de `app/` (inclui `ui/`, o ViewModel e `MainActivity.kt`) e `docs/evidencias/app/` |
| Marcelo | em `core/src/test/kotlin/dev/hornet/observability/core/`: `ClassificadorThrottlingCenariosTest.kt`; além de `docs/validacao/uso-cpu.md`, `docs/testes.md`, `docs/evidencias/ci-e-testes.md`, `docs/evidencias/telemetria-aparelho.md` e `docs/evidencias/aparelho/` |

### Posse de arquivos na fase 3 (01/12 a 04/12)
Vale além das tabelas acima. Detalhes e autorizações na issue #84.

| Pessoa | Arquivos |
|---|---|
| Célio | `docs/pesquisa/sintese-estado-da-arte.md`, `docs/pesquisa/README.md`, `docs/validacao/coleta/`, `README.md` e `AGENTS.md` |
| Bruno | Os arquivos listados na issue #78, com a autorização registrada lá |
| Eduardo | `app/src/main/java/dev/hornet/observability/ui/` e `docs/evidencias/app/` |
| David | `docs/artigo/` |
| Marcelo | `docs/pesquisa/R5-*.md`, `docs/validacao/avaliacao-poc.md`, `docs/testes.md`, `docs/evidencias/ci-e-testes.md` e `docs/evidencias/aparelho/` |

### Regras da reta final
- O código congela na quinta 03/12 às 12h. Depois disso só entram documentação, evidências, artigo e release.
- O visual do app (#80) não muda o estado do ViewModel, as regras, os adaptadores nem os textos de motivo do classificador.
- Nenhum número entra no artigo, no README ou nos slides sem fonte no repositório. Nenhuma referência entra sem DOI ou URL conferido.
- Não use `adb shell dumpsys battery set temp 610` no aparelho (problema P6).

## Definição de pronto
- O projeto compila e o comando de testes passa.
- Só arquivos da sua posse foram alterados.
- Nenhum módulo ou pasta vazia foi criado.
- Commits atômicos, com mensagens no padrão.
- PR aberto com o template preenchido, CI verde e uma aprovação.

## Para o agente de IA
- Confirme com a pessoa qual issue do GitHub ela está executando e respeite a posse de arquivos dela.
- Proponha um plano e liste os arquivos que serão criados ou alterados antes de editar.
- Rode o comando de testes e mostre o resultado antes de propor commits.
- Explique o que fez em linguagem simples quando a pessoa pedir. O objetivo do projeto também é aprender.
