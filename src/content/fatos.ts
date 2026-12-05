export interface DestaqueCapa {
  titulo: string;
  descricao: string;
}

export interface TelaHeroMockup {
  id: string;
  rotulo: string;
  estadoTag: string;
  arquivo: string;
  resumo: string;
}

export interface BlocoIntroducao {
  titulo: string;
  dadoChave: string;
  texto: string;
  fonte: string;
}

export interface CamadaArquitetura {
  id: 'android' | 'app' | 'core';
  titulo: string;
  subtitulo: string;
  itens: string[];
  decisaoRelacionada: string;
}

export interface CorrecaoHardware {
  id: string;
  titulo: string;
  problema: string;
  ajuste: string;
  verificacao: string;
}

export interface HipotesePesquisa {
  codigo: string;
  hipotese: string;
  veredito: 'Apoiada' | 'Parcial' | 'Refutada';
  resumo: string;
}

export interface SinalAndroid {
  id: 'bateria' | 'frequencia' | 'cpu' | 'termico';
  nome: string;
  origem: string;
  noAparelho: string;
  quandoFalta: string;
}

export interface RegraClassificador {
  ordem: number;
  condicao: string;
  estado: 'INDETERMINADO' | 'THROTTLING_CONFIRMADO' | 'THROTTLING_PROVAVEL' | 'AQUECENDO' | 'NORMAL';
  rotuloTela: string;
  explicacao: string;
}

export interface CenarioSimulador {
  id: string;
  vetor: string;
  nome: string;
  temperatura: string;
  avaliacao: string;
  frequencia: string;
  teto: string;
  usoCpu: string;
  statusTermico: string;
  regraVencedora: number;
  estado: 'INDETERMINADO' | 'THROTTLING_CONFIRMADO' | 'THROTTLING_PROVAVEL' | 'AQUECENDO' | 'NORMAL';
  rotuloTela: string;
  motivo: string;
}

export interface CapturaApp {
  arquivo: string;
  titulo: string;
  estadoTag: string;
  legenda: string;
}

export interface ComparativoSolucao {
  categoria: string;
  exemplos: string;
  acesso: string;
  tempoReal: string;
  publico: string;
}

export interface ConclusaoPonto {
  titulo: string;
  descricao: string;
}

export interface UsoIaBloco {
  titulo: string;
  descricao: string;
}

export interface IntegranteEquipe {
  nome: string;
  github: string;
  githubUrl: string;
  funcao: string;
  resumo: string;
  prs: { numero: number; url: string }[];
}

export const FONTE_REPOSITORIO = {
  repositorioUrl: 'https://github.com/celiobenj/hornet-seldon',
  branch: 'develop',
  commitSha: 'a5f08474a3b6d111b9e61c4a72fd939ccedbd6c1',
};

export const DESTAQUES_CAPA: DestaqueCapa[] = [
  {
    titulo: 'Sem root nem cabo USB',
    descricao: 'Lê os sinais acessíveis a qualquer aplicativo comum no Android.',
  },
  {
    titulo: 'Acompanhamento a cada 5 s',
    descricao: 'Combina temperatura, velocidade da CPU, carga do app e status térmico.',
  },
  {
    titulo: 'Motivo claro na tela',
    descricao: 'Traduz leituras técnicas do sistema em cinco estados fáceis de entender.',
  },
];

export const TELAS_HERO_MOCKUP: TelaHeroMockup[] = [
  {
    id: 'normal',
    rotulo: 'Normal',
    estadoTag: 'Normal',
    arquivo: '/images/apk-final-repouso-carregando.png',
    resumo: 'Leitura em repouso no aparelho com sinais estáveis e aviso informativo de carregamento.',
  },
  {
    id: 'aquecendo',
    rotulo: 'Aquecendo',
    estadoTag: 'Aquecendo',
    arquivo: '/images/apk-final-demo-aquecendo.png',
    resumo: 'Modo demonstração simulando entrada na faixa de atenção antes de reduzir a CPU.',
  },
  {
    id: 'provavel',
    rotulo: 'Provável',
    estadoTag: 'Throttling provável',
    arquivo: '/images/apk-final-demo-provavel.png',
    resumo: 'Modo demonstração exibindo teto reduzido junto com bateria quente.',
  },
  {
    id: 'confirmado',
    rotulo: 'Confirmado',
    estadoTag: 'Throttling confirmado',
    arquivo: '/images/apk-final-demo-confirmado.png',
    resumo: 'Modo demonstração no nível térmico Moderado (2), confirmando a redução.',
  },
];

