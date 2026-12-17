package dev.hornet.observability.alertas

import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.ServiceCompat
import androidx.core.content.ContextCompat
import dev.hornet.observability.core.ClassificadorThrottling
import dev.hornet.observability.criarDetectorApp
import dev.hornet.observability.data.TelemetriaAndroidSource
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

/**
 * Serviço em primeiro plano que mantém a coleta de 5 s com a tela apagada (issue #98).
 *
 * Duas peças garantem isso:
 * - startForeground com notificação fixa: o Android não encerra o processo do app em segundo plano;
 * - wake lock parcial: a CPU continua acordada com a tela apagada, para o laço não pausar.
 *
 * Usa o mesmo perfil de detector e o mesmo classificador da tela. O resultado de cada ciclo
 * alimentará a regra de alerta (RegraAlerta, no core) na próxima parte da issue.
 */
class ServicoColeta : Service() {

    private val escopo = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var tarefaColeta: Job? = null
    private var travaCpu: PowerManager.WakeLock? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACAO_PARAR) {
            ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE)
            stopSelf()
            return START_NOT_STICKY
        }

        // O Android exige startForeground logo depois de startForegroundService, a cada chamada.
        NotificacaoColeta.criarCanal(this)
        ServiceCompat.startForeground(
            this,
            NotificacaoColeta.ID_NOTIFICACAO,
            NotificacaoColeta.criar(this, instanteUltimaColetaMs = null),
            tipoServico(),
        )
        manterCpuAcordada()
        iniciarColeta()
        return START_NOT_STICKY
    }

    private fun iniciarColeta() {
        if (tarefaColeta?.isActive == true) return
        val ciclo = CicloColeta(
            fonte = TelemetriaAndroidSource.deContexto(this),
            detector = criarDetectorApp(),
            classificador = ClassificadorThrottling(),
        )
        tarefaColeta = escopo.launch {
            ciclo.repetir { _ ->
                NotificacaoColeta.atualizar(this@ServicoColeta, System.currentTimeMillis())
            }
        }
    }

    private fun manterCpuAcordada() {
        if (travaCpu?.isHeld == true) return
        val gerenciador = getSystemService(PowerManager::class.java)
        travaCpu = gerenciador.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, TAG_TRAVA_CPU).apply {
            setReferenceCounted(false)
            // Limite de segurança: se o serviço não for parado, a trava se solta sozinha.
            acquire(LIMITE_TRAVA_CPU_MS)
        }
    }

    override fun onDestroy() {
        escopo.cancel()
        travaCpu?.takeIf { it.isHeld }?.release()
        travaCpu = null
        super.onDestroy()
    }

    private fun tipoServico(): Int =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
        } else {
            0
        }

    companion object {
        const val ACAO_PARAR = "dev.hornet.observability.alertas.PARAR_COLETA"
        private const val TAG_TRAVA_CPU = "hornet:coleta"
        private const val LIMITE_TRAVA_CPU_MS = 4 * 60 * 60 * 1000L

        /** Liga o serviço. Precisa ser chamado com o app visível (regra do Android 12 ou mais novo). */
        fun iniciar(contexto: Context) {
            ContextCompat.startForegroundService(
                contexto,
                Intent(contexto, ServicoColeta::class.java),
            )
        }
    }
}
