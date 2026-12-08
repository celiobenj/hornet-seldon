import type { RefId } from '@/content/referencias';

export type EstadoClassificador =
  | 'INDETERMINADO'
  | 'THROTTLING_CONFIRMADO'
  | 'THROTTLING_PROVAVEL'
  | 'AQUECENDO'
  | 'NORMAL';

export type VereditoTabela7 =
  | 'Apoiada (registros pontuais)'
  | 'Parcialmente apoiada'
  | 'Refutada';

export interface DestaqueCapa {
  titulo: string;
  valor: string;
  descricao: string;
  ressalva: string;
}

export interface TelaHeroMockup {
  id: string;
  rotulo: string;
  estadoTag: string;
  arquivo: string;
  tipoCaptura: 'Captura real' | 'Modo demonstração (simulação)';
  dispositivo: string;
  resumo: string;
}

export interface HipoteseArtigo {
  id: 'H1' | 'H2' | 'H3' | 'H4' | 'H5';
  titulo: string;
  enunciado: string;
  criterio: string;
  criterioTabela: string;
  resultadoTabela: string;
  veredito: VereditoTabela7;
}

export interface AbordagemRelacionada {
  id: string;
  titulo: string;
  refs: RefId[];
  resumo: string;
  limitacao: string;
}

export interface TabelaCruzadaLinha {
  solucao: string;
  refs: RefId[];
  semRoot: boolean;
  multiplosSinais: boolean;
  linhaBaseLeve: boolean;
  tempoReal: boolean;
  aparelhoReal: boolean;
  destaque?: boolean;
}

export interface CamadaArquitetura {
  id: 'android' | 'app' | 'core';
  titulo: string;
  subtitulo: string;
  itens: string[];
  decisaoRelacionada: string;
}

export interface VerificacaoDetector {
  passo: number;
  condicao: string;
  estado: 'INVALIDA' | 'LIMIAR_EXCEDIDO' | 'SEM_BASE' | 'PICO' | 'NORMAL';
  entraNaJanela: boolean;
  descricao: string;
}

export interface RegraClassificador {
  ordem: number;
  condicao: string;
  estado: EstadoClassificador;
  rotuloTela: string;
  motivoTabela: string;
  explicacao: string;
}

export interface SinalAndroid {
  id: 'bateria' | 'frequencia' | 'cpu' | 'termico';
  nome: string;
  origem: string;
  noAparelho: string;
  quandoFalta: string;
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
  estado: EstadoClassificador;
  rotuloTela: string;
  motivo: string;
}

export interface EtapaMetodoLinha {
  etapa: string;
  hipoteses: string;
  metricaECriterio: string;
}

export interface ReferenciaOperacional {
  codigo: 'A' | 'B' | 'C';
  titulo: string;
  definicao: string;
  observacao?: string;
}

export interface CapturaApp {
  id: string;
  arquivo: string;
  titulo: string;
  estadoTag: string;
  tipo: 'Captura real (interface final)' | 'Modo demonstração (simulação)';
  dispositivo: string;
  legenda: string;
}

export interface ProblemaEnsaioLinha {
  problema: string;
  efeito: string;
  correcao: string;
}

export interface MedicaoControladaLinha {
  ambiente: string;
  fase: string;
  bateriaC: string;
  razaoFrequencia: string;
  teto: string;
  usoCpuPct: string;
  status: string;
}

export interface MatrizConfusaoLinha {
  comparacao: string;
  vp: number;
  fp: number;
  fn: number;
  vn: number;
  precisao: string;
  revocacao: string;
  f1Score: string;
  taxaFp: string;
  circular?: boolean;
}

export interface DimensaoValidade {
  id: string;
  titulo: string;
  descricao: string;
  refs: RefId[];
}

export interface TrabalhoFuturo {
  indice: string;
  titulo: string;
  descricao: string;
  refs: RefId[];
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
  branch: 'feature/docs-artigo',
  commitSha: '794a686f8253cc4f60dc569111423c41aa54c3cc',
  versaoArtigo: 'v2.1',
  arquivoArtigo: 'docs/artigo/main.tex',
  pdfPath: '/v2.1_Observabilidade_Termica.pdf',
};

export const METADADOS_ARTIGO = {
  titulo: 'Observabilidade Térmica e Classificação Determinística de Thermal Throttling em Android sem Root',
  afiliacao:
    'Universidade do Estado do Amazonas (UEA), Residência Tecnológica SELDON, Trilha A (Inteligência Artificial), Manaus/AM',
  emails: '{clb.eng24,bbb.snf24,ewmn.eng25,dgmis.eng24,mhdal.snf23}@uea.edu.br',
  resumoCurto:
    'Monitor térmico contínuo para Android sem root, cabo USB ou aprendizado de máquina. Combina linha de base estatística da temperatura da bateria com um classificador determinístico de sete regras sobre frequência da CPU, uso de CPU do próprio processo e status térmico do sistema, com explicação textual de cada estado.',
};

export const DESTAQUES_CAPA: DestaqueCapa[] = [
  {
    titulo: 'Série sintética (detector)',
    valor: '100,00% revocação',
    descricao: '5 de 5 picos detectados e 2,70% de falsos positivos (5 em 185 leituras pós-calibração).',
    ressalva: 'Série determinística com semente 42, ruído de 0,3 °C e picos de +6 °C.',
  },
  {
    titulo: 'Galaxy S25 Ultra (H1)',
    valor: '34,5 °C e 35,3 °C',
    descricao: 'Status térmico 2 do Android ativado com a bateria abaixo do menor limiar de 38,0 °C.',
    ressalva: 'Registros pontuais reais, sem exportação contínua em CSV.',
  },
  {
    titulo: 'Sessão de campo (S24 FE)',
    valor: '322/322 amostras',
    descricao: '27 min (324 leituras a cada 5 s) carregando, com 99,4% em status térmico >= 2.',
    ressalva: 'App vs. Referência A é circular por construção; inconclusiva para H1 (limiar de 40 °C também sinalizaria tudo).',
  },
];

export const TELAS_HERO_MOCKUP: TelaHeroMockup[] = [
  {
    id: 'real-repouso',
    rotulo: 'Repouso real',
    estadoTag: 'Normal',
    arquivo: '/images/apk-final-repouso-na-bateria.png',
    tipoCaptura: 'Captura real',
    dispositivo: 'Samsung Galaxy S25 Ultra (sem carregador)',
    resumo: 'Bateria a 26,9 °C, frequência de 1017 de 4473 MHz, teto em 100% e status térmico 0.',
  },
  {
    id: 'real-confirmado',
    rotulo: 'Carga real',
    estadoTag: 'Throttling confirmado',
    arquivo: '/images/apk-final-carga-confirmado-real.png',
    tipoCaptura: 'Captura real',
    dispositivo: 'Samsung Galaxy S25 Ultra (sem carregador)',
    resumo: 'Status térmico 2 com bateria a 34,5 °C, frequência e teto em 2841 MHz (64%) e uso da CPU em 98%.',
  },
  {
    id: 'demo-aquecendo',
    rotulo: 'Aquecendo (demo)',
    estadoTag: 'Aquecendo',
    arquivo: '/images/apk-final-demo-aquecendo.png',
    tipoCaptura: 'Modo demonstração (simulação)',
    dispositivo: 'Roteiro de demonstração (8 fases)',
    resumo: 'Modo demonstração (simulação): entrada na faixa de atenção antes da redução de frequência.',
  },
  {
    id: 'demo-provavel',
    rotulo: 'Provável (demo)',
    estadoTag: 'Throttling provável',
    arquivo: '/images/apk-final-demo-provavel.png',
    tipoCaptura: 'Modo demonstração (simulação)',
    dispositivo: 'Roteiro de demonstração (8 fases)',
    resumo: 'Modo demonstração (simulação): combinação de teto reduzido com bateria aquecida.',
  },
];

