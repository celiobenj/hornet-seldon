'use client';

import { useState } from 'react';
import { HIPOTESES_ARTIGO, INTRODUCAO_CONTEUDO } from '@/content/artigo';
import { CiteLink } from '@/components/CiteLink';

export function IntroductionSection() {
  const [selectedHyp, setSelectedHyp] = useState<number>(0);
  const activeHyp = HIPOTESES_ARTIGO[selectedHyp] ?? HIPOTESES_ARTIGO[0];

  return (
    <div className="stack-lg">
      <div className="grid-2">
        <article className="card-flat intro-card">
          <div>
            <div className="mono intro-kpi">Queda de até 34% na taxa de quadros</div>
            <h3 className="card-title">O problema do thermal throttling</h3>
            <p className="card-text" style={{ marginBottom: '10px' }}>
              {INTRODUCAO_CONTEUDO.contexto[0]}{' '}
              <CiteLink id="bhat2019" /> <CiteLink id="sahin2016" />
            </p>
            <p className="card-text">
              {INTRODUCAO_CONTEUDO.contexto[1]}{' '}
              <CiteLink id="bhat2019" /> <CiteLink id="bantock2021" />
            </p>
          </div>
          <p className="intro-card-source mono">
            Exemplo citado na literatura: Paper.io cai de 35 para 23 FPS sob controle térmico.
          </p>
        </article>

        <article className="card-flat intro-card">
          <div>
            <div className="mono intro-kpi">Sem root e sem cabo USB</div>
            <h3 className="card-title">Lacuna de observabilidade</h3>
            <p className="card-text" style={{ marginBottom: '10px' }}>
              Sensores térmicos do SoC ficam restritos a serviços privilegiados <CiteLink id="aosp_thermal" />, e a
              temperatura da bateria apresenta elevada inércia térmica frente ao processador <CiteLink id="he2020" />.
            </p>
            <p className="card-text">
              APIs nativas atendem apenas desenvolvedores <CiteLink id="android_thermal_api" />, perfiladores exigem
              depuração ou computador auxiliar <CiteLink id="perfetto_docs" /> <CiteLink id="perfdog_docs" />, e
              aplicativos de estresse avaliam somente carga sintética própria <CiteLink id="ul_3dmark" />{' '}
              <CiteLink id="textsdev_throttle" />.
            </p>
          </div>
          <p className="intro-card-source mono">
            Sinais públicos disponíveis: bateria, cpufreq, uso do processo e status térmico.
          </p>
        </article>
      </div>

      <article className="card-flat">
        <div className="panel-head">
          <h3 className="card-title">Questão de pesquisa e premissas de projeto</h3>
          <span className="pill-state pill-unknown mono">Linha de base determinística</span>
        </div>
        <p className="card-text" style={{ marginBottom: '12px', color: 'var(--text-primary)' }}>
          {INTRODUCAO_CONTEUDO.questaoPesquisa} <CiteLink id="zinkevich2021" />
        </p>
        <div className="notice-box">
          <div className="metric-label">Esclarecimento sobre as premissas de projeto</div>
          <p className="card-text">{INTRODUCAO_CONTEUDO.premissasProjeto}</p>
        </div>
      </article>

      <article className="card-flat">
        <div className="panel-head">
          <h3 className="card-title">Cinco hipóteses com critérios prévios de aceitação (H1 a H5)</h3>
          <span className="panel-hint">Critérios objetivos definidos antes da coleta de dados</span>
        </div>

        <div className="hypotheses-grid" role="tablist" aria-label="Hipóteses da Seção 1">
          {HIPOTESES_ARTIGO.map((hip, idx) => {
            const active = idx === selectedHyp;
            return (
              <button
                key={hip.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`hyp-chip ${active ? 'is-selected' : ''}`}
                onClick={() => setSelectedHyp(idx)}
              >
                <span className="mono hyp-code">{hip.id}</span>
                <span>{hip.titulo}</span>
              </button>
            );
          })}
        </div>

        <div className="hyp-detail" role="tabpanel">
          <div className="hyp-detail-head">
            <strong className="mono">{activeHyp.id}</strong>
            <strong>{activeHyp.titulo}</strong>
          </div>
          <p className="card-text" style={{ marginBottom: '8px', color: 'var(--text-primary)' }}>
            <strong>Hipótese:</strong> {activeHyp.enunciado}
          </p>
          <p className="card-text">
            <strong>Critério de aceitação (Seção 1):</strong> {activeHyp.criterio}
          </p>
        </div>
      </article>

      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Três contribuições do estudo
        </h3>
        <div className="grid-3">
          {INTRODUCAO_CONTEUDO.contribuicoes.map((contrib, index) => (
            <article key={contrib} className="card-flat">
              <div className="mono conclusion-index">0{index + 1}</div>
              <p className="card-text">{contrib}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
