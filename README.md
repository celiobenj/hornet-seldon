# Hornet | Trilha A | SELDON Missão 01

Repositório da equipe **Hornet** (tema Hollow Knight), Trilha A (Inteligência Artificial), Desafio 01 do SELDON: um app Android de observabilidade térmica, com arquitetura, Git Flow, testes e integração contínua. A fase 1 entregou a linha de base de temperatura da bateria. A fase 2 (v2) classifica o thermal throttling com vários sinais do aparelho. A fase 3 fechou a POC: pesquisa do estado da arte, ajustes do detector e da telemetria, novo visual, exportação em CSV e a metodologia de validação no aparelho.

## O problema

**Cenário.** Aparelhos Android reduzem o desempenho (thermal throttling) quando esquentam. Em partidas longas de jogos o aquecimento é gradual, e a pessoa só percebe a queda de fluidez quando o sistema já está limitando o aparelho. Falta, dentro do próprio app, uma forma simples de saber se a temperatura da bateria saiu do comportamento recente ou passou de um limite seguro.

**Público.** Pessoas que exigem muito do celular, em especial gamers mobile.

**O throttling não aparece só na temperatura.** O sistema pode reduzir a frequência da CPU sem que a temperatura da bateria passe de um limite fixo, e a bateria pode esquentar sem haver throttling. A temperatura da bateria é um indicador indireto. Por isso a v2 combina quatro sinais: a temperatura da bateria, a frequência da CPU, o uso da CPU e o status térmico do Android.

**Objetivo.** Na fase 1, construir a **linha de base** de detecção de aquecimento anormal da temperatura, sem modelo de IA. Na fase 2, classificar o thermal throttling com os quatro sinais, ainda sem modelo de IA. A linha de base continua sendo a referência para comparar modelos no futuro, medindo falsos positivos.

**Como funciona.** A cada 5 segundos o app lê os quatro sinais. O detector avalia a temperatura da bateria como NORMAL, PICO (subida brusca em relação às últimas 10 leituras, medida por média móvel e desvio padrão), LIMIAR_EXCEDIDO (45 °C ou mais), SEM_BASE (ainda calibrando) ou INVALIDA (valor impossível, como °F lido como °C). O classificador combina essa avaliação com os demais sinais, aplica 7 regras em ordem e devolve um estado com o motivo em português. No app, o detector usa o perfil da fase 3: piso do desvio de 0,5 °C e variação mínima de 2,0 °C acima da média para contar como PICO (o padrão do core continua 0,1 °C e 0,0 °C). O app também lê se o aparelho está carregando. Essa informação aparece na tela e no CSV, mas não entra nas regras.

| Estado | Quando aparece (valores padrão, provisórios) |
|---|---|
| NORMAL | Nenhuma das regras abaixo foi acionada. |
| AQUECENDO | A temperatura teve um PICO ou chegou a 45 °C, ou atingiu 38 °C. |
| THROTTLING_PROVAVEL | O teto de frequência está abaixo de 90% do máximo com a bateria a 38 °C, ou a frequência está abaixo de 70% do máximo com uso da CPU de 70% ou mais e a bateria a 38 °C. |
| THROTTLING_CONFIRMADO | O Android reporta status térmico 2 (`MODERATE`) ou mais, ou o teto está abaixo de 90% do máximo com a bateria a 40 °C. |
| INDETERMINADO | A temperatura é inválida. A tela mostra "Dados insuficientes". |