export const INTRODUCAO_CONTEUDO = {
  contexto: [
    'O thermal throttling é um mecanismo de proteção pelo qual o sistema operacional reduz a frequência e a tensão dos processadores diante de superaquecimento, preservando o hardware e mantendo a carcaça em temperatura segura ao toque.',
    'Em smartphones com gabinetes compactos e dissipação estritamente passiva, esse controle reduz a taxa de quadros mediana em até 34% (fazendo o jogo Paper.io cair de 35 para 23 FPS), e o usuário geralmente só percebe o problema quando a fluidez já foi severamente comprometida.',
  ],
  lacuna: [
    'Para um aplicativo Android comum sem privilégios de root nem conexão USB, observar o fenômeno internamente é restrito: os sensores térmicos do SoC ficam limitados a serviços privilegiados do sistema e, em vários aparelhos comerciais, estatísticas globais de CPU e teto de frequência permanecem bloqueados.',
    'A temperatura da bateria segue acessível via APIs públicas, mas sua elevada capacitância térmica faz com que aqueça e esfrie muito mais lentamente que o processador. Paralelamente, APIs nativas atendem apenas desenvolvedores, suítes de perfilamento exigem depuração ou computador auxiliar, e aplicativos de estresse medem somente a carga sintética gerada por eles próprios.',
  ],
  questaoPesquisa:
    'Como oferecer ao usuário final, em especial ao jogador móvel, um monitor contínuo em tempo real, livre de root ou cabo USB, que detecte aquecimento anômalo da bateria e classifique estados de thermal throttling de forma determinística, explicável e resiliente à ausência parcial de telemetria?',
  premissasProjeto:
    'Os limiares térmicos e operacionais adotados no detector e no classificador são tratados como premissas de projeto (sem calibração prévia com dados rotulados), consolidando uma linha de base mensurável e transparente antes da adoção de modelos de aprendizado de máquina.',
  contribuicoes: [
    'Monitor térmico contínuo voltado ao usuário final, apoiado exclusivamente em sinais públicos do Android.',
    'Classificador determinístico por sete regras que traduz cada diagnóstico em texto explicativo e opera de modo degradado quando sensores estão bloqueados.',
    'Avaliação empírica em dispositivos reais, estruturada por hipóteses, explicitando limitações metodológicas como a circularidade inerente ao uso do status térmico como referência.',
  ],
};

export const HIPOTESES_ARTIGO: HipoteseArtigo[] = [
  {
    id: 'H1',
    titulo: 'Insuficiência da bateria isolada',
    enunciado: 'A temperatura da bateria, observada isoladamente, é insuficiente para detectar o throttling.',
    criterio:
      'Será aceita caso ocorra confirmação pelo sistema operacional com a bateria abaixo de 38 °C (o menor limiar térmico adotado pelo classificador).',
    criterioTabela: 'Throttling confirmado com a bateria abaixo de 38 °C',
    resultadoTabela: 'Status 2 com a bateria a 35,3 e a 34,5 °C no Galaxy S25 Ultra',
    veredito: 'Apoiada (registros pontuais)',
  },
  {
    id: 'H2',
    titulo: 'Consistência do status térmico nativo',
    enunciado: 'O status térmico nativo do Android atua como um indicador consistente de throttling.',
    criterio:
      'Será aceita se, nas amostras com status >= 2, um segundo sinal de mitigação (teto de frequência inferior a 90% do máximo) também se manifestar na maioria dos registros.',
    criterioTabela: 'Teto < 90% na maioria das amostras com status >= 2',
    resultadoTabela: '176 de 322 (54,7%) na sessão de campo; concordância na captura final do S25 Ultra',
    veredito: 'Parcialmente apoiada',
  },
  {
    id: 'H3',
    titulo: 'Padrões de teto e frequência sob carga',
    enunciado:
      'A redução do teto de frequência, ou a combinação de frequência baixa com uso elevado de CPU, caracteriza throttling.',
    criterio: 'Será aceita caso esses padrões não ocorram em amostras com status térmico inferior a 2.',
    criterioTabela: 'Teto reduzido ou frequência baixa com uso alto só com status >= 2',
    resultadoTabela: '0 casos fora do status >= 2, com apenas 2 amostras negativas',
    veredito: 'Parcialmente apoiada',
  },
  {
    id: 'H4',
    titulo: 'Linha de base estatística por z-score',
    enunciado:
      'O cálculo de z-score sobre uma janela deslizante de 10 leituras (k = 3, piso de desvio de 0,1 °C) constitui uma linha de base adequada para detectar picos térmicos.',
    criterio:
      'Será aceita se atingir revocação mínima de 90% e taxa de falsos positivos de até 5% em série sintética, sem gerar falsos picos em uso real.',
    criterioTabela: 'Revocação >= 90%, falsos positivos <= 5% e nenhum falso pico real',
    resultadoTabela:
      '100% e 2,70% na série sintética; falso pico com o piso de 0,1 °C; nenhum com o perfil ajustado',
    veredito: 'Parcialmente apoiada',
  },
  {
    id: 'H5',
    titulo: 'Uso de CPU do próprio processo',
    enunciado:
      'O consumo de CPU do próprio processo do monitor consegue substituir a carga global do sistema quando esta estiver bloqueada.',
    criterio: 'Será aceita caso essa métrica acompanhe a carga gerada por aplicações externas.',
    criterioTabela: 'Uso do processo acompanha carga externa',
    resultadoTabela: 'Mede só o próprio aplicativo; /proc/stat bloqueado',
    veredito: 'Refutada',
  },
];

