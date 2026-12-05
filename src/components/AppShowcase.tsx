'use client';

import { useEffect, useState } from 'react';
import { CAPTURAS_APP, POSICIONAMENTO_SOLUCOES, type CapturaApp } from '@/content/fatos';
import { assetPath } from '@/lib/paths';

export function AppShowcase() {
  const [zoomed, setZoomed] = useState<CapturaApp | null>(null);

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
      <div className="grid-3">
        {CAPTURAS_APP.map((captura) => (
          <figure key={captura.arquivo} className="gallery-card">
            <button
              type="button"
              className="gallery-zoom-btn"
              onClick={() => setZoomed(captura)}
              aria-label={`Ampliar captura: ${captura.titulo}`}
            >
              <img
                src={assetPath(captura.arquivo)}
                alt={captura.titulo}
                className="gallery-img"
              />
            </button>
            <figcaption className="gallery-caption">
              <div className="showcase-item-head">
                <strong className="showcase-item-title">{captura.titulo}</strong>
                <span className="mono showcase-item-tag">{captura.estadoTag}</span>
              </div>
              <p className="card-text">{captura.legenda}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Exemplos</th>
              <th>Acesso</th>
              <th>Tempo real</th>
              <th>Público</th>
            </tr>
          </thead>
          <tbody>
            {POSICIONAMENTO_SOLUCOES.map((item) => (
              <tr key={item.categoria} className={item.categoria === 'Hornet' ? 'row-highlight' : ''}>
                <td>
                  <strong>{item.categoria}</strong>
                </td>
                <td>{item.exemplos}</td>
                <td>{item.acesso}</td>
                <td>{item.tempoReal}</td>
                <td>{item.publico}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