As regras completas, a ordem de decisão e os vetores de teste estão em [docs/classificador-throttling.md](docs/classificador-throttling.md). Quando um sinal não existe no aparelho, ele aparece como "indisponível" e o classificador usa os que há (veja [Limitações](#limitações)).

**Requisitos, limites e decisões.** Veja [docs/escopo.md](docs/escopo.md). Resumo dos limites: sem modelo de IA, sem root, sem persistência, sem serviço em segundo plano, sem testes instrumentados. O uso da CPU é o do próprio app, e a temperatura da bateria é um indicador indireto.

**Métrica de sucesso.** Em uma série sintética determinística (semente 42, 200 leituras, 5 picos de +6 °C injetados), detectar pelo menos 90% dos picos com no máximo 5% de falsos positivos. A medição é um teste automatizado. Ela comprova o funcionamento do detector de temperatura, não a eficácia em campo. O classificador da v2 é verificado por vetores de teste e por testes manuais no aparelho, sem uma métrica de campo.

## Arquitetura

Dois módulos, em estilo hexagonal leve: `core` (Kotlin puro: regras e interfaces) e `app` (Android: leitura dos sinais do aparelho e interface). O `app` depende do `core`, nunca o contrário.

A classificação de thermal throttling combina quatro sinais: temperatura da bateria, frequência da CPU, uso da CPU e status térmico do Android. O `TelemetriaAndroidSource` (app) reúne os sinais em uma `AmostraTelemetria` (core). O `AnomalyDetector` avalia a temperatura e o `ThrottlingClassifier` decide o estado final com todos os sinais. O uso da CPU é o do próprio processo do app (plano B), porque o Android não permite ler o uso do sistema inteiro sem privilégios.

```mermaid
flowchart LR
  subgraph android["Fontes do Android"]
    F1["Intent da bateria (temperatura e carregamento)"]
    F2["cpufreq no sysfs"]
    F3["Process.getElapsedCpuTime"]
    F4["PowerManager.getCurrentThermalStatus"]
  end
  subgraph app["Módulo app (Android)"]
    BS["BatteryTemperatureSource"]
    FS["FrequenciaCpuSource"]
    US["UsoCpuSource (uso do processo, plano B)"]
    ST["StatusTermicoSource"]
    TA["TelemetriaAndroidSource (adaptador composto, lê carregando)"]
    FD["FonteDemonstracao (roteiro simulado)"]
    VM["TelemetriaViewModel (ciclo de 5 s, histórico, demo, CSV)"]
    GC["GeradorDeCarga"]
    EX["ExportadorTelemetriaCsv"]
    MA["MainActivity (monta e injeta)"]
    UI["Tela e gráficos (Compose)"]
  end
  subgraph core["Módulo core (Kotlin puro)"]
    TE(["TemperatureSource (porta de saída)"])
    TS(["TelemetriaSource (porta de saída)"])
    AM["AmostraTelemetria"]
    AD(["AnomalyDetector (porta de entrada)"])
    BD["BaselineDetector"]
    TC(["ThrottlingClassifier (porta de entrada)"])
    CT["ClassificadorThrottling"]
    RT["ResultadoThrottling (estado e motivo)"]
  end
  F1 --> BS
  F1 -- carregando --> TA
  F2 --> FS
  F3 --> US
  F4 --> ST
  BS -- implementa --> TE
  TA -- implementa --> TS
  FD -- implementa --> TS
  TA -- usa --> BS
  TA -- usa --> FS
  TA -- usa --> US
  TA -- usa --> ST
  TA -- monta --> AM
  BD -- implementa --> AD
  CT -- implementa --> TC
  CT -- devolve --> RT
  MA -- injeta fonte, detector e classificador --> VM
  VM -- lê com lerAtual --> TS
  VM -- avalia a temperatura --> AD
  VM -- classifica amostra e avaliação --> TC
  VM -- inicia --> GC
  VM -- exporta --> EX
  VM -- estado da tela --> UI
```

A mesma arquitetura em imagem:

![Arquitetura v2: fontes do Android, módulo app e módulo core](docs/arquitetura-v2.png)

Detalhes em [docs/arquitetura.md](docs/arquitetura.md). Decisões registradas em [docs/decisoes/](docs/decisoes/): ADR-001 (módulos core e app) e ADR-002 (linha de base com z-score e limiar). As regras do classificador estão em [docs/classificador-throttling.md](docs/classificador-throttling.md).

## Como executar

Pré-requisitos: Android Studio com JDK 17 e um aparelho ou emulador Android.

```bash
git clone https://github.com/celiobenj/hornet-seldon.git
cd hornet-seldon
./gradlew assembleDebug testDebugUnitTest :core:test
```

No Windows use `.\gradlew.bat` no lugar de `./gradlew`. O APK de depuração fica em `app/build/outputs/apk/debug/`. Para rodar o app, abra o projeto no Android Studio e execute o módulo `app`.

**Usando o app.** A tela mostra o estado e o motivo, os cards de temperatura da bateria, frequência da CPU, uso da CPU e status térmico do Android, e os gráficos da temperatura e da frequência (% do máximo). Um card "Bateria" mostra se o aparelho está carregando, e o visual segue o tema claro ou escuro do celular. Quatro botões ajudam a demonstrar e a coletar:

- **Simular pico:** soma 6 °C à leitura base para mostrar um pico.
- **Gerar carga por 60 s:** cria carga de CPU dentro do app, por 60 segundos.
- **Exportar CSV:** salva as amostras da sessão (uma linha por amostra) em um arquivo, para a análise da validação.
- **Modo demonstração:** troca a leitura real por um roteiro de 8 fases, com faixa "Simulação", que percorre os estados e os casos de sinais ausentes e de temperatura inválida. O botão "Sair do modo demonstração" volta à leitura real.

## Estratégia de branches

- `main`: estável, sem commits diretos. Recebe apenas o PR final de `develop`.
- `develop`: integração das funcionalidades revisadas. Branch padrão.
- `feature/*`: uma tarefa por branch, criada a partir de `develop`.
- Toda mudança entra por Pull Request com uma aprovação de outro integrante e o CI verde.
- Commits atômicos em Conventional Commits.
- Release e hotfix só se houver necessidade real.

## Testes e CI

- O que é testado: conversão de unidades, regras do detector (valores inválidos, limiar, pico, fronteiras de k, piso do desvio, reinício), avaliação em série sintética (detecção e falsos positivos), o classificador de throttling (CT-25 a CT-41), os adaptadores de telemetria do app, o mapeamento da tela multi-sinal e o roteiro do modo demonstração. Testes manuais no aparelho: CT-20 a CT-24 e CT-42 a CT-48. Plano completo em [docs/testes.md](docs/testes.md) e contagens por execução em [docs/evidencias/ci-e-testes.md](docs/evidencias/ci-e-testes.md).
- Contagem em 04/12/2026, depois do congelamento do código: 227 testes automatizados, medidos pela execução local de `./gradlew assembleDebug testDebugUnitTest :core:test` (111 no módulo `core` e 116 no módulo `app`, sem falhas, erros ou testes ignorados). O registro está em [docs/evidencias/ci-e-testes.md](docs/evidencias/ci-e-testes.md).
- Rodar localmente: `./gradlew assembleDebug testDebugUnitTest :core:test`.
- CI: workflow em [.github/workflows/ci.yml](.github/workflows/ci.yml), executado a cada PR para `develop` e `main` e a cada push em `develop`. Gera como artefato o APK de depuração e os relatórios de teste, na aba Actions do GitHub.

## Evidências

- **Métrica na série sintética** (semente 42, 200 leituras, 5 picos de +6 °C): recall de 100% (5 de 5 picos) e 2,70% de falsos positivos (5 de 185 leituras), dentro da meta de pelo menos 90% e no máximo 5%. Reprodução e limitações em [docs/evidencias/metrica-sintetica.md](docs/evidencias/metrica-sintetica.md). Os números vêm de dados sintéticos e não comprovam a eficácia em uso real.
- **CI:** execuções na [aba Actions](https://github.com/celiobenj/hornet-seldon/actions). Cada execução anexa o APK de depuração e os relatórios de teste no artefato `apk-e-relatorios`.
- **Testes manuais:** os casos CT-20 a CT-24 foram registrados pelo QA em [docs/evidencias/ci-e-testes.md](docs/evidencias/ci-e-testes.md), sem capturas de tela por caso.
- **Validação dos sinais no aparelho (fase 2):** frequência da CPU e status térmico no Moto G60 com Android 12 em [docs/validacao/frequencia-e-status-termico.md](docs/validacao/frequencia-e-status-termico.md), e uso da CPU no emulador com API 37 em [docs/validacao/uso-cpu.md](docs/validacao/uso-cpu.md).
- **Tela multi-sinal no aparelho físico (fase 2):** sessão no Xiaomi POCO X8 Pro com Android 16, com os casos CT-42 a CT-48, as medições e os problemas encontrados (P1 a P8) em [docs/evidencias/telemetria-aparelho.md](docs/evidencias/telemetria-aparelho.md). A seção 11 desse documento registra o que já foi corrigido. CT-42 a CT-46 têm capturas e valores. CT-47 e CT-48 constam como verificados manualmente em 03/12/2026 em [docs/testes.md](docs/testes.md), sem captura ou log arquivado.
- **Capturas da tela multi-sinal.** A primeira mostra o estado Normal em repouso, com os quatro sinais. A segunda mostra Throttling confirmado no Galaxy S25 Ultra, com o Android reportando o nível térmico 2 e o uso da CPU em 98%. A terceira mostra os gráficos da temperatura e da frequência e os botões de demonstração.

![Tela multi-sinal em repouso, com estado Normal](docs/evidencias/app/multisinal-repouso.png)

![Tela multi-sinal com Throttling confirmado pelo status térmico 2](docs/evidencias/app/multisinal-carga-confirmado-real.png)

![Gráficos da temperatura e da frequência e botões de demonstração](docs/evidencias/app/multisinal-graficos-e-botoes.png)

- **APK final (fase 3), no Samsung Galaxy S25 Ultra (SM-S938B):** capturas em `docs/evidencias/app/` com o prefixo `apk-final-`: repouso carregando e na bateria, os quatro estados do modo demonstração, os gráficos e um throttling real confirmado pelo status 2 com a bateria a 34,5 °C, sem carregador (`apk-final-carga-confirmado-real.png`, descrito em [docs/validacao/avaliacao-poc.md](docs/validacao/avaliacao-poc.md), seção 5.6). A primeira mostra o estado Normal com o aparelho carregando. A segunda mostra Throttling confirmado no modo demonstração. A terceira mostra os gráficos do roteiro completo.

![APK final em repouso, carregando](docs/evidencias/app/apk-final-repouso-carregando.png)

![APK final no modo demonstração, Throttling confirmado](docs/evidencias/app/apk-final-demo-confirmado.png)

![APK final no modo demonstração, gráficos do roteiro completo](docs/evidencias/app/apk-final-demo-graficos.png)

- **Validação da metodologia no aparelho (#79):** [docs/validacao/avaliacao-poc.md](docs/validacao/avaliacao-poc.md) define o método, as referências separadas, as ameaças à validade e as limitações, e o script de coleta está em [docs/validacao/coleta/](docs/validacao/coleta/). O documento também analisa uma sessão real de 27 minutos (324 amostras exportadas pelo app, com o aparelho carregando): o Android reportou status térmico 2 ou 3 em 99,4% das amostras, o app confirmou throttling nelas e o detector de temperatura sozinho não acusou nenhum pico, porque a bateria ficou entre 41,0 e 44,9 °C. Os resultados contra a referência do status térmico são circulares, a sessão não tem rótulo de cenário nem trecho de repouso, e o tempo até o primeiro alerta não pôde ser medido. A métrica com meta (recall e falsos positivos) vem da série sintética.
- **Artigo da POC (#81):** em andamento na data deste README. Entra em `docs/artigo/` quando for mesclado.
- **Tela da fase 1:** temperatura atual, gráfico com a linha do limiar (45 °C), status e últimas leituras, com leituras acima de 45 °C destacadas em vermelho.

![Tela da fase 1 com leituras acima do limite de 45 °C destacadas no gráfico](docs/evidencias/app/tela-temperatura-anomalias.png)

## Pesquisa

A pasta [docs/pesquisa/](docs/pesquisa/) reúne a pesquisa sobre o estado da arte, com os PDFs de acesso aberto das fontes em `docs/pesquisa/fontes/`. A [síntese (R6)](docs/pesquisa/sintese-estado-da-arte.md) cruza os cinco documentos e compara o Hornet com outras soluções e com trabalhos acadêmicos. O [índice](docs/pesquisa/README.md) traz o resumo de uma página.

| Documento | Tema |
|---|---|
| [R1](docs/pesquisa/R1-anomalia-limiares.md) | Detecção de anomalia e limiares térmicos |
| [R2](docs/pesquisa/R2-cpu-termico.md) | Frequência da CPU, DVFS e gerenciamento térmico |
| [R3](docs/pesquisa/R3-solucoes-existentes.md) | Soluções existentes e experiência de uso |
| [R4](docs/pesquisa/R4-avaliacao-validacao.md) | Método de avaliação e validação |
| [R5](docs/pesquisa/R5-vida-util-bateria.md) | Viabilidade da previsão de vida útil da bateria |
| [R6](docs/pesquisa/sintese-estado-da-arte.md) | Síntese e comparação com outros trabalhos |

**Vereditos das hipóteses.**

| Hipótese | Veredito |
|---|---|
| H1. A temperatura da bateria sozinha não basta | Apoiada |
| H2. O status térmico do Android confirma throttling | Parcialmente apoiada |
| H3. Frequência ou teto baixos, com uso alto e bateria quente, indicam throttling | Parcialmente apoiada |
| H4. Z-score com janela de 10 é uma linha de base razoável | Parcialmente apoiada |
| H5. O uso da CPU do próprio app representa a carga | Refutada para jogos e outros apps |
| H6. Os limiares atuais têm base na literatura | Parcialmente apoiada: o teto de 60 °C e a faixa ótima de 15 a 35 °C têm base; 45 °C é escolha conservadora; 38 e 40 °C são provisórios |
| H7. Dá para prever a vida útil da bateria sem root | Parcialmente apoiada, como trabalho futuro |

**O que mudou por causa da pesquisa:** aviso na tela quando o teto de frequência não pode ser lido, grupo de núcleos fixo na leitura da frequência, variação mínima de 2,0 °C e piso do desvio de 0,5 °C no detector do app, estado de carregamento, rótulo "Uso da CPU deste app" e protocolo de avaliação com matriz de confusão. As partes interpretativas do R3 foram redigidas com apoio de IA e aguardam a conferência do autor, como o próprio documento declara.

**Onde entra a inteligência artificial.** A POC não tem modelo de IA: a linha de base estatística vem antes e serve de referência. A IA entra como evolução, com coleta rotulada em vários aparelhos, comparação de um modelo leve com a linha de base pela taxa de falsos positivos e, mais adiante, a previsão de vida útil da bateria (H7).

## Limitações

O que cada sinal exige e o que acontece quando ele não existe. Os resultados vêm de dois aparelhos físicos (Moto G60 com Android 12 e POCO X8 Pro com Android 16) e de um emulador (API 37). Outros fabricantes e versões do Android podem se comportar de outra forma.

| Sinal | De que depende | O que foi observado | Quando falta |
|---|---|---|---|
| Temperatura da bateria | Aviso `ACTION_BATTERY_CHANGED`, em décimos de °C | No POCO X8 Pro a temperatura atualiza em saltos (P2) | Fora de 0 a 60 °C a leitura é inválida e o estado é INDETERMINADO ("Dados insuficientes") |
| Frequência atual e máxima | `cpufreq` no sysfs, sem root | Legível no Moto G60 e no POCO X8 Pro | O campo fica "indisponível" e as regras de frequência são ignoradas |
| Teto de frequência | `scaling_max_freq` | Legível no Moto G60. No POCO X8 Pro devolve `Permission denied` (P1) | A tela mostra "Teto: indisponível" e avisa que as regras de teto não se aplicam. A confirmação passa a depender do status térmico |
| Uso da CPU | `/proc/stat` falhou com `EACCES` no emulador e no POCO X8 Pro. O app usa o uso do próprio processo | Mede só o Hornet. A primeira amostra é "indisponível" | Sem uso, a regra de frequência baixa com uso alto não aciona |
| Status térmico do Android | `PowerManager`, Android 10 (API 29) ou superior | Código 0 (Nenhum) em todas as amostras reais do Moto G60 e do POCO X8 Pro | Em Android 9 ou inferior o sinal é "indisponível" |

Em todos os casos, o classificador usa os sinais que existem e não lança exceção. O cenário com vários sinais ausentes ao mesmo tempo está no modo demonstração e foi registrado como verificado manualmente (CT-47 e CT-48), sem captura ou log arquivado.

Outras limitações:

- O throttling real não foi provocado em nenhum teste controlado (P8). O status térmico 2 só aparece em uma captura em `docs/evidencias/app/`. Por isso os limiares são provisórios e não foram calibrados com dados rotulados.
- O uso da CPU é só o do app. Se outro aplicativo, como um jogo, gerar a carga, a regra de frequência baixa com uso alto não aciona. Nesse caso a detecção depende do status térmico, do teto (quando legível) e da temperatura.
- A temperatura da bateria é um indicador indireto: a bateria pode esquentar sem throttling e o contrário também.
- A variação mínima de 2,0 °C para o PICO é um valor provisório, escolhido a partir de um salto de 1,4 °C observado no POCO X8 Pro e ainda não validado no aparelho.
- A previsão de vida útil da bateria (SoH e RUL) não foi implementada: o app lê só a temperatura e não guarda histórico nem tem referência de capacidade (R5).
- O piso do desvio de 0,5 °C e a variação mínima de 2,0 °C são valores provisórios, ainda não validados no aparelho.
- A frequência parada na recuperação (P4) não foi investigada. Exige comparar a leitura do app com a leitura bruta pelo `adb`.
- Definir 61 °C por `adb` no POCO X8 Pro encerrou o app e derrubou a conexão (P6). A causa no app foi descartada, e a causa provável está no sistema, sem confirmação.
- A frequência máxima mostrada é a do grupo de núcleos de maior desempenho. Em CPUs com mais de um grupo, a razão em repouso fica baixa, e a regra de frequência baixa só aciona com uso alto e 38 °C.

Detalhes e evidências em [docs/evidencias/telemetria-aparelho.md](docs/evidencias/telemetria-aparelho.md), [docs/validacao/](docs/validacao/) e na seção 8 de [docs/escopo.md](docs/escopo.md) (limitações da linha de base de temperatura).

## Contribuições

| Integrante | GitHub | Função | Resumo | Evidências |
|---|---|---|---|---|
| Célio Benjamim | celiobenj | Líder, Backend | Lidera a equipe e define o escopo, o contrato do `core` e o fluxo de Git. Entrega a documentação inicial, a fundação (projeto Android, módulo `core`, CI e ADR-001), a proteção das branches e as revisões dos PRs do app, do ADR-002 e das evidências. Na fase 2, entrega o contrato v2 de telemetria e throttling, o diagrama da arquitetura v2, a sessão de testes no aparelho (M3), o PR do ajuste de limiares com os commits do Bruno e as correções de P1 a P7 do M3. Na fase 3, atualiza o README e o escopo para a v2, a síntese do estado da arte (R6), o `AGENTS.md`, o script de coleta da validação, o cronograma, a documentação final e a release. | [#18](https://github.com/celiobenj/hornet-seldon/pull/18), [#19](https://github.com/celiobenj/hornet-seldon/pull/19); fase 2: [#53](https://github.com/celiobenj/hornet-seldon/pull/53), [#56](https://github.com/celiobenj/hornet-seldon/pull/56), [#62](https://github.com/celiobenj/hornet-seldon/pull/62), [#73](https://github.com/celiobenj/hornet-seldon/pull/73), [#74](https://github.com/celiobenj/hornet-seldon/pull/74); fase 3: [#76](https://github.com/celiobenj/hornet-seldon/pull/76), [#85](https://github.com/celiobenj/hornet-seldon/pull/85), [#86](https://github.com/celiobenj/hornet-seldon/pull/86), [#89](https://github.com/celiobenj/hornet-seldon/pull/89); revisões [#22](https://github.com/celiobenj/hornet-seldon/pull/22), [#24](https://github.com/celiobenj/hornet-seldon/pull/24), [#25](https://github.com/celiobenj/hornet-seldon/pull/25), [#26](https://github.com/celiobenj/hornet-seldon/pull/26), [#28](https://github.com/celiobenj/hornet-seldon/pull/28), [#29](https://github.com/celiobenj/hornet-seldon/pull/29), [#30](https://github.com/celiobenj/hornet-seldon/pull/30) |
| Bruno Bras | Bruno-Bras | Backend | Implementa o detector de linha de base (janela móvel, z-score e limiar) com os 14 vetores do contrato e escreve o ADR-002. Na fase 2, define as regras do classificador de throttling, implementa o classificador e revisa os limiares com as medições dos aparelhos. Na fase 3, escreve a pesquisa sobre anomalia e limiares (R1) e ajusta o detector e a telemetria (piso do desvio, estado de carregamento e exportação em CSV). | [#23](https://github.com/celiobenj/hornet-seldon/pull/23), [#24](https://github.com/celiobenj/hornet-seldon/pull/24); fase 2: [#52](https://github.com/celiobenj/hornet-seldon/pull/52), [#57](https://github.com/celiobenj/hornet-seldon/pull/57), [#73](https://github.com/celiobenj/hornet-seldon/pull/73); fase 3: [#75](https://github.com/celiobenj/hornet-seldon/pull/75), [#90](https://github.com/celiobenj/hornet-seldon/pull/90) |
| Eduardo Negreiros | ewmneng25 | Frontend | Implementa a leitura da temperatura da bateria, o ViewModel, a tela e o gráfico em Canvas, e liga o detector real ao app. Na fase 2, implementa o ViewModel de telemetria, a tela multi-sinal com os gráficos e o modo demonstração, e a pesquisa sobre soluções existentes (R3). Na fase 3, entrega o novo visual do app, com tema claro e escuro, e o indicador de carregamento, com as capturas do APK final. | [#22](https://github.com/celiobenj/hornet-seldon/pull/22), [#26](https://github.com/celiobenj/hornet-seldon/pull/26), [#28](https://github.com/celiobenj/hornet-seldon/pull/28); fase 2: [#55](https://github.com/celiobenj/hornet-seldon/pull/55), [#58](https://github.com/celiobenj/hornet-seldon/pull/58), [#61](https://github.com/celiobenj/hornet-seldon/pull/61), [#72](https://github.com/celiobenj/hornet-seldon/pull/72); fase 3: [#87](https://github.com/celiobenj/hornet-seldon/pull/87), [#91](https://github.com/celiobenj/hornet-seldon/pull/91) |
| David Israel | DavidIsrael1026 | QA, Full Stack | Cria o gerador de série sintética, a avaliação de recall e falsos positivos e a documentação da métrica. Na fase 2, valida a frequência da CPU e o status térmico no aparelho, implementa os adaptadores de telemetria Android, escreve os testes dos adaptadores e a pesquisa sobre CPU e gerenciamento térmico (R2). Na fase 3, escreve o artigo da POC em LaTeX (#81), em andamento. | [#20](https://github.com/celiobenj/hornet-seldon/pull/20), [#25](https://github.com/celiobenj/hornet-seldon/pull/25), [#29](https://github.com/celiobenj/hornet-seldon/pull/29); fase 2: [#50](https://github.com/celiobenj/hornet-seldon/pull/50), [#54](https://github.com/celiobenj/hornet-seldon/pull/54), [#60](https://github.com/celiobenj/hornet-seldon/pull/60), [#71](https://github.com/celiobenj/hornet-seldon/pull/71) |
| Marcelo Almeida | Marcelo-Heitor-de-Almeida-Lira | QA | Escreve os testes de conversão e de erro de unidade, o plano de testes e o registro das evidências de CI e de testes manuais. Na fase 2, valida o uso da CPU no aparelho e escreve os cenários de teste do classificador de throttling. A sessão M3 no aparelho foi executada pelo líder, com conhecimento dele. Na fase 3, escreve a pesquisa sobre o método de avaliação (R4) e sobre a vida útil da bateria (R5) e escreve o documento da validação no aparelho (#79), com o método e as limitações. As métricas dependem da coleta. | [#21](https://github.com/celiobenj/hornet-seldon/pull/21), [#27](https://github.com/celiobenj/hornet-seldon/pull/27), [#30](https://github.com/celiobenj/hornet-seldon/pull/30); fase 2: [#51](https://github.com/celiobenj/hornet-seldon/pull/51), [#59](https://github.com/celiobenj/hornet-seldon/pull/59); fase 3: [#77](https://github.com/celiobenj/hornet-seldon/pull/77), [#88](https://github.com/celiobenj/hornet-seldon/pull/88) |

As tarefas de cada pessoa estão nas [issues do repositório](https://github.com/celiobenj/hornet-seldon/issues?q=is%3Aissue).

## Apresentação

Fase 1: representante Célio Benjamim, segunda-feira, 23/11/2026, das 10h às 12h. Fase 3: entrega e apresentação da POC em sexta-feira, 04/12/2026, às 10h, com a release `v2.0.0`. Cada integrante apresenta a parte que fez desde o início do trabalho, percorrendo este README.
