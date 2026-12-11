package com.atlasdaface.data

import java.text.Normalizer
import kotlin.random.Random

class Option(val text: String, val ok: Boolean)
class Question(val id: String, val label: String, val prompt: String, val quote: String?, val options: List<Option>, val answer: String, val explain: String)

/** Porte de quizgen.js: "Que estrutura é esta?" (trecho da ficha sem o nome) e "Sobre X, qual está certo?". */
object QuizGen {
    private val SKIP = setOf("O modelo")
    private val GENERIC = setOf("nervo", "nervos", "arteria", "arterias", "musculo", "lobo", "sutura", "superior", "inferior", "maior", "menor", "medial", "lateral", "direito", "esquerdo", "glandula", "glandulas", "ducto", "tronco", "veias", "valva", "osso", "dente", "pre-molar")
    private fun norm(s: String) = Normalizer.normalize(s.lowercase(), Normalizer.Form.NFD).replace(Regex("\\p{M}"), "")
    private fun giveaways(it: Item) = norm(it.name.replace(Regex("\\(.*?\\)"), "")).split(Regex("[^a-z0-9-]+")).filter { w -> w.length > 4 && w !in GENERIC }
    private fun reveals(text: String, it: Item): Boolean { val t = norm(text); return giveaways(it).any { w -> t.contains(w.take(maxOf(5, w.length - 2))) } }
    private fun base(id: String) = id.replace(Regex("_(sup|inf)$"), "")
    private fun twin(a: Item, b: Item) = base(a.id) == base(b.id) && a.id != b.id

    private class Cand(val it: Item, val label: String, val text: String) { val key get() = it.id + "|" + label }

    fun make(items: List<Item>, cat: String, recent: MutableSet<String>, rnd: Random = Random): Question? {
        val pool = items.filter { (cat == "all" || it.cat == cat) && it.rows.isNotEmpty() }
        if (pool.size < 2) return null
        val cands = pool.flatMap { it2 -> it2.rows.filter { r -> r.first !in SKIP }.map { r -> Cand(it2, r.first, r.second) } }
        for (pass in 0..1) {
            val list = if (pass == 0) cands.filter { it.key !in recent } else { recent.clear(); cands }
            for (c in list.shuffled(rnd)) {
                val q = if (rnd.nextFloat() < 0.5f) which(c, pool, items, rnd) ?: about(c, pool, items, rnd) else about(c, pool, items, rnd) ?: which(c, pool, items, rnd)
                if (q != null) { recent.add(c.key); return q }
            }
        }
        return null
    }

    private fun which(c: Cand, pool: List<Item>, items: List<Item>, rnd: Random): Question? {
        if (reveals(c.text, c.it)) return null
        fun same(t: Item) = t.rows.any { it.first == c.label && it.second == c.text }
        fun shares(t: Item) = twin(t, c.it) || t.keys.any { it in c.it.keys }
        var others = pool.filter { it !== c.it && !same(it) && !shares(it) && it.name != c.it.name }
        if (others.size < 3) others = others + items.filter { it.cat != c.it.cat && !same(it) && !shares(it) }
        if (others.size < 3) return null
        val wrong = others.distinct().shuffled(rnd).take(3)
        val opts = (listOf(c.it) + wrong).map { Option(it.name, it === c.it) }.shuffled(rnd)
        return Question(c.it.id, c.label, "Que estrutura é esta?", c.text, opts, c.text, "${c.it.name} · ${c.label}: ${c.text}")
    }

    private fun about(c: Cand, pool: List<Item>, items: List<Item>, rnd: Random): Question? {
        if (c.text.length > 240) return null
        fun from(list: List<Item>) = list.filter { it !== c.it && !twin(it, c.it) && it.keys.none { k -> k in c.it.keys } }
            .flatMap { t -> t.rows.filter { (l, x) -> l == c.label && x != c.text && x.length <= 240 && !reveals(x, t) }.map { it.second } }
        var texts = from(pool).distinct()
        if (texts.size < 3) texts = (texts + from(items.filter { it.cat != c.it.cat })).distinct()
        if (texts.size < 3) return null
        val wrong = texts.shuffled(rnd).take(3)
        val opts = (listOf(Option(c.text, true)) + wrong.map { Option(it, false) }).shuffled(rnd)
        return Question(c.it.id, c.label, c.it.name, null, opts, c.text, "${c.it.name} · ${c.label}: ${c.text}")
    }
}
