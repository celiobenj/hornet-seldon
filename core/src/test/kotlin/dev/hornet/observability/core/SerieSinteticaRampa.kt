package dev.hornet.observability.core

import java.util.Random

/**
 * Cenario sintetico de temperatura usado para validar a deteccao de aquecimento gradual
 * e comparar detectores sob rampas lentas e series de controle.
 *
 * Quando [inicioEventoIndice] e [fimEventoIndice] sao nulos, o cenario e um controle
 * negativo (sem aquecimento gradual esperado).
 */
data class CenarioRampa(
    val nome: String,
    val leituras: List<Temperatura>,
    val intervaloMs: Long = 5_000L,
    val inicioEventoIndice: Int? = null,
    val fimEventoIndice: Int? = null,
) {
    init {
        require(intervaloMs > 0L) { "O intervalo entre leituras precisa ser positivo" }
        require((inicioEventoIndice == null) == (fimEventoIndice == null)) {
            "Inicio e fim do evento devem ser ambos informados ou ambos nulos"
        }
        if (inicioEventoIndice != null && fimEventoIndice != null) {
            require(inicioEventoIndice in leituras.indices && fimEventoIndice in leituras.indices) {
                "Limites do evento fora do intervalo de leituras"
            }
            require(inicioEventoIndice <= fimEventoIndice) {
                "Inicio do evento nao pode ser posterior ao fim"
            }
        }
    }

    val possuiEvento: Boolean
        get() = inicioEventoIndice != null && fimEventoIndice != null
}

/**
 * Gerador deterministico de cenarios sinteticos de rampa lenta (abaixo de 45 C)
 * e cenarios de controle negativo para avaliacao de detectores de tendencia.
 *
 * Todas as temperaturas sao arredondadas para decimos de grau Celsius, reproduzindo
 * a resolucao entregue pelo sensor de bateria do Android.
 */
object GeradorSerieRampa {

    const val INTERVALO_PADRAO_MS: Long = 5_000L
    const val SEMENTE_PADRAO: Long = 100L

    /**
     * 20 leituras estaveis a 30,0 C seguidas de 240 leituras subindo a +0,5 C/min
     * (30,0 -> 40,0 C em 20 min). Sem ruido.
     */
    fun rampaLentaPura(intervaloMs: Long = INTERVALO_PADRAO_MS): CenarioRampa =
        gerarRampa(
            nome = "rampaLentaPura",
            leiturasEstaveis = 20,
            leiturasRampa = 240,
            temperaturaInicial = 30.0,
            taxaCelsiusPorMinuto = 0.5,
            ruidoSigma = 0.0,
            semente = SEMENTE_PADRAO,
            intervaloMs = intervaloMs,
        )

    /**
     * 20 leituras a 30,0 C seguidas de 240 leituras subindo a +0,5 C/min
     * (30,0 -> 40,0 C em 20 min) com ruido gaussiano sigma = 0,2 C.
     */
    fun rampaLentaComRuido(
        semente: Long = SEMENTE_PADRAO + 1L,
        intervaloMs: Long = INTERVALO_PADRAO_MS,
    ): CenarioRampa =
        gerarRampa(
            nome = "rampaLentaComRuido",
            leiturasEstaveis = 20,
            leiturasRampa = 240,
            temperaturaInicial = 30.0,
            taxaCelsiusPorMinuto = 0.5,
            ruidoSigma = 0.2,
            semente = semente,
            intervaloMs = intervaloMs,
        )

    /**
     * 20 leituras a 30,0 C seguidas de 360 leituras subindo a +0,3 C/min
     * (30,0 -> 39,0 C em 30 min) com ruido leve sigma = 0,1 C.
     */
    fun rampaMuitoLenta(
        semente: Long = SEMENTE_PADRAO + 2L,
        intervaloMs: Long = INTERVALO_PADRAO_MS,
    ): CenarioRampa =
        gerarRampa(
            nome = "rampaMuitoLenta",
            leiturasEstaveis = 20,
            leiturasRampa = 360,
            temperaturaInicial = 30.0,
            taxaCelsiusPorMinuto = 0.3,
            ruidoSigma = 0.1,
            semente = semente,
            intervaloMs = intervaloMs,
        )

