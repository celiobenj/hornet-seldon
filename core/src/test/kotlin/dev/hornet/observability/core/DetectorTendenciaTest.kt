package dev.hornet.observability.core

import java.util.Locale
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Testes unitarios, de regressao de falsos positivos e comparacao reproduzivel
 * do DetectorTendencia (CUSUM unilateral + taxa suavizada por EMA) frente ao BaselineDetector.
 */
class DetectorTendenciaTest {

    private val tolerancia = 1e-9

    @Test
    fun `configuracao valida parametros invalidos com IllegalArgumentException`() {
        exigirArgumentoInvalido { ConfiguracaoTendencia(janelaBase = 1) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(janelaBase = 0) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(janelaTaxaLeituras = 0) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(intervaloPadraoMs = 0L) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(intervaloPadraoMs = -5_000L) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(fatorSuavizacaoEma = 0.0) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(fatorSuavizacaoEma = -0.1) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(fatorSuavizacaoEma = 1.01) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(fatorSuavizacaoEma = Double.NaN) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(fatorSuavizacaoEma = Double.POSITIVE_INFINITY) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(folgaCusumCelsius = -0.1) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(folgaCusumCelsius = Double.NaN) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(limiarCusumCelsius = 0.0) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(limiarCusumCelsius = -1.0) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(limiarCusumCelsius = Double.POSITIVE_INFINITY) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(desvioMaximoPorLeituraCelsius = 0.0) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(desvioMaximoPorLeituraCelsius = Double.NaN) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(limiarTaxaCelsiusPorMinuto = 0.0) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(limiarTaxaCelsiusPorMinuto = Double.NaN) }
        exigirArgumentoInvalido {
            ConfiguracaoTendencia(faixaMinimaCelsius = 40.0, faixaMaximaCelsius = 40.0)
        }
        exigirArgumentoInvalido {
            ConfiguracaoTendencia(faixaMinimaCelsius = 50.0, faixaMaximaCelsius = 40.0)
        }
        exigirArgumentoInvalido { ConfiguracaoTendencia(faixaMinimaCelsius = Double.NaN) }
        exigirArgumentoInvalido { ConfiguracaoTendencia(faixaMaximaCelsius = Double.POSITIVE_INFINITY) }

        val validaNosLimites = ConfiguracaoTendencia(
            janelaBase = 2,
            janelaTaxaLeituras = 1,
            intervaloPadraoMs = 1L,
            fatorSuavizacaoEma = 1.0,
            folgaCusumCelsius = 0.0,
        )
        assertEquals(2, validaNosLimites.janelaBase)
        assertEquals(1.0, validaNosLimites.fatorSuavizacaoEma, 0.0)
        assertEquals(0.0, validaNosLimites.folgaCusumCelsius, 0.0)
    }

    @Test
    fun `serie curta retorna SEM_BASE nas dez primeiras leituras validas`() {
        val detector = DetectorTendencia()

        repeat(10) { indice ->
            val avaliacao = detector.avaliar(Temperatura.deCelsius(30.0), indice * 5_000L)
            assertEquals(StatusTendencia.SEM_BASE, avaliacao.status)
            assertFalse(avaliacao.aquecimentoGradual)
            assertFalse(avaliacao.cusumAcionado)
            assertFalse(avaliacao.taxaAcionada)
            assertNull(avaliacao.referenciaCelsius)
            assertNull(avaliacao.cusumCelsius)
            assertNull(avaliacao.taxaCelsiusPorMinuto)
            assertEquals(30.0, requireNotNull(avaliacao.temperaturaSuavizadaCelsius), tolerancia)
        }

        val decimaPrimeira = detector.avaliar(Temperatura.deCelsius(30.0), 50_000L)
        assertEquals(StatusTendencia.ESTAVEL, decimaPrimeira.status)
        assertEquals(30.0, requireNotNull(decimaPrimeira.referenciaCelsius), tolerancia)
    }