export const TRABALHOS_RELACIONADOS = {
  eixosRevisao: [
    'Detecção de anomalias e limiares térmicos',
    'Escalonamento de frequência e gerenciamento térmico',
    'Ferramentas existentes e experiência do usuário',
    'Métodos de avaliação',
  ],
  basesConsultadas:
    'arXiv, OpenAlex, Crossref, ACM Digital Library, IEEE Xplore, PLOS ONE e ScienceDirect, além de documentações oficiais (Android Developers, AOSP e kernel Linux).',
  abordagensAcademicas: [
    {
      id: 'bhat',
      titulo: 'Análise de potência e térmica em plataformas móveis',
      refs: ['bhat2019'],
      resumo:
        'Avalia o impacto do governor térmico sobre jogos e aplicativos em um Nexus 6P e testa um controlador potência-temperatura na placa Odroid-XU3, demonstrando queda de até 34% na taxa de quadros mediana (Paper.io de 35 para 23 FPS).',
      limitacao: 'Depende de instrumentação física externa e acesso privilegiado aos governors.',
    },
    {
      id: 'ztt',
      titulo: 'zTT: DVFS baseado em aprendizado por reforço',
      refs: ['kim2021'],
      resumo:
        'Agente de aprendizado por reforço profundo (DRL) em Python que ajusta dinamicamente frequências de CPU e GPU via sysfs em um Pixel 3a e em uma placa Jetson TX2.',
      limitacao:
        'Consome de 30 a 183 ms e 45 a 150 mW adicionais por inferência no Jetson TX2 e exige permissão privilegiada para alterar frequências.',
    },
    {
      id: 'pires',
      titulo: 'Detecção estatística interpretável em séries de temperatura',
      refs: ['pires2026'],
      resumo:
        'Compara z-score, filtro de Hampel e IQR contra Isolation Forest e One-Class SVM em séries térmicas de IoT. Em picos esparsos, o z-score atinge revocação de 1,000, F1-score de 0,933 e 3,20 ms em média contra 1007,11 ms do Isolation Forest (revocação média geral de 0,207).',
      limitacao: 'Analisa sinais univariados e não foi validado em ambientes Android.',
    },
    {
      id: 'qos-util',
      titulo: 'Restrições térmicas e desempenho interativo',
      refs: ['sahin2016', 'bantock2021'],
      resumo:
        'Sahin e Coskun caracterizam o aquecimento acoplado de processador, bateria e carcaça em um Nexus 5 com gerenciador de QoS em runtime; Bantock et al. mostram em um Pixel 2 que o corte direto de frequência eleva em até 146% os defeitos na taxa de quadros.',
      limitacao: 'Atuam no escalonador interno do sistema e não oferecem observabilidade ao usuário final.',
    },
  ] as AbordagemRelacionada[],
  panoramaComplementar: [
    {
      eixo: 'Ferramentas de diagnóstico',
      texto:
        'APIs nativas do Android (ADPF Thermal API, PowerManager e Thermal HAL) atendem à adaptação interna de aplicativos, enquanto Perfetto e PerfDog exigem modo de desenvolvedor, computador auxiliar ou USB, e benchmarks como 3DMark e CPU & GPU Throttling Test medem apenas o estresse próprio.',
      refs: [
        'android_thermal_api',
        'android_powermanager',
        'aosp_thermal',
        'perfetto_docs',
        'perfdog_docs',
        'ul_3dmark',
        'textsdev_throttle',
      ] as RefId[],
    },
    {
      eixo: 'Plano estatístico',
      texto:
        'Métodos não supervisionados dispensam rótulos, mas média e desvio padrão sofrem distorção por valores extremos; o tamanho da janela equilibra custo e estabilidade; e o arredondamento das leituras altera a taxa de alarmes falsos em cartas de controle.',
      refs: ['chandola2009', 'blazquezgarcia2021', 'leys2013', 'wang2024', 'etgar2023'] as RefId[],
    },
    {
      eixo: 'Física e interação humano-computador',
      texto:
        'Temperatura ambiente e carregamento alteram a dinâmica térmica; padrões normativos orientam limites de segurança; precisão e revocação são essenciais sob desbalanceamento; e fadiga de alertas, comunicação de incerteza, contraste acessível e estrutura do cpufreq guiaram a interface.',
      refs: [
        'pu2023',
        'kim2021',
        'iec2023',
        'saito2015',
        'ancker2017',
        'kay2016',
        'w3c_wcag_color',
        'linux_cpufreq',
      ] as RefId[],
    },
  ],
};

export const TABELA_1_CRUZADA: TabelaCruzadaLinha[] = [
  {
    solucao: 'Análise potência-térmica',
    refs: ['bhat2019'],
    semRoot: false,
    multiplosSinais: true,
    linhaBaseLeve: false,
    tempoReal: true,
    aparelhoReal: true,
  },
  {
    solucao: 'zTT (DVFS com DRL)',
    refs: ['kim2021'],
    semRoot: false,
    multiplosSinais: true,
    linhaBaseLeve: false,
    tempoReal: true,
    aparelhoReal: true,
  },
  {
    solucao: 'Detecção estatística IoT',
    refs: ['pires2026'],
    semRoot: false,
    multiplosSinais: false,
    linhaBaseLeve: true,
    tempoReal: true,
    aparelhoReal: false,
  },
  {
    solucao: 'Gestão térmica com QoS',
    refs: ['sahin2016'],
    semRoot: false,
    multiplosSinais: true,
    linhaBaseLeve: false,
    tempoReal: true,
    aparelhoReal: true,
  },
  {
    solucao: 'Escalonamento por utilização',
    refs: ['bantock2021'],
    semRoot: false,
    multiplosSinais: true,
    linhaBaseLeve: false,
    tempoReal: true,
    aparelhoReal: true,
  },
  {
    solucao: 'Perfilamento',
    refs: ['perfetto_docs', 'perfdog_docs'],
    semRoot: false,
    multiplosSinais: true,
    linhaBaseLeve: false,
    tempoReal: false,
    aparelhoReal: true,
  },
  {
    solucao: 'Este trabalho',
    refs: [],
    semRoot: true,
    multiplosSinais: true,
    linhaBaseLeve: true,
    tempoReal: true,
    aparelhoReal: true,
    destaque: true,
  },
];

export const CAMADAS_ARQUITETURA: CamadaArquitetura[] = [
  {
    id: 'android',
    titulo: 'Fontes do Android',
    subtitulo: 'Sinais públicos sem root',
    itens: [
      'ACTION_BATTERY_CHANGED: temperatura em décimos de °C e carregamento',
      'sysfs cpufreq/policyN: scaling_cur_freq, scaling_max_freq e cpuinfo_max_freq',
      'Process.getElapsedCpuTime(): uso de CPU do próprio processo',
      'PowerManager.getCurrentThermalStatus(): status térmico nativo (API 29+)',
    ],
    decisaoRelacionada:
      'A cada ciclo de 5 s os adaptadores reúnem os sinais disponíveis; /proc/stat e /proc/loadavg retornaram EACCES e a leitura cpufreq foi fixada no cluster de maior máximo.',
  },
  {
    id: 'app',
    titulo: 'Módulo app (Android)',
    subtitulo: 'Adaptadores e Jetpack Compose',
    itens: [
      'TelemetriaAndroidSource: consulta sensores e trata indisponibilidades',
      'TelemetriaViewModel: ciclo contínuo de 5 s e exportação completa em CSV',
      'Modo demonstração de 8 fases, rotina de estresse de 60 s e botão Simular pico',
      'Perfil do detector no aplicativo: piso de 0,5 °C e variação mínima de 2,0 °C',
    ],
    decisaoRelacionada:
      'O módulo app depende do módulo core (nunca o contrário) e aplica o perfil ajustado do detector para evitar falsos alarmes de discretização do sensor.',
  },
  {
    id: 'core',
    titulo: 'Módulo core (Kotlin puro)',
    subtitulo: 'Portas, detector e regras na JVM',
    itens: [
      'Portas de entrada e saída independentes de APIs do Android',
      'BaselineDetector: N = 10, k = 3,0, piso padrão 0,1 °C, limiar 45,0 °C, Δ_min 0,0 °C',
      'ClassificadorThrottling: sete regras determinísticas sem memória de estado',
      'Execução e 111 testes unitários diretamente na JVM sem emulador',
    ],
    decisaoRelacionada:
      'Por conhecer apenas abstrações, tanto as fontes quanto o motor de classificação podem ser substituídos futuramente, inclusive por modelos de aprendizado de máquina.',
  },
];

