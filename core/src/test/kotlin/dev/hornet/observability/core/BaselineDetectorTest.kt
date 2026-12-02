package dev.hornet.observability.core

import org.junit.Assert.assertEquals
import org.junit.Test

class BaselineDetectorTest {

    private val detector = BaselineDetector()
    private val tolerancia = 1e-9

    @Test
    fun `V-01 calibra com dez leituras e classifica a decima primeira como normal`() {
        repeat(10) { conferirSemEstatisticas(30.0, StatusLeitura.SEM_BASE) }

        conferirEstatisticas(avaliar(30.0), StatusLeitura.NORMAL, 30.0, 0.1, 0.0)
    }

    @Test
    fun `V-02 detecta um pico de seis graus e aceita a leitura seguinte na base`() {
        preencherBaseConstante()

        conferirEstatisticas(avaliar(36.0), StatusLeitura.PICO, 30.0, 0.1, 60.0)
        conferirEstatisticas(avaliar(30.0), StatusLeitura.NORMAL, 30.0, 0.1, 0.0)
    }

    @Test
    fun `V-03 usa o piso do desvio e aceita dois decimos acima da base`() {
        preencherBaseConstante()

        conferirEstatisticas(avaliar(30.2), StatusLeitura.NORMAL, 30.0, 0.1, 2.0)
    }

    @Test
    fun `V-04 usa o piso do desvio e detecta pico de meio grau`() {
        preencherBaseConstante()

        conferirEstatisticas(avaliar(30.5), StatusLeitura.PICO, 30.0, 0.1, 5.0)
    }

    @Test
    fun `V-05 aceita leitura com z igual a k`() {
        preencherBaseAlternada()

        conferirEstatisticas(avaliar(32.0), StatusLeitura.NORMAL, 30.5, 0.5, 3.0)
    }

    @Test
    fun `V-06 detecta pico com z acima de k`() {
        preencherBaseAlternada()

        conferirEstatisticas(avaliar(32.1), StatusLeitura.PICO, 30.5, 0.5, 3.2)
    }

    @Test
    fun `aceita leitura em decimos no limite e detecta pico no decimo seguinte`() {
        repeat(10) { detector.avaliar(Temperatura.deDecimosDeCelsius(300)) }

        val leituraNoLimite = detector.avaliar(Temperatura.deDecimosDeCelsius(303))
        conferirEstatisticas(leituraNoLimite, StatusLeitura.NORMAL, 30.0, 0.1, 3.0)

        val leituraAcimaDoLimite = detector.avaliar(Temperatura.deDecimosDeCelsius(304))
        conferirEstatisticas(leituraAcimaDoLimite, StatusLeitura.PICO, 30.03, 0.1, 3.7)
    }

    @Test
    fun `V-07 aplica o limiar inclusivo desde a primeira leitura`() {
        conferirSemEstatisticas(45.0, StatusLeitura.LIMIAR_EXCEDIDO)
    }

    @Test
    fun `V-08 calibra com primeira leitura abaixo do limiar`() {
        conferirSemEstatisticas(44.9, StatusLeitura.SEM_BASE)
    }

    @Test
    fun `V-09 aceita o maximo da faixa e invalida valores acima dela`() {
        conferirSemEstatisticas(60.0, StatusLeitura.LIMIAR_EXCEDIDO)
        conferirSemEstatisticas(60.1, StatusLeitura.INVALIDA)
    }

    @Test
    fun `V-10 aceita o minimo da faixa e invalida valores abaixo dela`() {
        conferirSemEstatisticas(0.0, StatusLeitura.SEM_BASE)
        conferirSemEstatisticas(-0.1, StatusLeitura.INVALIDA)
    }

    @Test
    fun `V-11 invalida NaN e os dois infinitos`() {
        conferirSemEstatisticas(Double.NaN, StatusLeitura.INVALIDA)
        conferirSemEstatisticas(Double.POSITIVE_INFINITY, StatusLeitura.INVALIDA)
        conferirSemEstatisticas(Double.NEGATIVE_INFINITY, StatusLeitura.INVALIDA)
    }