    @Test
    fun `leituras invalidas retornam INVALIDA sem corromper base cusum ou ema`() {
        val detector = DetectorTendencia()
        val invalidas = listOf(
            Double.NaN,
            Double.POSITIVE_INFINITY,
            Double.NEGATIVE_INFINITY,
            -0.1,
            60.1,
        )

        repeat(5) { indice ->
            val avaliacao = detector.avaliar(Temperatura.deCelsius(30.0), indice * 5_000L)
            assertEquals(StatusTendencia.SEM_BASE, avaliacao.status)
        }

        for (valorInvalido in invalidas) {
            val avaliacao = detector.avaliar(Temperatura.deCelsius(valorInvalido), 25_000L)
            assertEquals(StatusTendencia.INVALIDA, avaliacao.status)
            assertFalse(avaliacao.aquecimentoGradual)
            assertNull(avaliacao.referenciaCelsius)
            assertNull(avaliacao.cusumCelsius)
            assertNull(avaliacao.temperaturaSuavizadaCelsius)
            assertNull(avaliacao.taxaCelsiusPorMinuto)
        }

        repeat(5) { passo ->
            val avaliacao = detector.avaliar(Temperatura.deCelsius(30.0), (5 + passo) * 5_000L)
            assertEquals(StatusTendencia.SEM_BASE, avaliacao.status)
        }

        for (valorInvalido in invalidas) {
            val avaliacao = detector.avaliar(Temperatura.deCelsius(valorInvalido), 50_000L)
            assertEquals(StatusTendencia.INVALIDA, avaliacao.status)
        }

        val aposInvalidas = detector.avaliar(Temperatura.deCelsius(30.0), 50_000L)
        assertEquals(StatusTendencia.ESTAVEL, aposInvalidas.status)
        assertEquals(30.0, requireNotNull(aposInvalidas.referenciaCelsius), tolerancia)
        assertEquals(0.0, requireNotNull(aposInvalidas.cusumCelsius), tolerancia)
        assertEquals(30.0, requireNotNull(aposInvalidas.temperaturaSuavizadaCelsius), tolerancia)
        assertEquals(0.0, requireNotNull(aposInvalidas.taxaCelsiusPorMinuto), tolerancia)
    }

    @Test
    fun `extremos validos da faixa zero e sessenta graus sao aceitos`() {
        val detectorMinimo = DetectorTendencia()
        val primeiraMinima = detectorMinimo.avaliar(Temperatura.deCelsius(0.0), 0L)
        assertEquals(StatusTendencia.SEM_BASE, primeiraMinima.status)
        assertEquals(0.0, requireNotNull(primeiraMinima.temperaturaSuavizadaCelsius), tolerancia)

        val detectorMaximo = DetectorTendencia()
        val primeiraMaxima = detectorMaximo.avaliar(Temperatura.deCelsius(60.0), 0L)
        assertEquals(StatusTendencia.SEM_BASE, primeiraMaxima.status)
        assertEquals(60.0, requireNotNull(primeiraMaxima.temperaturaSuavizadaCelsius), tolerancia)
    }

    @Test
    fun `temperatura constante permanece estavel com cusum e taxa zerados`() {
        val cenario = GeradorSerieRampa.controleEstavelConstante()
        val detector = DetectorTendencia()
        val avaliacoes = avaliarCenario(detector, cenario)

        for (indice in 10 until avaliacoes.size) {
            val avaliacao = avaliacoes[indice]
            assertEquals(StatusTendencia.ESTAVEL, avaliacao.status)
            assertFalse(avaliacao.aquecimentoGradual)
            assertFalse(avaliacao.cusumAcionado)
            assertFalse(avaliacao.taxaAcionada)
            assertEquals(32.3, requireNotNull(avaliacao.referenciaCelsius), tolerancia)
            assertEquals(0.0, requireNotNull(avaliacao.cusumCelsius), tolerancia)
            assertEquals(0.0, requireNotNull(avaliacao.taxaCelsiusPorMinuto), tolerancia)
        }
    }

