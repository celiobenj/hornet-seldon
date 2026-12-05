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
    id: 'introducao',
    navLabel: 'Introdução',
    title: 'Por que monitorar o aquecimento no celular',
  },
  {
    id: 'arquitetura',
    navLabel: 'Arquitetura',
    title: 'Como a solução foi construída',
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
  {
    id: 'uso-de-ia',
    navLabel: 'Uso de IA',
    title: 'Uso de inteligência artificial no projeto',
  },
];
