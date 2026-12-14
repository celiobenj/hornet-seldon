package dev.hornet.observability.core

private const val TOLERANCIA_LIMIAR = 1e-12
private const val MILISSEGUNDOS_POR_MINUTO = 60_000.0

/**
 * Classificação de tendência térmica produzida pelo [DetectorTendencia].
 */
enum class StatusTendencia {
    SEM_BASE,
    ESTAVEL,
    AQUECIMENTO_GRADUAL,
    INVALIDA,
}

/**
 * Parâmetros do detector de aquecimento gradual baseado em CUSUM unilateral e taxa EMA.
 */
data class ConfiguracaoTendencia(
    val janelaBase: Int = 10,
    val janelaTaxaLeituras: Int = 10,
    val intervaloPadraoMs: Long = 5_000L,
    val fatorSuavizacaoEma: Double = 0.15,
    val folgaCusumCelsius: Double = 0.5,
    val limiarCusumCelsius: Double = 4.0,
    val desvioMaximoPorLeituraCelsius: Double = 1.5,
    val limiarTaxaCelsiusPorMinuto: Double = 0.4,
    val faixaMinimaCelsius: Double = 0.0,
    val faixaMaximaCelsius: Double = 60.0,
) {
    init {
        require(janelaBase >= 2) { "A janela base precisa ter pelo menos 2 leituras" }
        require(janelaTaxaLeituras >= 1) { "A janela da taxa precisa ter pelo menos 1 intervalo" }
        require(intervaloPadraoMs > 0L) { "O intervalo padrão precisa ser positivo" }
        require(fatorSuavizacaoEma.isFinite() && fatorSuavizacaoEma > 0.0 && fatorSuavizacaoEma <= 1.0) {
            "O fator de suavização precisa estar entre 0 (exclusivo) e 1 (inclusivo)"
        }
        require(folgaCusumCelsius.isFinite() && folgaCusumCelsius >= 0.0) {
            "A folga do CUSUM precisa ser finita e não negativa"
        }
        require(limiarCusumCelsius.isFinite() && limiarCusumCelsius > 0.0) {
            "O limiar do CUSUM precisa ser finito e positivo"
        }
        require(desvioMaximoPorLeituraCelsius.isFinite() && desvioMaximoPorLeituraCelsius > 0.0) {
            "O desvio máximo por leitura precisa ser finito e positivo"
        }
        require(limiarTaxaCelsiusPorMinuto.isFinite() && limiarTaxaCelsiusPorMinuto > 0.0) {
            "O limiar da taxa de aquecimento precisa ser finito e positivo"
        }
        require(
            faixaMinimaCelsius.isFinite() &&
                faixaMaximaCelsius.isFinite() &&
                faixaMinimaCelsius < faixaMaximaCelsius,
        ) {
            "A faixa válida precisa ser finita com mínimo menor que máximo"
        }
    }
}

/**
 * Resultado da avaliação de tendência térmica para uma leitura de temperatura.
 */
data class AvaliacaoTendencia(
    val temperatura: Temperatura,
    val status: StatusTendencia,
    val referenciaCelsius: Double? = null,
    val cusumCelsius: Double? = null,
    val temperaturaSuavizadaCelsius: Double? = null,
    val taxaCelsiusPorMinuto: Double? = null,
    val cusumAcionado: Boolean = false,
    val taxaAcionada: Boolean = false,
) {
    /** Verdadeiro quando a leitura indica aquecimento gradual sustentado. */
    val aquecimentoGradual: Boolean
        get() = status == StatusTendencia.AQUECIMENTO_GRADUAL
}

/**
 * Detector complementar ao [BaselineDetector] voltado a rampas lentas de aquecimento.
 * Combina CUSUM unilateral robusto contra a referência inicial e taxa suavizada por EMA (em °C/min).
 */
