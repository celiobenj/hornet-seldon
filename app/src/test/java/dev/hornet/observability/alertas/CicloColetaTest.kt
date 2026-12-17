package dev.hornet.observability.alertas

import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.AnomalyDetector
import dev.hornet.observability.core.Avaliacao
import dev.hornet.observability.core.EstadoThrottling
import dev.hornet.observability.core.ResultadoThrottling
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import dev.hornet.observability.core.TelemetriaSource
import dev.hornet.observability.core.ThrottlingClassifier
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class CicloColetaTest {

    private val eventos = mutableListOf<String>()

    private val detector = object : AnomalyDetector {
        override fun avaliar(temperatura: Temperatura): Avaliacao {
            eventos += "avaliar ${temperatura.celsius}"
            return Avaliacao(temperatura, StatusLeitura.NORMAL)
        }

        override fun reiniciar() = Unit
    }

    private val classificador = object : ThrottlingClassifier {
        override fun classificar(
            amostra: AmostraTelemetria,
            avaliacaoTemperatura: Avaliacao,
        ): ResultadoThrottling {
            eventos += "classificar ${amostra.temperaturaBateria.celsius}"
            return ResultadoThrottling(EstadoThrottling.NORMAL, "teste")
        }
    }

    private fun criarCiclo(leitura: () -> AmostraTelemetria?) = CicloColeta(
        fonte = object : TelemetriaSource {
            override fun lerAtual(): AmostraTelemetria? {
                eventos += "ler"
                return leitura()
            }
        },
        detector = detector,
        classificador = classificador,
    )

    private fun amostra(celsius: Double) = AmostraTelemetria(
        instanteMs = 0L,
        temperaturaBateria = Temperatura.deCelsius(celsius),
    )

    @Test
    fun cicloLeAvaliaEClassificaNestaOrdem() {
        val resultado = criarCiclo { amostra(31.0) }.executar()

        assertEquals(listOf("ler", "avaliar 31.0", "classificar 31.0"), eventos)
        assertEquals(EstadoThrottling.NORMAL, resultado?.estado)
    }

    @Test
    fun fonteNulaDevolveNullSemChamarDetectorNemClassificador() {
        val resultado = criarCiclo { null }.executar()

        assertNull(resultado)
        assertEquals(listOf("ler"), eventos)
    }

    @Test
    fun falhaNaFonteDevolveNullSemDerrubarOServico() {
        val resultado = criarCiclo { throw IllegalStateException("falha simulada") }.executar()

        assertNull(resultado)
    }

    @Test
    fun repetirColetaEEsperaOIntervaloDeCincoSegundos() = runBlocking {
        val esperas = mutableListOf<Long>()
        var coletas = 0

        try {
            criarCiclo { amostra(30.0) }.repetir(
                esperar = { intervalo ->
                    esperas += intervalo
                    if (esperas.size == 3) throw CancellationException("fim do teste")
                },
                aoColetar = { coletas += 1 },
            )
        } catch (_: CancellationException) {
        }

        assertEquals(3, coletas)
        assertEquals(listOf(5_000L, 5_000L, 5_000L), esperas)
    }
}
