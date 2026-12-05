'use client';

import { useEffect, useState } from 'react';
import type { SectionMeta } from '@/content/sections';
import { FONTE_REPOSITORIO } from '@/content/fatos';
import { GitHubIcon } from '@/components/Icons';

interface NavbarProps {
  sections: SectionMeta[];
}

export function Navbar({ sections }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? 'abertura');
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    let rafId = 0;

    const syncScrollState = () => {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setProgress(0);
      } else {
        const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
        setProgress(Math.round(ratio * 100));
      }

      if (scrollTop < 40) {
        setActiveId(sections[0]?.id ?? 'abertura');
        return;
      }

      if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24) {
        setActiveId(sections[sections.length - 1]?.id ?? 'equipe');
        return;
      }

      const triggerY = 180;
      let current = sections[0]?.id ?? 'abertura';
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = section.id;
        }
      }
      setActiveId(current);
    };

    const onScrollOrResize = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncScrollState();
      });
    };

    syncScrollState();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [sections]);

  return (
    <header className="site-header">
      <div className="progress-track" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <nav className="nav-inner" aria-label="Navegação principal">
        <a
          href="#abertura"
          className="brand-link"
          onClick={() => setActiveId(sections[0]?.id ?? 'abertura')}
        >
          <span>Hornet</span>
          <span className="brand-tag">Observabilidade térmica</span>
        </a>

        <div className="nav-right">
          <ul className="nav-links">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="nav-link"
                  aria-current={activeId === section.id ? 'true' : undefined}
                  onClick={() => setActiveId(section.id)}
                >
                  {section.navLabel}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={FONTE_REPOSITORIO.repositorioUrl}
            target="_blank"
            rel="noreferrer"
            className="nav-repo-btn"
            aria-label="Abrir repositório do Hornet no GitHub em nova aba"
          >
            <GitHubIcon size={16} />
            <span>GitHub</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
