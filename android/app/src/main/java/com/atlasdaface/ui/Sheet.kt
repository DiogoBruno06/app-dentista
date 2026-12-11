package com.atlasdaface.ui

import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.atlasdaface.data.Item

/** Ficha da estrutura: dados, mídia livre, prancha de Gray e anotações salvas no aparelho. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SheetFor(vm: AtlasViewModel, item: Item, list: List<Item>) {
    val t = LocalTokens.current
    val ctx = LocalContext.current
    val atlas = vm.atlas ?: return
    val accent = hex(atlas.cat(item.cat).accent)
    val idx = list.indexOfFirst { it.id == item.id }
    fun open(url: String) = ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
    ModalBottomSheet(onDismissRequest = { vm.selected = null }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = false), containerColor = t.bg) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).navigationBarsPadding()) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(12.dp).background(accent, RoundedCornerShape(50)))
                Column(Modifier.padding(start = 10.dp)) {
                    Text(item.name, fontSize = 22.sp, fontWeight = FontWeight.SemiBold, color = t.ink)
                    item.alt?.let { Text(it, fontSize = 13.sp, color = t.mute) }
                }
            }
            Spacer(Modifier.height(14.dp))
            item.rows.forEach { (label, text) ->
                Column(Modifier.padding(vertical = 8.dp)) {
                    Text(label.uppercase(), fontSize = 11.sp, letterSpacing = 1.sp, color = t.mute)
                    Text(text, fontSize = 15.sp, lineHeight = 22.sp, color = t.ink)
                }
            }
            item.media.plate?.let { name ->
                Spacer(Modifier.height(10.dp))
                AssetImage("gray/$name.png")
                atlas.plates[name]?.let { Text(it, fontSize = 12.sp, color = t.mute, modifier = Modifier.padding(top = 4.dp)) }
            }
            item.media.arch?.let { AssetImage("fotos/$it.jpg") }
            item.media.singles.forEach { AssetImage("fotos/$it.jpg") }
            if (item.media.videos.isNotEmpty()) {
                Spacer(Modifier.height(12.dp))
                Text("VÍDEOS REAIS", fontSize = 11.sp, letterSpacing = 1.sp, color = t.mute)
                item.media.videos.forEach { v ->
                    Column(Modifier.fillMaxWidth().padding(vertical = 6.dp).clickable(enabled = v.page.isNotEmpty()) { open(v.page) }) {
                        Text(v.caption, fontSize = 14.sp, color = t.ink)
                        Text(v.credit + " Toque para abrir a página.", fontSize = 12.sp, color = t.mute)
                    }
                }
            }
            if (item.media.yt.size >= 2) {
                Spacer(Modifier.height(8.dp))
                Text("Mais vídeos no YouTube (abre fora do atlas; pode ter cenas de cirurgia e dissecação)", fontSize = 12.sp, color = t.mute)
                Row(horizontalArrangement = Arrangement.spacedBy(16.dp), modifier = Modifier.padding(vertical = 6.dp)) {
                    Text("Vídeo real", color = t.ink, fontWeight = FontWeight.SemiBold, modifier = Modifier.clickable { open("https://www.youtube.com/results?search_query=" + Uri.encode(item.media.yt[0])) })
                    Text("Raio X e imagem", color = t.ink, fontWeight = FontWeight.SemiBold, modifier = Modifier.clickable { open("https://www.youtube.com/results?search_query=" + Uri.encode(item.media.yt[1])) })
                }
            }
            Spacer(Modifier.height(14.dp))
            Text("MINHAS ANOTAÇÕES", fontSize = 11.sp, letterSpacing = 1.sp, color = t.mute)
            OutlinedTextField(
                value = vm.store.notes[item.id] ?: "", onValueChange = { vm.store.setNote(item.id, it) },
                placeholder = { Text("Observações, dicas para a prova, casos da clínica…") }, modifier = Modifier.fillMaxWidth().padding(top = 6.dp), minLines = 3,
            )
            Row(Modifier.fillMaxWidth().padding(vertical = 14.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("‹ Anterior", color = if (idx > 0) t.ink else t.mute, modifier = Modifier.clickable(enabled = idx > 0) { vm.selected = list[idx - 1].id }.padding(8.dp))
                Text("${idx + 1} de ${list.size}", color = t.mute, modifier = Modifier.padding(8.dp))
                Text("Próxima ›", color = if (idx < list.lastIndex) t.ink else t.mute, modifier = Modifier.clickable(enabled = idx < list.lastIndex) { vm.selected = list[idx + 1].id }.padding(8.dp))
            }
        }
    }
}

@Composable
private fun AssetImage(path: String) {
    val ctx = LocalContext.current
    val bmp = remember(path) { runCatching { ctx.assets.open(path).use { BitmapFactory.decodeStream(it) } }.getOrNull() }
    if (bmp != null) Image(bmp.asImageBitmap(), contentDescription = null, contentScale = ContentScale.FillWidth, modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp).background(LocalTokens.current.card, RoundedCornerShape(12.dp)))
}
