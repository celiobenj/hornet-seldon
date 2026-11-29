# R3: soluções existentes e experiência de uso

Issue: #66. Guia: #63. Responsável: Eduardo. Revisor: Marcelo.

Status: rascunho. As seções marcadas com **[preencher]** dependem da leitura e da interpretação do responsável e não foram escritas pela ferramenta de IA.

## 1. Pergunta e escopo

**Pergunta de pesquisa.** Que soluções existem para observar temperatura, frequência, throttling e bateria em Android (ferramentas de desenvolvedor, APIs do sistema, aplicativos e trabalhos acadêmicos aplicados), onde a nossa se posiciona e como apresentar ao usuário o estado e a incerteza?

**Hipóteses deste tema.** H1 (a temperatura da bateria sozinha não basta para detectar thermal throttling) e o posicionamento da nossa contribuição.

**Palavras-chave.**

| Português | Inglês |
|---|---|
| estrangulamento térmico, limitação térmica | thermal throttling |
| smartphone, celular, dispositivo móvel | smartphone, mobile device |
| jogos móveis, taxa de quadros | mobile gaming, frame rate |
| gerenciamento térmico | thermal management |
| desempenho sustentado | sustained performance |
| temperatura de superfície (pele) | skin temperature |
| fadiga de alertas | alert fatigue |
| visualização de incerteza | uncertainty visualization |

## 2. Método de busca

**Data da busca:** 29/11/2026.

**Bases e ferramentas.**
- OpenAlex (API pública, filtro `title_and_abstract.search`, ordenado por número de citações). Usada para a busca acadêmica e para obter resumo, autores e situação de acesso aberto.
- Crossref (API pública). Usada só para conferir se cada DOI existe e para os metadados.
- Semantic Scholar (API pública). A busca 1 retornou erro de limite de requisições (HTTP 429) e foi descartada; a busca de jogos retornou resultados fora do tema.
- Documentação oficial: developer.android.com, source.android.com, perfetto.dev, W3C.
- Páginas oficiais dos fabricantes de ferramentas e Google Play, localizadas por busca na web.

IEEE Xplore, ACM Digital Library, Scopus e Web of Science (Portal CAPES) **não** foram consultados nesta rodada. **[preencher: repetir as strings principais em ao menos uma dessas bases e registrar aqui.]**

**Strings usadas (OpenAlex, título e resumo).**

| # | String | Filtro extra | Resultados |
|---|---|---|---:|
| 1 | `"thermal throttling" smartphone` | nenhum | 27 |
| 2 | `smartphone thermal "mobile game" performance` | nenhum | 5 |
| 3 | `smartphone thermal throttling "frame rate"` | nenhum | 3 |
| 4 | `Android "thermal management" smartphone measurement` | ano maior que 2016 | 1 |
| 5 | `skin temperature smartphone DVFS` | nenhum | 1 |
| 6 | `smartphone thermal benchmark sustained performance` | nenhum | 7 |
| 7 | `power thermal analysis commercial mobile platforms` | nenhum | 18 |

Strings da issue ainda a rodar nas bases do Portal CAPES: `("thermal throttling" AND smartphone AND (measurement OR benchmark OR "mobile gaming"))` e `("mobile gaming" AND (performance OR "frame rate") AND thermal)`.

**Critérios de inclusão.** Trabalho que mede ou controla temperatura ou throttling em smartphone real, ou ferramenta e API que observa esses sinais em Android; resumo disponível; DOI ou URL que abre.

**Critérios de exclusão.** Hardware de resfriamento (por exemplo, resfriamento termoelétrico); trabalhos em que a parte térmica é secundária (inferência de IA na borda sem medição térmica); textos sem revisão por pares com propostas especulativas (vários depósitos no Zenodo); resultados fora do tema (frequência cardíaca, antenas, jogos em nuvem).

**Observação sobre o recorte de 5 anos.** Das seis fontes acadêmicas principais sobre throttling, só uma é de 2021 ou depois. As demais (2015 a 2020) entraram por serem as mais citadas nas buscas 1, 5 e 7. **[preencher: decidir se ficam como clássicos ou se é preciso buscar trabalhos mais recentes.]**

## 3. Fichamento das fontes

Os campos "Problema", "Método" e "Resultado" resumem o resumo (abstract) ou a página oficial com outras palavras. Os campos "O que faltou" e "O que aproveitamos" ficam para o responsável depois da leitura do texto completo.