export const INTRODUCAO_BLOCOS: BlocoIntroducao[] = [
  {
    titulo: 'O impacto no uso real',
    dadoChave: 'Até 34% menos FPS',
    texto:
      'Quando o celular esquenta em jogos ou tarefas pesadas, o sistema reduz a velocidade do processador para proteger o aparelho. Estudos mostram throttling em mais de 80% dos dias de uso e quedas de até 34% na taxa de quadros.',
    fonte: 'Srinivasa et al. (2021) e Bhat, Gumussoy e Ogras (2019)',
  },
  {
    titulo: 'Por que perceber só no fim',
    dadoChave: 'Atraso da bateria',
    texto:
      'A pessoa sente o travamento quando a limitação já está ativa. A bateria esquenta mais devagar que o chip: em ensaio físico realizado pela equipe com o app, o Android já reduzia desempenho com a bateria em 35,3 °C.',
    fonte: 'He, Lee e Shin (2020), Kim et al. (2021) e ensaio em aparelho da POC',
  },
  {
    titulo: 'Por que construir este projeto',
    dadoChave: 'Sem root nem USB',
    texto:
      'Ferramentas precisas exigem cabo USB, root ou ambiente de desenvolvimento, e APIs do sistema não falam com o usuário comum. O Hornet leva essa observabilidade para uma tela simples no próprio celular.',
    fonte: 'Levantamento de soluções existentes (docs/pesquisa/R3)',
  },
  {
    titulo: 'Recorte desta prova de conceito',
    dadoChave: 'Base antes da IA',
    texto:
      'A versão atual não roda modelo de aprendizado de máquina embarcado. Primeiro criamos uma linha de base estatística explicável e um classificador por regras para medir e comparar futuros modelos.',
    fonte: 'Escopo do projeto (docs/escopo.md) e ADR-002',
  },
];

export const ITENS_A_PREENCHER_INTRO: string[] = [
  'A PREENCHER / CONFIRMAR: síntese final e números consolidados do artigo da POC (em andamento).',
  'A PREENCHER / CONFIRMAR: modelo e versão do Android do segundo aparelho físico usado na coleta contínua.',
  'A PREENCHER / CONFIRMAR: resultados completos de coleta controlada em cenários rotulados sem carregador.',
];

export const CASO_REAL_TEMPERATURA = {
  temperaturaBateria: '35,3 °C',
  limiarAquecimento: '38,0 °C',
  limiarCritico: '45,0 °C',
  statusTermico: 'Nível 2 (Moderado)',
  estadoGerado: 'Throttling confirmado',
  resumo:
    'Em um ensaio físico da equipe sob carga real no aparelho, o Android ativou o nível térmico Moderado (2) enquanto o sensor da bateria ainda marcava 35,3 °C, abaixo das faixas de aquecimento e limite.',
};

export const CAMADAS_ARQUITETURA: CamadaArquitetura[] = [
  {
    id: 'android',
    titulo: 'Fontes do Android',
    subtitulo: 'Leitura direta sem root',
    itens: [
      'ACTION_BATTERY_CHANGED: temperatura e carregamento',
      'sysfs cpufreq: frequência atual, teto e máximo',
      'Process.getElapsedCpuTime(): uso do próprio processo',
      'PowerManager: status térmico (API 29+)',
    ],
    decisaoRelacionada:
      'Como /proc/stat foi bloqueado com EACCES sem root, o uso mede apenas o processo do Hornet e a frequência fixa o grupo de núcleos mais rápido.',
  },
  {
    id: 'app',
    titulo: 'Módulo app (Android)',
    subtitulo: 'Adaptadores, ciclo e interface',
    itens: [
      'TelemetriaAndroidSource junta os quatro sinais',
      'TelemetriaViewModel roda o ciclo de 5 s e exporta CSV',
      'FonteDemonstracao simula 8 fases na tela',
      'TelaMultiSinal e gráficos em Jetpack Compose',
    ],
    decisaoRelacionada:
      'O aplicativo aplica um perfil próprio no detector (piso 0,5 °C e salto mínimo de 2,0 °C, valores provisórios) para filtrar ruídos do sensor sem alterar o módulo core.',
  },
  {
    id: 'core',
    titulo: 'Módulo core (Kotlin puro)',
    subtitulo: 'Regras puras na JVM',
    itens: [
      'Portas pequenas de entrada e saída',
      'BaselineDetector: janela de 10 leituras, z-score e 45 °C',
      'ClassificadorThrottling: 7 regras na ordem fixa',
      'Testes unitários rodam em segundos no CI sem emulador',
    ],
    decisaoRelacionada:
      'Separar o core do Android evita conflito entre frentes da equipe e permite trocar o classificador por um modelo de IA no futuro sem refazer a interface.',
  },
];

