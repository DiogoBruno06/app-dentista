package com.atlasdaface.ui

import android.app.Application
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.atlasdaface.data.Atlas
import com.atlasdaface.data.Store
import com.atlasdaface.data.loadAtlas
import com.atlasdaface.engine.AtlasRenderer
import com.atlasdaface.engine.Meshes
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/** Treino "Onde fica?": a aluna toca no 3D; [result] guarda a resposta depois do toque. */
class Locate(val targetId: String, val result: String? = null, val ok: Boolean? = null)

class AtlasViewModel(app: Application) : AndroidViewModel(app) {
    val store = Store(app)
    var atlas by mutableStateOf<Atlas?>(null); private set
    var renderer by mutableStateOf<AtlasRenderer?>(null); private set
    var error by mutableStateOf<String?>(null); private set
    var cat by mutableStateOf("face")
    var selected by mutableStateOf<String?>(null)
    var locate by mutableStateOf<Locate?>(null)

    init {
        viewModelScope.launch(Dispatchers.Default) {
            try {
                atlas = loadAtlas(app)
                val json = app.assets.open("head.json").bufferedReader().use { it.readText() }
                renderer = AtlasRenderer(Meshes.load(json, lite = true) + Meshes.extras(app.assets.open("extras.json").bufferedReader().use { it.readText() })) // celular: uma subdivisão a menos
            } catch (e: Throwable) { error = e.message ?: e.toString() }
        }
    }
}
