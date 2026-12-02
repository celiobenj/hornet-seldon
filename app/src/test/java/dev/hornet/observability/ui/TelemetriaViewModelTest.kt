package dev.hornet.observability.ui

import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.AnomalyDetector
import dev.hornet.observability.core.Avaliacao
import dev.hornet.observability.core.EstadoThrottling
import dev.hornet.observability.core.ResultadoThrottling
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import dev.hornet.observability.core.TelemetriaSource
import dev.hornet.observability.core.ThrottlingClassifier
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test

class TelemetriaViewModelTest {

    private val eventos = mutableListOf<String>()
    private val detector = DetectorFalso(eventos)
    private val classificador = ClassificadorFalso(eventos)

    @Test
    fun cicloLeAvaliaEClassificaNestaOrdem() {
        val viewModel = criarViewModel { amostra(30.0) }

        viewModel.amostrar()

        assertEquals(listOf("ler", "avaliar 30.0", "classificar 30.0"), eventos)
    }

    @Test
    fun classificadorRecebeAAvaliacaoDoDetectorParaAMesmaAmostra() {
        val viewModel = criarViewModel { amostra(36.0, usoCpu = 80.0) }

        viewModel.amostrar()

        val estado = viewModel.estado.value
        assertSame(detector.ultimaAvaliacao, classificador.ultimaAvaliacao)
        assertSame(estado.amostra, classificador.ultimaAmostra)
        assertEquals(StatusLeitura.PICO, estado.avaliacao?.status)
        assertEquals(EstadoThrottling.AQUECENDO, estado.resultado?.estado)
        assertFalse(estado.indisponivel)
    }

    @Test
    fun fonteNulaMarcaIndisponivelSemChamarDetectorNemClassificador() {
        val viewModel = criarViewModel { null }

        viewModel.amostrar()

        val estado = viewModel.estado.value
        assertTrue(estado.indisponivel)
        assertNull(estado.resultado)
        assertEquals(listOf("ler"), eventos)
    }

    @Test
    fun falhaNaFonteNaoDerrubaOApp() {
        val viewModel = criarViewModel { throw IllegalStateException("falha simulada") }

        viewModel.amostrar()

        assertTrue(viewModel.estado.value.indisponivel)
    }

    @Test
    fun historicosGuardamNoMaximoSessentaLeiturasAlinhadas() {
        var decimos = 200
        val viewModel = criarViewModel {
            decimos += 1
            amostra(decimos / 10.0, frequenciaAtualKhz = if (decimos % 2 == 0) 1_000_000L else null)
        }

        repeat(70) { viewModel.amostrar() }

        val estado = viewModel.estado.value
        assertEquals(60, estado.historico.size)
        assertEquals(60, estado.historicoRazaoFrequencia.size)
        assertEquals(21.1, estado.historico.first().temperatura.celsius, 0.0001)
        // Leitura sem frequência fica null no histórico, e não zero.
        assertNull(estado.historicoRazaoFrequencia.first())
        assertEquals(0.5, estado.historicoRazaoFrequencia.last() ?: 0.0, 0.0001)
    }

    @Test
    fun simularPicoReclassificaAUltimaAmostraComMaisSeisGraus() {
        val viewModel = criarViewModel { amostra(30.0, usoCpu = 40.0) }
        viewModel.amostrar()

        viewModel.simularPico()

        val estado = viewModel.estado.value
        assertEquals(2, estado.historico.size)
        assertEquals(36.0, estado.amostra?.temperaturaBateria?.celsius ?: 0.0, 0.0001)
        assertEquals(40.0, estado.amostra?.usoCpuPercentual ?: 0.0, 0.0001)
        assertEquals(StatusLeitura.PICO, estado.avaliacao?.status)
        assertEquals(EstadoThrottling.AQUECENDO, estado.resultado?.estado)
    }

    @Test
    fun simularPicoSemLeituraNaoFazNada() {
        val viewModel = criarViewModel { null }

        viewModel.simularPico()

        assertTrue(viewModel.estado.value.historico.isEmpty())
        assertTrue(eventos.isEmpty())
    }

    @Test
    fun simularPicoRepetidoSemLeituraNormalNaoAcumulaTemperatura() {
        val viewModel = criarViewModel { amostra(36.0, usoCpu = 40.0) }
        viewModel.amostrar()

        repeat(70) { viewModel.simularPico() }

        val estado = viewModel.estado.value
        assertEquals(42.0, estado.amostra?.temperaturaBateria?.celsius ?: 0.0, 0.0001)
    }

    @Test
    fun simularPicoRepetidoAposLeituraNormalNaoAcumulaComHistoricoCheio() {
        val viewModel = criarViewModel { amostra(30.0, usoCpu = 40.0) }
        viewModel.amostrar()

        repeat(70) { viewModel.simularPico() }

        val estado = viewModel.estado.value
        assertEquals(60, estado.historico.size)
        assertEquals(36.0, estado.amostra?.temperaturaBateria?.celsius ?: 0.0, 0.0001)
    }

