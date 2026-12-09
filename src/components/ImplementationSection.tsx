'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CAPTURAS_APP,
  IMPLEMENTACAO_DETALHES,
  TABELA_4_PROBLEMAS,
  type CapturaApp,
} from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';
import { AnimatedNumber } from '@/components/MotionPrimitives';
import { assetPath } from '@/lib/paths';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

export function ImplementationSection() {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [zoomed, setZoomed] = useState<CapturaApp | null>(null);
  const [hoveredModule, setHoveredModule] = useState<'core' | 'app'>('core');
  const showcaseRef = useRef<HTMLDivElement | null>(null);

  useKeyboardGroup('app-showcase', showcaseRef, CAPTURAS_APP.length, selectedIdx, setSelectedIdx);

  const current = CAPTURAS_APP[selectedIdx] ?? CAPTURAS_APP[0];
  const testes = IMPLEMENTACAO_DETALHES.testesAutomatizados;
  const corePercent = Math.round((testes.core / testes.total) * 100);
  const appPercent = 100 - corePercent;

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setZoomed(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed]);

  return (
    <div className="stack-lg">
      {/* Showcase interativo com Figura 2 e telas de demonstracao */}
      <div className="card-flat showcase-grid" ref={showcaseRef}>
        <div className="phone-stage">
          <button
            type="button"
            className="phone-zoom-trigger"
            onClick={() => setZoomed(current)}
            aria-label={`Ampliar captura: ${current.titulo}`}
          >
            <img src={assetPath(current.arquivo)} alt={current.titulo} className="phone-screen" />
          </button>
          <div className="phone-caption">
            <div className="showcase-item-head">
              <strong>{current.titulo}</strong>
              <span
                className={`pill-state ${
                  current.tipo === 'Captura real (interface final)' ? 'pill-normal' : 'pill-warm'
                }`}
              >
                {current.tipo}
              </span>
            </div>
            <p className="card-text" style={{ marginTop: '4px' }}>
              {current.legenda}
            </p>
          </div>
        </div>

        <div className="showcase-list" role="tablist" aria-label="Capturas da interface final e modo demonstração">
          {CAPTURAS_APP.map((captura, index) => {
            const active = index === selectedIdx;
            const isReal = captura.tipo === 'Captura real (interface final)';
            return (
              <button
                key={captura.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`showcase-item ${active ? 'is-selected' : ''}`}
                onClick={() => setSelectedIdx(index)}
              >
                <div className="showcase-item-head">
                  <span className="showcase-item-title">{captura.titulo}</span>
                  <span className={`pill-state ${isReal ? 'pill-normal' : 'pill-warm'}`} style={{ fontSize: '0.72rem' }}>
                    {captura.tipo}
                  </span>
                </div>
                <p className="card-text">{captura.legenda}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Acessibilidade e testes automatizados por CI */}
      <article className="card-flat intro-card">
        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div>
            <h3 className="card-title">Interface acessível e transparência</h3>
            <ul className="list-clean">
              <li>
                Cada diagnóstico é comunicado por cor, rótulo e frase explicativa, evitando depender
                apenas de diferenciação visual por cor.
              </li>
              <li>
                Sinais bloqueados aparecem como &ldquo;indisponível&rdquo; para tornar a incerteza
                visível ao usuário.
              </li>
              <li>
                Reúne histórico das últimas 60 leituras, indicador de alimentação, simulação de pico
                (validada a 42,3 °C no POCO X8 Pro), estresse de 60 s, modo demonstração e exportação CSV.
              </li>
            </ul>
          </div>

          <div className="device-mini-item">
            <div className="metric-value">
              <AnimatedNumber value={testes.total} /> testes automatizados em CI
            </div>
            <p className="card-text" style={{ marginBottom: '8px' }}>
              Todos os {testes.total} testes unitários ({testes.core} no núcleo e {testes.app} no
              aplicativo, ante {testes.inicial} na versão inicial) passam automaticamente via integração
              contínua (CI), com zero falhas ou omissões.
            </p>
            <div className="segmented-bar" role="group" aria-label="Distribuição dos 227 testes por módulo">
              <button
                type="button"
                className={`seg-btn seg-blue ${hoveredModule === 'core' ? 'is-focused' : ''}`}
                style={{ width: `${corePercent}%` }}
                onMouseEnter={() => setHoveredModule('core')}
                onFocus={() => setHoveredModule('core')}
                onClick={() => setHoveredModule('core')}
                aria-label={`Núcleo: ${testes.core} testes`}
              />
              <button
                type="button"
                className={`seg-btn seg-dark ${hoveredModule === 'app' ? 'is-focused' : ''}`}
                style={{ width: `${appPercent}%` }}
                onMouseEnter={() => setHoveredModule('app')}
                onFocus={() => setHoveredModule('app')}
                onClick={() => setHoveredModule('app')}
                aria-label={`Aplicativo: ${testes.app} testes`}
              />
            </div>
            <div className="bar-scale mono">
              <span>núcleo: {testes.core} ({corePercent}%)</span>
              <span>aplicativo: {testes.app} ({appPercent}%)</span>
              <span>versão inicial: {testes.inicial}</span>
            </div>
          </div>
        </div>

        <div className="intro-card-source ref-footer">
          <span className="ref-footer-label mono">FONTE:</span>
          <CiteList ids={['w3c_wcag_color', 'kay2016']} />
        </div>
      </article>

      {/* Tabela 4 completa (7 linhas) */}
      <article className="card-flat">
        <div className="panel-head">
          <div>
            <h3 className="card-title">Problemas encontrados nos testes em aparelhos e correções</h3>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Problema</th>
                <th>Efeito</th>
                <th>Correção</th>
              </tr>
            </thead>
            <tbody>
              {TABELA_4_PROBLEMAS.map((row) => (
                <tr key={row.problema}>
                  <td>{row.problema}</td>
                  <td>{row.efeito}</td>
                  <td>{row.correcao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      {zoomed && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={() => setZoomed(null)}
        >
          <div className="lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-head">
              <div>
                <h3 id="lightbox-title" className="card-title">
                  {zoomed.titulo}
                </h3>
                <p className="card-text">
                  {zoomed.tipo} | {zoomed.legenda}
                </p>
              </div>
              <button type="button" className="btn-secondary" onClick={() => setZoomed(null)}>
                Fechar
              </button>
            </div>
            <img src={assetPath(zoomed.arquivo)} alt={zoomed.titulo} className="lightbox-img" />
          </div>
        </div>
      )}
    </div>
  );
}
