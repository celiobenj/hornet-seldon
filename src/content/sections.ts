export interface SectionMeta {
  id: string;
  navLabel: string;
  title: string;
  presenter: string;
  isReferenceOnly?: boolean;
}

export const SECTIONS: SectionMeta[] = [
  {
    id: 'abertura',
    navLabel: 'Início',
    title: 'Hornet',
    presenter: 'Célio Benjamim',
  },
  {
    id: 'arquitetura',
    navLabel: 'Arquitetura',
    title: 'Problema, arquitetura e metodologia',
    presenter: 'Célio Benjamim',
  },
  {
    id: 'como-funciona',
    navLabel: 'Como funciona',
    title: 'Sinais do Android e motor de decisão',
    presenter: 'David Israel e Bruno Bras',
  },
  {
    id: 'aplicativo',
    navLabel: 'Aplicativo',
    title: 'O aplicativo na prática',
    presenter: 'Eduardo Negreiros',
  },
  {
    id: 'validacao',
    navLabel: 'Validação',
    title: 'Validação e próximos passos',
    presenter: 'Marcelo Almeida',
  },
  {
    id: 'equipe',
    navLabel: 'Equipe',
    title: 'Equipe e contribuições',
    presenter: 'Referência de divisão do trabalho',
    isReferenceOnly: true,
  },
];