export const CORRECOES_HARDWARE: CorrecaoHardware[] = [
  {
    id: 'teto',
    titulo: 'Teto de frequência bloqueado no Android 16',
    problema:
      'No Xiaomi POCO X8 Pro, a leitura de scaling_max_freq devolveu Permission denied, deixando as regras de teto inativas sem aviso visual.',
    ajuste:
      'O card de frequência e o motivo do estado passaram a informar explicitamente quando o teto está indisponível e que as regras de teto não se aplicam.',
    verificacao: 'Confirmado nos testes de mapeamento da tela e sem exceções no aparelho.',
  },
  {
    id: 'saltos',
    titulo: 'Falso pico por atualização em saltos da bateria',
    problema:
      'Em testes físicos no aparelho, a bateria ficou estável e depois saltou 1,4 °C (32,3 para 33,7 °C). Com piso de 0,1 °C, o z-score chegou a 14 e gerou falso Aquecendo.',
    ajuste:
      'O app passou a exigir piso de desvio de 0,5 °C e variação mínima absoluta de 2,0 °C (provisórios) para classificar uma subida como pico.',
    verificacao:
      'Na sessão contínua detalhada na seção de Validação, 8 saltos entre 1,2 e 1,4 °C atingiram z máximo de 2,84 e geraram zero falsos picos.',
  },
  {
    id: 'cluster',
    titulo: 'Frequência máxima oscilando entre grupos de núcleos',
    problema:
      'Em CPUs com três grupos (2200, 3200 e 3400 MHz), alternar entre o grupo vencedor fazia o teto máximo mostrado na tela mudar de leitura para leitura.',
    ajuste:
      'A leitura de cpufreq foi fixada no grupo de núcleos de maior frequência máxima de fábrica, mantendo atual, teto e máximo sempre do mesmo grupo.',
    verificacao: 'Na sessão contínua da seção de Validação, o máximo permaneceu fixo em 3110 MHz.',
  },
  {
    id: 'demo',
    titulo: 'Cobertura completa no modo demonstração',
    problema:
      'O roteiro inicial de 4 fases não exercitava leitura inválida, sinais ausentes juntos ou caminhos alternativos das regras 3 e 5.',
    ajuste:
      'O modo demonstração foi ampliado para 8 fases (24 amostras em 2 minutos), incluindo temperatura inválida a 61 °C e sinais indisponíveis.',
    verificacao: 'Roteiro completo validado em testes unitários do app e capturas do APK final.',
  },
];

export const HIPOTESES_PESQUISA: HipotesePesquisa[] = [
  {
    codigo: 'H1',
    hipotese: 'Só temperatura da bateria não basta',
    veredito: 'Apoiada',
    resumo: 'A bateria tem atraso térmico em relação ao processador; o sistema reduziu clock já aos 35,3 °C.',
  },
  {
    codigo: 'H2',
    hipotese: 'Status térmico do Android confirma redução',
    veredito: 'Parcial',
    resumo: 'Nível 2 ou maior confirma mitigação, mas nível 0 não descarta queda de frequência.',
  },
  {
    codigo: 'H3',
    hipotese: 'Frequência ou teto baixos com calor indicam throttling',
    veredito: 'Parcial',
    resumo: 'O teto também cai por economia de energia; depende de ler sempre o mesmo grupo de núcleos.',
  },
  {
    codigo: 'H4',
    hipotese: 'Z-score com janela de 10 é boa linha de base',
    veredito: 'Parcial',
    resumo: 'Leve e explicável, mas sensível a saltos do sensor sem piso e variação mínima ajustados.',
  },
  {
    codigo: 'H5',
    hipotese: 'Uso de CPU do app representa a carga do celular',
    veredito: 'Refutada',
    resumo: 'Mede só o processo do Hornet e fica perto de 0% quando quem aquece o aparelho é um jogo.',
  },
  {
    codigo: 'H6',
    hipotese: 'Limiares numéricos têm respaldo na literatura',
    veredito: 'Parcial',
    resumo: '45 °C vem de limites seguros para células Li-ion; 38 °C, 40 °C, 0,90, 0,70 e 70% são provisórios.',
  },
  {
    codigo: 'H7',
    hipotese: 'Dá para prever vida útil da bateria sem root',
    veredito: 'Parcial',
    resumo: 'Fica para o futuro: depende de tensão, corrente, histórico salvo e referência de capacidade.',
  },
];