    @Test
    fun `resfriamento gradual e queda brusca mantem cusum zerado e status estavel`() {
        val cenario = GeradorSerieRampa.controleResfriamento()
        val detector = DetectorTendencia()
        val avaliacoes = avaliarCenario(detector, cenario)

        val avaliacoesPosCalibracao = avaliacoes.drop(10)
        assertTrue(avaliacoesPosCalibracao.all { it.status == StatusTendencia.ESTAVEL })
        assertTrue(avaliacoesPosCalibracao.all { !it.aquecimentoGradual })
        assertTrue(avaliacoesPosCalibracao.all { !it.cusumAcionado && !it.taxaAcionada })
        assertTrue(avaliacoesPosCalibracao.all { requireNotNull(it.cusumCelsius) == 0.0 })

        val taxasDuranteQueda = avaliacoes.subList(35, 170).map { requireNotNull(it.taxaCelsiusPorMinuto) }
        assertTrue(
            "Esperava taxa negativa durante o resfriamento",
            taxasDuranteQueda.all { it < 0.0 },
        )

        val aposQuedaBrusca = avaliacoes[175]
        assertEquals(StatusTendencia.ESTAVEL, aposQuedaBrusca.status)
        assertEquals(0.0, requireNotNull(aposQuedaBrusca.cusumCelsius), tolerancia)
        assertTrue(requireNotNull(aposQuedaBrusca.taxaCelsiusPorMinuto) < 0.0)
    }

    @Test
    fun `ruido normal mantem taxa de falsos positivos abaixo de cinco por cento`() {
        val cenario = GeradorSerieRampa.controleRuidoLeve()
        val detector = DetectorTendencia()
        val avaliacoes = avaliarCenario(detector, cenario)
        val posCalibracao = avaliacoes.drop(10)

        val taxaFpCusum = posCalibracao.count { it.cusumAcionado }.toDouble() / posCalibracao.size
        val taxaFpTaxa = posCalibracao.count { it.taxaAcionada }.toDouble() / posCalibracao.size
        val taxaFpCombinado = posCalibracao.count { it.aquecimentoGradual }.toDouble() / posCalibracao.size

        assertTrue("FP do CUSUM acima de 5%: $taxaFpCusum", taxaFpCusum <= 0.05)
        assertTrue("FP da taxa EMA acima de 5%: $taxaFpTaxa", taxaFpTaxa <= 0.05)
        assertTrue("FP combinado acima de 5%: $taxaFpCombinado", taxaFpCombinado <= 0.05)
    }

    @Test
    fun `pico isolado de seis graus nao dispara aquecimento gradual nem contamina leituras seguintes`() {
        val detector = DetectorTendencia()
        var instanteMs = 0L

        repeat(15) {
            detector.avaliar(Temperatura.deCelsius(30.0), instanteMs)
            instanteMs += 5_000L
        }

        val noPico = detector.avaliar(Temperatura.deCelsius(36.0), instanteMs)
        instanteMs += 5_000L

        assertEquals(StatusTendencia.ESTAVEL, noPico.status)
        assertFalse(noPico.aquecimentoGradual)
        assertFalse(noPico.cusumAcionado)
        assertFalse(noPico.taxaAcionada)
        assertEquals(1.0, requireNotNull(noPico.cusumCelsius), tolerancia)

        val leiturasSeguintes = List(12) {
            val avaliacao = detector.avaliar(Temperatura.deCelsius(30.0), instanteMs)
            instanteMs += 5_000L
            avaliacao
        }

        assertTrue(leiturasSeguintes.all { it.status == StatusTendencia.ESTAVEL })
        assertTrue(leiturasSeguintes.all { !it.cusumAcionado && !it.taxaAcionada })
        assertEquals(0.0, requireNotNull(leiturasSeguintes[2].cusumCelsius), tolerancia)
    }

    @Test
    fun `timestamps repetidos ou regressivos retornam taxa nula sem excecao`() {
        val detector = DetectorTendencia()

        repeat(10) { indice ->
            detector.avaliar(Temperatura.deCelsius(30.0 + indice * 0.1), 1_000L)
        }

        val comTimestampRepetido = detector.avaliar(Temperatura.deCelsius(31.5), 1_000L)
        assertNull(comTimestampRepetido.taxaCelsiusPorMinuto)
        assertFalse(comTimestampRepetido.taxaAcionada)

        val comTimestampRegressivo = detector.avaliar(Temperatura.deCelsius(32.0), 500L)
        assertNull(comTimestampRegressivo.taxaCelsiusPorMinuto)
        assertFalse(comTimestampRegressivo.taxaAcionada)

        val comTimestampValido = detector.avaliar(Temperatura.deCelsius(32.5), 61_000L)
        val taxaRecuperada = requireNotNull(comTimestampValido.taxaCelsiusPorMinuto)
        assertTrue(taxaRecuperada.isFinite())
    }

