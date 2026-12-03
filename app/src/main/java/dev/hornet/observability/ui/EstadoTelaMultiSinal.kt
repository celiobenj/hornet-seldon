package dev.hornet.observability.ui

/**
 * Estado do throttling como a tela o mostra.
 *
 * Enum próprio da interface, para a tela não depender do contrato do core. A E2 converte o
 * EstadoThrottling do core para este enum (INDETERMINADO vira DADOS_INSUFICIENTES).
 */
enum class EstadoThrottlingTela {
    NORMAL,
    AQUECENDO,
    THROTTLING_PROVAVEL,
    THROTTLING_CONFIRMADO,
    DADOS_INSUFICIENTES,
}

/**
 * Tudo o que a tela multi-sinal precisa mostrar, já pronto para exibir.
 *
 * Sinal que o aparelho não fornece fica null e aparece como "indisponível", nunca como zero.
 *
 * razaoFrequencia é a frequência atual dividida pela máxima, de 0 a 1. A tela limita a barra a
 * essa faixa, mas mostra o valor recebido no texto.
 *
 * tetoFrequenciaMhz e razaoTeto vêm do scaling_max_freq do mesmo grupo de núcleos. Ficam null
 * quando o aparelho não deixa ler o teto; nesse caso as regras de teto do classificador não se
 * aplicam e a tela avisa.
 *
 * statusTermico é o nome do nível térmico do Android, por exemplo "Moderado (2)".
 *
 * simulacao indica dados roteirizados do modo demonstração; a tela mostra o rótulo "Simulação".
 *
 * carregando vem do campo do A1 (#78): true na tomada ou carregando, false na bateria e null
 * quando o aparelho não informa.
 *
 * quantidadeAmostrasExportacao informa quantas amostras ja estao acumuladas para exportacao CSV.
 */
data class EstadoTelaMultiSinal(
    val temperaturaTexto: String? = null,
    val frequenciaAtualMhz: Long? = null,
    val frequenciaMaximaMhz: Long? = null,
    val razaoFrequencia: Double? = null,
    val tetoFrequenciaMhz: Long? = null,
    val razaoTeto: Double? = null,
    val usoCpuPercentual: Double? = null,
    val statusTermico: String? = null,
    val estado: EstadoThrottlingTela = EstadoThrottlingTela.DADOS_INSUFICIENTES,
    val motivo: String = "",
    val simulacao: Boolean = false,
    val quantidadeAmostrasExportacao: Int = 0,
    val carregando: Boolean? = null,
)
