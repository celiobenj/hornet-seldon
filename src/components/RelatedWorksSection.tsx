import { TABELA_1_CRUZADA, TRABALHOS_RELACIONADOS } from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';

function CheckCell({ ok, label }: { ok: boolean; label: string }) {
  return (
    <td style={{ textAlign: 'center' }}>
      <span
        className={ok ? 'mono' : 'cell-muted mono'}
        style={{ fontWeight: ok ? 700 : 400 }}
        aria-label={ok ? `${label}: atende` : `${label}: não atende`}
      >
        {ok ? 'X' : '-'}
      </span>
    </td>
  );
}

export function RelatedWorksSection() {
  return (
    <div className="stack-lg">
      <div className="card-flat">
        <div className="panel-head">
          <h3 className="card-title">Escopo da revisão bibliográfica</h3>
          <span className="panel-hint">Quatro eixos temáticos e fontes verificadas por DOI ou URL</span>
        </div>
        <div className="grid-2">
          <div>
            <div className="metric-label">Eixos analisados</div>
            <ul className="list-clean">
              {TRABALHOS_RELACIONADOS.eixosRevisao.map((eixo) => (
                <li key={eixo}>{eixo}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="metric-label">Bases e documentações consultadas</div>
            <p className="card-text">{TRABALHOS_RELACIONADOS.basesConsultadas}</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Quatro abordagens acadêmicas principais
        </h3>
        <div className="grid-2">
          {TRABALHOS_RELACIONADOS.abordagensAcademicas.map((item) => (
            <article key={item.id} className="card-flat intro-card">
              <div>
                <div className="hyp-detail-head" style={{ justifyContent: 'space-between' }}>
                  <h4 className="card-title" style={{ marginBottom: 0 }}>
                    {item.titulo}
                  </h4>
                  <CiteList ids={item.refs} />
                </div>
                <p className="card-text" style={{ marginTop: '8px' }}>
                  {item.resumo}
                </p>
              </div>
              <p className="intro-card-source">
                <strong>Limitação diante do escopo:</strong> {item.limitacao}
              </p>
            </article>
          ))}
        </div>
      </div>

      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Panorama técnico e metodológico complementar
        </h3>
        <div className="grid-3">
          {TRABALHOS_RELACIONADOS.panoramaComplementar.map((bloco) => (
            <article key={bloco.eixo} className="card-flat">
              <h4 className="card-title">{bloco.eixo}</h4>
              <p className="card-text" style={{ marginBottom: '10px' }}>
                {bloco.texto}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                <CiteList ids={bloco.refs} />
              </div>
            </article>
          ))}
        </div>
      </div>

      <article className="card-flat">
        <div className="panel-head">
          <div>
            <h3 className="card-title">Tabela 1: Referência cruzada dos trabalhos e ferramentas</h3>
            <p className="card-text">
              Comparação segundo os cinco requisitos do projeto. Nenhuma abordagem anterior reúne os cinco critérios simultaneamente{' '}
              <CiteList ids={['zinkevich2021', 'kim2021']} />.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Estudo / Solução</th>
                <th style={{ textAlign: 'center' }}>Sem root</th>
                <th style={{ textAlign: 'center' }}>Multi-sinal</th>
                <th style={{ textAlign: 'center' }}>Linha de base leve</th>
                <th style={{ textAlign: 'center' }}>Tempo real</th>
                <th style={{ textAlign: 'center' }}>Aparelho real</th>
              </tr>
            </thead>
            <tbody>
              {TABELA_1_CRUZADA.map((row) => (
                <tr key={row.solucao} className={row.destaque ? 'row-highlight' : ''}>
                  <td>
                    <strong>{row.solucao}</strong>
                    {row.refs.length > 0 && (
                      <>
                        {' '}
                        <CiteList ids={row.refs} />
                      </>
                    )}
                  </td>
                  <CheckCell ok={row.semRoot} label="Sem root" />
                  <CheckCell ok={row.multiplosSinais} label="Multi-sinal" />
                  <CheckCell ok={row.linhaBaseLeve} label="Linha de base leve" />
                  <CheckCell ok={row.tempoReal} label="Tempo real" />
                  <CheckCell ok={row.aparelhoReal} label="Aparelho real" />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
