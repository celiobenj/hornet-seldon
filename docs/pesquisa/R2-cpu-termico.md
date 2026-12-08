# R2: Frequência da CPU, DVFS e gerenciamento térmico no Linux e no Android

- **Código da pesquisa:** R2
- **Issue:** #65 (guia metodológico na Issue #63)
- **Responsável:** David Israel (`DavidIsrael1026`)
- **Revisor:** Eduardo Negreiros (`ewmneng25`)
- **Data da busca:** 29/11/2026
- **Pasta de PDFs:** `docs/pesquisa/fontes/R2/` (padrão `SobrenomeAno-palavra.pdf`, apenas acesso aberto ou repositório institucional)

## 1. Pergunta e escopo

### Pergunta de pesquisa (Issue #65)

> Como o Linux e o Android controlam frequência e temperatura (`cpufreq`, governors, framework térmico, Thermal HAL), o que cada sinal que lemos significa de fato e quão confiável é como indicador de throttling?

### Hipóteses avaliadas

- **H2:** O status térmico do Android (`PowerManager.getCurrentThermalStatus()`) serve como confirmação (quase verdade de referência) de throttling.
- **H3:** Frequência atual abaixo do máximo, ou teto de frequência reduzido, junto com uso alto da CPU e bateria quente, indica throttling.
- **H5:** O uso de CPU do próprio processo é um proxy aceitável da carga quando o uso do sistema não está acessível.

### Escopo técnico

Esta revisão cobre cinco frentes diretamente ligadas à arquitetura de telemetria e classificação de throttling do projeto Hornet:

1. **DVFS e governors do `cpufreq`:** definição e relação entre `scaling_cur_freq`, `cpuinfo_max_freq` e `scaling_max_freq`, agentes capazes de alterar o teto de frequência e distinção entre redução de teto de origem térmica e reduções decorrentes de política de energia, perfil do fabricante ou modo de jogo (impacto direto nas regras 3 e 4 do classificador).
2. **Status térmico do Android:** critérios de classificação do Thermal HAL para os níveis `NONE` (0) a `SHUTDOWN` (6), relação com temperaturas de sensores internos e de carcaça (`SKIN`) e condições em que `PowerManager.getThermalHeadroom()` retorna valores válidos ou `NaN` (como observado na validação D1).
3. **CPUs heterogêneas (`big.LITTLE` e arranjos de três grupos):** interpretação de frequência por `policy` e definição de indicador adequado de carga e limitação em processadores com múltiplos domínios de frequência (relacionado ao problema P5 registrado no ensaio M3).
4. **Limites de leitura sem root no Android:** impacto de políticas SELinux sobre o `sysfs` (como o erro `Permission denied` em `scaling_max_freq` no POCO X8 Pro, problema P1) e sobre `/proc/stat` e `/proc/loadavg`, bem como a viabilidade de alternativas sem privilégios para observar carga de CPU do sistema ou de outros aplicativos.
5. **Variação entre fabricantes e versões do Android:** diferenças de implementação entre plataformas de SoC (Qualcomm, MediaTek, Exynos e Tensor) e evoluções entre versões do sistema operacional.

Ficam fora do escopo de R2 a calibração estatística do detector de anomalias térmicas de bateria (tema R1), a análise de aplicativos concorrentes e experiência de uso (tema R3), o protocolo e métricas de validação em campo (tema R4) e a viabilidade de estimativa de vida útil da bateria (tema R5).

## 2. Método de busca

A revisão foi conduzida em **29/11/2026**, combinando busca direcionada em bases acadêmicas de acesso aberto (Google Scholar e arXiv) e consulta direta à documentação oficial de engenharia do kernel Linux, do Android Open Source Project (AOSP) e do Android Developers.

### Palavras-chave

- **Português:** frequência da CPU, escalonamento dinâmico de tensão e frequência, DVFS, `cpufreq`, governor, gerenciamento térmico, thermal throttling, Thermal HAL, `PowerManager`, CPU heterogênea, uso da CPU, Android, Linux, SELinux.
- **Inglês:** CPU frequency, DVFS, dynamic voltage and frequency scaling, `cpufreq`, governor, thermal management, thermal throttling, Thermal HAL, `PowerManager`, ADPF, heterogeneous CPU, `big.LITTLE`, CPU usage, `/proc/stat`, Android, Linux kernel, SELinux.

### Strings de busca

Foram executadas três strings de busca principais para cobrir DVFS e comportamento térmico em dispositivos móveis, throttling em processadores heterogêneos e restrições de telemetria sem root no Android:

1. **DVFS / Android / thermal:** `(DVFS OR "dynamic voltage and frequency scaling") AND (smartphone OR Android) AND thermal`
2. **Thermal throttling / big.LITTLE / heterogeneous:** `"thermal throttling" AND ("big.LITTLE" OR heterogeneous) AND mobile`
3. **Android / cpufreq / SELinux / CPU usage:** `Android AND (cpufreq OR scaling_max_freq) AND SELinux AND ("CPU usage" OR "/proc/stat")`

### Registro das buscas

| Base ou fonte | String de busca ou consulta | Data | Filtros aplicados | Escopo triado | Selecionados para leitura integral |
|---|---|---|---|---|---:|
| Google Scholar | `(DVFS OR "dynamic voltage and frequency scaling") AND (smartphone OR Android) AND thermal` | 29/11/2026 | Acesso aberto, foco em Android/Linux mobile, preferência 2021 a 2026 | Triagem por título e resumo em estudos empíricos com smartphones comerciais | 1 (`Kim2021-ztt-dvfs.pdf`) |
| arXiv | `"thermal throttling" AND ("big.LITTLE" OR heterogeneous) AND mobile` | 29/11/2026 | Acesso aberto (`cs.*`), foco em avaliação empírica em SoCs móveis heterogêneos | Triagem por título e resumo em estudos com medição em aparelho físico | 1 (`Bhat2019-thermal-mobile.pdf`) |
| Documentação oficial Linux Kernel (`docs.kernel.org`) | Consulta direta às seções `admin-guide/pm/cpufreq.html` e `driver-api/thermal/sysfs-api.html` | 29/11/2026 | Documentação oficial vigente do kernel Linux | Subsistema `cpufreq` e framework térmico genérico (`sysfs`) | 2 (F01 e F02) |
| Documentação oficial Android / AOSP (`source.android.com` e `developer.android.com`) | Consulta direta a `thermal-mitigation`, referência `PowerManager`, guia ADPF Thermal e consulta complementar com string `Android AND (cpufreq OR scaling_max_freq) AND SELinux AND ("CPU usage" OR "/proc/stat")` | 29/11/2026 | Documentação oficial vigente da plataforma Android e APIs públicas (API 29+) | Mitigação térmica (Thermal HAL), `PowerManager`, ADPF e restrições de acesso sem privilégios | 3 (F03, F04 e F05) |

Total de fontes lidas e fichadas: **7 fontes** (5 documentações oficiais de engenharia e 2 artigos científicos com PDF de acesso aberto arquivado no repositório).

### Critérios de inclusão

- Documentação oficial de engenharia (kernel Linux, AOSP e Android Developers) ou artigos científicos com texto completo em acesso aberto para conferência direta de método e resultados.
- Foco em sistemas Android ou Linux embarcado/móvel, cobrindo `cpufreq`, DVFS, framework térmico, Thermal HAL, arquiteturas heterogêneas (`big.LITTLE`) ou leitura de telemetria sem root.
- Preferência por publicações dos últimos 5 anos (2021 a 2026), admitindo-se estudos empíricos anteriores relevantes (caso de Bhat, Gumussoy e Ogras, 2019, incluído por apresentar medições controladas em smartphone comercial e placa `big.LITTLE`) e documentação oficial continuamente mantida.
- Identificação verificável por DOI ou URL oficial ativa.

### Critérios de exclusão

- Artigos sem acesso aberto ao texto completo que impeçam a verificação direta de método, plataforma e resultados.
- Materiais secundários sem rastreabilidade primária (blogs opinativos ou postagens de fórum sem respaldo em documentação oficial ou experimento verificável).
- Estudos restritos a servidores, data centers ou desktops x86 sem aplicabilidade a smartphones Android ou processadores ARM heterogêneos.
- Registros duplicados entre Google Scholar e arXiv.

### Critério de arquivamento de PDFs

Apenas os dois artigos científicos de acesso aberto foram arquivados em `docs/pesquisa/fontes/R2/`, padronizados no formato `SobrenomeAno-palavra.pdf` a partir do sobrenome do primeiro autor real:

