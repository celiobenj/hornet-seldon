'use client';

import { useEffect, useState } from 'react';
import type { SectionMeta } from '@/content/sections';

interface NavbarProps {
  sections: SectionMeta[];
}

export function Navbar({ sections }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? 'abertura');
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(Math.round(ratio * 100));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    );

    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el) {
        observer.observe(el);
      }
    }

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      observer.disconnect();
    };
  }, [sections]);

  return (
    <header className="site-header">
      <div className="progress-track" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <nav className="nav-inner" aria-label="Navegação principal">
        <a href="#abertura" className="brand-link">
          <span>Hornet</span>
          <span className="brand-tag">Observabilidade térmica</span>
        </a>
        <ul className="nav-links">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="nav-link"
                aria-current={activeId === section.id ? 'true' : undefined}
              >
                {section.navLabel}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
