package dev.hornet.observability.ui

import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.Avaliacao
import dev.hornet.observability.core.EstadoThrottling
import dev.hornet.observability.core.ResultadoThrottling
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class IndicadorCarregamentoTest {

    @Test
    fun mapeadorRepassaOCampoCarregandoDaAmostra() {
        assertEquals(true, telaCom(carregando = true).carregando)
        assertEquals(false, telaCom(carregando = false).carregando)
        assertNull(telaCom(carregando = null).carregando)
    }

    @Test
    fun semAmostraOCarregamentoFicaNulo() {
        assertNull(mapearParaTela(TelemetriaUiState()).carregando)
    }

    @Test
    fun textoDaCaixaBateriaParaCadaValor() {
        assertEquals("Carregando", textoCarregamento(true))
        assertEquals("Na bateria", textoCarregamento(false))
        assertEquals("indisponível", textoCarregamento(null))
    }

    @Test
    fun observacaoSoApareceQuandoEstaCarregando() {
        assertEquals("Carregar também aquece a bateria.", observacaoCarregamento(true))
        assertNull(observacaoCarregamento(false))
        assertNull(observacaoCarregamento(null))
    }

    private fun telaCom(carregando: Boolean?): EstadoTelaMultiSinal = mapearParaTela(
        TelemetriaUiState(
            amostra = AmostraTelemetria(
                instanteMs = 0L,
                temperaturaBateria = Temperatura.deCelsius(32.0),
                carregando = carregando,
            ),
            avaliacao = Avaliacao(Temperatura.deCelsius(32.0), StatusLeitura.NORMAL),
            resultado = ResultadoThrottling(EstadoThrottling.NORMAL, "Normal."),
        ),
    )
}
