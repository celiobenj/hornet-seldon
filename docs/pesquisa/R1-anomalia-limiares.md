# R1: Detecção de anomalias em séries temporais, limiares térmicos e regras versus aprendizado de máquina

- **Código da pesquisa:** R1
- **Issue:** #64 (guia metodológico na Issue #63)
- **Responsável:** Bruno Barros (`Bruno-Bras`)
- **Revisor:** David Israel (`DavidIsrael1026`)
- **Data da busca:** 30/11/2026
- **Pasta de PDFs:** `docs/pesquisa/fontes/R1/` (padrão `SobrenomeAno-palavra.pdf`, apenas acesso aberto ou repositório institucional)

## 1. Pergunta e escopo

### Pergunta de pesquisa (Issue #64)

> Como a literatura detecta aquecimento anormal e thermal throttling a partir de séries de temperatura, e quais métodos e limiares se justificam para um aplicativo Android sem root?

### Hipóteses avaliadas

- **H4:** Média móvel com z-score (janela de 10 leituras, `k = 3`, piso do desvio de `0,1 °C`) é uma linha de base razoável para picos de temperatura.
- **H6:** Os limiares atuais (`38 °C` e `40 °C` no classificador de throttling, além do limiar absoluto de `45 °C` no detector de anomalias) têm base na literatura ou precisam mudar.
- **H1 (recorte térmico):** A temperatura da bateria sozinha não basta para detectar thermal throttling (avaliada aqui pelo comportamento físico-térmico de inércia, acoplamento e sensores distintos, complementando a análise de soluções existentes em R3).

### Escopo técnico

Esta revisão cobre quatro frentes diretamente conectadas ao módulo `core` do projeto Hornet (`BaselineDetector.kt`, `JanelaMovel.kt`, `ConfiguracaoDetector.kt`, `ClassificadorThrottling.kt`, `ConfiguracaoThrottling.kt` e `ADR-002`):

1. **Métodos leves de detecção de anomalias em séries temporais:** comparação entre z-score em janela móvel, média móvel exponencialmente ponderada (EWMA), soma cumulativa (CUSUM), detecção de mudança de regime (change-point detection, online e offline) e estimadores robustos (mediana com MAD e filtro de Hampel), considerando custo computacional, memória e adequação a dispositivos móveis.
2. **Séries quantizadas, congelamento de sensor e falsos alarmes (problemas P2 e P3):** análise estatística do efeito de arredondamento e de janelas constantes sobre limites de 3 desvios e sobre estimadores de escala, bem como técnicas de supressão de falsos alarmes (banda morta / delta mínimo, temporizadores de atraso / persistência `m`-de-`n` e janelas baseadas em tempo versus contagem).
3. **Limiares térmicos de bateria e superfície e inércia térmica:** origem científica e normativa das faixas de temperatura de baterias de íon-lítio (operação ótima, degradação acelerada e segurança), limites de temperatura de superfície (skin temperature) em smartphones, e atraso térmico (thermal lag) entre SoC, carcaça e bateria.
4. **Regras e estatística versus aprendizado de máquina em dispositivos móveis:** compromisso entre ganho preditivo, sobrecarga energética e térmica, necessidade de dados rotulados, generalização entre aparelhos e interpretabilidade, avaliando a decisão de construir uma linha de base determinística antes de introduzir modelos de IA.

Ficam fora do escopo de R1 o funcionamento interno de `cpufreq`, governors DVFS e políticas SELinux no Android (tema R2), o levantamento de aplicativos concorrentes e diretrizes de interface e acessibilidade (tema R3), o protocolo de validação em campo (tema R4) e a estimativa de degradação de longo prazo da vida útil da bateria (tema R5).

## 2. Método de busca

A revisão foi conduzida em **30/11/2026**, combinando buscas estruturadas em bases científicas e repositórios abertos (ACM Digital Library, arXiv, PubMed Central, Proceedings of the VLDB Endowment, SpringerOpen, MDPI, ScienceDirect, Oxford Academic, Taylor & Francis e Wiley), consulta complementar em bases lusófonas (SciELO, SBC Open Library e BDTD), catálogos oficiais de normas técnicas (ISO e IEC) e documentação oficial de engenharia (Google Developers, AOSP e Android Developers, reaproveitando e complementando fontes oficiais já validadas em R2 e R3).

### Palavras-chave

| Eixo | Português | Inglês |
|---|---|---|
| Anomalias em séries temporais e falsos alarmes | detecção de anomalias, séries temporais, temperatura, sensores, z-score, média móvel, EWMA, CUSUM, MAD, filtro de Hampel, mudança de regime, falsos alarmes, banda morta, histerese, janela deslizante | anomaly detection, outlier detection, time series, temperature, sensor, IoT, edge, z-score, EWMA, CUSUM, MAD, Hampel filter, change-point detection, quantized, measurement rounding, deadband, delay timer, hysteresis, m-of-n, chattering alarm, sliding window, time-based, count-based |
| Limiares térmicos, bateria e regras versus ML | limiar térmico, temperatura da bateria, bateria de íon-lítio, degradação térmica, temperatura de superfície, conforto ergonômico, thermal throttling, inércia térmica, atraso térmico, acoplamento térmico, modelo RC, regras versus aprendizado de máquina, linha de base estatística, sobrecarga computacional, generalização | thermal threshold, battery temperature, lithium-ion battery, optimal operating temperature, thermal degradation, skin temperature, touch temperature, ergonomic comfort, IEC 62368-1, ISO 13732-1, thermal throttling, thermal lag, thermal inertia, thermal coupling, RC network, rule-based, heuristic, statistical baseline, machine learning, deep learning, overhead, generalization |

### Strings booleanas de busca

**Eixo 1 (detecção de anomalias, métodos estatísticos e falsos alarmes em séries quantizadas):**

1. `"Anomaly detection: A survey" AND Chandola AND 2009`
2. `"Continuous Inspection Schemes" AND Page AND 1954` e `"Control Chart Tests Based on Geometric Moving Averages" AND Roberts AND 1959`
3. `"Detecting outliers: Do not use standard deviation around the mean" AND Leys AND 2013`
4. `"Generalized Hampel Filters" AND Pearson AND 2016`
5. `"A Review on Outlier/Anomaly Detection in Time Series Data" AND Blazquez-Garcia AND 2021`
6. `"Anomaly Detection in Time Series: A Comprehensive Evaluation" AND Schmidl AND 2022`
7. `("online change point detection" OR "sequential change point") AND ("streaming" OR "IoT" OR "sensor" OR "lightweight") AND (survey OR review)`
8. `"Selective review of offline change point detection methods" AND Truong AND 2020`
9. `("deadband" OR "delay timer" OR "hysteresis") AND ("false alarm" OR "chattering alarm") AND ("time series" OR "sensor" OR "alarm management")`
10. `("measurement rounding" OR "rounded data" OR "quantization") AND ("control chart" OR "EWMA" OR "CUSUM" OR "Shewhart") AND ("ARL" OR "false alarm")`
11. `("temperature" OR "thermal") AND "anomaly detection" AND ("EWMA" OR "CUSUM" OR "Hampel" OR "z-score") AND ("IoT" OR "edge" OR "sensor" OR "mobile")`
12. `("m-of-n" OR "delay-timer" OR "deadband") AND "alarm" AND ("false alarm" OR "missed alarm")`
13. `("detecção de anomalias" OR "deteccao de anomalias") AND ("séries temporais" OR "series temporais") AND ("temperatura" OR "sensores") AND ("z-score" OR "EWMA" OR "CUSUM" OR "MAD")`

**Eixo 2 (limiares térmicos, inércia da bateria e regras versus aprendizado de máquina):**

14. `"lithium-ion battery" AND "optimal operating temperature" AND degradation AND "45" AND review AND (PMC OR MDPI)`
15. `"A review on lithium-ion battery" AND thermal AND degradation AND "15" AND "35" AND "45"` (filtro `site:mdpi.com`)
16. `"skin temperature" AND smartphone AND "thermal throttling" AND ("IEC 62368" OR "ISO 13732" OR "45" OR "40")`
17. `"IEC 62368-1" AND "Table 38" AND ("43" OR "48") AND (metal OR glass OR plastic) AND TS1`
18. `smartphone AND "battery temperature" AND "skin temperature" AND (SoC OR CPU) AND ("thermal lag" OR "thermal inertia" OR "thermal model")`
19. `smartphone AND "thermal management" AND "battery temperature" AND "CPU temperature" AND (lag OR delay OR inertia OR "time constant")`
20. `"thermal throttling" AND smartphone AND "machine learning" AND overhead AND generalization AND ("rule-based" OR heuristic)`

### Registro das buscas

| Base ou fonte | Foco e strings | Data | Filtros aplicados | Selecionados para fichamento |
|---|---|---|---:|---:|
| arXiv e ACM Digital Library | Revisões e métodos de anomalias, change-point e throttling móvel (strings 1, 5, 7, 8, 16, 18, 19, 20) | 30/11/2026 | Recorte prioritário 2021 a 2026 mais clássicos obrigatórios (2009 a 2020) | 9 (F01, F04, F08, F12, F18, F20, F21, F22, F24) |
| MDPI (`Electronics` e `Batteries`) | Detecção estatística de anomalias em temperatura IoT e gestão térmica de baterias Li-ion (strings 11, 14, 15) | 30/11/2026 | Acesso aberto (Gold OA), revisão por pares, 2021 a 2026 | 2 (F05, F14) |
| PVLDB, PMC, SpringerOpen e IEEE Xplore | Benchmark de anomalias, quantização, filtro de Hampel e acoplamento térmico (strings 4, 6, 10, 18) | 30/11/2026 | Revisão por pares, DOI verificado | 4 (F02, F03, F07, F19) |
| ScienceDirect, Oxford Academic e Taylor & Francis | Clássicos de estatística (CUSUM, EWMA, MAD), supressão de alarmes e degradação Li-ion (strings 2, 3, 9, 12, 14) | 30/11/2026 | Artigos fundacionais e recentes (2013 a 2022) com DOI verificado | 6 (F06, F09, F10, F11, F13, F15) |
| Catálogos oficiais ISO/IEC e documentação Google/Android | Normas de temperatura de toque (ISO/IEC), boas práticas de ML e APIs térmicas Android (strings 16, 17, consulta direta) | 30/11/2026 | Normas vigentes e documentação oficial ativa | 6 (F16, F17, F23, F25, F26a, F26b) |
| SciELO, SBC Open Library e BDTD | Busca complementar em português (string 13) | 30/11/2026 | Idioma português, revisão por pares ou pós-graduação | 0 (sem estudo específico aplicável além do conjunto principal) |

Total de fontes fichadas nesta revisão: **27 referências** agrupadas em **26 fichas**, sendo 23 fontes novas para R1 e 4 referências já validadas em R2/R3 e reaproveitadas aqui com foco complementar: Kim et al. (2021), Android Open Source Project ([s.d.]) e Android Developers ([s.d.]a, [s.d.]b).

### Critérios de inclusão

- Artigos revisados por pares, revisões sistemáticas, preprints oficiais consolidados no arXiv correspondentes a trabalhos científicos, normas técnicas vigentes (ISO e IEC) e documentação oficial de engenharia (Google Developers, AOSP e Android Developers).
- Foco direto em pelo menos um dos eixos da issue #64: detecção leve de anomalias ou mudanças de regime em séries temporais, efeito de quantização/arredondamento e supressão de falsos alarmes, limites térmicos de baterias de íon-lítio e temperatura de superfície de smartphones, inércia/acoplamento térmico em dispositivos móveis ou comparação entre regras/estatística e aprendizado de máquina.
- Preferência por publicações dos últimos 5 anos (2021 a 2026), preservando artigos clássicos indispensáveis (1954 a 2020) e normas técnicas vigentes.
- Identificador persistente verificável (DOI ou URL oficial ativa).

### Critérios de exclusão

- Artigos opinativos ou textos de divulgação sem revisão por pares (esta revisão substitui as fontes secundárias Battery University e Wevolver citadas no `ADR-002` por revisões acadêmicas revisadas por pares).
- Estudos restritos exclusivamente a redes neurais profundas sem linha de base estatística ou sem discussão de custo computacional.
- Trabalhos restritos a servidores ou data centers sem aplicabilidade a séries temporais leves ou a dispositivos móveis.
- Fontes sem DOI ou URL verificável, bem como arquivos que retornaram página HTML de bloqueio ou paywall na tentativa de download.

### Critério de arquivamento de PDFs

Foram salvos em `docs/pesquisa/fontes/R1/` **13 PDFs**: 7 de acesso aberto baixados na revisão inicial e 6 incluídos depois (versões abertas da editora ou cópias dos autores), todos verificados individualmente quanto ao cabeçalho `%PDF-`, tamanho de arquivo e extração legível de texto confirmando correspondência exata com o artigo citado:

| Fonte | Arquivo em `docs/pesquisa/fontes/R1/` | Origem de acesso aberto |
|---|---|---|
| F01 | `BlazquezGarcia2021-outliers.pdf` | Preprint oficial arXiv (`arXiv:2002.04236`, 3,25 MB) |
| F04 | `Wang2024-changepoint.pdf` | Preprint oficial arXiv (`arXiv:2210.05181`, 522 KB) |
| F05 | `Pires2026-temperatura.pdf` | Gold OA CC BY, MDPI *Electronics* (5,84 MB) |
| F12 | `Truong2020-changepoint.pdf` | Preprint oficial arXiv (`arXiv:1801.00718`, 1,27 MB) |
| F14 | `Alawi2025-bateria.pdf` | Gold OA CC BY, MDPI *Batteries* (15,4 MB) |
| F21 | `Pu2023-superficie.pdf` | Preprint oficial arXiv (`arXiv:2304.06512`, 488 KB) |
| F22 | `Zhou2022-throttling.pdf` | Preprint oficial arXiv (`arXiv:2206.10849`, 1,21 MB) |
| F03 | `Etgar2023-limites-arredondamento.pdf` | Acesso aberto, *Heliyon* (versão da editora) |
| F08 | `Chandola2009-anomalias.pdf` | Cópia dos autores (University of Minnesota) |
| F09 | `Leys2013-mad.pdf` | Pós-print dos autores (ORBilu, Universidade de Luxemburgo) |
| F15 | `Ma2018-temperatura-bateria.pdf` | Acesso aberto, ScienceDirect (versão da editora) |
| F18 | `Sahin2016-desempenho-sustentavel.pdf` | Cópia dos autores (Boston University) |
| F20 | `He2020-bateria-termometro.pdf` | Cópia dos autores (University of Michigan) |

As fontes de acesso aberto cujos portais retornaram página HTML de proteção ou redirecionamento ao download automatizado (F02 no PVLDB e F07 na SpringerOpen) não tiveram arquivo salvo e entram apenas com DOI/URL verificada. As fontes pagas ou restritas (F06, F10, F11, F13, F16, F17 e F19) entram apenas como referência bibliográfica com DOI/URL, sem PDF. A fonte F24 (KIM et al., 2021) já possui PDF arquivado em `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf` e não foi duplicada em R1. As fontes F23, F25 e F26 são documentações oficiais em HTML, citadas por URL ativa.

## 3. Fichamento das fontes

### 3.1 Detecção de anomalias em séries temporais e tratamento de falsos alarmes

#### Fonte F01: Blázquez-García et al. (2021)

