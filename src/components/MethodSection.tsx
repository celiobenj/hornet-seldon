import {
  METODO_DETALHES,
  REFERENCIAS_OPERACIONAIS,
  TABELA_3_ETAPAS,
} from '@/content/artigo';
import { CiteLink } from '@/components/CiteLink';

export function MethodSection() {
  return (
    <div className="stack-lg">
      <article className="card-flat">
        <div className="panel-head">
          <div>
            <h3 className="card-title">Tabela 3: Etapas da avaliação, hipóteses e critérios</h3>
            <p className="card-text">Protocolo experimental em quatro etapas complementares.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Etapa</th>
                <th>Hipóteses</th>
                <th>Métrica e critério</th>
              </tr>
            </thead>
            <tbody>
              {TABELA_3_ETAPAS.map((row) => (
                <tr key={row.etapa}>
                  <td>
                    <strong>{row.etapa}</strong>
                  </td>
                  <td className="mono">{row.hipoteses}</td>
                  <td>{row.metricaECriterio}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <div className="grid-3">
        {REFERENCIAS_OPERACIONAIS.map((refOp) => (
          <article key={refOp.codigo} className="card-flat intro-card">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span className="mono conclusion-index" style={{ marginBottom: 0 }}>
                  Referência {refOp.codigo}
                </span>
                {refOp.codigo === 'A' && (
                  <span className="pill-state pill-warm mono" style={{ fontSize: '0.72rem' }}>
                    Circular por construção
                  </span>
                )}
              </div>
              <h4 className="card-title">{refOp.titulo}</h4>
              <p className="card-text">{refOp.definicao}</p>
            </div>
            {refOp.observacao && (
              <p className="intro-card-source" style={{ color: 'var(--text-primary)' }}>
                {refOp.observacao}
              </p>
            )}
          </article>
        ))}
      </div>

      <div className="grid-2">
        <article className="card-flat">
          <h3 className="card-title">Alerta positivo e métricas</h3>
          <p className="card-text" style={{ marginBottom: '8px' }}>
            {METODO_DETALHES.alertaPositivo}
          </p>
          <p className="card-text">
            {METODO_DETALHES.metricasDesempenho} <CiteLink id="saito2015" />.
          </p>
        </article>

        <article className="card-flat">
          <h3 className="card-title">Baselines baseados só na temperatura</h3>
          <ul className="list-clean">
            {METODO_DETALHES.detectoresComparativos.map((det) => (
              <li key={det}>{det}</li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}