export const SINAIS_ANDROID: SinalAndroid[] = [
  {
    id: 'bateria',
    nome: 'Temperatura da bateria',
    origem: 'ACTION_BATTERY_CHANGED (décimos de °C)',
    noAparelho: 'Único sinal obrigatório; faixa válida entre 0 e 60 °C.',
    quandoFalta: 'Fora da faixa ou ausente gera Dados insuficientes.',
  },
  {
    id: 'frequencia',
    nome: 'Frequência e teto da CPU',
    origem: 'cpufreq no sysfs (cluster de maior máximo)',
    noAparelho: 'Lê atual, teto e máximo em kHz no mesmo grupo de núcleos.',
    quandoFalta: 'Quando o sistema bloqueia scaling_max_freq, as regras de teto são ignoradas.',
  },
  {
    id: 'cpu',
    nome: 'Uso da CPU deste app',
    origem: 'Process.getElapsedCpuTime()',
    noAparelho: 'Como /proc/stat retorna EACCES sem root, mede apenas o processo do Hornet.',
    quandoFalta: 'A primeira leitura sai como indisponível; sem uso, a regra 5 não dispara.',
  },
  {
    id: 'termico',
    nome: 'Status térmico do Android',
    origem: 'PowerManager.getCurrentThermalStatus()',
    noAparelho: 'Vai de 0 (Nenhum) a 6 (Desligamento); nível 2 (Moderado) já confirma throttling.',
    quandoFalta: 'Abaixo do Android 10 (API 29) aparece indisponível e a regra 2 é pulada.',
  },
];

export const METRICA_SINTETICA = {
  titulo: 'Série sintética (semente 42, 200 leituras)',
  introDetector:
    'Antes dos sinais múltiplos, o BaselineDetector avalia a temperatura com janela móvel de 10 leituras, z-score (k = 3) e limiar absoluto de 45 °C.',
  recallMedido: '100% (5 de 5 picos)',
  recallMeta: 'Meta: >= 90%',
  fpMedido: '2,70% (5 de 185 leituras)',
  fpMeta: 'Meta: <= 5%',
  nota: 'Série determinística com ruído de 0,3 °C sobre base de 30,0 °C e 5 saltos de +6 °C. Comprova o algoritmo, não a eficácia em campo.',
};

export const PARAMETROS_DETECTOR = {
  janela: 'Janela N = 10',
  zScore: 'k = 3 (subidas)',
  limiar: 'Limiar 45,0 °C',
  faixa: 'Faixa 0 a 60 °C',
  perfilApp: 'App: piso 0,5 °C e salto >= 2,0 °C (provisórios)',
};

