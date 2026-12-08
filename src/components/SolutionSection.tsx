'use client';

import { useRef, useState } from 'react';
import {
  CAMADAS_ARQUITETURA,
  CENARIOS_SIMULADOR,
  DETECTOR_ESTATISTICO,
  REGRAS_CLASSIFICADOR,
  SINAIS_ANDROID,
  TRATAMENTO_SINAIS_AUSENTES,
} from '@/content/artigo';
import { CiteLink } from '@/components/CiteLink';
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

function pillClassForDetector(estado: string): string {
  switch (estado) {
    case 'NORMAL':
      return 'pill-state pill-normal';
    case 'SEM_BASE':
      return 'pill-state pill-unknown';
    case 'PICO':
      return 'pill-state pill-warm';
    case 'LIMIAR_EXCEDIDO':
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

const ARCH_GRAPH_NODES: Record<
  'android' | 'app' | 'core',
  { nome: string; papel: string; porta?: boolean }[]
> = {
  android: [
    { nome: 'Intent da bateria', papel: 'temp. e carregamento' },
    { nome: 'cpufreq no sysfs', papel: 'policyN/*_freq' },
    { nome: 'Process.getElapsedCpuTime', papel: 'processo do app' },
    { nome: 'PowerManager', papel: 'status térmico (API 29+)' },
  ],
  app: [
    { nome: 'Adaptadores de fonte', papel: 'Battery, Frequência, UsoCpu, StatusTermico' },
    { nome: 'TelemetriaAndroidSource', papel: 'adaptador composto e carregamento' },
    { nome: 'TelemetriaViewModel', papel: 'ciclo 5 s, histórico, demo e CSV' },
    { nome: 'Interface Jetpack Compose', papel: 'painel de sinais e gráficos' },
  ],
  core: [
    { nome: 'TemperatureSource / TelemetriaSource', papel: 'portas de saída', porta: true },
    { nome: 'AnomalyDetector / ThrottlingClassifier', papel: 'portas de entrada', porta: true },
    { nome: 'AmostraTelemetria', papel: 'sinais e carregamento' },
    { nome: 'BaselineDetector / ClassificadorThrottling', papel: 'janela, z-score e 7 regras' },
  ],
};

export function SolutionSection() {
  const [layerIdx, setLayerIdx] = useState<number>(2);
  const [signalIdx, setSignalIdx] = useState<number>(0);
  const [scenarioIdx, setScenarioIdx] = useState<number>(5);

  const layersRef = useRef<HTMLDivElement | null>(null);
  const signalsRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<HTMLDivElement | null>(null);

  useKeyboardGroup('arch-layers', layersRef, CAMADAS_ARQUITETURA.length, layerIdx, setLayerIdx);
  useKeyboardGroup('signals', signalsRef, SINAIS_ANDROID.length, signalIdx, setSignalIdx);
  useKeyboardGroup('rules-sim', simRef, CENARIOS_SIMULADOR.length, scenarioIdx, setScenarioIdx);

  const activeLayer = CAMADAS_ARQUITETURA[layerIdx] ?? CAMADAS_ARQUITETURA[0];
  const activeSignal = SINAIS_ANDROID[signalIdx] ?? SINAIS_ANDROID[0];
  const activeScenario = CENARIOS_SIMULADOR[scenarioIdx] ?? CENARIOS_SIMULADOR[0];

  return (
    <div className="stack-lg">
      {/* 3.1 Arquitetura Hexagonal */}
      <article className="card-flat" ref={layersRef}>
        <div className="panel-head">
          <div>
            <h3 className="card-title">Arquitetura hexagonal leve (módulos app e core)</h3>
            <p className="card-text">
              O módulo <span className="mono">app</span> depende do módulo <span className="mono">core</span> em
              Kotlin puro, nunca o contrário. Coleta contínua a cada 5 segundos.
            </p>
          </div>
        </div>

        <div className="arch-hex-grid" role="tablist" aria-label="Camadas da arquitetura hexagonal">
          {CAMADAS_ARQUITETURA.map((layer, index) => {
            const isSelected = index === layerIdx;
            const nodes = ARCH_GRAPH_NODES[layer.id];
            return (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`arch-hex-col ${isSelected ? 'is-selected' : ''}`}
                onClick={() => setLayerIdx(index)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', width: '100%' }}>
                  <span className="arch-node-title">{layer.titulo}</span>
                  <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    0{index + 1}
                  </span>
                </div>
                <span className="arch-node-sub">{layer.subtitulo}</span>

                <div className="arch-hex-nodes" style={{ width: '100%' }}>
                  {nodes.map((node) => (
                    <div
                      key={node.nome}
                      className={`arch-hex-node ${node.porta ? 'arch-hex-node-port' : ''}`}
                    >
                      <div className="mono" style={{ fontWeight: 600 }}>
                        {node.nome}
                      </div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.76rem' }}>{node.papel}</div>
                    </div>
                  ))}
                </div>
              </button>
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
              <div className="metric-label">Papel na arquitetura</div>
              <p className="card-text">{activeLayer.decisaoRelacionada}</p>
            </div>
          </div>
        </div>
      </article>

      {/* 3.2 Detector Estatístico */}
      <article className="card-flat">
        <div className="panel-head">
          <div>
            <h3 className="card-title">Detector estatístico da bateria</h3>
            <p className="card-text">
              Janela deslizante de <span className="mono">N = 10</span> leituras válidas com cinco verificações
              sequenciais.
            </p>
          </div>
        </div>

        <div className="equation-box" style={{ marginBottom: '14px' }}>
          <div className="equation-math" aria-label="Equação do z-score unilateral: z igual a x menos média dividido pelo máximo entre sigma e sigma mínimo">
            <span>z =</span>
            <span className="equation-frac">
              <span className="equation-num">x - μ</span>
              <span className="equation-den">max(σ, σ_min)</span>
            </span>
          </div>
          <div className="equation-meta">
            Parâmetros: k = 3,0 | T_lim = 45,0 °C | faixa [0,0; 60,0] °C | core 0,1 °C / 0,0 °C | app 0,5 °C / 2,0 °C
          </div>
        </div>

        <div className="checks-grid" style={{ marginBottom: '14px' }}>
          {DETECTOR_ESTATISTICO.verificacoes.map((v) => (
            <div key={v.passo} className="check-step-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                <span className="mono" style={{ fontWeight: 700, fontSize: '0.8rem' }}>
                  {v.passo}.
                </span>
                <span className={`${pillClassForDetector(v.estado)} mono`} style={{ fontSize: '0.7rem' }}>
                  {v.estado}
                </span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-primary)' }}>{v.condicao}</div>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                {v.entraNaJanela ? 'Entra na janela' : 'Fora da janela'}
              </div>
            </div>
          ))}
        </div>

        <div className="notice-box">
          <div className="metric-label">Premissas de projeto dos limiares térmicos</div>
          <p className="card-text">
            O limite de 45 °C vem do máximo recomendado para carregamento de íon-lítio <CiteLink id="bu410" /> e da
            redução pela metade da vida útil a 45 °C contínuos vs. 20 °C <CiteLink id="bu502" /> (ambas fontes
            técnicas sem revisão por pares). A faixa ótima de 15 °C a 35 °C e o teto operacional de 60 °C seguem a
            literatura revisada por pares <CiteLink id="alawi2025" /> <CiteLink id="ma2018" />.
          </p>
        </div>
      </article>

      {/* 3.3 Classificador por 7 regras (Tabela 2 + Simulador) */}
      <article className="card-flat" ref={simRef}>
        <div className="panel-head">
          <div>
            <h3 className="card-title">Classificador determinístico (Tabela 2 e simulador)</h3>
            <p className="card-text">
              Avalia as sete regras em ordem estrita sobre <span className="mono">r_freq = f_atual / f_max</span> e{' '}
              <span className="mono">r_teto = f_teto / f_max</span>. Regra 2 segue <span className="mono">MODERATE</span>{' '}
              <CiteLink id="android_powermanager" />; 38 °C, 40 °C, 0,90, 0,70 e 70% são heurísticas iniciais.
            </p>
          </div>
        </div>

        <div className="scenario-tabs" role="tablist" aria-label="Cenários do classificador de 7 regras">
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
              <span className={pillClassForState(activeScenario.estado)}>{activeScenario.rotuloTela}</span>
              <span className="mono sim-rule-tag">Regra {activeScenario.regraVencedora} venceu</span>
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
                    <div className="rule-cond mono">{regra.condicao}</div>
                    <div className="rule-desc">Motivo informa: {regra.motivoTabela}</div>
                  </div>
                  <span className={pillClassForState(regra.estado)}>{regra.rotuloTela}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </article>

      {/* 3.4 Sinais públicos e degradação */}
      <article className="card-flat" ref={signalsRef}>
        <div className="panel-head">
          <div>
            <h3 className="card-title">Quatro sinais lidos e tratamento de sinais ausentes</h3>
            <p className="card-text">{TRATAMENTO_SINAIS_AUSENTES}</p>
          </div>
        </div>

        <div className="signal-tabs" role="tablist" aria-label="Sinais públicos do Android">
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
      </article>
    </div>
  );
}