    @Test
    fun `taxa permanece nula enquanto janela da taxa excede a janela base`() {
        val configuracao = ConfiguracaoTendencia(janelaBase = 5, janelaTaxaLeituras = 8)
        val detector = DetectorTendencia(configuracao)

        val avaliacoes = List(10) { indice ->
            detector.avaliar(Temperatura.deCelsius(30.0 + indice * 0.2), indice * 5_000L)
        }

        for (indice in 0..4) {
            assertEquals(StatusTendencia.SEM_BASE, avaliacoes[indice].status)
        }
        for (indice in 5..7) {
            assertNotNull(avaliacoes[indice].cusumCelsius)
            assertNull(avaliacoes[indice].taxaCelsiusPorMinuto)
            assertFalse(avaliacoes[indice].taxaAcionada)
        }
        assertNotNull(avaliacoes[8].taxaCelsiusPorMinuto)
    }

    @Test
    fun `sobrecarga sem timestamp equivale a timestamps avancando no intervalo padrao`() {
        val cenario = GeradorSerieRampa.rampaLentaComRuido()
        val detectorComTimestamp = DetectorTendencia()
        val detectorSintetico = DetectorTendencia()

        for ((indice, leitura) in cenario.leituras.withIndex()) {
            val esperado = detectorComTimestamp.avaliar(leitura, indice * cenario.intervaloMs)
            val obtido = detectorSintetico.avaliar(leitura)
            assertEquals("Divergencia no indice $indice", esperado, obtido)
        }
    }

    @Test
    fun `reiniciar limpa estado interno e reinicia calibracao e relogio sintetico`() {
        val detector = DetectorTendencia()
        val rampa = GeradorSerieRampa.rampaLentaPura()

        val avaliacoesAntes = rampa.leituras.map { detector.avaliar(it) }
        assertTrue(avaliacoesAntes.any { it.aquecimentoGradual })

        detector.reiniciar()

        repeat(10) {
            val avaliacao = detector.avaliar(Temperatura.deCelsius(25.0))
            assertEquals(StatusTendencia.SEM_BASE, avaliacao.status)
            assertNull(avaliacao.referenciaCelsius)
            assertNull(avaliacao.cusumCelsius)
            assertNull(avaliacao.taxaCelsiusPorMinuto)
        }

        val aposNovaCalibracao = detector.avaliar(Temperatura.deCelsius(25.0))
        assertEquals(StatusTendencia.ESTAVEL, aposNovaCalibracao.status)
        assertEquals(25.0, requireNotNull(aposNovaCalibracao.referenciaCelsius), tolerancia)
        assertEquals(0.0, requireNotNull(aposNovaCalibracao.cusumCelsius), tolerancia)
        assertEquals(0.0, requireNotNull(aposNovaCalibracao.taxaCelsiusPorMinuto), tolerancia)
    }

    @Test
    fun `reiniciar em detector vazio nao falha e permite calibracao normal`() {
        val detector = DetectorTendencia()
        detector.reiniciar()

        val primeira = detector.avaliar(Temperatura.deCelsius(30.0))
        assertEquals(StatusTendencia.SEM_BASE, primeira.status)
    }

    @Test
    fun `cusum respeita teto de saturacao e desarma quando temperatura retorna a base`() {
        val configuracao = ConfiguracaoTendencia()
        val detector = DetectorTendencia(configuracao)
        var instanteMs = 0L

        repeat(10) {
            detector.avaliar(Temperatura.deCelsius(30.0), instanteMs)
            instanteMs += 5_000L
        }

        // Elevacao sustentada satura o CUSUM no teto 2 * limiar = 8,0 C.
        lateinit var duranteAquecimento: AvaliacaoTendencia
        repeat(20) {
            duranteAquecimento = detector.avaliar(Temperatura.deCelsius(33.0), instanteMs)
            instanteMs += 5_000L
        }
        assertTrue(duranteAquecimento.cusumAcionado)
        assertEquals(
            configuracao.limiarCusumCelsius * 2.0,
            requireNotNull(duranteAquecimento.cusumCelsius),
            tolerancia,
        )

        // Retorno a base desarma o CUSUM rapidamente gracas ao teto.
        lateinit var aposRetorno: AvaliacaoTendencia
        repeat(20) {
            aposRetorno = detector.avaliar(Temperatura.deCelsius(30.0), instanteMs)
            instanteMs += 5_000L
        }
        assertFalse(aposRetorno.cusumAcionado)
        assertEquals(0.0, requireNotNull(aposRetorno.cusumCelsius), tolerancia)
        assertEquals(StatusTendencia.ESTAVEL, aposRetorno.status)
    }