export const REGRAS_CLASSIFICADOR: RegraClassificador[] = [
  {
    ordem: 1,
    condicao: 'Temperatura inválida ou fora de 0 a 60 °C',
    estado: 'INDETERMINADO',
    rotuloTela: 'Dados insuficientes',
    explicacao: 'Sem temperatura válida nenhuma outra regra vale.',
  },
  {
    ordem: 2,
    condicao: 'Status térmico do Android >= 2 (Moderado)',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    explicacao: 'O próprio sistema confirma mitigação térmica.',
  },
  {
    ordem: 3,
    condicao: 'Teto < 90% do máximo e bateria >= 40,0 °C',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    explicacao: 'Teto travado junto com bateria quente.',
  },
  {
    ordem: 4,
    condicao: 'Teto < 90% do máximo e bateria >= 38,0 °C',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    explicacao: 'Teto reduzido já no início do aquecimento.',
  },
  {
    ordem: 5,
    condicao: 'Uso CPU >= 70%, frequência < 70% e bateria >= 38,0 °C',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    explicacao: 'App pesado com clock limitado pela temperatura.',
  },
  {
    ordem: 6,
    condicao: 'Pico estatístico, >= 45 °C ou bateria >= 38,0 °C',
    estado: 'AQUECENDO',
    rotuloTela: 'Aquecendo',
    explicacao: 'Sobe rápido ou entra na faixa de atenção.',
  },
  {
    ordem: 7,
    condicao: 'Demais leituras válidas',
    estado: 'NORMAL',
    rotuloTela: 'Normal',
    explicacao: 'Sem sinal de aquecimento ou redução.',
  },
];

export const CENARIOS_SIMULADOR: CenarioSimulador[] = [
  {
    id: 'repouso',
    vetor: 'T-15',
    nome: 'Repouso',
    temperatura: '35,0 °C',
    avaliacao: 'NORMAL',
    frequencia: '1000 de 2000 MHz (50%)',
    teto: '2000 MHz (100%)',
    usoCpu: '10%',
    statusTermico: 'Nenhum (0)',
    regraVencedora: 7,
    estado: 'NORMAL',
    rotuloTela: 'Normal',
    motivo: 'Nenhum sinal indica aquecimento ou limitação de frequência.',
  },
  {
    id: 'pico',
    vetor: 'T-13',
    nome: 'Pico repentino',
    temperatura: '36,0 °C',
    avaliacao: 'PICO',
    frequencia: 'indisponível',
    teto: 'indisponível',
    usoCpu: 'indisponível',
    statusTermico: 'indisponível',
    regraVencedora: 6,
    estado: 'AQUECENDO',
    rotuloTela: 'Aquecendo',
    motivo: 'Pico de temperatura da bateria a 36,0 °C.',
  },
  {
    id: 'teto',
    vetor: 'T-06',
    nome: 'Teto reduzido',
    temperatura: '38,0 °C',
    avaliacao: 'NORMAL',
    frequencia: 'indisponível',
    teto: '1780 de 2000 MHz (89%)',
    usoCpu: 'indisponível',
    statusTermico: 'Nenhum (0)',
    regraVencedora: 4,
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    motivo: 'Teto reduzido a 89% do máximo e bateria a 38,0 °C.',
  },
  {
    id: 'confirmado',
    vetor: 'T-20',
    nome: 'Status térmico 2',
    temperatura: '41,0 °C',
    avaliacao: 'NORMAL',
    frequencia: '1000 de 2000 MHz (50%)',
    teto: '1600 de 2000 MHz (80%)',
    usoCpu: '90%',
    statusTermico: 'Moderado (2)',
    regraVencedora: 2,
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    motivo: 'O Android reportou nível térmico 2 (Moderado).',
  },
  {
    id: 'invalida',
    vetor: 'T-01',
    nome: 'Leitura inválida',
    temperatura: '61,0 °C',
    avaliacao: 'INVALIDA',
    frequencia: '1000 de 2000 MHz (50%)',
    teto: '1600 de 2000 MHz (80%)',
    usoCpu: '90%',
    statusTermico: 'Desligamento (6)',
    regraVencedora: 1,
    estado: 'INDETERMINADO',
    rotuloTela: 'Dados insuficientes',
    motivo: 'Temperatura fora da faixa plausível (0 a 60 °C).',
  },
];

