'use client';

import { useRef, useState } from 'react';
import { HIPOTESES_ARTIGO, INTRODUCAO_CONTEUDO } from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';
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
            <h3 className="card-title">O problema no uso real</h3>
            <p className="card-text">
              Quando o celular esquenta em jogos ou tarefas pesadas, o sistema reduz a velocidade e a
              tensão do processador para evitar superaquecimento. Estudos em aparelhos reais mostram
              quedas medianas de até 34% na taxa de quadros (com o jogo Paper.io caindo de 35 para
              23 quadros por segundo), percebidas pelo usuário apenas quando a fluidez já caiu.
            </p>
          </div>
          <div className="intro-card-source ref-footer">
            <span className="ref-footer-label mono">FONTE:</span>
            <CiteList ids={['bhat2019', 'bantock2021', 'sahin2016']} />
          </div>
        </article>

        <article className="card-flat intro-card">
          <div>
            <div className="mono intro-kpi">Sem acesso especial e sem cabo</div>
            <h3 className="card-title">Por que observar é difícil</h3>
            <p className="card-text">
              Os sensores diretos do processador ficam bloqueados para aplicativos comuns. A
              temperatura da bateria é pública, mas demora muito mais para subir ou cair do que o
              chip. Além disso, as ferramentas técnicas exigem cabo e computador, enquanto testes de
              estresse medem apenas a própria carga que geram.
            </p>
          </div>
          <div className="intro-card-source ref-footer">
            <span className="ref-footer-label mono">FONTE:</span>
            <CiteList
              ids={['aosp_thermal', 'he2020', 'perfetto_docs', 'perfdog_docs', 'ul_3dmark', 'textsdev_throttle']}
            />
          </div>
        </article>
      </div>

      <article className="card-flat intro-card">
        <div>
          <div className="panel-head">
            <h3 className="card-title">Questão de pesquisa</h3>
            <span className="pill-state pill-unknown mono">Linha de base antes da IA</span>
          </div>
          <p className="card-text" style={{ color: 'var(--text-primary)' }}>
            {INTRODUCAO_CONTEUDO.questaoPesquisa}
          </p>
        </div>
        <div className="intro-card-source ref-footer">
          <span className="ref-footer-label mono">FONTE:</span>
          <CiteList ids={['zinkevich2021']} />
        </div>
      </article>

      <article className="card-flat" ref={hypRef}>
        <div className="panel-head">
          <h3 className="card-title">Cinco hipóteses avaliadas (H1 a H5)</h3>
          <span className="panel-hint">Critérios definidos antes da coleta; limiares são premissas de projeto</span>
        </div>

        <div className="hypotheses-grid" role="tablist" aria-label="Hipóteses da pesquisa">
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
