package com.atlasdaface.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.text.Normalizer

private fun norm(s: String) = Normalizer.normalize(s.lowercase(), Normalizer.Form.NFD).replace(Regex("\\p{M}"), "")

@Composable
fun NotesScreen(vm: AtlasViewModel, onBack: () -> Unit) {
    val t = LocalTokens.current
    var query by rememberSaveable { mutableStateOf("") }
    val atlas = vm.atlas
    val found = atlas?.items?.filter { vm.store.notes.containsKey(it.id) }
        ?.filter { query.isBlank() || norm(it.name + " " + vm.store.notes[it.id]).contains(norm(query)) }.orEmpty()
    Column(Modifier.fillMaxSize().background(t.bg).statusBarsPadding().navigationBarsPadding()) {
        TopBar("Minhas anotações", null, onBack)
        OutlinedTextField(query, { query = it }, placeholder = { Text("Buscar estrutura ou palavra") }, singleLine = true, modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp))
        if (found.isEmpty()) Text(if (vm.store.notes.isEmpty()) "Nenhuma anotação ainda. Abra uma ficha no atlas e escreva no campo de anotações." else "Nada encontrado.", color = t.mute, fontSize = 14.sp, modifier = Modifier.padding(20.dp))
        LazyColumn(contentPadding = PaddingValues(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(found) { it ->
                Column(Modifier.fillMaxWidth().background(t.card, androidx.compose.foundation.shape.RoundedCornerShape(12.dp)).padding(14.dp)) {
                    Text(it.name, fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = t.ink)
                    Text(vm.store.notes[it.id].orEmpty(), fontSize = 14.sp, lineHeight = 20.sp, color = t.mute, modifier = Modifier.padding(top = 4.dp))
                }
            }
        }
    }
}
