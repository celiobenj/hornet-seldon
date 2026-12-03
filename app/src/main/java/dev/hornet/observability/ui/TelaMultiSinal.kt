package dev.hornet.observability.ui

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import dev.hornet.observability.core.Avaliacao
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import dev.hornet.observability.ui.theme.HornetDesafio01Theme

/**
 * Tela da v2: o destaque do estado do throttling, os sinais em caixas e os dois gráficos.
 *
 * Visual (issue #80): fundo escuro, cartões neutros e a cor só no estado. O histórico do
 * gráfico vem separado do modelo porque o GraficoTemperatura usa a Avaliacao do core.
 * acoes recebe os botões de teste e exportação CSV (por exemplo "Simular pico"), mostrados no fim da tela.
 */
@Composable
fun TelaMultiSinal(
    estado: EstadoTelaMultiSinal,
    historico: List<Avaliacao>,
    modifier: Modifier = Modifier,
    limiarCelsius: Double = 45.0,
    historicoRazaoFrequencia: List<Double?> = emptyList(),
    acoes: @Composable () -> Unit = {},
) {
    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        Text(
            text = "Hornet",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.onBackground,
            textAlign = TextAlign.Center,
            modifier = Modifier
                .fillMaxWidth()
                .semantics { heading() },
        )
        if (estado.simulacao) {
            FaixaSimulacao()
        }
        CartaoHornet {
            DestaqueEstado(estado = estado.estado, motivo = estado.motivo)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(IntrinsicSize.Min),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                CaixaSinal(
                    titulo = "Temperatura da bateria",
                    valor = estado.temperaturaTexto ?: INDISPONIVEL,
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                )
                CaixaSinal(
                    titulo = "Uso da CPU deste app",
                    valor = estado.usoCpuPercentual?.let { "${"%.0f".format(it)} %" } ?: INDISPONIVEL,
                    // Sem acesso ao uso do sistema, o adaptador mede só este app (docs/validacao/uso-cpu.md).
                    observacao = "Em muitos aparelhos, mede só o uso deste app.",
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                )
            }
            CaixaFrequencia(estado = estado)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(IntrinsicSize.Min),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                CaixaSinal(
                    titulo = "Status térmico do Android",
                    valor = estado.statusTermico ?: INDISPONIVEL,
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                )
                CaixaSinal(
                    titulo = "Bateria",
                    valor = textoCarregamento(estado.carregando),
                    observacao = observacaoCarregamento(estado.carregando),
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                )
            }
        }
        CartaoHornet(titulo = "Histórico da temperatura") {
            CaixaInterna(modifier = Modifier.fillMaxWidth()) {
                GraficoTemperatura(
                    leituras = historico,
                    limiarCelsius = limiarCelsius,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
        CartaoHornet(titulo = "Frequência da CPU (% do máximo)") {
            CaixaInterna(modifier = Modifier.fillMaxWidth()) {
                GraficoRazaoFrequencia(
                    razoes = historicoRazaoFrequencia,
                    modifier = Modifier.fillMaxWidth(),
                )
            }
        }
        acoes()
    }
}

/** Cartão neutro da tela, com título opcional. */
@Composable
private fun CartaoHornet(
    titulo: String? = null,
    conteudo: @Composable ColumnScope.() -> Unit,
) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface,
            contentColor = MaterialTheme.colorScheme.onSurface,
        ),
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            if (titulo != null) {
                Text(
                    text = titulo,
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.semantics { heading() },
                )
            }
            conteudo()
        }
    }
}

/** Caixa mais escura dentro do cartão, usada nos sinais e na área dos gráficos. */
@Composable
private fun CaixaInterna(
    modifier: Modifier = Modifier,
    conteudo: @Composable ColumnScope.() -> Unit,
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.background,
        contentColor = MaterialTheme.colorScheme.onBackground,
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
            content = conteudo,
        )
    }
}