export const DETECTOR_ESTATISTICO = {
  equacaoTexto: 'z = (x - μ) / max(σ, σ_min)',
  parametrosCore: [
    { nome: 'Janela deslizante (N)', valor: '10 leituras válidas' },
    { nome: 'Fator de corte (k)', valor: '3,0 (unilateral para subidas)' },
    { nome: 'Piso de desvio (σ_min)', valor: '0,1 °C no core (0,5 °C no app)' },
    { nome: 'Limiar crítico (T_lim)', valor: '45,0 °C' },
    { nome: 'Faixa plausível', valor: '[0,0; 60,0] °C' },
    { nome: 'Variação mínima (Δ_min)', valor: '0,0 °C no core (2,0 °C no app)' },
  ],
  verificacoes: [
    {
      passo: 1,
      condicao: 'Valor não finito ou fora de [0,0; 60,0] °C',
      estado: 'INVALIDA',
      entraNaJanela: false,
      descricao: 'Leitura rotulada como INVALIDA e descartada.',
    },
    {
      passo: 2,
      condicao: 'x >= 45,0 °C (T_lim)',
      estado: 'LIMIAR_EXCEDIDO',
      entraNaJanela: false,
      descricao: 'Alerta imediato mesmo antes de completar a janela; não entra na base.',
    },
    {
      passo: 3,
      condicao: 'Menos de N = 10 amostras na janela',
      estado: 'SEM_BASE',
      entraNaJanela: true,
      descricao: 'Retorna SEM_BASE e incorpora a leitura à janela deslizante.',
    },
    {
      passo: 4,
      condicao: 'Janela completa: z > k e (x - μ) >= Δ_min',
      estado: 'PICO',
      entraNaJanela: false,
      descricao: 'Elevação anômala detectada; excluída da janela para não contaminar μ e σ.',
    },
    {
      passo: 5,
      condicao: 'Demais leituras válidas',
      estado: 'NORMAL',
      entraNaJanela: true,
      descricao: 'Classificada como NORMAL e incorporada à janela deslizante.',
    },
  ] as VerificacaoDetector[],
  premissasEngenharia:
    'O limiar de 45 °C reflete a temperatura máxima recomendada para carregamento de células de íon-lítio na literatura técnica (BU-410), que também documenta redução da vida útil pela metade a 45 °C contínuos em comparação a 20 °C (BU-502). Na literatura científica revisada por pares, a faixa térmica ótima situa-se entre 15 °C e 35 °C e 60 °C representa o limite superior aceitável de operação (Alawi et al., 2025; Ma et al., 2018).',
};

export const REGRAS_CLASSIFICADOR: RegraClassificador[] = [
  {
    ordem: 1,
    condicao: 'Temperatura INVALIDA',
    estado: 'INDETERMINADO',
    rotuloTela: 'Dados insuficientes',
    motivoTabela: 'Dados insuficientes',
    explicacao: 'Sem leitura plausível de bateria (0,0 a 60,0 °C), evita diagnósticos infundados.',
  },
  {
    ordem: 2,
    condicao: 'Status >= 2 (MODERATE)',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    motivoTabela: 'Nível térmico reportado',
    explicacao: 'Reflete a especificação oficial do Android para mitigação térmica já ativa.',
  },
  {
    ordem: 3,
    condicao: 'r_teto < 0,90 e bateria >= 40,0 °C',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    motivoTabela: 'Teto e temperatura',
    explicacao: 'Redução de teto de frequência combinada a temperatura elevada da bateria.',
  },
  {
    ordem: 4,
    condicao: 'r_teto < 0,90 e bateria >= 38,0 °C',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    motivoTabela: 'Teto e temperatura',
    explicacao: 'Redução de teto acima da zona térmica ótima da bateria (38,0 °C).',
  },
  {
    ordem: 5,
    condicao: 'Uso >= 70%, r_freq < 0,70 e bateria >= 38,0 °C',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    motivoTabela: 'Frequência, uso e temperatura',
    explicacao: 'Carga elevada de CPU combinada a frequência reduzida e bateria aquecida.',
  },
  {
    ordem: 6,
    condicao: 'PICO, LIMIAR_EXCEDIDO ou bateria >= 38,0 °C',
    estado: 'AQUECENDO',
    rotuloTela: 'Aquecendo',
    motivoTabela: 'Avaliação ou temperatura',
    explicacao: 'Elevação térmica abrupta, limiar absoluto >= 45,0 °C ou entrada em >= 38,0 °C.',
  },
  {
    ordem: 7,
    condicao: 'Demais casos',
    estado: 'NORMAL',
    rotuloTela: 'Normal',
    motivoTabela: 'Sinais compatíveis com operação normal',
    explicacao: 'Nenhuma condição de alerta térmico ou redução de clock satisfeita.',
  },
];

export const SINAIS_ANDROID: SinalAndroid[] = [
  {
    id: 'bateria',
    nome: 'Temperatura da bateria',
    origem: 'ACTION_BATTERY_CHANGED (EXTRA_TEMPERATURE em décimos de °C)',
    noAparelho: 'Único sinal obrigatório; faixa válida entre 0,0 e 60,0 °C.',
    quandoFalta: 'Leitura inválida ou ausente conduz ao estado INDETERMINADO (Dados insuficientes).',
  },
  {
    id: 'frequencia',
    nome: 'Frequência e teto da CPU',
    origem: 'cpufreq/policyN (scaling_cur_freq, scaling_max_freq, cpuinfo_max_freq)',
    noAparelho: 'Calcula r_freq = f_atual / f_max e r_teto = f_teto / f_max no cluster de maior máximo.',
    quandoFalta: 'Quando scaling_max_freq está bloqueado, ignora Regras 3 e 4 e informa bloqueio.',
  },
  {
    id: 'cpu',
    nome: 'Uso da CPU do próprio processo',
    origem: 'Process.getElapsedCpuTime()',
    noAparelho: 'Adotado após erro EACCES ao ler /proc/stat e /proc/loadavg nos dispositivos.',
    quandoFalta: 'Na ausência da métrica (ou na 1ª amostra), a Regra 5 é desativada.',
  },
  {
    id: 'termico',
    nome: 'Status térmico do Android',
    origem: 'PowerManager.getCurrentThermalStatus() (API 29+)',
    noAparelho: 'Nível >= 2 (MODERATE) dispara a Regra 2. getThermalHeadroom descartado (NaN < 10 s).',
    quandoFalta: 'Em versões anteriores ao Android 10, aparece indisponível e pula a Regra 2.',
  },
];

export const TRATAMENTO_SINAIS_AUSENTES =
  'Apenas a temperatura da bateria é obrigatória. Quando qualquer outro sinal está indisponível por restrição do fabricante ou versão do Android, o classificador ignora somente as regras dependentes daquele dado e sinaliza visualmente o campo como "indisponível".';

