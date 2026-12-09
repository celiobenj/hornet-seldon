'use client';

import { useRef, useState } from 'react';
import { TRATAMENTO_SINAIS_AUSENTES } from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

interface CamadaSimples {
  id: 'android' | 'app' | 'core';
  titulo: string;
  subtitulo: string;
  itens: string[];
  motivo: string;
}

const CAMADAS_SIMPLES: CamadaSimples[] = [
  {
    id: 'android',
    titulo: 'Sensores do Android',
    subtitulo: 'Leitura direta sem root',
    itens: [
      'Temperatura e estado de carregamento da bateria',
      'Velocidade atual e teto máximo liberado para o processador',
      'Uso de CPU do próprio aplicativo e alerta térmico oficial do Android',
    ],
    motivo:
      'Utiliza apenas interfaces públicas do sistema operacional, dispensando cabo USB ou permissões especiais.',
  },
  {
    id: 'app',
    titulo: 'Aplicativo',
    subtitulo: 'Coleta e tela no celular',
    itens: [
      'Reúne as quatro leituras em um ciclo automático a cada 5 segundos',
      'Exige pelo menos 2,0 °C de subida e piso de 0,5 °C no celular para evitar alarmes falsos',
      'Exibe estado, explicação em texto claro, gráficos e exportação em CSV',
    ],
    motivo:
      'Isola o acesso ao Android da lógica de decisão e sinaliza claramente quando algum sensor está bloqueado.',
  },
  {
    id: 'core',
    titulo: 'Núcleo de regras',
    subtitulo: 'Cálculo e diagnóstico',
    itens: [
      'Acompanha as últimas 10 leituras da bateria para perceber picos repentinos',
      'Avalia sete regras em ordem fixa para classificar o estado térmico',
      'Funciona separado do Android, pronto para testes rápidos e futura comparação com IA',
    ],
    motivo:
      'Manter as regras separadas da interface permite validar tudo rapidamente e trocar o motor no futuro.',
  },
];

const PASSOS_DETECTOR = [
  {
    passo: 1,
    titulo: 'Leitura inválida',
    badge: 'Erro de sensor',
    badgeClass: 'pill-state pill-unknown',
    descricao: 'Temperatura abaixo de 0 °C ou acima de 60 °C é descartada para evitar avisos errados.',
    base: 'Descartada',
  },
  {
    passo: 2,
    titulo: 'Limite crítico',
    badge: '45,0 °C ou mais',
    badgeClass: 'pill-state pill-confirmed',
    descricao: 'Atingindo 45,0 °C, o aviso dispara na hora sem depender do histórico recente.',
    base: 'Não altera a média',
  },
  {
    passo: 3,
    titulo: 'Aprendendo o padrão',
    badge: 'Primeiras 10 leituras',
    badgeClass: 'pill-state pill-unknown',
    descricao: 'Nos primeiros ciclos, o detector apenas aprende a temperatura normal do aparelho.',
    base: 'Forma a média inicial',
  },
  {
    passo: 4,
    titulo: 'Pico súbito de calor',
    badge: 'Subida brusca',
    badgeClass: 'pill-state pill-warm',
    descricao:
      'Se a temperatura saltar muito acima da média recente (mais de 3 desvios padrão e pelo menos 2,0 °C no aplicativo), marca pico.',
    base: 'Não altera a média',
  },
  {
    passo: 5,
    titulo: 'Comportamento normal',
    badge: 'Estável',
    badgeClass: 'pill-state pill-normal',
    descricao: 'Qualquer outra leitura válida atualiza a janela com as últimas 10 temperaturas normais.',
    base: 'Atualiza a média',
  },
];

interface RegraSimples {
  ordem: number;
  condicao: string;
  estado: 'INDETERMINADO' | 'THROTTLING_CONFIRMADO' | 'THROTTLING_PROVAVEL' | 'AQUECENDO' | 'NORMAL';
  rotuloTela: string;
  informa: string;
}

