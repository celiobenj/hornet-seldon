export interface SectionMeta {
  id: string;
  navLabel: string;
  title: string;
  lead?: string;
  showInNav?: boolean;
}

export const SECTIONS: SectionMeta[] = [
  {
    id: 'abertura',
    navLabel: 'Início',
    title: 'Detecção de thermal throttling no Android',
  },
  {
    id: 'introducao',
    navLabel: 'Introdução',
    title: 'Introdução',
    lead: 'Por que o celular perde desempenho ao esquentar e o que a pesquisa investiga.',
  },
  {
    id: 'solucao',
    navLabel: 'Solução',
    title: 'Solução Proposta',
    lead: 'Estrutura em três blocos, detector de temperatura e regras de decisão.',
  },
  {
    id: 'metodo',
    navLabel: 'Método',
    title: 'Método de Avaliação',
    lead: 'Como os testes foram organizados em laboratório e em uso real.',
  },
  {
    id: 'implementacao',
    navLabel: 'Implementação',
    title: 'Implementação',
    lead: 'Telas finais do aplicativo, testes automatizados em CI e ajustes de hardware.',
  },
  {
    id: 'resultados',
    navLabel: 'Resultados',
    title: 'Resultados e Discussão',
    lead: 'O que os ensaios comprovaram para cada uma das cinco hipóteses.',
  },
  {
    id: 'validade',
    navLabel: 'Limitações',
    title: 'Limitações',
    lead: 'Principais limites observados nos testes e nos dados coletados.',
  },
  {
    id: 'conclusao',
    navLabel: 'Conclusão',
    title: 'Conclusão',
    lead: 'Síntese dos achados e próximos passos para evoluir o aplicativo.',
  },
  {
    id: 'uso-de-ia',
    navLabel: 'Uso de IA',
    title: 'Declaração de Uso de Inteligência Artificial',
    lead: 'Escopo do apoio de modelos de linguagem e ausência de modelo embarcado no aplicativo.',
    showInNav: false,
  },
  {
    id: 'equipe',
    navLabel: 'Equipe',
    title: 'Autores e Contribuições',
    lead: 'Universidade do Estado do Amazonas (UEA), Residência Tecnológica SELDON, Trilha A (Inteligência Artificial).',
    showInNav: false,
  },
  {
    id: 'referencias',
    navLabel: 'Referências',
    title: 'Referências Bibliográficas',
    lead: 'Base bibliográfica verificada por DOI ou URL oficial.',
    showInNav: false,
  },
];
