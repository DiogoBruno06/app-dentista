package com.atlasdaface.engine

import android.util.Base64
import org.json.JSONObject
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.sqrt

/** Peça do modelo: "chave|lado" (lado 1 = esquerdo do paciente, -1 = direito, 0 = mediano). */
class Mesh(val key: String, val side: Int, val pos: FloatArray, val nrm: FloatArray, val idx: IntArray) {
    var cx = 0f; var cy = 0f; var cz = 0f; var radius = 0f
    init {
        var x0 = Float.MAX_VALUE; var y0 = x0; var z0 = x0; var x1 = -x0; var y1 = x1; var z1 = x1
        for (i in pos.indices step 3) {
            x0 = minOf(x0, pos[i]); x1 = maxOf(x1, pos[i]); y0 = minOf(y0, pos[i + 1]); y1 = maxOf(y1, pos[i + 1]); z0 = minOf(z0, pos[i + 2]); z1 = maxOf(z1, pos[i + 2])
        }
        cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; cz = (z0 + z1) / 2
        radius = sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) + (z1 - z0) * (z1 - z0)) / 2
    }
}

/** Porte de meshwork.js + smooth.js: decodifica, suaviza, acerta a ordem dos triângulos e calcula as normais. */
object Meshes {
    private val NO_FIX = Regex("^(cranium|mandible|teeth|cervicais|laringe|tronco|pelve).*")
    private val SKIP = Regex("^(cranium|mandible|cervicais|laringe$|tronco|pelve|su_|lingua$|submandibular|sublingual|parotida).*")

    fun load(json: String, lite: Boolean): List<Mesh> {
        val meta = JSONObject(json)
        val bytes = Base64.decode(meta.getString("bin"), Base64.DEFAULT)
        val bb = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
        val scale = meta.getDouble("scale").toFloat()
        val groups = meta.getJSONObject("groups")
        val out = ArrayList<Mesh>()
        for (name in groups.keys()) {
            val g = groups.getJSONObject(name)
            val v = g.getInt("v"); val n = g.getInt("i"); val vOff = g.getInt("vOff"); val iOff = g.getInt("iOff")
            val own = g.has("s")
            val sc = if (own) g.getDouble("s").toFloat() else scale
            val o = if (g.has("o")) g.getJSONArray("o").let { a -> FloatArray(3) { a.getDouble(it).toFloat() } } else FloatArray(3)
            var pos = FloatArray(v * 3) { bb.getShort(vOff + it * 2) * sc + o[it % 3] }
            var idx = if (g.optBoolean("big", false)) IntArray(n) { bb.getInt(iOff + it * 4) } else IntArray(n) { bb.getShort(iOff + it * 2).toInt() and 0xFFFF }
            val key = name.substringBefore('|')
            val plan = plan(key, v, own, lite)
            if (plan != null) {
                for (k in 0 until plan.first) { val s = subdivide(pos, idx); pos = s.first; idx = s.second }
                taubin(pos, idx, plan.second)
            }
            if (!NO_FIX.matches(key)) fixWinding(pos, idx)
            out.add(Mesh(key, name.substringAfter('|', "0").toInt(), pos, normals(pos, idx), idx))
        }
        return out
    }

    /** Peças desenhadas à mão (músculos do pescoço e dos olhos), geradas por tools/export-extras.mjs. */
    fun extras(json: String): List<Mesh> {
        val root = JSONObject(json); val out = ArrayList<Mesh>()
        for (name in root.keys()) {
            val g = root.getJSONObject(name); val pa = g.getJSONArray("pos"); val ia = g.getJSONArray("idx")
            val pos = FloatArray(pa.length()) { pa.getDouble(it).toFloat() }; val idx = IntArray(ia.length()) { ia.getInt(it) }
            out.add(Mesh(name.substringBefore('|'), name.substringAfter('|', "0").toInt(), pos, normals(pos, idx), idx))
        }
        return out
    }

    /** (subdivisões, passos de Taubin) de cada peça, ou null se ela fica como veio. */
    private fun plan(key: String, v: Int, own: Boolean, lite: Boolean): Pair<Int, Int>? = when {
        own || SKIP.matches(key) -> null
        key.startsWith("d_") -> (if (lite) 0 else 1) to 4
        v < 200 -> (if (lite) 1 else 2) to 10
        v < 1200 -> (if (lite) 0 else 1) to 8
        v < 3500 -> 0 to 6
        else -> null
    }

