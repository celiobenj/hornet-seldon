import type { ReactNode } from 'react';

interface SectionFrameProps {
  id: string;
  title: string;
  lead?: string;
  tone: 'page' | 'surface';
  hideHeader?: boolean;
  children: ReactNode;
}

export function SectionFrame({
  id,
  title,
  lead,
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
            {lead && <p className="section-lead">{lead}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
