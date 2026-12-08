import { DECLARACAO_USO_IA } from '@/content/artigo';

export function AiUsageSection() {
  return (
    <div className="grid-2">
      <article className="card-flat">
        <div className="mono conclusion-index">01</div>
        <h3 className="card-title">Apoio editorial e bibliográfico</h3>
        <p className="card-text">{DECLARACAO_USO_IA.declaracaoArtigo}</p>
      </article>

      <article className="card-flat">
        <div className="mono conclusion-index">02</div>
        <h3 className="card-title">Ausência de modelo de ML embarcado no app</h3>
        <p className="card-text">{DECLARACAO_USO_IA.notaAppSemMl}</p>
      </article>
    </div>
  );
}
