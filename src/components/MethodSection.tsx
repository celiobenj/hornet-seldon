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
            <p className="card-text">
              Protocolo experimental organizado em quatro etapas complementares.
            </p>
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

      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Três referências operacionais na sessão de campo
        </h3>
        <div className="grid-3">
          {REFERENCIAS_OPERACIONAIS.map((refOp) => (
            <article key={refOp.codigo} className="card-flat">
              <div className="mono conclusion-index">Referência {refOp.codigo}</div>
              <h4 className="card-title">{refOp.titulo}</h4>
              <p className="card-text">{refOp.definicao}</p>
            </article>
          ))}
        </div>
      </div>

      <article className="card-flat notice-box-warn">
        <div className="panel-head" style={{ marginBottom: '8px' }}>
          <h3 className="card-title">Nota explícita sobre circularidade (App vs. Referência A)</h3>
          <span className="pill-state pill-warm mono">Verificação interna</span>
        </div>
        <p className="card-text" style={{ color: 'var(--text-primary)' }}>
          {REFERENCIAS_OPERACIONAIS[0].observacao}
        </p>
      </article>

      <div className="grid-2">
        <article className="card-flat">
          <h3 className="card-title">Definição de alerta positivo e métricas</h3>
          <p className="card-text" style={{ marginBottom: '10px' }}>
            {METODO_DETALHES.alertaPositivo}
          </p>
          <p className="card-text">
            {METODO_DETALHES.metricasDesempenho} <CiteLink id="saito2015" />.
          </p>
        </article>

        <article className="card-flat">
          <h3 className="card-title">Comparação contra dois detectores só de temperatura</h3>
          <p className="card-text" style={{ marginBottom: '8px' }}>
            O classificador multi-sinal é confrontado na sessão de campo com dois baselines baseados exclusivamente na
            temperatura da bateria:
          </p>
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
