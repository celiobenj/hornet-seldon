'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import {
  CENARIOS_SIMULADOR,
  METRICA_SINTETICA,
  PARAMETROS_DETECTOR,
  PICOS_INDICES_REPRESENTATIVOS,
  REGRAS_CLASSIFICADOR,
  SERIE_SINTETICA_PONTOS,
  SINAIS_ANDROID,
} from '@/content/fatos';
import { AnimatedNumber } from '@/components/MotionPrimitives';

function pillClassForState(estado: string): string {
  switch (estado) {
    case 'NORMAL':
      return 'pill-state pill-normal';
    case 'AQUECENDO':
      return 'pill-state pill-warm';
    case 'THROTTLING_PROVAVEL':
      return 'pill-state pill-probable';
    case 'THROTTLING_CONFIRMADO':
      return 'pill-state pill-confirmed';
    default:
      return 'pill-state pill-unknown';
  }
}

function SignalIcon({ id }: { id: 'bateria' | 'frequencia' | 'cpu' | 'termico' }) {
  switch (id) {
    case 'bateria':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="6" y="4" width="12" height="17" rx="2" />
          <line x1="10" y1="2" x2="14" y2="2" />
          <line x1="12" y1="9" x2="12" y2="16" />
        </svg>
      );
    case 'frequencia':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polyline points="2,14 6,14 9,6 13,18 16,11 22,11" />
        </svg>
      );
    case 'cpu':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="1" />
          <rect x="10" y="10" width="4" height="4" />
          <line x1="9" y1="2" x2="9" y2="6" />
          <line x1="15" y1="2" x2="15" y2="6" />
          <line x1="9" y1="18" x2="9" y2="22" />
          <line x1="15" y1="18" x2="15" y2="22" />
        </svg>
      );
    case 'termico':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 3L21 19H3L12 3Z" />
          <line x1="12" y1="10" x2="12" y2="14" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
  }
}

