'use client';

import { useRef, useState } from 'react';
import {
  CAMADAS_ARQUITETURA,
  CORRECOES_HARDWARE,
  HIPOTESES_PESQUISA,
} from '@/content/fatos';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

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
  const [layerIdx, setLayerIdx] = useState<number>(2);
  const [fixIdx, setFixIdx] = useState<number>(0);
  const [hypIdx, setHypIdx] = useState<number>(0);

  const layersRef = useRef<HTMLDivElement | null>(null);
  const fixesRef = useRef<HTMLDivElement | null>(null);
  const hypRef = useRef<HTMLDivElement | null>(null);

  useKeyboardGroup('arch-layers', layersRef, CAMADAS_ARQUITETURA.length, layerIdx, setLayerIdx);
  useKeyboardGroup('arch-fixes', fixesRef, CORRECOES_HARDWARE.length, fixIdx, setFixIdx);
  useKeyboardGroup('arch-hypotheses', hypRef, HIPOTESES_PESQUISA.length, hypIdx, setHypIdx);

  const activeLayer = CAMADAS_ARQUITETURA[layerIdx] ?? CAMADAS_ARQUITETURA[0];
  const activeFix = CORRECOES_HARDWARE[fixIdx] ?? CORRECOES_HARDWARE[0];
  const activeHypothesis = HIPOTESES_PESQUISA[hypIdx] ?? HIPOTESES_PESQUISA[0];

  return (
    <div className="stack-lg">
      <div className="card-flat" ref={layersRef}>
        <div className="panel-head">
          <h3 className="card-title">Arquitetura hexagonal em 3 camadas</h3>
          <span className="panel-hint">O módulo app depende do core, nunca o contrário</span>
        </div>

        <div className="arch-flow" role="tablist" aria-label="Camadas da arquitetura">
          {CAMADAS_ARQUITETURA.map((layer, index) => {
            const isSelected = index === layerIdx;
            return (
              <div key={layer.id} className="arch-step">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`arch-node ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setLayerIdx(index)}
                >
                  <span className="arch-node-title">{layer.titulo}</span>
                  <span className="arch-node-sub">{layer.subtitulo}</span>
                </button>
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
            );
          })}
        </div>

        <div className="arch-detail" role="tabpanel">
          <div className="grid-2">
            <div>
              <h4 className="card-title">{activeLayer.titulo}</h4>
              <ul className="list-clean">
                {activeLayer.itens.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="arch-decision-box">
              <div className="metric-label">Por que foi desenhado assim</div>
              <p className="card-text">{activeLayer.decisaoRelacionada}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card-flat" ref={fixesRef}>
        <div className="panel-head">
          <h3 className="card-title">Ajustes guiados pelos testes em aparelho real</h3>
          <span className="panel-hint">Problemas encontrados no uso físico e como foram resolvidos</span>
        </div>

        <div className="scenario-tabs" role="tablist" aria-label="Ajustes em hardware">
          {CORRECOES_HARDWARE.map((item, idx) => {
            const active = idx === fixIdx;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`scenario-tab ${active ? 'is-selected' : ''}`}
                onClick={() => setFixIdx(idx)}
              >
                {item.titulo}
              </button>
            );
          })}
        </div>

        <div className="grid-3" role="tabpanel">
          <div className="arch-decision-box">
            <div className="metric-label">O que aconteceu</div>
            <p className="card-text">{activeFix.problema}</p>
          </div>
          <div className="arch-decision-box">
            <div className="metric-label">Como ajustamos</div>
            <p className="card-text">{activeFix.ajuste}</p>
          </div>
          <div className="arch-decision-box">
            <div className="metric-label">Verificação</div>
            <p className="card-text">{activeFix.verificacao}</p>
          </div>
        </div>
      </div>

      <div className="card-flat" ref={hypRef}>
        <div className="panel-head">
          <h3 className="card-title">O que a pesquisa confirmou (H1 a H7)</h3>
          <span className="panel-hint">Vereditos consolidados na síntese do estado da arte</span>
        </div>

        <div className="hypotheses-grid" role="tablist" aria-label="Hipóteses da pesquisa">
          {HIPOTESES_PESQUISA.map((item, idx) => {
            const active = idx === hypIdx;
            return (
              <button
                key={item.codigo}
                type="button"
                role="tab"
                aria-selected={active}
                className={`hyp-chip ${active ? 'is-selected' : ''}`}
                onClick={() => setHypIdx(idx)}
              >
                <span className="mono hyp-code">{item.codigo}</span>
                <span className={badgeClassForVerdict(item.veredito)}>{item.veredito}</span>
              </button>
            );
          })}
        </div>

        <div className="hyp-detail" role="tabpanel">
          <div className="hyp-detail-head">
            <strong className="mono">{activeHypothesis.codigo}</strong>
            <span>{activeHypothesis.hipotese}</span>
            <span className={badgeClassForVerdict(activeHypothesis.veredito)}>
              {activeHypothesis.veredito}
            </span>
          </div>
          <p className="card-text">{activeHypothesis.resumo}</p>
        </div>
      </div>
    </div>
  );
}
