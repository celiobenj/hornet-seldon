package dev.hornet.observability.alertas

import dev.hornet.observability.core.AnomalyDetector
import dev.hornet.observability.core.ResultadoThrottling
import dev.hornet.observability.core.TelemetriaSource
import dev.hornet.observability.core.ThrottlingClassifier
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive

/**
 * Coleta usada pelo serviço em primeiro plano: lê a amostra, avalia a temperatura e classifica,
 * no mesmo intervalo de 5 s da tela. Não depende do Android, então pode ser testada na JVM.
 *
 * Tem detector próprio, separado do ViewModel: a coleta da tela e a do serviço não se misturam.
 */
class CicloColeta(
    private val fonte: TelemetriaSource,
    private val detector: AnomalyDetector,
    private val classificador: ThrottlingClassifier,
) {

    /** Faz um ciclo: ler, avaliar e classificar. Devolve null se a leitura falhar. */
    fun executar(): ResultadoThrottling? {
        val amostra = try {
            fonte.lerAtual()
        } catch (_: Exception) {
            null
        } ?: return null
        val avaliacao = detector.avaliar(amostra.temperaturaBateria)
        return classificador.classificar(amostra, avaliacao)
    }

    /** Repete o ciclo até a corrotina ser cancelada, esperando o intervalo entre um ciclo e outro. */
    suspend fun repetir(
        intervaloMs: Long = INTERVALO_COLETA_MS,
        esperar: suspend (Long) -> Unit = { delay(it) },
        aoColetar: (ResultadoThrottling?) -> Unit,
    ) {
        while (currentCoroutineContext().isActive) {
            aoColetar(executar())
            esperar(intervaloMs)
        }
    }

    companion object {
        /** Mesmo intervalo da coleta da tela (TelemetriaViewModel). */
        const val INTERVALO_COLETA_MS = 5_000L
    }
}