    @Test
    fun historicoDeExportacaoAcumulaAlemDosSessentaPontosDoGrafico() {
        var instante = 1_000L
        var decimos = 300
        val viewModel = criarViewModel {
            instante += 5_000L
            decimos += 1
            amostra(decimos / 10.0, instanteMs = instante, frequenciaAtualKhz = 1_200_000L)
        }

        repeat(75) { viewModel.amostrar() }

        val estado = viewModel.estado.value
        assertEquals(60, estado.historico.size)
        assertEquals(75, estado.quantidadeAmostrasExportacao)
        val linhas = viewModel.exportarCsv().trimEnd('\n').split("\n")
        assertEquals(76, linhas.size)
        assertTrue(linhas[1].startsWith("6000,"))
        assertTrue(linhas.last().startsWith("376000,"))
    }

    @Test
    fun historicoDeExportacaoDescartaMaisAntigosQuandoAtingeLimiteConfigurado() {
        var instante = 0L
        val viewModel = criarViewModel(limiteRegistrosExportacao = 3) {
            instante += 1_000L
            amostra(30.0 + instante / 1_000.0, instanteMs = instante)
        }

        repeat(5) { viewModel.amostrar() }

        val registros = viewModel.obterRegistrosExportacao()
        assertEquals(3, viewModel.estado.value.quantidadeAmostrasExportacao)
        assertEquals(listOf(3_000L, 4_000L, 5_000L), registros.map { it.amostra.instanteMs })
    }

    @Test
    fun leituraIndisponivelNaoApagaAmostrasJaAcumuladasParaExportacao() {
        var retornarNulo = false
        val viewModel = criarViewModel {
            if (retornarNulo) null else amostra(31.0, instanteMs = 1_000L)
        }

        viewModel.amostrar()
        retornarNulo = true
        viewModel.amostrar()

        assertTrue(viewModel.estado.value.indisponivel)
        assertEquals(1, viewModel.estado.value.quantidadeAmostrasExportacao)
        assertEquals(1, viewModel.obterRegistrosExportacao().size)
    }

    @Test
    fun iniciarEPararDemonstracaoSeparamRegistrosReaisESimulados() {
        val viewModel = TelemetriaViewModel(
            fonte = object : TelemetriaSource {
                override fun lerAtual(): AmostraTelemetria = amostra(31.0, instanteMs = 1_000L)
            },
            detector = detector,
            classificador = classificador,
            criarFonteDemonstracao = {
                object : TelemetriaSource {
                    override fun lerAtual(): AmostraTelemetria = amostra(39.0, instanteMs = 2_000L)
                }
            },
        )

        viewModel.amostrar()
        assertEquals(1, viewModel.estado.value.quantidadeAmostrasExportacao)
        assertFalse(viewModel.obterRegistrosExportacao().single().modoDemonstracao)

        viewModel.iniciarDemonstracao()
        assertEquals(1, viewModel.estado.value.quantidadeAmostrasExportacao)
        assertTrue(viewModel.obterRegistrosExportacao().single().modoDemonstracao)
        assertTrue(viewModel.sugerirNomeArquivoCsv(1_700_000_000_000L).contains("-simulacao-"))

        viewModel.pararDemonstracao()
        assertEquals(0, viewModel.estado.value.quantidadeAmostrasExportacao)
        assertTrue(viewModel.obterRegistrosExportacao().isEmpty())
        assertFalse(viewModel.sugerirNomeArquivoCsv(1_700_000_000_000L).contains("-simulacao-"))
    }

    @Test
    fun limparHistoricoExportacaoZeraApenasAmostrasDeExportacao() {
        val viewModel = criarViewModel { amostra(31.0, instanteMs = 1_000L) }
        viewModel.amostrar()
        viewModel.amostrar()

        viewModel.limparHistoricoExportacao()

        assertEquals(0, viewModel.estado.value.quantidadeAmostrasExportacao)
        assertTrue(viewModel.obterRegistrosExportacao().isEmpty())
        assertEquals(2, viewModel.estado.value.historico.size)
    }

    @Test
    fun gerarCargaEPararCargaControlamEstadoCargaAtiva() {
        val viewModel = criarViewModel { amostra(31.0, instanteMs = 1_000L) }
        assertFalse(viewModel.cargaAtiva.value)

        try {
            viewModel.gerarCarga()
            assertTrue(viewModel.cargaAtiva.value)

            // Chamada repetida enquanto ativa mantem a carga ligada.
            viewModel.gerarCarga()
            assertTrue(viewModel.cargaAtiva.value)

            viewModel.pararCarga()
            assertFalse(viewModel.cargaAtiva.value)

            viewModel.gerarCarga()
            assertTrue(viewModel.cargaAtiva.value)
        } finally {
            viewModel.pararCarga()
        }

        assertFalse(viewModel.cargaAtiva.value)
    }

