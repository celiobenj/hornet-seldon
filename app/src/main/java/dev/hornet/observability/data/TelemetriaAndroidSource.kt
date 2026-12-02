package dev.hornet.observability.data

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.TelemetriaSource
import dev.hornet.observability.core.TemperatureSource

/**
 * Implementacao Android da porta TelemetriaSource do core (contrato v2).
 *
 * Compoe a AmostraTelemetria a partir da temperatura da bateria e dos adaptadores
 * de frequencia da CPU, uso da CPU (Plano B), status termico e estado de carregamento,
 * carimbando instanteMs.
 * Apenas a temperatura e obrigatoria: se ela falhar ou estiver ausente, retorna null.
 * Falhas nos demais adaptadores resultam apenas em campos nulos, sem lancar excecao.
 */
class TelemetriaAndroidSource(
    private val fonteTemperatura: TemperatureSource,
    private val fonteFrequencia: FrequenciaCpuSource = FrequenciaCpuSource(),
    private val fonteUsoCpu: UsoCpuSource = UsoCpuSource(),
    private val fonteStatusTermico: StatusTermicoSource,
    private val lerInstanteMs: () -> Long = { System.currentTimeMillis() },
    private val lerCarregando: () -> Boolean? = { null },
) : TelemetriaSource {

    override fun lerAtual(): AmostraTelemetria? {
        val temperatura = lerComSeguranca { fonteTemperatura.lerAtual() } ?: return null
        val instanteMs = lerComSeguranca { lerInstanteMs() } ?: return null
        val frequencia = lerComSeguranca { fonteFrequencia.lerAtual() }
        val usoCpuPercentual = lerComSeguranca { fonteUsoCpu.lerAtual() }
        val statusTermico = lerComSeguranca { fonteStatusTermico.lerAtual() }
        val carregando = lerComSeguranca { lerCarregando() }

        return AmostraTelemetria(
            instanteMs = instanteMs,
            temperaturaBateria = temperatura,
            frequenciaAtualKhz = frequencia?.frequenciaAtualKhz,
            frequenciaMaximaKhz = frequencia?.frequenciaMaximaKhz,
            tetoFrequenciaKhz = frequencia?.tetoFrequenciaKhz,
            usoCpuPercentual = usoCpuPercentual,
            statusTermico = statusTermico,
            carregando = carregando,
        )
    }

    private inline fun <T> lerComSeguranca(leitura: () -> T?): T? {
        return try {
            leitura()
        } catch (_: Exception) {
            null
        }
    }

    companion object {
        fun deContexto(context: Context): TelemetriaAndroidSource {
            val contextoApp = context.applicationContext ?: context
            return TelemetriaAndroidSource(
                fonteTemperatura = BatteryTemperatureSource.deContexto(contextoApp),
                fonteFrequencia = FrequenciaCpuSource(),
                fonteUsoCpu = UsoCpuSource(),
                fonteStatusTermico = StatusTermicoSource.deContexto(contextoApp),
                lerCarregando = { lerEstadoCarregamento(contextoApp) },
            )
        }

        private fun lerEstadoCarregamento(context: Context): Boolean? {
            val intent = context.registerReceiver(
                null,
                IntentFilter(Intent.ACTION_BATTERY_CHANGED),
            )
            return lerCarregamentoDaIntent(intent)
        }

        internal fun lerCarregamentoDaIntent(intent: Intent?): Boolean? {
            intent ?: return null
            val status = intent
                .getIntExtra(BatteryManager.EXTRA_STATUS, Int.MIN_VALUE)
                .takeUnless { it == Int.MIN_VALUE }
            val plugged = intent
                .getIntExtra(BatteryManager.EXTRA_PLUGGED, Int.MIN_VALUE)
                .takeUnless { it == Int.MIN_VALUE }
            return interpretarEstadoCarregamento(status = status, plugged = plugged)
        }

        /**
         * Interpreta EXTRA_STATUS e EXTRA_PLUGGED de ACTION_BATTERY_CHANGED.
         * Retorna true se estiver carregando ou conectado a fonte de energia, false fora da
         * tomada e null quando ambos os extras estiverem ausentes ou sem indicacao valida.
         */
        internal fun interpretarEstadoCarregamento(status: Int?, plugged: Int?): Boolean? {
            val pluggedValido = plugged?.takeIf { it >= 0 }
            if (status == BatteryManager.BATTERY_STATUS_CHARGING) return true
            if (pluggedValido != null && pluggedValido > 0) return true
            if (
                status == BatteryManager.BATTERY_STATUS_DISCHARGING ||
                status == BatteryManager.BATTERY_STATUS_NOT_CHARGING
            ) {
                return false
            }
            if (pluggedValido == 0) return false
            return null
        }
    }
}
