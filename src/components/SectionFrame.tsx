import type { ReactNode } from 'react';

interface SectionFrameProps {
  id: string;
  title: string;
  presenter?: string;
  tone: 'page' | 'surface';
  sourceNote?: string;
  hideHeader?: boolean;
  children: ReactNode;
}

export function SectionFrame({
  id,
  title,
  presenter,
  tone,
  sourceNote,
  hideHeader = false,
  children,
}: SectionFrameProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={hideHeader ? undefined : headingId}
      className={`section-band ${tone === 'surface' ? 'tone-surface' : 'tone-page'}`}
    >
      <div className="section-container">
        {!hideHeader && (
          <header className="section-header">
            <h2 id={headingId} className="section-title">
              {title}
            </h2>
            {presenter && <p className="section-presenter">Apresentação: {presenter}</p>}
          </header>
        )}
        {children}
        {sourceNote && <p className="section-source">Fonte no repositório: {sourceNote}</p>}
      </div>
    </section>
  );
}
