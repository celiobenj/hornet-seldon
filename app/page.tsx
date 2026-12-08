import { Navbar } from '@/components/Navbar';
import { KeyboardNav } from '@/components/KeyboardNav';
import { SectionFrame } from '@/components/SectionFrame';
import { HeroVisual } from '@/components/HeroVisual';
import { IntroductionSection } from '@/components/IntroductionSection';
import { RelatedWorksSection } from '@/components/RelatedWorksSection';
import { SolutionSection } from '@/components/SolutionSection';
import { MethodSection } from '@/components/MethodSection';
import { ImplementationSection } from '@/components/ImplementationSection';
import { ResultsSection } from '@/components/ResultsSection';
import { ValiditySection } from '@/components/ValiditySection';
import { ConclusionSection } from '@/components/ConclusionSection';
import { AiUsageSection } from '@/components/AiUsageSection';
import { ReferencesSection } from '@/components/ReferencesSection';
import { MotionProvider, Reveal } from '@/components/MotionPrimitives';
import { ExternalLinkIcon } from '@/components/Icons';
import {
  DESTAQUES_CAPA,
  EQUIPE,
  FONTE_REPOSITORIO,
  METADADOS_ARTIGO,
} from '@/content/artigo';
import { SECTIONS } from '@/content/sections';
import { assetPath } from '@/lib/paths';

export default function HomePage() {
  return (
    <MotionProvider>
      <Navbar sections={SECTIONS} />
      <KeyboardNav sections={SECTIONS} />

      <main>
        <SectionFrame id={SECTIONS[0].id} title={SECTIONS[0].title} tone="surface" hideHeader>
          <div className="hero-grid">
            <div>
              <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--accent-red)', fontWeight: 700, marginBottom: '8px' }}>
                Artigo técnico {FONTE_REPOSITORIO.versaoArtigo} | {FONTE_REPOSITORIO.arquivoArtigo}
              </div>
              <h1
                className="hero-title"
                style={{ fontSize: 'clamp(1.7rem, 2.55vw, 2.35rem)', lineHeight: 1.15 }}
              >
                {METADADOS_ARTIGO.titulo}
              </h1>

              <p
                style={{
                  margin: '0 0 6px',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                }}
              >
                {EQUIPE.map((membro) => membro.nome).join(', ')}
              </p>
              <p
                style={{
                  margin: '0 0 6px',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                }}
              >
                {METADADOS_ARTIGO.afiliacao}
              </p>
              <p
                className="mono"
                style={{
                  margin: '0 0 14px',
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  overflowWrap: 'anywhere',
                }}
              >
                {METADADOS_ARTIGO.emails}
              </p>

              <p className="hero-lead" style={{ fontSize: '0.98rem', marginBottom: '18px' }}>
                {METADADOS_ARTIGO.resumoCurto}
              </p>

              <div className="hero-actions">
                <a
                  href={assetPath(FONTE_REPOSITORIO.pdfPath)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                >
                  <span>Baixar o artigo (PDF)</span>
                  <ExternalLinkIcon size={15} />
                </a>
                <a
                  href={FONTE_REPOSITORIO.repositorioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                >
                  <span>Ver repositório no GitHub</span>
                  <ExternalLinkIcon size={15} />
                </a>
              </div>

              <div className="grid-3">
                {DESTAQUES_CAPA.map((item) => (
                  <article key={item.titulo} className="card-flat intro-card" style={{ padding: '16px' }}>
                    <div>
                      <div className="metric-label" style={{ fontSize: '0.86rem' }}>
                        {item.titulo}
                      </div>
                      <div className="metric-value" style={{ fontSize: '1.15rem' }}>
                        {item.valor}
                      </div>
                      <p className="card-text" style={{ fontSize: '0.85rem' }}>
                        {item.descricao}
                      </p>
                    </div>
                    <p className="intro-card-source">{item.ressalva}</p>
                  </article>
                ))}
              </div>
            </div>

            <HeroVisual />
          </div>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[1].id}
          title={SECTIONS[1].title}
          lead={SECTIONS[1].lead}
          tone="page"
        >
          <Reveal>
            <IntroductionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[2].id}
          title={SECTIONS[2].title}
          lead={SECTIONS[2].lead}
          tone="surface"
        >
          <Reveal>
            <RelatedWorksSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[3].id}
          title={SECTIONS[3].title}
          lead={SECTIONS[3].lead}
          tone="page"
        >
          <Reveal>
            <SolutionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[4].id}
          title={SECTIONS[4].title}
          lead={SECTIONS[4].lead}
          tone="surface"
        >
          <Reveal>
            <MethodSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[5].id}
          title={SECTIONS[5].title}
          lead={SECTIONS[5].lead}
          tone="page"
        >
          <Reveal>
            <ImplementationSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[6].id}
          title={SECTIONS[6].title}
          lead={SECTIONS[6].lead}
          tone="surface"
        >
          <Reveal>
            <ResultsSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[7].id}
          title={SECTIONS[7].title}
          lead={SECTIONS[7].lead}
          tone="page"
        >
          <Reveal>
            <ValiditySection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[8].id}
          title={SECTIONS[8].title}
          lead={SECTIONS[8].lead}
          tone="surface"
        >
          <Reveal>
            <ConclusionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[9].id}
          title={SECTIONS[9].title}
          lead={SECTIONS[9].lead}
          tone="page"
        >
          <Reveal>
            <AiUsageSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[10].id}
          title={SECTIONS[10].title}
          lead={SECTIONS[10].lead}
          tone="surface"
        >
          <div className="grid-3">
            {EQUIPE.map((membro) => (
              <article key={membro.github} className="card-flat">
                <h3 className="card-title">
                  <a
                    href={membro.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="team-link"
                  >
                    <span>{membro.nome}</span>
                    <ExternalLinkIcon size={14} />
                  </a>
                </h3>
                <p className="card-text mono" style={{ marginBottom: '8px' }}>
                  {membro.funcao}
                </p>
                <p className="card-text" style={{ marginBottom: '10px' }}>
                  {membro.resumo}
                </p>
                <p className="card-text mono">
                  PRs:{' '}
                  {membro.prs.map((pr, index) => (
                    <span key={pr.numero}>
                      {index > 0 ? ', ' : ''}
                      <a href={pr.url} target="_blank" rel="noreferrer">
                        #{pr.numero}
                      </a>
                    </span>
                  ))}
                </p>
              </article>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id={SECTIONS[11].id}
          title={SECTIONS[11].title}
          lead={SECTIONS[11].lead}
          tone="page"
        >
          <Reveal>
            <ReferencesSection />
          </Reveal>
        </SectionFrame>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            Observabilidade Térmica em Android sem Root | UEA, Residência Tecnológica SELDON,
            Trilha A
          </span>
          <a
            href={FONTE_REPOSITORIO.repositorioUrl}
            target="_blank"
            rel="noreferrer"
            className="footer-link"
          >
            <span>github.com/celiobenj/hornet-seldon</span>
            <ExternalLinkIcon size={14} />
          </a>
        </div>
      </footer>
    </MotionProvider>
  );
}