/** Faixa no topo da tela que deixa claro que os dados são simulados. */
@Composable
private fun FaixaSimulacao() {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clearAndSetSemantics {
                contentDescription = "Simulação. Os dados vêm do modo demonstração, não do aparelho."
            },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.tertiaryContainer,
            contentColor = MaterialTheme.colorScheme.onTertiaryContainer,
        ),
    ) {
        Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp)) {
            Text(
                text = "Simulação",
                style = MaterialTheme.typography.titleLarge,
            )
            Text(
                text = "Modo demonstração: dados roteirizados, não lidos do aparelho.",
                style = MaterialTheme.typography.bodyMedium,
            )
        }
    }
}

@Composable
private fun DestaqueEstado(estado: EstadoThrottlingTela, motivo: String) {
    val escuro = MaterialTheme.colorScheme.background.luminance() < 0.5f
    val cor = corEstado(estado, escuro)
    val descricao = descricaoEstado(estado, motivo)
    // O leitor de tela lê a faixa inteira como uma frase só e anuncia quando o estado muda.
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .border(width = 1.dp, color = cor.copy(alpha = 0.6f), shape = RoundedCornerShape(12.dp))
            .clearAndSetSemantics {
                contentDescription = descricao
                liveRegion = LiveRegionMode.Polite
            },
        shape = RoundedCornerShape(12.dp),
        color = fundoEstado(estado, escuro),
        contentColor = MaterialTheme.colorScheme.onSurface,
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Text(
                text = textoEstado(estado),
                color = cor,
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
            )
            if (motivo.isNotBlank()) {
                Text(
                    text = motivo,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
        }
    }
}

/** Rótulo cinza no topo de cada caixa de sinal. */
@Composable
private fun RotuloSinal(texto: String) {
    Text(
        text = texto,
        style = MaterialTheme.typography.labelLarge,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
    )
}

/** Texto de apoio cinza dentro de uma caixa de sinal. */
@Composable
private fun TextoApoio(texto: String) {
    Text(
        text = texto,
        style = MaterialTheme.typography.bodyMedium,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
    )
}

