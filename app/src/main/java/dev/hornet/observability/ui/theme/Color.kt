package dev.hornet.observability.ui.theme

import androidx.compose.ui.graphics.Color

// Paleta do Hornet. Contrastes calculados pela fórmula da WCAG.

// Tema escuro: texto sobre o fundo 16,9:1, texto sobre o cartão 14,5:1,
// destaque sobre o cartão 6,0:1.

/** Fundo da tela e das caixas internas dos cartões. */
val FundoHornet = Color(0xFF0F1419)

/** Fundo dos cartões. */
val CartaoHornet = Color(0xFF1C232C)

/** Texto principal. */
val TextoHornet = Color(0xFFF1F5F9)

/** Rótulos e textos de apoio (6,2:1 sobre o cartão). */
val TextoSecundarioHornet = Color(0xFF94A3B8)

/** Cor de destaque: linhas dos gráficos e contorno dos botões. */
val DestaqueHornet = Color(0xFF4DA3FF)

/** Pontos de anomalia no gráfico (5,7:1 sobre o cartão). */
val AnomaliaHornet = Color(0xFFF87171)

/** Fundo da faixa "Simulação". */
val SimulacaoHornet = Color(0xFF12324F)

// Tema claro: texto sobre o cartão 17,9:1, texto sobre as caixas 16,3:1,
// destaque sobre as caixas 6,1:1.

/** Fundo dos cartões no tema claro. */
val CartaoClaroHornet = Color(0xFFFFFFFF)

/** Caixas internas dos cartões no tema claro. */
val CaixaClaroHornet = Color(0xFFF1F5F9)

/** Texto principal no tema claro. */
val TextoClaroHornet = Color(0xFF0F172A)

/** Rótulos e textos de apoio no tema claro (6,9:1 sobre as caixas). */
val TextoSecundarioClaroHornet = Color(0xFF475569)

/** Cor de destaque no tema claro. */
val DestaqueClaroHornet = Color(0xFF1D4ED8)

/** Pontos de anomalia no tema claro (4,4:1 sobre as caixas). */
val AnomaliaClaroHornet = Color(0xFFDC2626)

/** Fundo da faixa "Simulação" no tema claro. */
val SimulacaoClaroHornet = Color(0xFFDBEAFE)
