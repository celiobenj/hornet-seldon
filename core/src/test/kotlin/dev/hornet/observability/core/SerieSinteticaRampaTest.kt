package dev.hornet.observability.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Testes unitarios do gerador de series sinteticas de rampa e comprovacao
 * da cegueira do BaselineDetector atual diante de aquecimento gradual abaixo de 45 C.
 */
class SerieSinteticaRampaTest {

    private val configuracaoApp = ConfiguracaoDetector(
        pisoDesvioCelsius = 0.5,
        variacaoMinimaPicoCelsius = 2.0,
    )

    @Test
    fun `geracao com mesma semente e deterministica em todos os cenarios`() {
        assertEquals(GeradorSerieRampa.todosOsCenarios(), GeradorSerieRampa.todosOsCenarios())
        assertEquals(
            GeradorSerieRampa.rampaLentaComRuido(semente = 77L),
            GeradorSerieRampa.rampaLentaComRuido(semente = 77L),
        )
        assertNotEquals(
            GeradorSerieRampa.rampaLentaComRuido(semente = 77L).leituras,
            GeradorSerieRampa.rampaLentaComRuido(semente = 78L).leituras,
        )
        assertNotEquals(
            GeradorSerieRampa.controleRuidoLeve(semente = 77L).leituras,
            GeradorSerieRampa.controleRuidoLeve(semente = 78L).leituras,
        )
    }

    @Test
    fun `cenarios de rampa tem tamanhos limites de evento e faixas abaixo de 45 graus`() {
        val pura = GeradorSerieRampa.rampaLentaPura()
        assertEquals(260, pura.leituras.size)
        assertEquals(20, pura.inicioEventoIndice)
        assertEquals(259, pura.fimEventoIndice)
        assertTrue(pura.possuiEvento)
        assertEquals(30.0, pura.leituras.first().celsius, 0.0)
        assertEquals(40.0, pura.leituras.last().celsius, 0.0)

        val comRuido = GeradorSerieRampa.rampaLentaComRuido()
        assertEquals(260, comRuido.leituras.size)
        assertEquals(20, comRuido.inicioEventoIndice)
        assertEquals(259, comRuido.fimEventoIndice)

        val muitoLenta = GeradorSerieRampa.rampaMuitoLenta()
        assertEquals(380, muitoLenta.leituras.size)
        assertEquals(20, muitoLenta.inicioEventoIndice)
        assertEquals(379, muitoLenta.fimEventoIndice)

        val moderada = GeradorSerieRampa.rampaModerada()
        assertEquals(164, moderada.leituras.size)
        assertEquals(20, moderada.inicioEventoIndice)
        assertEquals(163, moderada.fimEventoIndice)

        val rampas = listOf(pura, comRuido, muitoLenta, moderada)
        for (cenario in rampas) {
            val maxima = cenario.leituras.maxOf { it.celsius }
            val minima = cenario.leituras.minOf { it.celsius }
            assertTrue(
                "Cenario ${cenario.nome} ultrapassou 45 C (maxima = $maxima C)",
                maxima < 45.0,
            )
            assertTrue(
                "Cenario ${cenario.nome} saiu da faixa valida (minima = $minima C)",
                minima >= 0.0,
            )
            assertTrue(
                "Cenario ${cenario.nome} deveria terminar mais quente do que comecou",
                cenario.leituras.last().celsius > cenario.leituras.first().celsius + 7.0,
            )
        }
    }

    @Test
    fun `cenarios de controle preservam propriedades esperadas sem evento`() {
        val constante = GeradorSerieRampa.controleEstavelConstante()
        assertEquals(120, constante.leituras.size)
        assertFalse(constante.possuiEvento)
        assertNull(constante.inicioEventoIndice)
        assertNull(constante.fimEventoIndice)
        assertTrue(constante.leituras.all { it.celsius == 32.3 })

        val ruidoLeve = GeradorSerieRampa.controleRuidoLeve()
        assertEquals(200, ruidoLeve.leituras.size)
        assertFalse(ruidoLeve.possuiEvento)
        assertTrue(ruidoLeve.leituras.all { it.celsius in 28.0..32.0 })
        assertTrue(ruidoLeve.leituras.map { it.celsius }.distinct().size > 5)

        val resfriamento = GeradorSerieRampa.controleResfriamento()
        assertEquals(190, resfriamento.leituras.size)
        assertFalse(resfriamento.possuiEvento)
        assertTrue(resfriamento.leituras.take(20).all { it.celsius == 40.0 })
        assertEquals(30.0, resfriamento.leituras[169].celsius, 0.0)
        assertTrue(resfriamento.leituras.drop(170).all { it.celsius == 26.0 })
        for (i in 1 until resfriamento.leituras.size) {
            assertTrue(
                "Resfriamento nao deveria subir no indice $i",
                resfriamento.leituras[i].celsius <= resfriamento.leituras[i - 1].celsius,
            )
        }
    }

    @Test
    fun `baseline detector padrao do core perde a rampa lenta pura antes de 45 graus`() {
        val cenario = GeradorSerieRampa.rampaLentaPura()
        val detector = BaselineDetector()

        val anomalias = cenario.leituras.count { leitura -> detector.avaliar(leitura).anomala }

        assertEquals(
            "BaselineDetector padrao nao deveria detectar a rampa lenta pura de 30 a 40 C",
            0,
            anomalias,
        )
    }

    @Test
    fun `baseline detector no perfil do app perde todas as rampas antes de 45 graus`() {
        val rampas = listOf(
            GeradorSerieRampa.rampaLentaPura(),
            GeradorSerieRampa.rampaLentaComRuido(),
            GeradorSerieRampa.rampaMuitoLenta(),
            GeradorSerieRampa.rampaModerada(),
        )

        for (cenario in rampas) {
            val detector = BaselineDetector(configuracaoApp)
            val anomalias = cenario.leituras.count { leitura -> detector.avaliar(leitura).anomala }
            assertEquals(
                "BaselineDetector no perfil do app deveria perder ${cenario.nome} abaixo de 45 C",
                0,
                anomalias,
            )
        }
    }
}