### 3.1 Trabalhos acadêmicos sobre throttling em smartphones

**A1. Bhat, Gümüşsoy e Ogras (2019).** Power and Thermal Analysis of Commercial Mobile Platforms: Experiments and Case Studies. DATE. DOI: https://doi.org/10.23919/date.2019.8714831. Acesso aberto: https://arxiv.org/pdf/1904.09814
- Problema: processadores móveis de alto desempenho aumentam a densidade de potência e a temperatura de superfície, o que piora a experiência.
- Método: experimentos de potência, desempenho e temperatura em um Nexus 6P; proposta de um algoritmo que limita apps selecionados, demonstrado em placa Odroid-XU3 (Exynos 5422).
- Resultado (segundo o resumo): o controlador limita aplicativos escolhidos sem afetar os outros.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

**A2. Egilmez, Memik, Ogrenci-Memik e Ergin (2015).** User-Specific Skin Temperature-Aware DVFS for Smartphones. DATE. DOI: https://doi.org/10.7873/date.2015.0148. Acesso aberto: https://www.research.ed.ac.uk/en/publications/a9f59e5b-bbf6-4711-8e49-8fa9d957a0e5
- Problema: a temperatura de superfície afeta o usuário, os usuários diferem na tolerância ao calor e o gerenciamento de energia padrão pode ultrapassar esse limite rapidamente.
- Método: estimar em tempo de execução a temperatura da tampa traseira e da tela a partir de sensores do aparelho e indicadores de desempenho; usar a estimativa num mecanismo de DVFS por usuário (USTA); testes com benchmarks e com usuários contra o governor padrão do Android.
- Resultado (segundo o resumo): estimativas com 99,05% (tampa) e 99,14% (tela) de acurácia num smartphone Android; mais usuários preferiram o USTA ao mecanismo padrão.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

**A3. Bantock, Al-Hashimi e Merrett (2020).** Mitigating Interactive Performance Degradation From Mobile Device Thermal Throttling. IEEE Embedded Systems Letters. DOI: https://doi.org/10.1109/les.2020.2991327. Acesso fechado.
- Problema: cargas sustentadas (jogos 3D, realidade virtual e aumentada) fazem o pico de potência passar do envelope térmico sustentável; o throttling padrão limita a frequência do SoC.
- Método: experimentos num smartphone moderno com sequências de aplicativos reais; proposta de "task utilization scaling" como alternativa ao limite de frequência.
- Resultado (segundo o resumo): o limite de frequência aumentou os defeitos de taxa de quadros em até 146%; a proposta reduziu esses defeitos em até 18% ou a temperatura de superfície em até 2 °C.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

**A4. Sahin, Varghese e Coskun (2015).** Just enough is more: Achieving sustainable performance in mobile devices under thermal limitations. ICCAD. DOI: https://doi.org/10.1109/iccad.2015.7372658. Acesso fechado.
- Problema: políticas de throttling "gananciosas", que usam toda a folga térmica, degradam a qualidade de serviço à medida que a atividade se prolonga.
- Método: política de controle em malha fechada que entrega só o desempenho necessário, com escalonamento de estados de DVFS; experimentos num smartphone com aplicativos reais.
- Resultado (segundo o resumo): até 74% mais tempo de desempenho sustentado atendendo às metas de qualidade.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

**A5. Srinivasa, Werner, Hempstead e Challen (2021).** Thermal-Aware Overclocking for Smartphones. ISPASS. DOI: https://doi.org/10.1109/ispass51385.2021.00039. Acesso fechado.
- Problema: smartphones raramente ficam nos pontos de maior desempenho por causa do calor e passam por throttling com frequência.
- Método: sistema que prevê o impacto de uma carga no estado térmico do aparelho para decidir se é seguro fazer overclocking sem provocar throttling.
- Resultado (segundo o resumo): redução de até 18% na latência de certas cargas voltadas ao usuário.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

**A6. Varga, Kalecz e Illési (2018).** Thermal Test of Mobile Devices in Normal Use. SACI. DOI: https://doi.org/10.1109/saci.2018.8440951. Acesso fechado.
- Problema: aparelhos mais potentes esquentam no uso comum, com desconforto e risco de falha.
- Método: série inicial de análises térmicas de alguns aparelhos.
- Resultado (segundo o resumo): os próprios autores dizem que os testes são preliminares e não abrangentes, e que indicam a necessidade de mais estudos.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

