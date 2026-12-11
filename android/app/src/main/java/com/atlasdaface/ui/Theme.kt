package com.atlasdaface.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

/** Visual "peça iluminada": fundo frio, cartões brancos (ou grafite no escuro) e o modelo em foco. */
class Tokens(val dark: Boolean, val bg: Color, val ink: Color, val mute: Color, val line: Color, val card: Color, val well: Color, val stage: Color)

val LightTokens = Tokens(false, Color(0xFFEEF1F3), Color(0xFF142029), Color(0xFF586571), Color(0xFFD5DCE2), Color(0xFFFFFFFF), Color(0xFFE4E9ED), Color(0xFFFFFFFF))
val DarkTokens = Tokens(true, Color(0xFF0D1318), Color(0xFFE7EDF1), Color(0xFF93A1AD), Color(0xFF26323D), Color(0xFF151D24), Color(0xFF1C262F), Color(0xFF22303B))
val LocalTokens = staticCompositionLocalOf { LightTokens }

fun hex(s: String) = Color(android.graphics.Color.parseColor(s))

@Composable
fun AtlasTheme(content: @Composable () -> Unit) {
    val t = if (isSystemInDarkTheme()) DarkTokens else LightTokens
    val scheme = if (t.dark) darkColorScheme(background = t.bg, surface = t.card, onSurface = t.ink, onBackground = t.ink, primary = t.ink, onPrimary = t.bg, surfaceVariant = t.well, outline = t.line)
    else lightColorScheme(background = t.bg, surface = t.card, onSurface = t.ink, onBackground = t.ink, primary = t.ink, onPrimary = t.bg, surfaceVariant = t.well, outline = t.line)
    CompositionLocalProvider(LocalTokens provides t) { MaterialTheme(colorScheme = scheme, content = content) }
}
