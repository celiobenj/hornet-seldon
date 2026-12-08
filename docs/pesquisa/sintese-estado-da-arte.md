# R6: Síntese do estado da arte e comparação com outros trabalhos

Issue #69. Responsável: Célio. Revisor: David. Guia da pesquisa: #63. Guia da fase 3: #84.

**Situação:** rascunho de 02/12/2026, feito com R1 a R5 em `develop`. A hipótese H7 foi preenchida com o veredito do R5 (#68). Os resultados de campo dependem da validação V1 (#79) e estão marcados como pendentes no texto.

**Uso de IA:** o rascunho foi redigido com apoio do Claude a partir dos documentos R1 a R5. Nenhuma fonte nova foi incluída: todo número e todo veredito vêm de um documento de pesquisa ou de evidência do repositório, indicado na própria linha. A conferência e a interpretação final são do responsável.

## 1. Objetivo e método da síntese

Esta síntese responde a três perguntas para a POC de 04/12:
1. O que a literatura diz sobre cada hipótese (H1 a H7) do Hornet.
2. Como a nossa solução e os nossos resultados se comparam com outros trabalhos e soluções.
3. O que muda na POC até sexta, e o que fica para depois.

Método: os vereditos e as recomendações de R1 (`R1-anomalia-limiares.md`), R2 (`R2-cpu-termico.md`), R3 (`R3-solucoes-existentes.md`) R4 (`R4-avaliacao-validacao.md`) e R5 (`R5-vida-util-bateria.md`) foram cruzados por hipótese. Quando dois documentos divergem, a síntese registra a divergência e adota o veredito que tem fonte lida e verificada, com a ressalva do outro documento (seção 6). As referências completas, em ABNT, estão na seção de referências de cada documento R1 a R4. As fontes citadas aqui seguem o formato autor-data e indicam o documento de origem entre colchetes, por exemplo [R2].

## 2. Vereditos consolidados

| Hipótese | R1 | R2 | R3 | R4 | R5 | Veredito consolidado |
|---|---|---|---|---|---|---|
| H1. A temperatura da bateria sozinha não basta para detectar throttling | Apoiada | | Apoiada | | | **Apoiada** |
| H2. O status térmico do Android serve como confirmação de throttling | | Parcialmente apoiada | Usado como confirmação | Sem evidência como verdade de referência | | **Parcialmente apoiada** |
| H3. Frequência ou teto reduzidos, com uso alto e bateria quente, indicam throttling | | Parcialmente apoiada | | | | **Parcialmente apoiada** |
| H4. Z-score com janela de 10, k = 3 e piso de 0,1 °C é uma linha de base razoável | Parcialmente apoiada | | | | | **Parcialmente apoiada** |
| H5. O uso de CPU do próprio processo é um proxy aceitável da carga | | Refutada para apps externos | Limitação registrada | | | **Refutada** para o público-alvo |
| H6. Os limiares atuais têm base na literatura | Parcialmente apoiada | | | Sem evidência | | **Parcialmente apoiada** |
| H7. Dá para prever a vida útil da bateria sem root | | | | | Parcialmente apoiada, como trabalho futuro | **Parcialmente apoiada** |

### Justificativas

**H1, apoiada.** A bateria tem inércia térmica em relação ao SoC, e o throttling é acionado por sensores de pele e do processador antes de a bateria refletir o aquecimento (HE; LEE; SHIN, 2020; KIM et al., 2021) [R1]. O Thermal HAL do Android monitora vários domínios (pele, CPU, GPU, bateria, porta USB) (ANDROID OPEN SOURCE PROJECT, [s.d.]) [R1, R3]. Nenhuma das 11 soluções comparadas usa só a temperatura da bateria [R3]. A evidência própria vai no mesmo sentido: o Android reportou status 2 (`MODERATE`) com a bateria a 35,3 °C (`docs/evidencias/app/multisinal-carga-confirmado-real.png`) e, com a versão final do app, a 34,5 °C (`apk-final-carga-confirmado-real.png`), ambos no Galaxy S25 Ultra, abaixo dos limiares de 38 e 40 °C [R1, R3]. Ressalva: nenhuma fonte compara diretamente a detecção só pela bateria com a detecção multi-sinal, e a evidência própria são duas capturas pontuais em um aparelho [R3].

**H2, parcialmente apoiada.** O status `MODERATE` (2) ou superior é uma confirmação oficial de mitigação térmica, de alta especificidade (ANDROID OPEN SOURCE PROJECT, [s.d.]; ANDROID DEVELOPERS, [s.d.]) [R2]. Ele não é uma verdade de referência completa: os limiares de cada nível variam por fabricante, o kernel pode reduzir a frequência enquanto o status ainda está em 0 ou 1, e alguns aparelhos retornam `THERMAL_STATUS_NONE` independentemente do throttling real (ANDROID DEVELOPERS, [s.d.], Thermal API do ADPF) [R2]. O R4 não encontrou trabalho que use esse sinal como verdade de referência única e recomenda registrar o status, o desempenho e a frequência em colunas separadas, sem eleger um deles como verdade absoluta [R4]. Por isso a regra 2 do classificador se mantém como confirmação, e a ausência de status alto não é tratada como ausência de throttling.

**H3, parcialmente apoiada.** `scaling_max_freq` abaixo de `cpuinfo_max_freq` indica um teto de política, mas a causa pode ser economia de energia, modo de jogo ou política do fabricante, e não só calor (LINUX KERNEL DOCUMENTATION, [s.d.]) [R2]. A frequência atual oscila normalmente com o governor `schedutil` (KIM et al., 2021) [R2]. Combinar o teto ou a frequência baixa com bateria quente e uso alto reduz falsos positivos, mas não garante causa térmica [R2]. Em CPUs heterogêneas, a heurística depende de medir sempre o mesmo grupo de núcleos, o que motivou a correção do P5 [R2].

**H4, parcialmente apoiada.** O z-score é leve, determinístico, explicável e dispensa dados rotulados, o que serve a uma linha de base em aparelho móvel (CHANDOLA; BANERJEE; KUMAR, 2009; PIRES; VASCONCELOS, 2026) [R1]. Com os parâmetros originais, porém, ele é frágil em campo: o piso de 0,1 °C coincide com a resolução do sensor, e um salto de entrega da bateria gerou z = 14 e um falso PICO no POCO X8 Pro (ETGAR; FREUND, 2023) [R1]. Média e desvio padrão são sensíveis a valores extremos e pouco confiáveis em amostras pequenas (LEYS et al., 2013), e o tamanho da janela é um compromisso entre custo e desempenho estatístico (WANG; XIE, 2024) [R1], o que é coerente com os 2,70% de falsos positivos medidos na série sintética, acima do valor teórico de 0,135% da regra dos três desvios [R1]. O R1 também aponta cegueira para aquecimento gradual e travamento da janela em degraus permanentes [R1].

**H5, refutada para o público-alvo.** Em apps comuns, `/proc/stat` e `/proc/loadavg` são bloqueados com `EACCES` no emulador (M1) e no POCO X8 Pro (M3) [R2]. O plano B mede só o processo do Hornet: acompanha a carga gerada pelo próprio app, mas fica perto de 0% quando a carga vem de um jogo, que é justamente o cenário do público-alvo (KIM et al., 2021) [R2]. O sinal continua útil para testes controlados dentro do app.

**H6, parcialmente apoiada.** O teto de 60 °C tem respaldo como limite superior aceitável da bateria de íon-lítio e início da decomposição da camada SEI, e a faixa ótima de operação é de 15 a 35 °C (ALAWI et al., 2025; MA et al., 2018) [R1]. O limiar de 45 °C não aparece como valor nessas revisões: é uma escolha conservadora acima da faixa ótima, também próxima da faixa de contato contínuo das normas (IEC, 2023, conferida só por catálogo) [R1]. Os limiares de 38 e 40 °C, a razão do teto de 0,90, a razão de frequência de 0,70 e o uso de 70% não têm base como constantes universais: o Android calibra o throttling por fabricante, e a temperatura ambiente e o carregamento deslocam o patamar da bateria (ANDROID OPEN SOURCE PROJECT, [s.d.]; PU; WU, 2023) [R1]. O R4 não encontrou fonte com valores numéricos aplicáveis e recomenda manter os parâmetros até haver calibração [R4]. Esses valores devem ser apresentados como heurísticas provisórias.

**H7, parcialmente apoiada, como trabalho futuro.** Há método publicado que estima o estado de saúde (SoH) de baterias de aparelhos Android comerciais só com a tensão de relaxamento, com erro menor que 6% (HE et al., 2017) [R5]. O protocolo, porém, exige longo período em 100% e em repouso, treinamento por modelo e capacidade medida por testador externo, e foi validado em aparelhos de 2017 [R5]. A previsão da vida útil restante (RUL) com erro conhecido foi demonstrada em células de laboratório (SEVERSON et al., 2019), não em smartphones [R5]. O Android não entrega percentual de SoH nem capacidade de projeto a um app comum: `EXTRA_HEALTH` é categórico, e o campo de capacidade de projeto existe no AOSP, mas não na API pública (ANDROID DEVELOPERS, [s.d.]; ANDROID OPEN SOURCE PROJECT, [s.d.]) [R5]. O app atual lê só a temperatura, não persiste histórico e não tem referência de capacidade, então não estima SoH nem RUL [R5]. O bloqueio não é a falta de root, e sim a falta de sinais, de histórico e de rótulos de capacidade [R5]. Consequência: a POC de 04/12 não apresenta SoH nem RUL, e o tema entra como trabalho futuro no artigo e na apresentação. O veredito é preliminar, como o próprio R5 declara, e a disponibilidade de ciclos, corrente e contador de carga no POCO X8 Pro não foi testada.

## 3. Comparação com outras soluções

Resumo da tabela comparativa da seção 5 do R3, agrupada por tipo de solução.

| Tipo | Exemplos | Sinais | Root ou USB | Tempo real | Classifica throttling | Público |
|---|---|---|---|---|---|---|
| APIs e componentes do sistema | Thermal API do ADPF, `PowerManager`, Thermal HAL | Status térmico e folga térmica | Sem root, mas é API para desenvolvedores | Sim | Sim, por níveis | Desenvolvedores e fabricantes |
| Ferramentas de perfil | Perfetto, Battery Historian, Power Profiler, PerfDog, System Tracing | Frequência, sensores térmicos, energia, taxa de quadros | USB, adb ou ambiente de desenvolvimento | Em geral, análise posterior | Não informado | Desenvolvedores e testadores |
| Benchmarks e testes de estresse | 3DMark Wild Life Stress Test, CPU & GPU Throttling Test | Desempenho em voltas e temperatura | Não informado | Durante um teste próprio | Indiretamente, pela queda de desempenho | Usuários e imprensa |
| **Hornet v2** | Este projeto | Temperatura da bateria, frequência, teto, uso do app e status térmico | Sem root nem USB | Sim, a cada 5 s | Sim, cinco estados com motivo em texto | Usuário final |

**Lacuna que o Hornet ocupa** [R3]: entre as soluções consultadas, as que classificam throttling são APIs voltadas a desenvolvedores, as que reúnem vários sinais exigem USB ou ambiente de desenvolvimento, e a única voltada ao usuário final com vários sinais mede o desempenho durante um teste próprio. O Hornet é um monitor contínuo para o usuário final, sem root nem USB, que combina os sinais em um estado com o motivo escrito.

**Limites dessa lacuna** [R3]: o uso da CPU é só o do app (H5), o teto pode estar bloqueado (P1), e por isso, durante um jogo, a confirmação depende sobretudo do status térmico do sistema. O Hornet não substitui ferramentas de perfil para medir taxa de quadros, GPU ou consumo.

## 4. Comparação com trabalhos acadêmicos e com os nossos resultados

### 4.1 Trabalhos relacionados

| Trabalho | Objetivo | Sinais e método | Acesso e aparelho | Resultado reportado | Relação com o Hornet |
|---|---|---|---|---|---|
| Bhat, Gumussoy e Ogras (2019) [R2, R3] | Medir o efeito do governor térmico e propor controle | Temperatura do chip, frequências, potência; controlador por ponto fixo potência-temperatura | Nexus 6P (governor térmico desativado e medição externa de potência) e Odroid-XU3 (controle de governors na placa) | O governor térmico reduziu a taxa de quadros mediana em até 34% (Paper.io de 35 para 23 FPS) | Mostra o custo do throttling no desempenho, que o Hornet não mede; exige acesso que um app comum não tem |
| Kim et al. (2021) [R1, R2] | Gerenciamento térmico com aprendizado por reforço | Temperaturas, frequências e carga; agente de DRL em espaço de usuário (Python e Keras) que escreve as frequências via `sysfs` | Pixel 3a e Jetson TX2, com controle privilegiado de frequência e monitor de potência externo | Custo de 45 a 150 mW medido no Jetson TX2 e latência de decisão de 30 a 183 ms [R1, R2] | Indica o custo de levar ML ao aparelho, argumento para a linha de base determinística |
| Srinivasa et al. (2021) [R4] | Prever se uma carga vai causar throttling antes de aplicar overclock | Modelo térmico RC calibrado, estimador de temperatura ambiente | Nexus 5 e testbed com 150 aparelhos | Throttling em mais de 80% dos dias-aparelho; acurácia de 87,1% da decisão, avaliada por matriz de confusão | Mostra que o throttling é frequente no uso real e que a avaliação por matriz de confusão é usual no domínio |
| Jaiswal et al. (2021) [R4] | Prever a temperatura de carcaça | Rede LSTM com carga e contexto do sistema | Aparelho não informado no resumo | Acurácia de 97%, 94% e 86% para janelas de 30 s, 1 min e 3 min; inferência de 17 ms | Mostra a troca entre antecedência e acurácia; prevê a carcaça, que o Hornet não mede |
| Pires e Vasconcelos (2026) [R1] | Detectar anomalias em séries de temperatura | Z-score, Hampel e Isolation Forest em séries de IoT | Sem aparelho móvel | Z-score com recall de 1,000 e F1 de 0,933 no cenário S1 (picos esparsos); em média sobre todos os conjuntos, 3,20 ms contra 1007,11 ms do Isolation Forest, mas recall médio de 0,207 | Valida o z-score como linha de base leve e mostra o custo de modelos mais pesados |
| Sahin e Coskun (2016) [R1] | Relacionar conforto térmico e controle de frequência | Temperatura de superfície e frequência | Nexus 5 | Conforto entre 34 e 43 °C na superfície; degraus de redução de CPU a 40, 42 e 44 °C | Mostra que os limiares de throttling se referem à superfície e ao SoC, não à bateria (H6) |
| Bantock, Al-Hashimi e Merrett (2021) [R3, R4] | Reduzir a degradação interativa causada pelo throttling | Frequência, temperatura de superfície, defeitos de taxa de quadros | Google Pixel 2, Android 9 | O limite de frequência aumentou os defeitos de taxa de quadros em até 146%; o escalonamento por utilização reduziu esses defeitos em até 18% ou a temperatura de carcaça em até 2 °C. No Pixel 2, o throttling começa com a carcaça a 40 °C | Reforça que o efeito percebido do throttling está no desempenho |
| He et al. (2017) [R5] | Estimar o SoH de baterias de aparelhos móveis | Tensão de relaxamento após a carga (V-BASH) | 19 baterias em 26 testes de ciclagem e 7 usuários em campo, em aparelhos Android comerciais (o artigo não discute root) | Erro menor que 6% na estimativa de SoH | Mostra que o obstáculo é o protocolo e a referência de capacidade, não o root. O Hornet não lê tensão nem capacidade |
| Severson et al. (2019) [R5] | Prever a vida útil em ciclos antes da degradação | Curvas de tensão dos primeiros ciclos, com regressão | 124 células LFP em laboratório | Erro de 9,1% com 100 ciclos no melhor modelo de regressão; na seção de resultados, o modelo completo chega a 7,5% no teste primário, excluindo uma célula anômala | Contexto de laboratório, com fim de vida conhecido. Não se compara com o smartphone |

### 4.2 Nossos resultados diante da literatura

| Aspecto | Hornet | Literatura | Leitura |
|---|---|---|---|
| Detecção de picos em série sintética | Recall de 100% (5 de 5) e 2,70% de falsos positivos (5 de 185), semente 42 (`docs/evidencias/metrica-sintetica.md`) | Z-score com recall de 1,000 e F1 de 0,933 em cenário sintético de picos esparsos (PIRES; VASCONCELOS, 2026) [R1] | Resultados da mesma ordem para o mesmo tipo de detector. As séries são diferentes, então a comparação é qualitativa |
| Falsos positivos em campo | Um falso PICO por salto de 1,4 °C no POCO X8 Pro (P3), tratado com a variação mínima de 2,0 °C (#74) | Limites de três desvios perdem validade com quantização do sensor (ETGAR; FREUND, 2023) [R1] | O problema observado é o previsto pela literatura. A correção ainda precisa de validação no aparelho (#79) |
| Throttling real observado | Duas capturas de status 2 no Galaxy S25 Ultra (bateria a 35,3 °C e a 34,5 °C, a segunda sem carregador e com teto em 64%); a sessão V1 no S24 FE (status 2 ou 3 em 322 de 324 amostras, carregando); nenhum throttling provocado nas sessões controladas D1 e M3 (P8) | Throttling em mais de 80% dos dias-aparelho no uso real (SRINIVASA et al., 2021) [R4]; queda de até 34% na taxa de quadros (BHAT; GUMUSSOY; OGRAS, 2019) [R2] | Nossa base de casos reais é insuficiente. A V1 (#79) tenta provocar throttling com carga de CPU e GPU por 10 a 15 minutos |
| Acesso aos sinais | Sem root nem USB, com teto bloqueado em um dos dois aparelhos (P1) | Os trabalhos acadêmicos usam acesso ao kernel, placas de desenvolvimento ou medição externa [R2, R3] | É a principal diferença e a contribuição do Hornet, ao custo de sinais mais pobres |
| Custo computacional | Detector em O(N) sobre 10 leituras, sem modelo treinado; custo não medido | O agente de ML do zTT custa de 45 a 150 mW no Jetson TX2 (KIM et al., 2021); z-score em 3,20 ms (PIRES; VASCONCELOS, 2026) [R1] | Compatível com a escolha por linha de base determinística. Medir o custo seria trabalho futuro |
| Método de avaliação | Recall e falsos positivos na série sintética; casos manuais no aparelho | Matriz de confusão, precisão, recall e F1 (SAITO; REHMSMEIER, 2015; SRINIVASA et al., 2021) [R4] | A V1 (#79) acrescenta matriz de confusão, precisão e F1 por cenário |
| Resultados de campo da V1 | Sessão real de 27 min (324 amostras, aparelho carregando, sem rótulo de cenário): status 2 ou mais em 322 amostras, app confirmou em todas; detector de temperatura sozinho com recall de 0% (bateria entre 41,0 e 44,9 °C, sem pico) (`docs/validacao/avaliacao-poc.md`) | Avaliação por matriz de confusão, precisão e recall (SAITO; REHMSMEIER, 2015) [R4] | O resultado contra o status térmico é circular e há só 2 amostras negativas. Reforça H1 para o detector de picos, mas faltam sessões rotuladas e uma referência independente |

## 5. Alterações para a POC

### 5.1 O que se mantém

| Decisão | Base |
|---|---|
| Arquitetura determinística (detector estatístico e classificador por regras), sem ML na POC | R1: cold-start, custo energético, efeito observador e explicabilidade |
| Status térmico 2 ou mais como confirmação (regra 2) | R1, R2, R3 |
| Limiar de 45 °C e faixa de 0 a 60 °C no detector | R1 |
| Estado com motivo em texto, e sinal ausente mostrado como "indisponível" | R3 |
| Limiares de 38 e 40 °C, 0,90, 0,70 e 70% como parâmetros provisórios | R1, R4 |

### 5.2 O que muda ou é testado, por prioridade

| # | Alteração | Origem | Impacto | Esforço | Issue | Situação |
|---|---|---|---|---|---|---|
| 1 | Avisar na tela quando o teto não puder ser lido | R2, R3 (P1) | Alto | Baixo | #74 | Feito |
| 2 | Fixar o grupo de núcleos de maior frequência máxima | R2, R3 (P5) | Alto | Baixo | #74 | Feito |
| 3 | Variação mínima de 2,0 °C para PICO no app | R1 (P3) | Alto | Baixo | #74 | Feito, falta validar no aparelho |
| 4 | Piso do desvio de 0,5 °C no app | R1 | Médio | Baixo | #78 | Até 02/12 |
| 5 | Mostrar se o aparelho está carregando | R1 | Médio | Baixo | #78, #80 | Até 03/12 |
| 6 | Rotular o uso da CPU como uso deste app | R2, R3 (H5) | Médio | Baixo | #80 | Até 03/12 |
| 7 | Protocolo de avaliação com colunas de referência separadas e matriz de confusão | R4 | Alto | Médio | #79 | Até 02/12 |
| 8 | Sessão longa com CPU e GPU, sem carregador quando possível | R1, R2, R4 (P8) | Alto | Médio | #79 | Até 02/12 |
| 9 | Persistência de duas leituras antes de mostrar PICO | R1, R3 | Médio | Baixo a médio | #78 (opcional) | Só se o "Simular pico" continuar funcionando |
| 10 | Apresentar 45 °C como escolha conservadora acima da faixa ótima da bateria (15 a 35 °C), 60 °C como teto com base na literatura, e 38 e 40 °C como heurísticas provisórias | R1 (H6) | Médio | Baixo | #81, #82, #83 | Até 04/12 |
| 11 | Apresentar o Hornet como monitor para o usuário final, sem root nem USB, e não como medidor de taxa de quadros | R3 | Médio | Baixo | #81, #82, #83 | Até 04/12 |
| 12 | Conferir com o TalkBack o anúncio da mudança de estado | R3 | Baixo | Baixo | #80 (se houver tempo) | Opcional |
| 13 | Declarar que SoH e RUL não foram implementados e tratar a previsão da vida útil como trabalho futuro | R5 (H7) | Médio | Baixo | #81, #82, #83 | Até 04/12 |

### 5.3 Trabalho futuro

- Mecanismo contra travamento da janela em degraus permanentes, CUSUM unilateral e taxa de aquecimento suavizada em °C por minuto [R1].
- Folga térmica (`getThermalHeadroom`, Android 11 ou superior) como aviso antecipado, onde o fabricante a implementa [R2, R3].
- Indicação de quantos sinais estavam disponíveis na decisão, como medida simples de incerteza [R3].
- Coleta rotulada em vários aparelhos para calibrar os limiares e, depois, comparar um modelo leve de ML com a linha de base [R1].
- Previsão de vida útil da bateria, que exige leitura de tensão, corrente, contador de carga e ciclos, persistência do histórico, referência de capacidade e meses de uso em vários aparelhos [R5]. O número de aparelhos e de meses é proposta do R5, não requisito da literatura.

## 6. Divergências entre os documentos

| Ponto | Divergência | Tratamento nesta síntese |
|---|---|---|
| H2 | R2: parcialmente apoiada. R4: sem evidência | O R4 avalia o status como verdade de referência única, e o R2 avalia o status como confirmação. As duas leituras são compatíveis: confirmação sim, verdade única não |
| H6 | R1: parcialmente apoiada. R4: sem evidência | O R1 encontrou base para a faixa ótima (15 a 35 °C) e para o teto de 60 °C, mas não para 45 °C como valor, nem para 38 e 40 °C. O R4 não encontrou valores numéricos. Prevalece o R1, com a ressalva do R4 |
| R4, seção 5 | O documento declara que os vereditos finais não foram emitidos, o que o guia #63 exige | Vereditos consolidados aqui; o ajuste no R4 está na #79 |
| Bantock et al. | Citado como 2020 no texto do R3 e como 2021 na referência do R3 e no R4 | Publicado on-line em 2020 e no volume de 2021. Usar 2021, como nas referências |
| R3 | As partes interpretativas foram redigidas com apoio de IA e aguardam a conferência do autor, como o documento declara | Os vereditos do R3 usados aqui coincidem com os do R1 e do R2 |
| R5, seções 7 e 13 | O R5 descreve o P6 como encerramento do app pelo `dumpsys battery set temp 610`. A seção 11 de `telemetria-aparelho.md`, atualizada no #74, descarta a causa no app e aponta o sistema como causa provável | Prevalece a seção 11 da evidência. O ajuste no R5 está pedido ao Marcelo |
| R5, veredito | O próprio documento chama o veredito de preliminar | H7 consolidada como parcialmente apoiada, com a ressalva de que não foi testada no aparelho |

## 7. Limitações e ameaças à validade

- **Poucos aparelhos.** As medições cobrem o Moto G60 (Android 12) e o POCO X8 Pro (Android 16), além de um emulador. Outros fabricantes podem expor sinais diferentes [R1, R2, R4].
- **Sem throttling real controlado.** Em D1 e M3 o status térmico ficou em 0 e a bateria não passou de 37,3 °C. Os limiares não foram calibrados com dados rotulados [R1, R4].
- **Condições de medição.** O M3 foi feito com o aparelho no cabo USB, carregando, e com a bateria morna no início. Ambiente, carregador e capa mudam o regime térmico [R4].
- **Acesso às fontes.** Parte das fontes é fechada e foi conferida só pelo resumo e pelos metadados, como os próprios documentos declaram [R1, R3, R4].
- **Comparação indireta.** Os números da literatura vêm de outras séries, aparelhos e objetivos. A comparação da seção 4 é qualitativa.
- **H7 sem teste no aparelho.** A disponibilidade de ciclos, corrente e contador de carga no POCO X8 Pro não foi testada. O método de He et al. (2017) lê a tensão por arquivo do sistema, e esse acesso não foi testado no Android 16 [R5].
- **Rascunho.** Os resultados de campo da V1 serão incluídos depois da #79.

## 8. Documentos de origem

- R1: `docs/pesquisa/R1-anomalia-limiares.md` (Bruno, PR #75)
- R2: `docs/pesquisa/R2-cpu-termico.md` (David, PR #71)
- R3: `docs/pesquisa/R3-solucoes-existentes.md` (Eduardo, PR #72)
- R4: `docs/pesquisa/R4-avaliacao-validacao.md` (Marcelo, PR #77)
- R5: `docs/pesquisa/R5-vida-util-bateria.md` (Marcelo, PR #88)
- Evidências: `docs/evidencias/metrica-sintetica.md`, `docs/evidencias/telemetria-aparelho.md`, `docs/validacao/` e `docs/evidencias/app/`

As referências em ABNT (NBR 6023) de cada fonte citada estão na seção de referências do documento de origem indicado entre colchetes.
