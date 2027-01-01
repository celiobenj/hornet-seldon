package dev.hornet.observability.core

import dev.hornet.observability.core.EstadoThrottling.AQUECENDO
import dev.hornet.observability.core.EstadoThrottling.INDETERMINADO
import dev.hornet.observability.core.EstadoThrottling.NORMAL
import dev.hornet.observability.core.EstadoThrottling.THROTTLING_CONFIRMADO
import dev.hornet.observability.core.EstadoThrottling.THROTTLING_PROVAVEL
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test

class RegraAlertaTest {

    @Test
    fun `estados sem throttling nao geram alerta`() {
        assertEquals(
            emptyList<Long>(),
            instantesComAlerta(0L to NORMAL, 5_000L to AQUECENDO, 10_000L to INDETERMINADO, 15_000L to NORMAL),
        )
    }

    @Test
    fun `entrar em throttling provavel ou confirmado gera alerta`() {
        assertEquals(listOf(5_000L), instantesComAlerta(0L to NORMAL, 5_000L to THROTTLING_PROVAVEL))
        assertEquals(listOf(5_000L), instantesComAlerta(0L to AQUECENDO, 5_000L to THROTTLING_CONFIRMADO))
    }

    @Test
    fun `primeira leitura ja em throttling gera alerta`() {
        assertEquals(listOf(0L), instantesComAlerta(0L to THROTTLING_CONFIRMADO))
    }

    @Test
    fun `alerta leva o estado e o motivo do classificador`() {
        val resultado = ResultadoThrottling(THROTTLING_CONFIRMADO, "O Android reportou nível térmico 2.")

        assertEquals(resultado, RegraAlerta().avaliar(resultado, 0L))
    }

    @Test
    fun `mesmo estado nao repete o alerta mesmo depois do intervalo`() {
        assertEquals(
            listOf(0L),
            instantesComAlerta(
                0L to THROTTLING_CONFIRMADO,
                5_000L to THROTTLING_CONFIRMADO,
                600_000L to THROTTLING_CONFIRMADO,
            ),
        )
    }

    @Test
    fun `mudar de provavel para confirmado gera novo alerta`() {
        assertEquals(
            listOf(0L, 90_000L),
            instantesComAlerta(0L to THROTTLING_PROVAVEL, 90_000L to THROTTLING_CONFIRMADO),
        )
    }

    @Test
    fun `voltar ao normal e entrar de novo em throttling gera novo alerta`() {
        assertEquals(
            listOf(0L, 90_000L),
            instantesComAlerta(0L to THROTTLING_PROVAVEL, 5_000L to NORMAL, 90_000L to THROTTLING_PROVAVEL),
        )
    }

    @Test
    fun `mudanca dentro do intervalo espera e avisa no limite exato`() {
        assertEquals(
            listOf(0L, 60_000L),
            instantesComAlerta(
                0L to THROTTLING_PROVAVEL,
                5_000L to THROTTLING_CONFIRMADO,
                59_999L to THROTTLING_CONFIRMADO,
                60_000L to THROTTLING_CONFIRMADO,
                180_000L to THROTTLING_CONFIRMADO,
            ),
        )
    }

    @Test
    fun `aviso pendente e descartado se o throttling acabar antes do intervalo`() {
        assertEquals(
            listOf(0L),
            instantesComAlerta(0L to THROTTLING_PROVAVEL, 5_000L to THROTTLING_CONFIRMADO, 10_000L to NORMAL, 90_000L to NORMAL),
        )
    }

    @Test
    fun `leitura indeterminada no meio do throttling nao repete o alerta`() {
        assertEquals(
            listOf(0L),
            instantesComAlerta(0L to THROTTLING_CONFIRMADO, 5_000L to INDETERMINADO, 90_000L to THROTTLING_CONFIRMADO),
        )
    }

    @Test
    fun `intervalo minimo e configuravel`() {
        val leituras = arrayOf(0L to THROTTLING_PROVAVEL, 2_000L to THROTTLING_CONFIRMADO)

        assertEquals(listOf(0L, 2_000L), instantesComAlerta(*leituras, intervaloMinimoMs = 2_000L))
        assertEquals(listOf(0L), instantesComAlerta(*leituras, intervaloMinimoMs = 60_000L))
    }

    @Test
    fun `relogio que volta no tempo nao trava os alertas`() {
        assertEquals(
            listOf(100_000L, 50_000L),
            instantesComAlerta(100_000L to THROTTLING_PROVAVEL, 50_000L to THROTTLING_CONFIRMADO),
        )
    }

    @Test
    fun `intervalo zero ou negativo e rejeitado`() {
        assertThrows(IllegalArgumentException::class.java) { ConfiguracaoAlerta(intervaloMinimoMs = 0L) }
        assertThrows(IllegalArgumentException::class.java) { ConfiguracaoAlerta(intervaloMinimoMs = -1L) }
    }

    /** Passa as leituras pela regra e devolve os instantes em que ela mandou avisar. */
    private fun instantesComAlerta(
        vararg leituras: Pair<Long, EstadoThrottling>,
        intervaloMinimoMs: Long = ConfiguracaoAlerta().intervaloMinimoMs,
    ): List<Long> {
        val regra = RegraAlerta(ConfiguracaoAlerta(intervaloMinimoMs))
        return leituras
            .filter { (instanteMs, estado) -> regra.avaliar(ResultadoThrottling(estado, "motivo"), instanteMs) != null }
            .map { (instanteMs, _) -> instanteMs }
    }
}
