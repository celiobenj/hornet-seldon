package dev.hornet.observability.alertas

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import dev.hornet.observability.MainActivity
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Notificação fixa do serviço de coleta. O Android exige que todo serviço em primeiro plano
 * mostre uma notificação enquanto roda: é assim que o usuário sabe que o app está ativo.
 *
 * Por enquanto ela mostra só o horário da última coleta. Estado e motivo entram na
 * segunda metade da issue #98.
 */
internal object NotificacaoColeta {

    const val ID_NOTIFICACAO = 98
    private const val ID_CANAL = "coleta_segundo_plano"

    /** Cria o canal de notificação. Pode ser chamado várias vezes: o Android ignora repetições. */
    fun criarCanal(contexto: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val canal = NotificationChannel(
            ID_CANAL,
            "Coleta em segundo plano",
            NotificationManager.IMPORTANCE_LOW,
        ).apply {
            description = "Mostra que o Hornet continua coletando com a tela apagada."
        }
        contexto.getSystemService(NotificationManager::class.java).createNotificationChannel(canal)
    }

    fun criar(contexto: Context, instanteUltimaColetaMs: Long?): Notification {
        val texto = if (instanteUltimaColetaMs == null) {
            "Iniciando a coleta a cada 5 s."
        } else {
            "Coletando a cada 5 s. Última coleta às ${formatarHora(instanteUltimaColetaMs)}."
        }
        return NotificationCompat.Builder(contexto, ID_CANAL)
            .setSmallIcon(android.R.drawable.stat_notify_sync)
            .setContentTitle("Hornet monitorando o aparelho")
            .setContentText(texto)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setContentIntent(abrirApp(contexto))
            .addAction(0, "Parar", pararServico(contexto))
            .build()
    }

    fun atualizar(contexto: Context, instanteUltimaColetaMs: Long?) {
        contexto.getSystemService(NotificationManager::class.java)
            .notify(ID_NOTIFICACAO, criar(contexto, instanteUltimaColetaMs))
    }

    private fun abrirApp(contexto: Context): PendingIntent = PendingIntent.getActivity(
        contexto,
        0,
        Intent(contexto, MainActivity::class.java),
        PendingIntent.FLAG_IMMUTABLE,
    )

    private fun pararServico(contexto: Context): PendingIntent = PendingIntent.getService(
        contexto,
        1,
        Intent(contexto, ServicoColeta::class.java).setAction(ServicoColeta.ACAO_PARAR),
        PendingIntent.FLAG_IMMUTABLE,
    )

    private fun formatarHora(instanteMs: Long): String =
        SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date(instanteMs))
}