### 3.2 Trabalhos aplicados que usam ferramentas de medição

**A7. Setiawati, Fitri, Hermawan e Fratiwi (2024).** Smartphone Resource Management Optimization to Improve Genshin Impact Gaming Performance in Different Configurations. Infoman's. Sem DOI. URL: https://ejournal.unsap.ac.id/index.php/infomans/article/download/2188/1218
- Problema: lentidão, throttling e superaquecimento no jogo Genshin Impact, sobretudo em aparelhos intermediários e de entrada.
- Método: abordagem quantitativa descritiva com testes diretos usando as ferramentas PerfDog e GameBench e questionário com 71 respondentes.
- Resultado (segundo o resumo): o gerenciamento interno de recursos teria efeito significativo na estabilidade da taxa de quadros e no desempenho térmico.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

**A8. Freitas (2025).** Smartphones como plataforma de inteligência artificial de borda para assistência ao condutor: análise de desempenho computacional, térmico e energético. Dissertação (Mestrado em Ciência da Computação), UFLA. URL: https://repositorio.ufla.br/handle/1/60277
- Problema: viabilidade de rodar algoritmos de aprendizado profundo para assistência ao motorista em smartphones, com limites de recursos e de tempo real.
- Método: revisão sistemática e experimentos com os benchmarks AI Benchmark e Burnout Benchmark e um aplicativo próprio, em aparelhos premium, intermediários e de entrada.
- Resultado (segundo o resumo): diferenças significativas de desempenho sustentado entre categorias; aparelhos com GPU e NPU dedicadas tiveram melhor desempenho e eficiência.
- O que faltou: **[preencher]**
- O que aproveitamos: **[preencher]**

### 3.3 Ferramentas e APIs oficiais do Android

**F1. Thermal API do ADPF e `PowerManager`.** Android Developers. URLs: https://developer.android.com/games/optimize/adpf/thermal e https://developer.android.com/reference/android/os/PowerManager
- `getCurrentThermalStatus()` foi adicionado no nível de API 29 e devolve `THERMAL_STATUS_NONE` quando o aparelho não está em throttling (página do `PowerManager`).
- A referência descreve os níveis: LIGHT, throttling leve sem impacto na experiência; MODERATE, throttling moderado sem grande impacto; SEVERE, throttling severo com grande impacto (página do `PowerManager`).
- A Thermal API foi lançada no Android 11 (API 30), com API no NDK no Android 12 (API 31). `getThermalHeadroomThresholds()` apareceu no Android 15 (página da Thermal API).
- `getThermalHeadroom` estima quanto tempo o aparelho consegue manter o desempenho atual sem superaquecer (página da Thermal API).
- O mesmo valor de folga térmica pode corresponder a status térmicos diferentes em modelos diferentes de aparelho, por diferenças de projeto (página da Thermal API).

**F2. Mitigação térmica no AOSP (Thermal HAL).** Android Open Source Project. URL: https://source.android.com/docs/core/power/thermal-mitigation
- O Android 10 introduziu um sistema térmico no framework e a Thermal HAL 2.0, que dá a vários clientes leituras de sensores térmicos com níveis de severidade.
- Apps que registram um callback no `PowerManager` recebem notificações de estresse térmico e podem adaptar a experiência.
- A interface do sistema mostra avisos de superaquecimento quando os sensores USB_PORT e SKIN chegam ao nível `THERMAL_STATUS_EMERGENCY`.

**F3. Android vitals.** Android Developers. URL: https://developer.android.com/topic/performance/vitals
- Quando o usuário permite, o aparelho registra métricas de qualidade do app (estabilidade, desempenho, uso de bateria, permissões). O Google Play coleta esses dados, que o desenvolvedor vê no Play Console e na Google Play Developer Reporting API.
- As métricas listadas na página incluem renderização lenta, wake locks excessivos e uso excessivo de bateria. A página não lista uma métrica de temperatura ou de throttling.

**F4. Batterystats e Battery Historian.** Android Developers. URL: https://developer.android.com/topic/performance/power/setup-battery-historian. Repositório: https://github.com/google/battery-historian
- O Batterystats coleta dados de bateria no aparelho, e o adb transfere esses dados para o computador. O Battery Historian converte o relatório em uma visualização HTML.
- A página diz que é preciso um aparelho com depuração USB ativada. A instalação usa Docker.
- O repositório foi arquivado pelo dono em 29/12/2022 e está somente leitura.

