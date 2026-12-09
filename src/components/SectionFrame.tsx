import type { ReactNode } from 'react';

interface SectionFrameProps {
  id: string;
  title: string;
  tone: 'page' | 'surface';
  hideHeader?: boolean;
  children: ReactNode;
}

export function SectionFrame({
  id,
  title,
  tone,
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
          <header className="section-header-clean">
            <h2 id={headingId} className="section-title">
              {title}
            </h2>
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
