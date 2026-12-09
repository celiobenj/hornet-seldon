'use client';

import { useEffect, useState } from 'react';
import type { SectionMeta } from '@/content/sections';
import { FONTE_REPOSITORIO } from '@/content/artigo';
import { GitHubIcon } from '@/components/Icons';

interface NavbarProps {
  sections: SectionMeta[];
}

export function Navbar({ sections }: NavbarProps) {
  const navSections = sections.filter((section) => section.showInNav !== false);
  const [activeId, setActiveId] = useState<string>(navSections[0]?.id ?? 'abertura');
  const [progress, setProgress] = useState<number>(0);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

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
        setActiveId(navSections[0]?.id ?? 'abertura');
        return;
      }

      if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24) {
        setActiveId(navSections[navSections.length - 1]?.id ?? 'conclusao');
        return;
      }

      const triggerY = 180;
      let current = navSections[0]?.id ?? 'abertura';
      for (const section of navSections) {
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

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="progress-track" aria-hidden="true">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
      <nav className="nav-inner" aria-label="Navegação principal">
        <a
          href="#abertura"
          className="brand-link"
          onClick={() => {
            setActiveId(sections[0]?.id ?? 'abertura');
            setMenuOpen(false);
          }}
        >
          <span>Equipe Hornet</span>
          <span className="brand-tag">Observabilidade térmica</span>
        </a>

        <div className="nav-right">
          <ul className="nav-links">
            {navSections.map((section) => (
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

          <button
            type="button"
            className="nav-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="nav-mobile-drawer"
            aria-label={menuOpen ? 'Fechar menu de seções' : 'Abrir menu de seções'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="6" y1="18" x2="18" y2="6" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
            <span>Seções</span>
          </button>

          <a
            href={FONTE_REPOSITORIO.repositorioUrl}
            target="_blank"
            rel="noreferrer"
            className="nav-repo-btn"
            aria-label="Abrir repositório no GitHub em nova aba"
          >
            <GitHubIcon size={16} />
            <span>GitHub</span>
          </a>
        </div>
      </nav>

      {menuOpen && (
        <div id="nav-mobile-drawer" className="nav-mobile-drawer" role="region" aria-label="Menu de seções">
          <ul className="nav-mobile-links">
            {navSections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="nav-mobile-link"
                  aria-current={activeId === section.id ? 'true' : undefined}
                  onClick={() => {
                    setActiveId(section.id);
                    setMenuOpen(false);
                  }}
                >
                  {section.navLabel}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
