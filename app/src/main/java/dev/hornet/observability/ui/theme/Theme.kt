package dev.hornet.observability.ui.theme

import android.os.Build
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

/** Tema escuro do Hornet: fundo quase preto, cartões cinza azulado e azul como destaque. */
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
)

private val LightColorScheme = lightColorScheme(
    primary = Purple40,
    secondary = PurpleGrey40,
    tertiary = Pink40
)

/**
 * O app usa sempre o tema escuro do Hornet, sem cores dinâmicas do sistema, para a tela
 * ficar igual ao design em qualquer aparelho. Os parâmetros continuam para as previews.
 */
@Composable
fun HornetDesafio01Theme(
    darkTheme: Boolean = true,
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }

        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
