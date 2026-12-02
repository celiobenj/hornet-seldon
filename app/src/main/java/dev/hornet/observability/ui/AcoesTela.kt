package dev.hornet.observability.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import dev.hornet.observability.ui.theme.HornetDesafio01Theme

/**
 * Botões de teste no fim da tela: "Simular pico" e a carga lado a lado, e o modo
 * demonstração embaixo, em largura total, porque ele troca a fonte de dados.
 *
 * Só apresentação: cada botão chama a mesma ação de antes.
 */
@Composable
fun AcoesTela(
    cargaAtiva: Boolean,
    simulacao: Boolean,
    onSimularPico: () -> Unit,
    onGerarCarga: () -> Unit,
    onPararCarga: () -> Unit,
    onIniciarDemonstracao: () -> Unit,
    onPararDemonstracao: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        // Altura comum: se um texto quebrar a linha, os dois botões crescem juntos.
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(IntrinsicSize.Min),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            BotaoHornet(
                texto = "Simular pico",
                onClick = onSimularPico,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight(),
            )
            if (cargaAtiva) {
                BotaoHornet(
                    texto = "Parar carga",
                    onClick = onPararCarga,
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                )
            } else {
                BotaoHornet(
                    texto = "Gerar carga por 60${ESPACO_FIXO}s",
                    onClick = onGerarCarga,
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxHeight(),
                )
            }
        }
        if (cargaAtiva) {
            Text(
                text = "Carga ativa: a CPU está ocupada de propósito por até 60${ESPACO_FIXO}s.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
        if (simulacao) {
            BotaoHornet(
                texto = "Sair do modo demonstração",
                onClick = onPararDemonstracao,
                modifier = Modifier.fillMaxWidth(),
            )
        } else {
            BotaoHornet(
                texto = "Modo demonstração",
                onClick = onIniciarDemonstracao,
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

// Espaço que não quebra linha: o "s" de "60 s" nunca fica sozinho na linha de baixo.
private const val ESPACO_FIXO = " "

/** Botão com contorno azul e texto claro, como no design. */
@Composable
private fun BotaoHornet(
    texto: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.heightIn(min = 48.dp),
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary),
        // Margem lateral menor que a padrão (24 dp), para "Gerar carga por 60 s" caber numa linha.
        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
        colors = ButtonDefaults.outlinedButtonColors(
            contentColor = MaterialTheme.colorScheme.onBackground,
        ),
    ) {
        Text(
            text = texto,
            style = MaterialTheme.typography.labelLarge,
            textAlign = TextAlign.Center,
        )
    }
}

@Preview(showBackground = true, backgroundColor = 0xFF0F1419)
@Composable
private fun AcoesTelaPreview() {
    HornetDesafio01Theme {
        AcoesTela(
            cargaAtiva = false,
            simulacao = false,
            onSimularPico = {},
            onGerarCarga = {},
            onPararCarga = {},
            onIniciarDemonstracao = {},
            onPararDemonstracao = {},
        )
    }
}

@Preview(showBackground = true, backgroundColor = 0xFF0F1419)
@Composable
private fun AcoesTelaCargaEDemonstracaoPreview() {
    HornetDesafio01Theme {
        AcoesTela(
            cargaAtiva = true,
            simulacao = true,
            onSimularPico = {},
            onGerarCarga = {},
            onPararCarga = {},
            onIniciarDemonstracao = {},
            onPararDemonstracao = {},
        )
    }
}