    @Test
    fun `V-12 aceita uma queda brusca de temperatura`() {
        preencherBaseConstante()

        conferirEstatisticas(avaliar(24.0), StatusLeitura.NORMAL, 30.0, 0.1, -60.0)
    }

    @Test
    fun `V-13 volta a calibrar depois de reiniciar`() {
        preencherBaseConstante()
        detector.reiniciar()

        repeat(10) { conferirSemEstatisticas(30.0, StatusLeitura.SEM_BASE) }
        conferirEstatisticas(avaliar(30.0), StatusLeitura.NORMAL, 30.0, 0.1, 0.0)
    }

    @Test
    fun `V-14 preserva a base apos pico limiar e leitura invalida`() {
        preencherBaseConstante()

        conferirEstatisticas(avaliar(36.0), StatusLeitura.PICO, 30.0, 0.1, 60.0)
        conferirSemEstatisticas(45.0, StatusLeitura.LIMIAR_EXCEDIDO)
        conferirSemEstatisticas(Double.NaN, StatusLeitura.INVALIDA)

        conferirEstatisticas(avaliar(30.0), StatusLeitura.NORMAL, 30.0, 0.1, 0.0)
    }

    @Test
    fun `usa a configuracao recebida e inclui leituras normais na janela`() {
        val detectorConfigurado = BaselineDetector(
            ConfiguracaoDetector(
                janela = 2,
                k = 2.0,
                pisoDesvioCelsius = 1.0,
                limiarCelsius = 10.0,
                faixaMinimaCelsius = -5.0,
                faixaMaximaCelsius = 12.0,
            ),
        )

        assertEquals(StatusLeitura.SEM_BASE, avaliar(-5.0, detectorConfigurado).status)
        assertEquals(StatusLeitura.INVALIDA, avaliar(-5.1, detectorConfigurado).status)
        assertEquals(StatusLeitura.SEM_BASE, avaliar(-4.0, detectorConfigurado).status)
        conferirEstatisticas(avaliar(-2.5, detectorConfigurado), StatusLeitura.NORMAL, -4.5, 1.0, 2.0)
        conferirEstatisticas(avaliar(-3.25, detectorConfigurado), StatusLeitura.NORMAL, -3.25, 1.0, 0.0)
        assertEquals(StatusLeitura.PICO, avaliar(0.0, detectorConfigurado).status)
        assertEquals(StatusLeitura.LIMIAR_EXCEDIDO, avaliar(10.0, detectorConfigurado).status)
        assertEquals(StatusLeitura.LIMIAR_EXCEDIDO, avaliar(12.0, detectorConfigurado).status)
        assertEquals(StatusLeitura.INVALIDA, avaliar(12.1, detectorConfigurado).status)
    }

    @Test
    fun `variacao minima do pico mantem o comportamento da v1 quando e zero`() {
        assertEquals(0.0, ConfiguracaoDetector().variacaoMinimaPicoCelsius, 0.0)
    }

    @Test
    fun `salto de 1,4 grau da bateria nao vira pico com variacao minima de 2 graus`() {
        val detectorDoApp = BaselineDetector(ConfiguracaoDetector(variacaoMinimaPicoCelsius = 2.0))
        repeat(11) { avaliar(32.3, detectorDoApp) }

        val salto = avaliar(33.7, detectorDoApp)

        assertEquals(StatusLeitura.NORMAL, salto.status)
        assertEquals(14.0, salto.zScore ?: 0.0, 1e-6)
    }

    @Test
    fun `a leitura em degrau entra na janela e a base acompanha a bateria`() {
        val detectorDoApp = BaselineDetector(ConfiguracaoDetector(variacaoMinimaPicoCelsius = 2.0))
        repeat(11) { avaliar(32.3, detectorDoApp) }

        avaliar(33.7, detectorDoApp)
        val mediaAposSalto = avaliar(33.7, detectorDoApp).media ?: 0.0

        assertEquals(32.3 + 1.4 / 10.0, mediaAposSalto, 1e-9)
    }

