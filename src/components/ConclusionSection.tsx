import { CONCLUSAO_ARTIGO } from '@/content/artigo';
import { CiteList } from '@/components/CiteLink';

const TRABALHOS_FUTUROS_SIMPLES = [
  {
    indice: 'i',
    titulo: 'Detecção de aquecimento gradual em rampa',
    descricao:
      'Superar a limitação do detector atual em subidas lentas, avaliando algoritmos cumulativos e taxa suavizada de variação em graus por minuto.',
    refs: CONCLUSAO_ARTIGO.trabalhosFuturos[0].refs,
  },
  {
    indice: 'ii',
    titulo: 'Folga térmica e indicador de confiança',
    descricao:
      'Incorporar a margem térmica da API nativa em aparelhos compatíveis (respeitando o intervalo mínimo de 10 s) e mostrar na tela quantos sensores estão ativos.',
    refs: CONCLUSAO_ARTIGO.trabalhosFuturos[1].refs,
  },
  {
    indice: 'iii',
    titulo: 'Coleta rotulada e modelos leves de IA',
    descricao:
      'Realizar coletas em múltiplos aparelhos sem carregador (repouso, carga, jogos e resfriamento) com medição de taxa de quadros para calibrar cortes e comparar modelos leves.',
    refs: CONCLUSAO_ARTIGO.trabalhosFuturos[2].refs,
  },
  {
    indice: 'iv',
    titulo: 'Saúde e vida útil restante da bateria',
    descricao:
      'Investigar estimativas de desgaste e vida útil restante da bateria, o que exige histórico de meses com tensão, corrente e ciclos por falta de capacidade nominal pública no Android.',
    refs: CONCLUSAO_ARTIGO.trabalhosFuturos[3].refs,
  },
];

export function ConclusionSection() {
  return (
    <div className="stack-lg">
      <article className="card-flat">
        <h3 className="card-title">Síntese da investigação</h3>
        <p className="card-text">{CONCLUSAO_ARTIGO.sintese}</p>
      </article>

      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Quatro frentes de trabalhos futuros
        </h3>
        <div className="grid-2">
          {TRABALHOS_FUTUROS_SIMPLES.map((trabalho) => (
            <article key={trabalho.indice} className="card-flat intro-card">
              <div>
                <div className="mono conclusion-index">({trabalho.indice})</div>
                <h4 className="card-title">{trabalho.titulo}</h4>
                <p className="card-text">{trabalho.descricao}</p>
              </div>
              {trabalho.refs.length > 0 && (
                <div className="intro-card-source ref-footer">
                  <span className="ref-footer-label mono">FONTE:</span>
                  <CiteList ids={trabalho.refs} />
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
