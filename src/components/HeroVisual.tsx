'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { TELAS_HERO_3D } from '@/content/fatos';
import { assetPath } from '@/lib/paths';
import { useKeyboardGroup } from '@/lib/keyboardGroups';

const LazyHeroPhoneScene = dynamic(
  () => import('./HeroPhoneScene').then((mod) => mod.HeroPhoneScene),
  {
    ssr: false,
  },
);

export function HeroVisual() {
  const [activeIndex, setActiveIndex] = useState<number>(3);
  const [canRender3D, setCanRender3D] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useKeyboardGroup(
    'hero-phone',
    containerRef,
    TELAS_HERO_3D.length,
    activeIndex,
    setActiveIndex,
  );

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setCanRender3D(false);
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      setCanRender3D(Boolean(gl));
    } catch {
      setCanRender3D(false);
    }
  }, []);

  const current = TELAS_HERO_3D[activeIndex] ?? TELAS_HERO_3D[0];

  return (
    <div className="hero-3d-frame" ref={containerRef}>
      <div className="hero-phone-tabs" role="tablist" aria-label="Estados do aplicativo no celular">
        {TELAS_HERO_3D.map((tela, idx) => {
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

      <div className="hero-3d-canvas">
        {canRender3D ? (
          <LazyHeroPhoneScene screenUrl={assetPath(current.arquivo)} />
        ) : (
          <div className="hero-phone-2d-wrap">
            <img
              src={assetPath(current.arquivo)}
              alt={`Tela real do aplicativo no estado ${current.estadoTag}`}
              className="hero-phone-2d-img"
            />
          </div>
        )}
      </div>

      <div className="hero-3d-footer-col">
        <div className="hero-3d-footer">
          <span className="hero-3d-title">{current.estadoTag}</span>
          <span className="mono hero-3d-meta">Tela real do app</span>
        </div>
        <p className="card-text">{current.resumo}</p>
      </div>
    </div>
  );
}
