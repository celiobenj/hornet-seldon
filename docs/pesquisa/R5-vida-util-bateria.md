# R5: Previsão de vida útil da bateria

Entrega da tarefa R5 ([issue #68](https://github.com/celiobenj/hornet-seldon/issues/68)), executada conforme o guia comum da pesquisa ([issue #63](https://github.com/celiobenj/hornet-seldon/issues/63)). Responsável: Marcelo Almeida. Revisor: Célio.

Este documento responde à pergunta de H7 sobre a viabilidade de estimar ou prever o estado de saúde (SoH) e a vida útil restante (RUL) de uma bateria em uma POC Android sem root. A revisão usa seis fontes acadêmicas verificadas e quatro fontes oficiais do Android, todas com DOI ou URL conferidos em 02/12/2026. O texto separa o que foi efetivamente citado das fontes do veredito preliminar do responsável. O veredito não é uma conclusão fechada e não altera código, limiares, testes ou a implementação atual.

**Veredito preliminar de H7:** H7 fica **parcialmente apoiada**. A classificação é **viável com restrições, como trabalho futuro**, não como entrega da POC de 04/12. Existe evidência de que tensão, temperatura e histórico de uso carregam informação sobre o envelhecimento da bateria, inclusive em aparelhos móveis. Não existe evidência de que o app atual, que lê apenas a temperatura da bateria e não mantém histórico de longo prazo nem possui uma medida de capacidade de referência, consiga estimar SoH ou RUL com erro conhecido. O bloqueio principal não é a falta de root: é a falta de sinais completos, de persistência, de rótulos de capacidade e de dados de campo por tempo suficiente.

Para a entrega de 04/12/2026, a recomendação é **não apresentar SoH ou RUL como funcionalidade da POC**. O tema entra como trabalho futuro no artigo ([issue #81](https://github.com/celiobenj/hornet-seldon/issues/81)) e na apresentação ([issue #82](https://github.com/celiobenj/hornet-seldon/issues/82)), com os requisitos mínimos de dados descritos na seção 12.

## 1. Pergunta e escopo

**Pergunta em português:** é viável, em uma POC Android sem root, estimar ou prever a vida útil da bateria, incluindo estado de saúde e ciclos restantes, a partir dos sinais que o app consegue ler? O que faltaria e que papel a temperatura e o tempo em temperatura alta teriam?

**Pergunta em inglês:** is it feasible, in a non-rooted Android proof of concept, to estimate or predict battery state of health and remaining useful life from signals available to an ordinary app? What would be missing, and what role would temperature and time at high temperature play?

**Escopo:** definições de SoH, RUL, ciclos, perda de capacidade e perda de potência; mecanismos de degradação de íon-lítio e efeito da temperatura e do estado de carga; métodos de estimação e dados exigidos; o que o Android expõe a um app comum; o que o app Hornet já coleta; requisitos mínimos para uma POC futura. A hipótese tratada é H7. As hipóteses H1 a H6 ficam com R1, R2, R3 e R4.

**Fora do escopo:** implementar coleta, criar modelo, calibrar limiares, alterar o classificador ou prometer uma estimativa com precisão numérica. Este documento é uma revisão de viabilidade.

## 2. Método de busca

**Data da busca e da conferência:** 02/12/2026.

**Bases e canais consultados:** Crossref, OpenAlex, IEEE Xplore, ACM Digital Library, Nature Energy, IOPscience, Android Developers e Android Open Source Project (AOSP). A localização efetiva dos textos completos foi feita por DOI, por repositórios de acesso aberto e pelas páginas oficiais das editoras. Não foi usada uma base paga sem texto conferido.

**Palavras-chave em português:** estado de saúde da bateria, vida útil restante, previsão de vida útil, bateria de íon-lítio, envelhecimento, perda de capacidade, contagem de ciclos, contagem de coulombs, temperatura, estado de carga, Android, aparelho móvel, sem root.

**Palavras-chave em inglês:** state of health, remaining useful life, battery health, cycle life prediction, lithium-ion battery, aging, capacity fade, power fade, coulomb counting, cycle counting, state of charge, temperature, smartphone, mobile device, Android, BatteryManager.

**Strings registradas para a triagem:**

| ID | String |
|---|---|
| S1 | `("state of health" OR "remaining useful life") AND "lithium-ion" AND (estimation OR prediction) AND (smartphone OR mobile)` |
| S2 | `("battery state of health" OR "battery health") AND ("Android" OR "mobile device") AND (voltage OR temperature OR "coulomb counting")` |
| S3 | `("battery aging" OR "battery ageing" OR "capacity fade") AND (temperature OR "state of charge") AND "lithium-ion"` |
| S4 | `("cycle life prediction" OR "early cycle") AND ("machine learning" OR "data-driven") AND "lithium-ion"` |
| S5 | `site:developer.android.com BatteryManager EXTRA_CYCLE_COUNT BATTERY_PROPERTY_CHARGE_COUNTER` |
| S6 | `site:android.googlesource.com BatteryService EXTRA_CYCLE_COUNT HealthInfo batteryCycleCount` |
| S7 | `("state of health" OR "remaining useful life") AND ("mobile phone" OR smartphone) AND battery` |

A string S1 é a string de exemplo indicada na issue #68. As demais foram registradas para cobrir documentação de API, mecanismos de degradação e dados de aparelhos móveis.

**Filtros aplicados:** prioridade para trabalhos de 2017 a 2026; texto em inglês ou português; inclusão somente de fonte com DOI ou URL que abre e conteúdo efetivamente conferido; exclusão de fonte obtida apenas por citação secundária; exclusão de fonte cujo texto completo não estava acessível para conferência.

**Critérios de inclusão:** DOI ou URL verificável; resumo, método e resultados conferidos; relação direta com SoH, RUL, envelhecimento, sinais de bateria em aparelho móvel ou documentação oficial do Android; disponibilidade de PDF de acesso aberto ou documentação pública.

**Critérios de exclusão:** DOI que não resolve; texto completo inacessível; artigo que trata apenas de outro tema; fonte sem trecho conferido; resultado de célula ou de sistema de armazenamento que não permita separar o que se aplica a smartphone.

**Fonte descartada e motivo:** o DOI `10.1038/s41560-019-0355-3` foi testado para Severson et al. (2019) e retornou 404. O DOI correto, confirmado no PDF e no Crossref, é `10.1038/s41560-019-0356-8`, que foi usado neste documento.

## 3. Definições e métricas

### 3.1 Estado de carga não é estado de saúde

**Estado de carga (SoC)** é a fração de carga disponível no momento, normalmente expressa em percentual. O Android expõe uma aproximação de SoC em `BATTERY_PROPERTY_CAPACITY`, descrita como "remaining battery capacity as an integer percentage of total capacity" (ANDROID DEVELOPERS, [s.d.]a). Essa porcentagem não informa quanto da capacidade original a bateria perdeu.

**Estado de saúde (SoH)** é uma medida relativa ao estado de início de vida da bateria. Ntuk, Tafti e Moghadam (2026) explicam que o SoH raramente é medido diretamente e costuma ser estimado por proxies, sendo os mais comuns a capacidade utilizável e a resistência interna. A capacidade utilizável se relaciona com a perda de energia; a resistência interna se relaciona com a perda de potência.

Uma definição operacional usual é:

`SoH_capacidade = capacidade_utilizável_atual / capacidade_utilizável_inicial * 100%`

Essa razão depende de qual capacidade é usada como referência. Ntuk, Tafti e Moghadam (2026) definem o SoH em relação ao início da vida, não a um número universal de fábrica. Isso importa porque a capacidade inicial de uma célula ou de um aparelho pode não coincidir com a capacidade nominal anunciada.

### 3.2 Fim de vida e RUL

**Fim de vida (EoL)** é o ponto em que a bateria deixa de atender ao requisito de aplicação. Ntuk, Tafti e Moghadam (2026) registram que o critério mais comum é 80% da capacidade inicial, mas que o limiar depende da aplicação e que alguns sistemas usam critério de resistência ou de potência. Severson et al. (2019) também adotam 80% da capacidade nominal como definição de EoL para as células LFP estudadas.

**Vida útil restante (RUL)** é o número de ciclos ou o tempo de operação até o critério de EoL. Ntuk, Tafti e Moghadam (2026) definem RUL como o número de ciclos ou o tempo restante até a tendência de capacidade cruzar o limiar de EoL.

Consequência para a POC: não existe "RUL" sem uma definição explícita de EoL. Dizer que a bateria tem "80% de saúde" ou "500 ciclos restantes" exige uma referência de capacidade, um critério de fim de vida e uma incerteza declarada.

### 3.3 Ciclos, perda de capacidade e perda de potência

**Ciclo** é uma sequência de carga e descarga. A contagem bruta de ciclos é uma medida de uso, não uma medida direta de saúde. Ntuk, Tafti e Moghadam (2026) listam temperatura, taxas de carga e descarga, profundidade de descarga, padrões de repouso e variação de fabricação como fatores que alteram o envelhecimento. Dois aparelhos com o mesmo número de ciclos podem ter degradações diferentes se um deles operou mais quente, com maior profundidade de descarga ou com picos de corrente maiores.

**Perda de capacidade** reduz o tempo de operação por carga. **Perda de potência** aumenta a resistência interna e pode reduzir a capacidade de fornecer picos de corrente, provocando desligamentos mesmo com carga restante. Ntuk, Tafti e Moghadam (2026) tratam os dois proxies como complementares, não equivalentes. He et al. (2017) relatam que usuários observaram desligamentos com 10% a 30% de carga restante, o que ilustra a diferença entre "percentual na tela" e capacidade efetivamente entregue.

## 4. Mecanismos de degradação e efeito da temperatura e do SOC

### 4.1 Mecanismos citados

Ntuk, Tafti e Moghadam (2026) resumem mecanismos de falha de baterias de íon-lítio e destacam que o envelhecimento depende do uso. A revisão não oferece um modelo único para smartphone, mas organiza o problema: o BMS de bordo costuma medir tensão, corrente e temperatura; a capacidade e a impedância, que são medidas mais fortes de saúde, exigem ensaios controlados e são difíceis de obter com frequência em campo.

Nan et al. (2026) tratam a temperatura como estresse acelerador e descrevem dois lados:

- temperaturas excessivamente altas podem agravar a decomposição da interface sólido-eletrólito (SEI) e gerar gás;
- temperaturas excessivamente baixas podem provocar deposição de lítio (lithium plating), reversível ou irreversível, e até formação de dendritos.

Os autores estudaram células LFP prismáticas de 280 Ah, com faixa de teste de -20 °C a 85 °C, e propuseram um modelo de dependência da taxa de perda de capacidade com a temperatura baseado na equação de Arrhenius. O resultado é evidência de que a temperatura altera a cinética de degradação, não uma prova de que a temperatura da bateria de um smartphone permita calcular SoH sozinha.

### 4.2 Efeito da temperatura

A temperatura aparece em três papéis distintos:

1. **Acelerador de degradação:** a taxa de perda de capacidade depende da temperatura, como no modelo de Arrhenius usado por Nan et al. (2026).
2. **Indicador de estresse instantâneo:** picos de corrente e aquecimento acompanham o uso de apps. Ali, Khan e Pecht (2020) mediram temperatura de bateria acima de 43 °C em uso de Snapchat, TikTok e Facebook Messenger em um Motorola Droid Turbo, contra valores menores em outros apps e em carga.
3. **Sinal disponível ao app:** a temperatura da bateria é lida por `BatteryManager.EXTRA_TEMPERATURE`, em décimos de grau Celsius, e está disponível desde a API 5 (ANDROID DEVELOPERS, [s.d.]a; ANDROID OPEN SOURCE PROJECT, [s.d.]a).

O que a temperatura **não** faz sozinha: separar perda de capacidade de perda de potência, informar a capacidade inicial, dizer quantos ciclos completos a bateria já teve ou fornecer um rótulo de SoH. O histórico de temperatura pode ser uma covariável de envelhecimento, mas as fontes consultadas não oferecem uma equação validada para converter "horas acima de 40 °C" em perda de capacidade de um smartphone.

### 4.3 Efeito do estado de carga e da profundidade de descarga

Ntuk, Tafti e Moghadam (2026) incluem a profundidade de descarga e a janela de SOC entre os estressores que alteram o envelhecimento. Nan et al. (2026) também citam a janela de SOC como condição de estresse em ensaios acelerados. As fontes não fornecem um limite universal de SOC para smartphone, nem uma curva de dano aplicável a todas as químicas e fabricantes.

Para a POC, isso significa que registrar apenas "temperatura alta" é insuficiente para atribuir envelhecimento. Seria necessário registrar também o tempo em cada faixa de SOC, a profundidade das descargas e os ciclos equivalentes, se o objetivo fosse modelar degradação. O app atual não coleta esses dados.

### 4.4 Interação entre temperatura, corrente e uso

Ali, Khan e Pecht (2020) mostram que o perfil de descarga depende do app e do hardware. Em dois aparelhos, os autores observaram correntes médias e picos diferentes para WhatsApp, Facebook, Facebook Messenger, Instagram, Snapchat e TikTok. No Motorola Droid Turbo, Snapchat teve corrente média de 967 mA e temperatura subindo até 45 °C; no Vivo V9, o mesmo tipo de uso teve valores menores. Os autores também registram que picos acima de 0,6C foram observados no Motorola, enquanto no Vivo os picos ficaram abaixo de 0,5C.

Esse resultado reforça que a degradação não depende apenas do tempo de uso, mas do padrão de corrente e da temperatura. Também explica por que uma contagem simples de horas de tela não substitui uma medida de saúde.

## 5. Métodos de estimação e dados exigidos

| Método | O que estima | Dados exigidos | O que o app atual tem | Limitação principal | Fonte |
|---|---|---|---|---|---|
| Contagem de coulombs | Carga que entra ou sai da bateria; base para capacidade e SoC | Corrente contínua e calibrada, integração no tempo, pontos de referência | Não lê corrente | A corrente do PMIC pode faltar, ter baixa resolução ou ser média; a taxa de amostragem altera o erro | He et al. (2017); Ali, Khan e Pecht (2020) |
| Contagem de ciclos | Uso acumulado, não saúde | Definição de ciclo, histórico de carga e descarga, contador confiável | Não lê ciclos | A contagem não registra profundidade, C-rate nem temperatura; a API é recente e depende do aparelho | Android Developers ([s.d.]a); Ntuk, Tafti e Moghadam (2026) |
| Modelo empírico com Arrhenius | Taxa de perda de capacidade em função da temperatura | Temperatura, tempo, dados de envelhecimento acelerado, energia de ativação | Só temperatura, sem histórico | O modelo foi ajustado para células LFP de 280 Ah, não para smartphone | Nan et al. (2026) |
| Regressão ou aprendizado de máquina com curvas de tensão | Vida em ciclos ou classe de vida | Curvas de tensão de ciclos iniciais, rótulo de vida útil, mesmas condições de operação | Não lê tensão nem corrente | Exige dados de laboratório e rótulos de EoL; a generalização para outro aparelho não é automática | Severson et al. (2019) |
| Impressão digital de tensão em relaxamento (V-BASH) | SoH por capacidade | Tensão durante repouso após carga, longo período em 100%, treinamento por modelo, verdade de referência | Só temperatura | Depende de longos períodos de carga e repouso; precisa de calibração e de uma referência de capacidade | He et al. (2017) |
| Rede neural com restrições físicas | SoC, não SoH | Tensão, corrente, temperatura, idade, capacidade e resistência | Só temperatura | O artigo estima SoC; SoH e RUL são trabalho futuro declarado | Isa et al. (2026) |

### 5.1 Contagem de coulombs

A contagem de coulombs integra a corrente ao longo do tempo. He et al. (2017) explicam que essa é a base tradicional de estimativa de capacidade, mas que nem todos os PMICs de aparelhos móveis oferecem sensoriamento de corrente. Mesmo quando oferecem, a leitura pode ter baixa precisão e baixa frequência. Os autores relatam que a taxa de amostragem insuficiente causou erros de até 47% na contagem de coulombs em seus experimentos.

Ali, Khan e Pecht (2020) mediram a granularidade de sete fabricantes Android. Todos aceitaram o APK, mas a maioria não forneceu dados de alta granularidade. Em um Google Pixel 2, o perfil de corrente foi médio a cada 2 s e o perfil de tensão e temperatura a cada 15 s. Em um Samsung J7, não foi observada mudança de corrente com a operação do app. Isso mostra que a existência da API não garante a qualidade necessária para integrar corrente.

### 5.2 Contagem de ciclos

A contagem de ciclos informa uso acumulado, mas não informa diretamente quanta capacidade foi perdida. Ntuk, Tafti e Moghadam (2026) mostram que o envelhecimento depende de profundidade de descarga, C-rate, temperatura e repouso. Um contador que soma ciclos completos pode subestimar o dano de muitos ciclos parciais ou de picos de corrente.

No Android, `EXTRA_CYCLE_COUNT` foi adicionado na API 34 (ANDROID DEVELOPERS, [s.d.]a). O AOSP encaminha o campo `HealthInfo.batteryCycleCount` para esse extra (ANDROID OPEN SOURCE PROJECT, [s.d.]b). A existência da constante não foi tratada como prova de que todo aparelho fornece um valor significativo. A disponibilidade precisa ser testada no aparelho e no fabricante alvo.

### 5.3 Modelos empíricos e Arrhenius

Nan et al. (2026) usaram ensaios acelerados em células LFP prismáticas de 280 Ah, de -20 °C a 85 °C, e ajustaram um modelo de taxa de perda de capacidade com dependência de Arrhenius. O estudo valida a extrapolação de vida em 25 °C a partir de três meses de dados acelerados, mas em células grandes de 280 Ah. O artigo não mede smartphone, não usa Android e não fornece um modelo pronto para a bateria de um telefone.

O valor para a nossa discussão é conceitual: a temperatura entra na taxa de degradação de forma não linear e dependente de mecanismo. Um limiar fixo de "40 °C" pode ser útil para conforto térmico, mas não é uma taxa de envelhecimento.

### 5.4 Aprendizado de máquina com curvas de ciclo

Severson et al. (2019) usaram 124 células comerciais LFP/graphite, com vida em ciclos entre 150 e 2.300, submetidas a 72 condições de carga rápida em câmara a 30 °C. A partir de curvas de tensão de descarga dos primeiros ciclos, os autores previram vida em ciclos com 9,1% de erro de teste usando os primeiros 100 ciclos e 4,9% de erro usando os primeiros 5 ciclos para classificar em dois grupos, conforme o resumo publicado. A seção de resultados relata cerca de 15% de erro no conjunto de teste primário e 11% no secundário para o modelo só com curvas de descarga; no modelo completo, com outros recursos, o erro cai para 7,5% no primário (excluindo uma célula anômala) e 10,7% no secundário. O resumo e a conclusão destacam 9,1% como o erro do melhor modelo de regressão com os primeiros 100 ciclos.

Esse é o resultado mais forte de "predição antes da degradação" entre as fontes, mas o contexto é de laboratório. Os autores mediram tensão, corrente, temperatura da carcaça e resistência interna durante a ciclagem, com equipamento de bancada e EoL conhecido. Um smartphone em uso não fornece 100 ciclos completos controlados, nem a mesma curva de descarga a 4C, nem a capacidade de referência por ciclo.

### 5.5 V-BASH: tensão de relaxamento em aparelhos móveis

He et al. (2017) propuseram o V-BASH, que estima SoH usando apenas a tensão durante o relaxamento após a carga. O método foi guiado por 2.781 traços de tensão coletados em 26 testes de ciclagem com 19 baterias de aparelhos móveis, além de 976 casos de carga de 7 usuários ao longo de 1 a 3 meses. Os autores relatam erro menor que 6% na estimativa de SoH em experimentos de laboratório e testes de campo.

O detalhe crítico é o protocolo. O V-BASH depende de a bateria ficar em 100% e em repouso por tempo suficiente após a carga, com o carregador ainda conectado e o aparelho em uso leve. No teste de campo, os autores usaram um coletor de tensão via arquivo do sistema porque o `BatteryManager` entregou apenas 158 leituras de tensão em 790 minutos em um Galaxy S5, o que era insuficiente para o método. Também foi necessário medir a capacidade real com um testador de bateria e baterias removíveis para obter a verdade de referência.

Esse é o principal indício de que **não é o root que impede a estimativa**. O impedimento é o protocolo de coleta, a frequência de tensão, a necessidade de repouso prolongado e a existência de uma referência de capacidade. O artigo é de 2017 e foi validado em aparelhos daquela geração. Não foi verificado no POCO X8 Pro com Android 16.

### 5.6 Rede neural com restrições físicas

Isa et al. (2026) propõem uma rede LSTM com hiperrede e restrições físicas para estimar **estado de carga (SoC)**, não estado de saúde. O modelo usa tensão, corrente, temperatura e um parâmetro de idade com quatro componentes, foi avaliado no conjunto LG HG2 da McMaster University, com temperaturas de -20 °C a 40 °C, e obteve RMSE médio de 0,516%.

O artigo é útil para mostrar que tensão, corrente e temperatura podem alimentar modelos com restrições físicas e que o envelhecimento pode ser incorporado como contexto. Não é evidência de que o nosso app consiga estimar SoH ou RUL. Os próprios autores listam SoH e RUL como extensão futura e citam dispositivos portáteis como aplicação possível, não como resultado entregue.

## 6. O que o Android expõe

### 6.1 Sinais do `BatteryManager`

A tabela abaixo registra o que a referência pública do Android documenta. Os níveis de API foram conferidos na página oficial em 02/12/2026.

| Sinal | Constante ou método | API | Unidade ou significado | Observação |
|---|---|---|---|---|
| Nível atual | `EXTRA_LEVEL` | 5 | Inteiro de 0 a `EXTRA_SCALE` | Vem do broadcast `ACTION_BATTERY_CHANGED` |
| Escala do nível | `EXTRA_SCALE` | 5 | Máximo do nível | Usado para converter o nível em fração |
| Tensão | `EXTRA_VOLTAGE` | 5 | Milivolts, conforme o AOSP | Pode chegar com baixa frequência |
| Temperatura | `EXTRA_TEMPERATURE` | 5 | Décimos de grau Celsius | O app já usa esse sinal |
| Saúde | `EXTRA_HEALTH` | 5 | Constante categórica | Não é percentual de SoH |
| Contagem de ciclos | `EXTRA_CYCLE_COUNT` | 34 | Inteiro de ciclos | Depende do aparelho e do HAL de saúde |
| Status de carga | `EXTRA_CHARGING_STATUS` | 34 | Estado de carga do sistema | Não é SoH |
| Nível de capacidade | `EXTRA_CAPACITY_LEVEL` | 36 | Categoria operacional | Não é razão de capacidade de projeto |
| Carga restante | `BATTERY_PROPERTY_CHARGE_COUNTER` | 21 | Microampère-hora | Carga no momento, não capacidade de projeto |
| Percentual de carga | `BATTERY_PROPERTY_CAPACITY` | 21 | Percentual inteiro | É SoC, não SoH |
| Corrente instantânea | `BATTERY_PROPERTY_CURRENT_NOW` | 21 | Microampère | Positiva entrando, negativa saindo |
| Corrente média | `BATTERY_PROPERTY_CURRENT_AVERAGE` | 21 | Microampère | O período depende do medidor de carga |
| Energia restante | `BATTERY_PROPERTY_ENERGY_COUNTER` | 21 | Nanowatt-hora | Não é capacidade de projeto |
| Status da bateria | `BATTERY_PROPERTY_STATUS` | 26 | Constante de status | Carregando, descarregando, cheia etc. |

Fontes: ANDROID DEVELOPERS ([s.d.]a) para as constantes, níveis de API e semântica; ANDROID OPEN SOURCE PROJECT ([s.d.]b) para o envio de `EXTRA_CYCLE_COUNT`, `EXTRA_CHARGING_STATUS` e `EXTRA_CAPACITY_LEVEL` a partir de `HealthInfo`.

### 6.2 O que a API não entrega

A referência pública lista as propriedades `BATTERY_PROPERTY_*` e não oferece uma propriedade de capacidade de projeto nem um percentual de SoH. O AOSP mantém o campo `batteryFullChargeDesignCapacityUah` em `HealthInfo`, descrito como capacidade de projeto estimada em microampère-hora (ANDROID OPEN SOURCE PROJECT, [s.d.]a), mas esse campo não aparece como API pública do `BatteryManager`. A existência no AOSP não foi tratada como acesso disponível ao app comum.

`EXTRA_HEALTH` retorna uma constante categórica, como boa, sobreaquecida, morta, sobretensão, falha não especificada ou fria (ANDROID DEVELOPERS, [s.d.]a). He et al. (2017) já registravam que o Android informava saúde apenas como boa ou morta e que aparelhos apareciam em "boa saúde" mesmo com até 45% de perda de capacidade. A referência atual tem mais categorias, mas continua sem percentual.

`EXTRA_CAPACITY_LEVEL` é ainda mais fácil de confundir. A documentação descreve níveis operacionais, como crítico, baixo, normal, alto e cheio, e não uma razão entre capacidade atual e capacidade de projeto (ANDROID DEVELOPERS, [s.d.]a). Não serve como SoH.

### 6.3 Valores de erro e ausência de suporte

O contrato de `getIntProperty(int)` prevê retorno `0` quando o `targetSdkVersion` é menor que P e `Integer.MIN_VALUE` quando é maior ou igual a P, se a propriedade não for suportada ou houver erro. `getLongProperty(int)` retorna `Long.MIN_VALUE` quando a plataforma não fornece a propriedade. `getStringProperty(int)` retorna `null` quando não há suporte (ANDROID DEVELOPERS, [s.d.]a).

Isso obriga qualquer coleta futura a tratar ausência de suporte como ausência, não como zero. O app atual já faz isso para a temperatura, ao descartar `Int.MIN_VALUE` em `BatteryTemperatureSource.kt`. O mesmo cuidado teria de ser aplicado a corrente, contador de carga, ciclos e capacidade.

### 6.4 Disponibilidade por fabricante

A documentação pública define a constante e o nível de API, mas não foi encontrada garantia de que todo fabricante forneça um valor significativo para todos os sinais. O próprio contrato de `getIntProperty` e `getLongProperty` prevê propriedade não suportada. Para `EXTRA_CYCLE_COUNT`, a documentação diz apenas que é um valor inteiro de contagem de ciclos; o AOSP mostra que o valor vem do HAL de saúde. A conclusão prática é que a disponibilidade precisa ser medida no aparelho, não presumida a partir da versão do Android.

O CDD do Android 14 não foi usado como prova de disponibilidade. A ausência de uma exigência de contagem de ciclos no documento consultado não foi convertida em garantia de que o campo exista ou falte em todos os aparelhos.

### 6.5 Frequência e forma de entrega

`ACTION_BATTERY_CHANGED` é um broadcast sticky, criado na API 1. Ele não pode ser recebido por componentes declarados no manifesto, apenas por registro explícito com `Context.registerReceiver()` (ANDROID DEVELOPERS, [s.d.]b). O app atual já usa esse caminho em `BatteryTemperatureSource.kt`.

A frequência não é garantida. He et al. (2017) mediram apenas 158 leituras de tensão via `BatteryManager` em 790 minutos em um Galaxy S5. No POCO X8 Pro, a evidência interna registra que a temperatura da tela ficou em 37,3 °C por 30 amostras enquanto o `dumpsys battery` já indicava 36,5 °C, problema P2 de `docs/evidencias/telemetria-aparelho.md`. Para estimar SoH por relaxamento, essa frequência é um problema; para monitorar tendência térmica, pode ser suficiente.

## 7. O que o nosso app já tem

O app atual lê a temperatura da bateria em `BatteryTemperatureSource.kt`, por `EXTRA_TEMPERATURE`, e monta uma `AmostraTelemetria` com instante, temperatura, frequência atual, frequência máxima, teto de frequência, uso de CPU do processo e status térmico em `TelemetriaAndroidSource.kt`. A temperatura é o único sinal obrigatório; os demais podem ser nulos.

O app **não lê** nível de bateria, tensão, corrente, contador de carga, contagem de ciclos, `EXTRA_HEALTH` ou `EXTRA_CAPACITY_LEVEL`. Também não foi localizado armazenamento persistente com Room, DataStore, SharedPreferences ou escrita em arquivo no código consultado. As amostras são usadas pela interface e pelo classificador em memória.

A evidência real disponível é curta e de um aparelho. `docs/evidencias/telemetria-aparelho.md` registra uma sessão no POCO X8 Pro com Android 16, USB conectado, bateria em 61% e temperatura entre 36,3 °C e 37,3 °C, sem throttling real. Há também o problema P2, de atualização da temperatura em saltos, e o problema P6, em que `adb shell dumpsys battery set temp 610` encerrou o app.

Com esse conjunto, o app consegue dizer "a bateria esteve quente por alguns minutos". Não consegue dizer "a bateria perdeu 12% de capacidade" nem "restam 400 ciclos". A distância entre as duas coisas é o objeto da seção 12.

## 8. Fichamento das fontes

### Fonte F01: He et al., 2017

- **Título:** Battery State-of-Health Estimation for Mobile Devices.
- **Autores:** Liang He, Eugene Kim, Kang G. Shin, Guozhu Meng e Tian He.
- **Ano:** 2017.
- **Tipo e acesso:** artigo revisado por pares, ACM/IEEE International Conference on Cyber-Physical Systems (ICCPS 2017), p. 51 a 60. PDF de acesso aberto arquivado para conferência.
- **DOI:** https://doi.org/10.1145/3055004.3055018
- **Arquivo no repositório:** `docs/pesquisa/fontes/R5/He2017-mobile-soh.pdf`.
- **Problema:** estimar SoH em aparelhos móveis comerciais, nos quais o sensoriamento de corrente é limitado e o Android não fornece um percentual de saúde.
- **Método:** V-BASH, baseado na tensão de relaxamento após a carga. Foram coletados 2.781 traços de tensão em 26 testes de ciclagem com 19 baterias, além de 976 casos de carga de 7 usuários por 1 a 3 meses. A avaliação incluiu laboratório e testes de campo em aparelhos Android, com capacidade medida por testador de bateria.
- **Resultado:** erro menor que 6% na estimativa de SoH. Nos três aparelhos de campo, os erros relatados foram -2,9%, -5,2% e -6,0%. O artigo relata que o Android indicava saúde boa mesmo com até 45% de perda de capacidade.
- **O que faltou resolver:** o método depende de longos períodos em 100% e em repouso, de treinamento por modelo de aparelho e de uma medida externa de capacidade. A coleta de tensão no teste de campo usou arquivo do sistema, porque o broadcast do `BatteryManager` era pouco frequente. Não foi validado em Android 16 nem em aparelho com bateria não removível.
- **O que aproveitamos:** é a evidência mais direta de que tensão, sem root, pode carregar informação de SoH em aparelho móvel, desde que o protocolo de coleta e a referência existam.
- **Trecho conferido:** "2,781 empirically collected relaxing voltage traces with 19 mobile device batteries" e "showing a <6% error in SoH estimation".

### Fonte F02: Ali, Khan e Pecht, 2020

- **Título:** Evaluation of Li-Based Battery Current, Voltage, and Temperature Profiles for In-Service Mobile Phones.
- **Autores:** Hayder Ali, Hassan Abbas Khan e Michael G. Pecht.
- **Ano:** 2020.
- **Tipo e acesso:** artigo revisado por pares, IEEE Access, v. 8, p. 73665 a 73676, licença CC BY 4.0.
- **DOI:** https://doi.org/10.1109/ACCESS.2020.2988728
- **Arquivo no repositório:** `docs/pesquisa/fontes/R5/Ali2020-mobile-profiles.pdf`.
- **Problema:** medir perfil de corrente, tensão e temperatura de bateria em uso real de apps Android e avaliar a granularidade dos dados fornecidos pelos fabricantes.
- **Método:** APK próprio para ler sensores internos via API do fabricante. Sete fabricantes foram avaliados quanto a resolução e tempo de atualização. Dois aparelhos, Vivo V9 e Motorola Droid Turbo, foram usados no estudo detalhado com seis apps, cada um por 12 a 18 minutos, a 26 ± 0,5 °C, com tela e volume em 100%.
- **Resultado:** a maioria dos fabricantes não forneceu dados de alta granularidade. Em um Pixel 2, a corrente foi média a cada 2 s e tensão e temperatura a cada 15 s. No Motorola, Snapchat teve corrente média de 967 mA e temperatura até 45 °C. Picos acima de 0,6C foram observados no Motorola; no Vivo, os picos ficaram abaixo de 0,5C.
- **O que faltou resolver:** o estudo cobre dois aparelhos em detalhe e seis apps, não mede envelhecimento ao longo de meses, não estima SoH e não fornece uma relação quantitativa entre perfil de uso e perda de capacidade.
- **O que aproveitamos:** evidência de que a API existe, mas a qualidade e a frequência variam por fabricante, e de que o padrão de corrente e temperatura depende do app e do hardware.
- **Trecho conferido:** "Seven Android-based smartphone manufacturers were evaluated" e "current discharge profile ... averaged out after every 2 s and 15 s".

### Fonte F03: Severson et al., 2019

- **Título:** Data-driven prediction of battery cycle life before capacity degradation.
- **Autores:** Kristen A. Severson, Peter M. Attia, Norman Jin, Nicholas Perkins, Benben Jiang, Zi Yang, Michael H. Chen, Muratahan Aykol, Patrick K. Herring, Dimitrios Fraggedakis, Martin Z. Bazant, Stephen J. Harris, William C. Chueh e Richard D. Braatz.
- **Ano:** 2019.
- **Tipo e acesso:** artigo revisado por pares, Nature Energy, v. 4, n. 5, p. 383 a 391. O PDF arquivado é a versão publicada pela editora; os valores de erro foram conferidos no texto completo.
- **DOI:** https://doi.org/10.1038/s41560-019-0356-8
- **Arquivo no repositório:** `docs/pesquisa/fontes/R5/Severson2019-cycle-life.pdf`.
- **Problema:** prever a vida em ciclos de baterias de íon-lítio antes de a degradação de capacidade aparecer.
- **Método:** 124 células comerciais LFP/graphite, modelo A123 APR18650M1A de 1,1 Ah, cicladas em câmara a 30 °C sob 72 condições de carga rápida e descarga idêntica a 4C até 2,0 V. Foram cerca de 96.700 ciclos. A vida variou de 150 a 2.300 ciclos, com EoL em 80% da capacidade nominal. Foram usadas curvas de tensão de descarga dos primeiros ciclos e aprendizado de máquina.
- **Resultado:** 9,1% de erro de teste para prever vida em ciclos com os primeiros 100 ciclos, e 4,9% de erro com os primeiros 5 ciclos para classificar em dois grupos, conforme o resumo publicado. A seção de resultados relata cerca de 15% de erro no conjunto de teste primário e 11% no secundário para o modelo só com curvas de descarga; no modelo completo, com outros recursos, o erro cai para 7,5% no primário (excluindo uma célula anômala) e 10,7% no secundário. O resumo e a conclusão destacam 9,1% como o erro do melhor modelo de regressão com os primeiros 100 ciclos.
- **O que faltou resolver:** é um experimento de laboratório com células, não smartphone. Exige curvas de tensão, corrente, temperatura de carcaça, resistência interna e rótulo de EoL. Não informa como obter esses dados em um aparelho em uso.
- **O que aproveitamos:** referência de que é possível prever vida a partir de dados iniciais, e de que a qualidade do rótulo e do controle experimental é o que sustenta o resultado.
- **Trecho conferido:** "124 commercial lithium-iron-phosphate/graphite cells" no PDF e "9.1% test error ... using the first 100 cycles" no resumo publicado no DOI.

### Fonte F04: Ntuk, Tafti e Moghadam, 2026

- **Título:** Battery Modeling Techniques for State-of-Health and Remaining Useful Life Estimation: A Comparative Review.
- **Autores:** Nsisong Ubong Ntuk, Hossein Dehghani Tafti e Hamid Amini Moghadam.
- **Ano:** 2026.
- **Tipo e acesso:** revisão revisada por pares, IEEE Access, v. 14, p. 118510 a 118534, acesso aberto.
- **DOI:** https://doi.org/10.1109/ACCESS.2026.3718700
- **Arquivo no repositório:** `docs/pesquisa/fontes/R5/Ntuk2026-review-soh-rul.pdf`.
- **Problema:** comparar famílias de modelos de SoH e RUL com foco em implantação em BMS e em qualidade de evidência.
- **Método:** revisão comparativa de 48 estudos revisados por pares, com triagem em múltiplos estágios, taxonomia em cinco famílias e avaliação de requisitos de sinal, validação, custo computacional, interpretabilidade, incerteza e manutenção.
- **Resultado:** SoH é relativo ao início da vida e costuma usar capacidade utilizável e resistência interna como proxies. EoL mais comum é 80% da capacidade inicial, mas depende da aplicação. RUL é o número de ciclos ou o tempo até o EoL. O BMS de bordo mede tipicamente tensão, corrente e temperatura; capacidade e impedância exigem ensaios que são impraticáveis com frequência em campo.
- **O que faltou resolver:** a revisão não é específica de smartphone e não fornece um modelo pronto para Android. Também não define um número mínimo de aparelhos ou meses para uma POC.
- **O que aproveitamos:** definições e vocabulário para separar SoC, SoH e RUL, e a constatação de que os rótulos de saúde são o gargalo, não apenas os sensores.
- **Trecho conferido:** "limited on-board measurements, namely voltage, current, and temperature" e "48 peer-reviewed studies".

### Fonte F05: Nan et al., 2026

- **Título:** Delineation and Validation of Temperature Boundaries in Accelerated Aging for Long-Cycle-Life, High-Capacity Lithium-Ion Batteries.
- **Autores:** Dongbin Nan, Peng Wang, Xinyu Wang, Zhiyuan Zhuang e Rui Xiong.
- **Ano:** 2026.
- **Tipo e acesso:** artigo de conferência, Journal of Physics: Conference Series, v. 3214, n. 1, 012041, acesso aberto CC BY 4.0.
- **DOI:** https://doi.org/10.1088/1742-6596/3214/1/012041
- **Arquivo no repositório:** `docs/pesquisa/fontes/R5/Nan2026-temperature-boundaries.pdf`.
- **Problema:** definir fronteiras de temperatura em que o mecanismo de envelhecimento permanece consistente em ensaios acelerados de células LFP de alta capacidade.
- **Método:** células LFP prismáticas de 280 Ah, com testes de -20 °C a 85 °C, taxas de 0,05C a 2C, dois corpos de prova por condição, RPTs periódicos e análise por DVA, eficiência coulômbica, ICA e cromatografia gasosa. Modelo de taxa de perda de capacidade baseado em Arrhenius.
- **Resultado:** o artigo delimita fenômenos de baixa temperatura dominados por deposição de lítio e mecanismos consistentes de alta temperatura entre 25 °C e 85 °C. Valida a extrapolação de vida em 25 °C a partir de três meses de envelhecimento acelerado.
- **O que faltou resolver:** não é smartphone, não é Android e não entrega um modelo para bateria de telefone. As células de 280 Ah têm escala e formato diferentes.
- **O que aproveitamos:** fundamento físico para tratar temperatura como estresse de envelhecimento e para não usar um limiar fixo como taxa de degradação.
- **Trecho conferido:** "280 Ah prismatic LFP batteries" e "25°C to 85°C range".

### Fonte F06: Isa et al., 2026

- **Título:** Aging-Aware Hypernetwork LSTM With Multi-Constraint Physics-Informed Neural Network (AAH-LSTM-PINN) for Lithium-Ion Battery SOC Estimation.
- **Autores:** Awang Abdul Hadi Isa, Sheik Mohammed Sulthan, Muhammad Norfauzi Dani e Tan Soon Jiann.
- **Ano:** 2026.
- **Tipo e acesso:** artigo revisado por pares, IEEE Access, v. 14, p. 77239 a 77263, acesso aberto CC BY 4.0.
- **DOI:** https://doi.org/10.1109/ACCESS.2026.3695274
- **Arquivo no repositório:** `docs/pesquisa/fontes/R5/Isa2026-soc-estimation.pdf`.
- **Problema:** estimar SoC de baterias de íon-lítio em diferentes estados de envelhecimento, temperaturas e condições de operação.
- **Método:** rede LSTM com hiperrede condicionada por um parâmetro contínuo de idade, com restrições físicas de contagem de coulombs, modelo de circuito equivalente e Arrhenius. Avaliação no conjunto LG HG2 da McMaster University, com temperatura de -20 °C a 40 °C e cenários de interpolação, extrapolação e generalização de ciclo de condução.
- **Resultado:** RMSE médio de 0,516%, com 11,94 µs de inferência. O artigo relata melhora de 42,8% sobre uma LSTM sem consciência de idade.
- **O que faltou resolver:** o alvo é SoC, não SoH ou RUL. Os autores listam SoH, RUL e outras estimativas como trabalho futuro e citam dispositivos portáteis como extensão, não como validação.
- **O que aproveitamos:** evidência de que tensão, corrente, temperatura e envelhecimento podem ser combinados em modelo físico, e de que a literatura ainda trata SoH/RUL como etapa separada.
- **Trecho conferido:** "0.516% average Root Mean Square Error" e "extend ... to ... State of Health (SOH)".

### Fonte F07: Android Developers, `BatteryManager`

- **Título:** BatteryManager. Android API Reference.
- **Autores:** Android Developers, Google.
- **Ano:** documentação contínua, acesso em 02/12/2026.
- **Tipo e acesso:** documentação oficial de API, acesso aberto.
- **URL:** https://developer.android.com/reference/android/os/BatteryManager
- **Arquivo no repositório:** não aplicável, documentação online.
- **Problema:** documentar os sinais de bateria disponíveis a um app comum e os níveis de API correspondentes.
- **Método:** referência oficial das constantes `EXTRA_*`, das propriedades `BATTERY_PROPERTY_*` e dos métodos `getIntProperty`, `getLongProperty`, `getStringProperty` e `isCharging`.
- **Resultado:** `EXTRA_LEVEL`, `EXTRA_SCALE`, `EXTRA_VOLTAGE`, `EXTRA_TEMPERATURE` e `EXTRA_HEALTH` são API 5; `EXTRA_CYCLE_COUNT` e `EXTRA_CHARGING_STATUS` são API 34; `EXTRA_CAPACITY_LEVEL` é API 36; as propriedades de contador de carga, capacidade, corrente e energia são API 21; `BATTERY_PROPERTY_STATUS` é API 26. `getIntProperty` e `getLongProperty` são API 21, `isCharging` é API 23 e `getStringProperty` é API 35. O contrato prevê sentinelas para propriedade não suportada.
- **O que faltou resolver:** a página não fornece percentual de SoH, não lista capacidade de projeto e não garante disponibilidade por fabricante.
- **O que aproveitamos:** base para a tabela de sinais e para o tratamento de ausência de suporte.
- **Trecho conferido:** "Added in API level 34" para `EXTRA_CYCLE_COUNT` e "If the property is not supported ... return ... Integer.MIN_VALUE".

### Fonte F08: Android Developers, `Intent.ACTION_BATTERY_CHANGED`

- **Título:** Intent. Android API Reference, ação `ACTION_BATTERY_CHANGED`.
- **Autores:** Android Developers, Google.
- **Ano:** documentação contínua, acesso em 02/12/2026.
- **Tipo e acesso:** documentação oficial de API, acesso aberto.
- **URL:** https://developer.android.com/reference/android/content/Intent#ACTION_BATTERY_CHANGED
- **Arquivo no repositório:** não aplicável, documentação online.
- **Problema:** documentar como o app recebe os dados de bateria.
- **Método:** referência oficial da ação e das restrições de registro.
- **Resultado:** a ação é um broadcast sticky, criado na API 1, e não pode ser recebida por componentes declarados no manifesto, apenas por `Context.registerReceiver()`.
- **O que faltou resolver:** a página não garante frequência de atualização nem disponibilidade de cada extra.
- **O que aproveitamos:** confirmação de que o caminho atual do app está correto e de que a frequência é uma limitação de projeto.
- **Trecho conferido:** "sticky broadcast" e "only by explicitly registering for it with Context.registerReceiver()".

### Fonte F09: AOSP, `HealthInfo.aidl`

- **Título:** HealthInfo.aidl.
- **Autores:** Android Open Source Project.
- **Ano:** código-fonte contínuo, acesso em 02/12/2026.
- **Tipo e acesso:** código-fonte oficial, acesso aberto.
- **URL:** https://android.googlesource.com/platform/hardware/interfaces/+/refs/heads/main/health/aidl/android/hardware/health/HealthInfo.aidl
- **Arquivo no repositório:** não aplicável, código online.
- **Problema:** documentar os campos que o HAL de saúde entrega ao sistema.
- **Método:** leitura do AIDL `HealthInfo`.
- **Resultado:** o arquivo declara `batteryCycleCount`, `batteryFullChargeUah`, `batteryChargeCounterUah` e `batteryFullChargeDesignCapacityUah`, entre outros campos.
- **O que faltou resolver:** o AIDL não é uma API pública para apps e não garante que o hardware preencha todos os campos.
- **O que aproveitamos:** entender a origem do `EXTRA_CYCLE_COUNT` e a existência de capacidade de projeto no sistema, sem tratá-la como acessível ao app.
- **Trecho conferido:** "Battery charge cycle count" e "Estimated battery full charge design capacity".

### Fonte F10: AOSP, `BatteryService.java`

- **Título:** BatteryService.java.
- **Autores:** Android Open Source Project.
- **Ano:** código-fonte contínuo, acesso em 02/12/2026.
- **Tipo e acesso:** código-fonte oficial, acesso aberto.
- **URL:** https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/services/core/java/com/android/server/BatteryService.java
- **Arquivo no repositório:** não aplicável, código online.
- **Problema:** verificar como o serviço de bateria monta o broadcast e quais campos repassa.
- **Método:** leitura do código de `BatteryService`.
- **Resultado:** o serviço envia `EXTRA_HEALTH`, `EXTRA_LEVEL`, `EXTRA_SCALE`, `EXTRA_VOLTAGE`, `EXTRA_TEMPERATURE`, `EXTRA_CHARGE_COUNTER`, `EXTRA_CYCLE_COUNT`, `EXTRA_CHARGING_STATUS` e `EXTRA_CAPACITY_LEVEL` no intent de bateria.
- **O que faltou resolver:** o código do AOSP não garante que um fabricante específico preencha todos os campos nem que o app receba atualizações em determinada frequência.
- **O que aproveitamos:** confirmar que a constante pública tem um caminho real no sistema, sem confundir existência com disponibilidade.
- **Trecho conferido:** `intent.putExtra(BatteryManager.EXTRA_CYCLE_COUNT, mHealthInfo.batteryCycleCount)`.

## 9. Tabela cruzada

| Fonte | Sinais ou variáveis | Método ou objetivo | Plataforma ou amostra | Métrica ou resultado | Limitação |
|---|---|---|---|---|---|
| F01 He et al., 2017 | Tensão de relaxamento, tempo em 100%, capacidade medida | V-BASH, impressão digital de tensão | 19 baterias, 26 testes, 7 usuários, 3 Android para campo | Erro menor que 6% | Exige repouso longo, treinamento por modelo e verdade de referência |
| F02 Ali, Khan e Pecht, 2020 | Corrente, tensão, temperatura, app em uso | Medição por API do fabricante | 7 fabricantes avaliados; 2 aparelhos em detalhe; 6 apps | Corrente média e picos por app; temperatura até 45 °C | Não mede envelhecimento nem SoH; baixa granularidade em vários fabricantes |
| F03 Severson et al., 2019 | Curvas de tensão, corrente, temperatura, resistência | Aprendizado de máquina com dados iniciais de ciclagem | 124 células LFP, 72 condições, 30 °C, 96.700 ciclos | 9,1% de erro com 100 ciclos; 4,9% com 5 ciclos para classificação | Laboratório, célula, EoL conhecido, não smartphone |
| F04 Ntuk, Tafti e Moghadam, 2026 | Tensão, corrente, temperatura, capacidade, impedância | Revisão comparativa de 48 estudos | BMS e literatura de SoH/RUL | Define SoH, RUL, EoL e proxies | Não é específica de smartphone; sem número mínimo de amostra |
| F05 Nan et al., 2026 | Temperatura, corrente, capacidade, DVA, ICA, CE | Envelhecimento acelerado e Arrhenius | Células LFP prismáticas de 280 Ah, -20 °C a 85 °C | Modelo de taxa de perda de capacidade com temperatura | Não é smartphone; escala de célula de 280 Ah |
| F06 Isa et al., 2026 | Tensão, corrente, temperatura, idade, capacidade, resistência | LSTM com hiperrede e PINN | LG HG2, -20 °C a 40 °C | RMSE de 0,516% para SoC | Estima SoC, não SoH/RUL |
| F07 Android Developers, `BatteryManager` | Extras e propriedades de bateria | Referência de API | Android, API 5 a 36 | Níveis de API e sentinelas | Não garante disponibilidade por fabricante |
| F08 Android Developers, `ACTION_BATTERY_CHANGED` | Broadcast sticky | Referência de API | Android, API 1 | Registro por `registerReceiver` | Não garante frequência |
| F09 AOSP, `HealthInfo.aidl` | Ciclos, carga, capacidade de projeto | Código-fonte | Android | Campos do HAL de saúde | Não é API pública para apps |
| F10 AOSP, `BatteryService.java` | Extras do intent de bateria | Código-fonte | Android | Envio de ciclos, carga e capacidade | Não garante preenchimento pelo fabricante |

## 10. Achados por hipótese

### 10.1 O que é fato citado

| Questão | Fato citado | Fonte |
|---|---|---|
| SoH pode ser estimado sem root em aparelho móvel? | Há um método publicado que usa apenas tensão de relaxamento em aparelhos Android comerciais e relata erro menor que 6%, com protocolo de longa carga e verdade de referência externa. | He et al. (2017) |
| RUL pode ser previsto antes da degradação? | Em células de laboratório, curvas de tensão dos primeiros ciclos permitiram prever vida em ciclos com 9,1% de erro. | Severson et al. (2019) |
| O Android entrega SoH percentual? | Não. `EXTRA_HEALTH` é categórico e a referência pública não oferece percentual de SoH nem capacidade de projeto. | Android Developers ([s.d.]a); He et al. (2017) |
| O Android entrega ciclos? | `EXTRA_CYCLE_COUNT` existe desde a API 34 e o AOSP o preenche a partir de `HealthInfo.batteryCycleCount`. | Android Developers ([s.d.]a); Android Open Source Project ([s.d.]b) |
| O Android entrega capacidade de projeto? | O AOSP tem `batteryFullChargeDesignCapacityUah`, mas a API pública do `BatteryManager` não a expõe. | Android Open Source Project ([s.d.]a); Android Developers ([s.d.]a) |
| Corrente é confiável em todos os aparelhos? | Não. A granularidade varia; alguns fabricantes entregam corrente média, e a taxa de amostragem pode gerar erros grandes. | Ali, Khan e Pecht (2020); He et al. (2017) |
| Temperatura sozinha estima SoH? | Não foi encontrada fonte que converta histórico de temperatura de smartphone em SoH com erro conhecido. A temperatura é estresse de envelhecimento, não medida de capacidade. | Nan et al. (2026); Ntuk, Tafti e Moghadam (2026) |
| O app atual tem dados para estimar SoH? | Não. Ele lê apenas temperatura, não persiste histórico de longo prazo e não tem rótulo de capacidade. | Código do app; `docs/evidencias/telemetria-aparelho.md` |

### 10.2 Veredito preliminar

| Subhipótese de H7 | Situação | Justificativa |
|---|---|---|
| É possível estimar SoH com sinais acessíveis sem root? | **Parcialmente apoiada, com restrições** | He et al. (2017) mostram viabilidade por tensão em aparelhos de 2017, mas com longa carga, repouso, treinamento por modelo e verdade de referência. O app atual não atende a esses requisitos. |
| É possível prever RUL com os dados atuais do app? | **Refutada** | A previsão de RUL exige EoL definido, histórico de capacidade e dados de ciclagem. Severson et al. (2019) fazem isso em laboratório, não em smartphone. |
| A contagem de ciclos do Android resolve? | **Refutada como medida de saúde** | `EXTRA_CYCLE_COUNT` é indicador de uso e depende do aparelho. Não informa profundidade, C-rate nem capacidade perdida. |
| `EXTRA_HEALTH` resolve? | **Refutada como SoH quantitativo** | É uma constante categórica, sem percentual. He et al. (2017) já registravam "boa saúde" com até 45% de perda. |
| Capacidade de projeto está disponível ao app? | **Refutada pela documentação pública** | O AOSP tem o campo, mas a API pública não o expõe. `BATTERY_PROPERTY_CAPACITY` é SoC. |
| Histórico de temperatura e tempo em temperatura alta ajuda? | **Parcialmente apoiada como covariável** | A temperatura é um estressor de envelhecimento, mas não há equação validada para smartphone. Serviria para priorizar coleta e analisar risco, não para afirmar SoH. |
| A POC de 04/12 consegue entregar SoH/RUL? | **Refutada** | Falta coleta de tensão, corrente e carga, persistência, referência de capacidade e tempo de observação. |
| O tema é inviável sem root? | **Refutada** | He et al. (2017) indicam que o obstáculo principal é protocolo e verdade de referência, não root. A viabilidade prática continua não demonstrada para o nosso aparelho e versão do Android. |

**Classificação final solicitada pela issue:** **viável com restrições, como trabalho futuro**, não como entrega da POC de 04/12. A hipótese H7 fica **parcialmente apoiada**. Não foi encontrada base para classificar o tema como "viável na POC" nem como "inviável sem root".

## 11. Comparação com a nossa solução

| Aspecto | Nossa solução atual | O que as fontes mostram | Distância para uma estimativa de SoH/RUL |
|---|---|---|---|
| Sinal de bateria | Apenas temperatura da bateria | He et al. (2017) usam tensão; Severson et al. (2019) usam curvas de tensão; Ntuk, Tafti e Moghadam (2026) citam tensão, corrente e temperatura | Falta tensão, corrente, carga e ciclos |
| Frequência | Broadcast do `BatteryManager`, com saltos observados no POCO X8 Pro | He et al. (2017) tiveram 158 leituras em 790 minutos; Ali, Khan e Pecht (2020) viram corrente média de 2 s e tensão de 15 s em um Pixel 2 | A frequência atual pode ser insuficiente para relaxamento e integração de corrente |
| Histórico | Amostras em memória, sem persistência localizada | He et al. (2017) usaram 1 a 3 meses de uso real; Severson et al. (2019) usaram até 2.300 ciclos | Falta série temporal de dias e meses |
| Referência de capacidade | Nenhuma | He et al. (2017) mediram capacidade com testador; Severson et al. (2019) tinham EoL e capacidade por ciclo | Sem verdade de referência, só é possível tendência relativa, não erro de SoH |
| Modelo | Regras de thermal throttling | Ntuk, Tafti e Moghadam (2026) mostram que SoH/RUL usam modelos físicos, filtros, ML e híbridos | Falta modelo e validação separada por aparelho |
| Escopo da POC | Detectar throttling térmico | Temperatura é um dos estressores, não a saúde | O tema é adjacente, mas não substitui a entrega atual |

### 11.1 O que a temperatura atual pode e não pode fazer

A temperatura atual pode:

- registrar exposição térmica ao longo do uso;
- apoiar a análise de risco de envelhecimento;
- servir de variável de contexto em um modelo futuro;
- ajudar a explicar por que dois aparelhos com uso parecido envelhecem diferente.

A temperatura atual não pode:

- informar capacidade perdida;
- separar perda de capacidade de perda de potência;
- dizer quantos ciclos restam;
- substituir a medida de capacidade ou o histórico de tensão e corrente.

### 11.2 O que seria necessário para uma POC futura

| Requisito | O que coletar | Por que | Fonte ou situação |
|---|---|---|---|
| Sinais elétricos | Tensão, corrente instantânea e média, contador de carga, status | Base para contagem de coulombs e para curvas de tensão | He et al. (2017); Ali, Khan e Pecht (2020) |
| Sinais de saúde | `EXTRA_HEALTH`, `EXTRA_CYCLE_COUNT`, `EXTRA_CAPACITY_LEVEL` | Contexto de saúde e uso, com tratamento de ausência | Android Developers ([s.d.]a) |
| Contexto | Nível e escala, temperatura, carregador, modelo, versão do Android | Separar uso, carga e ambiente | Ali, Khan e Pecht (2020); Ntuk, Tafti e Moghadam (2026) |
| Persistência | Série temporal com timestamp, sem perda em reboot | Sem histórico não há envelhecimento observável | Situação atual do app |
| Verdade de referência | Capacidade utilizável no início e no fim, por descarga controlada ou ferramenta de serviço | Sem rótulo não há erro de SoH | He et al. (2017); Ntuk, Tafti e Moghadam (2026) |
| Duração | Meses de uso e ciclos completos | A degradação é lenta e dependente de ciclos | He et al. (2017); Severson et al. (2019) |
| Validação | Separação por aparelho, não por ciclo | Evitar vazamento de dados entre treino e teste | Ntuk, Tafti e Moghadam (2026) |

## 12. Recomendações para a POC

### 12.1 Para a entrega de 04/12/2026

**O que entra:** a POC de 04/12 continua com o classificador de thermal throttling e com a declaração de que SoH e RUL não foram implementados. **O que não entra:** qualquer estimativa, número ou gráfico de SoH ou RUL.

- **Não incluir SoH ou RUL como funcionalidade, número ou promessa de resultado.** A POC atual não tem os sinais, o histórico nem a referência de capacidade necessários.
- **Manter o foco em thermal throttling.** A temperatura da bateria continua sendo um sinal do classificador atual, não uma medida de saúde.
- **Não alterar limiares, regras, testes ou a implementação atual por causa deste documento.**
- **Declarar a limitação no material da POC:** "o app de monitoramento não estima SoH/RUL; a viabilidade foi avaliada como trabalho futuro".
- **Se houver tempo e uma branch separada,** instrumentar a leitura de tensão, corrente, contador de carga, ciclos, saúde e nível, com tratamento dos sentinelas. Isso é preparação de coleta, não entrega de estimativa.

### 12.2 Requisitos mínimos para uma POC futura

Não há nas fontes um número mínimo de aparelhos ou de meses para smartphone. Para não inventar um requisito, a proposta abaixo é operacional e deve ser tratada como ponto de partida, não como resultado das fontes:

| Item | Proposta operacional | Situação da evidência |
|---|---|---|
| Aparelhos | 20 aparelhos de pelo menos 4 fabricantes, com modelos e versões diferentes | Número não derivado das fontes; proposta para capturar variabilidade de API e hardware |
| Duração | 6 meses de uso, com pelo menos uma leitura de capacidade no início e no fim | He et al. (2017) usaram 1 a 3 meses para traços de carga; não há base para um mínimo estatístico |
| Ciclos | Registrar ciclos completos e parciais, profundidade de descarga e C-rate estimado | Ntuk, Tafti e Moghadam (2026) mostram que o dano depende desses fatores |
| Verdade de referência | Capacidade utilizável por descarga controlada ou ferramenta de serviço | He et al. (2017) usaram testador de bateria; Ntuk, Tafti e Moghadam (2026) destacam a dificuldade de obter esse dado em campo |
| Persistência | Banco local com timestamp, modelo, versão do Android e todos os sinais | Sem isso não há série temporal |
| Validação | Separar treino e teste por aparelho, não por ciclo | Ntuk, Tafti e Moghadam (2026) apontam vazamento em divisões aleatórias |
| Meta | Não fixar erro de SoH antes de ter os dados; registrar erro só depois de medir a capacidade | As fontes não fornecem meta para o nosso aparelho |

A proposta de 20 aparelhos e 6 meses é uma decisão de engenharia para discussão. Ela não deve ser citada como se fosse um requisito da literatura. O número final depende de variabilidade observada, disponibilidade de aparelhos e capacidade de obter a verdade de referência.

### 12.3 O que entra no artigo (#81)

**Sim, como trabalho futuro.** A recomendação é incluir um parágrafo curto na seção de trabalhos futuros ou de limitações, com três pontos:

1. O Android expõe temperatura, tensão, corrente, contador de carga e, em versões recentes, ciclos e saúde categórica, mas não expõe percentual de SoH nem capacidade de projeto ao app comum.
2. A literatura mostra viabilidade condicionada de estimativa por tensão e por modelos de dados, mas exige verdade de referência, histórico e protocolo de coleta.
3. A POC atual não entrega SoH/RUL; a próxima etapa é instrumentar a coleta e obter uma referência de capacidade.

Não incluir SoH/RUL como resultado da POC, como gráfico medido ou como promessa de produto. A citação pode usar He et al. (2017), Ntuk, Tafti e Moghadam (2026) e Severson et al. (2019), que já estão nas referências deste documento.

### 12.4 O que entra na apresentação (#82)

**Sim, como um slide curto ou dois bullets na parte de limitações e trabalho futuro.** Sugestão de conteúdo:

- "O app lê temperatura, mas não capacidade, corrente ou ciclos; por isso não estima SoH/RUL nesta POC."
- "A literatura indica caminho viável com tensão e histórico, mas exige verdade de referência e meses de dados; fica como trabalho futuro."

Não usar a palavra "previsão" sem a ressalva de que não foi implementada. Não apresentar números de SoH ou RUL que não tenham sido medidos.

### 12.5 O que não fazer

- Não usar `EXTRA_HEALTH` como percentual.
- Não usar `BATTERY_PROPERTY_CAPACITY` como SoH.
- Não tratar `EXTRA_CYCLE_COUNT` como prova de saúde.
- Não chamar a temperatura de "saúde da bateria".
- Não prometer RUL sem EoL e sem referência de capacidade.
- Não comparar o app com Severson et al. (2019) como se o contexto de laboratório fosse o mesmo de um smartphone.

## 13. Limitações e ameaças à validade

### 13.1 Limitações das fontes

- He et al. (2017) é a fonte mais próxima de smartphone, mas foi publicado em 2017, usou aparelhos com baterias removíveis para a verdade de referência e dependeu de longos períodos de carga e repouso.
- Ali, Khan e Pecht (2020) mediram apps por 12 a 18 minutos em dois aparelhos, não meses de envelhecimento.
- Severson et al. (2019) usaram células LFP de laboratório, com EoL conhecido e curvas de ciclagem controladas.
- Ntuk, Tafti e Moghadam (2026) é uma revisão, não um estudo de campo em smartphone.
- Nan et al. (2026) usaram células LFP de 280 Ah, muito diferentes de uma bateria de telefone.
- Isa et al. (2026) estimam SoC, não SoH ou RUL.
- A documentação do Android foi conferida em 02/12/2026, mas o comportamento de fabricante não foi testado no POCO X8 Pro para todos os sinais.

### 13.2 Ameaças à validade interna

- A sessão real do M3 é curta, de um aparelho, com USB conectado e temperatura entre 36,3 °C e 37,3 °C. Não há envelhecimento observável nessa janela.
- A temperatura chega em saltos no aparelho testado, problema P2. Isso afeta qualquer cálculo de exposição térmica.
- O app não tem persistência de histórico; uma sessão nova não se conecta à anterior.
- Não há medida de capacidade de referência no aparelho.

### 13.3 Ameaças à validade externa

- Um único aparelho e um único fabricante não representam a variabilidade de API, HAL e bateria.
- A disponibilidade de `EXTRA_CYCLE_COUNT`, `EXTRA_CAPACITY_LEVEL`, corrente e contador de carga pode mudar por fabricante e versão.
- O comportamento de carga e a política de temperatura do sistema podem alterar o protocolo de relaxamento.
- As células e os aparelhos estudados nas fontes não são o POCO X8 Pro com Android 16.

### 13.4 Ameaças à validade de constructo

- Temperatura da bateria não é a mesma coisa que temperatura de carcaça, temperatura de pele ou temperatura do PMIC.
- `EXTRA_HEALTH` é uma categoria, não uma escala contínua.
- `BATTERY_PROPERTY_CAPACITY` é SoC, não SoH.
- Contagem de ciclos é uso, não saúde.
- "Tempo em temperatura alta" não é uma taxa de degradação validada para smartphone.

### 13.5 Lacunas sem fonte verificada

| Tema | Situação |
|---|---|
| Número mínimo de aparelhos para uma POC de SoH em smartphone | Sem evidência encontrada nas fontes |
| Número mínimo de meses para observar degradação em smartphone | Sem evidência encontrada nas fontes |
| Erro aceitável de SoH para uma POC de smartphone | Sem evidência encontrada nas fontes |
| Relação quantitativa entre horas acima de 40 °C e perda de capacidade em smartphone | Sem evidência encontrada nas fontes |
| Disponibilidade de `EXTRA_CYCLE_COUNT` no POCO X8 Pro | Não testada nesta entrega |
| Disponibilidade de contador de carga e corrente no POCO X8 Pro | Não testada nesta entrega |
| Efeito do carregador USB na temperatura e no histórico | Já registrado como limitação no M3, sem quantificação |

## 14. Referências, ABNT NBR 6023

- ALI, Hayder; KHAN, Hassan Abbas; PECHT, Michael G. Evaluation of Li-based battery current, voltage, and temperature profiles for in-service mobile phones. **IEEE Access**, v. 8, p. 73665-73676, 2020. DOI: https://doi.org/10.1109/ACCESS.2020.2988728. Acesso em: 2 dez. 2026. PDF de acesso aberto em `docs/pesquisa/fontes/R5/Ali2020-mobile-profiles.pdf`.
- ANDROID DEVELOPERS. **BatteryManager**. Android API Reference. [S. l.]: Google, [s.d.]a. Disponível em: https://developer.android.com/reference/android/os/BatteryManager. Acesso em: 2 dez. 2026.
- ANDROID DEVELOPERS. **Intent**. Android API Reference, ação `ACTION_BATTERY_CHANGED`. [S. l.]: Google, [s.d.]b. Disponível em: https://developer.android.com/reference/android/content/Intent#ACTION_BATTERY_CHANGED. Acesso em: 2 dez. 2026.
- ANDROID OPEN SOURCE PROJECT. **HealthInfo.aidl**. [S. l.]: AOSP, [s.d.]a. Disponível em: https://android.googlesource.com/platform/hardware/interfaces/+/refs/heads/main/health/aidl/android/hardware/health/HealthInfo.aidl. Acesso em: 2 dez. 2026.
- ANDROID OPEN SOURCE PROJECT. **BatteryService.java**. [S. l.]: AOSP, [s.d.]b. Disponível em: https://android.googlesource.com/platform/frameworks/base/+/refs/heads/main/services/core/java/com/android/server/BatteryService.java. Acesso em: 2 dez. 2026.
- HE, Liang; KIM, Eugene; SHIN, Kang G.; MENG, Guozhu; HE, Tian. Battery state-of-health estimation for mobile devices. In: INTERNATIONAL CONFERENCE ON CYBER-PHYSICAL SYSTEMS (ICCPS), 8., 2017, Pittsburgh. **Proceedings [...].** New York: ACM, 2017. p. 51-60. DOI: https://doi.org/10.1145/3055004.3055018. Acesso em: 2 dez. 2026. PDF de acesso aberto em `docs/pesquisa/fontes/R5/He2017-mobile-soh.pdf`.
- ISA, Awang Abdul Hadi; SULTHAN, Sheik Mohammed; DANI, Muhammad Norfauzi; JIANN, Tan Soon. Aging-aware hypernetwork LSTM with multi-constraint physics-informed neural network (AAH-LSTM-PINN) for lithium-ion battery SOC estimation. **IEEE Access**, v. 14, p. 77239-77263, 2026. DOI: https://doi.org/10.1109/ACCESS.2026.3695274. Acesso em: 2 dez. 2026. PDF de acesso aberto em `docs/pesquisa/fontes/R5/Isa2026-soc-estimation.pdf`.
- NAN, Dongbin; WANG, Peng; WANG, Xinyu; ZHUANG, Zhiyuan; XIONG, Rui. Delineation and validation of temperature boundaries in accelerated aging for long-cycle-life, high-capacity lithium-ion batteries. **Journal of Physics: Conference Series**, v. 3214, n. 1, 012041, 2026. DOI: https://doi.org/10.1088/1742-6596/3214/1/012041. Acesso em: 2 dez. 2026. PDF de acesso aberto em `docs/pesquisa/fontes/R5/Nan2026-temperature-boundaries.pdf`.
- NTUK, Nsisong Ubong; TAFTI, Hossein Dehghani; MOGHADAM, Hamid Amini. Battery modeling techniques for state-of-health and remaining useful life estimation: a comparative review. **IEEE Access**, v. 14, p. 118510-118534, 2026. DOI: https://doi.org/10.1109/ACCESS.2026.3718700. Acesso em: 2 dez. 2026. PDF de acesso aberto em `docs/pesquisa/fontes/R5/Ntuk2026-review-soh-rul.pdf`.
- SEVERSON, Kristen A. et al. Data-driven prediction of battery cycle life before capacity degradation. **Nature Energy**, v. 4, n. 5, p. 383-391, 2019. DOI: https://doi.org/10.1038/s41560-019-0356-8. Acesso em: 2 dez. 2026. PDF da versão publicada em `docs/pesquisa/fontes/R5/Severson2019-cycle-life.pdf`.
