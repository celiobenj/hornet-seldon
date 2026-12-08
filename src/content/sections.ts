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
    title: 'Observabilidade Térmica e Classificação Determinística de Thermal Throttling em Android sem Root',
  },
  {
    id: 'introducao',
    navLabel: 'Introdução',
    title: 'Introdução',
    lead: 'Problema prático, lacuna sem root, questão de pesquisa e cinco hipóteses.',
  },
  {
    id: 'solucao',
    navLabel: 'Solução',
    title: 'Solução Proposta',
    lead: 'Arquitetura hexagonal leve, detector estatístico e classificador de sete regras.',
  },
  {
    id: 'metodo',
    navLabel: 'Método',
    title: 'Método de Avaliação',
    lead: 'Protocolo em quatro etapas, referências operacionais A, B e C e detectores comparativos.',
  },
  {
    id: 'implementacao',
    navLabel: 'Implementação',
    title: 'Implementação',
    lead: 'Telas reais no Galaxy S25 Ultra, telemetria pública, correções em ensaios e 227 testes.',
  },
  {
    id: 'resultados',
    navLabel: 'Resultados',
    title: 'Resultados e Discussão',
    lead: 'Evidências por hipótese (H1 a H5) e síntese dos vereditos.',
  },
  {
    id: 'validade',
    navLabel: 'Limitações',
    title: 'Ameaças à Validade',
    lead: 'Quatro dimensões de limitações amostrais, métricas, experimentais e bibliográficas.',
  },
  {
    id: 'conclusao',
    navLabel: 'Conclusão',
    title: 'Conclusão',
    lead: 'Síntese do estudo e quatro frentes prioritárias de trabalhos futuros.',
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