- **Título:** A review on outlier/anomaly detection in time series data
- **Autores:** Ane Blázquez-García, Angel Conde, Usue Mori e Jose Antonio Lozano
- **Ano:** 2021 (preprint arXiv de 2020; versão final publicada em abril de 2021 na *ACM Computing Surveys*)
- **Tipo / acesso:** Artigo de revisão por pares (acesso aberto via preprint oficial arXiv)
- **DOI ou URL:** https://doi.org/10.1145/3444690 | https://arxiv.org/abs/2002.04236
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/BlazquezGarcia2021-outliers.pdf`
- **Problema:** Organizar a terminologia fragmentada e as famílias de métodos não supervisionados de detecção de outliers e anomalias em séries temporais, explicitando diferenças entre operação em lote e em fluxo contínuo (streaming).
- **Método:** Revisão organizada (não sistemática) estruturada em três eixos taxonômicos: tipo de dado de entrada (univariado ou multivariado), tipo de anomalia (pontual, subsequência ou série inteira) e natureza do método (univariado ou multivariado), distinguindo modelos de estimação (que usam passado, presente e futuro) de modelos de predição (que usam apenas o passado).
- **Resultado:** Mostra que, embora vários detectores pontuais possam operar em fluxo contínuo com janelas deslizantes, poucos métodos realizam atualização incremental diante de mudanças de regime (concept drift). Aponta ainda duas lacunas práticas centrais: a grande maioria dos métodos assume amostragem temporal regular, poucas técnicas determinam o limiar automaticamente e nenhum estudo analisado verifica se a resposta é de fato imediata em tempo real.
- **O que faltou resolver:** Não realiza benchmark experimental próprio de latência ou consumo de energia em dispositivos móveis nem avalia o impacto de sensores quantizados ou congelados.
- **O que aproveitamos:** Fundamenta a separação conceitual entre anomalias pontuais (picos abruptos de temperatura) e anomalias de subsequência ou mudança de regime (aquecimento sustentado), além de explicar o problema do congelamento da referência em janelas sem adaptação incremental e o efeito da amostragem efetiva irregular (P2).

#### Fonte F02: Schmidl, Wenig e Papenbrock (2022)

- **Título:** Anomaly detection in time series: a comprehensive evaluation
- **Autores:** Sebastian Schmidl, Phillip Wenig e Thorsten Papenbrock
- **Ano:** 2022
- **Tipo / acesso:** Artigo científico em periódico revisado por pares (*Proceedings of the VLDB Endowment*, acesso aberto no portal PVLDB)
- **DOI ou URL:** https://doi.org/10.14778/3538598.3538602
- **Arquivo no repositório:** Não arquivado em PDF (somente referência com DOI; o download automatizado no portal PVLDB retornou HTML)
- **Problema:** Comparar de maneira padronizada e justa a eficácia e o custo computacional de diferentes famílias de algoritmos de detecção de anomalias em séries temporais (estatísticos, clássicos, árvores e aprendizado profundo).
- **Método:** Reimplementação e execução sistemática de 71 algoritmos sobre 976 conjuntos de séries temporais (reais e sintéticos, univariados e multivariados) na plataforma aberta TimeEval, medindo AUC-ROC, AUC-PR, tempo de execução e taxa de falhas.
- **Resultado:** Demonstra que não existe algoritmo universalmente superior em todos os cenários. Modelos de aprendizado profundo ainda não superam de forma consistente métodos estatísticos e clássicos em séries univariadas, mas impõem alto custo de treinamento, sensibilidade a hiperparâmetros e maior taxa de falhas ou timeouts. Algoritmos supervisionados e semissupervisionados foram os mais lentos (média de 255 ms por ponto de dado), enquanto métodos estatísticos simples escalam linearmente com alta estabilidade operacional.
- **O que faltou resolver:** A avaliação foi executada em servidores de benchmark, sem medir consumo de bateria, temperatura ou latência em smartphones Android.
- **O que aproveitamos:** Evidência empírica de grande escala justificando começar a POC do Hornet por uma linha de base estatística leve e determinística para o canal univariado de temperatura antes de considerar modelos de aprendizado de máquina.

#### Fonte F03: Etgar e Freund (2023)

- **Título:** Setting process control chart limits for rounded-off measurements
- **Autores:** Ran Etgar e Sarit Freund
- **Ano:** 2023
- **Tipo / acesso:** Artigo científico revisado por pares (*Heliyon*, Gold OA via PMC)
- **DOI ou URL:** https://doi.org/10.1016/j.heliyon.2023.e13655 | https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9982614/
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Etgar2023-limites-arredondamento.pdf`
- **Problema:** Avaliar como o arredondamento e a quantização de medições reais distorcem os limites clássicos de 3 desvios padrão em gráficos de controle estatístico (como Shewhart), que assumem leituras contínuas.
- **Método:** Modelagem analítica da distribuição discreta produzida pelo arredondamento sobre um processo contínuo e dimensionamento de limites de controle guiado pelo comprimento médio de sequência (Average Run Length, ARL), levando em conta o deslocamento entre a média do processo e a grade de quantização.
- **Resultado:** Prova que aplicar limites simétricos tradicionais de 3 desvios (cujo ARL nominal sob controle é de cerca de 370 amostras) sem considerar o passo de arredondamento distorce tanto o ARL sob controle quanto o ARL fora de controle. Quando o passo de quantização não é desprezível frente ao desvio padrão local, ocorrem tanto perda de sensibilidade quanto desvios severos na taxa de falsos alarmes.
- **O que faltou resolver:** Trata de controle estatístico industrial sem modelar atrasos irregulares de entrega de eventos em sistemas operacionais móveis nem combinação com persistência `m`-de-`n`.
- **O que aproveitamos:** Explica formalmente por que a regra `z > 3` com piso de `0,1 °C` (igual à resolução nominal de 1 décimo de grau de `EXTRA_TEMPERATURE`) perde validade estatística quando o aparelho atualiza a temperatura em degraus maiores (como o salto de `1,4 °C` no POCO X8 Pro em P2/P3).

#### Fonte F04: Wang e Xie (2024)

- **Título:** Sequential change-point detection: computation versus statistical performance
- **Autores:** Haoyun Wang e Yao Xie
- **Ano:** 2024 (preprint arXiv revisado em junho de 2023; versão publicada em jan./fev. 2024 em *WIREs Computational Statistics*)
- **Tipo / acesso:** Artigo tutorial revisado por pares (acesso aberto via preprint oficial arXiv)
- **DOI ou URL:** https://doi.org/10.1002/wics.1628 | https://arxiv.org/abs/2210.05181
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Wang2024-changepoint.pdf`
- **Problema:** Caracterizar o compromisso entre complexidade computacional, uso de memória, robustez de modelo e desempenho estatístico na detecção sequencial (online) de mudanças de regime em fluxos contínuos.
- **Método:** Revisão matemática e comparativa de procedimentos sequenciais clássicos e modernos, avaliando ARL (taxa de falsos alarmes) e atraso esperado de detecção (EDD) para CUSUM, Shiryaev-Roberts, CUSUM adaptativo, razão de verossimilhança generalizada (GLR), GLR em janela limitada (WL-GLR), gráficos tipo Shewhart em janela deslizante e detectores não paramétricos por kernel ou E-detectors.
- **Resultado:** Sistematiza (Tabela 1 do artigo) que CUSUM e CUSUM adaptativo operam em tempo `O(1)` e memória `O(1)` com otimalidade assintótica em ARL/EDD, desde que o modelo paramétrico seja adequado; o GLR exige ao menos `O(t)` em tempo e memória; o WL-GLR reduz o custo para `O(w)` em memória e ao menos `O(w)` em tempo; e procedimentos tipo Shewhart em janela deslizante (categoria do z-score móvel) exigem memória `O(w)`, admitem formulações não paramétricas, mas não são assintoticamente ótimos para pequenas mudanças. Indica também que a janela `w` não pode ser pequena demais sem sacrificar o desempenho estatístico (seção 2.2), e que, no GLR em janela limitada, seu tamanho depende da menor mudança que se deseja detectar (seção 2.4).
- **O que faltou resolver:** Trabalho de natureza teórico-metodológica, sem experimentos em sensores térmicos ou hardware Android.
- **O que aproveitamos:** Embasa a análise comparativa de complexidade em dispositivo móvel (O(1) de CUSUM/EWMA versus O(w) da janela deslizante), mostra que o tamanho da janela (`N = 10` no Hornet) é um compromisso entre custo e desempenho estatístico e indica o CUSUM adaptativo ou em janela limitada como candidato natural para detectar rampas lentas de aquecimento.

#### Fonte F05: Pires e Vasconcelos (2026)

- **Título:** An interpretable agent-assisted pipeline for statistical anomaly detection in IoT temperature time series
- **Autores:** Luis Miguel Pires e José Braga de Vasconcelos
- **Ano:** 2026
- **Tipo / acesso:** Artigo científico revisado por pares (*Electronics*, MDPI, Gold OA CC BY)
- **DOI ou URL:** https://doi.org/10.3390/electronics15091840
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Pires2026-temperatura.pdf`
- **Problema:** Selecionar métodos leves e interpretáveis para detectar anomalias em séries temporais de temperatura de sensores IoT sob recursos restritos de borda, onde nenhum filtro estatístico isolado vence todos os regimes de falha.
- **Método:** Implementação e comparação controlada de três filtros estatísticos em janela deslizante (`window = 21`): filtro de Hampel (limiar `3 * 1,4826 * MAD`), intervalo interquartil IQR (`k = 1,5`) e Z-Score (`|z| > 3,0`), contrastados com Isolation Forest (IF) e One-Class SVM (OC-SVM), sobre sete cenários sintéticos de 10.000 amostras cada (picos esparsos S1, ruído impulsivo S2, deriva gradual S3, segmentos planos corrompidos/congelados S4, anomalias mistas S5, variações cíclicas S6 e caudas pesadas S7) e um conjunto real de 8 sensores ambientais de temperatura (mais de 200.000 amostras a cada 5 min).
- **Resultado:** Na média global (Tabela 8 do artigo), o Z-Score obteve a maior precisão (`0,734`), menor taxa de falsos positivos (`0,000`), tempo médio de `3,20 ms` e memória de pico de `83,3 kB`, brilhando em picos esparsos S1 (`F1 = 0,933`, recall `1,000`), mas teve o menor recall médio (`0,207`, `F1 = 0,230`) e colapsou em deriva gradual S3 (`F1 = 0,018`). O filtro de Hampel atingiu `F1 = 0,303` (`3,48 ms`, `92,3 kB`), igualando o Isolation Forest (`F1 = 0,304`), que consumiu `1007,11 ms` (cerca de 300 vezes mais lento) e `821,4 kB` (quase 10 vezes mais memória), além de liderar no conjunto real de campo SF (`F1 = 0,230` contra `0,142` de IF e OC-SVM e `0,040` do Z-Score). No cenário S4 (sensor congelado em segmento plano), todos os métodos tiveram `F1 <= 0,040`, evidenciando que congelamento exige verificação estrutural própria.
- **O que faltou resolver:** Avalia temperatura ambiental em intervalos de 5 minutos, com dinâmica mais lenta que baterias e SoCs de smartphones em jogos, e não combina frequência da CPU nem status térmico.
- **O que aproveitamos:** Comprova com números recentes de 2026 que filtros estatísticos leves (Z-Score e Hampel) competem com aprendizado de máquina em séries de temperatura com fração mínima de tempo e memória, confirma a fraqueza do Z-Score puro em deriva gradual e em segmentos congelados, e mostra a vantagem do filtro de Hampel em dados reais ruidosos.

#### Fonte F06: Gyasi e Wang (2022)

- **Título:** Design of serial alarm systems based on deadbands and delay timers for removing false alarms
- **Autores:** Poku Gyasi e Jiandong Wang
- **Ano:** 2022
- **Tipo / acesso:** Artigo científico revisado por pares (*Process Safety and Environmental Protection*, Elsevier, acesso restrito)
- **DOI ou URL:** https://doi.org/10.1016/j.psep.2022.05.006
- **Arquivo no repositório:** Não arquivado em PDF (fonte paga/restrita; apenas referência com DOI)
- **Problema:** Reduzir falsos alarmes e alarmes oscilantes (chattering) em séries temporais reais que violam a premissa de amostras independentes e identicamente distribuídas (IID), considerando que banda morta isolada trata apenas amplitude baixa e temporizador isolado trata apenas duração curta.
- **Método:** Modelagem de um sistema de alarme em série combinando banda morta (deadband) seguida de temporizador de atraso (delay timer), dimensionados conjuntamente a partir de distribuições bayesianas de amplitude de desvio e duração do evento sem exigir independência entre amostras.
- **Resultado:** Demonstra que o encadeamento em série `deadband -> delay timer` elimina simultaneamente desvios espúrios de pequena amplitude e picos transitórios curtos em séries autocorrelacionadas e não estacionárias, controlando o compromisso entre taxa de falsos alarmes (FAR), taxa de alarmes perdidos (MAR) e atraso de detecção.
- **O que faltou resolver:** A calibração bayesiana exige série histórica representativa do processo monitorado e não foi avaliada em telemetria térmica de smartphones.
- **O que aproveitamos:** Fundamenta diretamente a estratégia combinada para o problema P3 no Hornet: manter uma banda mínima de amplitude (`variacaoMinimaPicoCelsius >= 2,0 °C`) e combinar com persistência temporal (delay timer / confirmação em leituras consecutivas) para o alerta de tela por pico estatístico.

#### Fonte F07: Pearson et al. (2016)

- **Título:** Generalized Hampel filters
- **Autores:** Ronald K. Pearson, Yrjö Neuvo, Jaakko Astola e Moncef Gabbouj
- **Ano:** 2016
- **Tipo / acesso:** Artigo científico revisado por pares (*EURASIP Journal on Advances in Signal Processing*, SpringerOpen Gold OA)
- **DOI ou URL:** https://doi.org/10.1186/s13634-016-0383-6
- **Arquivo no repositório:** Não arquivado em PDF (somente referência com DOI; o download automatizado no portal SpringerOpen retornou HTML)
- **Problema:** Formalizar o comportamento do filtro de Hampel (mediana e MAD em janela móvel) e de suas extensões frente a sinais contendo platôs constantes, degraus e impulsos, em particular o fenômeno de implosão da escala.
- **Método:** Análise matemática de filtros de Hampel ponderados e recursivos, definindo sequências raiz (preservadas pelo filtro, como degraus) e sequências de implosão.
- **Resultado:** Demonstra formalmente que, sempre que mais de 50% das observações na janela móvel assumem o mesmo valor (região constante ou série fortemente quantizada), o estimador MAD colapsa exatamente para zero (implosão da escala). Nessa condição, o filtro deixa de depender do limiar escolhido e classifica qualquer menor desvio como anomalia.
- **O que faltou resolver:** Trata de filtragem e substituição de outliers em processamento de sinais, sem projetar regras de alerta com histerese ou limiares físicos para dispositivos móveis.
- **O que aproveitamos:** Resultado decisivo para a análise de H4 e P2/P3: prova que simplesmente trocar média e desvio padrão por mediana e MAD (filtro de Hampel) não evita o colapso de escala em janelas constantes como os minutos travados em `32,3 °C` no POCO X8 Pro. Qualquer estimador de escala em séries quantizadas precisa de piso de escala adequado e de banda mínima absoluta de variação.

#### Fonte F08: Chandola, Banerjee e Kumar (2009)

- **Título:** Anomaly detection: a survey
- **Autores:** Varun Chandola, Arindam Banerjee e Vipin Kumar
- **Ano:** 2009
- **Tipo / acesso:** Artigo de revisão clássico revisado por pares (*ACM Computing Surveys*, acesso restrito na editora; cópia dos autores disponível)
- **DOI ou URL:** https://doi.org/10.1145/1541880.1541882
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Chandola2009-anomalias.pdf` (cópia dos autores)
- **Problema:** Estruturar a taxonomia geral de detecção de anomalias em diferentes domínios, comparando pressupostos, complexidade computacional e modos de falha de métodos estatísticos, de classificação, de vizinhança e de agrupamento.
- **Método:** Revisão abrangente da literatura de detecção de anomalias, classificando os eventos em anomalias pontuais, contextuais e coletivas.
- **Resultado:** Mostra que técnicas estatísticas paramétricas (como escores baseados em média e desvio padrão) são interpretáveis e computacionalmente muito baratas quando a distribuição real respeita as hipóteses do modelo, mas produzem excesso de falsos alarmes ou perda de detecção diante de não estacionariedade, não normalidade ou contexto ignorado. Ressalta que séries temporais frequentemente apresentam anomalias contextuais e coletivas que testes pontuais isolados não capturam.
- **O que faltou resolver:** Publicado em 2009, antecede benchmarks modernos de séries temporais e restrições de sensores em Android.
- **O que aproveitamos:** Fornece a base conceitual para distinguir picos de temperatura (anomalias pontuais) de aquecimento sustentado e throttling (anomalias coletivas e contextuais que dependem de carga, carregamento e ambiente).

#### Fonte F09: Leys et al. (2013)

- **Título:** Detecting outliers: do not use standard deviation around the mean, use absolute deviation around the median
- **Autores:** Christophe Leys, Christophe Ley, Olivier Klein, Philippe Bernard e Laurent Licata
- **Ano:** 2013
- **Tipo / acesso:** Artigo científico revisado por pares (*Journal of Experimental Social Psychology*, Elsevier, acesso restrito na editora; pós-print dos autores disponível)
- **DOI ou URL:** https://doi.org/10.1016/j.jesp.2013.03.013
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Leys2013-mad.pdf` (pós-print dos autores)
- **Problema:** Expor as limitações estatísticas da regra clássica de `média +- 3 * desvio padrão` (z-score) na detecção de outliers, em especial em amostras pequenas.
- **Método:** Comparação estatística entre média/desvio padrão e mediana/MAD (com fator de consistência `1,4826` para equivalência à distribuição normal), usando o conceito de ponto de ruptura (breakdown point).
- **Resultado:** Demonstra que média e desvio padrão têm ponto de ruptura de 0% (uma única observação extrema distorce ambos os estimadores e pode mascarar anomalias seguintes), pressupõem normalidade e perdem eficácia em amostras pequenas. Em contraste, mediana e MAD atingem ponto de ruptura próximo de 50%, sendo sugerido o critério de `2,5` a `3,0` vezes o MAD ajustado.
- **O que faltou resolver:** Não considera séries temporais autocorrelacionadas nem o colapso `MAD = 0` em janelas quantizadas constantes (PEARSON et al., 2016).
- **O que aproveitamos:** Fundamenta a crítica direta à janela curta (`N = 10`) com média e desvio padrão em H4: embora o Hornet evite contaminação por `PICO` excluindo leituras anômalas da janela, leituras ruidosas abaixo do limiar ainda distorcem a média e o desvio, e excluir picos cria o efeito colateral de travamento em degraus permanentes.

