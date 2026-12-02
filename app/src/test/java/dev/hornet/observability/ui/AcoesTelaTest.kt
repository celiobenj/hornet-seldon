package dev.hornet.observability.ui

import org.junit.Assert.assertEquals
import org.junit.Test

class AcoesTelaTest {

    @Test
    fun rotuloDoBotaoDeExportacaoRefleteQuantidadeDeAmostras() {
        assertEquals("Exportar CSV (sem amostras)", textoBotaoExportacao(0))
        assertEquals("Exportar CSV (1 amostra)", textoBotaoExportacao(1))
        assertEquals("Exportar CSV (15 amostras)", textoBotaoExportacao(15))
    }
}
