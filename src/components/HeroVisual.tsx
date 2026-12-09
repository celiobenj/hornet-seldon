'use client';

import { useRef, useState, type MouseEvent } from 'react';
import { TELAS_HERO_MOCKUP } from '@/content/artigo';
import { assetPath } from '@/lib/paths';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

export function HeroVisual() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);

  useKeyboardGroup(
    'hero-phone',
    containerRef,
    TELAS_HERO_MOCKUP.length,
    activeIndex,
    setActiveIndex,
  );

  const current = TELAS_HERO_MOCKUP[activeIndex] ?? TELAS_HERO_MOCKUP[0];
  const isReal = current.tipoCaptura === 'Captura real';

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 14).toFixed(2)),
      ry: Number((x * 14).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div className="hero-mockup-wrap" ref={containerRef}>
      <div
        className="phone-3d-stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="phone-mockup-dark"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="phone-mockup-speaker" aria-hidden="true" />
          <img
            src={assetPath(current.arquivo)}
            alt={`${current.tipoCaptura} no estado ${current.estadoTag}: ${current.resumo}`}
            className="phone-mockup-img"
          />
        </div>
      </div>

      <div className="hero-phone-tabs" role="tablist" aria-label="Estados do aplicativo">
        {TELAS_HERO_MOCKUP.map((tela, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={tela.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`hero-phone-tab ${active ? 'is-selected' : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              {tela.rotulo}
            </button>
          );
        })}
      </div>

      <div className="hero-mockup-caption">
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
          <span className={`pill-state ${isReal ? 'pill-normal' : 'pill-warm'}`}>
            {current.tipoCaptura}
          </span>
          <span className="pill-state pill-unknown mono">{current.dispositivo}</span>
        </div>
        <p style={{ margin: 0 }}>{current.resumo}</p>
      </div>
    </div>
  );
}
