package com.atlasdaface.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.atlasdaface.data.CamView
import com.atlasdaface.data.Item
import com.atlasdaface.engine.AtlasSurface
import com.atlasdaface.engine.Styler

@Composable
fun AtlasScreen(vm: AtlasViewModel, onBack: () -> Unit) {
    val t = LocalTokens.current
    val atlas = vm.atlas; val renderer = vm.renderer
    Column(Modifier.fillMaxSize().background(t.bg).statusBarsPadding()) {
        if (atlas == null || renderer == null) {
            TopBar("Atlas da face", null, onBack)
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text(vm.error?.let { "Erro: $it" } ?: "Montando o crânio…", color = t.mute, fontSize = 15.sp)
            }
            return@Column
        }
        val cat = atlas.cat(vm.cat)
        val items = if (vm.cat == "all") atlas.items else atlas.items.filter { it.cat == vm.cat }
        val selected = vm.selected?.let { atlas.item(it) }
        var surface by remember { mutableStateOf<AtlasSurface?>(null) }

        // Peças e cores seguem a aba e a estrutura escolhida.
        LaunchedEffect(vm.cat, vm.selected, t.dark) {
            renderer.styles = Styler.compute(atlas, renderer.meshList, vm.cat, selected)
            renderer.background = floatArrayOf(t.stage.red, t.stage.green, t.stage.blue)
            surface?.requestRender()
        }
        // A câmera voa para a vista da ficha (ou da aba).
        LaunchedEffect(vm.cat, vm.selected) {
            val v: CamView = selected?.view ?: cat.view
            // Ficha sem alvo próprio: mira o centro das peças dela.
            val own = selected?.let { s -> renderer.meshList.filter { it.key in s.keys } }.orEmpty()
            val tg = v.target ?: if (own.isNotEmpty()) floatArrayOf(own.map { it.cx }.average().toFloat(), own.map { it.cy }.average().toFloat(), own.map { it.cz }.average().toFloat()) else cat.view.target!!
            surface?.queueEvent { renderer.flyTo(v.dir, v.dist, tg) }
            surface?.requestRender()
        }

        fun choose(item: Item) {
            val loc = vm.locate
            if (loc != null && loc.result == null) {
                val want = atlas.item(loc.targetId)!!
                vm.locate = if (item.id == want.id) Locate(want.id, "Certo! É ${want.name}.", true) else Locate(want.id, "Você tocou em ${item.name}. Era ${want.name}.", false)
            } else vm.selected = item.id
        }
        val pick by rememberUpdatedState { m: com.atlasdaface.engine.Mesh? ->
            if (m != null) items.firstOrNull { m.key in it.keys }?.let { choose(it) }
        }

        TopBar("Atlas da face", cat.note, onBack)
        Box(Modifier.fillMaxWidth().weight(0.46f).background(t.stage)) {
            AndroidView(factory = { ctx -> AtlasSurface(ctx, renderer) { pick(it) }.also { surface = it } }, modifier = Modifier.fillMaxSize(), onRelease = { surface = null })
            Text("Arraste para girar · pinça para aproximar · toque numa estrutura", fontSize = 11.sp, color = t.mute, modifier = Modifier.align(Alignment.BottomCenter).padding(8.dp))
        }
        LazyRow(Modifier.fillMaxWidth().padding(vertical = 10.dp), contentPadding = PaddingValues(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            items(atlas.cats) { c ->
                val on = c.id == vm.cat
                Box(
                    Modifier.clip(RoundedCornerShape(50)).background(if (on) t.ink else t.card).border(BorderStroke(1.dp, if (on) t.ink else t.line), RoundedCornerShape(50))
                        .clickable { vm.cat = c.id; vm.selected = null; vm.locate = null }.padding(horizontal = 14.dp, vertical = 9.dp),
                ) { Text(c.name, fontSize = 14.sp, color = if (on) t.bg else t.ink) }
            }
        }
        LocatePanel(vm, items)
        LazyColumn(Modifier.fillMaxWidth().weight(0.54f), contentPadding = PaddingValues(horizontal = 14.dp, vertical = 4.dp)) {
            items(items.withIndex().toList()) { (i, it) ->
                Row(Modifier.fillMaxWidth().clickable { choose(it) }.padding(vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("%02d".format(i + 1), fontSize = 12.sp, color = t.mute, modifier = Modifier.width(30.dp))
                    Box(Modifier.size(9.dp).background(hex(cat.accent), CircleShape))
                    Text(it.name, fontSize = 16.sp, color = t.ink, modifier = Modifier.padding(start = 10.dp).weight(1f))
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(t.line))
            }
            item { Spacer(Modifier.navigationBarsPadding().height(16.dp)) }
        }
        if (selected != null && vm.locate == null) SheetFor(vm, selected, items)
    }
}

@Composable
private fun LocatePanel(vm: AtlasViewModel, items: List<Item>) {
    val t = LocalTokens.current
    val loc = vm.locate
    val atlas = vm.atlas ?: return
    val shape = RoundedCornerShape(12.dp)
    val keys = remember(vm.renderer) { vm.renderer?.meshList?.map { it.key }?.toSet() ?: emptySet() }
    val pool = items.filter { i -> i.keys.any { it in keys } }
    fun next() { pool.randomOrNull()?.let { vm.locate = Locate(it.id); vm.selected = null } }
    Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp).padding(bottom = 6.dp).background(t.card, shape).border(BorderStroke(1.dp, t.line), shape).padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
        if (loc == null) {
            Text("Onde fica? Treine tocando no 3D.", fontSize = 14.sp, color = t.mute, modifier = Modifier.weight(1f))
            if (pool.isNotEmpty()) Text("Começar", fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = t.ink, modifier = Modifier.clickable { next() }.padding(8.dp))
        } else {
            val want = atlas.item(loc.targetId)
            Text(loc.result ?: "Toque em: ${want?.name}", fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = when (loc.ok) { true -> hex("#2e7d4f"); false -> hex("#b8282f"); else -> t.ink }, modifier = Modifier.weight(1f))
            if (loc.result != null) Text("Próxima", fontSize = 14.sp, color = t.ink, modifier = Modifier.clickable { next() }.padding(8.dp))
            Text("Sair", fontSize = 14.sp, color = t.mute, modifier = Modifier.clickable { vm.locate = null }.padding(8.dp))
        }
    }
}
