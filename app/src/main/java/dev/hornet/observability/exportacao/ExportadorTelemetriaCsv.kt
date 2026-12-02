package dev.hornet.observability.exportacao

import java.time.Instant
import java.time.ZoneId
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import java.util.Locale

/**
 * Serializa registros de telemetria em CSV RFC 4180 em Kotlin puro, sem dependencias externas.
 *
 * Usa ponto decimal (Locale.US) e campo vazio para valores ausentes ou nao finitos, para
 * permitir leitura direta na analise da POC (issue #79 / V1).
 */
object ExportadorTelemetriaCsv {

    private const val SEPARADOR = ","
    private const val QUEBRA_LINHA = "\n"
    private const val KHZ_POR_MHZ = 1_000L
    private const val CASAS_TEMPERATURA = 2
    private const val CASAS_PERCENTUAL = 2
    private const val CASAS_ESTATISTICA = 4

    private val FORMATADOR_ARQUIVO = DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss", Locale.US)

    private val COLUNAS = listOf(
        "timestamp_epoch_ms",
        "timestamp_iso",
        "modo_demonstracao",
        // Fase 2 (apos merge da #78): inserir coluna "carregando" logo apos modo_demonstracao.
        "temperatura_celsius",
        "avaliacao_temperatura",
        "media_movel_celsius",
        "desvio_celsius",
        "z_score",
        "freq_atual_mhz",
        "freq_max_mhz",
        "teto_freq_mhz",
        "razao_freq",
        "uso_cpu_pct",
        "status_termico",
        "estado_throttling",
        "motivo",
    )

    val cabecalho: String
        get() = COLUNAS.joinToString(SEPARADOR)

    /** Gera o CSV completo com cabecalho e uma linha por registro, na ordem recebida. */
    fun exportar(registros: List<RegistroTelemetria>): String = buildString {
        append(cabecalho)
        append(QUEBRA_LINHA)
        for (registro in registros) {
            append(formatarLinha(registro))
            append(QUEBRA_LINHA)
        }
    }

    /** Sugere um nome de arquivo com data/hora para o seletor do sistema. */
    fun sugerirNomeArquivo(
        instanteMs: Long = System.currentTimeMillis(),
        modoDemonstracao: Boolean = false,
        fusoHorario: ZoneId = ZoneOffset.UTC,
    ): String {
        val carimbo = FORMATADOR_ARQUIVO.withZone(fusoHorario).format(Instant.ofEpochMilli(instanteMs))
        val prefixo = if (modoDemonstracao) "hornet-telemetria-simulacao" else "hornet-telemetria"
        return "$prefixo-$carimbo.csv"
    }

    private fun formatarLinha(registro: RegistroTelemetria): String {
        val amostra = registro.amostra
        val avaliacao = registro.avaliacao
        val resultado = registro.resultado

        val campos = listOf(
            amostra.instanteMs.toString(),
            Instant.ofEpochMilli(amostra.instanteMs).toString(),
            registro.modoDemonstracao.toString(),
            // Fase 2 (apos merge da #78): formatarBooleanoOpcional(amostra.carregando)
            formatarDecimal(amostra.temperaturaBateria.celsius, CASAS_TEMPERATURA),
            avaliacao.status.name,
            formatarDecimal(avaliacao.media, CASAS_ESTATISTICA),
            formatarDecimal(avaliacao.desvio, CASAS_ESTATISTICA),
            formatarDecimal(avaliacao.zScore, CASAS_ESTATISTICA),
            khzParaMhz(amostra.frequenciaAtualKhz)?.toString().orEmpty(),
            khzParaMhz(amostra.frequenciaMaximaKhz)?.toString().orEmpty(),
            khzParaMhz(amostra.tetoFrequenciaKhz)?.toString().orEmpty(),
            formatarDecimal(amostra.razaoFrequencia(), CASAS_ESTATISTICA),
            formatarDecimal(amostra.usoCpuValido(), CASAS_PERCENTUAL),
            amostra.statusTermicoValido()?.toString().orEmpty(),
            resultado.estado.name,
            escaparCampo(resultado.motivo),
        )
        return campos.joinToString(SEPARADOR)
    }

    private fun khzParaMhz(khz: Long?): Long? = khz?.takeIf { it > 0L }?.let { it / KHZ_POR_MHZ }

    private fun formatarDecimal(valor: Double?, casas: Int): String {
        if (valor == null || !valor.isFinite()) return ""
        val normalizado = if (valor == 0.0) 0.0 else valor
        return String.format(Locale.US, "%.${casas}f", normalizado)
    }

    internal fun escaparCampo(valor: String): String {
        val precisaAspas = valor.any { it == ',' || it == '"' || it == '\n' || it == '\r' }
        if (!precisaAspas) return valor
        return "\"${valor.replace("\"", "\"\"")}\""
    }
}
