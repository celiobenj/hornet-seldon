export interface MetricaDestaque {
  valor: string;
  rotulo: string;
  detalhe: string;
}

export interface CamadaArquitetura {
  id: 'android' | 'app' | 'core';
  titulo: string;
  subtitulo: string;
  itens: string[];
  decisaoRelacionada: string;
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

export const METRICAS_HERO: MetricaDestaque[] = [
  {
    valor: '4 sinais',
    rotulo: 'Lidos a cada 5 s sem root',
    detalhe: 'Bateria, frequência da CPU, uso do app e status térmico.',
  },
  {
    valor: '5 estados',
    rotulo: '7 regras em ordem fixa',
    detalhe: 'Cada resultado traz o motivo escrito em português.',
  },
  {
    valor: '227 testes',
    rotulo: '111 no core e 116 no app',
    detalhe: 'Zero falhas após o congelamento em 04/12/2026.',
  },
  {
    valor: '100% recall',
    rotulo: '2,70% de falsos positivos',
    detalhe: 'Série sintética determinística (semente 42, 200 leituras).',
  },
];

export const CASO_REAL_TEMPERATURA = {
  temperaturaBateria: '35,3 °C',
  limiarAquecimento: '38,0 °C',
  limiarCritico: '45,0 °C',
  statusTermico: 'Nível 2 (Moderado)',
  estadoGerado: 'Throttling confirmado',
  resumo:
    'A bateria esquenta devagar em relação ao chip. Em uso real no aparelho, o Android já aplicava redução térmica com a bateria a 35,3 °C, bem abaixo de 38 °C e 45 °C.',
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
      'D-16 e D-17: /proc/stat foi bloqueado com EACCES, então o uso mede só o Hornet e a frequência fixa o cluster mais rápido.',
  },
  {
    id: 'app',
    titulo: 'Módulo app (Android)',
    subtitulo: 'Adaptadores, ciclo e tela',
    itens: [
      'TelemetriaAndroidSource une os 4 sinais',
      'TelemetriaViewModel roda o ciclo de 5 s e exporta CSV',
      'FonteDemonstracao simula 8 fases na tela',
      'TelaMultiSinal e gráficos em Jetpack Compose',
    ],
    decisaoRelacionada:
      'D-20: a MainActivity configura piso de 0,5 °C e salto mínimo de 2,0 °C (provisórios) para filtrar ruído sem alterar o core.',
  },
  {
    id: 'core',
    titulo: 'Módulo core (Kotlin puro)',
    subtitulo: 'Regras puras na JVM',
    itens: [
      'Portas pequenas de entrada e saída',
      'BaselineDetector: janela de 10 leituras, z-score e 45 °C',
      'ClassificadorThrottling: 7 regras na ordem certa',
      'Roda testes unitários em segundos no CI sem emulador',
    ],
    decisaoRelacionada:
      'ADR-001 e ADR-002: separar o core do Android agiliza testes e abre espaço para trocar o motor por um modelo de IA no futuro.',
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
    quandoFalta: 'Quando o sistema bloqueia scaling_max_freq (como no POCO X8 Pro), as regras de teto são ignoradas.',
  },
  {
    id: 'cpu',
    nome: 'Uso da CPU deste app',
    origem: 'Process.getElapsedCpuTime() (Plano B)',
    noAparelho: 'Como /proc/stat retorna EACCES, mede apenas o processo do Hornet.',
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

export const SERIE_SINTETICA_PONTOS = [
  30.1, 29.8, 30.2, 30.0, 29.9, 30.3, 30.1, 29.7, 30.0, 30.2,
  36.1, 30.0, 29.9, 30.4, 30.1, 29.8, 30.2, 30.1, 29.9, 30.3,
  36.2, 30.1, 29.8, 30.0, 30.2, 30.3, 29.9, 30.1, 30.0, 29.8,
  36.0, 30.2, 30.1, 29.7, 30.0, 30.3, 30.1, 36.1, 30.0, 29.9,
  30.2, 30.1, 29.8, 30.0, 36.2, 30.1, 29.9, 30.2, 30.0, 30.1,
];

export const PICOS_INDICES_REPRESENTATIVOS = [10, 20, 30, 37, 44];

export const METRICA_SINTETICA = {
  titulo: 'Série sintética (semente 42, 200 leituras)',
  recallMedido: '100% (5 de 5 picos)',
  recallMeta: 'Meta: >= 90%',
  fpMedido: '2,70% (5 de 185 leituras)',
  fpMeta: 'Meta: <= 5%',
  nota: 'Teste automatizado com 5 saltos de +6 °C sobre base de 30,0 °C. Prova o código do detector, não o comportamento em campo.',
};

export const PARAMETROS_DETECTOR = {
  janela: 'N = 10 leituras',
  zScore: 'k = 3 (só subidas)',
  limiar: '45,0 °C',
  faixa: '0 a 60 °C',
  perfilApp: 'No app: piso 0,5 °C e salto mínimo 2,0 °C (provisórios)',
  padraoCore: 'No core: piso 0,1 °C e variação 0,0 °C',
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

export const VALIDACAO_E_FUTURO = {
  testesAutomatizados: {
    total: 227,
    core: 111,
    app: 116,
    falhas: 0,
    dataMedicao: '04/12/2026',
  },
  testesManuais:
    'CT-42 a CT-46 têm capturas no POCO X8 Pro (além de testes no Moto G60, Samsung SM-S938B e emulador API 37). CT-47 e CT-48 constam como verificados manualmente em 03/12/2026, sem captura arquivada.',
  sessaoRealV1: {
    duracao: '27 min',
    amostras: 324,
    confirmadasMultiSinal: 322,
    detectadasSoTemperatura: 0,
    percentualStatusAlto: '99,4%',
    faixaBateria: '41,0 a 44,9 °C',
    resumo:
      'Sessão exportada pelo app (aparelho a confirmar, carregando). O Android marcou status 2 ou 3 em 322 amostras, todas confirmadas pelo Hornet. A temperatura sozinha não disparou pico porque ficou abaixo de 45 °C.',
    ressalva:
      'A leitura contra o status térmico é circular pela regra 2 e não houve trecho de repouso. Coleta controlada em mais cenários e artigo (#81) seguem em andamento.',
  },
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
      'A prova de conceito entrega leitura contínua de quatro sinais a cada 5 s e explica os cinco estados em português direto na tela.',
  },
  {
    titulo: 'Base determinística antes da IA',
    descricao:
      'A arquitetura hexagonal isola o motor na JVM e fixa uma linha de base estatística mensurável para comparar modelos futuros sem viés.',
  },
  {
    titulo: 'Transparência sobre os limites',
    descricao:
      'O resultado sintético valida o detector (100% recall, 2,70% falsos positivos), enquanto a coleta controlada em múltiplos aparelhos e o artigo (#81) seguem em andamento.',
  },
];

export const EQUIPE: IntegranteEquipe[] = [
  {
    nome: 'Célio Benjamim',
    github: 'celiobenj',
    githubUrl: 'https://github.com/celiobenj',
    funcao: 'Líder e Backend',
    resumo: 'Escopo, arquitetura hexagonal, contrato do core, CI, sessão M3 e síntese R6.',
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
    resumo: 'Detector de linha de base (ADR-002), classificador de throttling, limiares e R1.',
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
    resumo: 'Série sintética, adaptadores Android, validação D1, pesquisa R2 e artigo (#81).',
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
    resumo: 'Interface Compose, gráficos, modo demonstração, tema claro/escuro e R3.',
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
    resumo: 'Plano de testes, CI, validação M1, validação V1 (#79) e pesquisas R4 e R5.',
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
