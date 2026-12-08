import { VALIDADE_DIMENSOES } from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';

export function ValiditySection() {
  return (
    <div className="grid-2">
      {VALIDADE_DIMENSOES.map((dim, idx) => (
        <article key={dim.id} className="card-flat intro-card">
          <div>
            <div className="mono conclusion-index">0{idx + 1}</div>
            <h3 className="card-title">{dim.titulo}</h3>
            <p className="card-text">{dim.descricao}</p>
          </div>
          {dim.refs.length > 0 && (
            <div className="intro-card-source" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              <CiteList ids={dim.refs} />
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
