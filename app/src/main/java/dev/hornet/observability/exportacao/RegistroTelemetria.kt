package dev.hornet.observability.exportacao

import dev.hornet.observability.core.AmostraTelemetria
import dev.hornet.observability.core.Avaliacao
import dev.hornet.observability.core.ResultadoThrottling

/**
 * Snapshot imutavel de uma amostra classificada para exportacao em CSV (issue #79 / V1).
 */
data class RegistroTelemetria(
    val amostra: AmostraTelemetria,
    val avaliacao: Avaliacao,
    val resultado: ResultadoThrottling,
    val modoDemonstracao: Boolean,
)
