import { USO_DE_IA_BLOCOS } from '@/content/fatos';

export function AiUsageSection() {
  return (
    <div className="grid-3">
      {USO_DE_IA_BLOCOS.map((bloco, idx) => (
        <article key={bloco.titulo} className="card-flat">
          <div className="mono conclusion-index">0{idx + 1}</div>
          <h3 className="card-title">{bloco.titulo}</h3>
          <p className="card-text">{bloco.descricao}</p>
        </article>
      ))}
    </div>
  );
}