export const CENARIOS_SIMULADOR: CenarioSimulador[] = [
  {
    id: 'repouso',
    vetor: 'R7',
    nome: 'Operação normal',
    temperatura: '35,0 °C',
    avaliacao: 'NORMAL',
    frequencia: '1000 / 2000 MHz (0,50)',
    teto: '2000 MHz (1,00)',
    usoCpu: '10%',
    statusTermico: '0 (NONE)',
    regraVencedora: 7,
    estado: 'NORMAL',
    rotuloTela: 'Normal',
    motivo: 'Sinais compatíveis com operação normal.',
  },
  {
    id: 'pico',
    vetor: 'R6',
    nome: 'Pico na bateria',
    temperatura: '36,0 °C',
    avaliacao: 'PICO',
    frequencia: 'indisponível',
    teto: 'indisponível',
    usoCpu: 'indisponível',
    statusTermico: 'indisponível',
    regraVencedora: 6,
    estado: 'AQUECENDO',
    rotuloTela: 'Aquecendo',
    motivo: 'Avaliação ou temperatura: pico detectado a 36,0 °C.',
  },
  {
    id: 'teto-provavel',
    vetor: 'R4',
    nome: 'Teto < 0,90 e 38 °C',
    temperatura: '38,0 °C',
    avaliacao: 'NORMAL',
    frequencia: 'indisponível',
    teto: '1780 / 2000 MHz (0,89)',
    usoCpu: 'indisponível',
    statusTermico: '0 (NONE)',
    regraVencedora: 4,
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    motivo: 'Teto e temperatura: r_teto = 0,89 e bateria a 38,0 °C.',
  },
  {
    id: 'uso-freq',
    vetor: 'R5',
    nome: 'Uso alto e freq. baixa',
    temperatura: '38,5 °C',
    avaliacao: 'NORMAL',
    frequencia: '1200 / 2000 MHz (0,60)',
    teto: 'indisponível',
    usoCpu: '85%',
    statusTermico: '1 (LIGHT)',
    regraVencedora: 5,
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    motivo: 'Frequência, uso e temperatura: uso 85%, r_freq = 0,60 e bateria a 38,5 °C.',
  },
  {
    id: 'teto-confirmado',
    vetor: 'R3',
    nome: 'Teto < 0,90 e 40 °C',
    temperatura: '40,2 °C',
    avaliacao: 'NORMAL',
    frequencia: '1500 / 2000 MHz (0,75)',
    teto: '1600 / 2000 MHz (0,80)',
    usoCpu: '40%',
    statusTermico: '1 (LIGHT)',
    regraVencedora: 3,
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    motivo: 'Teto e temperatura: r_teto = 0,80 e bateria a 40,2 °C.',
  },
  {
    id: 'status-2',
    vetor: 'R2',
    nome: 'Status térmico 2',
    temperatura: '34,5 °C',
    avaliacao: 'NORMAL',
    frequencia: '2841 / 4473 MHz (0,64)',
    teto: '2841 / 4473 MHz (0,64)',
    usoCpu: '98%',
    statusTermico: '2 (MODERATE)',
    regraVencedora: 2,
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    motivo: 'Nível térmico reportado: status 2 (MODERATE) mesmo com bateria a 34,5 °C.',
  },
  {
    id: 'invalida',
    vetor: 'R1',
    nome: 'Temperatura inválida',
    temperatura: '61,0 °C',
    avaliacao: 'INVALIDA',
    frequencia: '1000 / 2000 MHz (0,50)',
    teto: '1600 / 2000 MHz (0,80)',
    usoCpu: '90%',
    statusTermico: '6 (SHUTDOWN)',
    regraVencedora: 1,
    estado: 'INDETERMINADO',
    rotuloTela: 'Dados insuficientes',
    motivo: 'Dados insuficientes: temperatura fora da faixa [0,0; 60,0] °C.',
  },
];

export const TABELA_3_ETAPAS: EtapaMetodoLinha[] = [
  {
    etapa: 'Série sintética (semente 42, 200 leituras, 5 picos de +6 °C)',
    hipoteses: 'H4',
    metricaECriterio: 'Revocação >= 90% e taxa de falsos positivos <= 5%',
  },
  {
    etapa: 'Ensaios controlados (Moto G60, POCO X8 Pro e emulador)',
    hipoteses: 'H4, H5',
    metricaECriterio:
      'Disponibilidade de cada sinal, uso de CPU sob carga, falsos picos e coerência do estado exibido com as regras',
  },
  {
    etapa: 'Capturas no Galaxy S25 Ultra',
    hipoteses: 'H1, H2',
    metricaECriterio: 'Status térmico, temperatura da bateria e teto no momento da confirmação',
  },
  {
    etapa: 'Sessão de campo no Galaxy S24 FE',
    hipoteses: 'H1 a H4',
    metricaECriterio:
      'Matrizes de confusão contra as referências A, B e C; comparação com o detector de picos e com um limiar fixo de 40 °C; falsos picos',
  },
];

export const REFERENCIAS_OPERACIONAIS: ReferenciaOperacional[] = [
  {
    codigo: 'A',
    titulo: 'Status térmico nativo',
    definicao: 'Status térmico do Android >= 2 (MODERATE).',
    observacao:
      'Como a Referência A equivale exatamente à condição da Regra 2 do classificador, a comparação App vs. A é circular por construção e serve apenas como verificação de consistência interna, não como validação independente.',
  },
  {
    codigo: 'B',
    titulo: 'Redução do teto de frequência',
    definicao: 'Teto de frequência inferior a 90% do máximo (r_teto < 0,90).',
  },
  {
    codigo: 'C',
    titulo: 'Frequência baixa sob carga alta',
    definicao: 'Frequência atual inferior a 70% do máximo com uso de CPU >= 70%.',
  },
];

export const METODO_DETALHES = {
  alertaPositivo: 'Consideramos como alerta positivo do aplicativo os estados THROTTLING_PROVAVEL ou THROTTLING_CONFIRMADO.',
  detectoresComparativos: [
    'Detector estatístico baseado apenas na temperatura da bateria (alerta em PICO ou LIMIAR_EXCEDIDO).',
    'Detector de limiar fixo disparado quando a temperatura da bateria atinge 40,0 °C ou mais.',
  ],
  metricasDesempenho:
    'Precisão, revocação, F1-score e taxa de falsos positivos, métricas mais adequadas que a acurácia global sob forte desbalanceamento entre classes.',
};

export const IMPLEMENTACAO_DETALHES = {
  stack: [
    { item: 'Linguagem', detalhe: 'Kotlin (alvo de bytecode Java 17)' },
    { item: 'Interface gráfica', detalhe: 'Jetpack Compose' },
    { item: 'Automação de build', detalhe: 'Gradle (Kotlin DSL)' },
    { item: 'Testes unitários', detalhe: 'JUnit 4' },
  ],
  telemetria: [
    'Temperatura da bateria via EXTRA_TEMPERATURE em ACTION_BATTERY_CHANGED, convertida de décimos de °C para °C (ex.: 345 via adb no POCO X8 Pro interpretado como 34,5 °C); carregamento via EXTRA_STATUS e EXTRA_PLUGGED.',
    'Frequências via scaling_cur_freq, scaling_max_freq e cpuinfo_max_freq em cpufreq/policyN, fixando a coleta no cluster de núcleos de maior máximo.',
    'Uso de CPU via Process.getElapsedCpuTime() devido ao erro EACCES em /proc/stat e /proc/loadavg.',
    'Status térmico via PowerManager.getCurrentThermalStatus() (API 29+). O método getThermalHeadroom foi descartado por retornar NaN no Moto G60: segundo o ADPF, consultas em intervalo inferior a 10 s produzem NaN (abaixo do ciclo de 5 s do monitor).',
  ],
  acessibilidadeEInterface: [
    'Cada estado é comunicado por cor, rótulo e texto explicativo (WCAG 2.2, critério 1.4.1).',
    'Sinais bloqueados são marcados explicitamente como "indisponível" para tornar a incerteza visível.',
    'Tela principal reúne gráficos das últimas 60 leituras, indicador de alimentação ("Carregando", "Na bateria" ou "indisponível"), medidor "Uso da CPU deste app", botão "Simular pico", rotina de estresse de 60 s, modo demonstração e exportação em CSV.',
    'No POCO X8 Pro, a simulação de pico a 42,3 °C e a injeção de 345 décimos via adb produziram exatamente os estados previstos pelas sete regras.',
  ],
  testesAutomatizados: {
    total: 227,
    core: 111,
    app: 116,
    inicial: 178,
    falhas: 0,
    resumo: '227 testes unitários executados sem falhas ou omissões (111 no módulo core e 116 no módulo app, frente a 178 testes na versão inicial).',
  },
};