const REGRAS_SIMPLES: RegraSimples[] = [
  {
    ordem: 1,
    condicao: 'Temperatura da bateria ausente ou fora de 0 °C a 60 °C',
    estado: 'INDETERMINADO',
    rotuloTela: 'Dados insuficientes',
    informa: 'Leitura inválida, sem diagnóstico',
  },
  {
    ordem: 2,
    condicao: 'O próprio Android emite alerta térmico Moderado (nível 2 ou maior)',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    informa: 'Nível térmico oficial do sistema',
  },
  {
    ordem: 3,
    condicao: 'Teto do processador abaixo de 90% e bateria a 40,0 °C ou mais',
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    informa: 'Corte de teto somado à bateria quente',
  },
  {
    ordem: 4,
    condicao: 'Teto do processador abaixo de 90% e bateria a 38,0 °C ou mais',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    informa: 'Corte de teto no início do aquecimento',
  },
  {
    ordem: 5,
    condicao: 'Uso do app em 70%+, velocidade abaixo de 70% e bateria a 38,0 °C+',
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    informa: 'App exigindo CPU com clock já reduzido',
  },
  {
    ordem: 6,
    condicao: 'Pico rápido de calor, bateria a 45,0 °C+ ou bateria a 38,0 °C+',
    estado: 'AQUECENDO',
    rotuloTela: 'Aquecendo',
    informa: 'Subida brusca ou entrada na faixa de atenção',
  },
  {
    ordem: 7,
    condicao: 'Nenhuma das condições anteriores foi atendida',
    estado: 'NORMAL',
    rotuloTela: 'Normal',
    informa: 'Sinais compatíveis com operação normal',
  },
];

const CENARIOS_SIMPLES = [
  {
    id: 'normal',
    aba: 'Uso normal',
    regraVencedora: 7,
    estado: 'NORMAL',
    rotuloTela: 'Normal',
    motivo: 'Nenhum sinal indica aquecimento ou redução de velocidade.',
    temperatura: '35,0 °C',
    detector: 'Normal',
    velocidade: '1000 de 2000 MHz (50%)',
    teto: '2000 MHz (100%)',
    usoCpu: '10%',
    statusTermico: 'Nenhum (0)',
  },
  {
    id: 'pico',
    aba: 'Subida rápida',
    regraVencedora: 6,
    estado: 'AQUECENDO',
    rotuloTela: 'Aquecendo',
    motivo: 'Subida súbita detectada na bateria a 36,0 °C.',
    temperatura: '36,0 °C',
    detector: 'Pico repentino',
    velocidade: 'indisponível',
    teto: 'indisponível',
    usoCpu: 'indisponível',
    statusTermico: 'indisponível',
  },
  {
    id: 'teto-provavel',
    aba: 'Teto reduzido (38 °C)',
    regraVencedora: 4,
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    motivo: 'Teto limitado a 89% do máximo com bateria a 38,0 °C.',
    temperatura: '38,0 °C',
    detector: 'Normal',
    velocidade: 'indisponível',
    teto: '1780 de 2000 MHz (89%)',
    usoCpu: 'indisponível',
    statusTermico: 'Nenhum (0)',
  },
  {
    id: 'uso-freq',
    aba: 'App pesado e clock baixo',
    regraVencedora: 5,
    estado: 'THROTTLING_PROVAVEL',
    rotuloTela: 'Throttling provável',
    motivo: 'Uso de CPU em 85%, velocidade em 60% e bateria a 38,5 °C.',
    temperatura: '38,5 °C',
    detector: 'Normal',
    velocidade: '1200 de 2000 MHz (60%)',
    teto: 'indisponível',
    usoCpu: '85%',
    statusTermico: 'Leve (1)',
  },
  {
    id: 'teto-confirmado',
    aba: 'Teto reduzido (40 °C)',
    regraVencedora: 3,
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    motivo: 'Teto limitado a 80% do máximo e bateria a 40,2 °C.',
    temperatura: '40,2 °C',
    detector: 'Normal',
    velocidade: '1500 de 2000 MHz (75%)',
    teto: '1600 de 2000 MHz (80%)',
    usoCpu: '40%',
    statusTermico: 'Leve (1)',
  },
  {
    id: 'status-2',
    aba: 'Alerta do Android (34,5 °C)',
    regraVencedora: 2,
    estado: 'THROTTLING_CONFIRMADO',
    rotuloTela: 'Throttling confirmado',
    motivo: 'O sistema operacional reportou nível Moderado (2), mesmo com a bateria a 34,5 °C.',
    temperatura: '34,5 °C',
    detector: 'Normal',
    velocidade: '2841 de 4473 MHz (64%)',
    teto: '2841 de 4473 MHz (64%)',
    usoCpu: '98%',
    statusTermico: 'Moderado (2)',
  },
  {
    id: 'invalida',
    aba: 'Erro de leitura',
    regraVencedora: 1,
    estado: 'INDETERMINADO',
    rotuloTela: 'Dados insuficientes',
    motivo: 'Temperatura de 61,0 °C está fora da faixa válida (0 °C a 60 °C).',
    temperatura: '61,0 °C',
    detector: 'Inválida',
    velocidade: '1000 de 2000 MHz (50%)',
    teto: '1600 de 2000 MHz (80%)',
    usoCpu: '90%',
    statusTermico: 'Desligamento (6)',
  },
];

