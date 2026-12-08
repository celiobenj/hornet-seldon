import { CONCLUSAO_ARTIGO, type VereditoTabela7 } from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';

function verdictPillClass(veredito: VereditoTabela7): string {
  switch (veredito) {
    case 'Apoiada (registros pontuais)':
      return 'pill-state pill-supported';
    case 'Parcialmente apoiada':
      return 'pill-state pill-partial';
    case 'Refutada':
      return 'pill-state pill-refuted';
  }
}

export function ConclusionSection() {
  return (
    <div className="stack-lg">
      <article className="card-flat">
        <h3 className="card-title">Síntese da investigação</h3>
        <p className="card-text">{CONCLUSAO_ARTIGO.sintese}</p>
      </article>

      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Resposta por hipótese (H1 a H5)
        </h3>
        <div className="grid-2">
          {CONCLUSAO_ARTIGO.respostasHipoteses.map((item) => (
            <article key={item.hipotese} className="card-flat">
              <div className="hyp-detail-head" style={{ justifyContent: 'space-between' }}>
                <h4 className="card-title" style={{ marginBottom: 0 }}>
                  {item.hipotese}
                </h4>
                <span className={verdictPillClass(item.veredito)}>{item.veredito}</span>
              </div>
              <p className="card-text" style={{ marginTop: '8px' }}>
                {item.texto}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Quatro frentes de trabalhos futuros
        </h3>
        <div className="grid-2">
          {CONCLUSAO_ARTIGO.trabalhosFuturos.map((trabalho) => (
            <article key={trabalho.indice} className="card-flat intro-card">
              <div>
                <div className="mono conclusion-index">({trabalho.indice})</div>
                <h4 className="card-title">{trabalho.titulo}</h4>
                <p className="card-text">{trabalho.descricao}</p>
              </div>
              {trabalho.refs.length > 0 && (
                <div className="intro-card-source" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  <CiteList ids={trabalho.refs} />
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