export const CAPTURAS_APP: CapturaApp[] = [
  {
    id: 's25-repouso',
    arquivo: '/images/apk-final-repouso-na-bateria.png',
    titulo: 'Galaxy S25 Ultra em repouso (sem carregador)',
    estadoTag: 'Normal',
    tipo: 'Captura real (interface final)',
    dispositivo: 'Samsung Galaxy S25 Ultra',
    legenda:
      'Interface final em repouso, sem carregador: estado Normal, bateria a 26,9 °C, frequência de 1017 de 4473 MHz, teto em 100% e status térmico 0.',
  },
  {
    id: 's25-carga',
    arquivo: '/images/apk-final-carga-confirmado-real.png',
    titulo: 'Galaxy S25 Ultra em carga real (sem carregador)',
    estadoTag: 'Throttling confirmado',
    tipo: 'Captura real (interface final)',
    dispositivo: 'Samsung Galaxy S25 Ultra',
    legenda:
      'Interface final sob carga, sem carregador: Throttling confirmado pelo status térmico 2, bateria a 34,5 °C, frequência e teto em 2841 MHz (64% do máximo) e uso da CPU do aplicativo em 98%.',
  },
  {
    id: 'demo-aquecendo',
    arquivo: '/images/apk-final-demo-aquecendo.png',
    titulo: 'Estado Aquecendo',
    estadoTag: 'Aquecendo',
    tipo: 'Modo demonstração (simulação)',
    dispositivo: 'Modo demonstração (8 fases)',
    legenda: 'Modo demonstração (simulação): faixa informativa no topo e entrada na faixa de atenção térmica.',
  },
  {
    id: 'demo-provavel',
    arquivo: '/images/apk-final-demo-provavel.png',
    titulo: 'Estado Throttling provável',
    estadoTag: 'Throttling provável',
    tipo: 'Modo demonstração (simulação)',
    dispositivo: 'Modo demonstração (8 fases)',
    legenda: 'Modo demonstração (simulação): teto reduzido combinado a temperatura elevada aciona a Regra 4.',
  },
  {
    id: 'demo-graficos',
    arquivo: '/images/apk-final-demo-graficos.png',
    titulo: 'Gráficos das 60 leituras e controles',
    estadoTag: 'Gráficos e CSV',
    tipo: 'Modo demonstração (simulação)',
    dispositivo: 'Modo demonstração (8 fases)',
    legenda: 'Modo demonstração (simulação): séries das últimas 60 leituras, rotina de carga de 60 s e exportação CSV.',
  },
];

export const TABELA_4_PROBLEMAS: ProblemaEnsaioLinha[] = [
  {
    problema: '/proc/stat e /proc/loadavg bloqueados (emulador e POCO X8 Pro); scaling_max_freq bloqueado (POCO X8 Pro)',
    efeito: 'Sem carga global da CPU e sem teto',
    correcao: 'Uso de CPU do próprio processo e aviso de teto indisponível',
  },
  {
    problema: 'ACTION_BATTERY_CHANGED congelado por 150 s, seguido de salto de 32,3 para 33,7 °C',
    efeito: 'z = 14 e falso PICO',
    correcao: 'Piso do desvio de 0,5 °C e variação mínima de 2,0 °C no aplicativo',
  },
  {
    problema: 'Denominador alternando entre grupos de núcleos (2200, 3200 e 3400 MHz)',
    efeito: 'Razão de frequência instável',
    correcao: 'Leitura fixada no grupo de maior máximo',
  },
  {
    problema: 'Frequência fixa em 2400 MHz por 6 amostras na recuperação',
    efeito: 'Causa não confirmada',
    correcao: 'Nenhuma; não se repetiu na sessão de campo',
  },
  {
    problema: 'Queda do processo e do adb por 45 s ao forçar 61 °C via dumpsys',
    efeito: 'Interrupção da coleta',
    correcao: 'Nenhuma; teste de integração descartou causa no aplicativo',
  },
  {
    problema: 'Lacunas no roteiro de demonstração',
    efeito: 'Estados sem exemplo',
    correcao: 'Modo demonstração ampliado de 4 para 8 fases',
  },
  {
    problema: 'Nenhum throttling nos ensaios controlados (bateria <= 37,3 °C e status 0)',
    efeito: 'Regras de throttling sem exercício real',
    correcao: 'Sessão de campo e capturas no Galaxy S25 Ultra',
  },
];

export const TABELA_5_MEDICOES: MedicaoControladaLinha[] = [
  {
    ambiente: 'Moto G60 (Android 12)',
    fase: 'Repouso (49 am.)',
    bateriaC: '33,9 a 34,1',
    razaoFrequencia: 'policy0 méd. 0,69; policy6 méd. 0,40',
    teto: '1,00 (100%)',
    usoCpuPct: 'Não medido',
    status: '0',
  },
  {
    ambiente: 'Moto G60 (Android 12)',
    fase: 'Carga 3 min (35 am.)',
    bateriaC: '34,1 a 34,3',
    razaoFrequencia: 'policy0 1,00; policy6 med. 0,94 (mín. 0,43)',
    teto: '1,00 (100%)',
    usoCpuPct: 'Não medido',
    status: '0',
  },
  {
    ambiente: 'Emulador (API 37)',
    fase: 'Ocioso / carga 3 min',
    bateriaC: 'Não aplicável',
    razaoFrequencia: 'Não medido',
    teto: 'Não medido',
    usoCpuPct: '0,04 a 0,34 / 93,29 a 98,31',
    status: 'Não medido',
  },
  {
    ambiente: 'POCO X8 Pro (Android 16)',
    fase: 'Repouso (30 am.)',
    bateriaC: 'Sist. 36,5 a 37,3 (tela 37,3)',
    razaoFrequencia: '0,29 / 0,41 / 0,96 (29/30 < 0,70)',
    teto: 'Bloqueado (null)',
    usoCpuPct: '0 / 0,1 / 3 (1ª null)',
    status: '0',
  },
  {
    ambiente: 'POCO X8 Pro (Android 16)',
    fase: 'Carga 60 s (12 am.)',
    bateriaC: '36,3 fixa',
    razaoFrequencia: '0,75 / 0,76 / 0,82 (0/12 < 0,70)',
    teto: 'Bloqueado (null)',
    usoCpuPct: '52 / 91,2 / 95 (94 a 95 sust.)',
    status: '0',
  },
];

