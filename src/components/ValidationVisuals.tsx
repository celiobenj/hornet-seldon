import { VALIDACAO_E_FUTURO } from '@/content/fatos';
import { AnimatedNumber } from '@/components/MotionPrimitives';

export function ValidationVisuals() {
  const { testesAutomatizados, testesManuais, sessaoRealV1 } = VALIDACAO_E_FUTURO;
  const corePercent = Math.round((testesAutomatizados.core / testesAutomatizados.total) * 100);
  const appPercent = 100 - corePercent;
  const multiPercent = Math.round(
    (sessaoRealV1.confirmadasMultiSinal / sessaoRealV1.amostras) * 100,
  );

  return (
    <div className="grid-2">
      <article className="card-flat">
        <div className="metric-value">
          <AnimatedNumber value={testesAutomatizados.total} /> testes
        </div>
        <h3 className="card-title">Suíte automatizada e testes manuais</h3>

        <div className="segmented-bar" aria-hidden="true">
          <div className="seg-blue" style={{ width: `${corePercent}%` }} />
          <div className="seg-dark" style={{ width: `${appPercent}%` }} />
        </div>
        <div className="bar-scale mono" style={{ marginBottom: '12px' }}>
          <span>core: {testesAutomatizados.core}</span>
          <span>app: {testesAutomatizados.app}</span>
          <span>
            falhas: {testesAutomatizados.falhas} ({testesAutomatizados.dataMedicao})
          </span>
        </div>

        <p className="card-text">{testesManuais}</p>
      </article>

      <article className="card-flat">
        <div className="metric-value">
          {sessaoRealV1.duracao}, <AnimatedNumber value={sessaoRealV1.amostras} /> amostras
        </div>
        <h3 className="card-title">Sessão real no aparelho (V1, em andamento)</h3>

        <div className="bar-compare-list" style={{ marginBottom: '12px' }}>
          <div className="bar-compare-row">
            <div className="bar-compare-head">
              <span>Multi-sinal Hornet (status 2 ou 3)</span>
              <span className="mono">
                {sessaoRealV1.confirmadasMultiSinal}/{sessaoRealV1.amostras} (
                {sessaoRealV1.percentualStatusAlto})
              </span>
            </div>
            <div className="bar-track">
              <div className="bar-fill-red" style={{ width: `${multiPercent}%` }} />
            </div>
          </div>

          <div className="bar-compare-row">
            <div className="bar-compare-head">
              <span>Detector só de temperatura ({sessaoRealV1.faixaBateria})</span>
              <span className="mono">
                {sessaoRealV1.detectadasSoTemperatura}/{sessaoRealV1.amostras}
              </span>
            </div>
            <div className="bar-track">
              <div className="bar-fill-blue" style={{ width: '0%' }} />
            </div>
          </div>
        </div>

        <p className="card-text" style={{ marginBottom: '6px' }}>
          {sessaoRealV1.resumo}
        </p>
        <p className="card-text">{sessaoRealV1.ressalva}</p>
      </article>
    </div>
  );
}
