package com.atlasdaface.data

import android.content.Context
import androidx.compose.runtime.mutableStateMapOf
import org.json.JSONObject

/** Dados só no aparelho (sem login): anotações por estrutura e placar das questões. */
class Store(ctx: Context) {
    private val prefs = ctx.getSharedPreferences("atlas", Context.MODE_PRIVATE)
    val notes = mutableStateMapOf<String, String>()
    val score = mutableStateMapOf<String, Pair<Int, Int>>() // aba -> (feitas, certas)

    init {
        runCatching { JSONObject(prefs.getString("atlas-notes", "{}")!!).let { o -> o.keys().forEach { k -> notes[k] = o.getString(k) } } }
        runCatching { JSONObject(prefs.getString("atlas-questoes", "{}")!!).let { o -> o.keys().forEach { k -> o.getJSONObject(k).let { s -> score[k] = s.getInt("n") to s.getInt("ok") } } } }
    }

    fun setNote(id: String, text: String) {
        if (text.isBlank()) notes.remove(id) else notes[id] = text
        prefs.edit().putString("atlas-notes", JSONObject(notes.toMap()).toString()).apply()
    }

    fun answer(cat: String, ok: Boolean) {
        val (n, c) = score[cat] ?: (0 to 0)
        score[cat] = (n + 1) to (c + if (ok) 1 else 0)
        saveScore()
    }

    fun resetScore(cat: String) { score.remove(cat); saveScore() }
    private fun saveScore() {
        val o = JSONObject(); score.forEach { (k, v) -> o.put(k, JSONObject().put("n", v.first).put("ok", v.second)) }
        prefs.edit().putString("atlas-questoes", o.toString()).apply()
    }
}
