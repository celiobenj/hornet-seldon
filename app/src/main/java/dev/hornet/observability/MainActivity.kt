package dev.hornet.observability

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.tooling.preview.Preview
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.Avaliacao
import dev.hornet.observability.core.BaselineDetector
import dev.hornet.observability.core.ClassificadorThrottling
import dev.hornet.observability.core.ConfiguracaoDetector
import dev.hornet.observability.core.EstadoThrottling
import dev.hornet.observability.core.ResultadoThrottling
import dev.hornet.observability.core.StatusLeitura
import dev.hornet.observability.core.Temperatura
import dev.hornet.observability.data.TelemetriaAndroidSource
import dev.hornet.observability.ui.AcoesTela
import dev.hornet.observability.ui.TelaMultiSinal
import dev.hornet.observability.ui.TelemetriaUiState
import dev.hornet.observability.ui.TelemetriaViewModel
import dev.hornet.observability.ui.mapearParaTela
import dev.hornet.observability.ui.theme.HornetDesafio01Theme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            HornetDesafio01Theme {
                Scaffold(modifier = Modifier.fillMaxSize()) { innerPadding ->
                    TelaPrincipal(modifier = Modifier.padding(innerPadding))
                }
            }
        }
    }
}

/**
 * Piso do desvio padrao populacional no app (issue #78, pesquisa R1).
 * Evita z-scores artificiais em janelas constantes sem alterar o padrao de 0,1 °C do modulo core.
 */
private const val PISO_DESVIO_APP_CELSIUS = 0.5

/**
 * Variação mínima acima da média para a leitura ser PICO no app (P3 do M3).
 * A bateria do POCO X8 Pro atualiza em saltos de até 1,4 °C, que o piso do desvio de 0,1 °C
 * tratava como pico. Valor provisório, a validar no aparelho e com o R1.
 */
private const val VARIACAO_MINIMA_PICO_CELSIUS = 2.0

internal fun criarConfiguracaoDetectorApp(): ConfiguracaoDetector = ConfiguracaoDetector(
    pisoDesvioCelsius = PISO_DESVIO_APP_CELSIUS,
    variacaoMinimaPicoCelsius = VARIACAO_MINIMA_PICO_CELSIUS,
)

internal fun criarDetectorApp(): BaselineDetector = BaselineDetector(criarConfiguracaoDetectorApp())

@Composable
private fun TelaPrincipal(modifier: Modifier = Modifier) {
    val contexto = LocalContext.current.applicationContext
    val fabrica = remember(contexto) {
        object : ViewModelProvider.Factory {
            @Suppress("UNCHECKED_CAST")
            override fun <T : ViewModel> create(modelClass: Class<T>): T {
                require(modelClass.isAssignableFrom(TelemetriaViewModel::class.java))
                return TelemetriaViewModel(
                    fonte = TelemetriaAndroidSource.deContexto(contexto),
                    detector = criarDetectorApp(),
                    classificador = ClassificadorThrottling(),
                ) as T
            }
        }
    }
    val viewModel: TelemetriaViewModel = viewModel(factory = fabrica)
    val estado by viewModel.estado.collectAsStateWithLifecycle()
    val cargaAtiva by viewModel.cargaAtiva.collectAsStateWithLifecycle()

    LaunchedEffect(viewModel) {
        viewModel.iniciar()
    }

    ConteudoPrincipal(
        estado = estado,
        cargaAtiva = cargaAtiva,
        onSimularPico = viewModel::simularPico,
        onGerarCarga = viewModel::gerarCarga,
        onPararCarga = viewModel::pararCarga,
        onIniciarDemonstracao = viewModel::iniciarDemonstracao,
        onPararDemonstracao = viewModel::pararDemonstracao,
        modifier = modifier,
    )
}

@Composable
private fun ConteudoPrincipal(
    estado: TelemetriaUiState,
    cargaAtiva: Boolean,
    onSimularPico: () -> Unit,
    onGerarCarga: () -> Unit,
    onPararCarga: () -> Unit,
    onIniciarDemonstracao: () -> Unit,
    onPararDemonstracao: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val estadoTela = remember(estado) { mapearParaTela(estado) }
    TelaMultiSinal(
        estado = estadoTela,
        historico = estado.historico,
        historicoRazaoFrequencia = estado.historicoRazaoFrequencia,
        modifier = modifier,
        acoes = {
            AcoesTela(
                cargaAtiva = cargaAtiva,
                simulacao = estado.simulacao,
                onSimularPico = onSimularPico,
                onGerarCarga = onGerarCarga,
                onPararCarga = onPararCarga,
                onIniciarDemonstracao = onIniciarDemonstracao,
                onPararDemonstracao = onPararDemonstracao,
            )
        },
    )
}

@Preview(showBackground = true, heightDp = 1100)
@Composable
private fun ConteudoPrincipalPreview() {
    val avaliacao = Avaliacao(Temperatura.deCelsius(31.7), StatusLeitura.NORMAL)
    HornetDesafio01Theme {
        ConteudoPrincipal(
            estado = TelemetriaUiState(
                amostra = AmostraTelemetria(
                    instanteMs = 0L,
                    temperaturaBateria = avaliacao.temperatura,
                    frequenciaAtualKhz = 1_200_000L,
                    frequenciaMaximaKhz = 2_304_000L,
                    statusTermico = 0,
                ),
                avaliacao = avaliacao,
                resultado = ResultadoThrottling(EstadoThrottling.NORMAL, "Nenhum sinal de aquecimento."),
                historico = listOf(
                    Avaliacao(Temperatura.deCelsius(30.0), StatusLeitura.NORMAL),
                    Avaliacao(Temperatura.deCelsius(36.0), StatusLeitura.PICO),
                    avaliacao,
                ),
            ),
            cargaAtiva = false,
            onSimularPico = {},
            onGerarCarga = {},
            onPararCarga = {},
            onIniciarDemonstracao = {},
            onPararDemonstracao = {},
        )
    }
}
