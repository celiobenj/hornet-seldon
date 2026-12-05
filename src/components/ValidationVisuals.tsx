'use client';

import { useState, type MouseEvent } from 'react';
import { VALIDACAO_DETALHADA } from '@/content/fatos';
import { SESSAO_REAL_324, type AmostraSessaoReal } from '@/content/sessaoReal';
import { AnimatedNumber } from '@/components/MotionPrimitives';

function statusTermicoLabel(status: number | null): string {
  switch (status) {
    case 3:
      return 'Severo (3)';
    case 2:
      return 'Moderado (2)';
    case 1:
      return 'Leve (1)';
    case 0:
      return 'Nenhum (0)';
    default:
      return 'Indisponível';
  }
}

function statusBandColor(status: number | null): string {
  if (status === 3) return '#B91C1C';
  if (status === 2) return '#C2410C';
  if (status === 1) return '#854D0E';
  return '#CBD5E1';
}

export function ValidationVisuals() {
  const { testesAutomatizados, aparelhosTestados, sessaoReal, itensAPreencher } =
    VALIDACAO_DETALHADA;

  const [hoveredModule, setHoveredModule] = useState<'core' | 'app'>('core');
  const [hoveredSampleIdx, setHoveredSampleIdx] = useState<number>(160);

  const corePercent = Math.round((testesAutomatizados.core / testesAutomatizados.total) * 100);
  const appPercent = 100 - corePercent;
  const activeSample: AmostraSessaoReal =
    SESSAO_REAL_324[hoveredSampleIdx] ?? SESSAO_REAL_324[0];

  const svgWidth = 520;
  const svgHeight = 165;
  const padX = 18;
  const padY = 18;
  const minTemp = 40;
  const maxTemp = 46;

  const toX = (index: number) =>
    padX + (index / (SESSAO_REAL_324.length - 1)) * (svgWidth - padX * 2);
  const toY = (temp: number) =>
    svgHeight - padY - ((temp - minTemp) / (maxTemp - minTemp)) * (svgHeight - padY * 2);

  const polylinePoints = SESSAO_REAL_324.map(
    (s, i) => `${toX(i).toFixed(1)},${toY(s.temperatura).toFixed(1)}`,
  ).join(' ');
  const threshold45Y = toY(45).toFixed(1);

  const handleSessionMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((event.clientX - rect.left) / rect.width) * svgWidth;
    const clamped = Math.max(padX, Math.min(svgWidth - padX, relX));
    const ratio = (clamped - padX) / (svgWidth - padX * 2);
    const index = Math.round(ratio * (SESSAO_REAL_324.length - 1));
    setHoveredSampleIdx(Math.max(0, Math.min(SESSAO_REAL_324.length - 1, index)));
  };

  return (
    <div className="stack-lg">
      <div className="grid-2">
        <article className="card-flat">
          <div className="metric-value">
            <AnimatedNumber value={testesAutomatizados.total} /> testes automatizados
          </div>
          <h3 className="card-title">Cobertura em JVM e aparelhos testados</h3>

          <div className="segmented-bar" role="group" aria-label="Divisão dos testes por módulo">
            <button
              type="button"
              className={`seg-btn seg-blue ${hoveredModule === 'core' ? 'is-focused' : ''}`}
              style={{ width: `${corePercent}%` }}
              onMouseEnter={() => setHoveredModule('core')}
              onFocus={() => setHoveredModule('core')}
              onClick={() => setHoveredModule('core')}
              aria-label={`Módulo core: ${testesAutomatizados.core} testes`}
            />
            <button
              type="button"
              className={`seg-btn seg-dark ${hoveredModule === 'app' ? 'is-focused' : ''}`}
              style={{ width: `${appPercent}%` }}
              onMouseEnter={() => setHoveredModule('app')}
              onFocus={() => setHoveredModule('app')}
              onClick={() => setHoveredModule('app')}
              aria-label={`Módulo app: ${testesAutomatizados.app} testes`}
            />
          </div>

          <div className="bar-scale mono" style={{ marginBottom: '10px' }}>
            <span>core: {testesAutomatizados.core}</span>
            <span>app: {testesAutomatizados.app}</span>
            <span>
              falhas: {testesAutomatizados.falhas} ({testesAutomatizados.dataMedicao})
            </span>
          </div>

          <div className="hover-detail-box" style={{ marginBottom: '12px' }}>
            <div className="bar-compare-head">
              <span>
                {hoveredModule === 'core'
                  ? `Módulo core (${testesAutomatizados.core} testes)`
                  : `Módulo app (${testesAutomatizados.app} testes)`}
              </span>
              <span className="mono">0 falhas</span>
            </div>
            <p className="card-text" style={{ marginTop: '4px' }}>
              {hoveredModule === 'core'
                ? testesAutomatizados.coberturaCore
                : testesAutomatizados.coberturaApp}
            </p>
          </div>

          <div className="devices-mini-list">
            {aparelhosTestados.map((aparelho) => (
              <div key={aparelho.nome} className="device-mini-item">
                <div className="bar-compare-head">
                  <span>{aparelho.nome}</span>
                  <span className="mono bar-scale">{aparelho.sistema}</span>
                </div>
                <p className="card-text">{aparelho.resumo}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="card-flat">
          <div className="panel-head">
            <div>
              <div className="metric-value">
                {sessaoReal.duracao}, <AnimatedNumber value={sessaoReal.amostras} /> amostras
              </div>
              <h3 className="card-title">Sessão contínua real no aparelho</h3>
            </div>
          </div>

          <p className="card-text" style={{ marginBottom: '10px' }}>
            {sessaoReal.introducaoSessao}
          </p>

          <div className="chart-interactive-wrap" style={{ marginBottom: '12px' }}>
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="chart-svg"
              role="img"
              aria-label="Temperatura da bateria e status térmico durante sessão real de 27 minutos"
              onMouseMove={handleSessionMove}
            >
              <line
                x1={padX}
                y1={threshold45Y}
                x2={svgWidth - padX}
                y2={threshold45Y}
                stroke="#B91C1C"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={padX + 4}
                y={Number(threshold45Y) - 5}
                fill="#B91C1C"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                45 °C (detector só de temperatura nunca atingiu)
              </text>

              {SESSAO_REAL_324.map((s, idx) => (
                <rect
                  key={s.indice}
                  x={toX(idx)}
                  y={svgHeight - 10}
                  width={Math.max(1.5, (svgWidth - padX * 2) / SESSAO_REAL_324.length)}
                  height="6"
                  fill={statusBandColor(s.statusTermico)}
                />
              ))}

              <polyline
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="1.8"
                points={polylinePoints}
              />

              <line
                x1={toX(hoveredSampleIdx)}
                y1={padY}
                x2={toX(hoveredSampleIdx)}
                y2={svgHeight - 12}
                stroke="#0F172A"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={toX(hoveredSampleIdx)}
                cy={toY(activeSample.temperatura)}
                r="5"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </svg>

            <div className="chart-readout">
              <div className="chart-readout-row mono">
                <strong>Amostra #{activeSample.indice}</strong>
                <span>{activeSample.minuto.toFixed(1).replace('.', ',')} min</span>
                <span>{activeSample.temperatura.toFixed(1).replace('.', ',')} °C</span>
                <span>
                  {activeSample.freqAtualMhz ?? '-'} / {activeSample.freqMaxMhz ?? '-'} MHz
                </span>
              </div>
              <div className="chart-readout-sub">
                <span>Status: {statusTermicoLabel(activeSample.statusTermico)}</span>
                <span className="mono">
                  Hornet: {activeSample.estado} (temp: {activeSample.avaliacaoDetector})
                </span>
              </div>
            </div>
          </div>

          <p className="card-text">{sessaoReal.resumo}</p>
        </article>
      </div>

      <div className="grid-2">
        <article className="card-flat">
          <h3 className="card-title">Limites desta leitura em campo</h3>
          <ul className="list-clean">
            {sessaoReal.ressalvas.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>

        <article className="card-flat pending-box">
          <div className="panel-head">
            <h3 className="card-title">Pendências da validação</h3>
            <span className="pill-state pill-warm mono">A PREENCHER / CONFIRMAR</span>
          </div>
          <ul className="list-clean">
            {itensAPreencher.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}