class DetectorTendencia(
    private val configuracao: ConfiguracaoTendencia = ConfiguracaoTendencia(),
) {
    private data class PontoEma(
        val instanteMs: Long,
        val emaCelsius: Double,
    )

    private val historicoEma = ArrayDeque<PontoEma>()
    private var somaBase = 0.0
    private var contagemBase = 0
    private var referenciaCelsius: Double? = null
    private var cusumAcumulado = 0.0
    private var emaAtual: Double? = null
    private var proximoInstanteSinteticoMs = 0L

    /**
     * Avalia a tendência térmica usando o instante real da leitura em milissegundos.
     */
    fun avaliar(temperatura: Temperatura, instanteMs: Long): AvaliacaoTendencia {
        val celsius = temperatura.celsius
        if (!leituraValida(celsius)) {
            return AvaliacaoTendencia(temperatura, StatusTendencia.INVALIDA)
        }

        val instanteAnteriorMs = historicoEma.lastOrNull()?.instanteMs
        val ema = atualizarEma(celsius, instanteMs)

        val referencia = referenciaCelsius
        if (referencia == null) {
            registrarLeituraBase(celsius)
            return AvaliacaoTendencia(
                temperatura = temperatura,
                status = StatusTendencia.SEM_BASE,
                temperaturaSuavizadaCelsius = ema,
            )
        }

        return avaliarComBase(temperatura, referencia, ema, instanteMs, instanteAnteriorMs)
    }

    /**
     * Sobrecarga determinística para séries sem timestamp explícito.
     * Avança o relógio sintético em [ConfiguracaoTendencia.intervaloPadraoMs] a cada chamada,
     * começando em 0 ms, inclusive quando a leitura é inválida.
     */
    fun avaliar(temperatura: Temperatura): AvaliacaoTendencia {
        val instanteMs = proximoInstanteSinteticoMs
        proximoInstanteSinteticoMs += configuracao.intervaloPadraoMs
        return avaliar(temperatura, instanteMs)
    }

    /**
     * Reinicia calibração, CUSUM, histórico da EMA e relógio sintético.
     */
    fun reiniciar() {
        historicoEma.clear()
        somaBase = 0.0
        contagemBase = 0
        referenciaCelsius = null
        cusumAcumulado = 0.0
        emaAtual = null
        proximoInstanteSinteticoMs = 0L
    }

    private fun leituraValida(celsius: Double): Boolean =
        celsius.isFinite() && celsius in configuracao.faixaMinimaCelsius..configuracao.faixaMaximaCelsius

    private fun atualizarEma(celsius: Double, instanteMs: Long): Double {
        val anterior = emaAtual
        val novaEma = if (anterior == null) {
            celsius
        } else {
            val limite = configuracao.desvioMaximoPorLeituraCelsius
            val deltaLimitado = (celsius - anterior).coerceIn(-limite, limite)
            anterior + configuracao.fatorSuavizacaoEma * deltaLimitado
        }
        emaAtual = novaEma

        if (historicoEma.size == configuracao.janelaTaxaLeituras + 1) {
            historicoEma.removeFirst()
        }
        historicoEma.addLast(PontoEma(instanteMs, novaEma))
        return novaEma
    }

    private fun registrarLeituraBase(celsius: Double) {
        somaBase += celsius
        contagemBase += 1
        if (contagemBase == configuracao.janelaBase) {
            referenciaCelsius = somaBase / contagemBase
        }
    }

    private fun avaliarComBase(
        temperatura: Temperatura,
        referencia: Double,
        ema: Double,
        instanteMs: Long,
        instanteAnteriorMs: Long?,
    ): AvaliacaoTendencia {
        val cusum = atualizarCusum(temperatura.celsius, referencia)
        val cusumAcionado = cusum + TOLERANCIA_LIMIAR >= configuracao.limiarCusumCelsius

        val taxa = calcularTaxaCelsiusPorMinuto(ema, instanteMs, instanteAnteriorMs)
        val taxaAcionada = taxa != null && taxa + TOLERANCIA_LIMIAR >= configuracao.limiarTaxaCelsiusPorMinuto

        val status = if (cusumAcionado || taxaAcionada) {
            StatusTendencia.AQUECIMENTO_GRADUAL
        } else {
            StatusTendencia.ESTAVEL
        }

        return AvaliacaoTendencia(
            temperatura = temperatura,
            status = status,
            referenciaCelsius = referencia,
            cusumCelsius = cusum,
            temperaturaSuavizadaCelsius = ema,
            taxaCelsiusPorMinuto = taxa,
            cusumAcionado = cusumAcionado,
            taxaAcionada = taxaAcionada,
        )
    }

    private fun atualizarCusum(celsius: Double, referencia: Double): Double {
        val limite = configuracao.desvioMaximoPorLeituraCelsius
        val desvioLimitado = (celsius - referencia).coerceIn(-limite, limite)
        val teto = configuracao.limiarCusumCelsius * 2.0
        cusumAcumulado = (cusumAcumulado + desvioLimitado - configuracao.folgaCusumCelsius)
            .coerceIn(0.0, teto)
        return cusumAcumulado
    }

    private fun calcularTaxaCelsiusPorMinuto(
        ema: Double,
        instanteMs: Long,
        instanteAnteriorMs: Long?,
    ): Double? {
        if (historicoEma.size < configuracao.janelaTaxaLeituras + 1) return null
        if (instanteAnteriorMs != null && instanteMs <= instanteAnteriorMs) return null

        val pontoMaisAntigo = historicoEma.first()
        if (instanteMs <= pontoMaisAntigo.instanteMs) return null

        val deltaMs = instanteMs - pontoMaisAntigo.instanteMs
        if (deltaMs <= 0L) return null

        val minutos = deltaMs.toDouble() / MILISSEGUNDOS_POR_MINUTO
        return (ema - pontoMaisAntigo.emaCelsius) / minutos
    }
}
