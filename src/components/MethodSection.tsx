import { METODO_DETALHES, TABELA_3_ETAPAS } from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';

const REFERENCIAS_SIMPLES = [
  {
    codigo: 'A',
    titulo: 'Status térmico oficial do sistema',
    definicao: 'Sistema operacional indica nível térmico Moderado (2) ou superior.',
    circular: true,
    observacao:
      'Equivale exatamente à Regra 2 do aplicativo. Por isso, comparar o app contra A é circular e verifica apenas consistência interna.',
  },
  {
    codigo: 'B',
    titulo: 'Redução do teto de frequência',
    definicao: 'Teto de velocidade do processador reduzido para menos de 90% do máximo.',
    circular: false,
    observacao: '',
  },
  {
    codigo: 'C',
    titulo: 'Frequência baixa com carga alta',
    definicao: 'Velocidade atual abaixo de 70% do máximo enquanto o uso de CPU é de 70% ou mais.',
    circular: false,
    observacao: '',
  },
];

export function MethodSection() {
  return (
    <div className="stack-lg">
      <article className="card-flat">
        <div className="panel-head">
          <div>
            <h3 className="card-title">Etapas da avaliação</h3>
            <p className="card-text">Quatro etapas complementares para testar o algoritmo e os sinais em uso real.</p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Etapa</th>
                <th>Hipóteses</th>
                <th>O que foi medido</th>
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
        {REFERENCIAS_SIMPLES.map((refOp) => (
          <article key={refOp.codigo} className="card-flat intro-card">
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span className="mono conclusion-index" style={{ marginBottom: 0 }}>
                  Referência {refOp.codigo}
                </span>
                {refOp.circular && (
                  <span className="pill-state pill-warm mono" style={{ fontSize: '0.72rem' }}>
                    Circular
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
        <article className="card-flat intro-card">
          <div>
            <h3 className="card-title">Critérios de comparação</h3>
            <p className="card-text" style={{ marginBottom: '8px' }}>
              {METODO_DETALHES.alertaPositivo}
            </p>
            <p className="card-text">
              O desempenho é medido por precisão, revocação, pontuação F1 e taxa de falsos positivos, que
              representam melhor cenários desbalanceados do que a acurácia simples.
            </p>
          </div>
          <div className="intro-card-source ref-footer">
            <span className="ref-footer-label mono">FONTE:</span>
            <CiteList ids={['saito2015']} />
          </div>
        </article>

        <article className="card-flat">
          <h3 className="card-title">Comparação contra detectores só de temperatura</h3>
          <p className="card-text" style={{ marginBottom: '8px' }}>
            Na sessão de campo, o classificador de múltiplos sinais foi confrontado com duas abordagens
            simples que olham apenas para a bateria:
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