- `docs/pesquisa/fontes/R2/Bhat2019-thermal-mobile.pdf` (primeiro autor: Ganapati Bhat, 2019; acesso aberto via arXiv).
- `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf` (primeiro autor: Seyeon Kim, 2021; ACM MobiSys '21 com artefatos avaliados e texto aberto).

As cinco documentações oficiais de engenharia são referenciadas pelas respectivas URLs canônicas ativas.

## 3. Fichamento das fontes

Os fichamentos a seguir cobrem todas as 7 fontes efetivamente lidas e conferidas. Os dois PDFs de acesso aberto estão armazenados em `docs/pesquisa/fontes/R2/` (`Bhat2019-thermal-mobile.pdf` e `Kim2021-ztt-dvfs.pdf`), enquanto as 5 fontes oficiais correspondem às páginas canônicas do kernel Linux, do AOSP e do Android Developers.

### Fonte F01: Linux Kernel Documentation - CPU Performance Scaling

- **Título:** CPU Performance Scaling
- **Autores:** The Linux Kernel Organization (autoria técnica principal: Rafael J. Wysocki)
- **Ano:** Documentação contínua (acesso em 29/11/2026)
- **Tipo / acesso:** Documentação oficial de engenharia (acesso aberto)
- **DOI ou URL:** https://docs.kernel.org/admin-guide/pm/cpufreq.html
- **Arquivo no repositório:** Não aplicável (documentação oficial online)
- **Problema:** Definir a arquitetura, os objetos de política (`struct cpufreq_policy`), os governors e os atributos `sysfs` pelos quais o kernel Linux gerencia o escalonamento dinâmico de tensão e frequência (DVFS) da CPU.
- **Método:** Especificação técnica da arquitetura do subsistema `cpufreq`, detalhando o núcleo do subsistema, os drivers de escalonamento, os algoritmos de governors (incluindo `ondemand`, `conservative`, `performance`, `powersave` e `schedutil`) e o contrato de cada arquivo exposto em `/sys/devices/system/cpu/cpufreq/policyN/`.
- **Resultado:** Estabelece formalmente a semântica dos três atributos lidos pelo Hornet: `cpuinfo_max_freq` (somente leitura, limite máximo de hardware suportado pela policy, em kHz), `scaling_max_freq` (leitura e escrita, teto de política atualmente permitido ao governor, em kHz, modificável por administradores, daemons de energia ou dispositivos de resfriamento do kernel) e `scaling_cur_freq` (somente leitura, frequência atual determinada ou solicitada pelo núcleo/driver do `cpufreq` para a policy, em kHz). Mostra que cada `policy` agrupa núcleos lógicos que compartilham domínio de clock/tensão e que o governor `schedutil` utiliza diretamente a estimativa de carga do escalonador (PELT) para variar `scaling_cur_freq` continuamente entre o mínimo e o teto permitido.
- **O que faltou resolver:** Não trata das restrições específicas de SELinux aplicadas no espaço de usuário Android (`untrusted_app`) nem das convenções proprietárias de fabricantes de smartphones sobre permissões de leitura em `scaling_max_freq`.
- **O que aproveitamos:** Fundamenta a distinção exata entre limite físico (`cpuinfo_max_freq`), teto de política (`scaling_max_freq`) e frequência instantânea solicitada (`scaling_cur_freq`), bem como o agrupamento por `policyN` em CPUs heterogêneas e o fato de que `scaling_max_freq` pode ser reduzido por qualquer agente de política de energia, não apenas por controle térmico.

### Fonte F02: Linux Kernel Documentation - Generic Thermal Sysfs driver How To

- **Título:** Generic Thermal Sysfs driver How To
- **Autores:** The Linux Kernel Organization (autoria técnica principal: Zhang Rui e Sujith Thomas)
- **Ano:** Documentação contínua (acesso em 29/11/2026)
- **Tipo / acesso:** Documentação oficial de engenharia (acesso aberto)
- **DOI ou URL:** https://docs.kernel.org/driver-api/thermal/sysfs-api.html
- **Arquivo no repositório:** Não aplicável (documentação oficial online)
- **Problema:** Padronizar a infraestrutura do kernel Linux para monitorar sensores de temperatura, definir pontos de disparo (trip points) e coordenar dispositivos de resfriamento (cooling devices) via `sysfs`.
- **Método:** Especificação das interfaces de driver do framework térmico genérico (`/sys/class/thermal/`), descrevendo o registro de zonas térmicas (`thermal_zoneX`), dispositivos de resfriamento (`cooling_deviceY`), tipos de trip points (passive, active, hot e critical) e políticas de governors térmicos (como `step_wise`, `fair_share`, `user_space` e `power_allocator`).
- **Resultado:** Detalha o mecanismo pelo qual zonas térmicas acionam dispositivos de resfriamento em estados discretos de `0` (resfriamento mínimo) até `max_state` (mitigação máxima). Quando uma CPU é registrada como cooling device (`cpufreq_cooling`), o aumento do estado de resfriamento impõe redução no limite superior de frequência da policy correspondente. Governors como `step_wise` atuam de forma reativa degrau a degrau ao cruzar um trip point passivo, enquanto `power_allocator` (IPA) aplica controle PID baseado em orçamento de potência sustentável.
- **O que faltou resolver:** Não especifica quais zonas térmicas são mapeadas ao framework Android acima do kernel nem garante acesso de leitura sem privilégios a `/sys/class/thermal/` em aplicativos Android comuns.
- **O que aproveitamos:** Confirma que o kernel pode iniciar mitigação térmica em nível de `cpufreq` de forma autônoma (por trip points passivos locais de CPU/SoC) independentemente da notificação de nível de severidade de carcaça enviada ao espaço de usuário do Android.

### Fonte F03: Android Open Source Project (AOSP) - Thermal mitigation

- **Título:** Thermal mitigation
- **Autores:** Android Open Source Project (Google)
- **Ano:** Documentação contínua (acesso em 29/11/2026)
- **Tipo / acesso:** Documentação oficial de engenharia (acesso aberto)
- **DOI ou URL:** https://source.android.com/docs/core/power/thermal-mitigation
- **Arquivo no repositório:** Não aplicável (documentação oficial online)
- **Problema:** Definir a arquitetura oficial de mitigação térmica do Android entre hardware, Thermal HAL (HIDL 2.0 e AIDL), serviço de sistema (`ThermalManagerService`) e aplicativos.
- **Método:** Documentação arquitetural e de integração de fabricantes (OEMs) no AOSP, especificando tipos de sensores monitorados (como `SKIN`, `CPU`, `GPU`, `BATTERY` e porta USB), dispositivos de resfriamento, callbacks assíncronos e a escala padronizada de severidade de throttling (`ThrottlingSeverity`).
- **Resultado:** Define os sete níveis de severidade do Thermal HAL: `NONE` (0, sem throttling), `LIGHT` (1, mitigação leve sem impacto perceptível na experiência de uso), `MODERATE` (2, mitigação moderada, com recomendação para sistema e apps reduzirem carga), `SEVERE` (3, throttling acentuado com impacto claro em UX, limitação de CPU/GPU, brilho e jobs em segundo plano), `CRITICAL` (4, redução ao mínimo operacional), `EMERGENCY` (5, desligamento de subsistemas críticos como câmera e modem) e `SHUTDOWN` (6, desligamento imediato de proteção). Esclarece que a temperatura de carcaça (`SKIN`) é central para conforto e segurança e que o mapeamento entre leituras físicas de sensores e os níveis de severidade é configurado por cada fabricante/modelo na implementação do Thermal HAL.
- **O que faltou resolver:** Não impõe temperaturas absolutas uniformes para a transição entre `NONE`, `LIGHT`, `MODERATE` e `SEVERE` entre fabricantes diferentes, nem obriga a exposição pública de `scaling_max_freq` para aplicativos de terceiros.
- **O que aproveitamos:** Valida o uso do nível `MODERATE` (2) ou superior como confirmação oficial de mitigação térmica no Android (regra 2 do classificador), mas demonstra que os limiares são específicos por OEM/SoC e que mitigações leves ou locais de silício podem ocorrer antes da transição para `MODERATE`.

### Fonte F04: Android Developers - PowerManager API Reference

- **Título:** PowerManager (Android API Reference)
- **Autores:** Android Developers (Google)
- **Ano:** Documentação contínua (acesso em 29/11/2026)
- **Tipo / acesso:** Documentação oficial de API (acesso aberto)
- **DOI ou URL:** https://developer.android.com/reference/android/os/PowerManager
- **Arquivo no repositório:** Não aplicável (documentação oficial online)
- **Problema:** Documentar a interface pública do SDK Android disponível a aplicativos sem privilégios para consultar o estado térmico do dispositivo e prever margem térmica antes de throttling severo.
- **Método:** Referência técnica oficial da classe `android.os.PowerManager`, detalhando assinaturas, níveis de API mínimos, constantes `THERMAL_STATUS_*`, listeners (`OnThermalStatusChangedListener`), `getCurrentThermalStatus()`, `getThermalHeadroom(int forecastSeconds)` e `getThermalHeadroomThresholds()`.
- **Resultado:** Especifica que `getCurrentThermalStatus()` foi introduzido na API 29 (Android 10) e retorna inteiros de `0` (`THERMAL_STATUS_NONE`) a `6` (`THERMAL_STATUS_SHUTDOWN`). Especifica ainda que `getThermalHeadroom(int forecastSeconds)` foi introduzido na API 30 (Android 11), retorna um valor em ponto flutuante normalizado em que `1.0` corresponde ao limiar de `THERMAL_STATUS_SEVERE` e pode retornar `NaN` caso o dispositivo não ofereça suporte no HAL, caso não haja amostras suficientes para extrapolação ou caso a consulta seja feita em intervalo excessivamente curto (não há ganho em consultar mais de uma vez por segundo devido à inércia dos sensores de pele). A partir do Android 15 (API 35), `getThermalHeadroomThresholds()` permite consultar o mapa de limiares por nível de severidade específico do aparelho.
- **O que faltou resolver:** Não oferece API pública sem privilégios para ler utilização global de CPU do sistema ou frequências de todos os processos ativos, mantendo aplicativos comuns restritos a informações térmicas agregadas e métricas do próprio processo.
- **O que aproveitamos:** Confirma a exigência de proteção por versão de SDK (`API 29+`) no `StatusTermicoSource`, justifica tecnicamente o retorno `NaN` de `getThermalHeadroom(0)` no Moto G60 (validação D1) e embasa a decisão de manter `getThermalHeadroom()` fora do classificador principal da POC.

### Fonte F05: Android Developers - Thermal API / ADPF

- **Título:** Thermal API (Android Dynamic Performance Framework - ADPF)
- **Autores:** Android Developers (Google)
- **Ano:** Documentação contínua (acesso em 29/11/2026)
- **Tipo / acesso:** Documentação oficial de engenharia (acesso aberto)
- **DOI ou URL:** https://developer.android.com/games/optimize/adpf/thermal
- **Arquivo no repositório:** Não aplicável (documentação oficial online)
- **Problema:** Orientar desenvolvedores de jogos e aplicativos pesados sobre como monitorar o estado térmico e adaptar a carga de trabalho antes que o sistema aplique throttling severo de CPU e GPU.
- **Método:** Guia oficial de integração da Thermal API do ADPF em Kotlin/Java (`PowerManager`) e NDK/C++ (`<android/thermal.h>`), recomendando estratégias de leitura por listener (`OnThermalStatusChangedListener`), consulta periódica de `getThermalHeadroom()` e faixas de adaptação de qualidade gráfica.
- **Resultado:** Informa que alguns aparelhos ainda não suportam plenamente a API e retornam `THERMAL_STATUS_NONE` independentemente da folga térmica e do throttling real, de modo que um status `NONE` persistente não garante ausência de throttling; por isso, a página recomenda `getThermalHeadroom()` em vez de `getCurrentThermalStatus()`. Se a folga estiver alta (por exemplo, 0,85 ou mais) e o status continuar `NONE`, o status provavelmente não foi atualizado. Orienta não chamar `getThermalHeadroom()` mais de uma vez a cada 10 segundos, pois chamadas frequentes retornam `NaN`, e considera a API indisponível se o primeiro valor for `NaN`. (A referência do `PowerManager` é menos restritiva: diz não haver ganho acima de cerca de uma chamada por segundo.)
- **O que faltou resolver:** É projetado para que o próprio jogo adapte sua carga interna (resolução, sombras, taxa de quadros alvo), e não para que um aplicativo externo de observabilidade meça a utilização de CPU de um jogo em primeiro plano.
- **O que aproveitamos:** Reforça a avaliação parcial de H2 (status `NONE` não descarta throttling precoce de DVFS e `getThermalHeadroom()` exige fallback quando retorna `NaN`) e confirma que perfis de modo de jogo podem alterar políticas de desempenho sem que haja superaquecimento.

### Fonte F06: Bhat, Gumussoy e Ogras (2019)

- **Título:** Power and Thermal Analysis of Commercial Mobile Platforms: Experiments and Case Studies
- **Autores:** Ganapati Bhat, Suat Gumussoy e Umit Y. Ogras
- **Ano:** 2019
- **Tipo / acesso:** Artigo científico em anais de conferência (DATE 2019 Special Session, pp. 144-149; versão preprint de acesso aberto no arXiv:1904.09814v1)
- **DOI ou URL:** https://arxiv.org/abs/1904.09814 (DOI arXiv: https://doi.org/10.48550/arXiv.1904.09814)
- **Arquivo no repositório:** `docs/pesquisa/fontes/R2/Bhat2019-thermal-mobile.pdf`
- **Problema:** Caracterizar empiricamente o impacto do thermal throttling de governors padrão sobre o desempenho de aplicativos populares em smartphones comerciais e propor controle térmico seletivo por aplicação que evite penalizar todo o sistema quando um processo em segundo plano provoca aquecimento.
- **Método:** Estudo experimental em duas etapas. Na primeira, avalia cinco aplicativos populares da Google Play Store (jogos Paper.io e Stickman Hook, compras Amazon, videoconferência Google Hangouts e rede social Facebook) em um smartphone comercial Huawei Nexus 6P (Qualcomm Snapdragon 810: 4 núcleos Cortex-A53 LITTLE, 4 núcleos Cortex-A57 big e GPU Adreno 430, Android 7), comparando o governor térmico padrão habilitado versus desabilitado, medindo temperatura do encapsulamento do chip, distribuição de frequências de CPU/GPU, taxa de quadros mediana (FPS) e potência via sistema de aquisição National Instruments PXIe-4081 a 1 kHz. Na segunda etapa, implementa um algoritmo baseado em análise de estabilidade de ponto fixo potência-temperatura, invocado a cada 100 ms com janela de 1 s de utilização por processo para migrar o processo mais consumidor para o cluster LITTLE, avaliado em placa Odroid-XU3 (Samsung Exynos 5422: 4x Cortex-A15 big, 4x Cortex-A7 LITTLE, GPU Mali T628, Android 7.1, kernel 3.10.9, ventoinha desativada) executando 3DMark e Nenamark3 com carga `basicmath large` (BML) em segundo plano.
- **Resultado:** No Nexus 6P, o governor térmico padrão conteve a temperatura do chip (por exemplo, em Stickman Hook a temperatura sem throttling sobe bem acima da curva com throttling após cerca de 50 s, conforme a Figura 4; os valores exatos estão apenas no gráfico), mas degradou a taxa de quadros mediana em até 34%: Paper.io caiu de 35 para 23 FPS (-34%, com uso das frequências máximas de GPU de 510 MHz e 600 MHz caindo a zero e operação em 390 MHz saltando de 15% para 67%); Stickman Hook caiu de 59 para 40 FPS (-32%); Facebook caiu de 35 para 24 FPS (-31%); Amazon (dominado por CPU) caiu de 35 para 28 FPS (-20%, com uso dos núcleos big em 960 MHz caindo de 32% para 23% e operação na menor frequência de 384 MHz subindo de 25% para 37%); e Google Hangouts caiu de 42 para 38 FPS (-10%). Os autores demonstram ainda que governors de frequência (como `interactive`) e governors térmicos podem operar de forma contraditória e que os governors térmicos padrão reduzem a frequência de todos os recursos do sistema indiscriminadamente. Na Odroid-XU3, com o governor padrão (trip points + ARM IPA), a carga BML elevou a potência total para 3,65 W (participação do cluster big de 38% para 60%) e reduziu 3DMark GT1 de 97 para 86 FPS; com a migração seletiva de BML para o cluster LITTLE, a participação do cluster big na potência caiu de 60% para 42% e a do LITTLE subiu de 7% para 16% (o texto não informa a potência total nesse caso) e o desempenho em primeiro plano foi preservado (93 FPS em GT1, 51 FPS em GT2 e 3,5 níveis em Nenamark3).
- **O que faltou resolver:** Exigiu desabilitar ou modificar governors no kernel, usar sensores internos de potência da placa Odroid-XU3 e instrumentação externa NI DAQ no Nexus 6P, em versões antigas do Android (7 / 7.1), sem abordar coleta de telemetria sem root sob SELinux moderno nem o Thermal HAL introduzido no Android 10.
- **O que aproveitamos:** Fornece evidência empírica direta de que o throttling de CPU em SoCs `big.LITTLE` se manifesta primeiro e com maior impacto nos núcleos `big` (como no app Amazon) e na GPU em jogos, comprova o conflito entre governors de frequência e térmicos e reforça a prioridade de monitorar o cluster de alto desempenho na resolução de P5.

### Fonte F07: Kim et al. (2021)

- **Título:** zTT: Learning-based DVFS with Zero Thermal Throttling for Mobile Devices
- **Autores:** Seyeon Kim, Kyungmin Bin, Sangtae Ha, Kyunghan Lee e Song Chong
- **Ano:** 2021
- **Tipo / acesso:** Artigo científico revisado por pares em anais de conferência (ACM MobiSys '21, pp. 41-53; texto completo aberto e artefatos avaliados/reproduzidos pela ACM)
- **DOI ou URL:** https://doi.org/10.1145/3458864.3468161
- **Arquivo no repositório:** `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf`
- **Problema:** Superar duas limitações dos governors DVFS convencionais de Linux e Android (`interactive`, `performance`, `schedutil` com EAS, `simple_ondemand` e `msm_adreno_tz`): serem agnósticos ao desempenho da aplicação (operando apenas por utilização de CPU/GPU em governors separados) e não se adaptarem a mudanças dinâmicas do ambiente térmico (capa protetora, bolso, carregamento, temperatura ambiente), resultando em aquecimento acima do TDP e queda brusca de frequência por thermal throttling.
- **Método:** Primeiro realiza medições empíricas de características térmicas, acoplamento CPU-GPU e variação ambiental (ambiente interno a 25 °C, capa protetora, bolso e carregamento sem fio) em duas plataformas: NVIDIA JETSON TX2 (Ubuntu 16.04, kernel 4.4, CPU 0,3 a 2,0 GHz) e smartphone Google Pixel 3a (Android 9.0 Pie, kernel 4.9, CPU `big.LITTLE` ARM Cortex-A55 LITTLE 0,3 a 1,7 GHz + ARM Cortex-A75 big 0,3 a 1,9 GHz, GPU Adreno 615). Lê frequências e temperaturas via `sysfs` (`/sys/devices/virtual/thermal/thermal_zone[label]/temp`), potência via INA3221 (TX2) e monitor Monsoon (Pixel 3a) e taxa de quadros via OpenCV2, `requestAnimationFrame()` e logs do `SurfaceFlinger`. Em seguida propõe e avalia o controlador zTT baseado em Deep Q-Network (DRL) que ajusta conjuntamente clocks de CPU e GPU com ações de resfriamento preventivo, transferência de aprendizado e cópias de amostras na memória de replay, comparado aos governors padrão e ao estado da arte Maestro (controle PI térmico) nos aplicativos Aquarium, YOLO e renderização de vídeo (TX2) e Showroom VR, Skype e Call of Duty 4 (Pixel 3a).
- **Resultado:** Demonstra que: (i) uma mesma frequência de CPU gera temperaturas muito diferentes conforme a utilização exigida por cada aplicação; (ii) CPU e GPU possuem forte acoplamento térmico (elevar o clock da GPU eleva a temperatura da CPU mesmo mantendo o clock da CPU fixo); (iii) o ambiente externo e o carregamento alteram drasticamente a temperatura em regime permanente no Pixel 3a, com Skype e gravação de vídeo ultrapassando o limiar de throttling de CPU (>65 °C) sob capa protetora, bolso ou carregamento sem fio. Na avaliação comparativa, o zTT manteve a taxa de quadros alvo sem acionar thermal throttling, reduzindo o consumo médio de potência em 37,4% (alvo de 20 FPS) e 23,9% (alvo de 30 FPS) em renderização de vídeo na TX2 frente ao DVFS padrão (além de redução de 7,5% de potência após aprender o thermal headroom interno) e alcançando maior FPS que o Maestro no Pixel 3a dentro do limite de 65 °C nos quatro ambientes, com sobrecarga de 45 a 150 mW e latência de decisão entre 30 e 183 ms na TX2. Na discussão, os autores também observam que o Android concentra ciclos de processamento no aplicativo em primeiro plano enquanto congela ou coloca em modo doze aplicativos em segundo plano, e que depender apenas de utilização de CPU de processo é insuficiente para caracterizar demanda de aplicação.
- **O que faltou resolver:** Exige controle privilegiado para escrever frequências de CPU e GPU, leitura de zonas térmicas via `sysfs`, logs privilegiados de `SurfaceFlinger` e monitor de potência externo (Monsoon) em Android 9, sem tratar das restrições de `untrusted_app` sob SELinux nem do Thermal HAL introduzido no Android 10+.
- **O que aproveitamos:** Comprova o acoplamento térmico CPU-GPU e o efeito do carregamento/ambiente sobre a temperatura (ajudando a explicar por que carga curta só de CPU em D1 e M3 não gerou throttling e por que bateria quente com teto reduzido exige cautela na interpretação causal de H3), explica o papel do `schedutil` com EAS em CPUs `big.LITTLE` no Android e corrobora a limitação de H5 quando o aplicativo monitorado não é o processo em primeiro plano.

## 4. Tabela cruzada

| Fonte | Sinais usados | Método de detecção/controle | Aparelho/Plataforma | Métrica | Limitação |
|---|---|---|---|---|---|
| F01 - Linux Kernel Documentation (`cpufreq.html`) | `scaling_cur_freq`, `scaling_max_freq`, `cpuinfo_max_freq`, carga do escalonador (PELT) | DVFS por `cpufreq_policy` com governors (`schedutil`, `ondemand`, `performance`, `powersave`) | Kernel Linux genérico (inclui SoCs ARM móveis) | Frequência por policy (kHz) e aderência da frequência à carga | Não trata permissões SELinux no Android nem distingue no arquivo `scaling_max_freq` a causa (térmica ou de energia) da redução do teto |
| F02 - Linux Kernel Documentation (`sysfs-api.html`) | `thermal_zoneX/temp`, `trip_point_#_temp`, `cooling_deviceY/cur_state` e `max_state` | Avaliação de trip points por governors térmicos (`step_wise`, `fair_share`, `power_allocator`/IPA) acionando cooling devices (`cpufreq_cooling`) | Kernel Linux genérico | Temperatura em miligraus Celsius e estado discreto de resfriamento (`0` a `max_state`) | Não padroniza exposição ao espaço de usuário sem root no Android nem define a política de mapeamento do Thermal HAL |
| F03 - AOSP (`thermal-mitigation`) | Sensores de `SKIN`, `CPU`, `GPU`, `BATTERY` e porta USB; cooling devices de CPU, GPU, carga e modem | Thermal HAL (HIDL 2.0 / AIDL) e `ThermalManagerService` emitindo severidades `NONE` (0) a `SHUTDOWN` (6) | Plataforma Android (API 29+ / AOSP) | Nível discreto `ThrottlingSeverity` (0 a 6) e acionamento de mitigação | Limiares numéricos de transição são definidos por cada OEM/modelo e variam amplamente entre aparelhos |
| F04 - Android Developers (`PowerManager`) | `getCurrentThermalStatus()`, `getThermalHeadroom(forecastSeconds)` e `getThermalHeadroomThresholds()` | Consulta síncrona e callbacks assíncronos (`OnThermalStatusChangedListener`) para apps sem privilégios | Android SDK (API 29+ para status; API 30+ para headroom; API 35+ para limiares) | Código térmico inteiro (0 a 6) e margem térmica normalizada (`1.0` = `SEVERE`) | `getThermalHeadroom()` retorna `NaN` sem suporte do HAL, sem amostras iniciais ou com polling excessivo; não expõe uso global de CPU |
| F05 - Android Developers (ADPF Thermal API) | Status térmico discreto, headroom preditivo (ex.: 30 s) e eventos de listener via Java/Kotlin ou NDK | Adaptação proativa de qualidade gráfica, taxa de quadros alvo e carga de threads antes de atingir `SEVERE` | Jogos e apps pesados em Android (API 29+/30+) | Headroom térmico (`< 0,8` seguro; `0,8` a `0,95` alerta; `>= 1,0` throttling) e estabilidade de FPS | Voltado à autoadaptação do próprio app em primeiro plano; status `NONE` pode atrasar ou não refletir estresse interno imediato em alguns modelos |
| F06 - Bhat, Gumussoy e Ogras (2019) | Temperatura do encapsulamento do chip, frequências de CPU (`big`/`LITTLE`) e GPU, utilização por processo (janela 1 s), potência total e por bloco | Estudo empírico (governor térmico padrão ligado vs. desligado) e controlador preditivo por ponto fixo potência-temperatura com migração seletiva para cluster LITTLE | Huawei Nexus 6P (Snapdragon 810, Android 7) e placa Odroid-XU3 (Exynos 5422 `big.LITTLE`, Android 7.1, kernel 3.10.9) | Taxa de quadros mediana (FPS), temperatura (°C), distribuição de frequências (%) e potência (W) | Requer acesso privilegiado ao kernel e medição externa/embarcada de potência em Android 7; não avalia Thermal HAL nem SELinux recente |
| F07 - Kim et al. (2021) | Frequências de CPU (`big.LITTLE`) e GPU, temperaturas de CPU/GPU via `sysfs`, potência (INA3221 / Monsoon) e FPS (`SurfaceFlinger` / OpenCV2) | Controlador DVFS conjunto CPU-GPU por aprendizado por reforço profundo (DQN) com cool-down preventivo, transfer learning e cópias de amostras (zTT) | Google Pixel 3a (Cortex-A55/A75 + Adreno 615, Android 9, kernel 4.9) e NVIDIA JETSON TX2 (Ubuntu 16.04, kernel 4.4) | FPS sustentado, potência média (W), CDF de temperatura (°C), tempo de adaptação (s) e latência de decisão (ms) | Requer privilégios de escrita em DVFS, leitura de `thermal_zone`, logs do `SurfaceFlinger` e monitor Monsoon; não opera como app comum sem root |

## 5. Achados por hipótese

A avaliação a seguir classifica cada hipótese segundo as quatro categorias previstas na Issue #63 (**apoiada**, **refutada**, **parcialmente apoiada** ou **sem evidência**), integrando a literatura fichada e as evidências experimentais coletadas no projeto (D1, M1 e M3).

### 5.1 Hipótese H2

**Enunciado:** O status térmico do Android (`PowerManager.getCurrentThermalStatus()`) serve como confirmação (quase verdade de referência) de throttling.

- **Veredito:** **Parcialmente apoiada**
- **Fontes (autor-data):** `(ANDROID OPEN SOURCE PROJECT, [s.d.]; ANDROID DEVELOPERS, [s.d.]a, [s.d.]b; LINUX KERNEL DOCUMENTATION, [s.d.]b; BHAT; GUMUSSOY; OGRAS, 2019; KIM et al., 2021)`
- **Evidências levantadas:**
  - A especificação do AOSP (`Thermal mitigation`) e a referência de `PowerManager` definem uma escala padronizada de sete níveis no Thermal HAL, de `NONE` (0) até `SHUTDOWN` (6). Quando o dispositivo reporta `MODERATE` (2) ou superior, existe confirmação oficial de que o framework e o HAL reconheceram estresse térmico com mitigação ativa ou iminente, validando o papel desse sinal como indicador de alta especificidade (baixo risco de falso positivo) na regra 2 do classificador.
  - Entretanto, o status térmico não constitui uma verdade de referência completa para ausência de throttling. Os limiares físicos que acionam cada transição de severidade variam conforme o fabricante e o modelo de SoC, sendo frequentemente calibrados em torno da temperatura de carcaça (`SKIN`) para conforto do usuário (ANDROID OPEN SOURCE PROJECT, [s.d.]).
  - Em paralelo, o framework térmico do kernel Linux (`step_wise`, `power_allocator` e `cpufreq_cooling`) e os governors de DVFS podem reduzir frequências de CPU ou GPU assim que hotspots locais do silício cruzam trip points passivos, degradando o desempenho antes de o status exposto por `PowerManager.getCurrentThermalStatus()` sair de `NONE` (0) ou enquanto ainda permanece em `LIGHT` (1) (LINUX KERNEL DOCUMENTATION, [s.d.]b; ANDROID DEVELOPERS, [s.d.]b; BHAT; GUMUSSOY; OGRAS, 2019).
  - Quanto ao sinal complementar `PowerManager.getThermalHeadroom()` (API 30+), a documentação oficial confirma que seu funcionamento depende de implementação adequada do Thermal HAL pelo fabricante, de amostras históricas iniciais e de taxa de consulta moderada (no máximo cerca de 1 Hz). Na ausência de suporte do HAL, o método retorna `NaN` de forma persistente, exatamente como ocorreu em todas as 86 amostras da validação D1 no Motorola Moto G60 (`docs/validacao/frequencia-e-status-termico.md`).

### 5.2 Hipótese H3

**Enunciado:** Frequência atual abaixo do máximo, ou teto de frequência reduzido, junto com uso alto da CPU e bateria quente, indica throttling.

- **Veredito:** **Parcialmente apoiada**
- **Fontes (autor-data):** `(LINUX KERNEL DOCUMENTATION, [s.d.]a, [s.d.]b; ANDROID OPEN SOURCE PROJECT, [s.d.]; ANDROID DEVELOPERS, [s.d.]b; BHAT; GUMUSSOY; OGRAS, 2019; KIM et al., 2021)`
- **Evidências levantadas:**
  - Pela documentação do subsistema `cpufreq`, `scaling_max_freq` menor que `cpuinfo_max_freq` demonstra objetivamente que existe um teto de política restringindo o governor abaixo da capacidade máxima de fábrica do silício (LINUX KERNEL DOCUMENTATION, [s.d.]a). Quando o kernel ativa `cpufreq_cooling` sob superaquecimento, essa limitação se reflete no teto da policy (LINUX KERNEL DOCUMENTATION, [s.d.]b).
  - Contudo, uma redução em `scaling_max_freq` não tem causa exclusivamente térmica: o mesmo atributo pode ser reduzido por modo de economia de energia, políticas do fabricante, perfis de modo de jogo (Game Mode / serviços de otimização OEM) ou limites estáticos impostos ao sistema (LINUX KERNEL DOCUMENTATION, [s.d.]a; ANDROID DEVELOPERS, [s.d.]b).
  - Já `scaling_cur_freq` varia continuamente durante a operação normal sob governors como `schedutil` (integrado ao escalonador PELT e ao Energy-Aware Scheduling - EAS) e `interactive`, acompanhando rajadas de trabalho e períodos ociosos sem implicar throttling (LINUX KERNEL DOCUMENTATION, [s.d.]a; KIM et al., 2021).
  - Além disso, Bhat, Gumussoy e Ogras (2019) mostram que governors de frequência e governors térmicos podem agir em sentidos opostos, e Kim et al. (2021) evidenciam que o acoplamento térmico CPU-GPU e o calor de carregamento elevam a temperatura mesmo com frequências constantes. Combinar redução de teto (`scaling_max_freq / cpuinfo_max_freq`) ou frequência atual baixa (`scaling_cur_freq / cpuinfo_max_freq`) com bateria quente e carga alta reduz consideravelmente falsos positivos nas regras 3, 4 e 5 do classificador, mas não garante exclusividade causal térmica. Em CPUs heterogêneas, a confiabilidade dessa heurística depende ainda de medir de forma consistente o domínio (`policy`) correto.

### 5.3 Hipótese H5

**Enunciado:** O uso de CPU do próprio processo é um proxy aceitável da carga quando o uso do sistema não está acessível.

- **Veredito:** **Parcialmente apoiada apenas em testes isolados e refutada para monitoramento de aplicativos externos** (na escala categórica da Issue #63: **refutada** para o cenário real de uso com jogos e aplicativos externos; **parcialmente apoiada** apenas sob carga controlada gerada dentro do próprio aplicativo)
- **Fontes (autor-data):** `(ANDROID DEVELOPERS, [s.d.]a; BHAT; GUMUSSOY; OGRAS, 2019; KIM et al., 2021)` e validações internas M1 (`docs/validacao/uso-cpu.md`) e M3 (`docs/evidencias/telemetria-aparelho.md`)
- **Evidências levantadas:**
  - No Android moderno sem root, políticas SELinux aplicadas ao domínio `untrusted_app` (endurecidas desde o Android 8 / API 26 com regras `neverallow` em `app_neverallows.te`) bloqueiam a leitura de `/proc/stat` e `/proc/loadavg` com erro `EACCES (Permission denied)`. Esse bloqueio foi reproduzido integralmente tanto no emulador API 37 (validação M1) quanto no aparelho físico POCO X8 Pro com Android 16 (ensaio M3).
  - A alternativa sem privilégios implementada no Plano B (`Process.getElapsedCpuTime()` combinada com `SystemClock.elapsedRealtime()` e `availableProcessors()` em `UsoCpuSource.kt`) mede exclusivamente o tempo de CPU consumido pelas threads do próprio processo do aplicativo Hornet.
  - Em testes isolados nos quais o próprio aplicativo gera a carga sintética (botão de carga em M1 e M3), o sinal acompanha adequadamente o esforço interno (subindo de ~0,1% em repouso para 93,29% a 98,31% em M1 e de 0% a 3% para 52% a 95% em M3).
  - Para o público-alvo do projeto (pessoas executando jogos pesados ou outros aplicativos exigentes em primeiro plano), o proxy falha completamente: o processo do Hornet não enxerga a utilização de CPU nem de GPU de processos externos. Ademais, conforme destacam Kim et al. (2021), o Android aloca a maior parte dos ciclos ao aplicativo em primeiro plano e restringe ou congela processos em segundo plano, fazendo com que a métrica do próprio processo permaneça próxima de 0% justamente durante o aquecimento real causado por um jogo. Adicionalmente, tanto Bhat, Gumussoy e Ogras (2019) quanto Kim et al. (2021) ressaltam que jogos móveis frequentemente sobrecarregam fortemente a GPU e a CPU em conjunto, o que torna o uso de CPU de um único processo externo ainda mais insuficiente como indicador global de carga.

## 6. Comparação com a nossa solução

### 6.1 Regras 3 e 4 do classificador atual

Conforme especificado em [docs/classificador-throttling.md](../classificador-throttling.md), o classificador utiliza a razão de teto (`tetoFrequenciaKhz / frequenciaMaximaKhz`) em comparação com o parâmetro padrão `razaoTetoImposto = 0,90`:

- **Regra 3:** quando há teto imposto (razão abaixo de `0,90`) e a temperatura da bateria atinge `40,0 °C` (`temperaturaMinimaConfirmacaoCelsius`), o estado retornado é `THROTTLING_CONFIRMADO`.
- **Regra 4:** quando há teto imposto (razão abaixo de `0,90`) e a temperatura da bateria atinge `38,0 °C` (`temperaturaMinimaAquecimentoCelsius`), o estado retornado é `THROTTLING_PROVAVEL`.

- **Confronto com a literatura:** A estrutura das regras 3 e 4 é coerente com o funcionamento do `cpufreq_cooling` no kernel Linux (LINUX KERNEL DOCUMENTATION, [s.d.]a, [s.d.]b), pois a imposição de um teto em `scaling_max_freq` combinada com bateria aquecida constitui um sinal mais forte de contenção do que a variação isolada de `scaling_cur_freq`. A exigência de bateria acima de 38 °C ou 40 °C reduz falsos positivos causados por economia de energia em aparelho frio. Contudo, a literatura evidencia duas fragilidades relevantes: primeiro, a regra depende integralmente da legibilidade de `scaling_max_freq`, que não é garantida sem root em todos os aparelhos (problema P1); segundo, mesmo acima de 38 °C, fatores como carregamento ou perfil restritivo de fabricante/modo de jogo podem combinar bateria quente com teto abaixo de 90% sem que haja mitigação térmica estrita do Thermal HAL (ANDROID DEVELOPERS, [s.d.]b; KIM et al., 2021). Já a regra 5 (`razaoFrequencia < 0,70`, `usoCpu >= 70%` e bateria `>= 38,0 °C`) depende diretamente da métrica de uso de CPU do próprio processo (H5), o que a torna funcional apenas sob carga sintética gerada pelo próprio Hornet e inativa durante jogos externos.

### 6.2 Validação D1 no Moto G60

No experimento registrado em [docs/validacao/frequencia-e-status-termico.md](../validacao/frequencia-e-status-termico.md) (Motorola Moto G60, hardware `qcom`, Android 12 / API 31, 8 núcleos em `policy0` com máximo `1804,8 MHz` e `policy6` com máximo `2304,0 MHz`), a leitura sem root funcionou continuamente para `scaling_cur_freq`, `scaling_max_freq`, `cpuinfo_max_freq` e `PowerManager.getCurrentThermalStatus()`. Em contrapartida, `PowerManager.getThermalHeadroom(0)` retornou `NaN` em todas as 86 amostras, motivando decisão `NO-GO` para esse sinal. Durante 3 minutos de carga controlada apenas de CPU, a bateria subiu de `34,1 °C` para `34,3 °C` (`+0,2 °C`), sem queda de `scaling_max_freq` nem saída de `ThermalStatus = NONE (0)`.

- **Confronto com a literatura:** O comportamento observado no Moto G60 concorda diretamente com a documentação do `PowerManager` e do ADPF (ANDROID DEVELOPERS, [s.d.]a, [s.d.]b): `getThermalHeadroom()` depende de suporte específico do Thermal HAL e de sensores de temperatura de carcaça expostos pelo fabricante, retornando `NaN` de forma legítima quando esse suporte não existe. A ausência de redução de `scaling_max_freq` e a permanência de `ThermalStatus` em `NONE (0)` também são explicadas pela literatura empírica: em Bhat, Gumussoy e Ogras (2019) e Kim et al. (2021), cargas curtas restritas à CPU sem contribuição de GPU ou restrição de dissipação (como capa protetora ou bolso) frequentemente não acumulam energia térmica suficiente para cruzar os trip points de throttling nem aquecer rapidamente a bateria, que possui inércia térmica superior à junção do SoC.

### 6.3 Problema P1 no POCO X8 Pro

No ensaio M3 em aparelho físico ([docs/evidencias/telemetria-aparelho.md](../evidencias/telemetria-aparelho.md)), realizado em um Xiaomi POCO X8 Pro (MediaTek `mt6899`, Android 16 / API 36), a leitura de `policyN/scaling_max_freq` retornou `Permission denied` nas três policies tanto para o processo do aplicativo quanto para o `adb shell`. O adaptador `FrequenciaCpuSource` trata a falha retornando `tetoFrequenciaKhz = null`, evitando exceções, porém as regras 3 e 4 do classificador ficam permanentemente inoperantes nesse aparelho e a interface não informa a indisponibilidade do teto.

- **Confronto com a literatura:** O bloqueio observado no POCO X8 Pro ilustra o endurecimento progressivo das políticas SELinux e de permissões de arquivos `sysfs` pelos fabricantes em versões recentes do Android. Como `scaling_max_freq` é um atributo de leitura e escrita no kernel Linux (LINUX KERNEL DOCUMENTATION, [s.d.]a), OEMs e mantenedores de kernel frequentemente restringem seu rótulo SELinux ou suas permissões DAC para impedir inspeção ou manipulação por processos não privilegiados, enquanto mantêm `scaling_cur_freq` e `cpuinfo_max_freq` (somente leitura) acessíveis. Como consequência arquitetural, um classificador que dependa fortemente de `scaling_max_freq` perde suas duas regras intermediárias de detecção (regras 3 e 4) em parte da base instalada, ficando dependente da regra 2 (`ThermalStatus`), da regra 5 (limitada por H5) e da regra 6 (apenas temperatura da bateria).

### 6.4 Problema P5 no ensaio M3

Conforme implementado em `FrequenciaCpuSource.kt` (`selecionarGrupoFrequencia`) e observado no ensaio M3 ([docs/evidencias/telemetria-aparelho.md](../evidencias/telemetria-aparelho.md)), em CPUs heterogêneas com máximos diferentes entre policies (`policy0` 2200 MHz, `policy4` 3200 MHz e `policy7` 3400 MHz no POCO X8 Pro), o adaptador seleciona a cada amostra o grupo de maior razão `atual / máximo`. Esse critério faz a frequência máxima exibida na tela alternar entre 2200, 3200 e 3400 MHz entre leituras sucessivas e produziu variação de 29% a 96% em repouso, com razão de frequência abaixo de `0,70` em boa parte das amostras sem carga.

- **Confronto com a literatura:** Em arquiteturas heterogêneas (`big.LITTLE` ou tri-cluster com núcleos `LITTLE`, `medium` e `big`/`prime`), cada `cpufreq_policy` representa um domínio independente de clock e tensão escalonado segundo a demanda das tarefas alocadas pelo `schedutil` e pelo EAS (LINUX KERNEL DOCUMENTATION, [s.d.]a; KIM et al., 2021). Em repouso, tarefas leves podem elevar momentaneamente a razão de um cluster de menor máximo (`policy0`), enquanto os clusters `big`/`prime` permanecem ociosos em baixa frequência, causando a alternância de denominador observada em M3. Além disso, os resultados de Bhat, Gumussoy e Ogras (2019) evidenciam que o cluster de maior desempenho concentra a maior parcela da potência dinâmica da CPU (chegando a 60% do consumo total da placa sob carga concorrente) e é o primeiro a sofrer contenção de frequência ou migração de tarefas quando o limite térmico se aproxima. Misturar policies distintas na mesma série temporal mascara exatamente o comportamento do cluster mais sensível ao thermal throttling.

### 6.5 Variação entre fabricantes e versões do Android

A literatura e as evidências internas confirmam que o ecossistema Android não é homogêneo quanto à implementação térmica nem quanto à exposição de telemetria sem root:

| Dimensão | Plataforma / versão | Implementação típica e impacto para o Hornet |
|---|---|---|
| Fabricante de SoC | Qualcomm (Snapdragon) | Utiliza `thermal-engine` / QTI Thermal HAL integrados a `cpufreq_cooling`, `devfreq-cooling` e `msm_thermal`. Em aparelhos como o Moto G60 (Android 12), os nós `policyN` do `cpufreq` permanecem legíveis sem root, mas o suporte a `getThermalHeadroom()` depende da configuração do OEM. |
| Fabricante de SoC | MediaTek (Dimensity / Helio) | Emprega `thermald` / MTK Thermal Manager com limitação por tabelas OPP (Operating Performance Points) para CPU e GED para GPU. Em implementações recentes com camadas OEM (como POCO X8 Pro, `mt6899`, Android 16), `scaling_max_freq` pode estar bloqueado por SELinux/permissões (P1), mesmo com `scaling_cur_freq` e `cpuinfo_max_freq` legíveis. |
| Fabricante de SoC | Samsung Exynos | Utiliza `thermalsd`, drivers DVFS próprios e serviços de otimização de jogos (como GOS), que podem impor tetos de frequência ou ajustar desempenho independentemente dos níveis padrão do Thermal HAL, aumentando a chance de teto reduzido por perfil não estritamente térmico. |
| Fabricante de SoC | Google Tensor (Pixel) | Adota o Pixel Thermal HAL modular sobre o AOSP, com forte ênfase em controle de temperatura de carcaça (`SKIN`), integração estreita com EAS e suporte mais consistente às APIs do ADPF (`getThermalHeadroom()` e `getThermalHeadroomThresholds()`). |
| Versão do Android | Android 8 (API 26) e Android 9 (API 28) | Endurecimento de SELinux bloqueando `/proc/stat` e `/proc/loadavg` para `untrusted_app` (API 26+); consolidação do governor `schedutil` com EAS (API 28); ausência de `PowerManager.getCurrentThermalStatus()`. |
| Versão do Android | Android 10 (API 29) e Android 11 (API 30) | Introdução do Thermal HAL 2.0 e `PowerManager.getCurrentThermalStatus()` (API 29) e de `PowerManager.getThermalHeadroom()` (API 30), ainda sujeitos à adesão opcional ou parcial de cada fabricante. |
| Versão do Android | Android 15 (API 35) e Android 16 (API 36) | Inclusão de `getThermalHeadroomThresholds()` (API 35) para descobrir limiares específicos do aparelho; maior restrição prática de acesso a nós graváveis do `sysfs` (como `scaling_max_freq` no POCO X8 Pro com Android 16). |

### 6.6 Quadro comparativo

| Aspecto da solução atual | Comportamento observado (D1 e M3) | O que a literatura indica | Lacuna ou risco identificado |
|---|---|---|---|
| Status térmico do Android (Regra 2 e `getThermalHeadroom`) | `getCurrentThermalStatus()` retornou `NONE (0)` em D1 e M3; `getThermalHeadroom(0)` retornou `NaN` no Moto G60 | `MODERATE` (2+) confirma mitigação no Thermal HAL, mas limiares variam por OEM e o throttling de kernel via DVFS pode anteceder a mudança de status; `getThermalHeadroom()` retorna `NaN` sem suporte do HAL (AOSP; Android Developers) | Confiar somente em `ThermalStatus` pode gerar falsos negativos em throttling inicial; depender de `getThermalHeadroom()` quebra portabilidade |
| Teto de frequência `scaling_max_freq` (Regras 3 e 4, P1) | Acessível no Moto G60 (Android 12); `Permission denied` no POCO X8 Pro (Android 16), inativando regras 3 e 4 | `scaling_max_freq` é nó `rw` de política no `cpufreq`, sujeito a restrição SELinux/OEM e também modificável por economia de energia ou modo de jogo (Linux Kernel Documentation; Android Developers) | Inoperância silenciosa das regras 3 e 4 em aparelhos com P1 e risco moderado de atribuição térmica incorreta caso o teto seja imposto por perfil de energia |
| Seleção de policy em CPU heterogênea (Regra 5 e exibição, P5) | Máximo exibido alterna entre 2200, 3200 e 3400 MHz no POCO X8 Pro; razão abaixo de 0,70 em repouso | Cada `policy` é um domínio independente; o cluster `big`/`prime` concentra maior potência e sofre throttling primeiro (Linux Kernel Documentation; Bhat, Gumussoy e Ogras, 2019; Kim et al., 2021) | Alternância de denominador confunde a leitura humana e distorce a razão `atual / máximo` em repouso e sob carga |
| Uso da CPU do próprio processo via `Process.getElapsedCpuTime()` (Regra 5, plano B) | Funciona sob carga interna do app (até 95%), mas não reflete carga gerada por outros aplicativos | `/proc/stat` é bloqueado por SELinux (`untrusted_app`); Android prioriza o app em primeiro plano e restringe processos em segundo plano (Kim et al., 2021) | Regra 5 não detecta carga gerada por jogos externos, limitando sua eficácia ao cenário de carga sintética interna |
| Portabilidade entre fabricantes e versões do Android | Divergência concreta de acesso ao `sysfs` entre Qualcomm / Android 12 e MediaTek / Android 16 | Diferentes daemons térmicos (`thermal-engine`, `thermald`, `thermalsd`, Pixel HAL), políticas SELinux e suporte heterogêneo às APIs ADPF | Estratégia de telemetria precisa operar com degradação graciosa e explicitar na interface quais sinais estão disponíveis |

## 7. Recomendações para a POC

As recomendações abaixo alimentam a síntese R6 (Issue #63) e apresentam ações concretas, rastreadas às fontes verificadas, para fechamento da POC até sexta-feira (04/12).

### O que manter até sexta

- **Leitura defensiva do `sysfs` retornando `null` sem exceção:** manter o tratamento em `FrequenciaCpuSource.kt` para falhas de leitura (`IOException` e `SecurityException`) em `scaling_max_freq`, `scaling_cur_freq` e `cpuinfo_max_freq`, preservando a resiliência em diferentes fabricantes e versões do Android (F01, F03).
- **`PowerManager.getCurrentThermalStatus()` na regra 2 (API 29+):** manter o status térmico oficial do Android como critério de confirmação em `MODERATE` (2) ou superior, protegido por verificação de versão do SDK (F03, F04).
- **`PowerManager.getThermalHeadroom()` fora do classificador principal:** manter a decisão `NO-GO` da validação D1, dado o retorno `NaN` em aparelhos sem suporte completo no Thermal HAL (F04, F05).
- **Temperatura da bateria como sinal obrigatório:** manter a leitura via `ACTION_BATTERY_CHANGED` e o `BaselineDetector` como base universal de observabilidade térmica disponível em todos os aparelhos.

### O que mudar até sexta

- **Tratamento do teto indisponível (P1):** manter a leitura defensiva retornando `null` sem erro em `FrequenciaCpuSource.kt`. Quando `scaling_max_freq` for nulo, manter a regra da razão do teto (regras 3 e 4) ignorada de forma explícita e classificar o aparelho utilizando os demais sinais disponíveis: `scaling_cur_freq / cpuinfo_max_freq` (quando disponível, na regra 5 junto ao aquecimento e uso alto), temperatura da bateria (regra 6) e `PowerManager.getCurrentThermalStatus()` (regra 2). Na interface (UI), passar a exibir explicitamente o teto de frequência como `indisponível` quando `tetoFrequenciaKhz == null`, evitando a omissão silenciosa do bloqueio (F01, F03, F04).
- **Interpretação e seleção de frequência por grupo em CPUs heterogêneas (P5):** parar de alternar a policy exibida e o teto/máximo reportados conforme o grupo de maior razão `atual / máximo` em `selecionarGrupoFrequencia`. Em substituição, monitorar prioritariamente o cluster de maior desempenho (maior `cpuinfo_max_freq`, correspondente aos núcleos `big`/`prime`), que concentra maior dissipação e sofre redução térmica primeiro, ou apresentar cada `policy` separadamente na interface e na telemetria, garantindo estabilidade do denominador exibido e coerência temporal das amostras (F01, F06, F07).
- **Documentação explícita da limitação de uso de CPU na POC (H5):** registrar claramente na documentação de apresentação da POC e no texto auxiliar da interface que o percentual de uso de CPU (Plano B via `Process.getElapsedCpuTime()`) mede apenas o próprio processo do aplicativo Hornet, não capturando a carga de jogos ou outros aplicativos executados em primeiro plano, e portanto valida a regra 5 apenas em cenários de carga interna controlada (F04, F06, F07).

### O que testar até sexta

- **Ensaio térmico com carga combinada de CPU e GPU em aparelho físico:** executar uma sessão mais longa (acima de 10 minutos) com carga sustentada de CPU + GPU (ou jogo pesado real), sem alimentação USB durante a coleta quando possível (ou registrando explicitamente o efeito do carregamento), para elevar a bateria acima de 38 a 40 °C e observar a resposta real de `scaling_cur_freq` no cluster `big`/`prime`, de `scaling_max_freq` (nos aparelhos em que for legível) e de `PowerManager.getCurrentThermalStatus()` (F06, F07).
- **Verificação visual e funcional das correções de P1 e P5:** confirmar no POCO X8 Pro que o card de frequência mantém denominador fixo no cluster `prime` (`3400 MHz`, ou exibe cada policy separadamente) sem oscilar entre 2200, 3200 e 3400 MHz, e que a UI indica claramente teto `indisponível` quando `scaling_max_freq` retornar `Permission denied`.
- **Verificação cruzada em segundo fabricante:** repetir o teste de leitura após o ajuste de P5 no Moto G60 (`policy6`, `2304,0 MHz`) para garantir que `scaling_max_freq` continua sendo reportado do mesmo cluster de alto desempenho.

### Matriz de priorização para R6

| Item | Ação (Manter / Mudar / Testar) | Alvo | Impacto esperado | Esforço estimado | Fonte de suporte |
|---|---|---|---|---|---|
| 1 | Mudar | P1 (teto indisponível na UI e degradação graciosa no classificador) | Elimina falha silenciosa em aparelhos com bloqueio SELinux em `scaling_max_freq` e mantém classificação coerente por `scaling_cur_freq / cpuinfo_max_freq`, bateria e `ThermalStatus` | Baixo (ajuste de UI + conferência de fallback já existente) | F01, F03, F04 |
| 2 | Mudar | P5 (seleção de cluster em CPUs heterogêneas) | Estabiliza a frequência máxima exibida e direciona o monitoramento ao cluster `big`/`prime` (ou por policy separada), mais sensível ao throttling | Baixo a médio (ajuste em `selecionarGrupoFrequencia` e testes unitários; opção de UI multi-policy exige ajuste adicional) | F01, F06, F07 |
| 3 | Manter | H2 (`getThermalHeadroom` fora do core; `ThermalStatus` mantido na regra 2) | Evita dependência de sinal que retorna `NaN` em parte dos aparelhos e preserva confirmação oficial em `MODERATE+` | Nulo (decisão já implementada) | F03, F04, F05 |
| 4 | Mudar | H5 (documentação explícita na POC da limitação do uso de CPU do próprio processo) | Garante rigor técnico na apresentação da POC e evita falsa expectativa de medição de carga de jogos externos sem root | Baixo (atualização de README/UI) | F04, F06, F07 |
| 5 | Testar | Validação em campo com carga prolongada de CPU + GPU | Obtém evidência real de aquecimento acima de 38 a 40 °C e eventual transição térmica em aparelho físico | Médio (execução e registro de sessão em campo) | F06, F07 |

## 8. Limitações

### Limitações das evidências internas já disponíveis

- Os experimentos internos em aparelho físico (D1 e M3) cobrem até o momento apenas dois modelos (Motorola Moto G60 com Android 12 / Qualcomm e Xiaomi POCO X8 Pro com Android 16 / MediaTek), o que não representa toda a diversidade de fabricantes, kernels e políticas SELinux do ecossistema Android.
- Nenhuma das sessões reais registradas em D1 e M3 atingiu throttling térmico sustentado: o status térmico permaneceu em `NONE (0)` em todas as amostras reais e a bateria não ultrapassou `37,3 °C` em carga controlada.

### Limitações da revisão bibliográfica

- **Escopo reduzido de artigos revisados:** devido ao prazo curto da etapa de pesquisa para a entrega da POC, a revisão concentrou-se em 5 fontes oficiais de engenharia e 2 artigos empíricos de acesso aberto, não esgotando toda a literatura acadêmica sobre gerenciamento térmico em dispositivos móveis.
- **Variação proprietária não documentada pelos fabricantes:** implementações específicas do Thermal HAL, tabelas de trip points, mapas de sensores de carcaça (`SKIN`) e daemons proprietários (`thermal-engine`, `thermald`, `thermalsd`, serviços de otimização de jogos) não são documentados publicamente em detalhe pelos OEMs, impossibilitando generalizar limiares exatos de temperatura por modelo comercial.
- **Restrições sem root no Android moderno:** a impossibilidade de ler `/proc/stat`, `/proc/loadavg` e, em certos modelos, `scaling_max_freq` e `thermal_zone` sob o domínio `untrusted_app` do SELinux impõe um teto estrutural de observabilidade para aplicativos comuns sem privilégios.
- **Defasagem de versão nos estudos empíricos abertos:** os dois artigos científicos arquivados (Bhat, Gumussoy e Ogras, 2019; Kim et al., 2021) conduziram seus experimentos em aparelhos com Android 7 e Android 9 sob acesso privilegiado e com medição externa de potência, anteriores à adoção generalizada do Thermal HAL 2.0/AIDL e às restrições recentes do Android 14 a 16.

## 9. Referências (ABNT NBR 6023)

Fontes efetivamente lidas e conferidas, organizadas em ordem alfabética conforme a ABNT NBR 6023, com URLs reais verificadas e indicação de arquivamento em `docs/pesquisa/fontes/R2/`.

- ANDROID DEVELOPERS. **PowerManager**. Android API Reference. [S. l.]: Google, [s.d.]a. Disponível em: https://developer.android.com/reference/android/os/PowerManager. Acesso em: 29 nov. 2026. *(Documentação oficial online; sem PDF arquivado no repositório).*
- ANDROID DEVELOPERS. **Thermal API**: Android Dynamic Performance Framework (ADPF). [S. l.]: Google, [s.d.]b. Disponível em: https://developer.android.com/games/optimize/adpf/thermal. Acesso em: 29 nov. 2026. *(Documentação oficial online; sem PDF arquivado no repositório).*
- ANDROID OPEN SOURCE PROJECT. **Thermal mitigation**. [S. l.]: Google, [s.d.]. Disponível em: https://source.android.com/docs/core/power/thermal-mitigation. Acesso em: 29 nov. 2026. *(Documentação oficial online; sem PDF arquivado no repositório).*
- BHAT, Ganapati; GUMUSSOY, Suat; OGRAS, Umit Y. Power and Thermal Analysis of Commercial Mobile Platforms: Experiments and Case Studies. In: DESIGN, AUTOMATION & TEST IN EUROPE CONFERENCE & EXHIBITION (DATE), 2019. **Proceedings [...]**. IEEE, 2019. p. 144-149. Preprint arXiv:1904.09814v1 [cs.OH], 19 mar. 2019. Disponível em: https://arxiv.org/abs/1904.09814. DOI: https://doi.org/10.48550/arXiv.1904.09814. Acesso em: 29 nov. 2026. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R2/Bhat2019-thermal-mobile.pdf`).*
- KIM, Seyeon; BIN, Kyungmin; HA, Sangtae; LEE, Kyunghan; CHONG, Song. zTT: Learning-based DVFS with Zero Thermal Throttling for Mobile Devices. In: ANNUAL INTERNATIONAL CONFERENCE ON MOBILE SYSTEMS, APPLICATIONS, AND SERVICES (MobiSys '21), 19., 2021, Virtual, WI, USA. **Proceedings [...]**. New York: ACM, 2021. p. 41-53. Disponível em: https://doi.org/10.1145/3458864.3468161. Acesso em: 29 nov. 2026. *(PDF de acesso aberto salvo em `docs/pesquisa/fontes/R2/Kim2021-ztt-dvfs.pdf`).*
- LINUX KERNEL DOCUMENTATION. **CPU Performance Scaling**. Autoria técnica: Rafael J. Wysocki. [S. l.]: The Linux Kernel Organization, [s.d.]a. Disponível em: https://docs.kernel.org/admin-guide/pm/cpufreq.html. Acesso em: 29 nov. 2026. *(Documentação oficial online; sem PDF arquivado no repositório).*
- LINUX KERNEL DOCUMENTATION. **Generic Thermal Sysfs driver How To**. Autoria técnica: Zhang Rui; Sujith Thomas. [S. l.]: The Linux Kernel Organization, [s.d.]b. Disponível em: https://docs.kernel.org/driver-api/thermal/sysfs-api.html. Acesso em: 29 nov. 2026. *(Documentação oficial online; sem PDF arquivado no repositório).*
