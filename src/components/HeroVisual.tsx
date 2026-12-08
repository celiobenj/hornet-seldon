'use client';

import { useRef, useState } from 'react';
import { TELAS_HERO_MOCKUP } from '@/content/artigo';
import { assetPath } from '@/lib/paths';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

export function HeroVisual() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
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

  return (
    <div className="hero-mockup-wrap" ref={containerRef}>
      <div className="phone-mockup-light">
        <div className="phone-mockup-speaker" aria-hidden="true" />
        <img
          src={assetPath(current.arquivo)}
          alt={`${current.tipoCaptura} no estado ${current.estadoTag}: ${current.resumo}`}
          className="phone-mockup-img"
        />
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