export const RESULTADOS_ARTIGO = {
  h4Sintetica: {
    config:
      'Série de 200 leituras com base de 30,0 °C, ruído gaussiano de 0,3 °C arredondado a 0,1 °C (semente 42) e cinco picos de +6 °C injetados nos índices 40, 80, 120, 150 e 180.',
    revocacao: '100,00% (5 de 5 picos)',
    taxaFp: '2,70% (5 alarmes em 185 leituras pós-calibração)',
    teoricoTresDesvios: '0,135%',
    explicacaoDesvio:
      'A taxa de falsos alarmes supera os 0,135% esperados teoricamente porque média e desvio padrão são estimados sobre uma janela reduzida de 10 amostras, aumentando a sensibilidade a flutuações locais.',
    ajusteCampo:
      'No POCO X8 Pro, com piso de 0,1 °C após leituras estagnadas, um degrau de 1,4 °C produziu z = 14 e falso PICO. Com o perfil ajustado do aplicativo (piso de 0,5 °C e variação mínima de 2,0 °C), nenhum falso positivo ocorreu em 8 saltos consecutivos entre 1,2 °C e 1,4 °C (z_max = +2,84), com ressalva de que degraus >= 2,0 °C não foram exercitados em campo.',
  },
  h5Controlados: {
    notaMotoG60: 'O Moto G60 totalizou 86 amostras: 49 em repouso, 35 em carga e 2 de recuperação (estas fora da Tabela 5).',
    resumo:
      'No emulador, o uso de CPU passou de 0,04% a 0,34% (ocioso) para 93,29% a 98,31% sob carga interna. Embora acompanhe o esforço do próprio processo, a métrica é cega à carga de terceiros (como jogos em primeiro plano), e /proc/stat seguiu bloqueado, levando à refutação de H5.',
  },
  h1S25Ultra: {
    capturaPreliminar:
      'Primeira captura (interface preliminar) no Samsung Galaxy S25 Ultra: status térmico 2, bateria a 35,3 °C e uso da CPU em 98%.',
    capturaFinal:
      'Segunda captura (interface final, sem carregador) no Samsung Galaxy S25 Ultra: status térmico 2, bateria a 34,5 °C, frequência e teto em 2841 MHz (64% do máximo) e uso da CPU em 98%.',
    conclusaoH1:
      'Em ambas as capturas, a bateria estava abaixo do menor limiar de 38,0 °C, demonstrando que qualquer detector baseado apenas na temperatura da bateria falharia em identificar a mitigação. Esses registros apoiam H1, embora sejam observações pontuais sem exportação contínua em CSV.',
  },
  sessaoCampoS24FE: {
    dispositivo: 'Samsung Galaxy S24 FE',
    duracao: '27 min',
    amostras: 324,
    intervaloAlvo: '5 s',
    intervaloMediano: '5,01 s',
    falhasAmostragem: 0,
    carregando: true,
    modoDemo: false,
    freqMaxFixaMhz: 3110,
    patamaresFreq: 20,
    faixaFreqMhz: '672 a 3110 MHz',
    faixaBateriaC: '41,0 a 44,9 °C',
    mediaBateriaC: '43,64 °C',
    status3Qtd: 153,
    status3Pct: '47,2%',
    status2Qtd: 169,
    status2Pct: '52,2%',
    status1Qtd: 2,
    status1Pct: '0,6%',
    throttlingConfirmadoQtd: 322,
    throttlingConfirmadoPct: '99,4%',
    aquecendoFinaisDesc: '2 registros finais em AQUECENDO (a 42,2 °C e 41,0 °C)',
    tetoAbaixo90Qtd: 176,
    tetoAbaixo90Pct: '54,3%',
    cpuAcima70Qtd: 121,
    cpuAcima70Pct: '37,3%',
    inconclusivaH1:
      'Sob a ótica de H1, a sessão de campo é inconclusiva por duas razões opostas: o detector estatístico obteve 0,0% de revocação porque o aquecimento ocorreu em rampa contínua sem picos abruptos, enquanto o limiar fixo de 40 °C sinalizou toda a coleta devido ao calor do carregamento contínuo.',
    analiseH2:
      'Status térmico >= 2 coincidiu com teto < 90% em 176 das 322 amostras (54,7%), enquanto em 146 amostras (45,3%) o sistema reportou status 2 ou 3 com teto >= 90%. Somada à ressalva do ADPF de que alguns fabricantes retornam THERMAL_STATUS_NONE sob throttling real, H2 recebe apoio parcial. Os índices de 100,0% em App vs. A refletem exclusivamente a aplicação direta da Regra 2 (comparação circular por construção).',
  },
  h3Analise:
    'Todas as 176 ocorrências da Referência B e as 44 ocorrências da Referência C ocorreram exclusivamente com status térmico >= 2 (0 fora, e nenhuma nos ensaios controlados). Contudo, a sessão teve apenas 2 amostras negativas (status < 2), a precedência da Regra 2 impediu o acionamento das Regras 3 a 5, e o teto em cpufreq e o governor schedutil sofrem interferências de políticas não térmicas.',
  custoComputacional:
    'O detector possui complexidade O(N) com N = 10 e dispensa treinamento prévio, contrastando com o zTT (DRL), que consome de 45 a 150 mW e demanda de 30 a 183 ms por decisão no Jetson TX2.',
};

export const TABELA_6_CAMPO: MatrizConfusaoLinha[] = [
  {
    comparacao: 'App vs. A (status >= 2, circular)',
    vp: 322,
    fp: 0,
    fn: 0,
    vn: 2,
    precisao: '100,0%',
    revocacao: '100,0%',
    f1Score: '100,0%',
    taxaFp: '0,0%',
    circular: true,
  },
  {
    comparacao: 'App vs. B (teto < 90%)',
    vp: 176,
    fp: 146,
    fn: 0,
    vn: 2,
    precisao: '54,7%',
    revocacao: '100,0%',
    f1Score: '70,7%',
    taxaFp: '98,6%',
  },
  {
    comparacao: 'App vs. C (freq. < 70% e uso >= 70%)',
    vp: 44,
    fp: 278,
    fn: 0,
    vn: 2,
    precisao: '13,7%',
    revocacao: '100,0%',
    f1Score: '24,0%',
    taxaFp: '99,3%',
  },
  {
    comparacao: 'Detector estatístico vs. A',
    vp: 0,
    fp: 0,
    fn: 322,
    vn: 2,
    precisao: 'indef.',
    revocacao: '0,0%',
    f1Score: 'indef.',
    taxaFp: '0,0%',
  },
  {
    comparacao: 'Detector estatístico vs. B',
    vp: 0,
    fp: 0,
    fn: 176,
    vn: 148,
    precisao: 'indef.',
    revocacao: '0,0%',
    f1Score: 'indef.',
    taxaFp: '0,0%',
  },
  {
    comparacao: 'Limiar fixo (>= 40 °C) vs. A',
    vp: 322,
    fp: 2,
    fn: 0,
    vn: 0,
    precisao: '99,4%',
    revocacao: '100,0%',
    f1Score: '99,7%',
    taxaFp: '100,0%',
  },
  {
    comparacao: 'Limiar fixo (>= 40 °C) vs. B',
    vp: 176,
    fp: 148,
    fn: 0,
    vn: 0,
    precisao: '54,3%',
    revocacao: '100,0%',
    f1Score: '70,4%',
    taxaFp: '100,0%',
  },
];

