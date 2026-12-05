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
    title: 'Hornet',
  },
  {
    id: 'arquitetura',
    navLabel: 'Arquitetura',
    title: 'Por que a temperatura sozinha engana e como o sistema foi organizado',
  },
  {
    id: 'como-funciona',
    navLabel: 'Como funciona',
    title: 'Sinais lidos no aparelho e regras de decisão',
  },
  {
    id: 'aplicativo',
    navLabel: 'Aplicativo',
    title: 'O aplicativo em funcionamento',
  },
  {
    id: 'validacao',
    navLabel: 'Validação',
    title: 'Testes e validação no aparelho',
  },
  {
    id: 'conclusao',
    navLabel: 'Conclusão',
    title: 'Conclusão e próximos passos',
  },
  {
    id: 'equipe',
    navLabel: 'Equipe',
    title: 'Quem construiu',
  },
];