**F5. Perfetto.** URLs: https://perfetto.dev/docs/ , https://perfetto.dev/docs/data-sources/cpu-freq , https://perfetto.dev/docs/data-sources/battery-counters , https://perfetto.dev/docs/reference/trace-config-proto e https://perfetto.dev/docs/getting-started/system-tracing
- É um conjunto de código aberto para rastreamento (tracing), desenhado como sistema de tracing padrão do Android e do Chrome.
- Registra mudanças de frequência da CPU pelo evento `power/cpu_frequency` do ftrace. Segundo a documentação, funciona de forma confiável em SoCs ARM.
- A configuração tem `thermal_period_ms`, que lê `/sys/class/thermal/*` periodicamente.
- Contadores de bateria a partir do Android 10, dependentes de hardware de gerenciamento de energia.
- A gravação pelo computador exige cabo USB, adb e depuração USB.

**F6. System Tracing no próprio aparelho.** Android Developers. URL: https://developer.android.com/topic/performance/tracing/on-device
- A partir do Android 9 (API 28), há um app de sistema chamado System Tracing que grava rastros no próprio aparelho, sem cabo nem adb. Ele é ativado nas opções do desenvolvedor.

**F7. Power Profiler do Android Studio.** Android Developers. URLs: https://developer.android.com/studio/profile/power-profiler e https://developer.android.com/studio/profile
- Disponível desde o Android Studio Hedgehog. Mostra o consumo por subsistema ("power rails") lido do On Device Power Rails Monitor (ODPM).
- A página diz que o ODPM só existe no Pixel 6 e nos Pixel seguintes, com Android 10 (API 29) ou superior.
- O profiler do Android Studio pede um app profileable ou debuggable e um aparelho com API 29 ou superior.

**F8. Game Mode API.** Android Developers. URL: https://developer.android.com/games/gamemode/gamemode-api
- Permite que o jogo se ajuste ao modo escolhido pelo usuário: PERFORMANCE (menor latência, com menos bateria) ou BATTERY (mais bateria, com menos fidelidade ou menos quadros).
- Disponível em alguns aparelhos com Android 12 e em todos com Android 13 ou superior.
- A página avisa que os fabricantes podem aplicar intervenções do Game Mode.

### 3.4 Aplicativos e ferramentas de terceiros

**T1. CPU & GPU Throttling Test (Texts Dev).** Google Play. URL: https://play.google.com/store/apps/details?id=com.texts.throttlebench&hl=en
- Segundo a descrição da loja (texto do fornecedor): acompanha GIPS (bilhões de instruções por segundo) máximo, mínimo e médio ao longo do tempo, com frequência por núcleo e temperatura em tempo real; testes com uma ou várias threads; exportação em CSV.
- A loja mostrava mais de 500 mil downloads na data da consulta.

**T2. 3DMark para Android, Wild Life Stress Test (UL).** URL: https://benchmarks.ul.com/3dmark-android
- Segundo a página do fabricante, o Stress Test roda vinte voltas do benchmark para mostrar como o aparelho administra desempenho e temperatura em uso pesado prolongado.

**T3. PerfDog (Tencent WeTest).** URL: https://www.wetest.net/documents/detail/perfdog/b6yGlWN8
- Segundo a documentação do fornecedor: ferramenta de teste de desempenho para iOS e Android, sem root nem jailbreak.
- No Android, conecta pelo USB com a depuração USB ativada, nos modos com e sem instalação de APK.
- Métricas listadas incluem temperatura da CPU (CTemp), da GPU (GTemp), da bateria (BTemp) e da NPU (NTemp). A potência da bateria só aparece no modo Wi-Fi.