interface SinalSimples {
  id: 'bateria' | 'frequencia' | 'cpu' | 'termico';
  nome: string;
  papel: string;
  quandoFalta: string;
}

const SINAIS_SIMPLES: SinalSimples[] = [
  {
    id: 'bateria',
    nome: 'Temperatura da bateria',
    papel: 'Único sinal obrigatório; faixa válida considerada entre 0,0 °C e 60,0 °C.',
    quandoFalta: 'Leitura ausente ou fora dessa faixa gera o estado Dados insuficientes.',
  },
  {
    id: 'frequencia',
    nome: 'Velocidade e teto do chip',
    papel: 'Compara a frequência atual e o teto permitido com o máximo do grupo mais rápido.',
    quandoFalta: 'Se o fabricante bloquear o teto, as regras de teto são ignoradas com aviso na tela.',
  },
  {
    id: 'cpu',
    nome: 'Uso de CPU deste aplicativo',
    papel: 'Mede quanto processamento o próprio aplicativo consome quando a carga global é bloqueada.',
    quandoFalta: 'Na ausência dessa leitura, apenas a regra de carga elevada de CPU é desativada.',
  },
  {
    id: 'termico',
    nome: 'Status térmico do Android',
    papel: 'Alerta oficial do sistema (a partir do Android 10); nível Moderado (2) indica redução ativa.',
    quandoFalta: 'Em aparelhos mais antigos ou sem suporte, aparece indisponível e segue para as demais regras.',
  },
];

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