#### Fonte F10: Page (1954)

- **Título:** Continuous inspection schemes
- **Autores:** Ewan Stafford Page
- **Ano:** 1954
- **Tipo / acesso:** Artigo clássico revisado por pares (*Biometrika*, Oxford Academic, acesso restrito)
- **DOI ou URL:** https://doi.org/10.1093/biomet/41.1-2.100
- **Arquivo no repositório:** Não arquivado em PDF (fonte restrita; apenas referência com DOI)
- **Problema:** Detectar rapidamente deslocamentos pequenos e persistentes na média de um processo monitorado continuamente, cenário no qual regras baseadas apenas na amostra corrente (tipo Shewhart/z-score) apresentam atraso elevado ou falha.
- **Método:** Introdução do teste sequencial por soma cumulativa (CUSUM), acumulando desvios acima de uma folga de referência `k` e disparando alarme quando o acumulador ultrapassa o limiar `h`, avaliado por Average Run Length (ARL).
- **Resultado:** Demonstra que o acúmulo recursivo em memória `O(1)` reduz substancialmente o atraso esperado de detecção para pequenas mudanças sustentadas de nível mantendo controle sobre a frequência média de falsos alarmes.
- **O que faltou resolver:** Pressupõe média e variância de referência conhecidas e estacionárias, condição que não se mantém constante em smartphones sob ambientes e cargas variáveis.
- **O que aproveitamos:** Mostra o mecanismo adequado, de custo `O(1)`, para complementar o detector de picos quando se deseja identificar aquecimento gradual (rampas lentas que escapam ao z-score em janela móvel de 10 leituras, limitação já registrada no `ADR-002`).

#### Fonte F11: Roberts (1959)

- **Título:** Control chart tests based on geometric moving averages
- **Autores:** S. W. Roberts
- **Ano:** 1959
- **Tipo / acesso:** Artigo clássico revisado por pares (*Technometrics*, Taylor & Francis, acesso restrito)
- **DOI ou URL:** https://doi.org/10.1080/00401706.1959.10489860
- **Arquivo no repositório:** Não arquivado em PDF (fonte restrita; apenas referência com DOI)
- **Problema:** Detectar mudanças pequenas e moderadas na média de uma série sequencial sem depender de descarte abrupto de amostras antigas típico de janelas móveis fixas.
- **Método:** Formulação do gráfico de média móvel exponencialmente ponderada (EWMA, originalmente denominado média móvel geométrica), com fator de suavização entre 0 e 1 que atribui peso decrescente às observações passadas, avaliado via simulações de ARL.
- **Resultado:** Evidencia que a EWMA opera em memória `O(1)` e supera o gráfico de Shewhart tradicional (caso limite com fator igual a 1) na detecção de desvios pequenos e moderados, mantendo sensibilidade a saltos maiores mediante ajuste do fator de suavização.
- **O que faltou resolver:** Exige calibrar o fator de suavização (compromisso entre rapidez em picos e estabilidade ao ruído) e ainda depende de uma escala de referência estável.
- **O que aproveitamos:** Reavalia com respaldo clássico a alternativa 3 descartada no `ADR-002`: EWMA continua sendo opção muito leve (`O(1)`) para suavizar temperatura e estimar derivadas em smartphones (ZHOU et al., 2022), embora a janela fixa continue mais simples para reprodutibilidade exata nos vetores de teste da POC.

#### Fonte F12: Truong, Oudre e Vayatis (2020)

- **Título:** Selective review of offline change point detection methods
- **Autores:** Charles Truong, Laurent Oudre e Nicolas Vayatis
- **Ano:** 2020
- **Tipo / acesso:** Artigo de revisão por pares (*Signal Processing*, acesso aberto via preprint oficial arXiv)
- **DOI ou URL:** https://doi.org/10.1016/j.sigpro.2019.107299 | https://arxiv.org/abs/1801.00718
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Truong2020-changepoint.pdf`
- **Problema:** Estruturar os algoritmos de detecção offline (retrospectiva) de múltiplos pontos de mudança em séries temporais multivariadas sob uma formulação unificada e reprodutível.
- **Método:** Sistematização de detectores em três componentes modulares (função de custo paramétrica ou não paramétrica, método de busca exato como `Opt` e `Pelt` ou aproximado como `BinSeg`, `BotUp` e `Win`, e restrição/penalidade sobre o número de mudanças), acompanhada da biblioteca Python `ruptures`.
- **Resultado:** Diferencia formalmente a detecção offline (segmentação a posteriori, com complexidade entre `O(T)` no `Pelt` e `O(KT^2)` no `Opt`) da detecção online (em tempo real, voltada a eventos e anomalias) e define métricas de avaliação como `AnnotationError`, distância de Hausdorff, `RandIndex` e `F1-Score` com margem temporal.
- **O que faltou resolver:** Não trata de execução em tempo real sob restrição de memória em dispositivos móveis (WANG; XIE, 2024).
- **O que aproveitamos:** Posiciona corretamente change-point offline no fluxo do Hornet: inadequado para o loop de 5 segundos do aplicativo, mas muito útil na análise pós-sessão de logs CSV coletados em campo para segmentar regimes térmicos e rotular sessões de calibração.

#### Fonte F13: Adnan et al. (2013)

- **Título:** Study of generalized delay-timers in alarm configuration
- **Autores:** Naseeb Ahmed Adnan, Yue Cheng, Iman Izadi e Tongwen Chen
- **Ano:** 2013
- **Tipo / acesso:** Artigo científico revisado por pares (*Journal of Process Control*, Elsevier, acesso restrito)
- **DOI ou URL:** https://doi.org/10.1016/j.jprocont.2012.12.013
- **Arquivo no repositório:** Não arquivado em PDF (fonte paga/restrita; apenas referência com DOI)
- **Problema:** Quantificar rigorosamente o efeito de temporizadores de atraso generalizados (`n1`-de-`n`, equivalentes a regras de persistência `m`-de-`n`) na redução de falsos alarmes sem degradar excessivamente o tempo de resposta.
- **Método:** Modelagem analítica de temporizadores on-delay e off-delay generalizados por cadeias de Markov, derivando fórmulas exatas para taxa de falsos alarmes (FAR), taxa de alarmes perdidos (MAR) e atraso esperado de detecção (EDD).
- **Resultado:** Demonstra que exigir `m` amostras em condição de alarme dentro de uma janela de `n` leituras (como `2`-de-`2` ou `2`-de-`3`) reduz drasticamente falsos alarmes causados por excursões isoladas de curta duração, com um atraso previsível e pequeno em processos com inércia física.
- **O que faltou resolver:** Estudo voltado a processos industriais estacionários por trechos, sem tratar travamento de janela causado por descarte de amostras anômalas.
- **O que aproveitamos:** Fundamenta a persistência temporal (`2`-de-`2`, equivalente a 10 segundos no Hornet) como filtro contra picos isolados, mas alerta que, isoladamente, não resolve degraus permanentes se a janela continuar travada no patamar anterior (como ocorreu nas amostras 52 e 53 da sessão preliminar em P3).

### 3.2 Limiares térmicos, inércia da bateria e regras versus aprendizado de máquina

#### Fonte F14: Alawi et al. (2025)

- **Título:** A comprehensive review of thermal management challenges and safety considerations in lithium-ion batteries for electric vehicles
- **Autores:** Ali Alawi, Ahmed Saeed, Mostafa H. Sharqawy e Mohammad Al Janaideh
- **Ano:** 2025
- **Tipo / acesso:** Artigo de revisão por pares (*Batteries*, MDPI, Gold OA CC BY)
- **DOI ou URL:** https://doi.org/10.3390/batteries11070275
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Alawi2025-bateria.pdf`
- **Problema:** Consolidar as faixas operacionais seguras e ótimas de temperatura de baterias de íon-lítio, seus mecanismos de degradação térmica e o papel de métodos de gerenciamento térmico e aprendizado de máquina.
- **Método:** Revisão abrangente de sistemas de gerenciamento térmico de baterias (ativos, passivos e híbridos), mecanismos de envelhecimento em temperaturas baixas e altas, riscos de fuga térmica e obstáculos práticos para adoção de IA e ML em controle térmico.
- **Resultado:** Estabelece a faixa ótima de operação de baterias de íon-lítio entre `15 °C` e `35 °C` com gradiente interno abaixo de `5 °C` (mencionando também `20 °C` a `35 °C` na seção de modelagem térmica). Abaixo de `15 °C`, ocorrem reações eletroquímicas lentas, aumento da resistência interna e risco de deposição de lítio. Acima de `40 °C`, há dano significativo ao separador entre cátodo e ânodo, podendo evoluir para curto-circuito interno e fuga térmica; a revisão cita ainda estudos experimentais com queda de capacidade acima de cerca de `50 °C` e ciclagem a `60 °C` e `80 °C` alterando a camada SEI e influenciando o comportamento de fuga térmica. Na análise de IA/ML (seção 5 do artigo), destaca obstáculos recorrentes: alto custo computacional, forte dependência de grandes bases de treino experimentais, dificuldade de generalizar para configurações distintas e risco de overfitting.
- **O que faltou resolver:** O foco principal é em módulos de baterias de veículos elétricos com resfriamento ativo ou passivo dedicado, sem avaliar smartphones Android nem throttling de CPU.
- **O que aproveitamos:** Fornece respaldo científico revisado por pares recente (2025) para o limite de saúde da célula no Hornet: `35 °C` encerra a zona ótima da bateria (situando `38 °C` a `40 °C` como aquecimento real fora da faixa ideal) e superar `40 °C` já compromete o separador e a estabilidade da célula, complementando os limites de `45 °C` e `60 °C` detalhados por Ma et al. (2018).

#### Fonte F15: Ma et al. (2018)

- **Título:** Temperature effect and thermal impact in lithium-ion batteries: a review
- **Autores:** Shuai Ma, Modi Jiang, Peng Tao, Chengyi Song, Jianbo Wu, Jun Wang, Tao Deng e Wen Shang
- **Ano:** 2018
- **Tipo / acesso:** Artigo de revisão clássico revisado por pares (*Progress in Natural Science: Materials International*, Elsevier OA)
- **DOI ou URL:** https://doi.org/10.1016/j.pnsc.2018.11.002
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Ma2018-temperatura-bateria.pdf`
- **Problema:** Caracterizar sistematicamente os efeitos de baixas e altas temperaturas sobre desempenho, envelhecimento e segurança eletroquímica de baterias de íon-lítio.
- **Método:** Revisão detalhada da literatura eletroquímica sobre perda de capacidade, crescimento de impedância interna, decomposição de eletrólito e limiares de fuga térmica em toda a faixa operacional da célula.
- **Resultado:** Reporta faixa operacional ampla de `-20 °C` a `60 °C` para células de íon-lítio e delimita `15 °C` a `35 °C` como faixa ótima. Relata que a taxa de perda de capacidade cresce com a temperatura (estudo de envelhecimento citado entre `25 °C` e `55 °C`) e que a decomposição da camada SEI começa a partir de `60 °C`, primeira etapa da sequência que leva à fuga térmica. O texto não define `40 °C` nem `45 °C` como limiares.
- **O que faltou resolver:** Não relaciona a temperatura da célula com a temperatura de carcaça de smartphones nem com o acionamento de throttling pelo sistema operacional.
- **O que aproveitamos:** Substitui com fonte revisada por pares as referências secundárias citadas no `ADR-002` (Battery University e Wevolver) para explicar o teto de `60 °C` da faixa válida do `BaselineDetector` (limite superior da faixa aceitável e início da decomposição da SEI). O limiar de `45 °C` não tem valor correspondente na fonte e deve ser apresentado como escolha conservadora acima da faixa ótima de `15 °C` a `35 °C`.

#### Fonte F16: ISO 13732-1 (2006)

- **Título:** ISO 13732-1: Ergonomics of the thermal environment - Methods for the assessment of human responses to contact with surfaces - Part 1: Hot surfaces
- **Autores:** International Organization for Standardization (ISO)
- **Ano:** 2006
- **Tipo / acesso:** Norma técnica internacional (acesso pago/restrito; consulta de escopo e catálogo oficial)
- **DOI ou URL:** https://www.iso.org/standard/35578.html
- **Arquivo no repositório:** Não arquivado em PDF (norma paga/restrita; apenas referência oficial)
- **Problema:** Estabelecer valores-limite fisiológicos de dor e queimadura quando a pele humana entra em contato com superfícies sólidas aquecidas.
- **Método:** Padronização baseada em ergonomia térmica considerando temperatura de superfície, duração do contato (a partir de `0,5 s` até contato contínuo prolongado) e propriedades térmicas do material (condutividade e efusividade térmica de metais, vidro e plásticos).
- **Resultado:** Define faixas-limite de temperatura de contato seguro em função do tempo e do material, evidenciando que superfícies metálicas transferem calor à pele muito mais rapidamente que vidro ou plástico e exigem limites de toque mais baixos para evitar dor e lesão em contato contínuo.
- **O que faltou resolver:** Trata de limiares de dor e queimadura cutânea, não de conforto subjetivo durante jogos nem de critérios de throttling de software.
- **O que aproveitamos:** Explica a base ergonômica dos limites de temperatura de carcaça (skin) adotados por fabricantes de smartphones e por que o material da tampa traseira (metal, vidro ou plástico) altera o limite tolerável entre modelos.

#### Fonte F17: IEC 62368-1 (2023)

- **Título:** IEC 62368-1: Audio/video, information and communication technology equipment - Part 1: Safety requirements (4. ed.)
- **Autores:** International Electrotechnical Commission (IEC)
- **Ano:** 2023
- **Tipo / acesso:** Norma técnica internacional de segurança (acesso pago/restrito; consulta de catálogo oficial e literatura técnica)
- **DOI ou URL:** https://webstore.iec.ch/en/publication/65806
- **Arquivo no repositório:** Não arquivado em PDF (norma paga/restrita; apenas referência oficial)
- **Problema:** Traduzir limites de segurança térmica humana em requisitos obrigatórios para partes acessíveis de equipamentos de tecnologia da informação e comunicação, incluindo smartphones.
- **Método:** Engenharia de segurança baseada em perigos (HBSE), classificando fontes térmicas acessíveis em `TS1` (segura para pessoas comuns), `TS2` e `TS3`, segundo material (metal, vidro/cerâmica, plástico/borracha) e tempo de contato (Cláusula 9, Tabela 38).
- **Resultado:** Para contato prolongado contínuo (acima de `1 min` até `8 h` ou acima de `8 h`, caso típico de um smartphone segurado na mão durante partidas de jogos), os limites regulatórios de classe `TS1` situam-se na faixa de `43 °C` a `48 °C` conforme o material e a duração, com teto mais estrito para superfícies metálicas.
- **O que faltou resolver:** Define teto de segurança legal na superfície externa, não especificando sensores internos, temperatura da bateria nem políticas de DVFS.
- **O que aproveitamos:** Explica por que fabricantes calibram o throttling de superfície entre `38 °C` e `45 °C` (com margem abaixo da fronteira `TS1`/`TS2` de `43 °C` a `48 °C`) e reforça a pertinência de `45 °C` como alerta superior de calor elevado, embora referido à superfície e à bateria e não universal entre modelos.

#### Fonte F18: Sahin e Coskun (2016)

- **Título:** Providing sustainable performance in thermally constrained mobile devices
- **Autores:** Onur Sahin e Ayse Kivilcim Coskun
- **Ano:** 2016
- **Tipo / acesso:** Artigo científico em anais de conferência revisado por pares (ACM/IEEE ESTIMedia, acesso restrito na editora; cópia dos autores disponível)
- **DOI ou URL:** https://doi.org/10.1145/2993452.2994309
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Sahin2016-desempenho-sustentavel.pdf` (cópia dos autores)
- **Problema:** Analisar como restrições de temperatura de superfície (skin) levam políticas reativas de throttling em smartphones a degradar severamente a qualidade de serviço (QoS) sob cargas contínuas.
- **Método:** Caracterização experimental das políticas térmicas de um smartphone comercial (Google Nexus 5) sob cargas sustentadas e proposição de gerenciamento térmico consciente de QoS dentro do orçamento térmico de superfície e bateria.
- **Resultado:** Documenta que smartphones operam sob faixas de conforto de temperatura de superfície entre `34 °C` e `43 °C`. No Google Nexus 5, o controle real de throttling por histerese de superfície reduz o teto de frequência da CPU em degraus definidos: a `40 °C` limita de `2,2 GHz` para `1,9 GHz`; a `42 °C` reduz para `1,5 GHz`; e a `44 °C` reduz para `1,1 GHz`. Estratégias orientadas a QoS obtiveram até 8 vezes mais tempo de desempenho sustentado em relação ao controle reativo padrão.
- **O que faltou resolver:** Avaliado em aparelho de geração anterior ao Thermal HAL 2.0 e com controle privilegiado no sistema operacional.
- **O que aproveitamos:** Fornece evidência empírica direta para H6: a faixa de `40 °C` a `44 °C` coincide com degraus reais de redução do teto de CPU em smartphones, mas trata-se de temperatura de superfície (skin) específica do aparelho, e não de um valor universal da temperatura da bateria.

