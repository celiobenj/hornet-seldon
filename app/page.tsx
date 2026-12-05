import { Navbar } from '@/components/Navbar';
import { KeyboardNav } from '@/components/KeyboardNav';
import { SectionFrame } from '@/components/SectionFrame';
import {
  CAMADAS_ARQUITETURA,
  CAPTURAS_APP,
  DECISOES_PRINCIPAIS,
  EQUIPE,
  ESTADOS_APP,
  FONTE_REPOSITORIO,
  HIPOTESES_PESQUISA,
  METRICAS_HERO,
  METRICA_SINTETICA,
  PARAMETROS_DETECTOR,
  POSICIONAMENTO_SOLUCOES,
  PROBLEMA_RESUMO,
  REGRAS_CLASSIFICADOR,
  SINAIS_ANDROID,
  VALIDACAO_E_FUTURO,
} from '@/content/fatos';
import { SECTIONS } from '@/content/sections';
import { assetPath } from '@/lib/paths';

function pillClassForState(estado: string): string {
  switch (estado) {
    case 'NORMAL':
      return 'pill-state pill-normal';
    case 'AQUECENDO':
      return 'pill-state pill-warm';
    case 'THROTTLING_PROVAVEL':
      return 'pill-state pill-probable';
    case 'THROTTLING_CONFIRMADO':
      return 'pill-state pill-confirmed';
    default:
      return 'pill-state pill-unknown';
  }
}

