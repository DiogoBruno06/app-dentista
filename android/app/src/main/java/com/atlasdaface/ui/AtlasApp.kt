package com.atlasdaface.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

enum class Screen { Home, Atlas, Quiz, Notes }

@Composable
fun AtlasApp(vm: AtlasViewModel) {
    var screen by rememberSaveable { mutableStateOf(Screen.Home) }
    BackHandler(enabled = screen != Screen.Home) { screen = Screen.Home }
    when (screen) {
        Screen.Home -> HomeScreen(vm) { screen = it }
        Screen.Atlas -> AtlasScreen(vm) { screen = Screen.Home }
        Screen.Quiz -> QuizScreen(vm) { screen = Screen.Home }
        Screen.Notes -> NotesScreen(vm) { screen = Screen.Home }
    }
}

@Composable
fun TopBar(title: String, sub: String? = null, onBack: () -> Unit) {
    val t = LocalTokens.current
    Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(44.dp).clickable(onClick = onBack), contentAlignment = Alignment.Center) { Text("‹", fontSize = 30.sp, color = t.ink) }
        Column(Modifier.padding(start = 4.dp)) {
            Text(title, fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = t.ink)
            if (sub != null) Text(sub, fontSize = 12.sp, color = t.mute, maxLines = 1)
        }
    }
}

@Composable
private fun HomeScreen(vm: AtlasViewModel, go: (Screen) -> Unit) {
    val t = LocalTokens.current
    val notes = vm.store.notes.size
    Column(Modifier.fillMaxSize().background(t.bg).statusBarsPadding().navigationBarsPadding().verticalScroll(rememberScrollState()).padding(20.dp)) {
        Text("Atlas da face", fontSize = 34.sp, fontWeight = FontWeight.SemiBold, color = t.ink)
        Spacer(Modifier.height(10.dp))
        Text("Músculos da face, da mastigação e supra-hióideos, ATM, nervo trigêmeo, artérias da cabeça, suturas, língua, glândulas salivares e dentes em 3D, além dos sistemas respiratório, cardiovascular, nervoso e reprodutor.", fontSize = 15.sp, lineHeight = 22.sp, color = t.mute)
        Spacer(Modifier.height(22.dp))
        GoCard("Abrir o atlas", if (vm.error != null) "Erro ao montar o modelo" else if (vm.renderer == null) "Preparando o modelo 3D…" else "Crânio em 3D, fichas, cortes e movimentos", true) { go(Screen.Atlas) }
        Spacer(Modifier.height(10.dp))
        GoCard("Minhas anotações", if (notes == 0) "Nenhuma anotação ainda" else "$notes ${if (notes == 1) "estrutura anotada" else "estruturas anotadas"}", false) { go(Screen.Notes) }
        Spacer(Modifier.height(10.dp))
        GoCard("Questões", "Treino e simulados por tema", false) { go(Screen.Quiz) }
        Spacer(Modifier.height(24.dp))
        Text("Modelo 3D: Z-Anatomy (CC BY-SA 4.0). Referência dos textos: Rossi, Anatomia craniofacial aplicada à odontologia, 2ª ed., 2017.", fontSize = 12.sp, lineHeight = 17.sp, color = t.mute)
    }
}

@Composable
private fun GoCard(title: String, sub: String, main: Boolean, onClick: () -> Unit) {
    val t = LocalTokens.current
    val shape = RoundedCornerShape(20.dp)
    Row(
        Modifier.fillMaxWidth().clip20().background(if (main) t.ink else t.card, shape).border(BorderStroke(1.dp, if (main) t.ink else t.line), shape).clickable(onClick = onClick).padding(18.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(Modifier.weight(1f)) {
            Text(title, fontSize = 18.sp, fontWeight = FontWeight.SemiBold, color = if (main) t.bg else t.ink)
            Text(sub, fontSize = 13.sp, color = if (main) t.bg.copy(alpha = .75f) else t.mute)
        }
        Text("›", fontSize = 26.sp, color = if (main) t.bg else t.mute)
    }
}

private fun Modifier.clip20() = this.then(Modifier.clip(RoundedCornerShape(20.dp)))
