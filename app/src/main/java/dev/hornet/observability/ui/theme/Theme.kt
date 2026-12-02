package dev.hornet.observability.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

/**
 * Tema escuro do Hornet: fundo quase preto, cartões cinza azulado e azul como destaque.
 * background é usado no fundo da tela e nas caixas internas; surface nos cartões;
 * error nos pontos de anomalia dos gráficos.
 */
private val DarkColorScheme = darkColorScheme(
    primary = DestaqueHornet,
    onPrimary = FundoHornet,
    secondary = DestaqueHornet,
    onSecondary = FundoHornet,
    tertiary = DestaqueHornet,
    onTertiary = FundoHornet,
    tertiaryContainer = SimulacaoHornet,
    onTertiaryContainer = TextoHornet,
    background = FundoHornet,
    onBackground = TextoHornet,
    surface = CartaoHornet,
    onSurface = TextoHornet,
    surfaceVariant = FundoHornet,
    onSurfaceVariant = TextoSecundarioHornet,
    surfaceContainerHighest = CartaoHornet,
    outline = DestaqueHornet,
    outlineVariant = TextoSecundarioHornet,
    error = AnomaliaHornet,
)

/** Tema claro do Hornet: fundo cinza claro, cartões brancos e azul escuro como destaque. */
private val LightColorScheme = lightColorScheme(
    primary = DestaqueClaroHornet,
    onPrimary = CartaoClaroHornet,
    secondary = DestaqueClaroHornet,
    onSecondary = CartaoClaroHornet,
    tertiary = DestaqueClaroHornet,
    onTertiary = CartaoClaroHornet,
    tertiaryContainer = SimulacaoClaroHornet,
    onTertiaryContainer = TextoClaroHornet,
    background = CaixaClaroHornet,
    onBackground = TextoClaroHornet,
    surface = CartaoClaroHornet,
    onSurface = TextoClaroHornet,
    surfaceVariant = CaixaClaroHornet,
    onSurfaceVariant = TextoSecundarioClaroHornet,
    surfaceContainerHighest = CartaoClaroHornet,
    outline = DestaqueClaroHornet,
    outlineVariant = TextoSecundarioClaroHornet,
    error = AnomaliaClaroHornet,
)

/**
 * Segue o tema do celular: claro ou escuro, trocando na hora em que o usuário muda.
 * Não usa as cores dinâmicas do sistema, para a tela ficar igual ao design em qualquer aparelho.
 */
@Composable
fun HornetDesafio01Theme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme,
        typography = Typography,
        content = content
    )
}