    @Test
    fun `detector de tendencia detecta todas as rampas lentas abaixo de 45 graus`() {
        val rampas = listOf(
            GeradorSerieRampa.rampaLentaPura(),
            GeradorSerieRampa.rampaLentaComRuido(),
            GeradorSerieRampa.rampaMuitoLenta(),
            GeradorSerieRampa.rampaModerada(),
        )

        for (cenario in rampas) {
            val detector = DetectorTendencia()
            val avaliacoes = avaliarCenario(detector, cenario)
            val inicio = requireNotNull(cenario.inicioEventoIndice)
            val fim = requireNotNull(cenario.fimEventoIndice)

            val primeiroIndice = (inicio..fim).firstOrNull { avaliacoes[it].aquecimentoGradual }
            assertNotNull(
                "DetectorTendencia deveria detectar aquecimento gradual em ${cenario.nome}",
                primeiroIndice,
            )
            val tempPrimeiroAlerta = cenario.leituras[requireNotNull(primeiroIndice)].celsius
            assertTrue(
                "Primeiro alerta em ${cenario.nome} ocorreu tarde demais ($tempPrimeiroAlerta C)",
                tempPrimeiroAlerta < 45.0,
            )
        }
    }

    @Test
    fun `taxa de falsos positivos na serie sintetica existente fica abaixo ou igual a cinco por cento`() {
        val serie = GeradorSerieSintetica.gerar()
        val detector = DetectorTendencia()
        val avaliacoes = serie.leituras.mapIndexed { indice, leitura ->
            detector.avaliar(leitura, indice * GeradorSerieRampa.INTERVALO_PADRAO_MS)
        }

        val indicesNaoPico = avaliacoes.indices.filter { indice ->
            indice >= 10 && indice !in serie.indicesDePico
        }
        assertEquals(185, indicesNaoPico.size)

        val fpCusum = indicesNaoPico.count { avaliacoes[it].cusumAcionado }
        val fpTaxa = indicesNaoPico.count { avaliacoes[it].taxaAcionada }
        val fpCombinado = indicesNaoPico.count { avaliacoes[it].aquecimentoGradual }

        val taxaFpCusum = fpCusum.toDouble() / indicesNaoPico.size
        val taxaFpTaxa = fpTaxa.toDouble() / indicesNaoPico.size
        val taxaFpCombinado = fpCombinado.toDouble() / indicesNaoPico.size

        assertTrue(
            "CUSUM excedeu 5% de FP na SerieSintetica: $fpCusum/${indicesNaoPico.size} ($taxaFpCusum)",
            taxaFpCusum <= 0.05,
        )
        assertTrue(
            "Taxa EMA excedeu 5% de FP na SerieSintetica: $fpTaxa/${indicesNaoPico.size} ($taxaFpTaxa)",
            taxaFpTaxa <= 0.05,
        )
        assertTrue(
            "Combinado excedeu 5% de FP na SerieSintetica: $fpCombinado/${indicesNaoPico.size} ($taxaFpCombinado)",
            taxaFpCombinado <= 0.05,
        )
    }

