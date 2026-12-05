'use client';

import { useState } from 'react';
import {
  CASO_REAL_TEMPERATURA,
  INTRODUCAO_BLOCOS,
  ITENS_A_PREENCHER_INTRO,
} from '@/content/fatos';

interface LimiarInfo {
  id: string;
  rotulo: string;
  valor: string;
  explicacao: string;
}

const LIMIARES_CASO_REAL: LimiarInfo[] = [
  {
    id: 'medida',
    rotulo: 'Bateria medida no caso real',
    valor: '35,3 °C',
    explicacao:
      'A bateria ainda estava abaixo dos dois limiares térmicos do app porque aquece mais devagar que o processador.',
  },
  {
    id: 'aquecendo',
    rotulo: 'Limiar inicial de aquecimento',
    valor: '38,0 °C',
    explicacao:
      'Valor provisório que ativa o estado Aquecendo e libera as regras que cruzam frequência e uso de CPU.',
  },
  {
    id: 'confirmacao',
    rotulo: 'Limiar de confirmação por teto',
    valor: '40,0 °C',
    explicacao:
      'Quando o teto de frequência cai abaixo de 90% e a bateria chega a 40 °C, o app confirma throttling.',
  },
  {
    id: 'critico',
    rotulo: 'Limiar absoluto de estresse',
    valor: '45,0 °C',
    explicacao:
      'Referência de segurança para células de íons de lítio; acima disso a vida útil em ciclos cai mais rápido.',
  },
];

export function IntroductionSection() {
  const [hoveredId, setHoveredId] = useState<string>('medida');
  const activeLimiar =
    LIMIARES_CASO_REAL.find((item) => item.id === hoveredId) ?? LIMIARES_CASO_REAL[0];

  return (
    <div className="stack-lg">
      <div className="grid-2">
        {INTRODUCAO_BLOCOS.map((bloco) => (
          <article key={bloco.titulo} className="card-flat intro-card">
            <div>
              <div className="mono intro-kpi">{bloco.dadoChave}</div>
              <h3 className="card-title">{bloco.titulo}</h3>
              <p className="card-text">{bloco.texto}</p>
            </div>
            <p className="intro-card-source mono">FONTE: {bloco.fonte}</p>
          </article>
        ))}
      </div>

      <div className="card-flat split-visual">
        <div>
          <h3 className="card-title">Atraso térmico observado em ensaio físico da equipe</h3>
          <p className="card-text" style={{ marginBottom: '12px' }}>
            {CASO_REAL_TEMPERATURA.resumo}
          </p>
          <div className="hover-detail-box">
            <div className="bar-compare-head">
              <span>{activeLimiar.rotulo}</span>
              <span className="mono">{activeLimiar.valor}</span>
            </div>
            <p className="card-text" style={{ marginTop: '4px' }}>
              {activeLimiar.explicacao}
            </p>
          </div>
        </div>

        <div className="bar-compare-list">
          <div className="bar-compare-row">
            <div className="bar-compare-head">
              <span>Bateria medida no ensaio físico</span>
              <span className="mono">{CASO_REAL_TEMPERATURA.temperaturaBateria}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill-blue" style={{ width: '58%' }} />
            </div>
            <div className="interactive-markers">
              {LIMIARES_CASO_REAL.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`marker-btn mono ${hoveredId === item.id ? 'is-active' : ''}`}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onFocus={() => setHoveredId(item.id)}
                  onClick={() => setHoveredId(item.id)}
                >
                  {item.valor}
                </button>
              ))}
            </div>
          </div>

          <div className="bar-compare-row">
            <div className="bar-compare-head">
              <span>Status térmico reportado pelo Android</span>
              <span className="pill-state pill-confirmed">{CASO_REAL_TEMPERATURA.estadoGerado}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill-red" style={{ width: '100%' }} />
            </div>
            <div className="bar-scale mono">
              <span>{CASO_REAL_TEMPERATURA.statusTermico}</span>
              <span>Redução ativa mesmo com bateria a 35,3 °C</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card-flat pending-box">
        <div className="panel-head">
          <h3 className="card-title">Pontos em aberto nesta contextualização</h3>
          <span className="pill-state pill-warm mono">A PREENCHER / CONFIRMAR</span>
        </div>
        <ul className="list-clean">
          {ITENS_A_PREENCHER_INTRO.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
