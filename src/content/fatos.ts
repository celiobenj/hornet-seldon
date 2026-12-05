export interface MetricaDestaque {
  valor: string;
  rotulo: string;
  detalhe: string;
  fonte: string;
}

export interface CamadaArquitetura {
  titulo: string;
  subtitulo: string;
  itens: string[];
  fonte: string;
}

export interface HipotesePesquisa {
  codigo: string;
  hipotese: string;
  veredito: 'Apoiada' | 'Parcialmente apoiada' | 'Refutada para o público-alvo';
  resumo: string;
  fonte: string;
}

export interface SinalAndroid {
  nome: string;
  origem: string;
  comportamento: string;
  quandoFalta: string;
  fonte: string;
}

export interface RegraClassificador {
  ordem: number;
  condicao: string;
  estado: 'INDETERMINADO' | 'THROTTLING_CONFIRMADO' | 'THROTTLING_PROVAVEL' | 'AQUECENDO' | 'NORMAL';
  rotuloTela: string;
  descricao: string;
}

export interface EstadoApp {
  id: 'NORMAL' | 'AQUECENDO' | 'THROTTLING_PROVAVEL' | 'THROTTLING_CONFIRMADO' | 'INDETERMINADO';
  nomeTela: string;
  regraResumo: string;
}

export interface CapturaApp {
  arquivo: string;
  titulo: string;
  legenda: string;
  fonte: string;
}

export interface ComparativoSolucao {
  categoria: string;
  exemplos: string;
  acesso: string;
  tempoReal: string;
  publico: string;
}

export interface IntegranteEquipe {
  nome: string;
  github: string;
  funcao: string;
  resumo: string;
  prs: { numero: number; url: string }[];
}

export const FONTE_REPOSITORIO = {
  repositorioUrl: 'https://github.com/celiobenj/hornet-seldon',
  branch: 'develop',
  commitSha: 'a5f08474a3b6d111b9e61c4a72fd939ccedbd6c1',
  commitCurto: 'a5f0847',
  commitData: '04/12/2026',
};

export const METRICAS_HERO: MetricaDestaque[] = [
  {
    valor: '4 sinais',
    rotulo: 'Coleta a cada 5 s sem root',
    detalhe: 'Temperatura da bateria, frequência da CPU, uso do app e status térmico',
    fonte: 'README.md',
  },
  {
    valor: '5 estados',
    rotulo: '7 regras em ordem determinística',
    detalhe: 'Classificação com motivo escrito em português no próprio aparelho',
    fonte: 'docs/classificador-throttling.md',
  },
  {
    valor: '227 testes',
    rotulo: '111 no core e 116 no app',
    detalhe: '0 falhas na execução de 04/12/2026 após o congelamento do código',
    fonte: 'docs/evidencias/ci-e-testes.md',
  },
  {
    valor: '100% recall',
    rotulo: '2,70% de falsos positivos',
    detalhe: 'Medido em série sintética determinística de 200 leituras (semente 42)',
    fonte: 'docs/evidencias/metrica-sintetica.md',
  },
];

export const PROBLEMA_RESUMO = {
  cenario:
    'Aparelhos Android reduzem o desempenho (thermal throttling) quando esquentam. Em partidas longas ou uso intenso, o aquecimento é gradual e o usuário só percebe a queda de fluidez quando o sistema já limitou o aparelho.',
  porQueNaoSoBateria:
    'A bateria possui inércia térmica em relação ao processador. O sistema pode limitar a CPU antes de a bateria ultrapassar um limiar fixo, como registrado na evidência real do app com status térmico 2 (Moderado) e bateria a 35,3 °C.',
  objetivoPoc:
    'Construir uma prova de conceito sem root e sem modelo de IA embarcado: primeiro uma linha de base estatística explicável para temperatura, depois um classificador determinístico multi-sinal.',
  fonte: 'README.md e docs/pesquisa/sintese-estado-da-arte.md',
};

