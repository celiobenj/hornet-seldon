'use client';

import { useEffect, useRef, useState } from 'react';
import { CAPTURAS_APP, POSICIONAMENTO_SOLUCOES, type CapturaApp } from '@/content/fatos';
import { assetPath } from '@/lib/paths';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

export function AppShowcase() {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [zoomed, setZoomed] = useState<CapturaApp | null>(null);
  const showcaseRef = useRef<HTMLDivElement | null>(null);

  useKeyboardGroup('app-showcase', showcaseRef, CAPTURAS_APP.length, selectedIdx, setSelectedIdx);

  const current = CAPTURAS_APP[selectedIdx] ?? CAPTURAS_APP[0];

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
      <div className="card-flat showcase-grid" ref={showcaseRef}>
        <div className="phone-stage">
          <button
            type="button"
            className="phone-zoom-trigger"
            onClick={() => setZoomed(current)}
            aria-label={`Ampliar tela: ${current.titulo}`}
          >
            <img
              src={assetPath(current.arquivo)}
              alt={current.titulo}
              className="phone-screen"
            />
          </button>
          <div className="phone-caption">
            <div className="showcase-item-head">
              <strong>{current.titulo}</strong>
              <span className="mono showcase-item-tag">{current.estadoTag}</span>
            </div>
            <p className="card-text">{current.legenda}</p>
          </div>
        </div>

        <div className="showcase-list" role="tablist" aria-label="Capturas reais do aplicativo">
          {CAPTURAS_APP.map((captura, index) => {
            const active = index === selectedIdx;
            return (
              <button
                key={captura.arquivo}
                type="button"
                role="tab"
                aria-selected={active}
                className={`showcase-item ${active ? 'is-selected' : ''}`}
                onClick={() => setSelectedIdx(index)}
              >
                <div className="showcase-item-head">
                  <span className="showcase-item-title">{captura.titulo}</span>
                  <span className="mono showcase-item-tag">{captura.estadoTag}</span>
                </div>
                <p className="card-text">{captura.legenda}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-flat">
        <div className="panel-head">
          <div>
            <h3 className="card-title">Comparação com ferramentas existentes</h3>
            <p className="card-text">
              Onde o Hornet se posiciona frente a APIs de desenvolvedor, ferramentas via cabo USB e testes de estresse.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Categoria</th>
                <th>Exemplos</th>
                <th>Requisito de acesso</th>
                <th>Monitoramento</th>
                <th>Público</th>
              </tr>
            </thead>
            <tbody>
              {POSICIONAMENTO_SOLUCOES.map((item) => {
                const isHornet = item.categoria === 'Hornet';
                return (
                  <tr key={item.categoria} className={isHornet ? 'row-highlight' : ''}>
                    <td>
                      <strong>{item.categoria}</strong>
                    </td>
                    <td>{item.exemplos}</td>
                    <td>
                      <span className={isHornet ? 'pill-state pill-confirmed' : 'cell-muted'}>
                        {item.acesso}
                      </span>
                    </td>
                    <td>{item.tempoReal}</td>
                    <td>
                      <strong>{item.publico}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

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
                <p className="card-text">{zoomed.legenda}</p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setZoomed(null)}
              >
                Fechar
              </button>
            </div>
            <img
              src={assetPath(zoomed.arquivo)}
              alt={zoomed.titulo}
              className="lightbox-img"
            />
          </div>
        </div>
      )}
    </div>
  );
}
