'use client';

import { useState } from 'react';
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
  const [selectedLayerId, setSelectedLayerId] = useState<'android' | 'app' | 'core'>('core');
  const [selectedHypothesis, setSelectedHypothesis] = useState<string>('H1');

  const activeLayer =
    CAMADAS_ARQUITETURA.find((layer) => layer.id === selectedLayerId) ?? CAMADAS_ARQUITETURA[2];
  const activeHypothesis =
    HIPOTESES_PESQUISA.find((item) => item.codigo === selectedHypothesis) ?? HIPOTESES_PESQUISA[0];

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
          <h3 className="card-title">Arquitetura em 3 camadas</h3>
          <span className="panel-hint">Clique em uma camada para ver os módulos</span>
        </div>

        <div className="arch-flow" role="tablist" aria-label="Camadas da arquitetura">
          {CAMADAS_ARQUITETURA.map((layer, index) => {
            const isSelected = layer.id === selectedLayerId;
            return (
              <div key={layer.id} className="arch-step">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`arch-node ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => setSelectedLayerId(layer.id)}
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
              <div className="metric-label">Decisão de projeto</div>
              <p className="card-text">{activeLayer.decisaoRelacionada}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="card-flat">
        <div className="panel-head">
          <h3 className="card-title">O que a pesquisa confirmou (H1 a H7)</h3>
          <span className="panel-hint">Selecione uma hipótese</span>
        </div>

        <div className="hypotheses-grid" role="tablist" aria-label="Hipóteses da pesquisa">
          {HIPOTESES_PESQUISA.map((item) => {
            const active = item.codigo === selectedHypothesis;
            return (
              <button
                key={item.codigo}
                type="button"
                role="tab"
                aria-selected={active}
                className={`hyp-chip ${active ? 'is-selected' : ''}`}
                onClick={() => setSelectedHypothesis(item.codigo)}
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
