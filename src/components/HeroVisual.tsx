'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

function ThermalSvgFallback() {
  const rows = [0, 1, 2, 3, 4, 5, 6];
  return (
    <svg
      viewBox="0 0 420 280"
      className="hero-3d-fallback"
      role="img"
      aria-label="Representação geométrica de superfície térmica"
    >
      {rows.map((row) => {
        const baseY = 64 + row * 28;
        const isPeak = row === 2 || row === 3;
        const peakLift = row === 3 ? 34 : row === 2 ? 24 : 10;
        const d = `M 24 ${baseY} Q 130 ${baseY - 8} 210 ${baseY - peakLift} T 396 ${baseY}`;
        return (
          <path
            key={row}
            d={d}
            fill="none"
            stroke={isPeak ? '#B91C1C' : '#1D4ED8'}
            strokeWidth={isPeak ? '2.2' : '1.5'}
          />
        );
      })}
      <circle cx="210" cy="114" r="5" fill="#B91C1C" />
    </svg>
  );
}

const LazyHeroThermalScene = dynamic(
  () => import('./HeroThermalScene').then((mod) => mod.HeroThermalScene),
  {
    ssr: false,
    loading: () => <ThermalSvgFallback />,
  },
);

export function HeroVisual() {
  const [canRender3D, setCanRender3D] = useState<boolean>(false);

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

  return (
    <div className="hero-3d-frame">
      <div className="hero-3d-canvas">
        {canRender3D ? <LazyHeroThermalScene /> : <ThermalSvgFallback />}
      </div>
      <div className="hero-3d-footer">
        <span className="hero-3d-title">Superfície térmica</span>
        <span className="mono hero-3d-meta">Mova o cursor sobre a malha</span>
      </div>
    </div>
  );
}
