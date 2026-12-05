import { Navbar } from '@/components/Navbar';
import { KeyboardNav } from '@/components/KeyboardNav';
import { SectionFrame } from '@/components/SectionFrame';
import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import { SignalAndRulesLab } from '@/components/SignalAndRulesLab';
import { AppShowcase } from '@/components/AppShowcase';
import { ValidationVisuals } from '@/components/ValidationVisuals';
import {
  CAPTURAS_APP,
  EQUIPE,
  FONTE_REPOSITORIO,
  METRICAS_HERO,
} from '@/content/fatos';
import { SECTIONS } from '@/content/sections';
import { assetPath } from '@/lib/paths';

export default function HomePage() {
  const capturaDestaque = CAPTURAS_APP[3];

  return (
    <>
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
                  Ver repositório no GitHub
                </a>
                <a href="#como-funciona" className="btn-secondary">
                  Explorar regras e sinais
                </a>
              </div>
              <div className="grid-2">
                {METRICAS_HERO.map((metrica) => (
                  <div key={metrica.valor} className="card-flat">
                    <div className="metric-value">{metrica.valor}</div>
                    <div className="metric-label">{metrica.rotulo}</div>
                    <p className="card-text">{metrica.detalhe}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="screenshot-frame">
              <img
                src={assetPath(capturaDestaque.arquivo)}
                alt={capturaDestaque.titulo}
                className="screenshot-img"
              />
              <div>
                <h2 className="card-title">{capturaDestaque.titulo}</h2>
                <p className="card-text">{capturaDestaque.legenda}</p>
              </div>
            </div>
          </div>
        </SectionFrame>

        <SectionFrame
          id="arquitetura"
          title={SECTIONS[1].title}
          lead="Quando a bateria ainda marca 35,3 °C, o chip pode já estar reduzindo a velocidade."
          tone="page"
        >
          <ArchitectureDiagram />
        </SectionFrame>

        <SectionFrame
          id="como-funciona"
          title={SECTIONS[2].title}
          lead="Quatro leituras do sistema combinadas com uma janela estatística e sete regras em ordem fixa."
          tone="surface"
        >
          <SignalAndRulesLab />
        </SectionFrame>

        <SectionFrame
          id="aplicativo"
          title={SECTIONS[3].title}
          lead="Telas reais do aplicativo em Jetpack Compose e comparação com ferramentas existentes."
          tone="page"
        >
          <AppShowcase />
        </SectionFrame>

        <SectionFrame
          id="validacao"
          title={SECTIONS[4].title}
          lead="O que já foi medido em testes unitários, no aparelho físico e o que fica para as próximas etapas."
          tone="surface"
        >
          <ValidationVisuals />
        </SectionFrame>

        <SectionFrame id="equipe" title={SECTIONS[5].title} tone="page">
          <div className="grid-3">
            {EQUIPE.map((membro) => (
              <article key={membro.github} className="card-flat">
                <h3 className="card-title">{membro.nome}</h3>
                <p className="card-text mono" style={{ marginBottom: '8px' }}>
                  {membro.funcao} ({membro.github})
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
          <a href={FONTE_REPOSITORIO.repositorioUrl} target="_blank" rel="noreferrer">
            github.com/celiobenj/hornet-seldon
          </a>
        </div>
      </footer>
    </>
  );
}
