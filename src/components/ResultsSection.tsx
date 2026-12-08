'use client';

import { useState, type MouseEvent } from 'react';
import {
  HIPOTESES_ARTIGO,
  RESULTADOS_ARTIGO,
  TABELA_5_MEDICOES,
  TABELA_6_CAMPO,
  type VereditoTabela7,
} from '@/content/artigo';
import { SERIE_SINTETICA_200, type PontoSintetico } from '@/content/serieSintetica';
import { SESSAO_REAL_324, type AmostraSessaoReal } from '@/content/sessaoReal';
import { CiteLink } from '@/components/CiteLink';
import { AnimatedNumber } from '@/components/MotionPrimitives';
import { assetPath } from '@/lib/paths';

function verdictPillClass(veredito: VereditoTabela7): string {
  switch (veredito) {
    case 'Apoiada (registros pontuais)':
      return 'pill-state pill-supported';
    case 'Parcialmente apoiada':
      return 'pill-state pill-partial';
    case 'Refutada':
      return 'pill-state pill-refuted';
  }
}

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

function describeSyntheticPoint(point: PontoSintetico): string {
  if (point.picoInjetado) return 'Pico injetado (+6 °C)';
  if (point.status === 'SEM_BASE') return 'Calibração inicial (janela < 10)';
  if (point.status === 'PICO' || point.status === 'LIMIAR_EXCEDIDO') return 'Falso positivo';
  return 'Leitura normal';
}

const SYNTHETIC_MARKERS = [
  { label: 'Calibração (#5)', idx: 5 },
  { label: 'Pico #40', idx: 40 },
  { label: 'Pico #80', idx: 80 },
  { label: 'Pico #120', idx: 120 },
  { label: 'Pico #150', idx: 150 },
  { label: 'Pico #180', idx: 180 },
];

const SESSION_MARKERS = [
  { label: 'Início (#1)', idx: 0 },
  { label: 'Teto < 90% (#2)', idx: 1 },
  { label: '44,9 °C (#165)', idx: 164 },
  { label: 'Status 1 (#323)', idx: 322 },
  { label: 'Fim (#324)', idx: 323 },
];