    /**
     * 20 leituras a 30,0 C seguidas de 144 leituras subindo a +1,0 C/min
     * (30,0 -> 42,0 C em 12 min) com ruido leve sigma = 0,15 C.
     */
    fun rampaModerada(
        semente: Long = SEMENTE_PADRAO + 3L,
        intervaloMs: Long = INTERVALO_PADRAO_MS,
    ): CenarioRampa =
        gerarRampa(
            nome = "rampaModerada",
            leiturasEstaveis = 20,
            leiturasRampa = 144,
            temperaturaInicial = 30.0,
            taxaCelsiusPorMinuto = 1.0,
            ruidoSigma = 0.15,
            semente = semente,
            intervaloMs = intervaloMs,
        )

    /**
     * 120 leituras constantes a 32,3 C (espelho de estabilidade prolongada de sensor).
     */
    fun controleEstavelConstante(intervaloMs: Long = INTERVALO_PADRAO_MS): CenarioRampa {
        val leituras = List(120) { Temperatura.deCelsius(32.3) }
        return CenarioRampa(
            nome = "controleEstavelConstante",
            leituras = leituras,
            intervaloMs = intervaloMs,
        )
    }

    /**
     * 200 leituras em torno de 30,0 C com ruido gaussiano sigma = 0,3 C, sem picos nem tendencia.
     */
    fun controleRuidoLeve(
        semente: Long = SEMENTE_PADRAO + 4L,
        intervaloMs: Long = INTERVALO_PADRAO_MS,
    ): CenarioRampa {
        val random = Random(semente)
        val leituras = List(200) {
            val valor = 30.0 + random.nextGaussian() * 0.3
            Temperatura.deCelsius(arredondarDecimos(valor))
        }
        return CenarioRampa(
            nome = "controleRuidoLeve",
            leituras = leituras,
            intervaloMs = intervaloMs,
        )
    }

    /**
     * 20 leituras estaveis a 40,0 C, seguidas de 150 leituras descendo a -0,8 C/min
     * ate 30,0 C e 20 leituras apos queda brusca para 26,0 C.
     */
    fun controleResfriamento(intervaloMs: Long = INTERVALO_PADRAO_MS): CenarioRampa {
        val minutosPorLeitura = intervaloMs.toDouble() / 60_000.0
        val leituras = ArrayList<Temperatura>(190)

        repeat(20) {
            leituras.add(Temperatura.deCelsius(40.0))
        }
        for (passo in 1..150) {
            val valor = 40.0 - 0.8 * passo * minutosPorLeitura
            leituras.add(Temperatura.deCelsius(arredondarDecimos(valor)))
        }
        repeat(20) {
            leituras.add(Temperatura.deCelsius(26.0))
        }

        return CenarioRampa(
            nome = "controleResfriamento",
            leituras = leituras,
            intervaloMs = intervaloMs,
        )
    }

    /**
     * Retorna os 7 cenarios gerados diretamente por este gerador (4 rampas + 3 controles).
     */
    fun todosOsCenarios(): List<CenarioRampa> = listOf(
        rampaLentaPura(),
        rampaLentaComRuido(),
        rampaMuitoLenta(),
        rampaModerada(),
        controleEstavelConstante(),
        controleRuidoLeve(),
        controleResfriamento(),
    )

    private fun gerarRampa(
        nome: String,
        leiturasEstaveis: Int,
        leiturasRampa: Int,
        temperaturaInicial: Double,
        taxaCelsiusPorMinuto: Double,
        ruidoSigma: Double,
        semente: Long,
        intervaloMs: Long,
    ): CenarioRampa {
        val random = Random(semente)
        val minutosPorLeitura = intervaloMs.toDouble() / 60_000.0
        val total = leiturasEstaveis + leiturasRampa
        val leituras = ArrayList<Temperatura>(total)

        repeat(leiturasEstaveis) {
            val ruido = if (ruidoSigma > 0.0) random.nextGaussian() * ruidoSigma else 0.0
            leituras.add(Temperatura.deCelsius(arredondarDecimos(temperaturaInicial + ruido)))
        }
        for (passo in 1..leiturasRampa) {
            val tendencia = temperaturaInicial + taxaCelsiusPorMinuto * passo * minutosPorLeitura
            val ruido = if (ruidoSigma > 0.0) random.nextGaussian() * ruidoSigma else 0.0
            leituras.add(Temperatura.deCelsius(arredondarDecimos(tendencia + ruido)))
        }

        return CenarioRampa(
            nome = nome,
            leituras = leituras,
            intervaloMs = intervaloMs,
            inicioEventoIndice = leiturasEstaveis,
            fimEventoIndice = total - 1,
        )
    }

    private fun arredondarDecimos(valor: Double): Double =
        Math.round(valor * 10.0) / 10.0
}