export const CAMADAS_ARQUITETURA: CamadaArquitetura[] = [
  {
    titulo: 'Fontes do Android',
    subtitulo: 'Sinais nativos sem root',
    itens: [
      'Intent ACTION_BATTERY_CHANGED (temperatura em décimos de °C e carregamento)',
      'cpufreq no sysfs (frequência atual, teto e máximo por cluster)',
      'Process.getElapsedCpuTime() (uso de CPU do processo)',
      'PowerManager.getCurrentThermalStatus() (API 29 ou superior)',
    ],
    fonte: 'docs/arquitetura.md',
  },
  {
    titulo: 'Módulo app (Android)',
    subtitulo: 'Adaptadores, ciclo e interface Compose',
    itens: [
      'Adaptadores de telemetria e TelemetriaAndroidSource',
      'TelemetriaViewModel (ciclo de 5 s, histórico, carga e CSV)',
      'FonteDemonstracao (roteiro simulado de 8 fases)',
      'TelaMultiSinal, gráficos e MainActivity (perfil do detector)',
    ],
    fonte: 'docs/arquitetura.md',
  },
  {
    titulo: 'Módulo core (Kotlin puro)',
    subtitulo: 'Regras puras testadas na JVM',
    itens: [
      'Portas pequenas: TemperatureSource, TelemetriaSource, AnomalyDetector, ThrottlingClassifier',
      'BaselineDetector e JanelaMovel (estatística determinística)',
      'ClassificadorThrottling (7 regras ordenadas) e ConfiguracaoThrottling',
      'Modelos: Temperatura, AmostraTelemetria, Avaliacao, ResultadoThrottling',
    ],
    fonte: 'docs/arquitetura.md e docs/decisoes/ADR-001.md',
  },
];

export const DECISOES_PRINCIPAIS = [
  {
    id: 'ADR-001',
    titulo: 'Hexagonal leve com dois módulos (core e app)',
    motivo:
      'Isola as regras de negócio na JVM para testes rápidos em CI e separa frentes entre Backend, Frontend e QA.',
  },
  {
    id: 'ADR-002',
    titulo: 'Linha de base com z-score e limiar de 45 °C antes de IA',
    motivo:
      'Dispensa dados rotulados no início, explica cada classificação e estabelece referência para comparar futuros modelos.',
  },
  {
    id: 'D-16',
    titulo: 'Uso de CPU do próprio processo (Plano B)',
    motivo:
      '/proc/stat e /proc/loadavg retornaram EACCES sem root; o app mede apenas o próprio processo.',
  },
  {
    id: 'D-20',
    titulo: 'Perfil do detector no app vs padrão do core',
    motivo:
      'MainActivity usa piso de 0,5 °C e variação mínima de 2,0 °C (provisórios) para filtrar saltos do sensor sem quebrar os vetores do core.',
  },
];

export const HIPOTESES_PESQUISA: HipotesePesquisa[] = [
  {
    codigo: 'H1',
    hipotese: 'Temperatura da bateria sozinha não basta',
    veredito: 'Apoiada',
    resumo: 'Inércia térmica da bateria frente ao SoC; status térmico 2 observado a 35,3 °C.',
    fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
  },
  {
    codigo: 'H2',
    hipotese: 'Status térmico do Android confirma throttling',
    veredito: 'Parcialmente apoiada',
    resumo: 'Nível 2 ou maior confirma mitigação, mas nível 0 não garante ausência de redução.',
    fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
  },
  {
    codigo: 'H3',
    hipotese: 'Frequência ou teto baixos com uso alto e calor indicam throttling',
    veredito: 'Parcialmente apoiada',
    resumo: 'Teto pode cair por economia de energia; depende de leitura fixa do mesmo cluster.',
    fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
  },
  {
    codigo: 'H4',
    hipotese: 'Z-score com janela de 10 é linha de base razoável',
    veredito: 'Parcialmente apoiada',
    resumo: 'Leve e explicável, porém sensível à resolução e aos saltos do sensor sem piso ajustado.',
    fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
  },
  {
    codigo: 'H5',
    hipotese: 'Uso de CPU do próprio app representa a carga do aparelho',
    veredito: 'Refutada para o público-alvo',
    resumo: 'Mede apenas o processo do Hornet; fica próximo de 0% quando um jogo gera a carga.',
    fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
  },
  {
    codigo: 'H6',
    hipotese: 'Limiares atuais têm base na literatura',
    veredito: 'Parcialmente apoiada',
    resumo: '45 °C tem respaldo para células Li-ion; 38 °C, 40 °C, 0,90, 0,70 e 70% são provisórios.',
    fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
  },
  {
    codigo: 'H7',
    hipotese: 'Previsão de vida útil da bateria sem root',
    veredito: 'Parcialmente apoiada',
    resumo: 'Viável em trabalho futuro; exige tensão, corrente, histórico e capacidade de referência.',
    fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
  },
];

