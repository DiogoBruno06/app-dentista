package com.atlasdaface.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.atlasdaface.data.QuizGen
import com.atlasdaface.data.Question

@Composable
fun QuizScreen(vm: AtlasViewModel, onBack: () -> Unit) {
    val t = LocalTokens.current
    val atlas = vm.atlas
    Column(Modifier.fillMaxSize().background(t.bg).statusBarsPadding().navigationBarsPadding()) {
        TopBar("Questões", null, onBack)
        if (atlas == null) { Text("Carregando…", color = t.mute, modifier = Modifier.padding(20.dp)); return@Column }
        var cat by rememberSaveable { mutableStateOf("face") }
        val recent = remember { mutableSetOf<String>() }
        var q by remember { mutableStateOf<Question?>(null) }
        var picked by remember { mutableStateOf<Int?>(null) }
        fun next() { q = QuizGen.make(atlas.items, cat, recent); picked = null }
        LaunchedEffect(cat) { recent.clear(); next() }
        LazyRow(contentPadding = PaddingValues(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(bottom = 8.dp)) {
            items(atlas.cats.filter { it.id != "all" } + atlas.cats.filter { it.id == "all" }) { c ->
                val on = c.id == cat
                Box(Modifier.clip(RoundedCornerShape(50)).background(if (on) t.ink else t.card).border(BorderStroke(1.dp, if (on) t.ink else t.line), RoundedCornerShape(50)).clickable { cat = c.id }.padding(horizontal = 14.dp, vertical = 9.dp)) {
                    Text(c.name, fontSize = 14.sp, color = if (on) t.bg else t.ink)
                }
            }
        }
        val s = vm.store.score[cat]
        Row(Modifier.padding(horizontal = 20.dp, vertical = 4.dp)) {
            Text(if (s == null) "Sem respostas ainda nesta aba" else "Placar: ${s.second} de ${s.first}", fontSize = 13.sp, color = t.mute, modifier = Modifier.weight(1f))
            if (s != null) Text("Zerar placar", fontSize = 13.sp, color = t.mute, modifier = Modifier.clickable { vm.store.resetScore(cat) })
        }
        val cur = q
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(20.dp)) {
            if (cur == null) { Text("Poucas fichas nesta aba para montar questões.", color = t.mute); return@Column }
            Text(cur.prompt, fontSize = 20.sp, fontWeight = FontWeight.SemiBold, color = t.ink)
            cur.quote?.let { Text("“$it”", fontSize = 15.sp, lineHeight = 22.sp, color = t.ink, modifier = Modifier.padding(top = 8.dp)) }
            if (cur.quote == null) Text(cur.label, fontSize = 13.sp, color = t.mute, modifier = Modifier.padding(top = 4.dp))
            Spacer(Modifier.height(14.dp))
            cur.options.forEachIndexed { i, o ->
                val done = picked != null
                val color = when { !done -> t.line; o.ok -> hex("#2e7d4f"); picked == i -> hex("#b8282f"); else -> t.line }
                val shape = RoundedCornerShape(12.dp)
                Text(o.text, fontSize = 15.sp, lineHeight = 21.sp, color = t.ink, modifier = Modifier.padding(bottom = 8.dp).fillMaxWidth().background(t.card, shape).border(BorderStroke(if (done && (o.ok || picked == i)) 2.dp else 1.dp, color), shape)
                    .clickable(enabled = !done) { picked = i; vm.store.answer(cat, o.ok) }.padding(14.dp))
            }
            if (picked != null) {
                Text(if (cur.options[picked!!].ok) "Certo!" else "Não foi dessa vez.", fontWeight = FontWeight.SemiBold, color = t.ink, modifier = Modifier.padding(top = 6.dp))
                Text(cur.explain, fontSize = 14.sp, lineHeight = 20.sp, color = t.mute, modifier = Modifier.padding(top = 4.dp))
                Text("Próxima questão ›", fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = t.ink, modifier = Modifier.padding(top = 14.dp).clickable { next() })
            }
        }
    }
}