export function ResultsSection() {
  const [hoveredSyntheticIdx, setHoveredSyntheticIdx] = useState<number>(40);
  const [hoveredSessionIdx, setHoveredSessionIdx] = useState<number>(160);

  const activePoint: PontoSintetico =
    SERIE_SINTETICA_200[hoveredSyntheticIdx] ?? SERIE_SINTETICA_200[40];
  const activeSample: AmostraSessaoReal =
    SESSAO_REAL_324[hoveredSessionIdx] ?? SESSAO_REAL_324[0];

  // Grafico 1: Serie sintetica de 200 leituras (H4)
  const synW = 520;
  const synH = 175;
  const synPadX = 18;
  const synPadY = 18;
  const synMin = 28;
  const synMax = 46;

  const synX = (index: number) =>
    synPadX + (index / (SERIE_SINTETICA_200.length - 1)) * (synW - synPadX * 2);
  const synY = (temp: number) =>
    synH - synPadY - ((temp - synMin) / (synMax - synMin)) * (synH - synPadY * 2);

  const synPolyline = SERIE_SINTETICA_200.map(
    (p, i) => `${synX(i).toFixed(1)},${synY(p.temperatura).toFixed(1)}`,
  ).join(' ');
  const synThresholdY = synY(45).toFixed(1);
  const synCalibWidth = synX(9) - synPadX;

  const handleSyntheticMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((event.clientX - rect.left) / rect.width) * synW;
    const clamped = Math.max(synPadX, Math.min(synW - synPadX, relX));
    const ratio = (clamped - synPadX) / (synW - synPadX * 2);
    const index = Math.round(ratio * (SERIE_SINTETICA_200.length - 1));
    setHoveredSyntheticIdx(Math.max(0, Math.min(SERIE_SINTETICA_200.length - 1, index)));
  };

  // Grafico 2: Sessao de campo real de 324 amostras no Galaxy S24 FE (H1/H2)
  const sesW = 560;
  const sesH = 185;
  const sesPadX = 18;
  const sesPadY = 18;
  const sesMin = 40;
  const sesMax = 46;

  const sesX = (index: number) =>
    sesPadX + (index / (SESSAO_REAL_324.length - 1)) * (sesW - sesPadX * 2);
  const sesY = (temp: number) =>
    sesH - sesPadY - ((temp - sesMin) / (sesMax - sesMin)) * (sesH - sesPadY * 2);

  const sesPolyline = SESSAO_REAL_324.map(
    (s, i) => `${sesX(i).toFixed(1)},${sesY(s.temperatura).toFixed(1)}`,
  ).join(' ');
  const sesThreshold45Y = sesY(45).toFixed(1);

  const handleSessionMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((event.clientX - rect.left) / rect.width) * sesW;
    const clamped = Math.max(sesPadX, Math.min(sesW - sesPadX, relX));
    const ratio = (clamped - sesPadX) / (sesW - sesPadX * 2);
    const index = Math.round(ratio * (SESSAO_REAL_324.length - 1));
    setHoveredSessionIdx(Math.max(0, Math.min(SESSAO_REAL_324.length - 1, index)));
  };

  const s24 = RESULTADOS_ARTIGO.sessaoCampoS24FE;
  const activeCeilingPct =
    activeSample.tetoMhz !== null && activeSample.freqMaxMhz
      ? Math.round((activeSample.tetoMhz / activeSample.freqMaxMhz) * 100)
      : null;

  return (
    <div className="stack-lg">
      {/* 6.1 H4: Linha de Base Estatistica */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">6.1 H4: Linha de Base Estatística</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Série sintética de 200 leituras e recalibração para uso real
            </h3>
          </div>
          <span className="pill-state pill-partial">Parcialmente apoiada</span>
        </div>

        <div className="grid-2">
          <div className="stack-lg" style={{ gap: '12px' }}>
            <div className="grid-2" style={{ gap: '12px' }}>
              <div className="hover-detail-box">
                <div className="metric-value">100,00%</div>
                <div className="metric-label">Revocação na série sintética</div>
                <p className="card-text">5 de 5 picos (+6 °C nos índices 40, 80, 120, 150 e 180).</p>
              </div>
              <div className="hover-detail-box">
                <div className="metric-value">2,70%</div>
                <div className="metric-label">Falsos positivos (5 de 185)</div>
                <p className="card-text">
                  Acima de 0,135% teóricos pela janela reduzida N = 10 <CiteLink id="leys2013" />{' '}
                  <CiteLink id="pires2026" />.
                </p>
              </div>
            </div>

            <div className="hover-detail-box">
              <div className="metric-label">Ajuste após ensaio no POCO X8 Pro</div>
              <p className="card-text" style={{ marginBottom: '8px' }}>
                Com o piso padrão de 0,1 °C após leituras estagnadas, um salto de 1,4 °C produziu{' '}
                <span className="mono">z = 14</span> e falso <span className="mono">PICO</span>{' '}
                <CiteLink id="etgar2023" />. No perfil do aplicativo (piso de 0,5 °C e variação
                mínima de 2,0 °C), ocorreram 0 falsos positivos em 8 saltos consecutivos entre
                1,2 °C e 1,4 °C (<span className="mono">z_max = +2,84</span>).
              </p>
              <p className="card-text" style={{ fontSize: '0.84rem' }}>
                <strong>Ressalva:</strong> como não houve degraus &gt;= 2,0 °C na coleta de campo,
                o limite superior dessa proteção não foi exercitado em campo.
              </p>
            </div>
          </div>

          <div className="chart-interactive-wrap">
            <svg
              viewBox={`0 0 ${synW} ${synH}`}
              className="chart-svg"
              role="img"
              aria-label="Série sintética de 200 leituras com 5 picos injetados e limiar de 45 graus"
              onMouseMove={handleSyntheticMove}
            >
              <rect
                x={synPadX}
                y={synPadY}
                width={synCalibWidth}
                height={synH - synPadY * 2}
                fill="#E2E8F0"
              />
              <line
                x1={synPadX}
                y1={synThresholdY}
                x2={synW - synPadX}
                y2={synThresholdY}
                stroke="#B91C1C"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={synPadX + 4}
                y={Number(synThresholdY) - 5}
                fill="#B91C1C"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                45,0 °C (limiar crítico)
              </text>

              <polyline
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="1.6"
                points={synPolyline}
              />

              {SERIE_SINTETICA_200.map((p) => {
                if (p.picoInjetado) {
                  return (
                    <circle
                      key={p.indice}
                      cx={synX(p.indice)}
                      cy={synY(p.temperatura)}
                      r="4"
                      fill="#B91C1C"
                    />
                  );
                }
                if (p.indice >= 10 && (p.status === 'PICO' || p.status === 'LIMIAR_EXCEDIDO')) {
                  return (
                    <circle
                      key={p.indice}
                      cx={synX(p.indice)}
                      cy={synY(p.temperatura)}
                      r="3.2"
                      fill="#C2410C"
                    />
                  );
                }
                return null;
              })}

              <line
                x1={synX(activePoint.indice)}
                y1={synPadY}
                x2={synX(activePoint.indice)}
                y2={synH - synPadY}
                stroke="#0F172A"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={synX(activePoint.indice)}
                cy={synY(activePoint.temperatura)}
                r="5"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </svg>

            <div className="interactive-markers" role="group" aria-label="Pontos da série sintética">
              {SYNTHETIC_MARKERS.map((m) => (
                <button
                  key={m.idx}
                  type="button"
                  className={`marker-btn mono ${hoveredSyntheticIdx === m.idx ? 'is-active' : ''}`}
                  onClick={() => setHoveredSyntheticIdx(m.idx)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="chart-readout">
              <div className="chart-readout-row mono">
                <strong>Leitura #{activePoint.indice}</strong>
                <span>{activePoint.temperatura.toFixed(1).replace('.', ',')} °C</span>
                <span>
                  {activePoint.media !== null
                    ? `média ${activePoint.media.toFixed(2).replace('.', ',')} °C`
                    : 'sem base'}
                </span>
                <span>
                  {activePoint.zScore !== null
                    ? `z = ${activePoint.zScore.toFixed(2).replace('.', ',')}`
                    : 'z indisponível'}
                </span>
              </div>
              <div className="chart-readout-sub">
                <span>{describeSyntheticPoint(activePoint)}</span>
                <span className="mono">Status detector: {activePoint.status}</span>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* 6.2 H5: Uso de CPU do Proprio Processo */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">6.2 H5: Uso de CPU do Próprio Processo</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Tabela 5: Medições nos ensaios controlados e cegueira a terceiros
            </h3>
          </div>
          <span className="pill-state pill-refuted">Refutada</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Ambiente</th>
                <th>Fase</th>
                <th>Bateria (°C)</th>
                <th>Razão de frequência</th>
                <th>Teto</th>
                <th>Uso CPU (%)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {TABELA_5_MEDICOES.map((row) => (
                <tr key={`${row.ambiente}-${row.fase}`}>
                  <td>
                    <strong>{row.ambiente}</strong>
                  </td>
                  <td>{row.fase}</td>
                  <td className="mono">{row.bateriaC}</td>
                  <td className="mono">{row.razaoFrequencia}</td>
                  <td className="mono">{row.teto}</td>
                  <td className="mono">{row.usoCpuPct}</td>
                  <td className="mono">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid-2">
          <div className="hover-detail-box">
            <div className="metric-label">Escopo da amostra (Moto G60)</div>
            <p className="card-text">{RESULTADOS_ARTIGO.h5Controlados.notaMotoG60}</p>
          </div>
          <div className="hover-detail-box">
            <div className="metric-label">Por que H5 foi refutada</div>
            <p className="card-text">{RESULTADOS_ARTIGO.h5Controlados.resumo}</p>
          </div>
        </div>
      </article>

      {/* 6.3 H1 e H2: Temperatura da Bateria e Status Termico */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">6.3 H1 e H2: Temperatura da Bateria e Status Térmico</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Evidência principal no Galaxy S25 Ultra e sessão de 27 min no Galaxy S24 FE
            </h3>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className="pill-state pill-supported">H1: Apoiada (registros pontuais)</span>
            <span className="pill-state pill-partial">H2: Parcialmente apoiada</span>
          </div>
        </div>

        {/* DESTAQUE PRINCIPAL: 2 capturas do Galaxy S25 Ultra */}
        <div className="notice-box" style={{ backgroundColor: 'var(--bg-surface)' }}>
          <div className="panel-head" style={{ marginBottom: '12px' }}>
            <div>
              <span className="pill-state pill-supported mono" style={{ marginBottom: '6px' }}>
                Evidência principal de H1
              </span>
              <h4 className="card-title" style={{ marginBottom: 0 }}>
                Duas capturas no Samsung Galaxy S25 Ultra com bateria abaixo de 38,0 °C
              </h4>
            </div>
          </div>

          <div className="showcase-grid" style={{ alignItems: 'center' }}>
            <div className="stack-lg" style={{ gap: '12px' }}>
              <div className="hover-detail-box">
                <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                  <span>1. Captura preliminar</span>
                  <span className="pill-state pill-confirmed mono">Status térmico 2</span>
                </div>
                <p className="card-text">
                  Bateria a <strong className="mono">35,3 °C</strong> e uso de CPU em{' '}
                  <strong className="mono">98%</strong> durante mitigação reportada pelo Android.
                </p>
              </div>

              <div className="hover-detail-box">
                <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                  <span>2. Captura final (sem carregador)</span>
                  <span className="pill-state pill-confirmed mono">Status térmico 2</span>
                </div>
                <p className="card-text">
                  Bateria a <strong className="mono">34,5 °C</strong>, frequência e teto reduzidos a{' '}
                  <strong className="mono">2841 de 4473 MHz (64%)</strong> e uso de CPU em{' '}
                  <strong className="mono">98%</strong>.
                </p>
              </div>

              <p className="card-text">
                {RESULTADOS_ARTIGO.h1S25Ultra.conclusaoH1}
              </p>
            </div>

            <div className="phone-stage">
              <img
                src={assetPath('/images/apk-final-carga-confirmado-real.png')}
                alt="Captura final no Samsung Galaxy S25 Ultra sem carregador com status térmico 2, bateria a 34,5 °C e teto em 64%"
                className="phone-screen"
                style={{ maxWidth: '230px', maxHeight: '360px' }}
              />
              <div className="phone-caption">
                <div className="card-text mono" style={{ fontSize: '0.8rem' }}>
                  Galaxy S25 Ultra | 34,5 °C | Teto 64% | Status 2
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sessao de campo no Galaxy S24 FE: explicitamente INCONCLUSIVA para H1 */}
        <div className="notice-box-warn">
          <div className="panel-head" style={{ marginBottom: '8px' }}>
            <h4 className="card-title" style={{ marginBottom: 0 }}>
              Sessão de campo (Galaxy S24 FE, 27 min): inconclusiva para H1
            </h4>
            <span className="pill-state pill-warm mono">Inconclusiva para H1</span>
          </div>
          <p className="card-text" style={{ color: 'var(--text-primary)' }}>
            {s24.inconclusivaH1}
          </p>
        </div>

        <div className="grid-2">
          <div className="stack-lg" style={{ gap: '12px' }}>
            <div className="grid-2" style={{ gap: '10px' }}>
              <div className="hover-detail-box">
                <div className="metric-value">
                  <AnimatedNumber value={s24.amostras} /> amostras
                </div>
                <div className="metric-label">
                  {s24.duracao} ({s24.intervaloAlvo}, mediana {s24.intervaloMediano})
                </div>
                <p className="card-text">
                  {s24.falhasAmostragem} falhas; aparelho carregando; modo demo desativado; máximo
                  fixo {s24.freqMaxFixaMhz} MHz.
                </p>
              </div>
              <div className="hover-detail-box">
                <div className="metric-value">41,0 a 44,9 °C</div>
                <div className="metric-label">Média de {s24.mediaBateriaC}</div>
                <p className="card-text">
                  Status 3 em {s24.status3Qtd} ({s24.status3Pct}), status 2 em {s24.status2Qtd} (
                  {s24.status2Pct}) e status 1 em {s24.status1Qtd} ({s24.status1Pct}).
                </p>
              </div>
            </div>

            <div className="hover-detail-box">
              <div className="metric-label">Diagnósticos e sinais de mitigação</div>
              <ul className="list-clean">
                <li>
                  <span className="mono">THROTTLING_CONFIRMADO</span> em{' '}
                  <strong>
                    {s24.throttlingConfirmadoQtd} ({s24.throttlingConfirmadoPct})
                  </strong>{' '}
                  amostras; {s24.aquecendoFinaisDesc}.
                </li>
                <li>
                  Frequência corrente assumiu <strong>{s24.patamaresFreq} patamares</strong> distintos
                  entre {s24.faixaFreqMhz}.
                </li>
                <li>
                  Teto &lt; 90% em <strong>{s24.tetoAbaixo90Qtd} ({s24.tetoAbaixo90Pct})</strong>{' '}
                  amostras; uso de CPU &gt;= 70% em{' '}
                  <strong>
                    {s24.cpuAcima70Qtd} ({s24.cpuAcima70Pct})
                  </strong>
                  .
                </li>
              </ul>
            </div>
          </div>

          <div className="chart-interactive-wrap">
            <svg
              viewBox={`0 0 ${sesW} ${sesH}`}
              className="chart-svg"
              role="img"
              aria-label="Temperatura da bateria e status térmico durante sessão real de 27 minutos no Galaxy S24 FE"
              onMouseMove={handleSessionMove}
            >
              <line
                x1={sesPadX}
                y1={sesThreshold45Y}
                x2={sesW - sesPadX}
                y2={sesThreshold45Y}
                stroke="#B91C1C"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <text
                x={sesPadX + 4}
                y={Number(sesThreshold45Y) - 5}
                fill="#B91C1C"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                45,0 °C (limiar absoluto não atingido; máx. 44,9 °C)
              </text>

              {SESSAO_REAL_324.map((s, idx) => (
                <rect
                  key={s.indice}
                  x={sesX(idx)}
                  y={sesH - 11}
                  width={Math.max(1.5, (sesW - sesPadX * 2) / SESSAO_REAL_324.length)}
                  height="7"
                  fill={statusBandColor(s.statusTermico)}
                />
              ))}

              <polyline
                fill="none"
                stroke="#1D4ED8"
                strokeWidth="1.8"
                points={sesPolyline}
              />

              <line
                x1={sesX(hoveredSessionIdx)}
                y1={sesPadY}
                x2={sesX(hoveredSessionIdx)}
                y2={sesH - 13}
                stroke="#0F172A"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={sesX(hoveredSessionIdx)}
                cy={sesY(activeSample.temperatura)}
                r="5"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="2"
              />
            </svg>

            <div className="interactive-markers" role="group" aria-label="Pontos da sessão real">
              {SESSION_MARKERS.map((m) => (
                <button
                  key={m.idx}
                  type="button"
                  className={`marker-btn mono ${hoveredSessionIdx === m.idx ? 'is-active' : ''}`}
                  onClick={() => setHoveredSessionIdx(m.idx)}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="chart-readout">
              <div className="chart-readout-row mono">
                <strong>Amostra #{activeSample.indice}</strong>
                <span>{activeSample.minuto.toFixed(2).replace('.', ',')} min</span>
                <span>{activeSample.temperatura.toFixed(1).replace('.', ',')} °C</span>
                <span>
                  {activeSample.freqAtualMhz ?? '-'} / {activeSample.freqMaxMhz ?? '-'} MHz
                </span>
                <span>
                  Teto: {activeSample.tetoMhz ?? '-'} MHz
                  {activeCeilingPct !== null ? ` (${activeCeilingPct}%)` : ''}
                </span>
              </div>
              <div className="chart-readout-sub">
                <span>Status: {statusTermicoLabel(activeSample.statusTermico)}</span>
                <span className="mono">
                  Classificador: {activeSample.estado} (detector: {activeSample.avaliacaoDetector})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabela 6 completa: 7 linhas */}
        <div>
          <h4 className="card-title" style={{ marginBottom: '8px' }}>
            Tabela 6: Matrizes de confusão na sessão de campo (Galaxy S24 FE, 324 amostras)
          </h4>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Comparação</th>
                  <th style={{ textAlign: 'right' }}>VP</th>
                  <th style={{ textAlign: 'right' }}>FP</th>
                  <th style={{ textAlign: 'right' }}>FN</th>
                  <th style={{ textAlign: 'right' }}>VN</th>
                  <th style={{ textAlign: 'right' }}>Prec.</th>
                  <th style={{ textAlign: 'right' }}>Revoc.</th>
                  <th style={{ textAlign: 'right' }}>F1-score</th>
                  <th style={{ textAlign: 'right' }}>Taxa FP</th>
                </tr>
              </thead>
              <tbody>
                {TABELA_6_CAMPO.map((row) => (
                  <tr key={row.comparacao} className={row.circular ? 'row-highlight' : ''}>
                    <td>
                      <strong>{row.comparacao}</strong>
                      {row.circular && (
                        <span
                          className="pill-state pill-warm mono"
                          style={{ marginLeft: '8px', fontSize: '0.72rem' }}
                        >
                          Rótulo circular (322/322)
                        </span>
                      )}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.vp}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.fp}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.fn}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.vn}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.precisao}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.revocacao}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.f1Score}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>
                      {row.taxaFp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="hover-detail-box">
          <div className="metric-label">Análise de H2 (176/322 = 54,7%)</div>
          <p className="card-text">
            O status térmico &gt;= 2 coincidiu com teto &lt; 90% em 176 das 322 amostras (54,7%),
            enquanto em 146 amostras (45,3%) o sistema reportou status 2 ou 3 com teto &gt;= 90%.
            Somada à ressalva da documentação do ADPF de que alguns fabricantes retornam{' '}
            <span className="mono">THERMAL_STATUS_NONE</span> mesmo sob throttling real{' '}
            <CiteLink id="android_thermal_api" />, H2 recebe apoio parcial. Os índices de 100,0%
            em App vs. A refletem apenas a aplicação direta da Regra 2 (comparação circular por
            construção).
          </p>
        </div>
      </article>

      {/* 6.4 H3: Teto e Frequencia */}
      <article className="card-flat">
        <div className="panel-head">
          <div>
            <div className="mono conclusion-index">6.4 H3: Teto e Frequência</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Ocorrências exclusivas sob status térmico &gt;= 2 e limites do teste
            </h3>
          </div>
          <span className="pill-state pill-partial">Parcialmente apoiada</span>
        </div>

        <div className="grid-2">
          <div className="hover-detail-box">
            <div className="metric-label">Ocorrências observadas</div>
            <p className="card-text">
              Todas as <strong>176 ocorrências</strong> da Referência B (teto &lt; 90%) e as{' '}
              <strong>44 ocorrências</strong> da Referência C (frequência &lt; 70% com uso &gt;=
              70%) manifestaram-se exclusivamente quando o status térmico era &gt;= 2 (0 fora do
              status &gt;= 2 e 0 nos ensaios controlados).
            </p>
          </div>
          <div className="hover-detail-box">
            <div className="metric-label">Limitações estatísticas e de política</div>
            <p className="card-text">
              A sessão de campo contou com apenas <strong>2 amostras negativas</strong> (status &lt;
              2) e a precedência da Regra 2 mascarou as Regras 3 a 5. Além disso, o teto em{' '}
              <span className="mono">cpufreq</span> responde também a políticas não térmicas{' '}
              <CiteLink id="linux_cpufreq" /> e o governor <span className="mono">schedutil</span>{' '}
              oscila naturalmente <CiteLink id="kim2021" />.
            </p>
          </div>
        </div>
      </article>

      {/* Sintese: Tabela 7 completa + Custo Computacional */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">Síntese dos Resultados</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Tabela 7: Critérios, resultados e vereditos das hipóteses
            </h3>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Critério</th>
                <th>Resultado</th>
                <th>Veredito</th>
              </tr>
            </thead>
            <tbody>
              {HIPOTESES_ARTIGO.map((hip) => (
                <tr key={hip.id}>
                  <td className="mono">
                    <strong>{hip.id}</strong>
                  </td>
                  <td>{hip.criterioTabela}</td>
                  <td>{hip.resultadoTabela}</td>
                  <td>
                    <span className={verdictPillClass(hip.veredito)}>{hip.veredito}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid-2">
          <div className="hover-detail-box">
            <div className="metric-label">Custo computacional: O(N) com N = 10</div>
            <p className="card-text">
              O detector estatístico opera em complexidade <span className="mono">O(N)</span> sobre
              janela <span className="mono">N = 10</span> e dispensa treinamento prévio,
              contrastando com o zTT baseado em aprendizado por reforço profundo, que consome de{' '}
              <strong>45 a 150 mW</strong> e demanda de <strong>30 a 183 ms</strong> por decisão
              no Jetson TX2 <CiteLink id="kim2021" />.
            </p>
          </div>
          <div className="hover-detail-box">
            <div className="metric-label">Operação em campo sem acesso privilegiado</div>
            <p className="card-text">
              Diferentemente de estudos apoiados em instrumentação física externa ou acesso
              privilegiado ao kernel <CiteLink id="bhat2019" />, a solução operou continuamente por
              27 minutos sob throttling real utilizando apenas APIs públicas do Android.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