export const SINAIS_ANDROID: SinalAndroid[] = [
  {
    nome: 'Temperatura da bateria',
    origem: 'ACTION_BATTERY_CHANGED (décimos de °C)',
    comportamento: 'Sinal obrigatório da amostra; faixa válida de 0 a 60 °C.',
    quandoFalta: 'Fora da faixa ou ausente gera INDETERMINADO ("Dados insuficientes").',
    fonte: 'README.md e docs/contrato-core.md',
  },
  {
    nome: 'Frequência e teto da CPU',
    origem: 'cpufreq no sysfs (cluster de maior máximo)',
    comportamento: 'Leitura em kHz sem arredondar; mede atual, máximo e teto no mesmo grupo.',
    quandoFalta: 'Teto negado em aparelhos como POCO X8 Pro (P1) exibe "indisponível" e ignora regras 3 e 4.',
    fonte: 'docs/arquitetura.md e docs/evidencias/telemetria-aparelho.md',
  },
  {
    nome: 'Uso da CPU deste app',
    origem: 'Process.getElapsedCpuTime() (Plano B)',
    comportamento: 'Mede apenas o processo do Hornet, pois /proc/stat falhou com EACCES.',
    quandoFalta: 'Primeira amostra é "indisponível"; sem uso, a regra 5 não aciona.',
    fonte: 'docs/validacao/uso-cpu.md',
  },
  {
    nome: 'Status térmico do Android',
    origem: 'PowerManager.getCurrentThermalStatus() (API 29+)',
    comportamento: 'Escala de 0 (Nenhum) a 6 (Desligamento); nível 2 (Moderado) confirma throttling.',
    quandoFalta: 'Em Android 9 ou inferior aparece "indisponível" e a regra 2 é ignorada.',
    fonte: 'docs/arquitetura.md e docs/classificador-throttling.md',
  },
];

export const METRICA_SINTETICA = {
  descricao:
    'Série determinística gerada em teste automatizado (semente 42, 200 leituras em torno de 30,0 °C, ruído gaussiano de 0,3 °C arredondado a 0,1 °C, e 5 picos de +6 °C nos índices 40, 80, 120, 150 e 180).',
  recallMedido: '100% (5 de 5 picos)',
  recallMeta: 'Pelo menos 90%',
  fpMedido: '2,70% (5 de 185 leituras)',
  fpMeta: 'No máximo 5%',
  observacao:
    'Comprova o comportamento determinístico do detector de temperatura em dados sintéticos; não mede eficácia em campo.',
  fonte: 'docs/evidencias/metrica-sintetica.md',
};

export const PARAMETROS_DETECTOR = {
  core: {
    janela: 'N = 10 leituras',
    fatorK: 'k = 3 (somente subidas)',
    pisoDesvio: '0,1 °C',
    variacaoMinima: '0,0 °C',
    limiarAbsoluto: '45,0 °C',
    faixaValida: '0 a 60 °C',
  },
  app: {
    pisoDesvio: '0,5 °C (provisório, issue #78)',
    variacaoMinima: '2,0 °C (provisório, R1 e issue #74)',
  },
  fonte: 'docs/decisoes/ADR-002.md e docs/escopo.md',
};

export const ESTADOS_APP: EstadoApp[] = [
  {
    id: 'NORMAL',
    nomeTela: 'Normal',
    regraResumo: 'Nenhuma regra de aquecimento ou throttling foi acionada.',
  },
  {
    id: 'AQUECENDO',
    nomeTela: 'Aquecendo',
    regraResumo: 'Temperatura teve PICO, atingiu 45 °C (LIMIAR_EXCEDIDO) ou chegou a 38 °C.',
  },
  {
    id: 'THROTTLING_PROVAVEL',
    nomeTela: 'Throttling provável',
    regraResumo: 'Teto abaixo de 90% a 38 °C, ou frequência abaixo de 70% com uso >= 70% a 38 °C.',
  },
  {
    id: 'THROTTLING_CONFIRMADO',
    nomeTela: 'Throttling confirmado',
    regraResumo: 'Status térmico >= 2 (Moderado), ou teto abaixo de 90% com bateria a 40 °C.',
  },
  {
    id: 'INDETERMINADO',
    nomeTela: 'Dados insuficientes',
    regraResumo: 'Temperatura da bateria ausente ou fora da faixa válida (0 a 60 °C).',
  },
];