export const CAPTURAS_APP: CapturaApp[] = [
  {
    arquivo: '/images/apk-final-repouso-carregando.png',
    titulo: 'Repouso carregando',
    estadoTag: 'Normal',
    legenda: 'Os quatro sinais na tela e o card Bateria avisando que carregar também aquece.',
  },
  {
    arquivo: '/images/apk-final-demo-aquecendo.png',
    titulo: 'Aquecendo (simulação)',
    estadoTag: 'Aquecendo',
    legenda: 'Faixa azul no topo separa os dados simulados da leitura real do celular.',
  },
  {
    arquivo: '/images/apk-final-demo-provavel.png',
    titulo: 'Throttling provável (simulação)',
    estadoTag: 'Throttling provável',
    legenda: 'Teto reduzido somado ao aquecimento aciona a regra 4 do classificador.',
  },
  {
    arquivo: '/images/apk-final-demo-confirmado.png',
    titulo: 'Throttling confirmado (simulação)',
    estadoTag: 'Throttling confirmado',
    legenda: 'Destaque vermelho imediato quando o Android entra no nível térmico 2.',
  },
  {
    arquivo: '/images/apk-final-demo-graficos.png',
    titulo: 'Gráficos e controles',
    estadoTag: 'Gráficos e CSV',
    legenda: 'Séries de temperatura e frequência (% do máximo) junto aos botões de carga e CSV.',
  },
  {
    arquivo: '/images/multisinal-carga-confirmado-real.png',
    titulo: 'Aparelho real em carga',
    estadoTag: 'Caso real',
    legenda: 'Status térmico 2 confirmado com bateria a 35,3 °C e uso da CPU em 98%.',
  },
];

export const POSICIONAMENTO_SOLUCOES: ComparativoSolucao[] = [
  {
    categoria: 'APIs do sistema',
    exemplos: 'ADPF, PowerManager',
    acesso: 'Sem root (código)',
    tempoReal: 'Sim',
    publico: 'Desenvolvedores',
  },
  {
    categoria: 'Ferramentas de perfil',
    exemplos: 'Perfetto, Battery Historian',
    acesso: 'USB e adb',
    tempoReal: 'Análise posterior',
    publico: 'Desenvolvedores e QA',
  },
  {
    categoria: 'Benchmarks de estresse',
    exemplos: '3DMark Wild Life',
    acesso: 'Teste próprio',
    tempoReal: 'Durante o teste',
    publico: 'Usuários e imprensa',
  },
  {
    categoria: 'Hornet',
    exemplos: 'Monitor multi-sinal',
    acesso: 'Sem root nem USB',
    tempoReal: 'A cada 5 s com motivo',
    publico: 'Usuário final',
  },
];

export const VALIDACAO_DETALHADA = {
  testesAutomatizados: {
    total: 227,
    core: 111,
    app: 116,
    falhas: 0,
    dataMedicao: '04/12/2026',
    coberturaCore:
      'Conversões de temperatura, janela móvel, detector estatístico, série sintética e os vetores do classificador de throttling.',
    coberturaApp:
      'Adaptadores de telemetria Android, mapeador da tela, ViewModel, gerador de carga, modo demonstração e exportação CSV.',
  },
  aparelhosTestados: [
    {
      nome: 'Xiaomi POCO X8 Pro',
      sistema: 'Android 16 (API 36), MediaTek mt6899',
      resumo:
        'Validou repouso, carga de 60 s (uso até 95%), pico simulado e bloqueio real de /proc/stat e scaling_max_freq.',
    },
    {
      nome: 'Motorola Moto G60',
      sistema: 'Android 12 (API 31)',
      resumo:
        'Validou leitura contínua de cpufreq em duas policies e retorno de NaN para thermal headroom nesse hardware.',
    },
    {
      nome: 'Samsung SM-S938B e Emulador',
      sistema: 'APK final e API 37',
      resumo:
        'Capturas finais do APK em repouso (na bateria e carregando), roteiro completo de 8 fases e validação inicial do uso de CPU do próprio processo.',
    },
  ],
  sessaoReal: {
    duracao: '27 min',
    amostras: 324,
    confirmadasMultiSinal: 322,
    detectadasSoTemperatura: 0,
    percentualStatusAlto: '99,4%',
    faixaBateria: '41,0 a 44,9 °C',
    divergenciaTetoStatus: '45,3%',
    introducaoSessao:
      'Sessão de 27 minutos (324 amostras a cada 5 s) exportada pelo botão CSV do app em 03/12, com o aparelho carregando e modelo a confirmar.',
    resumo:
      'Sem lacunas na coleta: o Android reportou status térmico 2 ou 3 em 99,4% das amostras (153 Severo e 169 Moderado). O teto caiu abaixo de 90% em 54,3% e a frequência caiu a 672 MHz em 57,1%.',
    ressalvas: [
      'A concordância de 322/322 contra o status térmico é circular pela regra 2, não validação independente.',
      'Status térmico e teto de frequência divergiram em 146 de 322 amostras (45,3%), mostrando por que combinar sinais ajuda.',
      'Houve apenas 2 amostras sem throttling (fim da sessão), impossibilitando medir taxa real de falsos positivos e tempo até o primeiro alerta.',
      'O uso de CPU mede apenas o processo do Hornet, e não há métrica independente de queda de quadros (FPS).',
    ],
  },
  itensAPreencher: [
    'A PREENCHER / CONFIRMAR: modelo do aparelho, versão do Android e commit do APK da sessão de 03/12 (324 amostras).',
    'A PREENCHER / CONFIRMAR: coleta controlada sem carregador (repouso, carga/jogo e recuperação) para taxa real de falsos positivos e atraso do alerta.',
    'A PREENCHER / CONFIRMAR: capturas arquivadas para os casos manuais de leitura inválida (61 °C) e sinais ausentes combinados.',
    'A PREENCHER / CONFIRMAR: link da execução verde do CI no GitHub Actions após o congelamento (227 testes).',
  ],
};

