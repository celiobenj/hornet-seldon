import { REFERENCIAS } from '@/content/referencias';
import { ExternalLinkIcon } from '@/components/Icons';

export function ReferencesSection() {
  return (
    <div className="stack-lg">
      <div className="ref-list">
        {REFERENCIAS.map((ref, idx) => (
          <article key={ref.id} id={`ref-${ref.id}`} className="ref-card">
            <div className="ref-head">
              <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-red)' }}>
                [{idx + 1}] {ref.citacaoCurta}
              </span>
              <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {ref.ano}
              </span>
            </div>

            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {ref.titulo}
            </div>

            <div className="card-text" style={{ fontSize: '0.84rem' }}>
              {ref.autores}
            </div>

            <div className="card-text" style={{ fontSize: '0.82rem' }}>
              {ref.veiculo}
            </div>

            <div style={{ marginTop: '4px' }}>
              <a
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="team-link mono"
                style={{ fontSize: '0.8rem', overflowWrap: 'anywhere', wordBreak: 'break-word' }}
              >
                <span>{ref.linkLabel}</span>
                <ExternalLinkIcon size={13} />
              </a>
            </div>

            {ref.ressalva && <div className="ref-note">{ref.ressalva}</div>}
          </article>
        ))}
      </div>
    </div>
  );
}