    private fun subdivide(p: FloatArray, idx: IntArray): Pair<FloatArray, IntArray> {
        val mid = HashMap<Long, Int>(); val out = IntArray(idx.size * 4)
        var n = p.size / 3; var o = 0
        val grow = ArrayList<Int>()
        fun m(a: Int, b: Int): Int {
            val k = if (a < b) a.toLong() * 4194304L + b else b.toLong() * 4194304L + a
            return mid.getOrPut(k) { val v = n++; grow.add(a); grow.add(b); v }
        }
        var t = 0
        while (t < idx.size) {
            val a = idx[t]; val b = idx[t + 1]; val c = idx[t + 2]
            val ab = m(a, b); val bc = m(b, c); val ca = m(c, a)
            out[o++] = a; out[o++] = ab; out[o++] = ca
            out[o++] = ab; out[o++] = b; out[o++] = bc
            out[o++] = ca; out[o++] = bc; out[o++] = c
            out[o++] = ab; out[o++] = bc; out[o++] = ca
            t += 3
        }
        val q = FloatArray(n * 3)
        System.arraycopy(p, 0, q, 0, p.size)
        var v = p.size / 3
        var i = 0
        while (i < grow.size) {
            val a = grow[i] * 3; val b = grow[i + 1] * 3
            q[v * 3] = (q[a] + q[b]) / 2; q[v * 3 + 1] = (q[a + 1] + q[b + 1]) / 2; q[v * 3 + 2] = (q[a + 2] + q[b + 2]) / 2
            i += 2; v++
        }
        return q to out
    }

    /** Suavização de Taubin: alisa as facetas sem encolher a peça. */
    private fun taubin(p: FloatArray, idx: IntArray, iters: Int, lambda: Float = 0.5f, mu: Float = -0.53f) {
        val n = p.size / 3
        val start = IntArray(n + 1)
        for (t in idx.indices) start[idx[t] + 1] += 2
        for (i in 0 until n) start[i + 1] += start[i]
        val fill = start.copyOf(n); val adj = IntArray(start[n])
        var t = 0
        while (t < idx.size) {
            for (k in 0 until 3) {
                val a = idx[t + k]; val b = idx[t + (k + 1) % 3]
                adj[fill[a]++] = b; adj[fill[b]++] = a
            }
            t += 3
        }
        val q = FloatArray(p.size)
        fun step(f: Float) {
            for (i in 0 until n) {
                val s = start[i]; val e = fill[i]; val c = e - s
                if (c == 0) { q[i * 3] = p[i * 3]; q[i * 3 + 1] = p[i * 3 + 1]; q[i * 3 + 2] = p[i * 3 + 2]; continue }
                var x = 0f; var y = 0f; var z = 0f
                for (k in s until e) { val j = adj[k] * 3; x += p[j]; y += p[j + 1]; z += p[j + 2] }
                q[i * 3] = p[i * 3] + f * (x / c - p[i * 3])
                q[i * 3 + 1] = p[i * 3 + 1] + f * (y / c - p[i * 3 + 1])
                q[i * 3 + 2] = p[i * 3 + 2] + f * (z / c - p[i * 3 + 2])
            }
            System.arraycopy(q, 0, p, 0, p.size)
        }
        repeat(iters) { step(lambda); step(mu) }
    }

    /** Peças espelhadas do Z-Anatomy vêm com os triângulos invertidos: se a maioria aponta para o centro, inverte. */
    private fun fixWinding(p: FloatArray, idx: IntArray) {
        val n = p.size / 3
        var cx = 0f; var cy = 0f; var cz = 0f
        for (i in p.indices step 3) { cx += p[i]; cy += p[i + 1]; cz += p[i + 2] }
        cx /= n; cy /= n; cz /= n
        var score = 0.0
        var t = 0
        while (t < idx.size) {
            val a = idx[t] * 3; val b = idx[t + 1] * 3; val d = idx[t + 2] * 3
            val ux = p[b] - p[a]; val uy = p[b + 1] - p[a + 1]; val uz = p[b + 2] - p[a + 2]
            val vx = p[d] - p[a]; val vy = p[d + 1] - p[a + 1]; val vz = p[d + 2] - p[a + 2]
            val nx = uy * vz - uz * vy; val ny = uz * vx - ux * vz; val nz = ux * vy - uy * vx
            val mx = (p[a] + p[b] + p[d]) / 3 - cx; val my = (p[a + 1] + p[b + 1] + p[d + 1]) / 3 - cy; val mz = (p[a + 2] + p[b + 2] + p[d + 2]) / 3 - cz
            score += nx * mx + ny * my + nz * mz
            t += 3
        }
        if (score < 0) { t = 0; while (t < idx.size) { val k = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = k; t += 3 } }
    }

    private fun normals(p: FloatArray, idx: IntArray): FloatArray {
        val nm = FloatArray(p.size)
        var t = 0
        while (t < idx.size) {
            val a = idx[t] * 3; val b = idx[t + 1] * 3; val c = idx[t + 2] * 3
            val cbx = p[c] - p[b]; val cby = p[c + 1] - p[b + 1]; val cbz = p[c + 2] - p[b + 2]
            val abx = p[a] - p[b]; val aby = p[a + 1] - p[b + 1]; val abz = p[a + 2] - p[b + 2]
            val nx = cby * abz - cbz * aby; val ny = cbz * abx - cbx * abz; val nz = cbx * aby - cby * abx
            for (v in intArrayOf(a, b, c)) { nm[v] += nx; nm[v + 1] += ny; nm[v + 2] += nz }
            t += 3
        }
        for (i in nm.indices step 3) {
            val l = sqrt(nm[i] * nm[i] + nm[i + 1] * nm[i + 1] + nm[i + 2] * nm[i + 2]).let { if (it == 0f) 1f else it }
            nm[i] /= l; nm[i + 1] /= l; nm[i + 2] /= l
        }
        return nm
    }
}