export const VALIDACAO_E_FUTURO = {
  proximosPassos: [
    {
      titulo: 'Coleta controlada em campo',
      descricao:
        'Separar cenários de repouso, carga, jogo e recuperação sem carregador para calibrar os limiares provisórios.',
    },
    {
      titulo: 'Entrada da Inteligência Artificial',
      descricao:
        'Com dados rotulados de vários aparelhos, comparar um modelo leve com a linha de base pela taxa de falsos positivos.',
    },
    {
      titulo: 'Vida útil da bateria (SoH e RUL)',
      descricao:
        'Exige leitura de tensão, corrente, contador de carga, histórico salvo e referência de capacidade.',
    },
    {
      titulo: 'Sinais e janela móvel',
      descricao:
        'Investigar folga térmica (getThermalHeadroom), taxa em °C/min e destravamento da janela em degraus permanentes.',
    },
  ],
};

export const CONCLUSAO_PONTOS: ConclusaoPonto[] = [
  {
    titulo: 'Diagnóstico sem root no aparelho',
    descricao:
      'A prova de conceito entrega leitura contínua de quatro sinais a cada 5 s e traduz o resultado em cinco estados claros direto na tela.',
  },
  {
    titulo: 'Base determinística antes da IA',
    descricao:
      'A arquitetura hexagonal isola o motor na JVM e fixa uma linha de base estatística mensurável para comparar modelos futuros sem viés.',
  },
  {
    titulo: 'Transparência sobre os limites',
    descricao:
      'O resultado sintético valida o detector (100% recall, 2,70% falsos positivos), enquanto a coleta controlada em múltiplos aparelhos e o artigo seguem em andamento.',
  },
];

export const USO_DE_IA_BLOCOS: UsoIaBloco[] = [
  {
    titulo: 'Desenvolvimento e testes',
    descricao:
      'Ferramentas de IA generativa apoiaram a escrita de código, testes unitários e montagem desta página, sempre seguindo a arquitetura, os contratos e a posse de arquivos definidos pela equipe.',
  },
  {
    titulo: 'Pesquisa e documentação',
    descricao:
      'Agentes auxiliaram na organização de fichamentos, tabelas comparativas e rascunhos da revisão de literatura, restritos a fontes abertas com DOI ou URL conferidos.',
  },
  {
    titulo: 'Responsabilidade integral dos autores',
    descricao:
      'O aplicativo entregue não embarca modelo de IA na classificação. Toda decisão técnica, revisão de Pull Request, validação em aparelho físico e conteúdo final é de responsabilidade exclusiva da equipe Hornet.',
  },
];