export default function HomePage() {
  const capturaDestaque = CAPTURAS_APP[3];

  return (
    <>
      <Navbar sections={SECTIONS} />
      <KeyboardNav sections={SECTIONS} />

      <main>
        <SectionFrame
          id="abertura"
          title="Hornet"
          tone="surface"
          hideHeader
          sourceNote="README.md e docs/classificador-throttling.md"
        >
          <div className="hero-grid">
            <div>
              <h1 className="hero-title">
                Observabilidade térmica no Android com a equipe{' '}
                <span className="hero-title-accent">Hornet</span>
              </h1>
              <p className="hero-lead">
                Monitor contínuo sem root que combina quatro sinais do aparelho a cada 5 segundos,
                aplica linha de base estatística e classifica o thermal throttling em cinco estados
                com motivo em português.
              </p>
              <div className="hero-actions">
                <a href="#arquitetura" className="btn-primary">
                  Ver arquitetura e metodologia
                </a>
                <a href="#aplicativo" className="btn-secondary">
                  Ver o aplicativo na prática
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
          presenter={SECTIONS[1].presenter}
          tone="page"
          sourceNote="docs/arquitetura.md, docs/decisoes/ADR-001.md, ADR-002.md e docs/pesquisa/sintese-estado-da-arte.md"
        >
          <div className="grid-3" style={{ marginBottom: '24px' }}>
            <article className="card-flat">
              <h3 className="card-title">O problema</h3>
              <p className="card-text">{PROBLEMA_RESUMO.cenario}</p>
            </article>
            <article className="card-flat">
              <h3 className="card-title">Por que não só temperatura</h3>
              <p className="card-text">{PROBLEMA_RESUMO.porQueNaoSoBateria}</p>
            </article>
            <article className="card-flat">
              <h3 className="card-title">Metodologia da POC</h3>
              <p className="card-text">{PROBLEMA_RESUMO.objetivoPoc}</p>
            </article>
          </div>

          <h3 className="card-title" style={{ marginBottom: '12px' }}>
            Arquitetura hexagonal simplificada em 3 camadas
          </h3>
          <div className="grid-3" style={{ marginBottom: '24px' }}>
            {CAMADAS_ARQUITETURA.map((camada) => (
              <article key={camada.titulo} className="card-flat">
                <h4 className="card-title">{camada.titulo}</h4>
                <p className="card-text" style={{ marginBottom: '10px' }}>
                  {camada.subtitulo}
                </p>
                <ul className="list-clean">
                  {camada.itens.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="grid-2" style={{ marginBottom: '24px' }}>
            {DECISOES_PRINCIPAIS.map((decisao) => (
              <article key={decisao.id} className="card-flat">
                <div className="metric-label mono">{decisao.id}</div>
                <h4 className="card-title">{decisao.titulo}</h4>
                <p className="card-text">{decisao.motivo}</p>
              </article>
            ))}
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hipótese</th>
                  <th>Enunciado</th>
                  <th>Veredito (R6)</th>
                  <th>Síntese</th>
                </tr>
              </thead>
              <tbody>
                {HIPOTESES_PESQUISA.map((item) => (
                  <tr key={item.codigo}>
                    <td className="mono">{item.codigo}</td>
                    <td>{item.hipotese}</td>
                    <td>{item.veredito}</td>
                    <td>{item.resumo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionFrame>

        <SectionFrame
          id="como-funciona"
          title={SECTIONS[2].title}
          presenter={SECTIONS[2].presenter}
          tone="surface"
          sourceNote="docs/validacao/uso-cpu.md, docs/evidencias/metrica-sintetica.md e docs/classificador-throttling.md"
        >
          <div className="grid-2" style={{ marginBottom: '24px' }}>
            {SINAIS_ANDROID.map((sinal) => (
              <article key={sinal.nome} className="card-flat">
                <h3 className="card-title">{sinal.nome}</h3>
                <p className="card-text mono" style={{ marginBottom: '8px' }}>
                  {sinal.origem}
                </p>
                <p className="card-text" style={{ marginBottom: '6px' }}>
                  {sinal.comportamento}
                </p>
                <p className="card-text">{sinal.quandoFalta}</p>
              </article>
            ))}
          </div>

          <div className="grid-2" style={{ marginBottom: '24px' }}>
            <article className="card-flat">
              <h3 className="card-title">Métrica na série sintética</h3>
              <p className="card-text" style={{ marginBottom: '12px' }}>
                {METRICA_SINTETICA.descricao}
              </p>
              <div className="grid-2">
                <div>
                  <div className="metric-value">{METRICA_SINTETICA.recallMedido}</div>
                  <div className="card-text">Meta: {METRICA_SINTETICA.recallMeta}</div>
                </div>
                <div>
                  <div className="metric-value">{METRICA_SINTETICA.fpMedido}</div>
                  <div className="card-text">Meta: {METRICA_SINTETICA.fpMeta}</div>
                </div>
              </div>
              <p className="card-text" style={{ marginTop: '10px' }}>
                {METRICA_SINTETICA.observacao}
              </p>
            </article>

            <article className="card-flat">
              <h3 className="card-title">Detector estatístico de temperatura</h3>
              <ul className="list-clean">
                <li>Janela móvel: {PARAMETROS_DETECTOR.core.janela}</li>
                <li>Limiar z-score: {PARAMETROS_DETECTOR.core.fatorK}</li>
                <li>Limiar absoluto: {PARAMETROS_DETECTOR.core.limiarAbsoluto}</li>
                <li>Faixa válida: {PARAMETROS_DETECTOR.core.faixaValida}</li>
                <li>
                  Padrão do core: piso {PARAMETROS_DETECTOR.core.pisoDesvio} e variação mínima{' '}
                  {PARAMETROS_DETECTOR.core.variacaoMinima}
                </li>
                <li>
                  Perfil do app: piso {PARAMETROS_DETECTOR.app.pisoDesvio} e variação mínima{' '}
                  {PARAMETROS_DETECTOR.app.variacaoMinima}
                </li>
              </ul>
            </article>
          </div>

          <div className="table-wrap" style={{ marginBottom: '24px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Regra</th>
                  <th>Condição em ordem de prioridade</th>
                  <th>Estado na tela</th>
                  <th>Papel</th>
                </tr>
              </thead>
              <tbody>
                {REGRAS_CLASSIFICADOR.map((regra) => (
                  <tr key={regra.ordem}>
                    <td className="mono">{regra.ordem}</td>
                    <td>{regra.condicao}</td>
                    <td>
                      <span className={pillClassForState(regra.estado)}>{regra.rotuloTela}</span>
                    </td>
                    <td>{regra.descricao}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid-3">
            {ESTADOS_APP.map((estado) => (
              <article key={estado.id} className="card-flat">
                <div style={{ marginBottom: '8px' }}>
                  <span className={pillClassForState(estado.id)}>{estado.nomeTela}</span>
                </div>
                <p className="card-text">{estado.regraResumo}</p>
              </article>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id="aplicativo"
          title={SECTIONS[3].title}
          presenter={SECTIONS[3].presenter}
          tone="page"
          sourceNote="docs/evidencias/app/ e docs/pesquisa/sintese-estado-da-arte.md"
        >
          <div className="grid-3" style={{ marginBottom: '24px' }}>
            {CAPTURAS_APP.map((captura) => (
              <figure key={captura.arquivo} className="screenshot-frame" style={{ margin: 0 }}>
                <img
                  src={assetPath(captura.arquivo)}
                  alt={captura.titulo}
                  className="screenshot-img"
                />
                <figcaption>
                  <div className="card-title">{captura.titulo}</div>
                  <p className="card-text">{captura.legenda}</p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Categoria</th>
                  <th>Exemplos</th>
                  <th>Requisito de acesso</th>
                  <th>Tempo real</th>
                  <th>Público</th>
                </tr>
              </thead>
              <tbody>
                {POSICIONAMENTO_SOLUCOES.map((solucao) => (
                  <tr key={solucao.categoria}>
                    <td>
                      <strong>{solucao.categoria}</strong>
                    </td>
                    <td>{solucao.exemplos}</td>
                    <td>{solucao.acesso}</td>
                    <td>{solucao.tempoReal}</td>
                    <td>{solucao.publico}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionFrame>

        <SectionFrame
          id="validacao"
          title={SECTIONS[4].title}
          presenter={SECTIONS[4].presenter}
          tone="surface"
          sourceNote="docs/evidencias/ci-e-testes.md, docs/validacao/avaliacao-poc.md e docs/pesquisa/R5-vida-util-bateria.md"
        >
          <div className="grid-3" style={{ marginBottom: '24px' }}>
            <article className="card-flat">
              <div className="metric-value">
                {VALIDACAO_E_FUTURO.testesAutomatizados.total} testes
              </div>
              <h3 className="card-title">Suíte automatizada e CI</h3>
              <p className="card-text">
                {VALIDACAO_E_FUTURO.testesAutomatizados.core} no módulo core e{' '}
                {VALIDACAO_E_FUTURO.testesAutomatizados.app} no módulo app, com{' '}
                {VALIDACAO_E_FUTURO.testesAutomatizados.falhas} falhas em{' '}
                {VALIDACAO_E_FUTURO.testesAutomatizados.dataMedicao}.
              </p>
            </article>

            <article className="card-flat">
              <h3 className="card-title">Testes manuais em aparelho</h3>
              <p className="card-text" style={{ marginBottom: '8px' }}>
                {VALIDACAO_E_FUTURO.testesManuais.aparelhos}.
              </p>
              <p className="card-text">{VALIDACAO_E_FUTURO.testesManuais.resumo}</p>
            </article>

            <article className="card-flat">
              <h3 className="card-title">Validação V1 (em andamento)</h3>
              <p className="card-text" style={{ marginBottom: '8px' }}>
                {VALIDACAO_E_FUTURO.validacaoV1.sessaoReal}
              </p>
              <p className="card-text">{VALIDACAO_E_FUTURO.validacaoV1.ressalvas}</p>
            </article>
          </div>

          <h3 className="card-title" style={{ marginBottom: '12px' }}>
            Próximos passos
          </h3>
          <div className="grid-2">
            {VALIDACAO_E_FUTURO.proximosPassos.map((passo) => (
              <article key={passo.titulo} className="card-flat">
                <h4 className="card-title">{passo.titulo}</h4>
                <p className="card-text">{passo.descricao}</p>
              </article>
            ))}
          </div>
        </SectionFrame>

        <SectionFrame
          id="equipe"
          title={SECTIONS[5].title}
          presenter={SECTIONS[5].presenter}
          tone="page"
          sourceNote="README.md (seção Contribuições)"
        >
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
          <span>
            Equipe Hornet (Trilha A, Inteligência Artificial) | Fonte:{' '}
            <a href={FONTE_REPOSITORIO.repositorioUrl} target="_blank" rel="noreferrer">
              celiobenj/hornet-seldon
            </a>
          </span>
          <span className="mono">
            Branch {FONTE_REPOSITORIO.branch} ({FONTE_REPOSITORIO.commitCurto},{' '}
            {FONTE_REPOSITORIO.commitData})
          </span>
        </div>
      </footer>
    </>
  );
}
