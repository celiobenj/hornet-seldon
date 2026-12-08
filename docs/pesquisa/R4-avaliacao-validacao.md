# R4: Avaliação e validação da POC

Entrega da tarefa R4 ([issue #67](https://github.com/celiobenj/hornet-seldon/issues/67)), executada conforme o guia comum da pesquisa ([issue #63](https://github.com/celiobenj/hornet-seldon/issues/63)). Responsável: Marcelo Almeida. Revisor: Bruno. Branch: `feature/docs-pesquisa-avaliacao`.

Este documento organiza fontes, strings de busca, fichamentos, tabela cruzada e evidências internas. Conforme solicitado, não emite veredito interpretativo por conta própria. Os campos de veredito ficam reservados para decisão do responsável. Quando não há fonte verificada, o texto registra "sem evidência encontrada".

## 1. Pergunta e escopo

**Pergunta em português:** como avaliar um detector de thermal throttling quando não há verdade de referência óbvia, e quais métricas, cenários e cuidados experimentais dão credibilidade ao resultado da POC?

**Pergunta em inglês:** how to evaluate a thermal throttling detector without obvious ground truth, and which metrics, scenarios and experimental controls support the result of a smartphone POC?

**Escopo deste documento:** verdade de referência, métricas de detecção com classes raras, projeto experimental, ameaças à validade do M3 e uso de série sintética. As hipóteses tratadas são H2, H6 e a validade geral das evidências do M3. As hipóteses H1, H3, H4, H5 e H7 ficam com os responsáveis de R1, R2, R3 e R5.

**Fontes usadas:** as sete fontes verificadas nesta entrega. Nenhuma referência foi acrescentada sem DOI ou URL verificável e sem trecho conferido.

## 2. Método de busca

**Data da busca e da conferência:** 30/11/2026, com busca complementar em 01/12/2026.

**Bases e canais consultados:** Crossref, OpenAlex, arXiv, PLOS ONE, Semantic Scholar usado apenas para conferência de metadados e resumo, IEEE Xplore e documentação oficial do Android Developers. A busca geral por palavra-chave falhou com HTTP 402 nesta sessão, por isso a localização foi feita diretamente nas APIs e nos sites oficiais.

**Palavras-chave em português:** thermal throttling, estrangulamento térmico, verdade de referência, validação, detecção, taxa de falso positivo, precisão, revocação, desbalanceamento, frequência da CPU, temperatura de carcaça, temperatura ambiente.

**Palavras-chave em inglês:** thermal throttling, ground truth, validation, imbalance, precision, recall, false positive rate, frequency capping, DVFS, skin temperature, ambient temperature, thermal status.

**Strings registradas:**

| ID | String |
|---|---|
| S1 | `("thermal throttling" OR "thermal mitigation") AND (smartphone OR mobile) AND ("ground truth" OR validation OR evaluation)` |
| S2 | `("precision recall" OR "precision-recall" OR "positive predictive value") AND ("imbalanced" OR "rare events") AND classifier` |
| S3 | `("frequency capping" OR DVFS OR "dynamic voltage and frequency scaling") AND ("thermal throttling" OR "skin temperature") AND mobile` |
| S4 | `("skin temperature" OR "thermal status") AND (smartphone OR mmWave) AND (overheating OR throttling)` |
| S5 | `site:developer.android.com PowerManager getCurrentThermalStatus THERMAL_STATUS_MODERATE` |
| S6 | `("Android" OR "mobile device" OR "smartphone") AND ("thermal throttling" OR "DVFS" OR "thermal management") AND ("evaluation" OR "benchmark" OR "experimental setup" OR "ground truth" OR "workload" OR "methodology")` |

**Filtros aplicados:** prioridade para trabalhos de 2020 a 2026, com exceção da fonte clássica de métricas de Saito e Rehmsmeier (2015); texto em inglês ou português; inclusão somente de fonte com DOI ou URL que abre e conteúdo efetivamente conferido; exclusão de fonte paga sem trecho acessível e de referência obtida apenas por citação secundária.

**Critérios de inclusão:** DOI ou URL verificável, resumo ou texto conferido, relação direta com verdade de referência, métricas, desempenho interativo, gerenciamento térmico ou condição experimental de smartphone.

**Critérios de exclusão:** resumo suprimido pela editora, DOI que retorna erro, fonte sem trecho conferido e fonte que não permite verificação independente.

**Fontes excluídas e motivo:**

| Fonte candidata | Motivo da exclusão |
|---|---|
| Fawcett, 2006, ROC Graphs | Resumo suprimido pela editora no canal consultado, sem trecho conferido |
| Davis e Goadrich, 2006, The Relationship Between Precision-Recall and ROC Curves | DOI `10.1145/1120800.1120854` retornou 404 na API da Semantic Scholar, sem trecho conferido |

## 3. Fichamento das fontes

### Fonte F01: Android Developers, PowerManager

- **Título:** PowerManager, Android API Reference.
- **Autores:** Android Developers, Google.
- **Ano:** documentação contínua, acesso em 30/11/2026.
- **Tipo e acesso:** documentação oficial de API, acesso aberto.
- **DOI ou URL:** https://developer.android.com/reference/android/os/PowerManager
- **Arquivo no repositório:** não aplicável, documentação online.
- **Problema:** documentar a interface pública disponível para um aplicativo comum consultar o estado térmico do aparelho e a margem antes de throttling severo.
- **Método:** referência oficial da classe `android.os.PowerManager`, com constantes `THERMAL_STATUS_*`, listeners, `getCurrentThermalStatus()`, `getThermalHeadroom(int)` e `getThermalHeadroomThresholds()`.
- **Resultado:** `getCurrentThermalStatus()` foi introduzido na API 29 e devolve o status térmico atual. `THERMAL_STATUS_NONE` tem valor 0 e é descrito como ausência de throttling. `THERMAL_STATUS_LIGHT` tem valor 1 e indica throttling leve sem impacto na experiência de uso. `THERMAL_STATUS_MODERATE` tem valor 2 e indica throttling moderado sem impacto amplo na experiência. `getThermalHeadroom(int)` existe desde a API 30, usa `1.0` como referência de `THERMAL_STATUS_SEVERE` e pode devolver `NaN` quando o aparelho não oferece suporte.
- **O que faltou resolver:** a página não estabelece limiares numéricos universais por fabricante, não define uma verdade de referência para validar um detector externo e não expõe uso global da CPU.
- **O que aproveitamos:** base para registrar a escala de status e para confrontar o fato de o M3 ter permanecido em `Nenhum (0)` em todas as amostras reais. Também serve para separar status de sistema de medição de desempenho.
- **Trecho conferido:** "This function returns the current thermal status of the device" e "THERMAL_STATUS_LIGHT: Light throttling where UX is not impacted".

### Fonte F02: Saito e Rehmsmeier, 2015

- **Título:** The Precision-Recall Plot Is More Informative than the ROC Plot When Evaluating Binary Classifiers on Imbalanced Datasets.
- **Autores:** Takaya Saito e Marc Rehmsmeier.
- **Ano:** 2015.
- **Tipo e acesso:** artigo científico de acesso aberto, PLOS ONE, 10(3), e0118432.
- **DOI ou URL:** https://doi.org/10.1371/journal.pone.0118432
- **Arquivo no repositório:** `docs/pesquisa/fontes/R4/Saito2015-precision-recall.pdf`.
- **Problema:** escolher medida de avaliação confiável quando a classe positiva é rara e o número de negativos é muito maior.
- **Método:** revisão teórica das medidas derivadas da matriz de confusão, análise de curvas ROC e PREC, simulação com 1.000 positivos e 10.000 negativos, análise de literatura e reanálise de um estudo publicado.
- **Resultado:** o artigo mostra que a curva ROC pode ser enganosa em dados desbalanceados, porque a especialidade não transmite diretamente a confiabilidade das previsões positivas. A curva de precisão e revocação avalia a fração de verdadeiros positivos entre as previsões positivas e revela diferenças que a acurácia esconde. No exemplo numérico do artigo, acurácia de 0,6 aparece tanto no caso balanceado quanto no desbalanceado, enquanto a precisão cai de 0,6 para 0,33. O artigo também trata de F beta e da matriz de confusão com TP, FP, FN e TN.
- **O que faltou resolver:** não trata de thermal throttling, não fornece limites para latência de detecção nem define tamanho mínimo de amostra para uma POC de aparelho.
- **O que aproveitamos:** fundamento para acionar matriz de confusão, precisão, revocação e F1 na avaliação da POC, sem substituir a métrica sintética já registrada no projeto.
- **Trecho conferido:** "PRC plots ... evaluate the fraction of true positives among positive predictions" e "1000 positives and 10 000 negatives".

### Fonte F03: Bantock, Al-Hashimi e Merrett, 2021

- **Título:** Mitigating Interactive Performance Degradation From Mobile Device Thermal Throttling.
- **Autores:** James R. B. Bantock, Bashir M. Al-Hashimi e Geoff V. Merrett.
- **Ano:** 2021, com DOI registrado em 2020.
- **Tipo e acesso:** artigo científico revisado por pares, IEEE Embedded Systems Letters, 13(1), p. 5 a 8. Acesso fechado na editora; texto conferido na versão aceita pelos autores.
- **DOI ou URL:** https://doi.org/10.1109/les.2020.2991327
- **Arquivo no repositório:** `docs/pesquisa/fontes/R4/Bantock2021-throttling-interativo.pdf` (versão aceita pelos autores, repositório da University of Southampton).
- **Problema:** reduzir a perda de desempenho interativa causada pelo teto de frequência usado como mitigação térmica.
- **Método:** experimento em um Google Pixel 2 (Android 9 com Energy Aware Scheduling), com aplicações interativas executadas sob tetos de frequência fixos após desativar o Qualcomm Thermal Engine e sequências do jogo PUBG repetidas em quatro pontos de desempenho (46, 50, 53 e 56 FPS), comparando frequency capping (FC) com escalonamento da utilização da tarefa (TUS).
- **Resultado:** o resumo informa que o teto de frequência aumentou o número de defeitos de taxa de quadros em até 146%. A estratégia proposta reduziu defeitos de taxa de quadros em até 18% em comparação com o teto de frequência, ou reduziu a temperatura de carcaça em até 2 °C. O texto informa ainda que, no Pixel 2, o throttling começa com a carcaça a 40 °C, o cluster big fica abaixo da metade da frequência máxima a 47 °C e o aparelho desliga a 56 °C; num jogo 3D, o teto do cluster big caiu de 2,46 GHz para 1,19 GHz com a carcaça a 48 °C, acima do nível de desconforto de 45 °C citado pelos autores.
- **O que faltou resolver:** usa um único aparelho, não informa intervalo de confiança e os limiares são de temperatura de carcaça do Pixel 2, não de bateria; exige desativar o Thermal Engine e controlar frequências, o que um app sem root não faz.
- **O que aproveitamos:** registro de que a consequência do throttling precisa ser medida por desempenho observado, como quadros perdidos ou tempo de tarefa, e não apenas por temperatura.
- **Trecho conferido:** "frequency capping (FC) can have a significant effect on the performance of interactive applications, increasing the number of frame rate defects by up to 146%".

### Fonte F04: Kim et al., 2021

- **Título:** zTT: Learning-based DVFS with Zero Thermal Throttling for Mobile Devices.
- **Autores:** Seyeon Kim, Kyungmin Bin, Sangtae Ha, Kyunghan Lee e Song Chong.
- **Ano:** 2021.
- **Tipo e acesso:** artigo revisado por pares, MobiSys 2021, p. 41 a 53. Metadados verificados via Crossref e Semantic Scholar. O texto completo já foi conferido e arquivado em R2.
- **DOI ou URL:** https://doi.org/10.1145/3458864.3468161
- **Arquivo no repositório:** não há cópia duplicada nesta pasta. O PDF está em `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf`.
- **Problema:** superar governors DVFS que não consideram a demanda da aplicação e não se adaptam a mudanças do ambiente térmico.
- **Método:** medições em Google Pixel 3a e NVIDIA JETSON TX2, com variação de ambiente interno, capa protetora, bolso e carregamento sem fio, além de controle conjunto de frequência de CPU e GPU por aprendizado por reforço.
- **Resultado:** o artigo mostra que DVFS ajusta tensão e frequência de CPU e GPU, que uma mesma frequência pode produzir temperaturas diferentes conforme a aplicação e que ambiente e carregamento alteram a temperatura de regime permanente. Na avaliação relatada em R2, o zTT manteve a taxa de quadros alvo sem acionar thermal throttling e apresentou menor potência média que o DVFS padrão em parte dos cenários.
- **O que faltou resolver:** exige acesso privilegiado a DVFS, a zonas térmicas e a logs de renderização, o que não é disponível para um aplicativo comum sem root.
- **O que aproveitamos:** controle explícito de ambiente, carregamento, capa e carga de GPU no protocolo de avaliação da POC.
- **Trecho conferido:** "learning-based DVFS with zero thermal throttling for mobile devices", com avaliação em Google Pixel 3a e NVIDIA JETSON TX2 e variação de capa protetora, bolso e carregamento sem fio, conforme registro em R2.

### Fonte F05: Pu e Wu, 2023

- **Título:** Investigating Skin Temperature-Based Overheating in mmWave Smartphones Power and Thermal Models for Optimal Non-Throttling Performance.
- **Autores:** Henglin Pu e Xingqi Wu.
- **Ano:** 2023.
- **Tipo e acesso:** preprint arXiv, acesso aberto.
- **DOI ou URL:** https://doi.org/10.48550/arXiv.2304.06512 e https://arxiv.org/abs/2304.06512
- **Arquivo no repositório:** não há cópia duplicada nesta pasta. O PDF está em `docs/pesquisa/fontes/R1/Pu2023-superficie.pdf`.
- **Problema:** identificar causas do aquecimento da carcaça que leva ao throttling em smartphones mmWave durante transmissão 5G.
- **Método:** combinação de modelo de potência e modelo térmico do smartphone para relacionar consumo de potência, temperatura ambiente e temperatura de carcaça.
- **Resultado:** o resumo afirma que o objetivo é quantificar a redução de potência necessária para evitar throttling em uma temperatura ambiente dada. A relação obtida permite determinar essa redução sob condições ambientais específicas.
- **O que faltou resolver:** o resumo não fornece número de aparelhos, intervalo de confiança, métricas de classificação nem limiares de temperatura aplicáveis ao detector Hornet. O tema é específico de 5G mmWave.
- **O que aproveitamos:** registro de que temperatura ambiente e temperatura de carcaça precisam constar no protocolo, ainda que o app não meça diretamente a carcaça.
- **Trecho conferido:** "quantify power reduction required to prevent such throttling in a given ambient temperature".

### Fonte F06: Srinivasa et al., 2021

- **Título:** Thermal-Aware Overclocking for Smartphones.
- **Autores:** Guru Prasad Srinivasa, David Werner, Mark Hempstead e Geoffrey Challen.
- **Ano:** 2021.
- **Tipo e acesso:** artigo revisado por pares, IEEE International Symposium on Performance Analysis of Systems and Software (ISPASS), p. 220 a 222. DOI e metadados verificados em Crossref, OpenAlex e IEEE Xplore. Há PDF de 3 páginas arquivado nesta pasta para conferência. O OpenAlex não marca o artigo como acesso aberto.
- **DOI ou URL:** https://doi.org/10.1109/ISPASS51385.2021.00039
- **Arquivo no repositório:** `docs/pesquisa/fontes/R4/Srinivasa2021-thermal-prediction.pdf`.
- **Problema:** prever se uma carga vai provocar thermal throttling antes de o sistema aplicar overclock, sem hardware adicional de medição.
- **Método:** estimador de temperatura ambiente baseado no resfriamento do aparelho após carga de CPU; modelo térmico RC de dois estágios calibrado em Google Nexus 5 com Snapdragon 800; traços de potência obtidos a partir dos sensores de temperatura; avaliação com Monsoon power monitor e câmara THERMABOX; procedimento ACCUBENCH com aquecimento da CPU por tempo fixo, espera até a temperatura alvo e execução da carga; matriz de confusão para a decisão de overclock seguro.
- **Resultado:** no testbed PHONELAB, com 150 aparelhos, o throttling ocorreu em mais de 80% dos dias-aparelho. Em uma carga, o throttling ocorreu em segundos com ambiente a 35 °C e em cerca de dois minutos com ambiente a 10 °C. A acurácia geral da decisão de overclock seguro foi de 87,1%, com matriz de confusão de 5.582 verdadeiros positivos, 1.835 falsos positivos, 2.796 falsos negativos e 25.675 verdadeiros negativos. O texto registra 7,8% de oportunidades de overclock perdidas e 5,1% de previsões erradas. O estimador de ambiente ficou dentro de 2 °C.
- **O que faltou resolver:** o artigo avalia a decisão de overclock seguro, não um detector de throttling com verdade de referência. Não informa latência de detecção, não cobre aparelhos atuais e não entrega limiares aplicáveis ao classificador Hornet.
- **O que aproveitamos:** exemplo de avaliação por matriz de confusão no domínio de smartphone; evidência de que a temperatura ambiente muda o instante do throttling; procedimento controlado de aquecimento e estabilização; registro de que oportunidades perdidas e previsões erradas têm custos diferentes.
- **Trecho conferido:** "throttling occurred in over 80% of all device-days", "overall accuracy was 87.1%" e "warm up the CPU for fixed time ... sit idle until CPU reports target temperature ... run the workload".

### Fonte F07: Jaiswal et al., 2021

- **Título:** Accurate Device Temperature Forecasting using Recurrent Neural Network for Smartphone Thermal Management.
- **Autores:** Aditi Jaiswal, Zeeshan Amjad, Suraj Jha, Nikhil Sahni, Vaisakh Punnekkattu Chirayil S B e Renju C Nair.
- **Ano:** 2021.
- **Tipo e acesso:** artigo revisado por pares, International Joint Conference on Neural Networks (IJCNN), p. 1 a 8. Acesso conferido por metadados e resumo na página do IEEE Xplore e no OpenAlex, sem PDF arquivado nesta pasta.
- **DOI ou URL:** https://doi.org/10.1109/IJCNN52387.2021.9533732
- **Arquivo no repositório:** não há PDF nesta pasta. A fonte entrou apenas com DOI verificado.
- **Problema:** prever a temperatura de carcaça com antecedência para permitir mitigação térmica proativa em smartphones.
- **Método:** modelo Thermal Foresight Engine com rede LSTM, usando condições atuais e passadas de carga e informações contextuais do sistema, com janelas de predição de 30 segundos, 1 minuto e 3 minutos.
- **Resultado:** o resumo informa acurácia de 97%, 94% e 86% para as janelas de 30 segundos, 1 minuto e 3 minutos, respectivamente, com tempo médio de inferência de 17 ms. Também registra que a faixa aceitável de contato com a pele é de 40 a 45 °C.
- **O que faltou resolver:** o resumo não informa modelo de aparelho, tamanho do conjunto de dados, erro em graus Celsius nem intervalo de confiança. O acesso é fechado e não há PDF arquivado. O artigo prevê temperatura de carcaça, que o app não mede.
- **O que aproveitamos:** registro de que a antecedência da previsão troca acurácia por horizonte, o que reforça a necessidade de registrar o tempo até o alerta; separação entre temperatura de carcaça e temperatura de bateria.
- **Trecho conferido:** "prediction windows of 30 seconds, 1 minutes & 3 minutes with accuracy of 97%, 94% and 86% respectively with an average inference time of 17 ms".

## 4. Tabela cruzada

| Fonte | Sinais ou variáveis | Método ou objetivo | Aparelho ou plataforma | Métrica ou resultado | Limitação |
|---|---|---|---|---|---|
| F01 Android Developers, PowerManager | Status térmico de 0 a 6, headroom preditivo, limiares por severidade | Consulta síncrona e listeners em API pública | Android, API 29 para status, API 30 para headroom | Código térmico inteiro, `1.0` de headroom associado a `SEVERE` | Não define verdade de referência para detector externo nem limiares universais |
| F02 Saito e Rehmsmeier, 2015 | TP, FP, FN, TN, precisão, revocação, F beta, ROC e PREC | Análise teórica, simulação e reanálise | Classificadores binários com dados desbalanceados, simulação com 1.000 positivos e 10.000 negativos | Precisão cai de 0,6 para 0,33 no exemplo desbalanceado, PREC mais informativa que ROC | Não trata de thermal throttling nem de latência de detecção |
| F03 Bantock et al., 2021 | Teto de frequência, temperatura de carcaça, defeitos de taxa de quadros | Experimento com aplicações reais e comparação entre FC e escalonamento de utilização | Plataforma de smartphone moderna, modelo não informado no resumo consultado | Defeitos de taxa de quadros até 146% com FC, redução até 18% com a estratégia proposta | Resumo não informa detalhes estatísticos nem limiares numéricos úteis ao classificador |
| F04 Kim et al., 2021 | Frequência de CPU e GPU, potência, temperatura, taxa de quadros, ambiente | DVFS conjunto por aprendizado por reforço com medições sob capa, bolso e carregamento | Google Pixel 3a e NVIDIA JETSON TX2 | FPS sustentado, potência média e ausência de throttling nos cenários avaliados | Requer privilégios de sistema e medição externa de potência |
| F05 Pu e Wu, 2023 | Potência, temperatura ambiente, temperatura de carcaça | Modelo de potência e modelo térmico para evitar throttling | Smartphones mmWave com 5G | Redução de potência necessária para uma temperatura ambiente dada | Préprint específico de mmWave, sem métricas de classificação |
| F06 Srinivasa et al., 2021 | Temperatura de CPU e de carcaça, potência, temperatura ambiente | Estimador de ambiente, modelo térmico RC e matriz de confusão para decisão de overclock seguro | Google Nexus 5 e testbed PHONELAB com 150 aparelhos | Acurácia de 87,1%, matriz de confusão com TP 5.582, FN 2.796, FP 1.835 e TN 25.675, erro de ambiente de 2 °C | Avalia decisão de overclock, não detecção de throttling com verdade de referência |
| F07 Jaiswal et al., 2021 | Temperatura de carcaça, carga do sistema e contexto | Previsão com LSTM em janelas de 30 s, 1 min e 3 min | Smartphone não informado no resumo | Acurácia de 97%, 94% e 86% por janela, inferência média de 17 ms | Resumo sem aparelho, dados, erro em graus ou intervalo de confiança |

## 5. Achados por hipótese

Esta seção segue o guia #63: cada hipótese recebe um veredito entre apoiada, refutada, parcialmente apoiada ou sem evidência, com a fonte. O veredito abaixo reflete apenas o que as fontes verificadas e a evidência interna permitem afirmar.

| Item | O que as fontes trazem | Evidência interna disponível | Veredito |
|---|---|---|---|
| H2, status térmico como verdade de referência | F01 define os códigos de 0 a 6 e descreve `LIGHT` como throttling leve sem impacto perceptível e `MODERATE` como impacto não amplo. F04 registra que o ambiente e o carregamento influenciam o estado térmico. F06 mostra que o instante do throttling depende da temperatura ambiente e que o impacto térmico varia com a carga, o que reforça que o status do sistema não é a única descrição do fenômeno. | M3 registra status `Nenhum (0)` em todas as amostras reais e nenhum throttling provocado, problema P8. R2 registra avaliação parcial de H2 e o uso de `getThermalHeadroom()` fora do detector. | **Sem evidência**. F01 define níveis para o throttling através do comando, no entanto não foram achados outros trabalhos que explicitam o uso deste método em específico |
| H6, validade dos limiares atuais | F02 recomenda matriz de confusão, precisão e revocação para classes raras. F03 mostra que o teto de frequência tem custo mensurável em defeitos de taxa de quadros. F04 mostra que ambiente e carregamento mudam a temperatura. F05 relaciona potência, ambiente e carcaça. F06 aplica matriz de confusão a um modelo térmico e separa oportunidades perdidas de previsões erradas. F07 mostra que a acurácia da previsão cai de 97% para 86% quando a janela cresce de 30 segundos para 3 minutos. | Limiares internos de 38 °C, 40 °C, razão de teto 0,90, razão de frequência 0,70 e uso de 70% estão em `docs/classificador-throttling.md`. A série sintética semente 42 registrou recall de 100% e falsos positivos de 2,70% em `docs/evidencias/metrica-sintetica.md`. M3 registra falso positivo por salto de 32,3 °C para 33,7 °C, problema P3. | **Sem evidência**. Apenas a fonte F07 menciona um limite de aceitação de 40-45% em seu abstract, mas não cita de onde tirou os números. |
| Validade geral do M3 | F03 e F04 indicam que desempenho, ambiente e carregamento precisam ser observados. F05 reforça a influência da temperatura ambiente. F06 mostra que a temperatura ambiente altera o instante do throttling. F07 trata temperatura de carcaça, que o M3 não mede. | M3 usa um aparelho só, USB conectado, repouso iniciado com bateria morna e nenhum throttling real, seções 8 e 10 de `docs/evidencias/telemetria-aparelho.md`. P6 registra que `adb shell dumpsys battery set temp 610` encerrou o app em duas sessões. | **Sem evidência** (F03, F04, F05, F06, F07). Sem as confirmações do uso do `getThermalHeadroom` e dos limiares. |

### Lacunas sem fonte verificada

| Tema | Situação registrada |
|---|---|
| Latência de detecção aceitável | Sem evidência encontrada nas fontes verificadas |
| Número mínimo de aparelhos | Sem evidência encontrada nas fontes verificadas |
| Estatística mínima defensável ou número de repetições | Sem evidência encontrada nas fontes verificadas |
| Efeito do carregador ou USB na medição térmica do nosso aparelho | Sem evidência encontrada nas fontes verificadas. F04 e F05 mostram que ambiente e carregamento influenciam a temperatura, mas não quantificam o efeito no POCO X8 Pro |
| Tempo mínimo de estabilização térmica | Sem evidência encontrada nas fontes verificadas |
| Comparação direta da série sintética semente 42 com série real do app | Sem evidência encontrada nas fontes verificadas |
| Equivalência entre status térmico 2 e throttling confirmado em todos os fabricantes | Sem evidência encontrada nas fontes verificadas |

## 6. Comparação com a nossa solução

| Aspecto | Nossa solução | O que as fontes mostram | Ponto de confronto registrado |
|---|---|---|---|
| Status térmico | Regra 2 do classificador confirma throttling em status 2 ou superior. | F01 define `MODERATE` como código 2 e `LIGHT` como código 1. | A escala existe e foi verificada. Não foi encontrada fonte que a transforme em verdade de referência única para a POC. |
| Desempenho observado | O app mostra temperatura, frequência, uso, status e estado do classificador. Não mede quadros perdidos nem tempo de tarefa. | F03 mede defeitos de taxa de quadros e F04 mede FPS sustentado. | A avaliação da POC pode registrar desempenho como sinal separado, sem alterar a implementação atual. |
| Métricas de detecção | `docs/evidencias/metrica-sintetica.md` registra recall de 100% e taxa de falsos positivos de 2,70% na série semente 42. | F02 recomenda matriz de confusão, precisão, revocação e medidas F beta para dados desbalanceados. F06 aplica matriz de confusão a um modelo térmico de smartphone. | Os números sintéticos são reutilizados sem recálculo. A documentação da POC pode acrescentar precisão e F1 ao lado do recall e da taxa de falsos positivos. |
| Condições de medição | M3 usou um aparelho com USB conectado, bateria morna e sem throttling real. | F04 mostra que capa, bolso e carregamento alteram o regime térmico. F05 relaciona potência, ambiente e carcaça. F06 mostra que a temperatura ambiente muda o instante do throttling. | O protocolo precisa registrar ambiente, alimentação, capa e carga aplicada antes de comparar sessões. |
| Limiares do classificador | 38 °C, 40 °C, 0,90, 0,70 e 70% são parâmetros provisórios em `docs/classificador-throttling.md`. | F03 mostra custo do teto de frequência, F04 mostra efeito do ambiente e F05 mostra relação entre potência e temperatura. F06 e F07 avaliam previsão térmica, não os limiares do nosso classificador. | Não há base nas sete fontes para substituir valores numéricos. Os parâmetros permanecem como estão, sem mudança de implementação. |
| Antecedência do alerta | O detector reage à leitura atual e não projeta temperatura futura. | F06 decide antes de aplicar a carga. F07 prevê a carcaça em janelas de 30 s a 3 min, com queda de acurácia de 97% para 86%. | A POC deve registrar o tempo até o primeiro alerta e a janela observada, sem alterar o detector. |
| Série sintética | Série determinística com 200 leituras, cinco picos e metas internas de 90% e 5%. | F02 trata de avaliação com desbalanceamento, mas não compara série sintética com campo. | A série sintética continua válida para comportamento determinístico. A limitação de campo já está registrada em `docs/evidencias/metrica-sintetica.md`. |

## 7. Recomendações para a POC

As recomendações abaixo são encaminhamentos para decisão do responsável. Elas não mudam código, regras nem testes.

### Manter

- Manter os valores de recall de 100% e taxa de falsos positivos de 2,70% já registrados em `docs/evidencias/metrica-sintetica.md`, sem recálculo e sem nova interpretação estatística.
- Manter a divulgação explícita de que a série sintética valida comportamento determinístico, não eficácia em campo.
- Manter `PowerManager.getCurrentThermalStatus()` como sinal separado, com a versão mínima de API informada, conforme F01.
- Manter os parâmetros atuais do classificador até que exista fonte verificada com valores numéricos aplicáveis ao aparelho e ao cenário.

### Complementar sem alterar a implementação

- Acrescentar matriz de confusão, precisão e F1 ao relatório da POC, mantendo recall e taxa de falsos positivos, conforme F02.
- Registrar um indicador de desempenho observado quando disponível, como quadros perdidos ou tempo de tarefa, conforme F03 e F04.
- Registrar temperatura ambiente declarada, presença de carregador ou USB, uso de capa, posição do aparelho e carga aplicada em cada sessão, conforme F04, F05 e F06.
- Registrar separadamente que a temperatura medida é da bateria, não da carcaça, que é o sinal previsto e discutido por F07.
- Declarar no relatório que o status térmico e o desempenho podem discordar, sem escolher um como verdade absoluta.
- Declarar que o comando `adb shell dumpsys battery set temp 610` não deve ser repetido, por causa do problema P6.

### Testar até a POC de 04/12

Aplicar o protocolo da seção 8 sem alterar o classificador. Se algum teste automatizado falhar, manter a falha visível, registrar esperado e obtido e não usar `@Ignore`.

## 8. Protocolo de avaliação proposto para a POC

Este protocolo é uma proposta operacional. Os itens marcados como sem evidência encontrada não receberam resposta das sete fontes verificadas.

| Item | Proposta | Base | Situação da evidência |
|---|---|---|---|
| Objetivo | Observar o comportamento do detector em cenários controlados e registrar divergências entre sinais, sem declarar verdade única | F01, F02, F03, F04, F05, F06, F07 | Organizado a partir das fontes |
| Sinais a coletar por amostra | Temperatura da bateria, avaliação do detector, status térmico, frequência atual, frequência máxima, teto quando disponível, uso de CPU do próprio processo, estado e motivo do classificador, horário da amostra | Documentos internos e F01 | Organizado a partir da implementação atual |
| Verdade de referência | Registrar em colunas separadas: status térmico 2 ou superior, queda observada de desempenho, frequência efetiva ou teto reduzido. Confrontar as colunas sem transformar uma delas em verdade absoluta | F01, F03, F04, F06 | Composição registrada, sem validação numérica nas fontes |
| Cenário 1 | Repouso com temperatura estabilizada, sem carga e com ambiente registrado | M3, F04, F05, F06 | Tempo de estabilização sem evidência encontrada |
| Cenário 2 | Carga controlada de CPU no próprio aplicativo, com início e fim marcados | M3, F04, F06 | Duração adicional sem evidência encontrada |
| Cenário 3 | Carga combinada de CPU e GPU ou jogo real, com registro de quadros perdidos ou tempo de tarefa quando possível | F03, F04 | Não executado no M3, sem critério numérico nas fontes |
| Cenário 4 | Recuperação após a carga, com temperatura e frequência acompanhadas | M3 | Organizado a partir da evidência interna |
| Aquecimento externo | Não usar `adb shell dumpsys battery set temp 610`. Qualquer aquecimento externo deve ser registrado com método, duração e temperatura ambiente | P6 em M3, F04, F05 | Método alternativo sem evidência verificada nesta R4 |
| Aparelhos | Incluir ao menos um aparelho com teto legível e um com teto bloqueado, se disponíveis | P1 em M3 | Número mínimo de aparelhos sem evidência encontrada |
| Repetições | Repetir cada cenário e guardar todas as séries | F02 trata de avaliação, mas não define número | Número de repetições sem evidência encontrada |
| Métricas | Matriz de confusão, recall, precisão, F1, taxa de falsos positivos e tempo até o primeiro alerta | F02 para as quatro primeiras, F06 para o uso de matriz de confusão e F07 para o efeito do horizonte de previsão | Latência de detecção sem evidência encontrada nas fontes |
| Critério de sucesso | Manter as metas internas da série sintética: recall de pelo menos 90% e falsos positivos de no máximo 5%. Para dados reais, registrar resultados sem emitir veredito nesta entrega | `docs/escopo.md` e `docs/evidencias/metrica-sintetica.md` | Critério real sem evidência encontrada nas fontes |
| Saída esperada | Uma linha por amostra em CSV, capturas de tela dos estados, logs de `adb` quando usado, tabela de matriz de confusão por cenário e lista de divergências entre sinais | M3 e F02 | Organizado a partir das evidências internas |

## 9. Limitações

- Esta revisão usou sete fontes. Nenhuma delas estabelece diretamente um protocolo completo de validação para o detector Hornet.
- Não foi encontrada fonte verificada para latência de detecção, número mínimo de aparelhos, estatística mínima, efeito do USB neste aparelho, tempo de estabilização térmica nem comparação direta entre a série semente 42 e uma série real. Os impactos dessas lacunas no app e na avaliação aparecem na seção 10.
- Fawcett (2006) e Davis e Goadrich (2006) ficaram fora por não terem trecho conferido no canal consultado. Nenhuma das duas entrou nas referências.
- Kim et al. (2021) foi conferido em R2 e não teve PDF duplicado nesta pasta. Bantock et al. (2021) foi conferido na versão aceita pelos autores.
- Srinivasa et al. (2021) tem PDF de 3 páginas arquivado nesta pasta, mas este PDF é um pre-print, não a versão aceitada pelo IEEE.
- Jaiswal et al. (2021) entrou apenas com DOI e resumo conferidos no IEEE Xplore e no OpenAlex. Não há PDF arquivado e o resumo não informa aparelho, tamanho do conjunto de dados nem erro em graus.
- As duas fontes novas avaliam previsão térmica e decisão de overclock, não um detector de throttling com verdade de referência. Elas não fornecem limiares para o classificador Hornet.
- O texto de Bantock et al. foi conferido na versão aceita pelos autores, que pode diferir em detalhes de diagramação da versão publicada.
- Conforme a instrução recebida, esta entrega não emite vereditos de H2, H6 ou da validade do M3. Ela deixa os encaminhamentos registrados para decisão do responsável.

## 10. Ameaças à validade do app e da avaliação

Esta seção registra ameaças à validade identificadas a partir das evidências internas e das fontes verificadas. O objetivo é tornar os riscos explícitos, sem emitir veredito e sem alterar a implementação. Cada linha indica a ameaça, por que ela importa, a evidência ou fonte que a sustenta e uma mitigação possível dentro do protocolo da seção 8.

### 10.1 Validade interna

| Ameaça | Por que importa | Evidência ou fonte | Mitigação possível |
|---|---|---|---|
| Ausência de throttling real no M3 | O detector não foi observado em uma transição real para throttling confirmado no aparelho. | P8 em `docs/evidencias/telemetria-aparelho.md`: status térmico `Nenhum (0)` em todas as amostras reais. | Executar cenários controlados com carga prolongada e registrar status térmico, frequência e desempenho. |
| Salto térmico associado a falso positivo | Um aumento pequeno e rápido pode acionar `PICO` sem indicar throttling sustentado. | P3 em `docs/evidencias/telemetria-aparelho.md`: salto de 32,3 °C para 33,7 °C gerou falso positivo de `PICO`. | Registrar temperatura ambiente, alimentação e série completa de amostras; confrontar `PICO` com sinais de frequência e desempenho. |
| Teto de frequência bloqueado | A regra que depende de teto pode ficar sem observação direta no aparelho. | P1 em `docs/evidencias/telemetria-aparelho.md`: leitura de teto bloqueada por `Permission denied`. | Classificar o aparelho como caso com teto indisponível e analisar as demais regras separadamente. |
| Aquecimento simulado por `adb` encerrou o app | O caso de teste com temperatura injetada não pôde ser concluído com segurança. | P6 em `docs/evidencias/telemetria-aparelho.md`: `adb shell dumpsys battery set temp 610` encerrou o app em duas sessões; CT-47 não foi executado. | Não repetir o comando. Usar carga real controlada ou método alternativo documentado, com risco avaliado antes da execução. |

### 10.2 Validade externa

| Ameaça | Por que importa | Evidência ou fonte | Mitigação possível |
|---|---|---|---|
| Amostra de um único aparelho | O comportamento térmico varia entre fabricantes, modelos e políticas de sistema. | M3 usou apenas um aparelho, Xiaomi POCO X8 Pro com Android 16, seções 8 e 10 de `docs/evidencias/telemetria-aparelho.md`. | Incluir aparelhos com e sem acesso ao teto de frequência, registrando modelo, versão do Android e política térmica observada. |
| Condições específicas de coleta | USB conectado, bateria morna no início e repouso controlado podem não representar uso comum. | M3 em `docs/evidencias/telemetria-aparelho.md`; F04 e F05 mostram influência de ambiente, carregamento e carcaça. | Registrar alimentação, temperatura ambiente, capa, posição do aparelho e estado inicial antes de cada sessão. |
| Cargas não representativas | A ausência de jogo, GPU intensa ou tráfego 5G/mmWave limita a cobertura de cenários reais. | F03 usa defeitos de taxa de quadros; F04 avalia CPU e GPU; F05 trata mmWave. | Incluir cenários de CPU, GPU e recuperação, com indicador de desempenho observado quando disponível. |

### 10.3 Validade de constructo

| Ameaça | Por que importa | Evidência ou fonte | Mitigação possível |
|---|---|---|---|
| Temperatura da bateria como proxy térmico | A bateria pode divergir da temperatura de carcaça ou da pele, que afeta conforto e throttling. | F05 relaciona potência, ambiente e carcaça; F07 prevê temperatura de carcaça em janelas futuras. | Registrar explicitamente que o sensor observado é da bateria e evitar generalizar para temperatura de pele. |
| Status térmico como proxy de verdade | O status do sistema é um sinal útil, mas não equivale sozinho a perda de desempenho observada. | F01 define os códigos térmicos; F03 e F04 medem impacto em desempenho. | Registrar status térmico, desempenho e frequência em colunas separadas, sem verdade única. |
| Uso de CPU do próprio processo | O uso medido não representa a carga global nem a pressão térmica de outros processos. | Limitação registrada em `docs/validacao/uso-cpu.md` e na decisão de `go com plano B`. | Tratar o uso de CPU como sinal suplementar e não como medida de carga total do sistema. |
| Detector reativo sem previsão | O classificador avalia a leitura atual e pode não antecipar aquecimento iminente. | F07 mostra previsão de carcaça com acurácia de 97%, 94% e 86% para 30 s, 1 min e 3 min. | Registrar tempo até o primeiro alerta e comparar com eventos observados, sem transformar o detector em preditor. |

### 10.4 Validade de conclusão estatística

| Ameaça | Por que importa | Evidência ou fonte | Mitigação possível |
|---|---|---|---|
| Poucas observações reais | Sem repetições suficientes, variações aleatórias podem ser confundidas com efeito do detector. | M3 tem uma coleta real em um único aparelho; não há número de repetições definido nas fontes verificadas. | Repetir cada cenário, guardar séries completas e reportar contagens por cenário. |
| Classe rara e desbalanceamento | Em dados desbalanceados, acurácia pode parecer alta mesmo com detecção ruim da classe positiva. | F02 mostra que precisão e revocação são mais informativas que ROC em desbalanceamento. | Reportar matriz de confusão, recall, precisão, F1 e taxa de falsos positivos. |
| Série sintética limitada ao comportamento determinístico | O bom resultado na semente 42 não garante desempenho em campo. | `docs/evidencias/metrica-sintetica.md`: recall de 100% e falsos positivos de 2,70% em 200 leituras e cinco picos. | Manter a série sintética como teste de comportamento e separar explicitamente qualquer conclusão de campo. |
| Ausência de parâmetros estatísticos definidos | Sem latência alvo, tamanho mínimo de amostra e tempo de estabilização, a comparação entre sessões fica frágil. | Lacunas registradas na seção 9; F02 e F06 não definem latência, amostra mínima nem tempo de estabilização para o nosso caso. | Declarar essas lacunas no relatório da POC e evitar inferência além dos dados coletados. |

O registro dessas ameaças não substitui os vereditos de H2, H6 e da validade do M3, que permanecem com o responsável.

## 11. Referências, ABNT NBR 6023

- ANDROID DEVELOPERS. **PowerManager**. Android API Reference. [S. l.]: Google, [s.d.]. Disponível em: https://developer.android.com/reference/android/os/PowerManager. Acesso em: 30 nov. 2026. Documentação oficial online, sem PDF arquivado nesta pasta.
- BANTOCK, James R. B.; AL-HASHIMI, Bashir M.; MERRETT, Geoff V. Mitigating interactive performance degradation from mobile device thermal throttling. **IEEE Embedded Systems Letters**, v. 13, n. 1, p. 5-8, 2021. DOI: https://doi.org/10.1109/les.2020.2991327. Acesso em: 30 nov. 2026. Versão aceita pelos autores (repositório da University of Southampton) salva em `docs/pesquisa/fontes/R4/Bantock2021-throttling-interativo.pdf`.
- JAISWAL, Aditi; AMJAD, Zeeshan; JHA, Suraj; SAHNI, Nikhil; VAISAKH PUNNEKKATTU CHIRAYIL S B; NAIR, Renju C. Accurate device temperature forecasting using recurrent neural network for smartphone thermal management. In: INTERNATIONAL JOINT CONFERENCE ON NEURAL NETWORKS (IJCNN), 2021, Shenzhen. **Proceedings [...].** [S. l.]: IEEE, 2021. p. 1-8. DOI: https://doi.org/10.1109/IJCNN52387.2021.9533732. Acesso em: 1 dez. 2026. Acesso conferido por metadados e resumo, sem PDF arquivado nesta pasta.
- KIM, Seyeon; BIN, Kyungmin; HA, Sangtae; LEE, Kyunghan; CHONG, Song. zTT: learning-based DVFS with zero thermal throttling for mobile devices. In: ANNUAL INTERNATIONAL CONFERENCE ON MOBILE SYSTEMS, APPLICATIONS, AND SERVICES, 19., 2021, Virtual, WI, USA. **Proceedings [...].** New York: ACM, 2021. p. 41-53. DOI: https://doi.org/10.1145/3458864.3468161. Acesso em: 30 nov. 2026. PDF de acesso aberto arquivado em `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf`, sem duplicação em R4.
- PU, Henglin; WU, Xingqi. Investigating skin temperature-based overheating in mmWave smartphones power and thermal models for optimal non-throttling performance. **arXiv preprint arXiv:2304.06512**, 2023. DOI: https://doi.org/10.48550/arXiv.2304.06512. Disponível em: https://arxiv.org/abs/2304.06512. Acesso em: 30 nov. 2026. PDF de acesso aberto salvo em `docs/pesquisa/fontes/R1/Pu2023-superficie.pdf`.
- SAITO, Takaya; REHMSMEIER, Marc. The precision-recall plot is more informative than the ROC plot when evaluating binary classifiers on imbalanced datasets. **PLOS ONE**, v. 10, n. 3, e0118432, 2015. DOI: https://doi.org/10.1371/journal.pone.0118432. Acesso em: 30 nov. 2026. PDF de acesso aberto salvo em `docs/pesquisa/fontes/R4/Saito2015-precision-recall.pdf`.
- SRINIVASA, Guru Prasad; WERNER, David; HEMPSTEAD, Mark; CHALLEN, Geoffrey. Thermal-aware overclocking for smartphones. In: IEEE INTERNATIONAL SYMPOSIUM ON PERFORMANCE ANALYSIS OF SYSTEMS AND SOFTWARE (ISPASS), 2021, Stony Brook. **Proceedings [...].** [S. l.]: IEEE, 2021. p. 220-222. DOI: https://doi.org/10.1109/ISPASS51385.2021.00039. Acesso em: 1 dez. 2026. PDF de 3 páginas arquivado em `docs/pesquisa/fontes/R4/Srinivasa2021-thermal-prediction.pdf`.
