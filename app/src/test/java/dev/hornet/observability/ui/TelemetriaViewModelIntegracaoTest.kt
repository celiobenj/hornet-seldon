package dev.hornet.observability.ui

import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.BaselineDetector
import dev.hornet.observability.core.ClassificadorThrottling
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import dev.hornet.observability.core.TelemetriaSource
import dev.hornet.observability.criarDetectorApp
import dev.hornet.observability.data.BatteryTemperatureSource
import dev.hornet.observability.data.FrequenciaCpuSource
import dev.hornet.observability.data.StatusTermicoSource
import dev.hornet.observability.data.TelemetriaAndroidSource
import dev.hornet.observability.data.UsoCpuSource
import org.junit.Assert.assertEquals
import org.junit.Test

/** Usa o BaselineDetector e o ClassificadorThrottling reais; só a fonte é falsa. */
class TelemetriaViewModelIntegracaoTest {

    @Test
    fun statusTermicoModeradoMostraThrottlingConfirmado() {
        val tela = telaApos(amostra(35.0, statusTermico = 2))

        assertEquals(EstadoThrottlingTela.THROTTLING_CONFIRMADO, tela.estado)
        assertEquals("Moderado (2)", tela.statusTermico)
    }

    @Test
    fun bateriaFriaSemOutrosSinaisMostraNormal() {
        val tela = telaApos(amostra(31.0))

        assertEquals(EstadoThrottlingTela.NORMAL, tela.estado)
    }

    @Test
    fun bateriaA38GrausMostraAquecendo() {
        val tela = telaApos(amostra(38.0))

        assertEquals(EstadoThrottlingTela.AQUECENDO, tela.estado)
    }

    @Test
    fun cargaAltaComFrequenciaBaixaEBateriaQuenteMostraThrottlingProvavel() {
        val tela = telaApos(
            amostra(38.0, frequenciaAtualKhz = 1_380_000L, usoCpu = 70.0),
        )

        assertEquals(EstadoThrottlingTela.THROTTLING_PROVAVEL, tela.estado)
    }

    @Test
    fun temperaturaInvalidaMostraDadosInsuficientes() {
        val tela = telaApos(amostra(61.0, statusTermico = 6))

        assertEquals(EstadoThrottlingTela.DADOS_INSUFICIENTES, tela.estado)
    }

    @Test
    fun temperaturaDe610DecimosMostraDadosInsuficientesSemExcecao() {
        // P6 do M3: o valor que o adb entregou (610 décimos) percorre o caminho real do app.
        val fonte = TelemetriaAndroidSource(
            fonteTemperatura = BatteryTemperatureSource { 610 },
            fonteFrequencia = FrequenciaCpuSource(lerTexto = { null }),
            fonteUsoCpu = UsoCpuSource(
                lerTempoCpuProcessoMs = { 0L },
                lerTempoDecorridoMs = { 0L },
                lerQuantidadeProcessadores = { 8 },
            ),
            fonteStatusTermico = StatusTermicoSource(versaoSdk = 36, lerStatus = { 0 }),
        )
        val viewModel = TelemetriaViewModel(fonte, BaselineDetector(), ClassificadorThrottling())

        repeat(3) { viewModel.amostrar() }
        val tela = mapearParaTela(viewModel.estado.value)

        assertEquals(EstadoThrottlingTela.DADOS_INSUFICIENTES, tela.estado)
        assertEquals("Temperatura da bateria inválida.", tela.motivo)
        assertEquals("${"%.1f".format(61.0)} °C", tela.temperaturaTexto)
        assertEquals(3, viewModel.estado.value.historico.size)
    }

    @Test
    fun temperaturaValidaDepoisDaInvalidaVoltaAClassificar() {
        val leituras = ArrayDeque(listOf(61.0, 36.2))
        val viewModel = TelemetriaViewModel(
            fonte = object : TelemetriaSource {
                override fun lerAtual(): AmostraTelemetria = amostra(leituras.removeFirst())
            },
            detector = BaselineDetector(),
            classificador = ClassificadorThrottling(),
        )

        viewModel.amostrar()
        viewModel.amostrar()

        assertEquals(EstadoThrottlingTela.NORMAL, mapearParaTela(viewModel.estado.value).estado)
    }

