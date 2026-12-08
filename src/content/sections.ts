export interface SectionMeta {
  id: string;
  navLabel: string;
  title: string;
  lead?: string;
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
    lead: 'Problema de pesquisa, lacuna nas ferramentas e cinco hipóteses avaliadas.',
  },
  {
    id: 'relacionados',
    navLabel: 'Trabalhos relacionados',
    title: 'Trabalhos Relacionados',
    lead: 'Revisão em quatro eixos e posicionamento frente à literatura e às ferramentas.',
  },
  {
    id: 'solucao',
    navLabel: 'Solução',
    title: 'Solução Proposta',
    lead: 'Arquitetura hexagonal leve, detector estatístico e classificador determinístico de sete regras.',
  },
  {
    id: 'metodo',
    navLabel: 'Método de avaliação',
    title: 'Método de Avaliação',
    lead: 'Protocolo em quatro etapas, referências operacionais e transparência metodológica.',
  },
  {
    id: 'implementacao',
    navLabel: 'Implementação',
    title: 'Implementação',
    lead: 'Stack Android, fontes de telemetria, interface final, correções de ensaio e 227 testes.',
  },
  {
    id: 'resultados',
    navLabel: 'Resultados',
    title: 'Resultados e Discussão',
    lead: 'Análise empírica por hipótese (H1 a H5) e síntese comparativa.',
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
    lead: 'Síntese dos achados e quatro frentes prioritárias de trabalhos futuros.',
  },
  {
    id: 'uso-de-ia',
    navLabel: 'Uso de IA',
    title: 'Declaração de Uso de Inteligência Artificial',
    lead: 'Escopo do apoio de modelos de linguagem e ausência de modelo embarcado no aplicativo.',
  },
  {
    id: 'equipe',
    navLabel: 'Equipe',
    title: 'Autores e Contribuições',
    lead: 'Universidade do Estado do Amazonas (UEA), Residência Tecnológica SELDON, Trilha A (Inteligência Artificial).',
  },
  {
    id: 'referencias',
    navLabel: 'Referências',
    title: 'Referências Bibliográficas',
    lead: 'Base bibliográfica completa verificada por DOI ou URL oficial.',
  },
];