    @Test
    fun `comparacao reproduzivel entre z-score cusum unilateral taxa ema e combinado`() {
        val cenariosRampa = GeradorSerieRampa.todosOsCenarios()
        val resultados = mutableListOf<LinhaComparacao>()

        for (cenario in cenariosRampa) {
            resultados.addAll(compararNoCenarioRampa(cenario))
        }
        resultados.addAll(compararNaSerieSinteticaExistente())

        imprimirTabelaComparativa(resultados)

        val porChave = resultados.associateBy { it.cenario to it.detector }

        // Z-score padrao do core perde a rampa lenta pura abaixo de 45 C.
        val baselineCorePura = requireNotNull(porChave["rampaLentaPura" to DETECTOR_BASELINE_CORE])
        assertNull(
            "BaselineDetector (core) nao deveria detectar rampaLentaPura antes de 45 C",
            baselineCorePura.tempoPrimeiroAlertaSegundos,
        )

        // Z-score no perfil do app (piso 0,5 e variacao minima 2,0) perde todas as 4 rampas abaixo de 45 C.
        for (nomeRampa in listOf("rampaLentaPura", "rampaLentaComRuido", "rampaMuitoLenta", "rampaModerada")) {
            val baselineApp = requireNotNull(porChave[nomeRampa to DETECTOR_BASELINE_APP])
            assertNull(
                "BaselineDetector (app) nao deveria detectar $nomeRampa antes de 45 C",
                baselineApp.tempoPrimeiroAlertaSegundos,
            )
        }

        // CUSUM unilateral detecta todas as 4 rampas antes de 45 C.
        for (nomeRampa in listOf("rampaLentaPura", "rampaLentaComRuido", "rampaMuitoLenta", "rampaModerada")) {
            val cusum = requireNotNull(porChave[nomeRampa to DETECTOR_CUSUM])
            assertNotNull("CUSUM deveria detectar $nomeRampa", cusum.tempoPrimeiroAlertaSegundos)
            assertTrue(
                "CUSUM em $nomeRampa deveria disparar abaixo de 45 C",
                requireNotNull(cusum.temperaturaPrimeiroAlertaCelsius) < 45.0,
            )
        }

        // Taxa EMA detecta rampaLentaPura, rampaLentaComRuido e rampaModerada antes de 45 C.
        for (nomeRampa in listOf("rampaLentaPura", "rampaLentaComRuido", "rampaModerada")) {
            val taxa = requireNotNull(porChave[nomeRampa to DETECTOR_TAXA])
            assertNotNull("Taxa EMA deveria detectar $nomeRampa", taxa.tempoPrimeiroAlertaSegundos)
            assertTrue(
                "Taxa EMA em $nomeRampa deveria disparar abaixo de 45 C",
                requireNotNull(taxa.temperaturaPrimeiroAlertaCelsius) < 45.0,
            )
        }

        // Taxa EMA reage mais cedo que CUSUM na rampa moderada (+1,0 C/min).
        val taxaModerada = requireNotNull(porChave["rampaModerada" to DETECTOR_TAXA])
        val cusumModerada = requireNotNull(porChave["rampaModerada" to DETECTOR_CUSUM])
        assertTrue(
            "Taxa EMA deveria alertar antes do CUSUM em rampaModerada",
            requireNotNull(taxaModerada.tempoPrimeiroAlertaSegundos) <
                requireNotNull(cusumModerada.tempoPrimeiroAlertaSegundos),
        )

        // Controles de falsos positivos para CUSUM, Taxa EMA e Combinado.
        for (detector in listOf(DETECTOR_CUSUM, DETECTOR_TAXA, DETECTOR_COMBINADO)) {
            val constante = requireNotNull(porChave["controleEstavelConstante" to detector])
            assertEquals("FP em controleEstavelConstante ($detector) deve ser 0", 0, constante.falsosPositivos)

            val resfriamento = requireNotNull(porChave["controleResfriamento" to detector])
            assertEquals("FP em controleResfriamento ($detector) deve ser 0", 0, resfriamento.falsosPositivos)

            val ruido = requireNotNull(porChave["controleRuidoLeve" to detector])
            assertTrue(
                "FP em controleRuidoLeve ($detector) acima de 5%: ${ruido.taxaFalsosPositivos}",
                ruido.taxaFalsosPositivos <= 0.05,
            )

            val sintetica = requireNotNull(porChave["serieSinteticaExistente" to detector])
            assertTrue(
                "FP em serieSinteticaExistente ($detector) acima de 5%: ${sintetica.taxaFalsosPositivos}",
                sintetica.taxaFalsosPositivos <= 0.05,
            )
        }
    }

