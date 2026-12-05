'use client';

import { useRef, useState } from 'react';
import { TELAS_HERO_MOCKUP } from '@/content/fatos';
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

  return (
    <div className="hero-mockup-wrap" ref={containerRef}>
      <div className="phone-mockup-light">
        <div className="phone-mockup-speaker" aria-hidden="true" />
        <img
          src={assetPath(current.arquivo)}
          alt={`Tela do aplicativo no estado ${current.estadoTag}`}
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

      <p className="hero-mockup-caption">{current.resumo}</p>
    </div>
  );
}
