import { Navbar } from '@/components/Navbar';
import { KeyboardNav } from '@/components/KeyboardNav';
import { SectionFrame } from '@/components/SectionFrame';
import { HeroVisual } from '@/components/HeroVisual';
import { IntroductionSection } from '@/components/IntroductionSection';
import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import { SignalAndRulesLab } from '@/components/SignalAndRulesLab';
import { AppShowcase } from '@/components/AppShowcase';
import { ValidationVisuals } from '@/components/ValidationVisuals';
import { ConclusionSection } from '@/components/ConclusionSection';
import { AiUsageSection } from '@/components/AiUsageSection';
import { MotionProvider, Reveal } from '@/components/MotionPrimitives';
import { ExternalLinkIcon } from '@/components/Icons';
import { DESTAQUES_CAPA, EQUIPE, FONTE_REPOSITORIO } from '@/content/fatos';
import { SECTIONS } from '@/content/sections';

export default function HomePage() {
  return (
    <MotionProvider>
      <Navbar sections={SECTIONS} />
      <KeyboardNav sections={SECTIONS} />

      <main>
        <SectionFrame id="abertura" title="Hornet" tone="surface" hideHeader>
          <div className="hero-grid">
            <div>
              <h1 className="hero-title">
                Detecção de <span className="hero-title-accent">thermal throttling</span> no
                Android
              </h1>
              <p className="hero-lead">
                Aplicativo Android que acompanha quatro sinais do sistema em tempo real e explica em
                linguagem natural quando o aparelho está apenas aquecendo ou sofrendo thermal
                throttling.
              </p>
              <div className="hero-actions">
                <a href="#introducao" className="btn-primary">
                  Entender o problema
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
                  <div key={item.titulo} className="card-flat">
                    <div className="metric-label">{item.titulo}</div>
                    <p className="card-text">{item.descricao}</p>
                  </div>
                ))}
              </div>
            </div>

            <HeroVisual />
          </div>
        </SectionFrame>

        <SectionFrame
          id="introducao"
          title={SECTIONS[1].title}
          lead="O problema prático no uso diário, a demora da bateria em refletir o calor do chip e o recorte desta prova de conceito."
          tone="page"
        >
          <Reveal>
            <IntroductionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="arquitetura"
          title={SECTIONS[2].title}
          lead="Separação em módulos, ajustes guiados pelos testes em aparelho físico e vereditos da pesquisa."
          tone="surface"
        >
          <Reveal>
            <ArchitectureDiagram />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="como-funciona"
          title={SECTIONS[3].title}
          lead="Os quatro sinais lidos no Android, a avaliação do detector estatístico e o simulador manual das sete regras."
          tone="page"
        >
          <Reveal>
            <SignalAndRulesLab />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="aplicativo"
          title={SECTIONS[4].title}
          lead="Telas reais do aplicativo em Jetpack Compose e posicionamento frente às ferramentas existentes."
          tone="surface"
        >
          <Reveal>
            <AppShowcase />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="validacao"
          title={SECTIONS[5].title}
          lead="Resultados na suíte automatizada, em aparelhos físicos e os limites observados na sessão real."
          tone="page"
        >
          <Reveal>
            <ValidationVisuals />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="conclusao"
          title={SECTIONS[6].title}
          lead="Síntese do que a prova de conceito entrega hoje e os próximos passos planejados."
          tone="surface"
        >
          <Reveal>
            <ConclusionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id="equipe" title={SECTIONS[7].title} tone="page">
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
          id="uso-de-ia"
          title={SECTIONS[8].title}
          lead="Transparência sobre o uso de inteligência artificial generativa como apoio ao desenvolvimento e à pesquisa."
          tone="surface"
        >
          <Reveal>
            <AiUsageSection />
          </Reveal>
        </SectionFrame>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>Equipe Hornet, Trilha Inteligência Artificial</span>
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
