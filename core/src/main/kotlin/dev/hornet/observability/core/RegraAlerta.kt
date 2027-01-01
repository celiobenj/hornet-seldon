package dev.hornet.observability.core

/** Parâmetros da regra de alerta. */
data class ConfiguracaoAlerta(
    val intervaloMinimoMs: Long = 60_000L,
) {
    init {
        require(intervaloMinimoMs > 0L) { "O intervalo mínimo entre alertas precisa ser positivo" }
    }
}

/**
 * Decide quando avisar o usuário sobre thermal throttling (issue #98).
 *
 * - Só avisa quando o estado muda para THROTTLING_PROVAVEL ou THROTTLING_CONFIRMADO.
 *   Enquanto o estado continua o mesmo, não repete o aviso.
 * - Entre dois avisos passa pelo menos o intervalo mínimo. Uma mudança dentro do intervalo fica
 *   pendente: o aviso sai na primeira leitura depois dele, se o estado ainda for o mesmo.
 * - INDETERMINADO é ignorado: uma leitura inválida não prova que o throttling acabou.
 *
 * Guarda estado e não é sincronizada: use uma instância por sessão de coleta, em um só laço.
 */
class RegraAlerta(
    private val configuracao: ConfiguracaoAlerta = ConfiguracaoAlerta(),
) {

    private var ultimoEstado: EstadoThrottling? = null
    private var avisoPendente = false
    private var instanteUltimoAlertaMs: Long? = null

    /** Devolve o resultado a ser notificado, com estado e motivo, ou null se não for hora de avisar. */
    fun avaliar(resultado: ResultadoThrottling, instanteMs: Long): ResultadoThrottling? {
        if (resultado.estado == EstadoThrottling.INDETERMINADO) return null

        if (resultado.estado != ultimoEstado) {
            ultimoEstado = resultado.estado
            avisoPendente = resultado.estado in ESTADOS_COM_ALERTA
        }
        if (!avisoPendente || dentroDoIntervalo(instanteMs)) return null

        avisoPendente = false
        instanteUltimoAlertaMs = instanteMs
        return resultado
    }

    /** Se o relógio do aparelho voltar, o intervalo conta como cumprido, para o aviso não travar. */
    private fun dentroDoIntervalo(instanteMs: Long): Boolean {
        val ultimoMs = instanteUltimoAlertaMs ?: return false
        return instanteMs - ultimoMs in 0L until configuracao.intervaloMinimoMs
    }

    private companion object {
        val ESTADOS_COM_ALERTA = setOf(
            EstadoThrottling.THROTTLING_PROVAVEL,
            EstadoThrottling.THROTTLING_CONFIRMADO,
        )
    }
}