    @Test
    fun exportarCsvRefleteMudancaDeModoDemonstracaoAoIniciarEParar() {
        val viewModel = TelemetriaViewModel(
            fonte = object : TelemetriaSource {
                override fun lerAtual(): AmostraTelemetria = amostra(31.0, instanteMs = 1_000L)
            },
            detector = detector,
            classificador = classificador,
            criarFonteDemonstracao = {
                object : TelemetriaSource {
                    override fun lerAtual(): AmostraTelemetria = amostra(39.0, instanteMs = 2_000L)
                }
            },
        )

        viewModel.amostrar()
        val linhasReais = viewModel.exportarCsv().trimEnd('\n').split("\n")
        assertEquals(2, linhasReais.size)
        val indiceModo = linhasReais.first().split(",").indexOf("modo_demonstracao")
        assertEquals("false", linhasReais[1].split(",")[indiceModo])

        viewModel.iniciarDemonstracao()
        val linhasDemonstracao = viewModel.exportarCsv().trimEnd('\n').split("\n")
        assertEquals(2, linhasDemonstracao.size)
        assertEquals("true", linhasDemonstracao[1].split(",")[indiceModo])

        viewModel.pararDemonstracao()
        assertEquals(1, viewModel.exportarCsv().trimEnd('\n').split("\n").size)

        viewModel.amostrar()
        val linhasAposParar = viewModel.exportarCsv().trimEnd('\n').split("\n")
        assertEquals(2, linhasAposParar.size)
        assertEquals("false", linhasAposParar[1].split(",")[indiceModo])
    }

    @Test
    fun historicoDeExportacaoRespeitaLimitePadraoDeDezMilAmostras() {
        var instante = 0L
        val viewModel = criarViewModel {
            instante += 1_000L
            amostra(31.0, instanteMs = instante)
        }

        repeat(10_005) { viewModel.amostrar() }

        val registros = viewModel.obterRegistrosExportacao()
        assertEquals(10_000, viewModel.estado.value.quantidadeAmostrasExportacao)
        assertEquals(10_000, registros.size)
        assertEquals(6_000L, registros.first().amostra.instanteMs)
        assertEquals(10_005_000L, registros.last().amostra.instanteMs)
        val linhasCsv = viewModel.exportarCsv().trimEnd('\n').split("\n")
        assertEquals(10_001, linhasCsv.size)
    }

    private fun criarViewModel(
        limiteRegistrosExportacao: Int = 10_000,
        ler: () -> AmostraTelemetria?,
    ) = TelemetriaViewModel(
        fonte = object : TelemetriaSource {
            override fun lerAtual(): AmostraTelemetria? {
                eventos += "ler"
                return ler()
            }
        },
        detector = detector,
        classificador = classificador,
        limiteRegistrosExportacao = limiteRegistrosExportacao,
    )

    private fun amostra(
        celsius: Double,
        usoCpu: Double? = null,
        frequenciaAtualKhz: Long? = null,
        instanteMs: Long = 0L,
    ) = AmostraTelemetria(
        instanteMs = instanteMs,
        temperaturaBateria = Temperatura.deCelsius(celsius),
        frequenciaAtualKhz = frequenciaAtualKhz,
        frequenciaMaximaKhz = 2_000_000L,
        usoCpuPercentual = usoCpu,
    )

    /** Marca PICO a partir de 36 °C e registra cada chamada. */
    private class DetectorFalso(private val eventos: MutableList<String>) : AnomalyDetector {
        var ultimaAvaliacao: Avaliacao? = null

        override fun avaliar(temperatura: Temperatura): Avaliacao {
            eventos += "avaliar ${temperatura.celsius}"
            return Avaliacao(
                temperatura = temperatura,
                status = if (temperatura.celsius >= 36.0) StatusLeitura.PICO else StatusLeitura.NORMAL,
            ).also { ultimaAvaliacao = it }
        }

        override fun reiniciar() = Unit
    }

    /** Responde AQUECENDO para leituras anômalas e NORMAL para as demais. */
    private class ClassificadorFalso(private val eventos: MutableList<String>) : ThrottlingClassifier {
        var ultimaAmostra: AmostraTelemetria? = null
        var ultimaAvaliacao: Avaliacao? = null

        override fun classificar(
            amostra: AmostraTelemetria,
            avaliacaoTemperatura: Avaliacao,
        ): ResultadoThrottling {
            eventos += "classificar ${amostra.temperaturaBateria.celsius}"
            ultimaAmostra = amostra
            ultimaAvaliacao = avaliacaoTemperatura
            val estado = if (avaliacaoTemperatura.anomala) {
                EstadoThrottling.AQUECENDO
            } else {
                EstadoThrottling.NORMAL
            }
            return ResultadoThrottling(estado, "Motivo falso.")
        }
    }
}