export const REGRAS_CLASSIFICADOR: RegraClassificador[] = [
  {
    ordem: 1,
    condicao: 'Avaliação da temperatura é INVALIDA',
    estado: 'INDETERMINADO',
    rotuloTela: 'Dados insuficientes',
    descricao: 'Exige temperatura válida mesmo que exista status térmico elevado.',
  },
  {
    ordem: 2,
    condicao: 'Status térmico do Android >= 2 (MODERATE)',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    descricao: 'Confirmação direta do sistema operacional.',
  },
  {
    ordem: 3,
    condicao: 'Teto < 90% do máximo e temperatura >= 40,0 °C',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    descricao: 'Teto reduzido combinado com bateria quente.',
  },
  {
    ordem: 4,
    condicao: 'Teto < 90% do máximo e temperatura >= 38,0 °C',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    descricao: 'Teto reduzido coincidindo com faixa inicial de aquecimento.',
  },
  {
    ordem: 5,
    condicao: 'Uso da CPU >= 70%, razão de frequência < 70% e temperatura >= 38,0 °C',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    descricao: 'Aciona sob carga do próprio app Hornet com frequência baixa e calor.',
  },
  {
    ordem: 6,
    condicao: 'Avaliação PICO ou LIMIAR_EXCEDIDO, ou temperatura >= 38,0 °C',
    estado: 'AQUECENDO',
    rotuloTela: 'Aquecendo',
    descricao: 'Subida anormal na janela estatística ou entrada na faixa de aquecimento.',
  },
  {
    ordem: 7,
    condicao: 'Demais casos com temperatura válida',
    estado: 'NORMAL',
    rotuloTela: 'Normal',
    descricao: 'Evidências disponíveis não indicam aquecimento ou redução térmica.',
  },
];

export const CAPTURAS_APP: CapturaApp[] = [
  {
    arquivo: '/images/apk-final-repouso-carregando.png',
    titulo: 'Repouso carregando (APK final)',
    legenda: 'Estado Normal com os quatro sinais e aviso informativo do card Bateria.',
    fonte: 'docs/evidencias/app/apk-final-repouso-carregando.png',
  },
  {
    arquivo: '/images/apk-final-demo-aquecendo.png',
    titulo: 'Aquecendo (modo demonstração)',
    legenda: 'Faixa Simulação no topo destacando estado Aquecendo com motivo em texto.',
    fonte: 'docs/evidencias/app/apk-final-demo-aquecendo.png',
  },
  {
    arquivo: '/images/apk-final-demo-provavel.png',
    titulo: 'Throttling provável (modo demonstração)',
    legenda: 'Roteiro simulado demonstrando regra de teto reduzido com aquecimento.',
    fonte: 'docs/evidencias/app/apk-final-demo-provavel.png',
  },
  {
    arquivo: '/images/apk-final-demo-confirmado.png',
    titulo: 'Throttling confirmado (modo demonstração)',
    legenda: 'Estado crítico em destaque vermelho com nível térmico 2.',
    fonte: 'docs/evidencias/app/apk-final-demo-confirmado.png',
  },
  {
    arquivo: '/images/apk-final-demo-graficos.png',
    titulo: 'Gráficos e ações da tela',
    legenda: 'Histórico de temperatura, razão de frequência e controles de carga e CSV.',
    fonte: 'docs/evidencias/app/apk-final-demo-graficos.png',
  },
  {
    arquivo: '/images/multisinal-carga-confirmado-real.png',
    titulo: 'Carga real com status térmico 2',
    legenda: 'Aparelho real reportando status térmico 2 com bateria a 35,3 °C.',
    fonte: 'docs/evidencias/app/multisinal-carga-confirmado-real.png',
  },
];

