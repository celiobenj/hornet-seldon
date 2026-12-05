'use client';

import { useState } from 'react';
import { CAPTURAS_APP, POSICIONAMENTO_SOLUCOES } from '@/content/fatos';
import { assetPath } from '@/lib/paths';

export function AppShowcase() {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const current = CAPTURAS_APP[selectedIdx] ?? CAPTURAS_APP[0];

  return (
    <div className="stack-lg">
      <div className="card-flat showcase-grid">
        <div className="phone-stage">
          <img
            src={assetPath(current.arquivo)}
            alt={current.titulo}
            className="phone-screen"
          />
          <div className="phone-caption">
            <strong>{current.titulo}</strong>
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
    </div>
  );
}