    private fun avaliarCenario(detector: DetectorTendencia, cenario: CenarioRampa): List<AvaliacaoTendencia> =
        cenario.leituras.mapIndexed { indice, leitura ->
            detector.avaliar(leitura, indice * cenario.intervaloMs)
        }

    private fun compararNoCenarioRampa(cenario: CenarioRampa): List<LinhaComparacao> {
        val baselineCore = BaselineDetector()
        val baselineApp = BaselineDetector(CONFIGURACAO_BASELINE_APP)
        val tendencia = DetectorTendencia()

        val alertasBaselineCore = cenario.leituras.map { baselineCore.avaliar(it).anomala }
        val alertasBaselineApp = cenario.leituras.map { baselineApp.avaliar(it).anomala }
        val avaliacoesTendencia = avaliarCenario(tendencia, cenario)
        val alertasCusum = avaliacoesTendencia.map { it.cusumAcionado }
        val alertasTaxa = avaliacoesTendencia.map { it.taxaAcionada }
        val alertasCombinado = avaliacoesTendencia.map { it.aquecimentoGradual }

        val detectores = listOf(
            DETECTOR_BASELINE_CORE to alertasBaselineCore,
            DETECTOR_BASELINE_APP to alertasBaselineApp,
            DETECTOR_CUSUM to alertasCusum,
            DETECTOR_TAXA to alertasTaxa,
            DETECTOR_COMBINADO to alertasCombinado,
        )

        return detectores.map { (nomeDetector, alertas) ->
            calcularMetricasCenario(cenario, nomeDetector, alertas)
        }
    }

    private fun compararNaSerieSinteticaExistente(): List<LinhaComparacao> {
        val serie = GeradorSerieSintetica.gerar()
        val baselineCore = BaselineDetector()
        val baselineApp = BaselineDetector(CONFIGURACAO_BASELINE_APP)
        val tendencia = DetectorTendencia()

        val alertasBaselineCore = serie.leituras.map { baselineCore.avaliar(it).anomala }
        val alertasBaselineApp = serie.leituras.map { baselineApp.avaliar(it).anomala }
        val avaliacoesTendencia = serie.leituras.mapIndexed { indice, leitura ->
            tendencia.avaliar(leitura, indice * GeradorSerieRampa.INTERVALO_PADRAO_MS)
        }
        val alertasCusum = avaliacoesTendencia.map { it.cusumAcionado }
        val alertasTaxa = avaliacoesTendencia.map { it.taxaAcionada }
        val alertasCombinado = avaliacoesTendencia.map { it.aquecimentoGradual }

        val indicesControle = serie.leituras.indices.filter { indice ->
            indice >= 10 && indice !in serie.indicesDePico
        }

        val detectores = listOf(
            DETECTOR_BASELINE_CORE to alertasBaselineCore,
            DETECTOR_BASELINE_APP to alertasBaselineApp,
            DETECTOR_CUSUM to alertasCusum,
            DETECTOR_TAXA to alertasTaxa,
            DETECTOR_COMBINADO to alertasCombinado,
        )

        return detectores.map { (nomeDetector, alertas) ->
            val fp = indicesControle.count { alertas[it] }
            LinhaComparacao(
                cenario = "serieSinteticaExistente",
                detector = nomeDetector,
                revocacao = null,
                falsosPositivos = fp,
                totalControle = indicesControle.size,
                tempoPrimeiroAlertaSegundos = null,
                leiturasAtePrimeiroAlerta = null,
                temperaturaPrimeiroAlertaCelsius = null,
            )
        }
    }

