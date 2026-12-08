# Pesquisa de estado da arte

Pesquisa da fase 3 do Hornet, feita para fundamentar a POC (guia #63). Cada documento responde a hipóteses do projeto e termina em recomendações. A síntese cruza todos eles.

| Código | Tema | Responsável | Hipóteses | Documento |
|---|---|---|---|---|
| R1 | Detecção de anomalia e limiares térmicos | Bruno | H1, H4, H6 | [R1-anomalia-limiares.md](R1-anomalia-limiares.md) |
| R2 | Frequência da CPU, DVFS e gerenciamento térmico | David | H2, H3, H5 | [R2-cpu-termico.md](R2-cpu-termico.md) |
| R3 | Soluções existentes e experiência de uso | Eduardo | H1 | [R3-solucoes-existentes.md](R3-solucoes-existentes.md) |
| R4 | Método de avaliação e validação | Marcelo | H2, H6 | [R4-avaliacao-validacao.md](R4-avaliacao-validacao.md) |
| R5 | Viabilidade da previsão de vida útil da bateria | Marcelo | H7 | [R5-vida-util-bateria.md](R5-vida-util-bateria.md) |
| R6 | Síntese e comparação com outros trabalhos | Célio | H1 a H7 | [sintese-estado-da-arte.md](sintese-estado-da-arte.md) |

Os PDFs de acesso aberto das fontes estão em [fontes/](fontes/), em uma pasta por documento.

## Resumo em uma página

**Problema.** Celulares reduzem o desempenho quando esquentam (thermal throttling), e a temperatura da bateria sozinha não mostra isso de forma confiável.

**O que a literatura diz sobre as nossas hipóteses.**

| Hipótese | Veredito |
|---|---|
| H1. A temperatura da bateria sozinha não basta | Apoiada: a bateria demora a esquentar em relação ao processador, e o Android usa vários sensores |
| H2. O status térmico do Android confirma throttling | Parcialmente apoiada: confirma quando é 2 ou mais, mas status 0 não exclui throttling |
| H3. Frequência ou teto baixos com uso alto e bateria quente indicam throttling | Parcialmente apoiada: o teto também cai por economia de energia ou política do fabricante |
| H4. Z-score com janela de 10 é uma linha de base razoável | Parcialmente apoiada: leve e explicável, mas frágil com a resolução e os saltos do sensor |
| H5. O uso de CPU do próprio app representa a carga | Refutada para jogos e outros apps, porque mede só o Hornet |
| H6. Os limiares atuais têm base | Parcialmente apoiada: o teto de 60 °C e a faixa ótima de 15 a 35 °C têm base; 45 °C é escolha conservadora; 38 e 40 °C são heurísticas provisórias |
| H7. Dá para prever a vida útil da bateria sem root | Parcialmente apoiada: há método por tensão em aparelhos móveis, mas exige protocolo longo e capacidade medida; fica como trabalho futuro |

**Onde o Hornet se posiciona.** As soluções que classificam throttling são APIs para desenvolvedores, e as que reúnem vários sinais exigem cabo USB, adb ou ambiente de desenvolvimento. O Hornet é um monitor contínuo para o usuário final, sem root nem USB, que combina quatro sinais em um estado com o motivo escrito.

**O que mudou por causa da pesquisa.** Aviso de teto indisponível, grupo de núcleos fixo na leitura de frequência e variação mínima de 2,0 °C para pico (#74). Também entraram o piso do desvio de 0,5 °C e o estado de carregamento (#78), o rótulo do uso da CPU (#80) e o protocolo de avaliação com matriz de confusão (#79).

**O que fica para depois.** Calibrar os limiares com dados rotulados de vários aparelhos, detectar aquecimento gradual, usar a folga térmica do Android e só então comparar um modelo de ML com a linha de base. A previsão de vida útil da bateria (H7) também fica para depois: exige tensão, corrente, histórico e uma referência de capacidade, e a POC não apresenta SoH nem RUL.
