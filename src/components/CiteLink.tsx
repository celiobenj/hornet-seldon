import { REFERENCIAS_MAP, type RefId } from '@/content/referencias';

interface CiteLinkProps {
  id: RefId;
  label?: string;
}

export function CiteLink({ id, label }: CiteLinkProps) {
  const refItem = REFERENCIAS_MAP[id];
  const displayLabel = label ?? refItem?.citacaoCurta ?? id;

  return (
    <a
      href={`#ref-${id}`}
      className="cite-link"
      title={refItem ? `${refItem.autores} (${refItem.ano}): ${refItem.titulo}` : undefined}
    >
      [{displayLabel}]
    </a>
  );
}

export function CiteList({ ids }: { ids: RefId[] }) {
  return (
    <>
      {ids.map((id, index) => (
        <span key={id}>
          {index > 0 ? ' ' : ''}
          <CiteLink id={id} />
        </span>
      ))}
    </>
  );
}
