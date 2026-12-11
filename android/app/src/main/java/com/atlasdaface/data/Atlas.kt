package com.atlasdaface.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/** Vista de câmera de uma aba ou ficha: direção, distância e alvo (mesmas unidades do modelo 3D). */
class CamView(val dir: FloatArray, val dist: Float, val target: FloatArray?)
class Cat(val id: String, val name: String, val accent: String, val note: String, val bone: Float, val view: CamView)
class Video(val clip: String, val caption: String, val credit: String, val page: String)
class Media(val videos: List<Video>, val plate: String?, val yt: List<String>, val arch: String?, val singles: List<String>)
class Item(
    val id: String, val cat: String, val name: String, val alt: String?, val keys: List<String>,
    val rows: List<Pair<String, String>>, val view: CamView?, val media: Media,
)
class Atlas(
    val colors: Map<String, String>, val cats: List<Cat>, val items: List<Item>,
    val photoCaptions: Map<String, String>, val plates: Map<String, String>,
) {
    fun item(id: String) = items.firstOrNull { it.id == id }
    fun cat(id: String) = cats.firstOrNull { it.id == id } ?: cats.last()
}

/** optString devolve "null" para null do JSON; aqui null vira null de verdade. */
private fun JSONObject.str(k: String): String? = if (isNull(k)) null else getString(k).ifEmpty { null }
private fun JSONArray.floats() = FloatArray(length()) { getDouble(it).toFloat() }
private fun JSONArray.strings() = List(length()) { getString(it) }
private fun JSONObject.view(): CamView = CamView(getJSONArray("dir").floats(), getDouble("dist").toFloat(), optJSONArray("target")?.floats())
private fun JSONObject.stringMap(): Map<String, String> = keys().asSequence().associateWith { get(it).toString() }

/** Lê assets/atlas-data.json (gerado por tools/export-data.mjs a partir de data.js e media.js). */
fun loadAtlas(ctx: Context): Atlas {
    val root = JSONObject(ctx.assets.open("atlas-data.json").bufferedReader().use { it.readText() })
    val cats = root.getJSONArray("cats").let { a ->
        List(a.length()) {
            val c = a.getJSONObject(it)
            Cat(c.getString("id"), c.getString("name"), c.getString("accent"), c.getString("note"), c.getDouble("bone").toFloat(), c.getJSONObject("view").view())
        }
    }
    val items = root.getJSONArray("items").let { a ->
        List(a.length()) {
            val o = a.getJSONObject(it)
            val m = o.getJSONObject("media")
            val photos = m.optJSONObject("photos")
            val rows = o.getJSONArray("rows").let { r -> List(r.length()) { k -> r.getJSONArray(k).let { p -> p.getString(0) to p.getString(1) } } }
            Item(
                o.getString("id"), o.getString("cat"), o.getString("name"), o.optString("alt").ifEmpty { null },
                o.getJSONArray("keys").strings(), rows, o.optJSONObject("view")?.view(),
                Media(
                    m.getJSONArray("videos").let { v -> List(v.length()) { k -> v.getJSONObject(k).let { x -> Video(x.getString("clip"), x.optString("caption"), x.optString("credit"), x.optString("page")) } } },
                    m.str("plate"),
                    m.optJSONArray("yt")?.strings() ?: emptyList(),
                    photos?.str("arch"),
                    photos?.optJSONArray("singles")?.strings() ?: emptyList(),
                ),
            )
        }
    }
    return Atlas(root.getJSONObject("colors").stringMap(), cats, items, root.getJSONObject("photoCaptions").stringMap(), root.optJSONObject("plates")?.stringMap() ?: emptyMap())
}
