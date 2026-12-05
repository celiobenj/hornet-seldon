import { Navbar } from '@/components/Navbar';
import { KeyboardNav } from '@/components/KeyboardNav';
import { SectionFrame } from '@/components/SectionFrame';
import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import { SignalAndRulesLab } from '@/components/SignalAndRulesLab';
import { AppShowcase } from '@/components/AppShowcase';
import { ValidationVisuals } from '@/components/ValidationVisuals';
import { ConclusionSection } from '@/components/ConclusionSection';
import { HeroVisual } from '@/components/HeroVisual';
import { AnimatedNumber, MotionProvider, Reveal } from '@/components/MotionPrimitives';
import { ExternalLinkIcon } from '@/components/Icons';
import { EQUIPE, FONTE_REPOSITORIO, METRICAS_HERO } from '@/content/fatos';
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
                Detecção de thermal throttling no Android com a equipe{' '}
                <span className="hero-title-accent">Hornet</span>
              </h1>
              <p className="hero-lead">
                Aplicativo sem root que lê quatro sinais do aparelho a cada 5 segundos e explica
                na tela, em português, quando o celular está aquecendo ou limitando o desempenho.
              </p>
              <div className="hero-actions">
                <a
                  href={FONTE_REPOSITORIO.repositorioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                >
                  <span>Ver repositório no GitHub</span>
                  <ExternalLinkIcon size={15} />
                </a>
                <a href="#como-funciona" className="btn-secondary">
                  Explorar regras e sinais
                </a>
              </div>
              <div className="grid-2">
                <div className="card-flat">
                  <div className="metric-value">
                    <AnimatedNumber value={4} /> sinais
                  </div>
                  <div className="metric-label">{METRICAS_HERO[0].rotulo}</div>
                  <p className="card-text">{METRICAS_HERO[0].detalhe}</p>
                </div>

                <div className="card-flat">
                  <div className="metric-value">
                    <AnimatedNumber value={5} /> estados
                  </div>
                  <div className="metric-label">{METRICAS_HERO[1].rotulo}</div>
                  <p className="card-text">{METRICAS_HERO[1].detalhe}</p>
                </div>

                <div className="card-flat">
                  <div className="metric-value">
                    <AnimatedNumber value={227} /> testes
                  </div>
                  <div className="metric-label">{METRICAS_HERO[2].rotulo}</div>
                  <p className="card-text">{METRICAS_HERO[2].detalhe}</p>
                </div>

                <div className="card-flat">
                  <div className="metric-value">
                    <AnimatedNumber value={100} suffix="%" /> recall
                  </div>
                  <div className="metric-label">{METRICAS_HERO[3].rotulo}</div>
                  <p className="card-text">{METRICAS_HERO[3].detalhe}</p>
                </div>
              </div>
            </div>

            <HeroVisual />
          </div>
        </SectionFrame>

        <SectionFrame
          id="arquitetura"
          title={SECTIONS[1].title}
          lead="Quando a bateria ainda marca 35,3 °C, o chip pode já estar reduzindo a velocidade."
          tone="page"
        >
          <Reveal>
            <ArchitectureDiagram />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="como-funciona"
          title={SECTIONS[2].title}
          lead="Quatro leituras do sistema combinadas com uma janela estatística e sete regras em ordem fixa."
          tone="surface"
        >
          <Reveal>
            <SignalAndRulesLab />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="aplicativo"
          title={SECTIONS[3].title}
          lead="Telas reais do aplicativo em Jetpack Compose e comparação com ferramentas existentes."
          tone="page"
        >
          <Reveal>
            <AppShowcase />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="validacao"
          title={SECTIONS[4].title}
          lead="Resultados na suíte automatizada, em aparelhos físicos e estado atual da coleta em campo."
          tone="surface"
        >
          <Reveal>
            <ValidationVisuals />
          </Reveal>
        </SectionFrame>

        <SectionFrame
          id="conclusao"
          title={SECTIONS[5].title}
          lead="Síntese da prova de conceito e caminho planejado para calibração, IA e bateria."
          tone="page"
        >
          <Reveal>
            <ConclusionSection />
          </Reveal>
        </SectionFrame>

        <SectionFrame id="equipe" title={SECTIONS[6].title} tone="surface">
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