export function SolutionSection() {
  const [layerIdx, setLayerIdx] = useState<number>(2);
  const [signalIdx, setSignalIdx] = useState<number>(0);
  const [scenarioIdx, setScenarioIdx] = useState<number>(5);

  const layersRef = useRef<HTMLElement | null>(null);
  const signalsRef = useRef<HTMLElement | null>(null);
  const simRef = useRef<HTMLElement | null>(null);

  useKeyboardGroup('arch-layers', layersRef, CAMADAS_SIMPLES.length, layerIdx, setLayerIdx);
  useKeyboardGroup('signals', signalsRef, SINAIS_SIMPLES.length, signalIdx, setSignalIdx);
  useKeyboardGroup('rules-sim', simRef, CENARIOS_SIMPLES.length, scenarioIdx, setScenarioIdx);

  const activeLayer = CAMADAS_SIMPLES[layerIdx] ?? CAMADAS_SIMPLES[0];
  const activeSignal = SINAIS_SIMPLES[signalIdx] ?? SINAIS_SIMPLES[0];
  const activeScenario = CENARIOS_SIMPLES[scenarioIdx] ?? CENARIOS_SIMPLES[0];

  return (
    <div className="stack-lg">
      {/* Arquitetura simplificada em 3 blocos */}
      <article className="card-flat" ref={layersRef}>
        <div className="panel-head">
          <div>
            <h3 className="card-title">Como o aplicativo está organizado</h3>
            <p className="card-text">
              Separação em três blocos simples: a interface e os sensores dependem do núcleo de regras,
              nunca o contrário.
            </p>
          </div>
        </div>

        <div className="arch-flow" role="tablist" aria-label="Camadas da arquitetura">
          {CAMADAS_SIMPLES.map((layer, index) => {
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
                {index < CAMADAS_SIMPLES.length - 1 && (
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
              <p className="card-text">{activeLayer.motivo}</p>
            </div>
          </div>
        </div>
      </article>

      {/* Detector de aquecimento na bateria em linguagem simples */}
      <article className="card-flat intro-card">
        <div>
          <div className="panel-head">
            <div>
              <h3 className="card-title">Detector de aquecimento na bateria</h3>
              <p className="card-text">
                Cada nova medição da bateria é comparada com a média das últimas 10 leituras normais do
                próprio aparelho para detectar subidas bruscas ou temperatura perigosa.
              </p>
            </div>
          </div>

          <div className="checks-grid" style={{ marginBottom: '14px' }}>
            {PASSOS_DETECTOR.map((item) => (
              <div key={item.passo} className="check-step-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                  <span className="mono" style={{ fontWeight: 700, fontSize: '0.8rem' }}>
                    {item.passo}. {item.titulo}
                  </span>
                </div>
                <div>
                  <span className={item.badgeClass} style={{ fontSize: '0.72rem' }}>
                    {item.badge}
                  </span>
                </div>
                <p className="card-text" style={{ fontSize: '0.8rem' }}>
                  {item.descricao}
                </p>
                <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                  {item.base}
                </div>
              </div>
            ))}
          </div>

          <p className="card-text">
            <strong>Por que escolhemos 45 °C e 60 °C?</strong> Na documentação de baterias, 45 °C é o
            limite máximo recomendado para carregar células de íon-lítio (trabalhar continuamente a 45 °C
            reduz a vida útil pela metade em comparação a 20 °C). Na literatura científica, a faixa ideal
            vai de 15 °C a 35 °C, e 60 °C marca o limite máximo seguro de operação.
          </p>
        </div>

        <div className="intro-card-source ref-footer">
          <span className="ref-footer-label mono">FONTE:</span>
          <CiteList ids={['bu410', 'bu502', 'alawi2025', 'ma2018']} />
        </div>
      </article>

      {/* Classificador por 7 regras + Simulador com glossario simples */}
      <article className="card-flat intro-card" ref={simRef}>
        <div>
          <div className="panel-head">
            <div>
              <h3 className="card-title">Classificador de sete regras e simulador</h3>
              <p className="card-text">
                O aplicativo testa sete condições nesta ordem e mostra o motivo pela primeira regra
                atendida.
              </p>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: '16px' }}>
            <div className="device-mini-item">
              <div className="metric-label">O que é teto de frequência?</div>
              <p className="card-text" style={{ fontSize: '0.84rem' }}>
                É o limite máximo de velocidade que o sistema libera para o processador naquele momento.
                Quando cai abaixo de 90% do máximo, o celular já está segurando o chip.
              </p>
            </div>
            <div className="device-mini-item">
              <div className="metric-label">O que é velocidade atual?</div>
              <p className="card-text" style={{ fontSize: '0.84rem' }}>
                É a frequência em que o processador está rodando no instante da leitura. Abaixo de 70%
                enquanto o uso está alto indica perda de fôlego.
              </p>
            </div>
            <div className="device-mini-item">
              <div className="metric-label">O que são as premissas de corte?</div>
              <p className="card-text" style={{ fontSize: '0.84rem' }}>
                O nível Moderado (2) segue a documentação oficial do Android. Já 38 °C, 40 °C, 90% de teto
                e 70% de uso são pontos de partida práticos definidos pela equipe.
              </p>
            </div>
          </div>

          <div className="scenario-tabs" role="tablist" aria-label="Cenários do simulador">
            {CENARIOS_SIMPLES.map((cenario, idx) => {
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
                  {cenario.aba}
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
                  <dt>Bateria</dt>
                  <dd className="mono">{activeScenario.temperatura}</dd>
                </div>
                <div>
                  <dt>Detector</dt>
                  <dd className="mono">{activeScenario.detector}</dd>
                </div>
                <div>
                  <dt>Velocidade atual</dt>
                  <dd className="mono">{activeScenario.velocidade}</dd>
                </div>
                <div>
                  <dt>Teto permitido</dt>
                  <dd className="mono">{activeScenario.teto}</dd>
                </div>
                <div>
                  <dt>Uso de CPU (app)</dt>
                  <dd className="mono">{activeScenario.usoCpu}</dd>
                </div>
                <div>
                  <dt>Alerta do Android</dt>
                  <dd className="mono">{activeScenario.statusTermico}</dd>
                </div>
              </dl>
            </div>

            <ol className="rules-ladder">
              {REGRAS_SIMPLES.map((regra) => {
                const matched = regra.ordem === activeScenario.regraVencedora;
                return (
                  <li key={regra.ordem} className={`rule-step ${matched ? 'is-matched' : ''}`}>
                    <span className="mono rule-num">{regra.ordem}</span>
                    <div className="rule-body">
                      <div className="rule-cond">{regra.condicao}</div>
                      <div className="rule-desc">Motivo: {regra.informa}</div>
                    </div>
                    <span className={pillClassForState(regra.estado)}>{regra.rotuloTela}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="intro-card-source ref-footer">
          <span className="ref-footer-label mono">FONTE:</span>
          <CiteList ids={['android_powermanager', 'aosp_thermal', 'alawi2025', 'ma2018']} />
        </div>
      </article>

      {/* Sinais lidos e sinais ausentes */}
      <article className="card-flat" ref={signalsRef}>
        <div className="panel-head">
          <div>
            <h3 className="card-title">Quatro sinais lidos e funcionamento sem todos os sensores</h3>
            <p className="card-text">{TRATAMENTO_SINAIS_AUSENTES}</p>
          </div>
        </div>

        <div className="signal-tabs" role="tablist" aria-label="Sinais públicos do Android">
          {SINAIS_SIMPLES.map((sinal, idx) => {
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
          <p className="card-text" style={{ marginBottom: '6px' }}>
            <strong>O que acompanha:</strong> {activeSignal.papel}
          </p>
          <p className="card-text">
            <strong>Quando falta:</strong> {activeSignal.quandoFalta}
          </p>
        </div>
      </article>
    </div>
  );
}
