import { CONCLUSAO_PONTOS, VALIDACAO_E_FUTURO } from '@/content/fatos';

export function ConclusionSection() {
  return (
    <div className="stack-lg">
      <div>
        <h3 className="card-title" style={{ marginBottom: '12px' }}>
          Considerações finais
        </h3>
        <div className="grid-3">
          {CONCLUSAO_PONTOS.map((ponto, index) => (
            <article key={ponto.titulo} className="card-flat">
              <div className="mono conclusion-index">0{index + 1}</div>
              <h4 className="card-title">{ponto.titulo}</h4>
              <p className="card-text">{ponto.descricao}</p>
            </article>
          ))}
        </div>
      </div>

      <div>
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
      </div>
    </div>
  );
}
