package dev.hornet.observability.exportacao

import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.Avaliacao
import dev.hornet.observability.core.EstadoThrottling
import dev.hornet.observability.core.ResultadoThrottling
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import org.junit.Assert.assertEquals
import org.junit.Test
import java.time.ZoneOffset

class ExportadorTelemetriaCsvTest {

    @Test
    fun listaVaziaGeraApenasCabecalho() {
        val csv = ExportadorTelemetriaCsv.exportar(emptyList())

        assertEquals(
            "timestamp_epoch_ms,timestamp_iso,modo_demonstracao,carregando," +
                "temperatura_celsius,avaliacao_temperatura,media_movel_celsius," +
                "desvio_celsius,z_score,freq_atual_mhz,freq_max_mhz,teto_freq_mhz," +
                "razao_freq,uso_cpu_pct,status_termico,estado_throttling,motivo\n",
            csv,
        )
    }

    @Test
    fun exportaRegistroCompletoComUnidadesECasasDecimaisPadronizadas() {
        val registro = RegistroTelemetria(
            amostra = AmostraTelemetria(
                instanteMs = 1_700_000_000_000L,
                temperaturaBateria = Temperatura.deCelsius(38.45),
                frequenciaAtualKhz = 1_380_000L,
                frequenciaMaximaKhz = 2_000_000L,
                tetoFrequenciaKhz = 1_780_000L,
                usoCpuPercentual = 72.5,
                statusTermico = 2,
                carregando = true,
            ),
            avaliacao = Avaliacao(
                temperatura = Temperatura.deCelsius(38.45),
                status = StatusLeitura.PICO,
                media = 33.125,
                desvio = 0.5,
                zScore = 10.65,
            ),
            resultado = ResultadoThrottling(
                estado = EstadoThrottling.THROTTLING_CONFIRMADO,
                motivo = "Status termico moderado.",
            ),
            modoDemonstracao = false,
        )

        val linhas = ExportadorTelemetriaCsv.exportar(listOf(registro)).trimEnd('\n').split("\n")

        assertEquals(2, linhas.size)
        assertEquals(
            "1700000000000,2023-11-14T22:13:20Z,false,true,38.45,PICO,33.1250,0.5000,10.6500," +
                "1380,2000,1780,0.6900,72.50,2,THROTTLING_CONFIRMADO,Status termico moderado.",
            linhas[1],
        )
    }

    @Test
    fun valoresNulosInvalidosOuNaoFinitosViramCamposVazios() {
        val registro = RegistroTelemetria(
            amostra = AmostraTelemetria(
                instanteMs = 0L,
                temperaturaBateria = Temperatura.deCelsius(Double.NaN),
                frequenciaAtualKhz = 0L,
                frequenciaMaximaKhz = -1000L,
                tetoFrequenciaKhz = null,
                usoCpuPercentual = Double.POSITIVE_INFINITY,
                statusTermico = 9,
            ),
            avaliacao = Avaliacao(
                temperatura = Temperatura.deCelsius(Double.NaN),
                status = StatusLeitura.INVALIDA,
                media = null,
                desvio = Double.NaN,
                zScore = null,
            ),
            resultado = ResultadoThrottling(
                estado = EstadoThrottling.INDETERMINADO,
                motivo = "Temperatura invalida.",
            ),
            modoDemonstracao = true,
        )

        val linhas = ExportadorTelemetriaCsv.exportar(listOf(registro)).trimEnd('\n').split("\n")

        assertEquals(
            "0,1970-01-01T00:00:00Z,true,,,INVALIDA,,,,,,,,,,INDETERMINADO,Temperatura invalida.",
            linhas[1],
        )
    }

    @Test
    fun valoresZeroValidosSaoPreservadosENaoViramVazioNemMenosZero() {
        val registro = RegistroTelemetria(
            amostra = AmostraTelemetria(
                instanteMs = 1_000L,
                temperaturaBateria = Temperatura.deCelsius(-0.0),
                frequenciaAtualKhz = 1_000_000L,
                frequenciaMaximaKhz = 2_000_000L,
                tetoFrequenciaKhz = 2_000_000L,
                usoCpuPercentual = 0.0,
                statusTermico = 0,
                carregando = false,
            ),
            avaliacao = Avaliacao(
                temperatura = Temperatura.deCelsius(0.0),
                status = StatusLeitura.NORMAL,
                media = 30.0,
                desvio = 0.5,
                zScore = -0.0,
            ),
            resultado = ResultadoThrottling(
                estado = EstadoThrottling.NORMAL,
                motivo = "Operacao normal.",
            ),
            modoDemonstracao = false,
        )

        val linhas = ExportadorTelemetriaCsv.exportar(listOf(registro)).trimEnd('\n').split("\n")

        assertEquals(
            "1000,1970-01-01T00:00:01Z,false,false,0.00,NORMAL,30.0000,0.5000,0.0000," +
                "1000,2000,2000,0.5000,0.00,0,NORMAL,Operacao normal.",
            linhas[1],
        )
    }

    @Test
    fun escapaMotivoComVirgulaAspasEQuebraDeLinhaSegundoRfc4180() {
        val registro = RegistroTelemetria(
            amostra = AmostraTelemetria(
                instanteMs = 5_000L,
                temperaturaBateria = Temperatura.deCelsius(39.0),
            ),
            avaliacao = Avaliacao(
                temperatura = Temperatura.deCelsius(39.0),
                status = StatusLeitura.NORMAL,
            ),
            resultado = ResultadoThrottling(
                estado = EstadoThrottling.AQUECENDO,
                motivo = "Motivo com, virgula, \"aspas\"\ne segunda linha",
            ),
            modoDemonstracao = false,
        )

        val csv = ExportadorTelemetriaCsv.exportar(listOf(registro))
        val esperado = ExportadorTelemetriaCsv.cabecalho + "\n" +
            "5000,1970-01-01T00:00:05Z,false,,39.00,NORMAL,,,,,,,,,," +
            "AQUECENDO,\"Motivo com, virgula, \"\"aspas\"\"\ne segunda linha\"\n"

        assertEquals(esperado, csv)
    }

    @Test
    fun sugerirNomeArquivoDistingueModoRealEDemonstracao() {
        val instante = 1_700_000_000_000L

        assertEquals(
            "hornet-telemetria-20231114-221320.csv",
            ExportadorTelemetriaCsv.sugerirNomeArquivo(
                instanteMs = instante,
                modoDemonstracao = false,
                fusoHorario = ZoneOffset.UTC,
            ),
        )
        assertEquals(
            "hornet-telemetria-simulacao-20231114-221320.csv",
            ExportadorTelemetriaCsv.sugerirNomeArquivo(
                instanteMs = instante,
                modoDemonstracao = true,
                fusoHorario = ZoneOffset.UTC,
            ),
        )
    }
}