export const EQUIPE: IntegranteEquipe[] = [
  {
    nome: 'Célio Benjamim',
    github: 'celiobenj',
    githubUrl: 'https://github.com/celiobenj',
    funcao: 'Líder e Backend',
    resumo: 'Escopo, arquitetura hexagonal, contrato do core, CI, testes em aparelho e síntese do estado da arte.',
    prs: [
      { numero: 18, url: 'https://github.com/celiobenj/hornet-seldon/pull/18' },
      { numero: 19, url: 'https://github.com/celiobenj/hornet-seldon/pull/19' },
      { numero: 53, url: 'https://github.com/celiobenj/hornet-seldon/pull/53' },
      { numero: 73, url: 'https://github.com/celiobenj/hornet-seldon/pull/73' },
      { numero: 74, url: 'https://github.com/celiobenj/hornet-seldon/pull/74' },
      { numero: 86, url: 'https://github.com/celiobenj/hornet-seldon/pull/86' },
      { numero: 89, url: 'https://github.com/celiobenj/hornet-seldon/pull/89' },
    ],
  },
  {
    nome: 'Bruno Bras',
    github: 'Bruno-Bras',
    githubUrl: 'https://github.com/Bruno-Bras',
    funcao: 'Backend',
    resumo: 'Detector de linha de base, classificador de throttling, revisão de limiares e pesquisa de anomalias.',
    prs: [
      { numero: 23, url: 'https://github.com/celiobenj/hornet-seldon/pull/23' },
      { numero: 24, url: 'https://github.com/celiobenj/hornet-seldon/pull/24' },
      { numero: 52, url: 'https://github.com/celiobenj/hornet-seldon/pull/52' },
      { numero: 57, url: 'https://github.com/celiobenj/hornet-seldon/pull/57' },
      { numero: 75, url: 'https://github.com/celiobenj/hornet-seldon/pull/75' },
      { numero: 90, url: 'https://github.com/celiobenj/hornet-seldon/pull/90' },
    ],
  },
  {
    nome: 'David Israel',
    github: 'DavidIsrael1026',
    githubUrl: 'https://github.com/DavidIsrael1026',
    funcao: 'QA e Full Stack',
    resumo: 'Série sintética, adaptadores Android, validação de frequência/status térmico e artigo da POC (em andamento).',
    prs: [
      { numero: 20, url: 'https://github.com/celiobenj/hornet-seldon/pull/20' },
      { numero: 25, url: 'https://github.com/celiobenj/hornet-seldon/pull/25' },
      { numero: 50, url: 'https://github.com/celiobenj/hornet-seldon/pull/50' },
      { numero: 54, url: 'https://github.com/celiobenj/hornet-seldon/pull/54' },
      { numero: 60, url: 'https://github.com/celiobenj/hornet-seldon/pull/60' },
      { numero: 71, url: 'https://github.com/celiobenj/hornet-seldon/pull/71' },
    ],
  },
  {
    nome: 'Eduardo Negreiros',
    github: 'ewmneng25',
    githubUrl: 'https://github.com/ewmneng25',
    funcao: 'Frontend',
    resumo: 'Interface Compose, gráficos, modo demonstração, tema claro/escuro e pesquisa de soluções existentes.',
    prs: [
      { numero: 22, url: 'https://github.com/celiobenj/hornet-seldon/pull/22' },
      { numero: 26, url: 'https://github.com/celiobenj/hornet-seldon/pull/26' },
      { numero: 55, url: 'https://github.com/celiobenj/hornet-seldon/pull/55' },
      { numero: 61, url: 'https://github.com/celiobenj/hornet-seldon/pull/61' },
      { numero: 72, url: 'https://github.com/celiobenj/hornet-seldon/pull/72' },
      { numero: 87, url: 'https://github.com/celiobenj/hornet-seldon/pull/87' },
      { numero: 91, url: 'https://github.com/celiobenj/hornet-seldon/pull/91' },
    ],
  },
  {
    nome: 'Marcelo Almeida',
    github: 'Marcelo-Heitor-de-Almeida-Lira',
    githubUrl: 'https://github.com/Marcelo-Heitor-de-Almeida-Lira',
    funcao: 'QA',
    resumo: 'Plano de testes, CI, validação do uso de CPU, protocolo de avaliação no aparelho e pesquisa de bateria.',
    prs: [
      { numero: 21, url: 'https://github.com/celiobenj/hornet-seldon/pull/21' },
      { numero: 27, url: 'https://github.com/celiobenj/hornet-seldon/pull/27' },
      { numero: 51, url: 'https://github.com/celiobenj/hornet-seldon/pull/51' },
      { numero: 59, url: 'https://github.com/celiobenj/hornet-seldon/pull/59' },
      { numero: 77, url: 'https://github.com/celiobenj/hornet-seldon/pull/77' },
      { numero: 88, url: 'https://github.com/celiobenj/hornet-seldon/pull/88' },
    ],
  },
];
