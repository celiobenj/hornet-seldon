'use client';

import { useRef, useState, type MouseEvent } from 'react';
import {
  CENARIOS_SIMULADOR,
  METRICA_SINTETICA,
  PARAMETROS_DETECTOR,
  REGRAS_CLASSIFICADOR,
  SINAIS_ANDROID,
} from '@/content/fatos';
import { SERIE_SINTETICA_200, type PontoSintetico } from '@/content/serieSintetica';
import { AnimatedNumber } from '@/components/MotionPrimitives';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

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

function describeSyntheticPoint(point: PontoSintetico): string {
  if (point.picoInjetado) return 'Pico injetado (+6 °C)';
  if (point.status === 'SEM_BASE') return 'Calibração inicial (janela < 10)';
  if (point.status === 'PICO' || point.status === 'LIMIAR_EXCEDIDO') return 'Falso positivo';
  return 'Leitura normal';
}

export function SignalAndRulesLab() {
  const [signalIdx, setSignalIdx] = useState<number>(0);
  const [scenarioIdx, setScenarioIdx] = useState<number>(3);
  const [hoveredSyntheticIdx, setHoveredSyntheticIdx] = useState<number>(40);

  const signalsRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<HTMLDivElement | null>(null);

  useKeyboardGroup('signals', signalsRef, SINAIS_ANDROID.length, signalIdx, setSignalIdx);
  useKeyboardGroup('rules-sim', simRef, CENARIOS_SIMULADOR.length, scenarioIdx, setScenarioIdx);

  const activeSignal = SINAIS_ANDROID[signalIdx] ?? SINAIS_ANDROID[0];
  const activeScenario = CENARIOS_SIMULADOR[scenarioIdx] ?? CENARIOS_SIMULADOR[0];
  const activePoint =
    SERIE_SINTETICA_200[hoveredSyntheticIdx] ?? SERIE_SINTETICA_200[40];

  const svgWidth = 460;
  const svgHeight = 165;
  const padX = 18;
  const padY = 18;
  const minVal = 28;
  const maxVal = 46;

  const toX = (index: number) =>
    padX + (index / (SERIE_SINTETICA_200.length - 1)) * (svgWidth - padX * 2);
  const toY = (temp: number) =>
    svgHeight - padY - ((temp - minVal) / (maxVal - minVal)) * (svgHeight - padY * 2);

  const polylinePoints = SERIE_SINTETICA_200.map(
    (p, i) => `${toX(i).toFixed(1)},${toY(p.temperatura).toFixed(1)}`,
  ).join(' ');
  const thresholdY = toY(45).toFixed(1);
  const calibWidth = toX(9) - padX;

  const handleChartMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((event.clientX - rect.left) / rect.width) * svgWidth;
    const clamped = Math.max(padX, Math.min(svgWidth - padX, relX));
    const ratio = (clamped - padX) / (svgWidth - padX * 2);
    const index = Math.round(ratio * (SERIE_SINTETICA_200.length - 1));
    setHoveredSyntheticIdx(Math.max(0, Math.min(SERIE_SINTETICA_200.length - 1, index)));
  };

  return (
    <div className="stack-lg">
      <div className="grid-2">
        <div className="card-flat" ref={signalsRef}>
          <div className="panel-head">
            <h3 className="card-title">4 sinais lidos a cada 5 s</h3>
            <span className="panel-hint">Sem root nem permissões extras</span>
          </div>

          <div className="signal-tabs" role="tablist" aria-label="Sinais do Android">
            {SINAIS_ANDROID.map((sinal, idx) => {
              const active = idx === signalIdx;
              return (
                <button
                  key={sinal.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`signal-tab ${active ? 'is-selected' : ''}`}
                  onClick={() => setSignalIdx(idx)}
                >
                  <SignalIcon id={sinal.id} />
                  <span>{sinal.nome}</span>
                </button>
              );
            })}
          </div>

          <div className="signal-detail" role="tabpanel">
            <div className="mono signal-origin">{activeSignal.origem}</div>
            <p className="card-text" style={{ marginBottom: '6px' }}>
              <strong>No aparelho:</strong> {activeSignal.noAparelho}
            </p>
            <p className="card-text">
              <strong>Quando falta:</strong> {activeSignal.quandoFalta}
            </p>
          </div>
        </div>

        <div className="card-flat">
          <div className="panel-head">
            <h3 className="card-title">{METRICA_SINTETICA.titulo}</h3>
            <span className="panel-hint">Passe o cursor sobre a curva</span>
          </div>

          <div className="chart-interactive-wrap">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="chart-svg"
              role="img"
              aria-label="Série sintética de 200 leituras com 5 picos injetados e limiar de 45 graus"
              onMouseMove={handleChartMove}
            >
              <rect
                x={padX}
                y={padY}
                width={calibWidth}
                height={svgHeight - padY * 2}
                fill="#E2E8F0"
              />
              <line
                x1={padX}
                y1={thresholdY}
                x2={svgWidth - padX}
                y2={thresholdY}
                stroke="#B91C1C"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={padX + 4}
                y={Number(thresholdY) - 5}
                fill="#B91C1C"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                45 °C (limiar)
              </text>

              <polyline
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="1.6"
                points={polylinePoints}
              />

              {SERIE_SINTETICA_200.map((p) => {
                if (p.picoInjetado) {
                  return (
                    <circle
                      key={p.indice}
                      cx={toX(p.indice)}
                      cy={toY(p.temperatura)}
                      r="4"
                      fill="#B91C1C"
                    />
                  );
                }
                if (p.indice >= 10 && (p.status === 'PICO' || p.status === 'LIMIAR_EXCEDIDO')) {
                  return (
                    <circle
                      key={p.indice}
                      cx={toX(p.indice)}
                      cy={toY(p.temperatura)}
                      r="3.2"
                      fill="#C2410C"
                    />
                  );
                }
                return null;
              })}

              <line
                x1={toX(activePoint.indice)}
                y1={padY}
                x2={toX(activePoint.indice)}
                y2={svgHeight - padY}
                stroke="#0F172A"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={toX(activePoint.indice)}
                cy={toY(activePoint.temperatura)}
                r="5"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </svg>

            <div className="chart-readout">
              <div className="chart-readout-row mono">
                <strong>#{activePoint.indice}</strong>
                <span>{activePoint.temperatura.toFixed(1).replace('.', ',')} °C</span>
                <span>
                  {activePoint.media !== null
                    ? `média ${activePoint.media.toFixed(2).replace('.', ',')} °C`
                    : 'sem base'}
                </span>
                <span>
                  {activePoint.zScore !== null
                    ? `z = ${activePoint.zScore.toFixed(2).replace('.', ',')}`
                    : 'calibração'}
                </span>
              </div>
              <div className="chart-readout-sub">
                <span>{describeSyntheticPoint(activePoint)}</span>
                <span className="mono">{activePoint.status}</span>
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ marginTop: '12px' }}>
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
          <p className="card-text" style={{ marginTop: '8px' }}>
            {METRICA_SINTETICA.nota}
          </p>
        </div>
      </div>

      <div className="card-flat" ref={simRef}>
        <div className="panel-head">
          <h3 className="card-title">Simulador das 7 regras em ordem de decisão</h3>
          <span className="panel-hint">Escolha um vetor de teste real do contrato</span>
        </div>

        <div className="scenario-tabs" role="tablist" aria-label="Cenários do classificador">
          {CENARIOS_SIMULADOR.map((cenario, idx) => {
            const active = idx === scenarioIdx;
            return (
              <button
                key={cenario.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`scenario-tab ${active ? 'is-selected' : ''}`}
                onClick={() => setScenarioIdx(idx)}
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
          <span>{PARAMETROS_DETECTOR.limiar}</span>
          <span>{PARAMETROS_DETECTOR.faixa}</span>
          <span>{PARAMETROS_DETECTOR.perfilApp}</span>
        </div>
      </div>
    </div>
  );
}
