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

  // Grafico 2: Sessao de campo real de 324 amostras no Galaxy S24 FE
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
      {/* 1. Destaque principal de H1: Galaxy S25 Ultra */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">H1: Evidência Principal (Galaxy S25 Ultra)</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Throttling confirmado pelo sistema com bateria abaixo de 38,0 °C
            </h3>
          </div>
          <span className="pill-state pill-supported">H1: Apoiada (registros pontuais)</span>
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

            <p className="card-text">{RESULTADOS_ARTIGO.h1S25Ultra.conclusaoH1}</p>
          </div>

          <div className="phone-stage">
            <img
              src={assetPath('/images/apk-final-carga-confirmado-real.png')}
              alt="Captura final no Samsung Galaxy S25 Ultra sem carregador com status térmico 2, bateria a 34,5 °C e teto em 64%"
              className="phone-screen"
              style={{ maxWidth: '220px', maxHeight: '350px' }}
            />
            <div className="phone-caption">
              <div className="card-text mono" style={{ fontSize: '0.8rem' }}>
                Galaxy S25 Ultra | 34,5 °C | Teto 64% | Status 2
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* 2. H4: Serie Sintetica e Recalibracao */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">H4: Detector Estatístico</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Série sintética (semente 42, 200 leituras) e ajuste no POCO X8 Pro
            </h3>
          </div>
          <span className="pill-state pill-partial">Parcialmente apoiada</span>
        </div>

        <div className="grid-2">
          <div className="stack-lg" style={{ gap: '12px' }}>
            <div className="grid-2" style={{ gap: '12px' }}>
              <div className="hover-detail-box">
                <div className="metric-value">100,00%</div>
                <div className="metric-label">Revocação (5 de 5 picos)</div>
                <p className="card-text">Base 30,0 °C, ruído 0,3 °C arr. 0,1 °C, picos +6 °C (40..180).</p>
              </div>
              <div className="hover-detail-box">
                <div className="metric-value">2,70%</div>
                <div className="metric-label">Falsos positivos (5 de 185)</div>
                <p className="card-text">
                  Acima de 0,135% teóricos pela janela N = 10 <CiteLink id="leys2013" />{' '}
                  <CiteLink id="pires2026" />.
                </p>
              </div>
            </div>

            <div className="hover-detail-box">
              <div className="metric-label">Recalibração no aparelho real</div>
              <p className="card-text">
                Com piso 0,1 °C no POCO X8 Pro, um degrau de 1,4 °C após leituras estagnadas gerou{' '}
                <span className="mono">z = 14</span> e falso <span className="mono">PICO</span>{' '}
                <CiteLink id="etgar2023" />. No perfil ajustado do app (piso 0,5 °C e salto mínimo
                2,0 °C), ocorreram 0 falsos positivos em 8 saltos entre 1,2 °C e 1,4 °C (
                <span className="mono">z_max = +2,84</span>; degraus &gt;= 2,0 °C não foram exercitados em campo).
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

              <polyline fill="none" stroke="#1D4ED8" strokeWidth="1.6" points={synPolyline} />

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

      {/* 3. Sessao de campo (Galaxy S24 FE) + Tabela 6 + H2 e H3 */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">Sessão de Campo (Galaxy S24 FE) | H2 e H3</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              27 minutos carregando (324 amostras): inconclusiva para H1
            </h3>
          </div>
          <span className="pill-state pill-warm mono">Inconclusiva para H1</span>
        </div>

        <div className="notice-box-warn">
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
                  {s24.falhasAmostragem} falhas; carregando; máx. fixo {s24.freqMaxFixaMhz} MHz;{' '}
                  {s24.patamaresFreq} patamares ({s24.faixaFreqMhz}).
                </p>
              </div>
              <div className="hover-detail-box">
                <div className="metric-value">41,0 a 44,9 °C</div>
                <div className="metric-label">Média {s24.mediaBateriaC}</div>
                <p className="card-text">
                  Status 3: {s24.status3Qtd} ({s24.status3Pct}) | Status 2: {s24.status2Qtd} (
                  {s24.status2Pct}) | Status 1: {s24.status1Qtd} ({s24.status1Pct}).
                </p>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '10px' }}>
              <div className="hover-detail-box">
                <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                  <span>H2: Status vs. Teto</span>
                  <span className="pill-state pill-partial">Parcial</span>
                </div>
                <p className="card-text">
                  Teto &lt; 90% em <strong>176 de 322 (54,7%)</strong> com status &gt;= 2; 146 (45,3%)
                  tiveram teto &gt;= 90%. ADPF alerta sobre <span className="mono">THERMAL_STATUS_NONE</span>{' '}
                  em alguns aparelhos <CiteLink id="android_thermal_api" />.
                </p>
              </div>
              <div className="hover-detail-box">
                <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                  <span>H3: Teto e CPU</span>
                  <span className="pill-state pill-partial">Parcial</span>
                </div>
                <p className="card-text">
                  176 ocorrências de Ref. B e 44 de Ref. C só com status &gt;= 2 (0 fora), mas com{' '}
                  <strong>2 amostras negativas</strong>, mascaramento pela Regra 2, políticas de{' '}
                  <span className="mono">cpufreq</span> <CiteLink id="linux_cpufreq" /> e{' '}
                  <span className="mono">schedutil</span> <CiteLink id="kim2021" />.
                </p>
              </div>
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

              <polyline fill="none" stroke="#1D4ED8" strokeWidth="1.8" points={sesPolyline} />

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

        <div>
          <h4 className="card-title" style={{ marginBottom: '8px' }}>
            Tabela 6: Matrizes de confusão na sessão de campo (324 amostras; THROTTLING_CONFIRMADO em 322 [99,4%], AQUECENDO em 2 [42,2 e 41,0 °C])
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
                          Circular (322/322)
                        </span>
                      )}
                    </td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.vp}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.fp}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.fn}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.vn}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.precisao}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.revocacao}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.f1Score}</td>
                    <td className="mono" style={{ textAlign: 'right' }}>{row.taxaFp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="card-text" style={{ marginTop: '8px', fontSize: '0.84rem' }}>
            Na sessão de 27 min, o teto caiu abaixo de 90% em 176 (54,3%) registros e o uso de CPU do app atingiu &gt;= 70% em 121 (37,3%).
          </p>
        </div>
      </article>

      {/* 4. H5: Ensaios Controlados (Tabela 5) */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">H5: Uso de CPU do Próprio Processo</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Tabela 5: Ensaios controlados (Moto G60, Emulador API 37 e POCO X8 Pro)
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
                  <td><strong>{row.ambiente}</strong></td>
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

        <p className="card-text">
          {RESULTADOS_ARTIGO.h5Controlados.notaMotoG60} {RESULTADOS_ARTIGO.h5Controlados.resumo}
        </p>
      </article>

      {/* 5. Sintese: Tabela 7 + Custo */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">Síntese dos Resultados</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Tabela 7: Vereditos das cinco hipóteses e custo computacional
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
                  <td className="mono"><strong>{hip.id}</strong></td>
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

        <p className="card-text">
          Custo computacional <span className="mono">O(N)</span> com <span className="mono">N = 10</span> e sem
          treinamento prévio, frente a 45 a 150 mW e 30 a 183 ms por decisão no zTT (Jetson TX2){' '}
          <CiteLink id="kim2021" />, operando por 27 minutos sem privilégios de kernel <CiteLink id="bhat2019" />.
        </p>
      </article>
    </div>
  );
}
