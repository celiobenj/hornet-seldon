'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CAPTURAS_APP,
  IMPLEMENTACAO_DETALHES,
  TABELA_4_PROBLEMAS,
  type CapturaApp,
} from '@/content/artigo';
import { CiteLink } from '@/components/CiteLink';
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

      {/* Stack, telemetria, acessibilidade e testes */}
      <div className="grid-2">
        <article className="card-flat">
          <h3 className="card-title">Stack e telemetria pública</h3>
          <div className="grid-2" style={{ marginBottom: '12px' }}>
            {IMPLEMENTACAO_DETALHES.stack.map((s) => (
              <div key={s.item} className="device-mini-item">
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s.item}</div>
                <div className="mono" style={{ fontWeight: 600, fontSize: '0.86rem' }}>
                  {s.detalhe}
                </div>
              </div>
            ))}
          </div>

          <ul className="list-clean">
            <li>
              Bateria via <span className="mono">ACTION_BATTERY_CHANGED</span> (décimos de °C; 345 via adb = 34,5 °C){' '}
              <CiteLink id="android_batterymanager" />; <span className="mono">cpufreq/policyN</span> no cluster de
              maior máximo <CiteLink id="linux_cpufreq" />.
            </li>
            <li>
              CPU do processo via <span className="mono">Process.getElapsedCpuTime()</span> após{' '}
              <span className="mono">EACCES</span> em <span className="mono">/proc/stat</span>.
            </li>
            <li>
              Status via <span className="mono">getCurrentThermalStatus()</span> (API 29+){' '}
              <CiteLink id="android_powermanager" />; <span className="mono">getThermalHeadroom</span> descartado (
              <span className="mono">NaN</span> no Moto G60 abaixo de 10 s <CiteLink id="android_thermal_api" />).
            </li>
          </ul>
        </article>

        <article className="card-flat">
          <h3 className="card-title">Acessibilidade e cobertura de testes</h3>
          <ul className="list-clean" style={{ marginBottom: '14px' }}>
            <li>
              Estados comunicados por cor, rótulo e texto explicativo <CiteLink id="w3c_wcag_color" />; sinais
              bloqueados marcados como &ldquo;indisponível&rdquo; <CiteLink id="kay2016" />.
            </li>
            <li>
              Inclui gráficos das últimas 60 leituras, &ldquo;Simular pico&rdquo; (validado a 42,3 °C no POCO X8 Pro),
              estresse de 60 s, modo demonstração e exportação CSV.
            </li>
          </ul>

          <div className="device-mini-item">
            <div className="metric-value">
              <AnimatedNumber value={testes.total} /> testes unitários (0 falhas)
            </div>
            <p className="card-text" style={{ marginBottom: '8px' }}>
              {testes.resumo}
            </p>
            <div className="segmented-bar" role="group" aria-label="Distribuição dos 227 testes por módulo">
              <button
                type="button"
                className={`seg-btn seg-blue ${hoveredModule === 'core' ? 'is-focused' : ''}`}
                style={{ width: `${corePercent}%` }}
                onMouseEnter={() => setHoveredModule('core')}
                onFocus={() => setHoveredModule('core')}
                onClick={() => setHoveredModule('core')}
                aria-label={`Módulo core: ${testes.core} testes`}
              />
              <button
                type="button"
                className={`seg-btn seg-dark ${hoveredModule === 'app' ? 'is-focused' : ''}`}
                style={{ width: `${appPercent}%` }}
                onMouseEnter={() => setHoveredModule('app')}
                onFocus={() => setHoveredModule('app')}
                onClick={() => setHoveredModule('app')}
                aria-label={`Módulo app: ${testes.app} testes`}
              />
            </div>
            <div className="bar-scale mono">
              <span>core: {testes.core} ({corePercent}%)</span>
              <span>app: {testes.app} ({appPercent}%)</span>
              <span>inicial: {testes.inicial}</span>
            </div>
          </div>
        </article>
      </div>

      {/* Tabela 4 completa (7 linhas) */}
      <article className="card-flat">
        <div className="panel-head">
          <div>
            <h3 className="card-title">Tabela 4: Problemas nos ensaios controlados, efeito e correção</h3>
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