**T4. GameBench.** Citado como ferramenta de medição em A7. A página oficial (https://www.gamebench.net/) não pôde ser lida pela ferramenta usada, porque o conteúdo é carregado por script. **[preencher: conferir no navegador antes de incluir na tabela.]**

### 3.5 Experiência de uso, alertas e acessibilidade

**U1. W3C (2023). WCAG 2.2, Critério 4.1.3 Status Messages (nível AA).** URL: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- Mensagens de status devem ser identificáveis por papel ou propriedade, para que tecnologias assistivas as anunciem sem que recebam o foco.
- A página lista como erro comum usar `role="alert"` ou `aria-live="assertive"` em conteúdo que não é importante nem urgente.

**U2. W3C (2023). WCAG 2.2, Critério 1.4.1 Use of Color (nível A).** URL: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
- A cor não deve ser o único meio visual de transmitir uma informação.

**U3. Nielsen Norman Group. 10 Usability Heuristics for User Interface Design.** URL: https://www.nngroup.com/articles/ten-usability-heuristics/
- Heurística 1, visibilidade do estado do sistema: manter o usuário informado sobre o que acontece, com retorno adequado e em tempo razoável.
- Heurística 9: mensagens de erro em linguagem simples, que indiquem o problema e sugiram uma solução.

**U4. Android Developers. Princípios de acessibilidade.** URL: https://developer.android.com/guide/topics/ui/accessibility/principles
- Em Compose, propriedades semânticas são definidas com o modificador `semantics` e a propriedade `contentDescription`. Elementos relacionados podem ser agrupados com `mergeDescendants`.

**U5. Ancker et al. (2017).** Effects of workload, work complexity, and repeated alerts on alert fatigue in a clinical decision support system. BMC Medical Informatics and Decision Making. DOI: https://doi.org/10.1186/s12911-017-0430-8. Acesso aberto.
- Problema: a fadiga de alertas é apontada como causa de alertas ignorados, mas o conceito é mal definido.
- Método: coorte retrospectiva com dados de prontuário eletrônico (2010 a 2013) de 112 profissionais da atenção primária.
- Resultado (segundo o resumo):
  - A aceitação de alertas se associou à complexidade do trabalho e aos alertas repetidos, mas não ao volume de trabalho.
  - A chance de aceitar um lembrete caiu 30% a cada lembrete adicional por atendimento.
  - Não houve evidência de dessensibilização ao longo do tempo.
- Observação: o contexto é clínico, não de smartphones.

**U6. Kay, Kola, Hullman e Munson (2016).** When (ish) is My Bus? User-centered Visualizations of Uncertainty in Everyday, Mobile Predictive Systems. CHI. DOI: https://doi.org/10.1145/2858036.2858558. Acesso fechado.
- Problema: usuários dependem de previsões em tempo real, mas podem não perceber que elas são incertas.
- Método: revisão de literatura, levantamento com usuários de um app de transporte e projeto iterativo de visualizações de incerteza para telas pequenas, seguido de um experimento controlado.
- Resultado (segundo o resumo): os "quantile dotplots" reduziram a variância das estimativas probabilísticas em cerca de 1,15 vez em comparação com gráficos de densidade e deram estimativas mais confiantes.

## 4. Tabela cruzada das fontes acadêmicas

| Fonte | Sinais usados | Método | Aparelho | Métrica | Limitação declarada no resumo |
|---|---|---|---|---|---|
| A1 Bhat 2019 | potência, desempenho, temperatura | experimentos e controlador que limita apps | Nexus 6P e Odroid-XU3 | não detalhada no resumo | não declarada no resumo |
| A2 Egilmez 2015 | sensores térmicos do aparelho e indicadores de desempenho | estimador de temperatura de superfície e DVFS por usuário | smartphone Android | acurácia da estimativa, preferência dos usuários | não declarada no resumo |
| A3 Bantock 2020 | frequência, temperatura de superfície, taxa de quadros | comparação entre limite de frequência e task utilization scaling | smartphone moderno (modelo não citado no resumo) | defeitos de taxa de quadros, temperatura de superfície | não declarada no resumo |
| A4 Sahin 2015 | requisitos de QoS, estados de DVFS, temperatura | controle em malha fechada | smartphone moderno (modelo não citado no resumo) | duração do desempenho sustentado | não declarada no resumo |
| A5 Srinivasa 2021 | estado térmico previsto da carga | previsão do impacto térmico para decidir overclocking | smartphone (modelo não citado no resumo) | latência | não declarada no resumo |
| A6 Varga 2018 | temperatura | análise térmica inicial | alguns aparelhos | não detalhada no resumo | testes iniciais e não abrangentes |
| A7 Setiawati 2024 | taxa de quadros, CPU, GPU, temperatura (via PerfDog e GameBench), questionário | quantitativo descritivo | vários aparelhos | estabilidade da taxa de quadros, desempenho térmico | não declarada no resumo |
| A8 Freitas 2025 | desempenho, temperatura, energia (benchmarks) | experimentos com benchmarks e app próprio | premium, intermediário e entrada | desempenho sustentado, eficiência | não declarada no resumo |

**[preencher: completar as colunas "Métrica" e "Limitação" após a leitura do texto completo.]**

## 5. Tabela comparativa das soluções

Legenda: "não informado" significa que a fonte consultada não diz. Não é o mesmo que "não".

| Solução | Sinais usados | Exige root ou USB | Tempo real | Classifica throttling | Indica incerteza | Público | Fonte |
|---|---|---|---|---|---|---|---|
| Thermal API do ADPF e `PowerManager` | status térmico (NONE a SHUTDOWN) e folga térmica | sem root; API para o app | sim, por consulta e por listener | sim, por níveis do sistema | não informado; a página avisa que o mapeamento folga para status varia por modelo | desenvolvedores de apps e jogos | F1 |
| Thermal HAL e avisos do sistema | sensores térmicos (pele, bateria, USB etc.) com severidade | parte do sistema | sim | sim, níveis de severidade | não informado | fabricantes; o usuário vê só os avisos de emergência | F2 |
| Android vitals | estabilidade, desempenho, bateria, permissões (sem métrica térmica listada) | sem root nem USB; dados agregados no Play Console | não; dados agregados de usuários que permitiram | não informado | não informado | desenvolvedores publicados no Google Play | F3 |
| Batterystats e Battery Historian | dados de bateria do Batterystats | depuração USB e adb | não; análise posterior de relatório | não informado | não informado | desenvolvedores | F4 |
| Perfetto (gravação pelo computador) | frequência da CPU, `/sys/class/thermal`, contadores de bateria, agendamento | cabo USB, adb e depuração USB | não; análise posterior do rastro | não informado | não informado | desenvolvedores e engenheiros de sistema | F5 |
| System Tracing no aparelho | rastro de sistema (mesmos dados do Perfetto) | sem cabo nem adb; exige opções do desenvolvedor | não; análise posterior | não informado | não informado | desenvolvedores | F6 |
| Power Profiler do Android Studio | consumo por subsistema (ODPM) | Android Studio e app profileable ou debuggable; ODPM só em Pixel 6 ou mais novo | sim, durante o perfil | não informado | a página avisa que há ruído conforme os apps ativos | desenvolvedores | F7 |
| Game Mode API | modo escolhido pelo usuário (desempenho ou bateria) | sem root; API para jogos | sim | não; não mede temperatura | não se aplica | desenvolvedores de jogos | F8 |
| CPU & GPU Throttling Test | GIPS, frequência por núcleo, temperatura | não informado | sim | segundo a loja, mostra o desempenho sob calor e dá "rated findings" | não informado | usuários finais | T1 |
| 3DMark Wild Life Stress Test | desempenho em voltas do benchmark e temperatura | não informado | não; resultado ao fim do teste | não informado na página consultada | não informado | usuários e imprensa especializada | T2 |
| PerfDog | taxa de quadros, CPU, GPU, memória, temperaturas da CPU, GPU, bateria e NPU | sem root; USB com depuração | sim | não informado | não informado | desenvolvedores e testadores de jogos | T3 |
| **Nossa solução (Hornet v2)** | temperatura da bateria, frequência atual, máxima e teto da CPU, uso da CPU (do processo quando o do sistema não é acessível), status térmico | sem root nem USB | sim, a cada 5 s | sim: Normal, Aquecendo, Throttling provável, Throttling confirmado, Dados insuficientes | mostra "indisponível" por sinal e "Dados insuficientes"; não exibe grau de confiança numérico | usuários que exigem muito do celular, como gamers | `docs/contrato-core.md`, `docs/classificador-throttling.md`, `app/` e `docs/evidencias/app/` |

**Lacuna que a nossa solução ocupa:** **[preencher. Não escrito pela IA, porque é interpretação.]**

## 6. Achados por hipótese

**H1 (a temperatura da bateria sozinha não basta).** Veredito (apoiada, refutada, parcialmente apoiada ou sem evidência): **[preencher]**. Fontes a considerar: A2, A3, F1 e F2.

**Posicionamento da contribuição:** **[preencher]**

## 7. Comparação com a nossa solução

**[preencher]** Ponto de comparação: as capturas em `docs/evidencias/app/`. Elas mostram:
- o destaque do estado com motivo (`multisinal-repouso.png`, `multisinal-carga-aquecendo.png`);
- um throttling confirmado com dados reais (`multisinal-carga-confirmado-real.png`);
- o modo demonstração com a faixa "Simulação" (`multisinal-demo-provavel.png`, `multisinal-demo-confirmado.png`).

## 8. Recomendações para a POC

**[preencher]** Interface e posicionamento: o que manter, mudar ou testar até sexta, cada item com a fonte.

## 9. Limitações

- As bases do Portal CAPES (IEEE Xplore, ACM, Scopus, Web of Science) ainda não foram consultadas.
- Os resumos de A3, A4, A5, A6 e U6 vieram das bases abertas. Os textos completos são de acesso fechado e não foram lidos.
- As características de T1, T2 e T3 vêm de páginas dos próprios fornecedores. São afirmações comerciais, não avaliações independentes.
- A maior parte das fontes acadêmicas sobre throttling tem mais de 5 anos.
- **[preencher]**

## 10. Fontes no repositório

PDFs de acesso aberto guardados em `docs/pesquisa/fontes/R3/` (baixados em 29/11/2026):

| Fonte | Arquivo | Origem |
|---|---|---|
| A1 | `Bhat2019-thermal.pdf` | arXiv (https://arxiv.org/pdf/1904.09814) |
| A7 | `Setiawati2024-genshin.pdf` | site do periódico Infoman's |
| A8 | `Freitas2025-adas.pdf` | repositório institucional da UFLA |
| U5 | `Ancker2017-alertas.pdf` | BMC (acesso aberto) |

A2 tem versão no repositório da Universidade de Edimburgo, mas o download automático devolveu uma página HTML em vez do PDF. **[preencher: baixar pelo navegador e salvar como `Egilmez2015-skin.pdf`, ou deixar só a referência.]** As demais fontes acadêmicas (A3, A4, A5, A6 e U6) são de acesso fechado e entram só como referência com DOI. As fontes F, T e U1 a U4 são páginas web, citadas por URL.

## 11. Referências (ABNT NBR 6023)

ANCKER, J. S. et al. Effects of workload, work complexity, and repeated alerts on alert fatigue in a clinical decision support system. **BMC Medical Informatics and Decision Making**, v. 17, n. 1, art. 36, 2017. DOI: 10.1186/s12911-017-0430-8.

ANDROID DEVELOPERS. **Android vitals**. Disponível em: https://developer.android.com/topic/performance/vitals. Acesso em: 29 nov. 2026.

ANDROID DEVELOPERS. **Capture a system trace on a device**. Disponível em: https://developer.android.com/topic/performance/tracing/on-device. Acesso em: 29 nov. 2026.

ANDROID DEVELOPERS. **Game Mode API**. Disponível em: https://developer.android.com/games/gamemode/gamemode-api. Acesso em: 29 nov. 2026.

ANDROID DEVELOPERS. **Power Profiler**. Disponível em: https://developer.android.com/studio/profile/power-profiler. Acesso em: 29 nov. 2026.

ANDROID DEVELOPERS. **PowerManager**. Disponível em: https://developer.android.com/reference/android/os/PowerManager. Acesso em: 29 nov. 2026.

ANDROID DEVELOPERS. **Principles for improving app accessibility**. Disponível em: https://developer.android.com/guide/topics/ui/accessibility/principles. Acesso em: 29 nov. 2026.

ANDROID DEVELOPERS. **Profile battery usage with Batterystats and Battery Historian**. Disponível em: https://developer.android.com/topic/performance/power/setup-battery-historian. Acesso em: 29 nov. 2026.

ANDROID DEVELOPERS. **Thermal API**. Disponível em: https://developer.android.com/games/optimize/adpf/thermal. Acesso em: 29 nov. 2026.

ANDROID OPEN SOURCE PROJECT. **Thermal mitigation**. Disponível em: https://source.android.com/docs/core/power/thermal-mitigation. Acesso em: 29 nov. 2026.

BANTOCK, J.; AL-HASHIMI, B. M.; MERRETT, G. V. Mitigating interactive performance degradation from mobile device thermal throttling. **IEEE Embedded Systems Letters**, 2020. DOI: 10.1109/LES.2020.2991327.

BHAT, G.; GÜMÜŞSOY, S.; OGRAS, U. Y. Power and thermal analysis of commercial mobile platforms: experiments and case studies. In: DESIGN, AUTOMATION AND TEST IN EUROPE (DATE), 2019. **Anais** [...]. 2019. DOI: 10.23919/DATE.2019.8714831.

EGILMEZ, B. et al. User-specific skin temperature-aware DVFS for smartphones. In: DESIGN, AUTOMATION AND TEST IN EUROPE (DATE), 2015. **Anais** [...]. 2015. DOI: 10.7873/DATE.2015.0148.

FREITAS, F. D. **Smartphones como plataforma de inteligência artificial de borda para assistência ao condutor**: análise de desempenho computacional, térmico e energético. 2025. Dissertação (Mestrado em Ciência da Computação), Universidade Federal de Lavras, Lavras, 2025. Disponível em: https://repositorio.ufla.br/handle/1/60277. Acesso em: 29 nov. 2026.

GOOGLE. **Battery Historian**. GitHub, 2022. Disponível em: https://github.com/google/battery-historian. Acesso em: 29 nov. 2026.

KAY, M. et al. When (ish) is my bus? User-centered visualizations of uncertainty in everyday, mobile predictive systems. In: CHI CONFERENCE ON HUMAN FACTORS IN COMPUTING SYSTEMS, 2016. **Proceedings** [...]. New York: ACM, 2016. DOI: 10.1145/2858036.2858558.

NIELSEN NORMAN GROUP. **10 usability heuristics for user interface design**. Disponível em: https://www.nngroup.com/articles/ten-usability-heuristics/. Acesso em: 29 nov. 2026.

PERFETTO. **Perfetto tracing docs**. Disponível em: https://perfetto.dev/docs/. Acesso em: 29 nov. 2026.

SAHIN, O.; VARGHESE, P. T.; COSKUN, A. K. Just enough is more: achieving sustainable performance in mobile devices under thermal limitations. In: INTERNATIONAL CONFERENCE ON COMPUTER-AIDED DESIGN (ICCAD), 2015. **Anais** [...]. 2015. DOI: 10.1109/ICCAD.2015.7372658.

SETIAWATI, D. et al. Smartphone resource management optimization to improve Genshin Impact gaming performance in different configurations. **Infoman's**: Jurnal Ilmu-Ilmu Informatika dan Manajemen, v. 18, n. 2, nov. 2024. Disponível em: https://ejournal.unsap.ac.id/index.php/infomans/article/download/2188/1218. Acesso em: 29 nov. 2026.

SRINIVASA, G. P. et al. Thermal-aware overclocking for smartphones. In: IEEE INTERNATIONAL SYMPOSIUM ON PERFORMANCE ANALYSIS OF SYSTEMS AND SOFTWARE (ISPASS), 2021. **Anais** [...]. 2021. DOI: 10.1109/ISPASS51385.2021.00039.

TENCENT WETEST. **PerfDog**: user guide. Disponível em: https://www.wetest.net/documents/detail/perfdog/b6yGlWN8. Acesso em: 29 nov. 2026.

TEXTS DEV. **CPU & GPU Throttling Test**. Google Play. Disponível em: https://play.google.com/store/apps/details?id=com.texts.throttlebench. Acesso em: 29 nov. 2026.

UL SOLUTIONS. **3DMark for Android**. Disponível em: https://benchmarks.ul.com/3dmark-android. Acesso em: 29 nov. 2026.

VARGA, P. J.; KALECZ, A.; ILLÉSI, Z. Thermal test of mobile devices in normal use. In: IEEE INTERNATIONAL SYMPOSIUM ON APPLIED COMPUTATIONAL INTELLIGENCE AND INFORMATICS (SACI), 2018. **Anais** [...]. 2018. DOI: 10.1109/SACI.2018.8440951.

W3C. **Understanding Success Criterion 1.4.1**: use of color. WCAG 2.2. Disponível em: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html. Acesso em: 29 nov. 2026.

W3C. **Understanding Success Criterion 4.1.3**: status messages. WCAG 2.2. Disponível em: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html. Acesso em: 29 nov. 2026.

**[preencher: completar volume, número e páginas dos artigos a partir dos PDFs ou das páginas dos DOIs.]**
