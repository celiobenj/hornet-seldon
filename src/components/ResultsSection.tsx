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
import { CiteList } from '@/components/CiteLink';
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
  if (point.status === 'SEM_BASE') return 'Aprendendo padrão (primeiras 10 leituras)';
  if (point.status === 'PICO' || point.status === 'LIMIAR_EXCEDIDO') return 'Alarme falso';
  return 'Leitura normal';
}

const SYNTHETIC_MARKERS = [
  { label: 'Início (#5)', idx: 5 },
  { label: 'Pico #40', idx: 40 },
  { label: 'Pico #80', idx: 80 },
  { label: 'Pico #120', idx: 120 },
  { label: 'Pico #150', idx: 150 },
  { label: 'Pico #180', idx: 180 },
];

const SESSION_MARKERS = [
  { label: 'Início (#1)', idx: 0 },
  { label: 'Teto reduzido (#2)', idx: 1 },
  { label: '44,9 °C (#165)', idx: 164 },
  { label: 'Alívio (#323)', idx: 322 },
  { label: 'Fim (#324)', idx: 323 },
];

const NOMES_COMPARACAO_TABELA_6: Record<string, string> = {
  'App vs. A (status >= 2, circular)': 'Aplicativo vs. Alerta do Android (Referência A)',
  'App vs. B (teto < 90%)': 'Aplicativo vs. Teto abaixo de 90% (Referência B)',
  'App vs. C (freq. < 70% e uso >= 70%)': 'Aplicativo vs. Uso alto com velocidade baixa (Ref. C)',
  'Detector estatístico vs. A': 'Só picos da bateria vs. Alerta do Android (Ref. A)',
  'Detector estatístico vs. B': 'Só picos da bateria vs. Teto abaixo de 90% (Ref. B)',
  'Limiar fixo (>= 40 °C) vs. A': 'Limite fixo de 40 °C vs. Alerta do Android (Ref. A)',
  'Limiar fixo (>= 40 °C) vs. B': 'Limite fixo de 40 °C vs. Teto abaixo de 90% (Ref. B)',
};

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
      {/* 1. Principal descoberta (H1): Galaxy S25 Ultra */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">Principal achado (H1)</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              A bateria sozinha engana: o celular já reduzia desempenho a 34,5 °C
            </h3>
          </div>
          <span className="pill-state pill-supported">Apoiada (registros pontuais)</span>
        </div>

        <div className="showcase-grid" style={{ alignItems: 'center' }}>
          <div className="stack-lg" style={{ gap: '12px' }}>
            <div className="hover-detail-box">
              <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                <span>1. Primeiro registro (Galaxy S25 Ultra)</span>
                <span className="pill-state pill-confirmed mono">Alerta Moderado (2)</span>
              </div>
              <p className="card-text">
                Bateria em <strong className="mono">35,3 °C</strong> e uso de CPU em{' '}
                <strong className="mono">98%</strong> no momento em que o Android já aplicava redução
                térmica.
              </p>
            </div>

            <div className="hover-detail-box">
              <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                <span>2. Captura final sem carregador (Galaxy S25 Ultra)</span>
                <span className="pill-state pill-confirmed mono">Alerta Moderado (2)</span>
              </div>
              <p className="card-text">
                Bateria em <strong className="mono">34,5 °C</strong>, com a velocidade máxima liberada
                cortada para <strong className="mono">64%</strong> (2841 de 4473 MHz) e CPU em{' '}
                <strong className="mono">98%</strong>.
              </p>
            </div>

            <p className="card-text">
              Nos dois episódios, a bateria ainda estava bem abaixo dos 38,0 °C, mostrando que olhar só
              para a temperatura da bateria deixaria o problema passar despercebido. Embora sejam
              registros pontuais sem gravação contínua em arquivo, eles confirmam a hipótese H1.
            </p>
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
                Galaxy S25 Ultra | 34,5 °C | Teto 64% | Alerta 2
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* 2. Detector de picos (H4) */}
      <article className="card-flat intro-card">
        <div className="stack-lg">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <div className="mono conclusion-index">Detector de picos (H4)</div>
              <h3 className="card-title" style={{ marginBottom: 0 }}>
                100% de acerto na série simulada e ajuste para o sensor real
              </h3>
            </div>
            <span className="pill-state pill-partial">Parcialmente apoiada</span>
          </div>

          <div className="grid-2">
            <div className="stack-lg" style={{ gap: '12px' }}>
              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="hover-detail-box">
                  <div className="metric-value">100,00%</div>
                  <div className="metric-label">Picos encontrados (5 de 5)</div>
                  <p className="card-text">
                    Em 200 leituras simuladas (semente 42, base 30,0 °C), detectou todos os 5 picos de
                    +6 °C.
                  </p>
                </div>
                <div className="hover-detail-box">
                  <div className="metric-value">2,70%</div>
                  <div className="metric-label">Alarmes falsos (5 em 185)</div>
                  <p className="card-text">
                    Ficou dentro da meta de até 5%, acima dos 0,135% teóricos porque a janela de 10
                    leituras é curta.
                  </p>
                </div>
              </div>

              <div className="hover-detail-box">
                <div className="metric-label">O que mudou no celular real (POCO X8 Pro)</div>
                <p className="card-text">
                  Em aparelho real, após leituras congeladas, um pequeno salto de 1,4 °C gerou um alarme
                  falso (índice 14). Após ajustar o aplicativo para exigir piso de 0,5 °C e subida mínima
                  de 2,0 °C, houve 0 alarmes falsos em 8 saltos reais de 1,2 °C a 1,4 °C (z máximo de
                  +2,84). Ressalva: não houve degraus de 2,0 °C ou mais na coleta de campo.
                </p>
              </div>
            </div>

            <div className="chart-interactive-wrap">
              <svg
                viewBox={`0 0 ${synW} ${synH}`}
                className="chart-svg"
                role="img"
                aria-label="Série simulada de 200 leituras com 5 picos e limite de 45 graus"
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
                  45,0 °C (limite de segurança)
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

              <div className="interactive-markers" role="group" aria-label="Pontos da série simulada">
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
                      : 'formando base'}
                  </span>
                  <span>
                    {activePoint.zScore !== null
                      ? `desvio z = ${activePoint.zScore.toFixed(2).replace('.', ',')}`
                      : 'em calibração'}
                  </span>
                </div>
                <div className="chart-readout-sub">
                  <span>{describeSyntheticPoint(activePoint)}</span>
                  <span className="mono">{activePoint.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="intro-card-source ref-footer">
          <span className="ref-footer-label mono">FONTE:</span>
          <CiteList ids={['leys2013', 'pires2026', 'etgar2023']} />
        </div>
      </article>

      {/* 3. Sessao real de 27 min (Galaxy S24 FE) + H2 e H3 */}
      <article className="card-flat intro-card">
        <div className="stack-lg">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <div className="mono conclusion-index">Sessão em uso contínuo (Galaxy S24 FE) | H2 e H3</div>
              <h3 className="card-title" style={{ marginBottom: 0 }}>
                27 minutos na tomada (324 leituras): por que o resultado foi inconclusivo para H1
              </h3>
            </div>
            <span className="pill-state pill-warm mono">Inconclusiva para H1</span>
          </div>

          <div className="notice-box-warn">
            <p className="card-text" style={{ color: 'var(--text-primary)' }}>
              O aparelho já começou quente e ligado ao carregador (41,0 °C a 44,9 °C, média de 43,64 °C),
              sem subidas bruscas. Como a temperatura subiu em rampa lenta, o detector de picos teve 0,0%
              de acerto; por outro lado, um alerta fixo em 40 °C dispararia o tempo todo por causa do
              calor do carregador.
            </p>
          </div>

          <div className="grid-2">
            <div className="stack-lg" style={{ gap: '12px' }}>
              <div className="grid-2" style={{ gap: '10px' }}>
                <div className="hover-detail-box">
                  <div className="metric-value">
                    <AnimatedNumber value={s24.amostras} /> leituras
                  </div>
                  <div className="metric-label">
                    {s24.duracao} (a cada {s24.intervaloAlvo}, mediana {s24.intervaloMediano})
                  </div>
                  <p className="card-text">
                    Zero falhas na gravação; carregando; máximo fixo em {s24.freqMaxFixaMhz} MHz;{' '}
                    {s24.patamaresFreq} velocidades diferentes ({s24.faixaFreqMhz}).
                  </p>
                </div>
                <div className="hover-detail-box">
                  <div className="metric-value">99,4% com alerta</div>
                  <div className="metric-label">322 de 324 amostras em throttling</div>
                  <p className="card-text">
                    Severo (3): {s24.status3Qtd} ({s24.status3Pct}) | Moderado (2): {s24.status2Qtd} (
                    {s24.status2Pct}) | Leve (1) só no final: {s24.status1Qtd} ({s24.status1Pct}, a 42,2 °C
                    e 41,0 °C).
                  </p>
                </div>
              </div>

              <div className="grid-2" style={{ gap: '10px' }}>
                <div className="hover-detail-box">
                  <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                    <span>H2: Alerta do Android vs. Teto</span>
                    <span className="pill-state pill-partial">Parcial</span>
                  </div>
                  <p className="card-text">
                    O teto caiu abaixo de 90% em <strong>176 de 322 (54,7%)</strong> leituras com alerta do
                    Android, mas ficou acima de 90% em outras 146 (45,3%). Como alguns celulares também
                    ocultam esse alerta, ele ajuda, mas não é absoluto.
                  </p>
                </div>
                <div className="hover-detail-box">
                  <div className="bar-compare-head" style={{ marginBottom: '4px' }}>
                    <span>H3: Corte de teto e CPU</span>
                    <span className="pill-state pill-partial">Parcial</span>
                  </div>
                  <p className="card-text">
                    Os 176 cortes de teto e os 44 casos de clock baixo com uso alto aconteceram apenas
                    durante o alerta térmico (0 fora). Porém, houve só <strong>2 leituras frias</strong>{' '}
                    no fim da sessão, o que limita a força do teste.
                  </p>
                </div>
              </div>
            </div>

            <div className="chart-interactive-wrap">
              <svg
                viewBox={`0 0 ${sesW} ${sesH}`}
                className="chart-svg"
                role="img"
                aria-label="Temperatura da bateria e alerta térmico durante 27 minutos no Galaxy S24 FE"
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
                  45,0 °C (não atingido; máximo foi 44,9 °C)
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
                  <span>Android: {statusTermicoLabel(activeSample.statusTermico)}</span>
                  <span className="mono">
                    App: {activeSample.estado} | Detector: {activeSample.avaliacaoDetector}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="card-title" style={{ marginBottom: '8px' }}>
              Comparação detalhada dos resultados na sessão de 27 minutos (324 leituras)
            </h4>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Comparação</th>
                    <th style={{ textAlign: 'right' }}>Acertos</th>
                    <th style={{ textAlign: 'right' }}>Alarmes falsos</th>
                    <th style={{ textAlign: 'right' }}>Perdidos</th>
                    <th style={{ textAlign: 'right' }}>Normais corretos</th>
                    <th style={{ textAlign: 'right' }}>Precisão</th>
                    <th style={{ textAlign: 'right' }}>Detecção</th>
                    <th style={{ textAlign: 'right' }}>F1</th>
                    <th style={{ textAlign: 'right' }}>Taxa erro</th>
                  </tr>
                </thead>
                <tbody>
                  {TABELA_6_CAMPO.map((row) => (
                    <tr key={row.comparacao} className={row.circular ? 'row-highlight' : ''}>
                      <td>
                        <strong>{NOMES_COMPARACAO_TABELA_6[row.comparacao] ?? row.comparacao}</strong>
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
              Em todas as 324 leituras: o teto ficou abaixo de 90% em 176 (54,3%) registros e o uso de CPU
              do aplicativo atingiu 70% ou mais em 121 (37,3%). A concordância de 100% contra a Referência
              A é circular porque a Regra 2 do app usa esse mesmo sinal do Android.
            </p>
          </div>
        </div>

        <div className="intro-card-source ref-footer">
          <span className="ref-footer-label mono">FONTE:</span>
          <CiteList ids={['android_thermal_api', 'linux_cpufreq', 'kim2021']} />
        </div>
      </article>

      {/* 4. Uso de CPU (H5) */}
      <article className="card-flat stack-lg">
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <div className="mono conclusion-index">Medição de CPU (H5)</div>
            <h3 className="card-title" style={{ marginBottom: 0 }}>
              Uso de CPU do aplicativo não mede jogos ou apps externos
            </h3>
          </div>
          <span className="pill-state pill-refuted">Refutada</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Aparelho / Ambiente</th>
                <th>Teste</th>
                <th>Bateria (°C)</th>
                <th>Velocidade relativa</th>
                <th>Teto liberado</th>
                <th>Uso de CPU (%)</th>
                <th>Alerta Android</th>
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
          O Moto G60 somou 86 amostras (49 em repouso, 35 em carga e 2 de recuperação). No emulador, o
          uso medido subiu de 0,04% a 0,34% (parado) para 93,29% a 98,31% sob carga própria. Porém,
          como o Android bloqueia o consumo global do sistema (/proc/stat), o medidor enxerga apenas o
          próprio aplicativo e fica cego ao esforço gerado por jogos em primeiro plano.
        </p>
      </article>

      {/* 5. Sintese (Tabela 7) */}
      <article className="card-flat intro-card">
        <div className="stack-lg">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <div>
              <div className="mono conclusion-index">Resumo geral</div>
              <h3 className="card-title" style={{ marginBottom: 0 }}>
                Vereditos das cinco hipóteses e leveza computacional
              </h3>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hipótese</th>
                  <th>Critério de aceitação</th>
                  <th>Resultado observado</th>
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
            O detector calcula em complexidade linear sobre apenas 10 leituras sem precisar de
            treinamento prévio, diferente de soluções de IA como o zTT, que consomem de 45 a 150 mW e
            levam de 30 a 183 ms por decisão. O aplicativo rodou por 27 minutos contínuos usando apenas
            recursos públicos do Android.
          </p>
        </div>

        <div className="intro-card-source ref-footer">
          <span className="ref-footer-label mono">FONTE:</span>
          <CiteList ids={['kim2021', 'bhat2019']} />
        </div>
      </article>
    </div>
  );
}