export const VALIDADE_DIMENSOES: DimensaoValidade[] = [
  {
    id: 'amostragem',
    titulo: 'Amostragem',
    descricao:
      'A coleta de campo restringe-se a um único aparelho (Galaxy S24 FE), os ensaios controlados abrangem dois smartphones e um emulador, os registros no Galaxy S25 Ultra são pontuais e a série sintética baseia-se em uma única semente aleatória com picos de grande amplitude.',
    refs: [],
  },
  {
    id: 'referencia-metricas',
    titulo: 'Referência e métricas',
    descricao:
      'A Referência A provém dos próprios registros exportados pelo monitor, inexistindo rotulagem externa de cenário ou telemetria paralela via adb; além disso, a classe negativa na sessão de campo conta com apenas 2 amostras, e não foram aferidas a latência até o primeiro alerta nem a queda real de quadros por segundo.',
    refs: [],
  },
  {
    id: 'condicoes-parametros',
    titulo: 'Condições experimentais e parâmetros',
    descricao:
      'O carregamento contínuo durante a sessão de campo e a temperatura inicial elevada no POCO X8 Pro (37,3 °C) alteram o regime térmico dos aparelhos; os limiares heurísticos (38 °C, 40 °C, 0,90, 0,70 e 70%) carecem de calibração empírica; a janela de amostragem de 5 segundos e a leitura indireta via bateria introduzem atraso inerente; e alertas contínuos podem ocasionar fadiga ao usuário.',
    refs: ['kim2021', 'pu2023', 'ancker2017'],
  },
  {
    id: 'fundamentacao',
    titulo: 'Fundamentação bibliográfica',
    descricao:
      'A norma IEC 62368-1 foi consultada apenas via catálogo oficial, sem extração de parâmetros numéricos, e o limiar crítico de 45 °C apoia-se em literatura técnica de engenharia sem revisão por pares.',
    refs: ['iec2023', 'bu410', 'bu502'],
  },
];

export const CONCLUSAO_ARTIGO = {
  sintese:
    'A arquitetura proposta integra um detector estatístico sobre a temperatura da bateria a um classificador determinístico de sete regras sobre sinais públicos do sistema, operando sem root nem USB e adaptando-se à indisponibilidade de sensores. Ponderadas a circularidade da Referência A e a ausência de rotulagem externa, a solução é viável como linha de base leve, auditável e explicável antes da adoção de aprendizado de máquina.',
  respostasHipoteses: [
    {
      hipotese: 'H1 (Bateria isolada)',
      veredito: 'Apoiada (registros pontuais)' as VereditoTabela7,
      texto: 'Galaxy S25 Ultra entrou em mitigação térmica no status 2 com a bateria a 34,5 °C e 35,3 °C.',
    },
    {
      hipotese: 'H2 (Status térmico)',
      veredito: 'Parcialmente apoiada' as VereditoTabela7,
      texto: 'Indicador nativo mais direto, porém convergiu com teto < 90% em apenas 54,7% das amostras de campo (176/322).',
    },
    {
      hipotese: 'H3 (Teto e frequência)',
      veredito: 'Parcialmente apoiada' as VereditoTabela7,
      texto: 'Nenhum caso ocorreu fora do status >= 2, mas com apenas 2 amostras negativas e mascaramento pela Regra 2.',
    },
    {
      hipotese: 'H4 (Z-score)',
      veredito: 'Parcialmente apoiada' as VereditoTabela7,
      texto: 'Cumpriu metas na série sintética (100,00% e 2,70%), mas exigiu recalibração para evitar falso pico por discretização em uso real.',
    },
    {
      hipotese: 'H5 (CPU do processo)',
      veredito: 'Refutada' as VereditoTabela7,
      texto: 'Mede somente o próprio aplicativo e não substitui a carga global bloqueada em /proc/stat.',
    },
  ],
  trabalhosFuturos: [
    {
      indice: 'i',
      titulo: 'Detecção de rampas graduais',
      descricao:
        'Superar a insensibilidade do z-score a aquecimentos graduais em rampa, avaliando algoritmos como o CUSUM unilateral e a taxa suavizada de variação térmica em graus por minuto.',
      refs: ['wang2024'],
    },
    {
      indice: 'ii',
      titulo: 'Headroom térmico e incerteza na interface',
      descricao:
        'Incorporar PowerManager.getThermalHeadroom em dispositivos compatíveis respeitando o intervalo mínimo de 10 segundos exigido pela API, e exibir a proporção de sensores ativos como indicador de confiança.',
      refs: ['android_thermal_api', 'kay2016'],
    },
    {
      indice: 'iii',
      titulo: 'Coleta rotulada e linha de base para ML',
      descricao:
        'Expandir a validação com sessões controladas e rotuladas (repouso, carga, jogos e resfriamento, sem carregamento simultâneo), telemetria independente via adb e medição de FPS em múltiplos aparelhos, calibrando limiares e comparando modelos leves de ML.',
      refs: ['zinkevich2021', 'kim2021'],
    },
    {
      indice: 'iv',
      titulo: 'Estado de saúde (SoH) e vida útil restante (RUL)',
      descricao:
        'Investigar a estimativa de SoH e RUL da bateria. O Android público expõe apenas estados categóricos em EXTRA_HEALTH e restringe a capacidade nominal em HealthInfo.aidl, exigindo séries históricas de tensão, corrente, contador de carga e ciclos ao longo de meses.',
      refs: ['he2017', 'severson2019', 'ntuk2026', 'android_batterymanager', 'aosp_healthinfo'],
    },
  ] as TrabalhoFuturo[],
};

export const DECLARACAO_USO_IA = {
  declaracaoArtigo:
    'Ferramentas baseadas em modelos de linguagem (Claude, Codex e Antigravity) foram empregadas como apoio na organização das buscas bibliográficas, na estruturação de quadros comparativos, na revisão textual e na formatação em LaTeX. Nenhuma referência bibliográfica foi incorporada sem verificação prévia de DOI ou URL pelos autores, tampouco qualquer dado numérico foi incluído sem lastro direto nos registros experimentais e artefatos do projeto. A análise técnica, a validação dos resultados e a responsabilidade integral pelo conteúdo final cabem aos autores.',
  notaAppSemMl:
    'O aplicativo avaliado não embarca nenhum modelo de aprendizado de máquina na classificação de thermal throttling; todo diagnóstico no aparelho é produzido exclusivamente pelo detector estatístico e pelas sete regras determinísticas.',
};

export const EQUIPE: IntegranteEquipe[] = [
  {
    nome: 'Célio Lima Benjamim',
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
    nome: 'Bruno Bras Barros',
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
    nome: 'Eduardo Weber Martins Negreiros',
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
    nome: 'David Gabriel Marinho Israel',
    github: 'DavidIsrael1026',
    githubUrl: 'https://github.com/DavidIsrael1026',
    funcao: 'QA e Full Stack',
    resumo: 'Série sintética, adaptadores Android, validação de frequência/status térmico e redação do artigo.',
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
    nome: 'Marcelo Heitor de Almeida Lira',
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