export const POSICIONAMENTO_SOLUCOES: ComparativoSolucao[] = [
  {
    categoria: 'APIs do sistema (ADPF, PowerManager)',
    exemplos: 'Thermal API, Thermal HAL',
    acesso: 'Sem root (API de código)',
    tempoReal: 'Sim',
    publico: 'Desenvolvedores e fabricantes',
  },
  {
    categoria: 'Ferramentas de perfil',
    exemplos: 'Perfetto, Battery Historian, PerfDog',
    acesso: 'USB, adb ou ambiente dev',
    tempoReal: 'Em geral análise posterior',
    publico: 'Desenvolvedores e testadores',
  },
  {
    categoria: 'Benchmarks e estresse',
    exemplos: '3DMark Wild Life, CPU Throttling Test',
    acesso: 'Execução de teste próprio',
    tempoReal: 'Apenas durante o teste',
    publico: 'Usuários e imprensa',
  },
  {
    categoria: 'Hornet v2',
    exemplos: 'Monitor multi-sinal em Compose',
    acesso: 'Sem root e sem cabo USB',
    tempoReal: 'Sim, a cada 5 s com motivo',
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
    comando: './gradlew assembleDebug testDebugUnitTest :core:test',
    fonte: 'docs/evidencias/ci-e-testes.md',
  },
  testesManuais: {
    aparelhos: 'Moto G60 (Android 12), POCO X8 Pro (Android 16), Samsung SM-S938B e emulador API 37',
    resumo:
      'CT-42 a CT-46 executados com capturas no POCO X8 Pro. CT-47 e CT-48 registrados como verificados manualmente em 03/12/2026 em docs/testes.md, sem captura ou log arquivado.',
    fonte: 'README.md e docs/evidencias/ci-e-testes.md',
  },
  validacaoV1: {
    status: 'Método definido; coleta controlada e artigo (#81) em andamento',
    sessaoReal:
      'Uma sessão real de 27 minutos (324 amostras a cada 5 s, aparelho a confirmar, carregando) exportada pelo app: status térmico 2 ou 3 em 99,4% das amostras (322 de 324), todas confirmadas pelo Hornet; o detector de temperatura isolado não acusou picos porque a bateria ficou entre 41,0 e 44,9 °C.',
    ressalvas:
      'A comparação contra o status térmico é circular pela própria regra 2, a sessão não tem rótulo de cenário nem repouso para taxa independente de falsos positivos, e o tempo até o primeiro alerta não foi medido.',
    fonte: 'docs/validacao/avaliacao-poc.md',
  },
  proximosPassos: [
    {
      titulo: 'Coleta controlada e calibração de limiares',
      descricao:
        'Executar o protocolo da V1 em cenários rotulados (repouso, carga, jogo, recuperação) e em mais aparelhos sem carregador para calibrar os parâmetros provisórios.',
      fonte: 'docs/validacao/avaliacao-poc.md',
    },
    {
      titulo: 'Entrada da Inteligência Artificial',
      descricao:
        'Com dados rotulados em vários aparelhos, treinar modelo leve embarcado e comparar a taxa de falsos positivos diretamente contra a linha de base estatística.',
      fonte: 'README.md, docs/decisoes/ADR-002.md e docs/escopo.md (D-24)',
    },
    {
      titulo: 'Previsão de vida útil da bateria (SoH e RUL)',
      descricao:
        'Hipótese H7 parcialmente apoiada como trabalho futuro (R5): requer leitura de tensão, corrente, contador de carga, histórico persistente e referência de capacidade.',
      fonte: 'docs/pesquisa/sintese-estado-da-arte.md e docs/pesquisa/R5-vida-util-bateria.md',
    },
    {
      titulo: 'Evolução dos sinais e da janela móvel',
      descricao:
        'Estudar folga térmica (getThermalHeadroom), taxa de aquecimento em °C/min e mecanismo contra travamento da janela em degraus permanentes.',
      fonte: 'docs/pesquisa/sintese-estado-da-arte.md',
    },
  ],
};

export const EQUIPE: IntegranteEquipe[] = [
  {
    nome: 'Célio Benjamim',
    github: 'celiobenj',
    funcao: 'Líder e Backend',
    resumo:
      'Escopo, arquitetura e contrato do core v1 e v2, CI, revisões, sessão M3 e síntese R6.',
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
    funcao: 'Backend',
    resumo:
      'Detector de linha de base (ADR-002), classificador de throttling, revisão de limiares e pesquisa R1.',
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
    funcao: 'QA e Full Stack',
    resumo:
      'Série sintética, adaptadores de telemetria Android, validação D1, pesquisa R2 e artigo da POC (#81, em andamento).',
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
    funcao: 'Frontend',
    resumo:
      'Telas em Jetpack Compose, gráficos, modo demonstração, visual claro e escuro da POC e pesquisa R3.',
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
    funcao: 'QA',
    resumo:
      'Plano de testes, evidências de CI, validação de uso da CPU (M1), cenários do classificador, V1 (#79) e pesquisas R4 e R5.',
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
