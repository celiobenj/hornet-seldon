package dev.hornet.observability.demonstracao

import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.BaselineDetector
import dev.hornet.observability.core.ClassificadorThrottling
import dev.hornet.observability.core.EstadoThrottling
import dev.hornet.observability.core.ResultadoThrottling
import dev.hornet.observability.core.Temperatura
import dev.hornet.observability.core.TelemetriaSource
import dev.hornet.observability.ui.AVISO_TETO_INDISPONIVEL
import dev.hornet.observability.ui.EstadoThrottlingTela
import dev.hornet.observability.ui.TelemetriaViewModel
import dev.hornet.observability.ui.mapearParaTela
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** O roteiro passa pelo detector e pelo classificador reais, como no app. */
class FonteDemonstracaoTest {

    @Test
    fun roteiroMostraOsCincoEstadosNaOrdem() {
        val estados = estadosDoRoteiro(FonteDemonstracao())

        assertEquals(
            listOf(
                EstadoThrottling.NORMAL,
                EstadoThrottling.AQUECENDO,
                EstadoThrottling.THROTTLING_PROVAVEL,
                EstadoThrottling.THROTTLING_CONFIRMADO,
                EstadoThrottling.INDETERMINADO,
            ),
            estados.semRepeticoesSeguidas(),
        )
    }

    @Test
    fun cadaFaseTemOEstadoEsperadoEmTodasAsAmostras() {
        val fases = estadosDoRoteiro(FonteDemonstracao()).chunked(FonteDemonstracao.AMOSTRAS_POR_FASE)

        assertEquals(FonteDemonstracao.QUANTIDADE_FASES, fases.size)
        assertEquals(ESTADOS_POR_FASE, fases.map { fase -> fase.toSet().single() })
    }

    @Test
    fun cadaFaseUsaARegraEsperadaDoClassificador() {
        val motivos = resultadosDoRoteiro(FonteDemonstracao())
            .chunked(FonteDemonstracao.AMOSTRAS_POR_FASE)
            .map { fase -> fase.last().motivo }

        assertTrue(motivos[3], motivos[3].startsWith("CPU a 57,5% da frequência máxima"))
        assertTrue(motivos[4], motivos[4].startsWith("Teto de frequência imposto a 85%"))
        assertTrue(motivos[5], motivos[5].startsWith("Teto de frequência imposto a 80%"))
        assertEquals("O Android reportou nível térmico 2.", motivos[6])
        assertEquals("Temperatura da bateria inválida.", motivos[7])
    }

    @Test
    fun faseDeSinaisAusentesMostraIndisponivelETemperaturaEmGrausCelsius() {
        val viewModel = viewModelComDemonstracao()
        viewModel.iniciarDemonstracao()
        repeat(FonteDemonstracao.AMOSTRAS_POR_FASE) { viewModel.amostrar() }

        val tela = mapearParaTela(viewModel.estado.value)

        assertEquals(EstadoThrottlingTela.NORMAL, tela.estado)
        assertEquals("${"%.1f".format(34.5)} °C", tela.temperaturaTexto)
        assertNull(tela.frequenciaAtualMhz)
        assertNull(tela.frequenciaMaximaMhz)
        assertNull(tela.tetoFrequenciaMhz)
        assertNull(tela.usoCpuPercentual)
        assertNull(tela.statusTermico)
        assertTrue(tela.motivo.endsWith(AVISO_TETO_INDISPONIVEL))
    }

    @Test
    fun faseDeTemperaturaInvalidaMostraDadosInsuficientesComStatusAlto() {
        val viewModel = viewModelComDemonstracao()
        viewModel.iniciarDemonstracao()
        repeat(FonteDemonstracao.TAMANHO_ROTEIRO - 1) { viewModel.amostrar() }

        val tela = mapearParaTela(viewModel.estado.value)

        assertEquals(EstadoThrottlingTela.DADOS_INSUFICIENTES, tela.estado)
        assertEquals("Temperatura da bateria inválida.", tela.motivo)
        assertEquals("Severo (3)", tela.statusTermico)
    }

    @Test
    fun roteiroRecomecaDepoisDaUltimaAmostra() {
        val fonte = FonteDemonstracao()
        val primeira = fonte.lerAtual()
        repeat(FonteDemonstracao.TAMANHO_ROTEIRO - 1) { fonte.lerAtual() }

        val depoisDoFim = fonte.lerAtual()

        assertEquals(primeira.temperaturaBateria, depoisDoFim.temperaturaBateria)
        assertEquals(primeira.statusTermico, depoisDoFim.statusTermico)
    }

