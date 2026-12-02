package dev.hornet.observability

import dev.hornet.observability.core.ConfiguracaoDetector
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import org.junit.Assert.assertEquals
import org.junit.Test

class ConfiguracaoDetectorAppTest {

    @Test
    fun configuracaoDoAppUsaPisoDeMeioGrauSemAlterarPadraoDoCore() {
        val configApp = criarConfiguracaoDetectorApp()
        val configCore = ConfiguracaoDetector()

        assertEquals(0.5, configApp.pisoDesvioCelsius, 1e-9)
        assertEquals(2.0, configApp.variacaoMinimaPicoCelsius, 1e-9)

        assertEquals(0.1, configCore.pisoDesvioCelsius, 1e-9)
        assertEquals(0.0, configCore.variacaoMinimaPicoCelsius, 1e-9)
    }

    @Test
    fun detectorDoAppAplicaPisoDeMeioGrauEAbsorveSaltoDeUmPontoQuatro() {
        val detector = criarDetectorApp()
        repeat(10) {
            assertEquals(StatusLeitura.SEM_BASE, detector.avaliar(Temperatura.deCelsius(32.3)).status)
        }

        val variacaoPequena = detector.avaliar(Temperatura.deCelsius(32.4))
        assertEquals(StatusLeitura.NORMAL, variacaoPequena.status)
        assertEquals(0.5, variacaoPequena.desvio!!, 1e-9)
        assertEquals(0.2, variacaoPequena.zScore!!, 1e-9)

        val detectorSalto = criarDetectorApp()
        repeat(10) { detectorSalto.avaliar(Temperatura.deCelsius(32.3)) }
        val saltoP3 = detectorSalto.avaliar(Temperatura.deCelsius(33.7))
        assertEquals(StatusLeitura.NORMAL, saltoP3.status)
        assertEquals(0.5, saltoP3.desvio!!, 1e-9)
        assertEquals(2.8, saltoP3.zScore!!, 1e-9)
    }

    @Test
    fun detectorDoAppExigeVariacaoMinimaEDetectaPicoSimulado() {
        val detector = criarDetectorApp()
        repeat(10) { detector.avaliar(Temperatura.deCelsius(32.3)) }

        // z = 1,6 / 0,5 = 3,2 > 3,0, mas variacao < 2,0 °C continua NORMAL.
        val abaixoDaVariacaoMinima = detector.avaliar(Temperatura.deCelsius(33.9))
        assertEquals(StatusLeitura.NORMAL, abaixoDaVariacaoMinima.status)

        val detectorPico = criarDetectorApp()
        repeat(10) { detectorPico.avaliar(Temperatura.deCelsius(32.3)) }
        val picoSimulado = detectorPico.avaliar(Temperatura.deCelsius(38.3))
        assertEquals(StatusLeitura.PICO, picoSimulado.status)
        assertEquals(12.0, picoSimulado.zScore!!, 1e-9)
    }
}
