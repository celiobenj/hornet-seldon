import { Navbar } from '@/components/Navbar';
import { KeyboardNav } from '@/components/KeyboardNav';
import { SectionFrame } from '@/components/SectionFrame';
import { HeroVisual } from '@/components/HeroVisual';
import { IntroductionSection } from '@/components/IntroductionSection';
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
import { EQUIPE, FONTE_REPOSITORIO } from '@/content/artigo';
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
              <h1 className="hero-title">
                Detecção de <span className="hero-title-accent">thermal throttling</span> no Android
              </h1>

              <p className="hero-lead">
                Aplicativo Android que acompanha quatro sinais do sistema em tempo real e explica em
                linguagem natural quando o aparelho está apenas aquecendo ou sofrendo thermal
                throttling.
              </p>

              <div className="hero-actions">
                <a
                  href={assetPath(FONTE_REPOSITORIO.pdfPath)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                >
                  <span>Ver o artigo (PDF)</span>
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
            </div>

            <HeroVisual />
          </div>
        </SectionFrame>

        <SectionFrame id={SECTIONS[1].id} title={SECTIONS[1].title} tone="page">
          <Reveal>
            <IntroductionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[2].id} title={SECTIONS[2].title} tone="surface">
          <Reveal>
            <SolutionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[3].id} title={SECTIONS[3].title} tone="page">
          <Reveal>
            <MethodSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[4].id} title={SECTIONS[4].title} tone="surface">
          <Reveal>
            <ImplementationSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[5].id} title={SECTIONS[5].title} tone="page">
          <Reveal>
            <ResultsSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[6].id} title={SECTIONS[6].title} tone="surface">
          <Reveal>
            <ValiditySection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[7].id} title={SECTIONS[7].title} tone="page">
          <Reveal>
            <ConclusionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[8].id} title={SECTIONS[8].title} tone="surface">
          <Reveal>
            <AiUsageSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id={SECTIONS[9].id} title={SECTIONS[9].title} tone="page">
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

        <SectionFrame id={SECTIONS[10].id} title={SECTIONS[10].title} tone="surface">
          <Reveal>
            <ReferencesSection />
          </Reveal>
        </SectionFrame>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            Equipe Hornet, UEA, Residência Tecnológica SELDON, Trilha A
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
