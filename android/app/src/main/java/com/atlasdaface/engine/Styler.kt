package com.atlasdaface.engine

import android.graphics.Color
import com.atlasdaface.data.Atlas
import com.atlasdaface.data.Item

/** Decide o que aparece e com que cor, para a aba atual e a estrutura escolhida. */
object Styler {
    // Cor de cada aba no COLORS do atlas, quando a peça não tem cor própria.
    private val CAT_COLOR = mapOf("face" to "face", "mast" to "mast", "atm" to "disco", "trig" to "nerve", "supra" to "supra", "art" to "artery", "lingua" to "lingua", "dentes" to "teeth", "pescoco" to "mast")

    fun rgb(hex: String): FloatArray { val c = Color.parseColor(hex); return floatArrayOf(Color.red(c) / 255f, Color.green(c) / 255f, Color.blue(c) / 255f) }

    fun compute(atlas: Atlas, meshes: List<Mesh>, catId: String, selected: Item?): Array<Style?> {
        val cat = atlas.cat(catId)
        val inCat = if (catId == "all") atlas.items else atlas.items.filter { it.cat == catId }
        val byKey = HashMap<String, Item>().also { m -> inCat.forEach { it.keys.forEach { k -> m.putIfAbsent(k, it) } } }
        val sel = selected?.keys?.toSet() ?: emptySet()
        val accent = rgb(cat.accent)
        val bone = rgb(atlas.colors.getValue("bone")); val teeth = rgb(atlas.colors.getValue("teeth"))
        return Array(meshes.size) { i ->
            val m = meshes[i]
            val item = byKey[m.key]
            when {
                item != null -> {
                    val c = rgb(atlas.colors[m.key] ?: atlas.colors[CAT_COLOR[item.cat]] ?: atlas.colors.getValue("bone"))
                    val on = m.key in sel
                    val mix = if (on) 0.3f else 0f
                    Style(c[0] + (accent[0] - c[0]) * mix, c[1] + (accent[1] - c[1]) * mix, c[2] + (accent[2] - c[2]) * mix, if (selected != null && !on) 0.35f else 1f, true)
                }
                m.key.startsWith("cranium") || m.key.startsWith("mandible") -> Style(bone[0], bone[1], bone[2], cat.bone, false)
                m.key.startsWith("d_") -> Style(teeth[0], teeth[1], teeth[2], cat.bone, false)
                else -> null
            }
        }
    }
}
