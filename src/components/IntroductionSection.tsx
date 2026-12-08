'use client';

import { useRef, useState } from 'react';
import { HIPOTESES_ARTIGO, INTRODUCAO_CONTEUDO } from '@/content/artigo';
import { CiteLink } from '@/components/CiteLink';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

export function IntroductionSection() {
  const [selectedHyp, setSelectedHyp] = useState<number>(0);
  const hypRef = useRef<HTMLElement | null>(null);

  useKeyboardGroup('intro-hyp', hypRef, HIPOTESES_ARTIGO.length, selectedHyp, setSelectedHyp);

  const activeHyp = HIPOTESES_ARTIGO[selectedHyp] ?? HIPOTESES_ARTIGO[0];

  return (
    <div className="stack-lg">
      <div className="grid-2">
        <article className="card-flat intro-card">
          <div>
            <div className="mono intro-kpi">Queda de até 34% na taxa de quadros</div>
            <h3 className="card-title">O problema do thermal throttling</h3>
            <p className="card-text">
              {INTRODUCAO_CONTEUDO.contexto[1]} <CiteLink id="bhat2019" /> <CiteLink id="bantock2021" />
            </p>
          </div>
          <p className="intro-card-source mono">
            Controle térmico reduz frequência e tensão do SoC para manter o aparelho seguro.
          </p>
        </article>

        <article className="card-flat intro-card">
          <div>
            <div className="mono intro-kpi">Sem root e sem cabo USB</div>
            <h3 className="card-title">Lacuna de observabilidade</h3>
            <p className="card-text">
              Sensores do SoC exigem privilégios <CiteLink id="aosp_thermal" />, a bateria responde com atraso{' '}
              <CiteLink id="he2020" />, perfiladores pedem USB <CiteLink id="perfetto_docs" />{' '}
              <CiteLink id="perfdog_docs" /> e benchmarks testam apenas carga própria <CiteLink id="ul_3dmark" />{' '}
              <CiteLink id="textsdev_throttle" />.
            </p>
          </div>
          <p className="intro-card-source mono">
            APIs públicas acessíveis: bateria, cpufreq, uso do processo e status térmico.
          </p>
        </article>
      </div>

      <article className="card-flat">
        <div className="panel-head">
          <h3 className="card-title">Questão de pesquisa</h3>
          <span className="pill-state pill-unknown mono">Linha de base antes de ML</span>
        </div>
        <p className="card-text" style={{ color: 'var(--text-primary)' }}>
          {INTRODUCAO_CONTEUDO.questaoPesquisa} <CiteLink id="zinkevich2021" />
        </p>
      </article>

      <article className="card-flat" ref={hypRef}>
        <div className="panel-head">
          <h3 className="card-title">Cinco hipóteses avaliadas (H1 a H5)</h3>
          <span className="panel-hint">Critérios definidos antes da coleta; limiares são premissas de projeto</span>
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
          <p className="card-text" style={{ marginBottom: '6px', color: 'var(--text-primary)' }}>
            <strong>Hipótese:</strong> {activeHyp.enunciado}
          </p>
          <p className="card-text">
            <strong>Critério prévio:</strong> {activeHyp.criterio}
          </p>
        </div>
      </article>
    </div>
  );
}