export function SignalAndRulesLab() {
  const [selectedIndex, setSelectedIndex] = useState<number>(3);
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const prefersReduced = useReducedMotion();
  const simRef = useRef<HTMLDivElement | null>(null);
  const isSimInView = useInView(simRef, { amount: 0.25 });

  useEffect(() => {
    if (!autoCycle || prefersReduced || !isSimInView) {
      return;
    }

    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % CENARIOS_SIMULADOR.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [autoCycle, isSimInView, prefersReduced]);

  const activeScenario = CENARIOS_SIMULADOR[selectedIndex] ?? CENARIOS_SIMULADOR[0];

  const svgWidth = 440;
  const svgHeight = 150;
  const padX = 16;
  const padY = 16;
  const minVal = 28;
  const maxVal = 46;

  const toX = (index: number) =>
    padX + (index / (SERIE_SINTETICA_PONTOS.length - 1)) * (svgWidth - padX * 2);
  const toY = (temp: number) =>
    svgHeight - padY - ((temp - minVal) / (maxVal - minVal)) * (svgHeight - padY * 2);

  const polylinePoints = SERIE_SINTETICA_PONTOS.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
  const thresholdY = toY(45).toFixed(1);

  return (
    <div className="stack-lg">
      <div className="grid-2">
        <div className="card-flat">
          <div className="panel-head">
            <h3 className="card-title">4 sinais lidos a cada 5 s</h3>
            <span className="panel-hint">Sem root nem permissões extras</span>
          </div>

          <div className="signals-all-grid">
            {SINAIS_ANDROID.map((sinal) => (
              <article key={sinal.id} className="signal-open-card">
                <div className="signal-open-head">
                  <span className="signal-icon-box">
                    <SignalIcon id={sinal.id} />
                  </span>
                  <h4 className="signal-open-title">{sinal.nome}</h4>
                </div>
                <div className="mono signal-origin">{sinal.origem}</div>
                <p className="card-text">{sinal.noAparelho}</p>
                <p className="card-text signal-fallback">{sinal.quandoFalta}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="card-flat">
          <div className="panel-head">
            <h3 className="card-title">{METRICA_SINTETICA.titulo}</h3>
          </div>

          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="chart-svg"
            role="img"
            aria-label="Representação da série sintética com 5 picos injetados e limiar de 45 graus"
          >
            <line
              x1={padX}
              y1={thresholdY}
              x2={svgWidth - padX}
              y2={thresholdY}
              stroke="#B91C1C"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            <text x={padX} y={Number(thresholdY) - 5} fill="#B91C1C" fontSize="11" fontFamily="var(--font-mono)">
              45 °C (limiar)
            </text>
            <polyline
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2"
              points={polylinePoints}
            />
            {PICOS_INDICES_REPRESENTATIVOS.map((idx) => (
              <circle
                key={idx}
                cx={toX(idx)}
                cy={toY(SERIE_SINTETICA_PONTOS[idx])}
                r="4"
                fill="#B91C1C"
              />
            ))}
          </svg>

          <div className="grid-2" style={{ marginTop: '14px' }}>
            <div>
              <div className="metric-value">
                <AnimatedNumber value={100} suffix="%" /> (5 de 5 picos)
              </div>
              <div className="card-text">{METRICA_SINTETICA.recallMeta}</div>
            </div>
            <div>
              <div className="metric-value">
                <AnimatedNumber value={2.7} decimals={2} suffix="%" /> (5 de 185)
              </div>
              <div className="card-text">{METRICA_SINTETICA.fpMeta}</div>
            </div>
          </div>
          <p className="card-text" style={{ marginTop: '10px' }}>
            {METRICA_SINTETICA.nota}
          </p>
        </div>
      </div>

      <div className="card-flat" ref={simRef}>
        <div className="panel-head">
          <h3 className="card-title">As 7 regras em ordem de decisão</h3>
          <div className="sim-controls-head">
            <span className="panel-hint">
              {autoCycle && !prefersReduced
                ? 'Alternando vetores do contrato automaticamente'
                : 'Modo manual'}
            </span>
            <button
              type="button"
              className="cycle-toggle-btn"
              onClick={() => setAutoCycle((prev) => !prev)}
            >
              {autoCycle ? 'Pausar ciclo' : 'Retomar ciclo'}
            </button>
          </div>
        </div>

        <div className="scenario-tabs" role="tablist" aria-label="Cenários do classificador">
          {CENARIOS_SIMULADOR.map((cenario, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={cenario.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`scenario-tab ${active ? 'is-selected' : ''}`}
                onClick={() => {
                  setSelectedIndex(idx);
                  setAutoCycle(false);
                }}
              >
                <span className="mono">{cenario.vetor}</span> {cenario.nome}
              </button>
            );
          })}
        </div>

        <div className="sim-grid" role="tabpanel">
          <div className="sim-output">
            <div className="sim-state-row">
              <span className={pillClassForState(activeScenario.estado)}>
                {activeScenario.rotuloTela}
              </span>
              <span className="mono sim-rule-tag">
                Regra {activeScenario.regraVencedora} venceu
              </span>
            </div>
            <p className="sim-motivo">{activeScenario.motivo}</p>

            <dl className="sim-inputs">
              <div>
                <dt>Temperatura</dt>
                <dd className="mono">{activeScenario.temperatura}</dd>
              </div>
              <div>
                <dt>Detector</dt>
                <dd className="mono">{activeScenario.avaliacao}</dd>
              </div>
              <div>
                <dt>Frequência</dt>
                <dd className="mono">{activeScenario.frequencia}</dd>
              </div>
              <div>
                <dt>Teto</dt>
                <dd className="mono">{activeScenario.teto}</dd>
              </div>
              <div>
                <dt>Uso CPU (app)</dt>
                <dd className="mono">{activeScenario.usoCpu}</dd>
              </div>
              <div>
                <dt>Status térmico</dt>
                <dd className="mono">{activeScenario.statusTermico}</dd>
              </div>
            </dl>
          </div>

          <ol className="rules-ladder">
            {REGRAS_CLASSIFICADOR.map((regra) => {
              const matched = regra.ordem === activeScenario.regraVencedora;
              return (
                <li key={regra.ordem} className={`rule-step ${matched ? 'is-matched' : ''}`}>
                  <span className="mono rule-num">{regra.ordem}</span>
                  <div className="rule-body">
                    <div className="rule-cond">{regra.condicao}</div>
                    <div className="rule-desc">{regra.explicacao}</div>
                  </div>
                  <span className={pillClassForState(regra.estado)}>{regra.rotuloTela}</span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="params-strip mono">
          <span>{PARAMETROS_DETECTOR.janela}</span>
          <span>{PARAMETROS_DETECTOR.zScore}</span>
          <span>Limiar {PARAMETROS_DETECTOR.limiar}</span>
          <span>Faixa {PARAMETROS_DETECTOR.faixa}</span>
          <span>{PARAMETROS_DETECTOR.perfilApp}</span>
        </div>
      </div>
    </div>
  );
}