#### Fonte F19: Park, Lee e Cha (2018)

- **Título:** Accurate prediction of smartphones' skin temperature by considering exothermic components
- **Autores:** Jihoon Park, Seokjun Lee e Hojung Cha
- **Ano:** 2018
- **Tipo / acesso:** Artigo científico em anais de conferência revisado por pares (IEEE DATE, acesso restrito)
- **DOI ou URL:** https://doi.org/10.23919/DATE.2018.8342251
- **Arquivo no repositório:** Não arquivado em PDF (fonte restrita no IEEE Xplore; apenas referência com DOI)
- **Problema:** Prever com precisão a temperatura de superfície de smartphones considerando que o aquecimento externo decorre da soma acoplada de múltiplos componentes exotérmicos internos, e não apenas do processador ou da bateria.
- **Método:** Caracterização térmica de componentes internos (processador de aplicação, bateria em carga rápida e descarga, brilho de tela, Wi-Fi e câmera) e construção de modelo preditivo multicomponente avaliado em cenários reais (videochamada, AR/VR e carregamento simultâneo).
- **Resultado:** O modelo multissinal atingiu `98%` de acurácia na estimativa da temperatura de superfície com erro máximo de `+-0,4 °C`, evidenciando que carregamento rápido, brilho elevado de tela e uso de rede/câmera alteram profundamente o perfil térmico independentemente da carga da CPU.
- **O que faltou resolver:** Exige calibração específica por layout físico do aparelho e acesso a variáveis internas indisponíveis para aplicativos Android sem root.
- **O que aproveitamos:** Apoia H1 e explica achados práticos do projeto: o aquecimento da bateria durante carregamento (como o cabo USB no POCO X8 Pro em M3, a `37,3 °C` em repouso) não permite inferir throttling de CPU sem considerar o estado de carga e sinais adicionais.

#### Fonte F20: He, Lee e Shin (2020)

- **Título:** Mobile device batteries as thermometers
- **Autores:** Liang He, Youngmoon Lee e Kang G. Shin
- **Ano:** 2020
- **Tipo / acesso:** Artigo científico revisado por pares (*Proceedings of the ACM on Interactive, Mobile, Wearable and Ubiquitous Technologies*, acesso restrito na editora; cópia dos autores disponível)
- **DOI ou URL:** https://doi.org/10.1145/3381015 | https://rtcl.eecs.umich.edu/rtclweb/pubs/2020/he2020imwutbat.html
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/He2020-bateria-termometro.pdf` (cópia dos autores)
- **Problema:** Modelar a relação termodinâmica entre a temperatura medida na bateria do smartphone, a temperatura ambiente e o calor gerado internamente por corrente elétrica e atividade de CPU.
- **Método:** Desenvolvimento do modelo termodinâmico BaT (Batteries-as-Thermometers) incorporando transferência de calor, inércia térmica e autoaquecimento elétrico, validado em 6 smartphones Android comerciais (linhas Nexus, Pixel e Galaxy) em 19 ensaios de laboratório e 36 experimentos de campo.
- **Resultado:** Estimou a temperatura ambiente a partir do sensor da bateria com erro médio de `1,25 °C` após modelar o calor gerado pela corrente de (des)carga e distinguir estados térmicos estáveis e transitórios. Mostra que a bateria, por sua capacitância térmica relativamente grande, varia de forma mais suave que outros sensores do aparelho e aproxima-se do regime estável por decaimento exponencial; nos testes de sensibilidade, a corrente da bateria pesou mais que frequência de CPU e GPU, brilho de tela e Wi-Fi. A fonte não quantifica o atraso em relação ao SoC.
- **O que faltou resolver:** O foco é inferir a temperatura ambiente, sem avaliar detecção de thermal throttling ou integração com o Thermal HAL do Android.
- **O que aproveitamos:** Evidência física central para H1 e H6: explica por que a temperatura da bateria sofre atraso frente ao aquecimento súbito do SoC (permitindo throttling com bateria ainda a `35,3 °C`, como registrado no projeto) e por que limiares absolutos fixos de bateria (`38 °C` e `40 °C`) são sensíveis à temperatura ambiente e ao carregamento.

#### Fonte F21: Pu e Wu (2023)

- **Título:** Investigating skin temperature-based overheating in mmWave smartphones: power and thermal models for optimal non-throttling performance
- **Autores:** Henglin Pu e Xingqi Wu
- **Ano:** 2023
- **Tipo / acesso:** Preprint científico em acesso aberto (arXiv)
- **DOI ou URL:** https://doi.org/10.48550/arXiv.2304.06512 | https://arxiv.org/abs/2304.06512
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Pu2023-superficie.pdf`
- **Problema:** Identificar a causa raiz do throttling baseado em temperatura de superfície em smartphones 5G mmWave e quantificar como a temperatura ambiente restringe o orçamento de potência sustentável antes do throttling.
- **Método:** Experimentos em smartphone comercial Google Pixel 5 construindo um modelo linear de potência (CPU multicore e transceptor 5G) acoplado a um modelo térmico RC equivalente (`R4 = (T_skin - T_amb) / P_tot`), com leitura do limiar de throttling de superfície via API Android `HardwarePropertiesManager`.
- **Resultado:** Obtém resistência térmica efetiva `R4 = 0,005 °C/mW` no Pixel 5 e valida o modelo de potência com acurácia de `83,4%` (`rho = 0,887`). Mostra que, em transmissão a 2 Gbps, o transceptor mmWave consome cerca de `5700 mW` (contra `3700 mW` estressando apenas a CPU no máximo, e `8800 mW` com ambos), sendo o principal responsável por levar a superfície ao limiar de throttling. Demonstra quantitativamente que o orçamento de potência sustentável antes do throttling cai linearmente com o aumento da temperatura ambiente.
- **O que faltou resolver:** Foco em carga de rádio 5G mmWave (não jogos 3D de CPU e GPU) e uso de `HardwarePropertiesManager` em ambiente de laboratório, sem abordar restrições de permissão de aplicativos comuns de loja.
- **O que aproveitamos:** Confirma em Android real recente (2023) dois pontos críticos para H1 e H6: o throttling do sistema é governado pela temperatura de superfície e depende diretamente da temperatura ambiente, e subsistemas externos à CPU (como modem ou GPU) podem disparar throttling sem que CPU ou bateria isoladas expliquem o evento.

#### Fonte F22: Zhou et al. (2022)

- **Título:** Play it cool: dynamic shifting prevents thermal throttling
- **Autores:** Yang Zhou, Feng Liang, Ting-wu Chin e Diana Marculescu
- **Ano:** 2022
- **Tipo / acesso:** Artigo científico em workshop revisado por pares (DyNN Workshop na ICML 2022; acesso aberto via arXiv)
- **DOI ou URL:** https://doi.org/10.48550/arXiv.2206.10849 | https://arxiv.org/abs/2206.10849
- **Arquivo no repositório:** `docs/pesquisa/fontes/R1/Zhou2022-throttling.pdf`
- **Problema:** Avaliar o aquecimento e o thermal throttling provocados pela execução contínua de modelos de aprendizado de máquina em smartphones e propor troca dinâmica de sub-redes guiada pelo perfil térmico.
- **Método:** Experimentos de inferência contínua de redes convolucionais (Slimmable ResNet50) e transformers (DynaBERT) no smartphone Honor V30 Pro (Kirin 990 5G, ambiente a `22 °C`, desconectado do carregador) e no Raspberry Pi 4B, utilizando suavização por média móvel exponencial (`EMA`, `alfa = 0,995`) sobre a temperatura da CPU e sobre sua derivada temporal (`beta = 0,99`) para alternar entre modelo grande e modelo pequeno.
- **Resultado:** Comprova que inferência contínua de ML em smartphone gera calor suficiente para induzir thermal throttling: a ResNet50 sozinha sofre throttling próximo de `77 °C` na CPU (latência média `0,205 s`), e o BERT completo eleva a CPU a `80 °C` em menos de `32 s`, entrando em throttling em menos de `6 min`. A troca dinâmica baseada em limiar de temperatura (`73 °C` / `65 °C`) e derivada suavizada reduziu a latência média da ResNet50 em `26,8%` (`0,150 s`) sem degradação de frequência. Os autores registram explicitamente que o ponto de throttling de um smartphone é determinado por múltiplos fatores, não apenas pela temperatura.
- **O que faltou resolver:** Volta-se à autoadaptação de cargas de inferência de visão e linguagem, sem abordar monitoramento de jogos de terceiros sem root.
- **O que aproveitamos:** Sustenta dois argumentos centrais da R1: primeiro, introduzir um modelo pesado de ML em um aplicativo monitor contínuo acarreta efeito observador (o próprio monitor aquece o aparelho e acelera o throttling); segundo, combinar temperatura suavizada por EMA com derivada temporal (`°C/min`) fornece sinal prático de tendência térmica para futuras iterações.

#### Fonte F23: Zinkevich ([2021])

- **Título:** Rules of machine learning: best practices for ML engineering
- **Autores:** Martin Zinkevich
- **Ano:** [2021] (guia técnico continuamente mantido no portal Google Developers)
- **Tipo / acesso:** Documentação oficial de engenharia (acesso aberto em HTML)
- **DOI ou URL:** https://developers.google.com/machine-learning/guides/rules-of-ml
- **Arquivo no repositório:** Não aplicável (documentação oficial online em HTML)
- **Problema:** Orientar equipes de engenharia sobre quando introduzir aprendizado de máquina em sistemas reais e como estruturar a transição a partir de regras e heurísticas.
- **Método:** Consolidação de 43 regras práticas de engenharia de sistemas de ML desenvolvidas em ambiente produtivo no Google, organizadas em fases (pré-ML, primeiro pipeline, engenharia de atributos e evolução).
- **Resultado:** Estabelece na Regra 1 ("Não tenha medo de lançar um produto sem aprendizado de máquina") que heurísticas explícitas devem preceder ML quando faltam dados rotulados ou comprovação de ganho; e na Regra 4 ("Mantenha o primeiro modelo simples e acerte a infraestrutura") que coleta confiável de sinais, definição de métricas e uma linha de base determinística precisam ser validadas antes de modelos complexos.
- **O que faltou resolver:** Guia geral de engenharia de software e aprendizado de máquina, sem métricas específicas de telemetria térmica ou Android.
- **O que aproveitamos:** Fundamenta a sequência metodológica do Hornet: validar primeiro a coleta sem root, estabilizar a linha de base estatística e multissinal e acumular sessões reais rotuladas antes de treinar qualquer modelo de IA.

#### Fonte F24: Kim et al. (2021) [Reaproveitada de R2 com foco em regras versus ML e acoplamento]