    private fun calcularMetricasCenario(
        cenario: CenarioRampa,
        nomeDetector: String,
        alertas: List<Boolean>,
    ): LinhaComparacao {
        if (!cenario.possuiEvento) {
            val indicesControle = (10 until cenario.leituras.size).toList()
            val fp = indicesControle.count { alertas[it] }
            return LinhaComparacao(
                cenario = cenario.nome,
                detector = nomeDetector,
                revocacao = null,
                falsosPositivos = fp,
                totalControle = indicesControle.size,
                tempoPrimeiroAlertaSegundos = null,
                leiturasAtePrimeiroAlerta = null,
                temperaturaPrimeiroAlertaCelsius = null,
            )
        }

        val inicio = requireNotNull(cenario.inicioEventoIndice)
        val fim = requireNotNull(cenario.fimEventoIndice)
        val totalEvento = fim - inicio + 1
        val alertasNoEvento = (inicio..fim).count { alertas[it] }
        val revocacao = alertasNoEvento.toDouble() / totalEvento

        val indicesControle = (10 until inicio).toList()
        val fp = indicesControle.count { alertas[it] }

        val primeiroIndice = (inicio..fim).firstOrNull { alertas[it] }
        val leiturasAteAlerta = primeiroIndice?.let { it - inicio }
        val tempoSegundos = leiturasAteAlerta?.let { it * cenario.intervaloMs / 1_000L }
        val temperaturaPrimeiroAlerta = primeiroIndice?.let { cenario.leituras[it].celsius }

        return LinhaComparacao(
            cenario = cenario.nome,
            detector = nomeDetector,
            revocacao = revocacao,
            falsosPositivos = fp,
            totalControle = indicesControle.size,
            tempoPrimeiroAlertaSegundos = tempoSegundos,
            leiturasAtePrimeiroAlerta = leiturasAteAlerta,
            temperaturaPrimeiroAlertaCelsius = temperaturaPrimeiroAlerta,
        )
    }

    private fun imprimirTabelaComparativa(linhas: List<LinhaComparacao>) {
        println()
        println("| Cenario | Detector | Revocacao | Taxa FP | Tempo ate 1o alerta | Temp. 1o alerta |")
        println("|---|---|---:|---:|---:|---:|")
        for (linha in linhas) {
            val revocacaoTexto = linha.revocacao?.let { formatarPercentual(it) } ?: "N/A"
            val fpTexto = "${formatarPercentual(linha.taxaFalsosPositivos)} (${linha.falsosPositivos}/${linha.totalControle})"
            val tempoTexto = when {
                linha.revocacao == null -> "N/A"
                linha.tempoPrimeiroAlertaSegundos == null -> "nao detectou"
                else -> "${linha.tempoPrimeiroAlertaSegundos} s (${linha.leiturasAtePrimeiroAlerta} leit.)"
            }
            val tempTexto = when {
                linha.revocacao == null -> "N/A"
                linha.temperaturaPrimeiroAlertaCelsius == null -> "-"
                else -> "${"%.1f".format(Locale.US, linha.temperaturaPrimeiroAlertaCelsius)} C"
            }
            println("| ${linha.cenario} | ${linha.detector} | $revocacaoTexto | $fpTexto | $tempoTexto | $tempTexto |")
        }
        println()
    }

    private fun formatarPercentual(proporcao: Double): String =
        "${"%.2f".format(Locale.US, proporcao * 100.0)}%"

    private fun exigirArgumentoInvalido(bloco: () -> Unit) {
        val lancou = try {
            bloco()
            false
        } catch (_: IllegalArgumentException) {
            true
        }
        assertTrue("Esperava IllegalArgumentException para configuracao invalida", lancou)
    }

    private data class LinhaComparacao(
        val cenario: String,
        val detector: String,
        val revocacao: Double?,
        val falsosPositivos: Int,
        val totalControle: Int,
        val tempoPrimeiroAlertaSegundos: Long?,
        val leiturasAtePrimeiroAlerta: Int?,
        val temperaturaPrimeiroAlertaCelsius: Double?,
    ) {
        val taxaFalsosPositivos: Double
            get() = if (totalControle == 0) 0.0 else falsosPositivos.toDouble() / totalControle
    }

    companion object {
        private val CONFIGURACAO_BASELINE_APP = ConfiguracaoDetector(
            pisoDesvioCelsius = 0.5,
            variacaoMinimaPicoCelsius = 2.0,
        )
        private const val DETECTOR_BASELINE_CORE = "Z-score core (BaselineDetector)"
        private const val DETECTOR_BASELINE_APP = "Z-score app (BaselineDetector)"
        private const val DETECTOR_CUSUM = "CUSUM unilateral (DetectorTendencia)"
        private const val DETECTOR_TAXA = "Taxa C/min EMA (DetectorTendencia)"
        private const val DETECTOR_COMBINADO = "Combinado (CUSUM ou Taxa)"
    }
}