    @Test
    fun saltoDeUmPontoQuatroComDetectorDoAppPermaneceNormal() {
        val viewModel = TelemetriaViewModel(
            fonte = fonteSequencial(List(11) { amostra(32.3) } + amostra(33.7)),
            detector = criarDetectorApp(),
            classificador = ClassificadorThrottling(),
        )

        repeat(12) { viewModel.amostrar() }

        val estado = viewModel.estado.value
        assertEquals(StatusLeitura.NORMAL, estado.avaliacao?.status)
        assertEquals(0.5, estado.avaliacao?.desvio ?: 0.0, 0.0001)
        assertEquals(2.8, estado.avaliacao?.zScore ?: 0.0, 0.0001)
        assertEquals(EstadoThrottlingTela.NORMAL, mapearParaTela(estado).estado)
    }

    @Test
    fun simularPicoComDetectorDoAppGeraAquecendoImediato() {
        val viewModel = TelemetriaViewModel(
            fonte = object : TelemetriaSource {
                override fun lerAtual(): AmostraTelemetria = amostra(30.0)
            },
            detector = criarDetectorApp(),
            classificador = ClassificadorThrottling(),
        )

        repeat(11) { viewModel.amostrar() }
        assertEquals(EstadoThrottlingTela.NORMAL, mapearParaTela(viewModel.estado.value).estado)

        viewModel.simularPico()

        val estado = viewModel.estado.value
        assertEquals(36.0, estado.amostra?.temperaturaBateria?.celsius ?: 0.0, 0.0001)
        assertEquals(StatusLeitura.PICO, estado.avaliacao?.status)
        assertEquals(EstadoThrottlingTela.AQUECENDO, mapearParaTela(estado).estado)
    }

    @Test
    fun estadoCarregandoChegaCorretamenteAoCsv() {
        val amostras = listOf(
            amostra(31.0, carregando = true, instanteMs = 1_000L),
            amostra(31.1, carregando = false, instanteMs = 6_000L),
            amostra(31.2, carregando = null, instanteMs = 11_000L),
        )
        val viewModel = TelemetriaViewModel(
            fonte = fonteSequencial(amostras),
            detector = criarDetectorApp(),
            classificador = ClassificadorThrottling(),
        )

        repeat(amostras.size) { viewModel.amostrar() }

        val linhas = viewModel.exportarCsv().trimEnd('\n').split("\n")
        assertEquals(4, linhas.size)
        val indiceCarregando = linhas.first().split(",").indexOf("carregando")
        assertEquals("true", linhas[1].split(",")[indiceCarregando])
        assertEquals("false", linhas[2].split(",")[indiceCarregando])
        assertEquals("", linhas[3].split(",")[indiceCarregando])
    }

    private fun fonteSequencial(amostras: List<AmostraTelemetria>): TelemetriaSource {
        val fila = ArrayDeque(amostras)
        return object : TelemetriaSource {
            override fun lerAtual(): AmostraTelemetria = fila.removeFirst()
        }
    }

    private fun telaApos(amostra: AmostraTelemetria): EstadoTelaMultiSinal {
        val viewModel = TelemetriaViewModel(
            fonte = object : TelemetriaSource {
                override fun lerAtual(): AmostraTelemetria = amostra
            },
            detector = BaselineDetector(),
            classificador = ClassificadorThrottling(),
        )
        viewModel.amostrar()
        return mapearParaTela(viewModel.estado.value)
    }

    private fun amostra(
        celsius: Double,
        frequenciaAtualKhz: Long? = null,
        usoCpu: Double? = null,
        statusTermico: Int? = null,
        carregando: Boolean? = null,
        instanteMs: Long = 0L,
    ) = AmostraTelemetria(
        instanteMs = instanteMs,
        temperaturaBateria = Temperatura.deCelsius(celsius),
        frequenciaAtualKhz = frequenciaAtualKhz,
        frequenciaMaximaKhz = 2_000_000L,
        usoCpuPercentual = usoCpu,
        statusTermico = statusTermico,
        carregando = carregando,
    )
}