- **Título:** zTT: Learning-based DVFS with Zero Thermal Throttling for Mobile Devices
- **Autores:** Seyeon Kim, Kyungmin Bin, Sangtae Ha, Kyunghan Lee e Song Chong
- **Ano:** 2021
- **Tipo / acesso:** Artigo científico revisado por pares em anais de conferência (ACM MobiSys '21, acesso aberto)
- **DOI ou URL:** https://doi.org/10.1145/3458864.3468161
- **Arquivo no repositório:** `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf` (já arquivado em R2; não duplicado em R1)
- **Problema:** Superar a limitação de governors DVFS convencionais frente a acoplamento térmico CPU-GPU e mudanças no ambiente físico (capa protetora, bolso, carregamento sem fio) usando aprendizado por reforço profundo (DQN).
- **Método:** Medições térmicas em Google Pixel 3a (Android 9, `big.LITTLE`) e NVIDIA Jetson TX2 sob quatro condições ambientais e avaliação do controlador zTT baseado em DQN com transfer learning frente a governors padrão e controle PI térmico (Maestro).
- **Resultado:** Comprova forte acoplamento térmico entre CPU e GPU e demonstra que capa protetora, bolso e carregamento sem fio elevam a CPU do Pixel 3a acima do limiar de throttling (`> 65 °C`). Do ponto de vista de regras versus ML, o agente de aprendizado por reforço (Python e Keras, em espaço de usuário) exigiu sobrecarga de `45` a `150 mW` medida no Jetson TX2, latência de decisão de `30` a `183 ms`, acesso privilegiado ao sistema (`sysfs` e `SurfaceFlinger`) e mecanismos adicionais de transfer learning e replay para adaptar-se a mudanças ambientais.
- **O que faltou resolver:** Exige privilégios de escrita em DVFS, sensores internos via `sysfs` e instrumentação externa em Android 9, sendo inviável para aplicativos comuns sem root.
- **O que aproveitamos:** Quantifica o custo real de energia, latência e generalização de ML térmico em smartphone e reforça H1/H6 ao provar que o ambiente externo e o carregamento mudam radicalmente o regime térmico sem alterar o algoritmo de controle.

#### Fonte F25: Android Open Source Project ([s.d.]) [Reaproveitada de R2/R3 com foco em H1 e H6]

- **Título:** Thermal mitigation
- **Autores:** Android Open Source Project (Google)
- **Ano:** Documentação contínua (acesso em 30/11/2026)
- **Tipo / acesso:** Documentação oficial de engenharia (acesso aberto em HTML)
- **DOI ou URL:** https://source.android.com/docs/core/power/thermal-mitigation
- **Arquivo no repositório:** Não aplicável (documentação oficial online)
- **Problema:** Especificar a arquitetura oficial de mitigação térmica do Android entre sensores físicos, Thermal HAL (HIDL 2.0 e AIDL), serviço térmico do sistema e aplicativos.
- **Método:** Especificação arquitetural e diretrizes de integração para fabricantes (OEMs), definindo tipos de sensores (`SKIN`, `CPU`, `GPU`, `BATTERY`, `USB_PORT`) e sete níveis discretos de severidade (`NONE` = 0 até `SHUTDOWN` = 6).
- **Resultado:** Estabelece que a temperatura de superfície (`SKIN`) é central para conforto e mitigação no Android e que o mapeamento numérico de temperaturas de sensores para os níveis `LIGHT` (1), `MODERATE` (2) e `SEVERE` (3) é configurado por cada fabricante e modelo no Thermal HAL, não existindo limiares absolutos universais de bateria definidos pelo Android.
- **O que faltou resolver:** Não padroniza os valores em °C que disparam cada nível de severidade entre fabricantes diferentes.
- **O que aproveitamos:** Valida H1 (o próprio Android separa sensores de `SKIN`, `CPU`, `GPU` e `BATTERY`) e limita H6 (limiares fixos de `38 °C` ou `40 °C` na bateria não correspondem a um padrão do Android).

#### Fonte F26: Android Developers ([s.d.]a, [s.d.]b) [Reaproveitada de R2/R3 com foco em H6]

- **Título:** PowerManager (Android API Reference) e Thermal API (Android Dynamic Performance Framework - ADPF)
- **Autores:** Android Developers (Google)
- **Ano:** Documentação contínua (acesso em 30/11/2026)
- **Tipo / acesso:** Documentação oficial de API e guia de engenharia (acesso aberto em HTML)
- **DOI ou URL:** https://developer.android.com/reference/android/os/PowerManager | https://developer.android.com/games/optimize/adpf/thermal
- **Arquivo no repositório:** Não aplicável (documentação oficial online)
- **Problema:** Expor a aplicativos sem privilégios o estado térmico oficial do dispositivo e estimativas de folga térmica antes de throttling severo.
- **Método:** Referência técnica de `PowerManager.getCurrentThermalStatus()` (API 29+), `getThermalHeadroom(int)` (API 30+) e `getThermalHeadroomThresholds()` (API 35+), associada ao guia prático da Thermal API do ADPF.
- **Resultado:** Confirma que o mesmo valor normalizado de folga térmica pode mapear para níveis térmicos distintos em modelos diferentes por variações de projeto do fabricante, razão pela qual o Android 15 introduziu `getThermalHeadroomThresholds()`. Reitera ainda que `getThermalHeadroom()` pode retornar `NaN` quando o Thermal HAL não o implementa, mantendo `getCurrentThermalStatus()` como fallback obrigatório.
- **O que faltou resolver:** Não fornece acesso sem root à temperatura de carcaça (`SKIN`) em °C nem à temperatura de junção da CPU.
- **O que aproveitamos:** Corrobora H6 (limiares térmicos variam por modelo no ecossistema Android) e sustenta manter `getCurrentThermalStatus() >= MODERATE (2)` com prioridade absoluta sobre qualquer limiar fixo de bateria na regra 2 do classificador.

## 4. Tabela cruzada

| Fonte | Sinais usados | Método de detecção ou controle | Aparelho ou cenário | Métrica | Limitação |
|---|---|---|---|---|---|
| F01 - Blázquez-García et al. (2021) | Séries temporais univariadas e multivariadas | Taxonomia de métodos não supervisionados (estimação, predição, densidade, distância, DL) | Revisão geral (lote e streaming) | Análise taxonômica qualitativa | Sem benchmark empírico em dispositivos móveis ou sensores quantizados |
| F02 - Schmidl, Wenig e Papenbrock (2022) | 976 séries temporais univariadas e multivariadas | Avaliação de 71 algoritmos (estatísticos, clássicos, ML e DL) no TimeEval | Benchmark em servidor (múltiplos domínios) | AUC-ROC, AUC-PR, tempo (255 ms/ponto em supervisionados), taxa de falhas | Sem medição de energia ou latência embarcada em smartphones Android |
| F03 - Etgar e Freund (2023) | Medições univariadas contínuas arredondadas | Gráfico de Shewhart com limites ajustados à quantização | Controle estatístico de processos com sensores discretos | ARL sob controle (nominal ~370) e fora de controle, erros tipo I e II | Não modela congelamento irregular de broadcast nem persistência `m`-de-`n` |
| F04 - Wang e Xie (2024) | Fluxos sequenciais univariados e multivariados | CUSUM, Adaptive CUSUM, Shiryaev-Roberts, GLR, WL-GLR, Shewhart e E-detectors | Detecção sequencial online em streaming sob restrição de memória | ARL, EDD, complexidade O(1), O(w) e O(t) | Estudo teórico-metodológico sem experimento em baterias ou SoCs móveis |
| F05 - Pires e Vasconcelos (2026) | Séries univariadas de temperatura (7 sintéticas e 8 sensores reais) | Z-Score, filtro de Hampel, IQR (janela 21) com seleção por custo vs IF e OC-SVM | Dispositivos edge/IoT com restrição de recursos | Precisão, Recall, F1, FPR, RMSE, tempo (3,11 a 1007,11 ms) e memória (78,4 a 821,4 kB) | Temperatura ambiental em intervalos de 5 min, sem correlação com CPU/throttling |
| F06 - Gyasi e Wang (2022) | Séries univariadas correlacionadas e não estacionárias | Sistema serial `deadband -> delay timer` com calibração bayesiana | Gestão de alarmes em processos industriais | FAR, MAR e atraso de detecção | Calibração bayesiana exige histórico prévio; acesso restrito (analisado por resumo/metadados) |
| F07 - Pearson et al. (2016) | Séries univariadas com platôs constantes, degraus e impulsos | Filtro de Hampel padrão e variantes generalizadas (mediana + MAD) | Processamento de sinais e sensores | Sequências raiz, preservação de degraus e condição de implosão (`> 50%` iguais gera `MAD = 0`) | Foco em limpeza de sinal, sem regras de alarme com histerese ou limiares físicos |
| F08 - Chandola, Banerjee e Kumar (2009) | Dados tabulares, sequenciais e séries temporais | Revisão de métodos estatísticos, classificação, vizinhança e agrupamento | Revisão multidisciplinar (redes, sensores, sistemas) | Complexidade computacional, pressupostos e taxonomia (pontual, contextual, coletiva) | Anterior a benchmarks modernos e sem avaliação em smartphones; acesso restrito |
| F09 - Leys et al. (2013) | Amostras univariadas pequenas com outliers | Comparação entre média/desvio padrão e mediana/MAD (`1,4826`) | Metodologia estatística geral | Ponto de ruptura (0% vs 50%) e sensibilidade de limiares (2,0 a 3,0) | Não trata séries autocorrelacionadas nem implosão do MAD em platôs; acesso restrito |
| F10 - Page (1954) | Sequência univariada de medições | Esquema CUSUM (soma cumulativa com folga e limiar) | Controle estatístico de qualidade | ARL sob controle e fora de controle, memória O(1) | Assume referência estacionária conhecida; acesso restrito |
| F11 - Roberts (1959) | Sequência univariada de observações | Gráfico EWMA (média móvel exponencialmente ponderada) | Controle estatístico de processo | ARL para deslocamentos da média, memória O(1) | Compromisso na escolha do fator de suavização; acesso restrito |
| F12 - Truong, Oudre e Vayatis (2020) | Séries temporais multivariadas gravadas | Change-point offline (`Opt`, `Pelt`, `BinSeg`, `BotUp`, `Win`) no pacote `ruptures` | Segmentação retrospectiva de sinais | AnnotationError, Hausdorff, RandIndex, F1 e escalabilidade (`O(T)` a `O(KT^2)`) | Exclusivamente offline; não se aplica ao loop em tempo real de 5 s |
| F13 - Adnan et al. (2013) | Sequências de medições sujeitas a excursões curtas | Temporizadores de atraso generalizados `m`-de-`n` modelados por Markov | Configuração de alarmes em processos contínuos | FAR, MAR e EDD | Não trata travamento de referência quando amostras anômalas são descartadas; acesso restrito |
| F14 - Alawi et al. (2025) | Temperatura de célula/pack Li-ion e gradiente térmico | Revisão de BTMS (ativo, passivo, híbrido) e uso de IA/ML | Baterias de íon-lítio (foco em veículos elétricos) | Faixa ótima (`15` a `35 °C`; também cita `20` a `35 °C`), gradiente `< 5 °C`, dano ao separador acima de `40 °C`, perda acima de `~50 °C` e ciclagem a `60`/`80 °C` | Foco em pacotes de veículos elétricos, sem dados experimentais de smartphones |
| F15 - Ma et al. (2018) | Temperatura operacional de células Li-ion | Revisão eletroquímica e térmica de degradação e segurança | Células Li-ion (uso portátil e automotivo) | Faixa operacional (`-20` a `60 °C`), faixa ótima (`15` a `35 °C`), decomposição da SEI a partir de `60 °C` | Centrado na eletroquímica da célula, sem acoplamento com SoC ou carcaça móvel |
| F16 - ISO 13732-1 (2006) | Temperatura de superfície, material e duração do contato | Padronização ergonômica de resposta cutânea ao calor | Superfícies quentes em contato humano (`>= 0,5 s`) | Limiares de dor/queimadura em °C por material e tempo | Trata segurança contra lesão cutânea, não conforto de jogo ou throttling; norma paga |
| F17 - IEC 62368-1 (2023) | Temperatura acessível de carcaça, material e duração | Classificação de segurança HBSE (`TS1`, `TS2`, `TS3`, Tabela 38) | Equipamentos de TI e comunicação portáteis (smartphones) | Limites `TS1` em contato contínuo (`43` a `48 °C` conforme material/tempo) | Limite legal externo, sem definir sensores internos ou regras de DVFS; norma paga |
| F18 - Sahin e Coskun (2016) | Temperatura de superfície (`skin`), bateria/SoC, frequência CPU e QoS | Caracterização de throttling por histerese e controle consciente de QoS | Google Nexus 5 sob cargas sustentadas | Conforto (`34` a `43 °C`), degraus de CPU (`40/42/44 °C` -> `1,9/1,5/1,1 GHz`), até 8x duração de QoS | Exige controle privilegiado no kernel em geração anterior ao Thermal HAL 2.0; acesso restrito |
| F19 - Park, Lee e Cha (2018) | AP/CPU, bateria (carga/descarga), brilho de tela, Wi-Fi, câmera e `skin` | Modelo preditivo térmico multicomponente | Smartphones comerciais em videochamada, AR/VR e carga rápida | Acurácia `98%`, erro máximo `+-0,4 °C` | Calibrado por layout físico específico; acesso restrito (analisado por resumo/metadados) |
| F20 - He, Lee e Shin (2020) | Temperatura da bateria, corrente/potência, atividade CPU e ambiente | Modelo termodinâmico acoplado com inércia térmica (BaT) | 6 smartphones Android (19 testes em laboratório, 36 em campo) | Erro médio de estimativa da temperatura ambiente (`1,25 °C`) | Voltado a estimar temperatura ambiente, sem medir DVFS/throttling; acesso restrito |
| F21 - Pu e Wu (2023) | Temperatura de superfície (`HardwarePropertiesManager`), potência, ambiente e vazão 5G | Modelo linear de potência + rede térmica RC (`R4 = 0,005 °C/mW`) | Google Pixel 5 em transmissão 5G mmWave (2 Gbps) | Acurácia do modelo de potência (`83,4%`), `R4`, potência sustentável por temperatura ambiente | Preprint focado em rádio 5G mmWave e API restrita em laboratório |
| F22 - Zhou et al. (2022) | Temperatura da CPU, derivada suavizada por EMA, frequência e latência | Troca dinâmica entre redes neurais grandes e pequenas guiada por perfil térmico | Honor V30 Pro (Kirin 990 5G) e Raspberry Pi 4B | Latência média (`-26,8%` na ResNet50), acurácia e ausência de throttling (`73 °C` / `65 °C`) | Voltado a autoadaptação de inferência ML, sem monitorar aplicativos externos |
| F23 - Zinkevich ([2021]) | Não aplicável (guia metodológico) | Regras de engenharia de ML em fases (heurística -> pipeline -> modelo simples) | Sistemas de software em produção | Ganho mensurável sobre linha de base heurística | Guia geral de engenharia, sem experimento em telemetria térmica |
| F24 - Kim et al. (2021) | Frequências CPU/GPU, temperaturas `sysfs`, potência externa e FPS | Controlador DRL (DQN) conjunto CPU-GPU com transfer learning (zTT) | Google Pixel 3a (Android 9) e NVIDIA Jetson TX2 | FPS, potência, sobrecarga DRL (`45` a `150 mW`), latência (`30` a `183 ms`) | Exige root/privilégios e instrumentação externa; não aplicável a apps comuns |
| F25 - AOSP ([s.d.]) | Sensores `SKIN`, `CPU`, `GPU`, `BATTERY`, `USB_PORT` | Thermal HAL (HIDL 2.0 / AIDL) e `ThermalManagerService` | Plataforma Android (API 29+) | Níveis discretos `ThrottlingSeverity` (`0` a `6`) | Limiares numéricos variam por fabricante e modelo |
| F26 - Android Developers ([s.d.]a, [s.d.]b) | `getCurrentThermalStatus()`, `getThermalHeadroom()` e `getThermalHeadroomThresholds()` | APIs públicas do `PowerManager` e guia ADPF para apps sem root | Android SDK (API 29+, 30+ e 35+) | Severidade `0` a `6` e headroom normalizado (`1,0` = `SEVERE`) | `getThermalHeadroom()` retorna `NaN` sem suporte do HAL; mapeamento varia por modelo |

## 5. Achados por hipótese

A classificação segue exatamente as quatro categorias previstas no Guia #63 (**apoiada**, **refutada**, **parcialmente apoiada** ou **sem evidência**), integrando a literatura fichada e as evidências experimentais do projeto Hornet (`docs/evidencias/metrica-sintetica.md`, `docs/evidencias/telemetria-aparelho.md` e `docs/evidencias/app/multisinal-carga-confirmado-real.png`).

### 5.1 Hipótese H4

**Enunciado:** Média móvel com z-score (janela de 10, `k = 3`, piso do desvio de `0,1 °C`) é uma linha de base razoável para picos de temperatura.

- **Veredito:** **Parcialmente apoiada**
- **Fontes (autor-data):** `(CHANDOLA; BANERJEE; KUMAR, 2009; LEYS et al., 2013; PEARSON et al., 2016; BLÁZQUEZ-GARCÍA et al., 2021; SCHMIDL; WENIG; PAPENBROCK, 2022; GYASI; WANG, 2022; ETGAR; FREUND, 2023; WANG; XIE, 2024; PIRES; VASCONCELOS, 2026; PAGE, 1954; ROBERTS, 1959; ADNAN et al., 2013)`
- **Evidências que apoiam o uso como linha de base inicial:**
  - Para dispositivos móveis com restrição de recursos e necessidade de explicação legível em tempo real, detectores estatísticos leves oferecem complexidade mínima (`O(N)` ou `O(1)`), memória irrisória, determinismo completo e dispensa de dados rotulados ou treinamento prévio (CHANDOLA; BANERJEE; KUMAR, 2009; SCHMIDL; WENIG; PAPENBROCK, 2022; PIRES; VASCONCELOS, 2026).
  - Em cenários controlados de picos esparsos sobre base estável com ruído contínuo, o Z-Score atinge alta precisão e excelente detecção de picos grandes: em Pires e Vasconcelos (2026), alcançou `F1 = 0,933` e recall `1,000` no cenário S1; na série sintética do próprio Hornet (`docs/evidencias/metrica-sintetica.md`), o `BaselineDetector` atingiu `100%` de recall (5 de 5 picos de `+6 °C`) e `2,70%` de falsos positivos (5 em 185 leituras).
- **Evidências que refutam os parâmetros originais sem guardas adicionais em aparelho real:**
  - **Fragilidade a quantização e congelamento de sensor (P2/P3):** Etgar e Freund (2023) demonstram que limites de 3 desvios padrão perdem validade quando o passo efetivo de arredondamento ou entrega do sensor não é desprezível frente à dispersão local. No POCO X8 Pro (`docs/evidencias/telemetria-aparelho.md`), o broadcast `ACTION_BATTERY_CHANGED` ficou congelado em `32,3 °C` por 51 amostras na sessão preliminar e saltou para `33,7 °C` (`+1,4 °C`). Como o desvio populacional da janela constante caiu a zero e foi substituído pelo piso de `0,1 °C` (igual à resolução nominal de 1 décimo de grau), o detector produziu `z = 14,0 > 3,0` e gerou falso positivo de `PICO` e `Aquecendo` a `33,7 °C`.
  - **Ruído amostral de janela curta (`N = 10`) e baixa robustez:** Leys et al. (2013) demonstram que média e desvio padrão possuem ponto de ruptura de `0%` e estimativas instáveis em amostras pequenas; Wang e Xie (2024) formalizam a degradação estatística de janelas muito curtas em detectores do tipo Shewhart. A própria taxa de `2,70%` de falsos positivos na série sintética do Hornet (muito acima dos `0,135%` teóricos da cauda superior de 3 desvios) já evidencia essa instabilidade amostral.
  - **Cegueira para deriva gradual e travamento em degraus:** Por incorporar toda leitura `NORMAL` na janela, o z-score móvel acompanha rampas lentas de aquecimento sem disparar `PICO` até o limiar absoluto de `45 °C` (PAGE, 1954; ROBERTS, 1959; PIRES; VASCONCELOS, 2026). Em sentido inverso, por excluir `PICO` da janela (`BaselineDetector.kt`, linha 40), uma subida permanente em degrau acima do critério de pico mas abaixo de `45 °C` trava a janela no patamar antigo e mantém `PICO` indefinidamente (BLÁZQUEZ-GARCÍA et al., 2021), comportamento observado exatamente nas amostras 52 e 53 da sessão preliminar do POCO X8 Pro.
  - **Limitação comum a estimadores robustos:** Trocar média/desvio por mediana/MAD (filtro de Hampel) melhora a resistência a outliers ruidosos (LEYS et al., 2013; PIRES; VASCONCELOS, 2026), mas não resolve isoladamente janelas constantes, porque o MAD também sofre implosão para zero quando mais de 50% da janela tem o mesmo valor (PEARSON et al., 2016). A correção efetiva exige banda mínima absoluta de variação (deadband) e/ou piso de escala compatível com a quantização efetiva, combinados com persistência temporal e mecanismo contra travamento de patamar (GYASI; WANG, 2022; ADNAN et al., 2013).

### 5.2 Hipótese H6

**Enunciado:** Os limiares atuais (`38 °C` e `40 °C`, além do limiar absoluto de `45 °C` do detector de anomalias) têm base na literatura ou precisam mudar.

- **Veredito:** **Parcialmente apoiada** (os valores têm raízes distintas: `45 °C` é respaldado como limite de estresse da bateria e teto ergonômico, enquanto `38 °C` e `40 °C` são heurísticas provisórias sem respaldo como constantes universais do Android e precisam ter seu papel revisado e calibrado em campo)
- **Fontes (autor-data):** `(ALAWI et al., 2025; MA et al., 2018; ISO, 2006; IEC, 2023; SAHIN; COSKUN, 2016; HE; LEE; SHIN, 2020; PU; WU, 2023; KIM et al., 2021; ANDROID OPEN SOURCE PROJECT, [s.d.]; ANDROID DEVELOPERS, [s.d.]a, [s.d.]b)`
- **Evidências levantadas:**
  - **Base sólida para `45 °C` e faixa de `0 °C` a `60 °C` no `BaselineDetector`:** Revisões revisadas por pares sobre baterias de íon-lítio convergem na faixa ótima de `15 °C` a `35 °C` (ALAWI et al., 2025; MA et al., 2018): Alawi et al. (2025) apontam que temperaturas acima de `40 °C` danificam o separador, podendo evoluir para curto-circuito e fuga térmica (além de citarem perda de capacidade acima de `~50 °C` e alterações em ciclagem a `60 °C`/`80 °C`), enquanto Ma et al. (2018) delimitam a faixa operacional aceitável entre `-20 °C` e `60 °C`, com perda de capacidade que cresce com a temperatura e decomposição da camada SEI a partir de `60 °C`, etapa inicial da fuga térmica. No plano ergonômico e regulatório, ISO 13732-1 (ISO, 2006) e IEC 62368-1 (IEC, 2023, Tabela 38) situam o limite seguro `TS1` em contato contínuo com a mão entre `43 °C` e `48 °C` conforme o material da carcaça. Portanto, `45 °C` pode ser defendido como escolha conservadora acima da faixa ótima e abaixo do teto de `60 °C`, mas nenhuma das revisões sobre baterias o define como limiar, e ele não é o ponto inicial de thermal throttling do processador.
  - **Fragilidade de `38 °C` e `40 °C` como limiares fixos de throttling na bateria:** A documentação oficial do AOSP e do Android Developers explicita que não existem temperaturas absolutas universais no Android: cada fabricante calibra os níveis do Thermal HAL (`LIGHT`, `MODERATE`, `SEVERE`) principalmente a partir de sensores de superfície (`SKIN`) e de projeto térmico próprio (ANDROID OPEN SOURCE PROJECT, [s.d.]; ANDROID DEVELOPERS, [s.d.]a, [s.d.]b). Embora Sahin e Coskun (2016) relatem conforto de superfície entre `34 °C` e `43 °C` e degraus de redução de CPU no Nexus 5 a `40 °C`, `42 °C` e `44 °C`, esses valores referem-se à temperatura de carcaça (`skin`), não à bateria.
  - **Dependência de ambiente, carregamento e evidência própria do projeto:** He, Lee e Shin (2020) e Pu e Wu (2023) mostram que a temperatura ambiente desloca diretamente o patamar da bateria e reduz o orçamento de potência antes do throttling. As próprias evidências do Hornet confirmam esse descolamento nos dois sentidos: na captura real `docs/evidencias/app/multisinal-carga-confirmado-real.png` (registrada em R3), o Android reportou nível térmico `MODERATE (2)` com a bateria a apenas **`35,3 °C`** (abaixo de `38 °C` e `40 °C`); inversamente, no repouso com cabo USB do POCO X8 Pro em M3 (`docs/evidencias/telemetria-aparelho.md`), a bateria marcou **`37,3 °C`** sem qualquer throttling. Logo, `38 °C` e `40 °C` servem apenas como barreiras provisórias contra falsos positivos em repouso e não devem ser tratados como limiares fixos definitivos de throttling.

### 5.3 Hipótese H1 (recorte da temperatura da bateria sozinha)

**Enunciado:** A temperatura da bateria sozinha não basta para detectar thermal throttling.

- **Veredito:** **Apoiada** (em total convergência com R3, agora sustentada por evidências termodinâmicas e arquiteturais)
- **Fontes (autor-data):** `(HE; LEE; SHIN, 2020; PARK; LEE; CHA, 2018; SAHIN; COSKUN, 2016; PU; WU, 2023; KIM et al., 2021; ZHOU et al., 2022; ANDROID OPEN SOURCE PROJECT, [s.d.]; ANDROID DEVELOPERS, [s.d.]b)`
- **Evidências levantadas:**
  - **Inércia e atraso térmico (thermal lag):** A bateria tem elevada capacidade térmica em relação ao silício do SoC. Sob carga intensa, a CPU passa de `65 °C` (KIM et al., 2021) e chega a `80 °C` em menos de `32 s` (ZHOU et al., 2022), acionando mitigação térmica antes de a bateria refletir a elevação (HE; LEE; SHIN, 2020). Essa defasagem explica por que o aparelho entrou em status `MODERATE (2)` com a bateria ainda a `35,3 °C` (`multisinal-carga-confirmado-real.png`).
  - **Fontes de calor não ligadas à CPU (falsos positivos):** Carregamento elétrico, temperatura ambiente elevada, brilho de tela, câmera, rádio 5G, capa protetora e bolso aquecem a bateria e a carcaça sem que haja estrangulamento da CPU por carga de aplicativo (PARK; LEE; CHA, 2018; HE; LEE; SHIN, 2020; KIM et al., 2021; PU; WU, 2023). No POCO X8 Pro (M3), a bateria permaneceu a `37,3 °C` em repouso apenas por estar recém-aquecida e conectada ao cabo USB.
  - **Arquitetura multissensor do Android:** O próprio Thermal HAL do Android monitora `SKIN`, `CPU`, `GPU`, `BATTERY` e `USB_PORT` como domínios independentes (ANDROID OPEN SOURCE PROJECT, [s.d.]), e Zhou et al. (2022) reforçam experimentalmente que o ponto de throttling de um smartphone depende de múltiplos fatores, e não apenas da temperatura. Confiar apenas na bateria produz simultaneamente falsos negativos (throttling precoce com bateria morna) e falsos positivos (bateria quente por ambiente ou carga sem throttling).

### 5.4 Síntese transversal: regras e estatística versus aprendizado de máquina

A revisão bibliográfica permite responder de forma objetiva à escolha arquitetural do Hornet (Trilha A de IA iniciando com linha de base determinística):

- **O que se ganha com aprendizado de máquina:** modelos de regressão, árvores ou aprendizado por reforço conseguem capturar acoplamentos não lineares entre CPU, GPU, rádio, carregamento e ambiente, permitindo antecipação proativa do throttling (PARK; LEE; CHA, 2018; KIM et al., 2021; ZHOU et al., 2022).
- **O que se perde ao introduzir ML prematuramente em um aplicativo observador sem root:**
  1. **Sobrecarga energética, latência e efeito observador:** em hardware real, Kim et al. (2021) mediram custo de `45` a `150 mW` e latência de `30` a `183 ms` para DRL embarcado; Zhou et al. (2022) provaram que inferência contínua de redes neurais gera calor suficiente para provocar throttling no próprio aparelho; Pires e Vasconcelos (2026) mediram `1007,11 ms` e `821,4 kB` no Isolation Forest contra `3,20 ms` e `83,3 kB` no Z-Score (e `3,48 ms` no Hampel) sem vantagem relevante em F1; e Schmidl, Wenig e Papenbrock (2022) confirmaram penalidade acentuada de tempo de execução em deep learning sem superioridade consistente em séries univariadas.
  2. **Cold-start e ausência de base rotulada:** o Hornet ainda não dispõe de um conjunto multiaparelho com sessões reais de throttling rotuladas (em D1 e M3 o status térmico real nunca saiu de `0`). Introduzir ML sem dados de campo rotulados e sem infraestrutura validada contraria diretamente as Regras 1 e 4 de Zinkevich ([2021]) e as advertências de Alawi et al. (2025).
  3. **Generalização limitada entre smartphones:** layouts térmicos, câmaras de vapor, materiais de carcaça, envelhecimento da bateria e temperatura ambiente variam fortemente entre aparelhos, degradando modelos treinados em um único dispositivo (KIM et al., 2021; PARK; LEE; CHA, 2018; PU; WU, 2023; ALAWI et al., 2025).
  4. **Interpretabilidade e rastreabilidade:** o contrato do Hornet exige retornar um `motivo` legível para cada classificação (`ResultadoThrottling.motivo`) e garantir verificação determinística contra vetores exatos (`V-01` a `V-14` e `T-01` a `T-23`). Regras explícitas e estatística determinística atendem integralmente a esse requisito (PIRES; VASCONCELOS, 2026).

Conclusão arquitetural: manter a linha de base determinística (detector estatístico + classificador multissinal por regras) na POC é a decisão mais rigorosa. Um futuro modelo de ML leve (por exemplo, regressão logística, árvore rasa ou modelo físico-estatístico calibrado) só deve ser adotado após coleta real rotulada em múltiplos aparelhos e somente se superar mensuravelmente a linha de base com custo energético desprezível.

## 6. Comparação com a nossa solução

### 6.1 Detector de linha de base (`BaselineDetector`, `JanelaMovel`, `ConfiguracaoDetector` e `ADR-002`)

No código atual do módulo `core`:

- `ConfiguracaoDetector.kt` define os parâmetros padrão `janela = 10`, `k = 3.0`, `pisoDesvioCelsius = 0.1`, `limiarCelsius = 45.0`, `faixaMinimaCelsius = 0.0`, `faixaMaximaCelsius = 60.0` e o parâmetro recente `variacaoMinimaPicoCelsius = 0.0` (introduzido no R7 mantendo `0.0` como padrão do `core` para preservar os vetores `V-01` a `V-14` da v1, enquanto o aplicativo configura provisoriamente `2,0 °C` conforme `docs/classificador-throttling.md`).
- `JanelaMovel.kt` calcula média aritmética e desvio padrão populacional (divisão por `N`) sobre `ArrayDeque<Double>` de capacidade fixa `N = 10`.
- `BaselineDetector.kt` avalia na ordem: `INVALIDA`, `LIMIAR_EXCEDIDO`, `SEM_BASE`, depois calcula `desvio = maxOf(janela.desvioPopulacional(), configuracao.pisoDesvioCelsius)`, `zScore = (temperatura.celsius - media) / desvio` e marca `PICO` somente quando `zScore - k > tolerancia` (subida estrita) e `temperatura.celsius - media >= variacaoMinimaPicoCelsius`. Na linha 40, executa `if (status == StatusLeitura.NORMAL) janela.adicionar(temperatura.celsius)`.

**Confronto com a literatura:**

1. **Ordem de prioridade e custo computacional:** colocar o limiar absoluto de `45,0 °C` antes da janela móvel e restringir a detecção a subidas é coerente com o foco em aquecimento e opera em custo desprezível (`O(N)` com `N = 10`, memória inferior a 100 bytes a cada 5 s), alinhado a Schmidl, Wenig e Papenbrock (2022) e Pires e Vasconcelos (2026).
2. **Qualidade das fontes do `ADR-002`:** o `ADR-002` fundamentou `0 a 60 °C` e `45 °C` em páginas técnicas secundárias (Battery University e Wevolver). A presente revisão confirma o teto de `60 °C` e a faixa ótima de `15 °C` a `35 °C` com literatura revisada por pares (MA et al., 2018; ALAWI et al., 2025). O valor de `45 °C` não aparece como limiar nessas revisões; fica como escolha conservadora dos autores, situada também na faixa de contato contínuo das normas (ISO, 2006; IEC, 2023, conferidas apenas por catálogo e fontes secundárias), e não como limiar de throttling.
3. **Instabilidade amostral da janela `N = 10`:** tanto Leys et al. (2013) quanto Wang e Xie (2024) explicam por que a taxa de falsos positivos medida na série sintética do Hornet (`2,70%`, 5 em 185 leituras em `docs/evidencias/metrica-sintetica.md`) ficou cerca de 20 vezes acima do valor teórico de `0,135%` da normal para `z > 3`: com apenas 10 observações e desvio populacional (sem correção de Bessel), a subestimação episódica do desvio padrão infla o z-score.
4. **Risco de travamento permanente na linha 40 de `BaselineDetector.kt`:** o `ADR-002` (linha 41) já reconhecia que uma mudança permanente de patamar abaixo de `45 °C` continuaria marcada como `PICO` porque leituras `PICO` não entram na janela. Isso foi confirmado na prática em M3 e corresponde exatamente à falta de adaptação incremental diante de mudança de regime apontada por Blázquez-García et al. (2021).

### 6.2 O episódio real P2 e P3 no POCO X8 Pro (`telemetria-aparelho.md`)

A inspeção conjunta de `docs/evidencias/telemetria-aparelho.md` e do registro bruto `docs/evidencias/aparelho/sessao-preliminar-poco-x8-pro.txt` expõe com precisão o mecanismo da falha observada em campo:

- **Problema P2 (congelamento e entrega em saltos):** na sessão principal no Xiaomi POCO X8 Pro (Android 16), a temperatura exibida via `ACTION_BATTERY_CHANGED` ficou travada em `37,3 °C` durante todas as 30 amostras de repouso (`150 s`), enquanto `dumpsys battery` caía gradualmente de `37,3 °C` para `36,5 °C`. Posteriormente, permaneceu em `36,3 °C` enquanto o sistema já marcava `36,7 °C`.
- **Problema P3 (falso positivo de `PICO` e persistência do erro):** na sessão preliminar (`sessao-preliminar-poco-x8-pro.txt`), as amostras `1` a `51` permaneceram rigorosamente idênticas em `32,3 °C` (mesmo durante a carga de 60 s e a recuperação). Quando o broadcast finalmente atualizou na amostra `52` para `33,7 °C` (`+1,4 °C`), a janela continha 10 leituras iguais de `32,3 °C` (`sigma = 0,0 °C`), ativando o piso `0,1 °C` e gerando `z = (33,7 - 32,3) / 0,1 = 14,0`. O detector classificou `PICO` e o classificador exibiu `Aquecendo` com o motivo `"Pico de temperatura da bateria a 33,7 °C."`.
- **Achado crítico na amostra 53:** no registro bruto da sessão preliminar, a amostra `53` também marcou `33,7 °C` e **voltou a classificar `Aquecendo` por `PICO`** (`linha 53: 53 pos-pico Aquecendo 33,7 °C ... Pico de temperatura da bateria a 33,7 °C.`). Como a amostra `52` foi classificada como `PICO` e não entrou na janela, a janela permaneceu presa em `32,3 °C`, repetindo `z = 14,0` na amostra seguinte.

**Implicação direta frente à literatura:** esse detalhe empírico demonstra que aplicar apenas uma regra de persistência temporal de `2` leituras seguidas, sugerida preliminarmente em R3 e embasada em Adnan et al. (2013), **não teria bloqueado o falso positivo de P3**, pois o erro se repetiu por duas amostras consecutivas. O bloqueio efetivo exige primeiro uma banda mínima de amplitude (deadband) (GYASI; WANG, 2022; ETGAR; FREUND, 2023), exatamente como o parâmetro `variacaoMinimaPicoCelsius = 2,0 °C` introduzido provisoriamente no R7, que absorve o salto de `+1,4 °C` e permite que `33,7 °C` entre na janela como `NORMAL`. Entretanto, se o salto fosse de `+2,2 °C` (por exemplo, de `32,3 °C` para `34,5 °C` ao sair de um congelamento prolongado ou iniciar um jogo), o travamento na linha 40 voltaria a ocorrer mesmo com `variacaoMinimaPicoCelsius = 2,0 °C` e mesmo com persistência `2`-de-`2`, reforçando a necessidade de tratar mudanças sustentadas de patamar (step change).

### 6.3 Classificador multissinal (`ClassificadorThrottling` e `ConfiguracaoThrottling`)

No código atual (`ClassificadorThrottling.kt` e `ConfiguracaoThrottling.kt`):

- A ordem de decisão prioriza: (1) `INVALIDA` -> `INDETERMINADO`; (2) `statusTermico >= 2` -> `THROTTLING_CONFIRMADO`; (3) teto imposto (`razaoTeto < 0,90`) e bateria `>= 40,0 °C` -> `THROTTLING_CONFIRMADO`; (4) teto imposto (`< 0,90`) e bateria `>= 38,0 °C` -> `THROTTLING_PROVAVEL`; (5) `razaoFrequencia < 0,70`, `usoCpu >= 70,0%` e bateria `>= 38,0 °C` -> `THROTTLING_PROVAVEL`; (6) `PICO`, `LIMIAR_EXCEDIDO` ou bateria `>= 38,0 °C` -> `AQUECENDO`; (7) demais casos -> `NORMAL`.

**Confronto com a literatura:**

1. **Regra 2 (`statusTermicoMinimo = 2`):** totalmente respaldada por Android Open Source Project ([s.d.]) e Android Developers ([s.d.]a, [s.d.]b) e validada pela captura real do projeto (`multisinal-carga-confirmado-real.png`), onde o status `2` confirmou throttling com bateria a `35,3 °C`, superando a inércia térmica da bateria documentada por He, Lee e Shin (2020).
2. **Regras 3 e 4 (`38,0 °C` e `40,0 °C` com teto imposto `< 0,90`):** embora `38 °C` e `40 °C` fiquem acima da faixa ótima da bateria de `15` a `35 °C` (ALAWI et al., 2025; MA et al., 2018) e próximos aos degraus de throttling de superfície de `40` a `44 °C` (SAHIN; COSKUN, 2016), usar `40,0 °C` de bateria para retornar `THROTTLING_CONFIRMADO` (regra 3) carrega dois riscos: em ambiente frio ou aquecimento rápido, o throttling real pode ocorrer abaixo de `38 °C` na bateria (falso negativo na regra 3/4); em ambiente quente ou sob carregamento rápido, a bateria pode atingir `38` a `40 °C` junto a um teto de economia de energia ou modo de jogo sem throttling térmico estrito (PARK; LEE; CHA, 2018; KIM et al., 2021). Além disso, em aparelhos onde `scaling_max_freq` retorna `Permission denied` (P1 no POCO X8 Pro), as regras 3 e 4 ficam inoperantes.
3. **Regra 6 (`PICO`, `LIMIAR_EXCEDIDO` ou `>= 38,0 °C` -> `AQUECENDO`):** é apropriada para sinalizar aquecimento da bateria, mas hoje não informa se o aparelho está conectado ao carregador, fator determinante nos `37,3 °C` em repouso em M3 (PARK; LEE; CHA, 2018; HE; LEE; SHIN, 2020), e depende integralmente de o `BaselineDetector` não emitir falsos positivos de `PICO` em saltos como P3.

### 6.4 Comparativo de métodos estatísticos e custo computacional no Android sem root

| Método | Complexidade por leitura (tempo / memória) | Picos abruptos | Aquecimento gradual (rampa) | Comportamento em janela constante (P2/P3) | Adequação ao Hornet sem root | Fontes principais |
|---|---|---|---|---|---|---|
| Z-score em janela móvel (`N = 10`, atual) | `O(N)` / `O(N)` (~80 bytes) | Forte (com ruído contínuo) | Fraco (janela acompanha a subida) | Colapsa sem piso adequado e banda mínima (`z = 14` em P3); trava em degrau se pico não entra | Adequado como linha de base inicial **se** protegido por deadband (`>= 2,0 °C`), piso de desvio ajustado e destravamento de patamar | Chandola, Banerjee e Kumar (2009); Etgar e Freund (2023); Pires e Vasconcelos (2026) |
| EWMA | `O(1)` / `O(1)` | Moderado (depende de `lambda`) | Bom para desvios moderados | Também exige piso de escala/deadband para evitar colapso de variância | Muito leve; bom candidato pós-POC para suavização de temperatura e cálculo de derivada (`°C/min`) | Roberts (1959); Zhou et al. (2022) |
| CUSUM unilateral / adaptativo | `O(1)` / `O(1)` (ou `O(w)` no WL-CUSUM) | Moderado | Excelente (ótimo assintoticamente em EDD) | Exige folga `k` compatível com quantização e reinício/adaptação ao patamar base | Melhor candidato estatístico leve para detectar início de aquecimento gradual pós-POC | Page (1954); Wang e Xie (2024) |
| Mediana + MAD / Filtro de Hampel | `O(N log N)` / `O(N)` (irrisório para `N <= 21`) | Muito bom e resistente a outliers na janela | Fraco em janela curta | **Sofre implosão (`MAD = 0`)** se `> 50%` da janela for constante; exige piso + deadband | Boa evolução robusta para substituir média/desvio, desde que mantidos piso de escala e deadband | Leys et al. (2013); Pearson et al. (2016); Pires e Vasconcelos (2026) |
| Change-point online (WL-GLR / kernel) | `O(w)` a `O(t)` / `O(w)` a `O(t)` | Moderado | Bom para mudança de regime | Sensível à penalidade e a dados quantizados | WL-CUSUM é viável; métodos por kernel `O(t)` são desnecessários para 1 variável a cada 5 s | Wang e Xie (2024) |
| Change-point offline (`Pelt`, `BinSeg`, `ruptures`) | `O(T)` a `O(KT^2)` (lote) | Não aplicável em tempo real | Excelente em análise retrospectiva | Avalia a série inteira a posteriori | Inadequado para o app em tempo real; recomendado para segmentar e rotular logs CSV pós-sessão | Truong, Oudre e Vayatis (2020) |
| Aprendizado de máquina / DL embarcado | Alto (`30` a `1000+ ms`, `45` a `150 mW`, centenas de kB a MB) | Variável (depende de treino) | Bom se houver base rotulada representativa | Pode gerar falsos positivos em ruído e sofre cold-start | Não recomendado na POC (sem base rotulada e risco de efeito observador); avaliar só após coleta de campo | Schmidl, Wenig e Papenbrock (2022); Kim et al. (2021); Zhou et al. (2022); Zinkevich ([2021]) |

### 6.5 Quadro comparativo consolidado

| Aspecto da solução atual | Comportamento observado (Hornet) | O que a literatura indica | Lacuna ou risco identificado |
|---|---|---|---|
| Z-score com `N = 10`, `k = 3` e `piso = 0,1 °C` (`BaselineDetector`) | 100% recall e 2,70% FP na série sintética; `z = 14` e falso `PICO` em salto de `32,3` para `33,7 °C` no POCO X8 Pro (P3) | Limites de 3 desvios distorcem ARL sob quantização (ETGAR; FREUND, 2023); `N = 10` gera estimativas ruidosas (LEYS et al., 2013; WANG; XIE, 2024) | Piso de `0,1 °C` coincide com 1 décimo de grau e amplifica saltos discretos; janela curta eleva FP |
| Banda mínima `variacaoMinimaPicoCelsius = 2,0 °C` (provisória no app pós-R7) | Bloqueia o salto de `+1,4 °C` de P3 e mantém `Simular pico` (`+6,0 °C`) | Deadband filtra desvios de baixa amplitude e deve operar em série com persistência temporal (GYASI; WANG, 2022) | Ainda não validada em aparelho físico; valor `2,0 °C` sem destravamento de janela ainda trava em degraus `>= 2,0 °C` |
| Exclusão de `PICO` da janela (`BaselineDetector.kt`, linha 40) | Nas amostras 52 e 53 da sessão preliminar, `33,7 °C` gerou `PICO` duas vezes seguidas porque a janela permaneceu em `32,3 °C` | Fluxos não estacionários exigem adaptação incremental diante de mudança de regime (BLÁZQUEZ-GARCÍA et al., 2021) | Degrau permanente `>= 2,0 °C` abaixo de `45 °C` mantém `PICO` indefinidamente e anula persistência `2`-de-`2` isolada |
| Limiar absoluto de `45,0 °C` e faixa `0` a `60 °C` | Não atingido em sessões reais (máximo `37,3 °C`); validado em testes unitários e vetores `V-07` a `V-10` | Faixa ótima Li-ion é `15` a `35 °C` e dano ao separador acima de `40 °C` (ALAWI et al., 2025); limite superior aceitável e decomposição da SEI em `60 °C` (MA et al., 2018); `TS1` contínuo é `43` a `48 °C` (IEC, 2023) | Risco de comunicação imprecisa se apresentado como limiar de throttling em vez de estresse da bateria e conforto |
| Limiares `38,0 °C` e `40,0 °C` nas regras 3, 4, 5 e 6 (`ClassificadorThrottling`) | Evitaram FP no repouso USB (`37,3 °C`), mas status `MODERATE (2)` já ocorreu com bateria a `35,3 °C` (`multisinal-carga-confirmado-real.png`) | Throttling é guiado por `SKIN`/SoC com atraso térmico na bateria (HE; LEE; SHIN, 2020; SAHIN; COSKUN, 2016) e varia por OEM e ambiente (ANDROID OPEN SOURCE PROJECT, [s.d.]; PU; WU, 2023) | Limiares fixos absolutos sofrem com variação ambiental e carregamento; `40 °C` na bateria não garante confirmação sem `ThermalStatus` |
| Arquitetura determinística sem ML na POC | Compila, roda na JVM sem dependências externas, explica o motivo em texto e cumpre os vetores `V-01..V-14` e `T-01..T-23` | Estatística leve e regras superam ou empatam com ML em séries univariadas com custo mínimo e sem cold-start (SCHMIDL; WENIG; PAPENBROCK, 2022; ZINKEVICH, [2021]; ZHOU et al., 2022) | Necessidade de coletar sessões reais rotuladas multiaparelho antes de qualquer fase futura de IA |

## 7. Recomendações concretas para a POC

As recomendações abaixo alimentam diretamente a síntese R6 (Issue #63) e separam o que **manter**, **mudar** e **testar** até sexta-feira (04/12), distinguindo ajustes imediatos da POC de evoluções para ciclos posteriores.

### O que manter até sexta

1. **Arquitetura determinística (estatística + regras multissinal) sem modelo de ML na POC:** manter o `BaselineDetector` e o `ClassificadorThrottling` determinísticos no módulo `core`, sem introduzir inferência de aprendizado de máquina nesta entrega. Justificativa: ausência de base real rotulada (cold-start), sobrecarga energética/térmica com risco de efeito observador e necessidade de explicação legível do motivo (`ResultadoThrottling.motivo`) (SCHMIDL; WENIG; PAPENBROCK, 2022; ZHOU et al., 2022; KIM et al., 2021; ZINKEVICH, [2021]; PIRES; VASCONCELOS, 2026).
2. **Limiar absoluto de `45,0 °C` e faixa válida de `0,0 °C` a `60,0 °C` no `BaselineDetector`:** manter `limiarCelsius = 45.0`, `faixaMinimaCelsius = 0.0` e `faixaMaximaCelsius = 60.0` em `ConfiguracaoDetector.kt`. Justificativa: alinhamento direto com dano ao separador acima de `40 °C` (ALAWI et al., 2025), limite superior aceitável e início da decomposição da SEI em `60 °C` (MA et al., 2018), além da faixa ergonômica e de segurança de contato contínuo (`43` a `48 °C`) (ISO, 2006; IEC, 2023).
3. **Prioridade absoluta da regra 2 (`statusTermicoMinimo = 2`, `MODERATE`):** manter a confirmação pelo status térmico oficial do Android independente de a bateria ter alcançado `38 °C` ou `40 °C`. Justificativa: compensa o atraso térmico da bateria (H1) e já confirmou throttling real a `35,3 °C` (ANDROID OPEN SOURCE PROJECT, [s.d.]; ANDROID DEVELOPERS, [s.d.]a; HE; LEE; SHIN, 2020).
4. **Banda mínima de variação `variacaoMinimaPicoCelsius = 2,0 °C` no perfil do aplicativo (e `0,0 °C` como padrão do `core`):** manter a correção do R7 que exige variação mínima de `+2,0 °C` acima da média da janela para disparar `PICO` no app, preservando `0,0 °C` como padrão do `core` para não quebrar os vetores `V-01` a `V-14`. Justificativa: funciona como banda morta (deadband) de amplitude, elimina o falso positivo de `+1,4 °C` observado em P3 (`32,3` para `33,7 °C`) e mantém o botão `Simular pico` (`+6,0 °C`) funcional (GYASI; WANG, 2022; ETGAR; FREUND, 2023).

### O que mudar até sexta

5. **Reposicionar a comunicação dos limiares `45 °C`, `38 °C` e `40 °C` na documentação e na apresentação (H6):** explicitar na documentação da POC e nos textos de apoio que `45 °C` é um alerta de estresse térmico e degradação acelerada da bateria (e limite ergonômico), enquanto `38 °C` e `40 °C` são heurísticas conservadoras provisórias calibradas sem throttling real observado, sujeitas a variação por fabricante e temperatura ambiente (ALAWI et al., 2025; MA et al., 2018; IEC, 2023; SAHIN; COSKUN, 2016; ANDROID OPEN SOURCE PROJECT, [s.d.]).
6. **Ajustar o perfil de configuração do detector no aplicativo elevando `pisoDesvioCelsius` de `0,1 °C` para `0,5 °C` (mantendo `0,1 °C` como padrão do `core`):** na instanciação do `BaselineDetector` feita pelo app, usar `pisoDesvioCelsius = 0.5` em conjunto com `variacaoMinimaPicoCelsius = 2.0`. Justificativa: um piso de `0,1 °C` coincide com o menor degrau nominal de quantização do sensor e gera escores `z` artificialmente explosivos (como `z = 14`) em janelas planas; elevar o piso para `0,5 °C` (implicando `z > 3` apenas acima de `+1,5 °C` mesmo em janela constante, reforçado pela banda mínima de `2,0 °C`) torna o escore estatístico fisicamente coerente sem quebrar nenhum teste unitário do contrato v1 (ETGAR; FREUND, 2023; PEARSON et al., 2016).
7. **Explicitar o estado de carregamento da bateria (`BatteryManager.EXTRA_STATUS`) na telemetria e na interface:** exibir se o aparelho está carregando durante a sessão (além da temperatura em °C). Justificativa: o carregamento elétrico aquece a bateria e a carcaça sem implicar throttling de CPU e explicou diretamente o repouso a `37,3 °C` no cabo USB em M3 (PARK; LEE; CHA, 2018; HE; LEE; SHIN, 2020; KIM et al., 2021).

### O que testar até sexta

8. **Testar regra de destravamento de patamar (step-change) e persistência `2`-de-`2` para alertas por `PICO`:** validar em simulação e em aparelho uma regra combinada no fluxo do detector/app: (a) exigir `2` leituras consecutivas (`2`-de-`2`, 10 s) em condição de pico estatístico (com `variacaoMinimaPicoCelsius = 2,0 °C` e `pisoDesvioCelsius = 0,5 °C`) antes de mudar o estado de tela para `Aquecendo` por pico, preservando disparo imediato para `LIMIAR_EXCEDIDO` e para o botão `Simular pico`; (b) se `3` leituras consecutivas (`15 s`) ficarem marcadas como `PICO` dentro de uma faixa estável (`+-0,5 °C` entre si) abaixo de `45 °C`, reconhecer mudança permanente de patamar e atualizar ou reiniciar a janela de referência. Justificativa: resolve simultaneamente picos transitórios isolados e o travamento da linha 40 de `BaselineDetector.kt` observado nas amostras 52 e 53 da sessão preliminar (GYASI; WANG, 2022; ADNAN et al., 2013; BLÁZQUEZ-GARCÍA et al., 2021).
9. **Executar sessão de campo prolongada (`>= 10` a `15 min`) com carga combinada de CPU e GPU sem carregador:** coletar sessões reais que provoquem `ThermalStatus >= 1` ou `2` em pelo menos dois aparelhos distintos (por exemplo, POCO X8 Pro e Moto G60), registrando temperatura da bateria, status de carregamento, `getCurrentThermalStatus()`, `getThermalHeadroom()` (quando não `NaN`) e frequências do cluster `big`/`prime`. Justificativa: obter dados empíricos reais para calibrar `38 °C` e `40 °C`, verificar se a regra 3 (teto + `40 °C` -> `THROTTLING_CONFIRMADO`) deve ser rebaixada ou condicionada a variação relativa e iniciar a base rotulada necessária para futuras comparações com ML (SAHIN; COSKUN, 2016; KIM et al., 2021; ZINKEVICH, [2021]).
10. **Avaliar em testes offline (sobre os CSVs de campo) métricas relativas de aquecimento e detectores alternativos para o ciclo pós-POC:** testar (a) elevação relativa sobre a base inicial da sessão (`+3 °C` a `+5 °C`) e taxa de aquecimento suavizada por EMA (`°C/min`), inspirada em Zhou et al. (2022) e He, Lee e Shin (2020), para reduzir dependência da temperatura ambiente; (b) CUSUM unilateral (`O(1)`) para detectar rampas lentas abaixo de `45 °C` (PAGE, 1954; WANG; XIE, 2024); (c) filtro de Hampel (mediana + MAD com piso `>= 0,5 °C` e deadband) como substituto robusto de média/desvio (LEYS et al., 2013; PEARSON et al., 2016; PIRES; VASCONCELOS, 2026); e (d) `ruptures` offline (`Pelt`) para segmentar e rotular sessões gravadas (TRUONG; OUDRE; VAYATIS, 2020).

### Matriz de priorização para R6

| Item | Ação | Alvo | Impacto esperado | Esforço estimado | Fontes de suporte |
|---|---|---|---|---|---|
| 1 | Manter | Arquitetura determinística (regras + estatística) sem ML na POC | Evita cold-start, sobrecarga energética/térmica e perda de explicabilidade | Nulo | F02, F05, F22, F23, F24 |
| 2 | Manter | Limiar `45,0 °C` e faixa `0` a `60 °C` no `BaselineDetector` + regra 2 (`ThermalStatus >= 2`) | Preserva proteção da bateria e confirmação independente de inércia térmica | Nulo | F14, F15, F16, F17, F25, F26 |
| 3 | Manter / Mudar | Banda mínima `2,0 °C` + elevar `pisoDesvioCelsius` para `0,5 °C` no perfil do app | Elimina falsos positivos tipo P3 e evita z-scores explosivos em janelas planas sem alterar o padrão do core | Baixo | F03, F06, F07 |
| 4 | Mudar | Reposicionar comunicação dos limiares `38/40/45 °C` e exibir estado de carregamento na UI | Alinha expectativas técnicas e evita confundir calor de carregamento com throttling | Baixo | F14, F15, F17, F18, F19, F20 |
| 5 | Testar | Destravamento de patamar (3 leituras estáveis) + persistência `2`-de-`2` para pico na tela | Impede travamento infinito da janela em degraus reais e filtra picos isolados | Baixo a médio | F01, F06, F13 |
| 6 | Testar | Coleta prolongada CPU + GPU sem USB em 2+ aparelhos para calibrar `38/40 °C` e delta relativo | Substitui heurísticas provisórias por calibração empírica e cria base rotulada para fase futura de IA | Médio | F18, F20, F21, F23, F24 |
| 7 | Testar (pós-POC) | CUSUM unilateral, taxa de variação EMA (`°C/min`), Hampel com piso e rotulagem offline com `ruptures` | Cobre aquecimento gradual abaixo de `45 °C` e reduz sensibilidade à temperatura ambiente | Médio | F04, F05, F07, F10, F11, F12, F22 |

## 8. Limitações

### Limitações das evidências internas

- As medições reais de campo do projeto cobrem apenas dois modelos físicos (Motorola Moto G60 em D1 e Xiaomi POCO X8 Pro em M3) e, nas duas coletas sistemáticas controladas, nenhum throttling térmico real foi provocado (o status térmico permaneceu em `0` e a bateria não passou de `37,3 °C`).
- A evidência própria de throttling confirmado com bateria morna (`35,3 °C` e status `MODERATE` em `multisinal-carga-confirmado-real.png`, no Galaxy S25 Ultra) corresponde a um registro pontual em um aparelho, depois repetido no mesmo aparelho com a versão final do app (`34,5 °C`, `apk-final-carga-confirmado-real.png`; ver `docs/validacao/avaliacao-poc.md`, seção 5.6), insuficiente para calibrar estatisticamente novos limiares absolutos ou relativos.
- A sessão preliminar do POCO X8 Pro que documenta o episódio P3 (`sessao-preliminar-poco-x8-pro.txt`) gravou apenas os textos de tela sem o CSV paralelo de `dumpsys battery`, impedindo conhecer a temperatura interna exata do kernel no instante do salto de `32,3 °C` para `33,7 °C`.

### Limitações da revisão bibliográfica

- **Acesso restrito em parte das fontes:** sete fontes científicas e técnicas (F06, F10, F11, F13, F16, F17 e F19) são publicações pagas ou restritas e duas fontes abertas (F02 e F07) tiveram download automatizado bloqueado pelos respectivos portais; nessas fontes, a síntese apoiou-se em resumos, metadados verificados, catálogos oficiais e resultados secundários cruzados, sem leitura integral. Os 13 PDFs em `docs/pesquisa/fontes/R1/` (F01, F03, F04, F05, F08, F09, F12, F14, F15, F18, F20, F21 e F22) foram conferidos no texto completo.
- **Ausência de estudos que testem exatamente o cenário Android sem root em jogos:** a literatura acadêmica sobre throttling em smartphones (F18, F19, F21, F24) costuma operar com acesso privilegiado ao kernel (`sysfs`, DVFS ou `HardwarePropertiesManager`) e instrumentação externa, enquanto estudos recentes de detecção estatística em temperatura (F05) concentram-se em sensores ambientais IoT e estudos recentes de baterias de íon-lítio (F14) concentram-se em veículos elétricos.
- **Bases institucionais fechadas não consultadas via Portal CAPES:** as buscas priorizaram acesso aberto e metadados indexados disponíveis publicamente em 30/11/2026; uma revisão sistemática futura em Scopus e Web of Science pode ampliar a cobertura de estudos empíricos recentes (2023 a 2026) sobre telemetria térmica móvel sem privilégios.
- **Variação proprietária entre fabricantes:** tabelas internas de trip points, compensação de temperatura de carcaça (`SKIN`) e políticas de limitação de broadcasts (`ACTION_BATTERY_CHANGED`) variam por fabricante e versão do Android (como o comportamento de P2 no Android 16 da Xiaomi) e raramente são documentadas publicamente.

## 9. Referências (ABNT NBR 6023)

Fontes verificadas em 30/11/2026, organizadas em ordem alfabética conforme a ABNT NBR 6023, com indicação explícita de arquivamento em `docs/pesquisa/fontes/R1/` ou de consulta apenas por DOI/URL.

- ADNAN, Naseeb Ahmed; CHENG, Yue; IZADI, Iman; CHEN, Tongwen. Study of generalized delay-timers in alarm configuration. **Journal of Process Control**, Oxford, v. 23, n. 3, p. 382-395, mar. 2013. DOI: https://doi.org/10.1016/j.jprocont.2012.12.013. *(Acesso restrito; apenas referência com DOI, sem PDF no repositório).*
- ALAWI, Ali; SAEED, Ahmed; SHARQAWY, Mostafa H.; AL JANAIDEH, Mohammad. A comprehensive review of thermal management challenges and safety considerations in lithium-ion batteries for electric vehicles. **Batteries**, Basel, v. 11, n. 7, art. 275, jul. 2025. DOI: https://doi.org/10.3390/batteries11070275. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/Alawi2025-bateria.pdf`).*
- ANDROID DEVELOPERS. **PowerManager**. Android API Reference. [S. l.]: Google, [s.d.]a. Disponível em: https://developer.android.com/reference/android/os/PowerManager. Acesso em: 30 nov. 2026. *(Documentação oficial online; sem PDF no repositório).*
- ANDROID DEVELOPERS. **Thermal API**: Android Dynamic Performance Framework (ADPF). [S. l.]: Google, [s.d.]b. Disponível em: https://developer.android.com/games/optimize/adpf/thermal. Acesso em: 30 nov. 2026. *(Documentação oficial online; sem PDF no repositório).*
- ANDROID OPEN SOURCE PROJECT. **Thermal mitigation**. [S. l.]: Google, [s.d.]. Disponível em: https://source.android.com/docs/core/power/thermal-mitigation. Acesso em: 30 nov. 2026. *(Documentação oficial online; sem PDF no repositório).*
- BLÁZQUEZ-GARCÍA, Ane; CONDE, Angel; MORI, Usue; LOZANO, Jose Antonio. A review on outlier/anomaly detection in time series data. **ACM Computing Surveys**, New York, v. 54, n. 3, art. 56, p. 1-33, abr. 2021. DOI: https://doi.org/10.1145/3444690. Preprint arXiv:2002.04236v1, fev. 2020. Disponível em: https://arxiv.org/abs/2002.04236. Acesso em: 30 nov. 2026. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/BlazquezGarcia2021-outliers.pdf`).*
- CHANDOLA, Varun; BANERJEE, Arindam; KUMAR, Vipin. Anomaly detection: a survey. **ACM Computing Surveys**, New York, v. 41, n. 3, art. 15, p. 1-58, jul. 2009. DOI: https://doi.org/10.1145/1541880.1541882. *(PDF salvo em `docs/pesquisa/fontes/R1/Chandola2009-anomalias.pdf`).*
- ETGAR, Ran; FREUND, Sarit. Setting process control chart limits for rounded-off measurements. **Heliyon**, London, v. 9, n. 3, e13655, mar. 2023. DOI: https://doi.org/10.1016/j.heliyon.2023.e13655. Disponível em: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9982614/. Acesso em: 30 nov. 2026. *(PDF salvo em `docs/pesquisa/fontes/R1/Etgar2023-limites-arredondamento.pdf`).*
- GYASI, Poku; WANG, Jiandong. Design of serial alarm systems based on deadbands and delay timers for removing false alarms. **Process Safety and Environmental Protection**, Amsterdam, v. 162, p. 1033-1041, jun. 2022. DOI: https://doi.org/10.1016/j.psep.2022.05.006. *(Acesso restrito; apenas referência com DOI, sem PDF no repositório).*
- HE, Liang; LEE, Youngmoon; SHIN, Kang G. Mobile device batteries as thermometers. **Proceedings of the ACM on Interactive, Mobile, Wearable and Ubiquitous Technologies**, New York, v. 4, n. 1, art. 12, p. 1-21, mar. 2020. DOI: https://doi.org/10.1145/3381015. Disponível em: https://rtcl.eecs.umich.edu/rtclweb/pubs/2020/he2020imwutbat.html. Acesso em: 30 nov. 2026. *(PDF salvo em `docs/pesquisa/fontes/R1/He2020-bateria-termometro.pdf`).*
- IEC (International Electrotechnical Commission). **IEC 62368-1**: audio/video, information and communication technology equipment: part 1: safety requirements. 4. ed. Geneva: IEC, 2023. Disponível em: https://webstore.iec.ch/en/publication/65806. Acesso em: 30 nov. 2026. *(Norma técnica paga/restrita; apenas referência oficial, sem PDF no repositório).*
- ISO (International Organization for Standardization). **ISO 13732-1**: ergonomics of the thermal environment: methods for the assessment of human responses to contact with surfaces: part 1: hot surfaces. Geneva: ISO, 2006. Disponível em: https://www.iso.org/standard/35578.html. Acesso em: 30 nov. 2026. *(Norma técnica paga/restrita; apenas referência oficial, sem PDF no repositório).*
- KIM, Seyeon; BIN, Kyungmin; HA, Sangtae; LEE, Kyunghan; CHONG, Song. zTT: learning-based DVFS with zero thermal throttling for mobile devices. In: ANNUAL INTERNATIONAL CONFERENCE ON MOBILE SYSTEMS, APPLICATIONS, AND SERVICES (MobiSys '21), 19., 2021, Virtual. **Proceedings** [...]. New York: ACM, 2021. p. 41-53. DOI: https://doi.org/10.1145/3458864.3468161. *(PDF de acesso aberto já arquivado em `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf`; não duplicado em R1).*
- LEYS, Christophe; LEY, Christophe; KLEIN, Olivier; BERNARD, Philippe; LICATA, Laurent. Detecting outliers: do not use standard deviation around the mean, use absolute deviation around the median. **Journal of Experimental Social Psychology**, San Diego, v. 49, n. 4, p. 764-766, jul. 2013. DOI: https://doi.org/10.1016/j.jesp.2013.03.013. *(PDF salvo em `docs/pesquisa/fontes/R1/Leys2013-mad.pdf`).*
- MA, Shuai; JIANG, Modi; TAO, Peng; SONG, Chengyi; WU, Jianbo; WANG, Jun; DENG, Tao; SHANG, Wen. Temperature effect and thermal impact in lithium-ion batteries: a review. **Progress in Natural Science: Materials International**, Beijing, v. 28, n. 6, p. 653-666, dez. 2018. DOI: https://doi.org/10.1016/j.pnsc.2018.11.002. *(PDF salvo em `docs/pesquisa/fontes/R1/Ma2018-temperatura-bateria.pdf`).*
- PAGE, Ewan Stafford. Continuous inspection schemes. **Biometrika**, Oxford, v. 41, n. 1-2, p. 100-115, jun. 1954. DOI: https://doi.org/10.1093/biomet/41.1-2.100. *(Acesso restrito; apenas referência com DOI, sem PDF no repositório).*
- PARK, Jihoon; LEE, Seokjun; CHA, Hojung. Accurate prediction of smartphones' skin temperature by considering exothermic components. In: DESIGN, AUTOMATION AND TEST IN EUROPE CONFERENCE AND EXHIBITION (DATE), 2018, Dresden. **Proceedings** [...]. Piscataway: IEEE, 2018. p. 1500-1503. DOI: https://doi.org/10.23919/DATE.2018.8342251. *(Acesso restrito; apenas referência com DOI, sem PDF no repositório).*
- PEARSON, Ronald K.; NEUVO, Yrjö; ASTOLA, Jaakko; GABBOUJ, Moncef. Generalized Hampel filters. **EURASIP Journal on Advances in Signal Processing**, [S. l.], v. 2016, art. 87, p. 1-18, 2016. DOI: https://doi.org/10.1186/s13634-016-0383-6. *(Acesso aberto online; apenas referência com DOI, sem PDF salvo em R1).*
- PIRES, Luis Miguel; VASCONCELOS, José Braga de. An interpretable agent-assisted pipeline for statistical anomaly detection in IoT temperature time series. **Electronics**, Basel, v. 15, n. 9, art. 1840, abr. 2026. DOI: https://doi.org/10.3390/electronics15091840. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/Pires2026-temperatura.pdf`).*
- PU, Henglin; WU, Xingqi. Investigating skin temperature-based overheating in mmWave smartphones: power and thermal models for optimal non-throttling performance. **arXiv**, 2304.06512v1 [eess.SP], mar. 2023. DOI: https://doi.org/10.48550/arXiv.2304.06512. Disponível em: https://arxiv.org/abs/2304.06512. Acesso em: 30 nov. 2026. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/Pu2023-superficie.pdf`).*
- ROBERTS, S. W. Control chart tests based on geometric moving averages. **Technometrics**, Alexandria, v. 1, n. 3, p. 239-250, ago. 1959. DOI: https://doi.org/10.1080/00401706.1959.10489860. *(Acesso restrito; apenas referência com DOI, sem PDF no repositório).*
- SAHIN, Onur; COSKUN, Ayse Kivilcim. Providing sustainable performance in thermally constrained mobile devices. In: ACM/IEEE SYMPOSIUM ON EMBEDDED SYSTEMS FOR REAL-TIME MULTIMEDIA (ESTIMedia), 14., 2016, Pittsburgh. **Proceedings** [...]. New York: ACM, 2016. p. 72-77. DOI: https://doi.org/10.1145/2993452.2994309. *(PDF salvo em `docs/pesquisa/fontes/R1/Sahin2016-desempenho-sustentavel.pdf`).*
- SCHMIDL, Sebastian; WENIG, Phillip; PAPENBROCK, Thorsten. Anomaly detection in time series: a comprehensive evaluation. **Proceedings of the VLDB Endowment**, [S. l.], v. 15, n. 9, p. 1779-1797, maio 2022. DOI: https://doi.org/10.14778/3538598.3538602. *(Acesso aberto online; apenas referência com DOI, sem PDF salvo em R1).*
- TRUONG, Charles; OUDRE, Laurent; VAYATIS, Nicolas. Selective review of offline change point detection methods. **Signal Processing**, Amsterdam, v. 167, art. 107299, fev. 2020. DOI: https://doi.org/10.1016/j.sigpro.2019.107299. Preprint arXiv:1801.00718v3, mar. 2020. Disponível em: https://arxiv.org/abs/1801.00718. Acesso em: 30 nov. 2026. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/Truong2020-changepoint.pdf`).*
- WANG, Haoyun; XIE, Yao. Sequential change-point detection: computation versus statistical performance. **WIREs Computational Statistics**, Hoboken, v. 16, n. 1, e1628, jan./fev. 2024. DOI: https://doi.org/10.1002/wics.1628. Preprint arXiv:2210.05181v3, jun. 2023. Disponível em: https://arxiv.org/abs/2210.05181. Acesso em: 30 nov. 2026. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/Wang2024-changepoint.pdf`).*
- ZHOU, Yang; LIANG, Feng; CHIN, Ting-wu; MARCULESCU, Diana. Play it cool: dynamic shifting prevents thermal throttling. In: DYNAMIC NEURAL NETWORKS WORKSHOP AT THE 39TH INTERNATIONAL CONFERENCE ON MACHINE LEARNING (ICML), 2022, Baltimore. **arXiv**, 2206.10849v2 [cs.LG], jul. 2022. DOI: https://doi.org/10.48550/arXiv.2206.10849. Disponível em: https://arxiv.org/abs/2206.10849. Acesso em: 30 nov. 2026. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/Zhou2022-throttling.pdf`).*
- ZINKEVICH, Martin. **Rules of machine learning**: best practices for ML engineering. [S. l.]: Google Developers, [2021]. Disponível em: https://developers.google.com/machine-learning/guides/rules-of-ml. Acesso em: 30 nov. 2026. *(Documentação oficial online; sem PDF no repositório).*