    @Test
    fun segundaVoltaRepeteAMesmaSequenciaDeEstados() {
        val viewModel = viewModelComDemonstracao()
        viewModel.iniciarDemonstracao()
        val estados = mutableListOf(viewModel.estado.value.resultado?.estado)
        repeat(FonteDemonstracao.TAMANHO_ROTEIRO * 2 - 1) {
            viewModel.amostrar()
            estados += viewModel.estado.value.resultado?.estado
        }

        val primeiraVolta = estados.take(FonteDemonstracao.TAMANHO_ROTEIRO)
        val segundaVolta = estados.drop(FonteDemonstracao.TAMANHO_ROTEIRO)
        assertEquals(primeiraVolta, segundaVolta)
    }

    @Test
    fun telaMostraSimulacaoEOsEstadosDaTelaNaOrdem() {
        val viewModel = viewModelComDemonstracao()

        viewModel.iniciarDemonstracao()
        val telas = mutableListOf(mapearParaTela(viewModel.estado.value))
        repeat(FonteDemonstracao.TAMANHO_ROTEIRO - 1) {
            viewModel.amostrar()
            telas += mapearParaTela(viewModel.estado.value)
        }

        assertTrue(telas.all { it.simulacao })
        assertEquals(
            listOf(
                EstadoThrottlingTela.NORMAL,
                EstadoThrottlingTela.AQUECENDO,
                EstadoThrottlingTela.THROTTLING_PROVAVEL,
                EstadoThrottlingTela.THROTTLING_CONFIRMADO,
                EstadoThrottlingTela.DADOS_INSUFICIENTES,
            ),
            telas.map { it.estado }.semRepeticoesSeguidas(),
        )
    }

    @Test
    fun sairDaDemonstracaoVoltaAFonteRealSemDadosSimulados() {
        val viewModel = viewModelComDemonstracao()
        viewModel.iniciarDemonstracao()
        repeat(5) { viewModel.amostrar() }

        viewModel.pararDemonstracao()
        assertFalse(viewModel.estado.value.simulacao)
        assertTrue(viewModel.estado.value.historico.isEmpty())

        viewModel.amostrar()
        assertEquals(30.0, viewModel.estado.value.amostra?.temperaturaBateria?.celsius ?: 0.0, 0.0001)
        assertEquals(1, viewModel.estado.value.historico.size)
    }

    @Test
    fun entrarNaDemonstracaoDescartaOHistoricoReal() {
        val viewModel = viewModelComDemonstracao()
        repeat(3) { viewModel.amostrar() }

        viewModel.iniciarDemonstracao()

        assertTrue(viewModel.estado.value.simulacao)
        assertEquals(1, viewModel.estado.value.historico.size)
        assertEquals(31.0, viewModel.estado.value.amostra?.temperaturaBateria?.celsius ?: 0.0, 0.0001)
    }

    private fun estadosDoRoteiro(fonte: FonteDemonstracao): List<EstadoThrottling> =
        resultadosDoRoteiro(fonte).map { it.estado }

    private fun resultadosDoRoteiro(fonte: FonteDemonstracao): List<ResultadoThrottling> {
        val detector = BaselineDetector()
        val classificador = ClassificadorThrottling()
        return List(FonteDemonstracao.TAMANHO_ROTEIRO) {
            val amostra = fonte.lerAtual()
            classificador.classificar(amostra, detector.avaliar(amostra.temperaturaBateria))
        }
    }

    private fun viewModelComDemonstracao() = TelemetriaViewModel(
        fonte = FonteRealFalsa,
        detector = BaselineDetector(),
        classificador = ClassificadorThrottling(),
    )

    private fun <T> List<T>.semRepeticoesSeguidas(): List<T> =
        filterIndexed { indice, valor -> indice == 0 || this[indice - 1] != valor }

    private companion object {
        val ESTADOS_POR_FASE = listOf(
            EstadoThrottling.NORMAL,
            EstadoThrottling.NORMAL,
            EstadoThrottling.AQUECENDO,
            EstadoThrottling.THROTTLING_PROVAVEL,
            EstadoThrottling.THROTTLING_PROVAVEL,
            EstadoThrottling.THROTTLING_CONFIRMADO,
            EstadoThrottling.THROTTLING_CONFIRMADO,
            EstadoThrottling.INDETERMINADO,
        )
    }

    /** Fonte real falsa: sempre 30 °C, para distinguir dos dados da demonstração. */
    private object FonteRealFalsa : TelemetriaSource {
        override fun lerAtual(): AmostraTelemetria = AmostraTelemetria(
            instanteMs = 0L,
            temperaturaBateria = Temperatura.deCelsius(30.0),
        )
    }
}