    @Test
    fun `pico de seis graus continua detectado com variacao minima de 2 graus`() {
        val detectorDoApp = BaselineDetector(ConfiguracaoDetector(variacaoMinimaPicoCelsius = 2.0))
        repeat(11) { avaliar(30.0, detectorDoApp) }

        assertEquals(StatusLeitura.PICO, avaliar(36.0, detectorDoApp).status)
    }

    @Test
    fun `variacao exatamente igual ao minimo ainda e pico`() {
        val detectorDoApp = BaselineDetector(ConfiguracaoDetector(variacaoMinimaPicoCelsius = 2.0))
        repeat(11) { avaliar(30.0, detectorDoApp) }

        assertEquals(StatusLeitura.PICO, avaliar(32.0, detectorDoApp).status)
    }

    @Test
    fun `perfil do app com piso 0,5 e variacao minima 2,0 absorve P3 e detecta pico de 2 graus`() {
        val configuracaoApp = ConfiguracaoDetector(
            pisoDesvioCelsius = 0.5,
            variacaoMinimaPicoCelsius = 2.0,
        )
        fun novoDetectorCalibrado(): BaselineDetector = BaselineDetector(configuracaoApp).also { det ->
            repeat(11) { avaliar(32.3, det) }
        }

        val detectorSaltoP3 = novoDetectorCalibrado()
        val saltoP3 = avaliar(33.7, detectorSaltoP3)
        conferirEstatisticas(saltoP3, StatusLeitura.NORMAL, 32.3, 0.5, 2.8)

        val detectorZAltoAbaixoDaVariacao = novoDetectorCalibrado()
        val leituraAbaixoDaVariacao = avaliar(33.9, detectorZAltoAbaixoDaVariacao)
        conferirEstatisticas(leituraAbaixoDaVariacao, StatusLeitura.NORMAL, 32.3, 0.5, 3.2)

        val detectorLimiteVariacao = BaselineDetector(configuracaoApp).also { det ->
            repeat(11) { avaliar(30.0, det) }
        }
        val picoLimite = avaliar(32.0, detectorLimiteVariacao)
        conferirEstatisticas(picoLimite, StatusLeitura.PICO, 30.0, 0.5, 4.0)

        val detectorAcimaDaVariacao = novoDetectorCalibrado()
        val picoAcimaDaVariacao = avaliar(34.4, detectorAcimaDaVariacao)
        conferirEstatisticas(picoAcimaDaVariacao, StatusLeitura.PICO, 32.3, 0.5, 4.2)

        val detectorPicoSeisGraus = novoDetectorCalibrado()
        val picoSeisGraus = avaliar(38.3, detectorPicoSeisGraus)
        conferirEstatisticas(picoSeisGraus, StatusLeitura.PICO, 32.3, 0.5, 12.0)
    }

    private fun avaliar(celsius: Double, detector: AnomalyDetector = this.detector): Avaliacao =
        detector.avaliar(Temperatura.deCelsius(celsius))

    private fun preencherBaseConstante() {
        repeat(11) { avaliar(30.0) }
    }

    private fun preencherBaseAlternada() {
        repeat(5) {
            avaliar(30.0)
            avaliar(31.0)
        }
    }

    private fun conferirSemEstatisticas(celsius: Double, status: StatusLeitura) {
        assertEquals(Avaliacao(Temperatura.deCelsius(celsius), status), avaliar(celsius))
    }

    private fun conferirEstatisticas(
        avaliacao: Avaliacao,
        status: StatusLeitura,
        media: Double,
        desvio: Double,
        zScore: Double,
    ) {
        assertEquals(status, avaliacao.status)
        assertEquals(media, requireNotNull(avaliacao.media), tolerancia)
        assertEquals(desvio, requireNotNull(avaliacao.desvio), tolerancia)
        assertEquals(zScore, requireNotNull(avaliacao.zScore), tolerancia)
    }
}
