import {
  CAMADAS_ARQUITETURA,
  CASO_REAL_TEMPERATURA,
  HIPOTESES_PESQUISA,
} from '@/content/fatos';

function badgeClassForVerdict(veredito: string): string {
  switch (veredito) {
    case 'Apoiada':
      return 'pill-state pill-normal';
    case 'Parcial':
      return 'pill-state pill-warm';
    default:
      return 'pill-state pill-confirmed';
  }
}

export function ArchitectureDiagram() {
  return (
    <div className="stack-lg">
      <div className="card-flat split-visual">
        <div>
          <h3 className="card-title">Por que só temperatura não basta</h3>
          <p className="card-text">{CASO_REAL_TEMPERATURA.resumo}</p>
        </div>
        <div className="bar-compare-list">
          <div className="bar-compare-row">
            <div className="bar-compare-head">
              <span>Bateria medida no caso real</span>
              <span className="mono">{CASO_REAL_TEMPERATURA.temperaturaBateria}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill-blue" style={{ width: '58%' }} />
            </div>
            <div className="bar-scale mono">
              <span>0 °C</span>
              <span>Aquecendo: {CASO_REAL_TEMPERATURA.limiarAquecimento}</span>
              <span>Limite: {CASO_REAL_TEMPERATURA.limiarCritico}</span>
            </div>
          </div>

          <div className="bar-compare-row">
            <div className="bar-compare-head">
              <span>Status térmico do Android</span>
              <span className="pill-state pill-confirmed">{CASO_REAL_TEMPERATURA.estadoGerado}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill-red" style={{ width: '100%' }} />
            </div>
            <div className="bar-scale mono">
              <span>{CASO_REAL_TEMPERATURA.statusTermico}</span>
              <span>Redução ativa mesmo com bateria abaixo de 38 °C</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card-flat">
        <div className="panel-head">
          <h3 className="card-title">Arquitetura hexagonal em 3 camadas</h3>
          <span className="panel-hint">O app depende do core, nunca o contrário</span>
        </div>

        <div className="arch-columns">
          {CAMADAS_ARQUITETURA.map((layer, index) => (
            <div key={layer.id} className="arch-column-wrap">
              <article className={`arch-column-card ${layer.id === 'core' ? 'is-core' : ''}`}>
                <div className="arch-column-head">
                  <h4 className="arch-node-title">{layer.titulo}</h4>
                  <span className="arch-node-sub">{layer.subtitulo}</span>
                </div>
                <ul className="list-clean">
                  {layer.itens.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="arch-decision-inline">{layer.decisaoRelacionada}</p>
              </article>

              {index < CAMADAS_ARQUITETURA.length - 1 && (
                <svg
                  className="arch-connector"
                  viewBox="0 0 28 16"
                  width="28"
                  height="16"
                  aria-hidden="true"
                >
                  <line x1="2" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="2" />
                  <polyline
                    points="17,3 23,8 17,13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card-flat">
        <div className="panel-head">
          <h3 className="card-title">O que a pesquisa confirmou (H1 a H7)</h3>
          <span className="panel-hint">Síntese do estado da arte</span>
        </div>

        <div className="hypotheses-cards-grid">
          {HIPOTESES_PESQUISA.map((item) => (
            <article key={item.codigo} className="hyp-card">
              <div className="hyp-card-head">
                <strong className="mono">{item.codigo}</strong>
                <span className={badgeClassForVerdict(item.veredito)}>{item.veredito}</span>
              </div>
              <h4 className="hyp-card-title">{item.hipotese}</h4>
              <p className="card-text">{item.resumo}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