@Composable
private fun CaixaSinal(
    titulo: String,
    valor: String,
    modifier: Modifier = Modifier,
    observacao: String? = null,
) {
    CaixaInterna(modifier = modifier) {
        RotuloSinal(titulo)
        Text(
            text = valor,
            // "indisponível" é longo para a caixa estreita; em fonte menor, não quebra no meio.
            style = if (valor == INDISPONIVEL) {
                MaterialTheme.typography.titleMedium
            } else {
                MaterialTheme.typography.headlineSmall
            },
            fontWeight = FontWeight.SemiBold,
        )
        if (observacao != null) {
            Text(
                text = observacao,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}

@Composable
private fun CaixaFrequencia(estado: EstadoTelaMultiSinal) {
    val atual = estado.frequenciaAtualMhz
    val maxima = estado.frequenciaMaximaMhz
    val razao = estado.razaoFrequencia
    val valor = when {
        atual != null && maxima != null -> "$atual de $maxima MHz"
        atual != null -> "$atual MHz (máximo indisponível)"
        else -> INDISPONIVEL
    }

    CaixaInterna(modifier = Modifier.fillMaxWidth()) {
        RotuloSinal("Frequência da CPU")
        Text(
            text = valor,
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.SemiBold,
        )
        if (razao != null && razao.isFinite()) {
            LinearProgressIndicator(
                progress = { razao.coerceIn(0.0, 1.0).toFloat() },
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 4.dp)
                    .height(8.dp),
                color = MaterialTheme.colorScheme.primary,
                trackColor = MaterialTheme.colorScheme.surface,
            )
            TextoApoio("${"%.0f".format(razao * 100)} % do máximo")
        } else {
            TextoApoio("Percentual do máximo $INDISPONIVEL")
        }
        TextoApoio(textoTeto(estado.tetoFrequenciaMhz, estado.razaoTeto))
    }
}

/** Linha do teto no card de frequência. Sem teto, avisa que as regras de teto não se aplicam. */
internal fun textoTeto(tetoMhz: Long?, razaoTeto: Double?): String = when {
    tetoMhz != null && razaoTeto != null ->
        "Teto: $tetoMhz MHz (${"%.0f".format(razaoTeto * 100)} % do máximo)"
    tetoMhz != null -> "Teto: $tetoMhz MHz"
    else -> "Teto: $INDISPONIVEL. As regras de teto não se aplicam."
}

private fun textoEstado(estado: EstadoThrottlingTela): String = when (estado) {
    EstadoThrottlingTela.NORMAL -> "Normal"
    EstadoThrottlingTela.AQUECENDO -> "Aquecendo"
    EstadoThrottlingTela.THROTTLING_PROVAVEL -> "Throttling provável"
    EstadoThrottlingTela.THROTTLING_CONFIRMADO -> "Throttling confirmado"
    EstadoThrottlingTela.DADOS_INSUFICIENTES -> "Dados insuficientes"
}

/** Frase lida pelo leitor de tela no destaque do estado. */
internal fun descricaoEstado(estado: EstadoThrottlingTela, motivo: String): String = buildString {
    append("Estado do throttling: ${textoEstado(estado)}.")
    if (motivo.isNotBlank()) {
        append(" Motivo: ${motivo.trim().removeSuffix(".")}.")
    }
}

/**
 * Cor do nome do estado, a única cor de alerta da tela. Contraste sobre o fundo da faixa,
 * pela fórmula da WCAG: no tema escuro, de 5,2:1 (Normal) a 9,5:1 (Aquecendo); no claro,
 * de 4,5:1 (Throttling provável) a 6,4:1 (Aquecendo).
 */
private fun corEstado(estado: EstadoThrottlingTela, escuro: Boolean): Color = if (escuro) {
    when (estado) {
        EstadoThrottlingTela.NORMAL -> Color(0xFF4ADE80)
        EstadoThrottlingTela.AQUECENDO -> Color(0xFFFACC15)
        EstadoThrottlingTela.THROTTLING_PROVAVEL -> Color(0xFFFB923C)
        EstadoThrottlingTela.THROTTLING_CONFIRMADO -> Color(0xFFF87171)
        EstadoThrottlingTela.DADOS_INSUFICIENTES -> Color(0xFF94A3B8)
    }
} else {
    when (estado) {
        EstadoThrottlingTela.NORMAL -> Color(0xFF15803D)
        EstadoThrottlingTela.AQUECENDO -> Color(0xFF854D0E)
        EstadoThrottlingTela.THROTTLING_PROVAVEL -> Color(0xFFC2410C)
        EstadoThrottlingTela.THROTTLING_CONFIRMADO -> Color(0xFFB91C1C)
        EstadoThrottlingTela.DADOS_INSUFICIENTES -> Color(0xFF475569)
    }
}

/** Fundo da faixa do estado: no tema escuro, um tom escuro da cor; no claro, um tom claro. */
private fun fundoEstado(estado: EstadoThrottlingTela, escuro: Boolean): Color = if (escuro) {
    when (estado) {
        EstadoThrottlingTela.NORMAL -> Color(0xFF14532D)
        EstadoThrottlingTela.AQUECENDO -> Color(0xFF422006)
        EstadoThrottlingTela.THROTTLING_PROVAVEL -> Color(0xFF431407)
        EstadoThrottlingTela.THROTTLING_CONFIRMADO -> Color(0xFF450A0A)
        EstadoThrottlingTela.DADOS_INSUFICIENTES -> Color(0xFF1E293B)
    }
} else {
    when (estado) {
        EstadoThrottlingTela.NORMAL -> Color(0xFFDCFCE7)
        EstadoThrottlingTela.AQUECENDO -> Color(0xFFFEF9C3)
        EstadoThrottlingTela.THROTTLING_PROVAVEL -> Color(0xFFFFEDD5)
        EstadoThrottlingTela.THROTTLING_CONFIRMADO -> Color(0xFFFEE2E2)
        EstadoThrottlingTela.DADOS_INSUFICIENTES -> Color(0xFFE2E8F0)
    }
}

private const val INDISPONIVEL = "indisponível"

/** Texto da caixa "Bateria": "Carregando", "Na bateria" ou "indisponível" (A1, #78). */
internal fun textoCarregamento(carregando: Boolean?): String = when (carregando) {
    true -> "Carregando"
    false -> "Na bateria"
    null -> INDISPONIVEL
}

/** Lembra que carregar também aquece a bateria, para o usuário não confundir com throttling. */
internal fun observacaoCarregamento(carregando: Boolean?): String? =
    if (carregando == true) "Carregar também aquece a bateria." else null

// Dados falsos, usados só nas previews.

private fun historicoFalso(vararg celsius: Double): List<Avaliacao> =
    celsius.map { valor ->
        Avaliacao(
            temperatura = Temperatura.deCelsius(valor),
            status = if (valor >= 45.0) StatusLeitura.LIMIAR_EXCEDIDO else StatusLeitura.NORMAL,
        )
    }

private val HISTORICO_FRIO = historicoFalso(31.0, 31.2, 31.1, 31.4, 31.3, 31.5, 31.4, 31.6)
private val HISTORICO_QUENTE = historicoFalso(34.0, 35.1, 36.0, 36.8, 37.5, 38.3, 39.2, 40.1)
private val RAZOES_FALSAS = listOf(0.45, 0.52, 0.9, 1.0, 0.95, null, null, 0.7, 0.62, 0.58)

/** Aplica o tema escuro do app nas previews, com o fundo da tela. */
@Composable
private fun PreviewHornet(conteudo: @Composable () -> Unit) {
    HornetDesafio01Theme(darkTheme = true) {
        Surface(color = MaterialTheme.colorScheme.background) {
            conteudo()
        }
    }
}

@Preview(showBackground = true, heightDp = 1200)
@Composable
private fun TelaMultiSinalNormalPreview() {
    PreviewHornet {
        TelaMultiSinal(
            estado = EstadoTelaMultiSinal(
                temperaturaTexto = "31,6 °C",
                frequenciaAtualMhz = 1000,
                frequenciaMaximaMhz = 2000,
                razaoFrequencia = 0.5,
                usoCpuPercentual = 12.0,
                statusTermico = "Nenhum (0)",
                estado = EstadoThrottlingTela.NORMAL,
                motivo = "Nenhum sinal indica aquecimento ou limitação de frequência.",
            ),
            historico = HISTORICO_FRIO,
            historicoRazaoFrequencia = RAZOES_FALSAS,
        )
    }
}

@Preview(showBackground = true, heightDp = 1200)
@Composable
private fun TelaMultiSinalTemaClaroPreview() {
    HornetDesafio01Theme(darkTheme = false) {
        Surface(color = MaterialTheme.colorScheme.background) {
            TelaMultiSinal(
                estado = EstadoTelaMultiSinal(
                    temperaturaTexto = "38,3 °C",
                    frequenciaAtualMhz = 1380,
                    frequenciaMaximaMhz = 2000,
                    razaoFrequencia = 0.69,
                    usoCpuPercentual = 85.0,
                    statusTermico = "Nenhum (0)",
                    estado = EstadoThrottlingTela.THROTTLING_PROVAVEL,
                    motivo = "CPU com uso de 85 % em 69 % da frequência máxima e bateria a 38,3 °C.",
                ),
                historico = HISTORICO_QUENTE,
                historicoRazaoFrequencia = RAZOES_FALSAS,
            )
        }
    }
}

@Preview(showBackground = true, heightDp = 1200)
@Composable
private fun TelaMultiSinalAquecendoPreview() {
    PreviewHornet {
        TelaMultiSinal(
            estado = EstadoTelaMultiSinal(
                temperaturaTexto = "38,3 °C",
                frequenciaAtualMhz = 1800,
                frequenciaMaximaMhz = 2000,
                razaoFrequencia = 0.9,
                usoCpuPercentual = 55.0,
                statusTermico = "Leve (1)",
                estado = EstadoThrottlingTela.AQUECENDO,
                motivo = "A bateria atingiu 38,3 °C.",
            ),
            historico = HISTORICO_QUENTE.dropLast(2),
        )
    }
}

@Preview(showBackground = true, heightDp = 1200)
@Composable
private fun TelaMultiSinalThrottlingProvavelPreview() {
    PreviewHornet {
        TelaMultiSinal(
            estado = EstadoTelaMultiSinal(
                temperaturaTexto = "38,3 °C",
                frequenciaAtualMhz = 1380,
                frequenciaMaximaMhz = 2000,
                razaoFrequencia = 0.69,
                usoCpuPercentual = 85.0,
                statusTermico = "Nenhum (0)",
                estado = EstadoThrottlingTela.THROTTLING_PROVAVEL,
                motivo = "CPU com uso de 85 % em 69 % da frequência máxima e bateria a 38,3 °C.",
            ),
            historico = HISTORICO_QUENTE.dropLast(2),
        )
    }
}

@Preview(showBackground = true, heightDp = 1200)
@Composable
private fun TelaMultiSinalThrottlingConfirmadoPreview() {
    PreviewHornet {
        TelaMultiSinal(
            estado = EstadoTelaMultiSinal(
                temperaturaTexto = "40,1 °C",
                frequenciaAtualMhz = 1200,
                frequenciaMaximaMhz = 2000,
                razaoFrequencia = 0.6,
                usoCpuPercentual = 92.0,
                statusTermico = "Moderado (2)",
                estado = EstadoThrottlingTela.THROTTLING_CONFIRMADO,
                motivo = "O Android reportou nível térmico 2 (moderado).",
            ),
            historico = HISTORICO_QUENTE,
        )
    }
}

@Preview(showBackground = true, heightDp = 1200)
@Composable
private fun TelaMultiSinalDadosInsuficientesPreview() {
    PreviewHornet {
        TelaMultiSinal(
            estado = EstadoTelaMultiSinal(
                estado = EstadoThrottlingTela.DADOS_INSUFICIENTES,
                motivo = "Ainda não há temperatura válida para classificar.",
            ),
            historico = emptyList(),
        )
    }
}

@Preview(showBackground = true, heightDp = 1200)
@Composable
private fun TelaMultiSinalSinaisIndisponiveisPreview() {
    PreviewHornet {
        TelaMultiSinal(
            estado = EstadoTelaMultiSinal(
                temperaturaTexto = "33,0 °C",
                frequenciaAtualMhz = 1500,
                frequenciaMaximaMhz = 2000,
                razaoFrequencia = 0.75,
                usoCpuPercentual = null,
                statusTermico = null,
                estado = EstadoThrottlingTela.NORMAL,
                motivo = "Uso da CPU e status térmico indisponíveis neste aparelho.",
            ),
            historico = HISTORICO_FRIO,
        )
    }
}

@Preview(showBackground = true, heightDp = 1300)
@Composable
private fun TelaMultiSinalSimulacaoPreview() {
    PreviewHornet {
        TelaMultiSinal(
            estado = EstadoTelaMultiSinal(
                temperaturaTexto = "41,0 °C",
                frequenciaAtualMhz = 1200,
                frequenciaMaximaMhz = 2000,
                razaoFrequencia = 0.6,
                usoCpuPercentual = 90.0,
                statusTermico = "Moderado (2)",
                estado = EstadoThrottlingTela.THROTTLING_CONFIRMADO,
                motivo = "O Android reportou nível térmico 2.",
                simulacao = true,
                quantidadeAmostrasExportacao = 18,
            ),
            historico = HISTORICO_QUENTE,
            acoes = {
                AcoesTela(
                    cargaAtiva = false,
                    simulacao = true,
                    onSimularPico = {},
                    onGerarCarga = {},
                    onPararCarga = {},
                    onIniciarDemonstracao = {},
                    onPararDemonstracao = {},
                    quantidadeAmostrasExportacao = 18,
                    onExportarCsv = {},
                )
            },
        )
    }
}
