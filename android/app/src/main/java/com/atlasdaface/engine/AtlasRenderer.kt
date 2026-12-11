package com.atlasdaface.engine

import android.opengl.GLES30
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.os.SystemClock
import java.nio.ByteBuffer
import java.nio.ByteOrder
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlin.math.abs
import kotlin.math.asin
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/** Como uma peça aparece agora: cor, opacidade (0 = escondida) e se responde ao toque. */
class Style(val r: Float, val g: Float, val b: Float, val alpha: Float, val pickable: Boolean)

/** Câmera em órbita em torno de um alvo; o toque gira (arrastar), aproxima (pinça) e escolhe a peça (tocar). */
class AtlasRenderer(val meshList: List<Mesh>) : GLSurfaceView.Renderer {
    private val meshes get() = meshList
    @Volatile var styles: Array<Style?> = arrayOfNulls(meshes.size)
    @Volatile var background = floatArrayOf(1f, 1f, 1f)
    var onFrameRequest: () -> Unit = {}

    // Estado da câmera (só mexe na thread do GL, via queueEvent).
    private var yaw = 0.6f; private var pitch = 0.1f; private var dist = 5.2f
    private val target = floatArrayOf(0f, 0f, 0f)
    private var from: FloatArray? = null; private var to: FloatArray? = null; private var t0 = 0L
    private var width = 1; private var height = 1
    private val vp = FloatArray(16); private val camPos = FloatArray(3)

    private var program = 0
    private var uMvp = 0; private var uColor = 0; private var uAlpha = 0; private var uEye = 0
    private class Gpu(val pos: Int, val nrm: Int, val idx: Int, val count: Int)
    private var gpu: Array<Gpu?> = arrayOfNulls(meshes.size)

    fun rotate(dx: Float, dy: Float) { yaw -= dx * 0.008f; pitch = (pitch + dy * 0.008f).coerceIn(-1.45f, 1.45f); from = null }
    fun zoom(f: Float) { dist = (dist / f).coerceIn(0.8f, 9f); from = null }

    /** Voo até uma vista: dir/dist/alvo como em CATS e nas fichas. */
    fun flyTo(dir: FloatArray, d: Float, tg: FloatArray) {
        val len = sqrt(dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2])
        var ny = atan2(dir[0], dir[2])
        val cur = yaw
        // Gira pelo caminho mais curto.
        while (ny - cur > Math.PI) ny -= (2 * Math.PI).toFloat()
        while (ny - cur < -Math.PI) ny += (2 * Math.PI).toFloat()
        from = floatArrayOf(yaw, pitch, dist, target[0], target[1], target[2])
        to = floatArrayOf(ny, asin(dir[1] / len), d, tg[0], tg[1], tg[2])
        t0 = SystemClock.uptimeMillis()
    }

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        val vs = """#version 300 es
            uniform mat4 uMvp; in vec3 aPos; in vec3 aNrm; out vec3 vN; out vec3 vP;
            void main(){ vN = aNrm; vP = aPos; gl_Position = uMvp * vec4(aPos, 1.0); }"""
        val fs = """#version 300 es
            precision mediump float; uniform vec3 uColor; uniform float uAlpha; uniform vec3 uEye; in vec3 vN; in vec3 vP; out vec4 o;
            void main(){
              vec3 n = normalize(vN); vec3 v = normalize(uEye - vP);
              if (dot(n, v) < 0.0) n = -n;
              vec3 key = normalize(vec3(0.5, 0.8, 0.7)); vec3 fill = normalize(vec3(-0.6, 0.1, 0.4));
              float l = 0.34 + 0.62 * max(dot(n, key), 0.0) + 0.18 * max(dot(n, fill), 0.0);
              float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.18;
              o = vec4(uColor * l + rim, uAlpha);
            }"""
        program = GLES30.glCreateProgram()
        for ((type, src) in listOf(GLES30.GL_VERTEX_SHADER to vs, GLES30.GL_FRAGMENT_SHADER to fs)) {
            val s = GLES30.glCreateShader(type); GLES30.glShaderSource(s, src); GLES30.glCompileShader(s); GLES30.glAttachShader(program, s)
        }
        GLES30.glBindAttribLocation(program, 0, "aPos"); GLES30.glBindAttribLocation(program, 1, "aNrm")
        GLES30.glLinkProgram(program)
        uMvp = GLES30.glGetUniformLocation(program, "uMvp"); uColor = GLES30.glGetUniformLocation(program, "uColor")
        uAlpha = GLES30.glGetUniformLocation(program, "uAlpha"); uEye = GLES30.glGetUniformLocation(program, "uEye")
        gpu = arrayOfNulls(meshes.size) // o contexto novo perdeu os buffers antigos
    }

    override fun onSurfaceChanged(gl: GL10?, w: Int, h: Int) { width = w; height = h; GLES30.glViewport(0, 0, w, h) }

    private fun upload(i: Int): Gpu {
        val m = meshes[i]
        val ids = IntArray(3); GLES30.glGenBuffers(3, ids, 0)
        fun f(buf: Int, a: FloatArray) { GLES30.glBindBuffer(GLES30.GL_ARRAY_BUFFER, buf); GLES30.glBufferData(GLES30.GL_ARRAY_BUFFER, a.size * 4, ByteBuffer.allocateDirect(a.size * 4).order(ByteOrder.nativeOrder()).apply { asFloatBuffer().put(a) }, GLES30.GL_STATIC_DRAW) }
        f(ids[0], m.pos); f(ids[1], m.nrm)
        GLES30.glBindBuffer(GLES30.GL_ELEMENT_ARRAY_BUFFER, ids[2])
        GLES30.glBufferData(GLES30.GL_ELEMENT_ARRAY_BUFFER, m.idx.size * 4, ByteBuffer.allocateDirect(m.idx.size * 4).order(ByteOrder.nativeOrder()).apply { asIntBuffer().put(m.idx) }, GLES30.GL_STATIC_DRAW)
        return Gpu(ids[0], ids[1], ids[2], m.idx.size).also { gpu[i] = it }
    }

    override fun onDrawFrame(gl: GL10?) {
        val a = from; val b = to
        if (a != null && b != null) {
            val k = ((SystemClock.uptimeMillis() - t0) / 650f).coerceIn(0f, 1f)
            val e = if (k < .5f) 2 * k * k else 1 - (-2 * k + 2) * (-2 * k + 2) / 2 // ease in-out
            yaw = a[0] + (b[0] - a[0]) * e; pitch = a[1] + (b[1] - a[1]) * e; dist = a[2] + (b[2] - a[2]) * e
            for (j in 0..2) target[j] = a[3 + j] + (b[3 + j] - a[3 + j]) * e
            if (k >= 1f) { from = null; to = null } else onFrameRequest()
        }
        val bg = background
        GLES30.glClearColor(bg[0], bg[1], bg[2], 1f)
        GLES30.glClear(GLES30.GL_COLOR_BUFFER_BIT or GLES30.GL_DEPTH_BUFFER_BIT)
        GLES30.glEnable(GLES30.GL_DEPTH_TEST)
        camPos[0] = target[0] + dist * cos(pitch) * sin(yaw); camPos[1] = target[1] + dist * sin(pitch); camPos[2] = target[2] + dist * cos(pitch) * cos(yaw)
        val proj = FloatArray(16); val view = FloatArray(16)
        Matrix.perspectiveM(proj, 0, 38f, width.toFloat() / height, 0.05f, 40f)
        Matrix.setLookAtM(view, 0, camPos[0], camPos[1], camPos[2], target[0], target[1], target[2], 0f, 1f, 0f)
        Matrix.multiplyMM(vp, 0, proj, 0, view, 0)
        GLES30.glUseProgram(program)
        GLES30.glUniformMatrix4fv(uMvp, 1, false, vp, 0)
        GLES30.glUniform3f(uEye, camPos[0], camPos[1], camPos[2])
        val st = styles
        // Opacas primeiro; as translúcidas depois, sem escrever profundidade.
        for (pass in 0..1) {
            if (pass == 1) { GLES30.glEnable(GLES30.GL_BLEND); GLES30.glBlendFunc(GLES30.GL_SRC_ALPHA, GLES30.GL_ONE_MINUS_SRC_ALPHA); GLES30.glDepthMask(false) }
            for (i in meshes.indices) {
                val s = st.getOrNull(i) ?: continue
                if (s.alpha <= 0f || (s.alpha < 1f) != (pass == 1)) continue
                val g = gpu[i] ?: upload(i)
                GLES30.glUniform3f(uColor, s.r, s.g, s.b); GLES30.glUniform1f(uAlpha, s.alpha)
                GLES30.glBindBuffer(GLES30.GL_ARRAY_BUFFER, g.pos); GLES30.glEnableVertexAttribArray(0); GLES30.glVertexAttribPointer(0, 3, GLES30.GL_FLOAT, false, 0, 0)
                GLES30.glBindBuffer(GLES30.GL_ARRAY_BUFFER, g.nrm); GLES30.glEnableVertexAttribArray(1); GLES30.glVertexAttribPointer(1, 3, GLES30.GL_FLOAT, false, 0, 0)
                GLES30.glBindBuffer(GLES30.GL_ELEMENT_ARRAY_BUFFER, g.idx)
                GLES30.glDrawElements(GLES30.GL_TRIANGLES, g.count, GLES30.GL_UNSIGNED_INT, 0)
            }
        }
        GLES30.glDepthMask(true); GLES30.glDisable(GLES30.GL_BLEND)
    }

    /**
     * Toque em (x, y) da tela: raio da câmera contra os triângulos das peças tocáveis; devolve a mais próxima.
     * Se o raio errar por pouco, aceita a peça tocável mais perto do raio (dedo é mais largo que um nervo).
     */
    fun pick(x: Float, y: Float): Mesh? {
        val inv = FloatArray(16)
        if (!Matrix.invertM(inv, 0, vp, 0)) return null
        fun unproject(z: Float): FloatArray {
            val v = floatArrayOf(2 * x / width - 1, 1 - 2 * y / height, z, 1f); val o = FloatArray(4)
            Matrix.multiplyMV(o, 0, inv, 0, v, 0)
            return floatArrayOf(o[0] / o[3], o[1] / o[3], o[2] / o[3])
        }
        val p0 = unproject(-1f); val p1 = unproject(1f)
        var dx = p1[0] - p0[0]; var dy = p1[1] - p0[1]; var dz = p1[2] - p0[2]
        val dl = sqrt(dx * dx + dy * dy + dz * dz); dx /= dl; dy /= dl; dz /= dl
        val st = styles
        var best: Mesh? = null; var bestT = Float.MAX_VALUE
        var near: Mesh? = null; var nearGap = Float.MAX_VALUE
        val slop = 0.06f * dist / 5.2f // tolerância do toque, em unidades do modelo
        for ((i, m) in meshes.withIndex()) {
            val s = st.getOrNull(i) ?: continue
            if (!s.pickable || s.alpha <= 0f) continue
            // Distância do raio ao centro da peça: descarta as que não chegam nem perto.
            val ox = m.cx - p0[0]; val oy = m.cy - p0[1]; val oz = m.cz - p0[2]
            val proj = ox * dx + oy * dy + oz * dz
            val gap = sqrt(max(0f, ox * ox + oy * oy + oz * oz - proj * proj))
            if (gap > m.radius + slop) continue
            val hit = rayMesh(m, p0, dx, dy, dz)
            if (hit != null && hit < bestT) { bestT = hit; best = m }
            else if (hit == null && gap - m.radius < nearGap) { nearGap = gap - m.radius; near = m }
        }
        return best ?: near?.takeIf { nearGap <= slop }
    }

    private fun rayMesh(m: Mesh, o: FloatArray, dx: Float, dy: Float, dz: Float): Float? {
        val p = m.pos; val idx = m.idx
        var best = Float.MAX_VALUE
        var t = 0
        while (t < idx.size) {
            val a = idx[t] * 3; val b = idx[t + 1] * 3; val c = idx[t + 2] * 3
            val e1x = p[b] - p[a]; val e1y = p[b + 1] - p[a + 1]; val e1z = p[b + 2] - p[a + 2]
            val e2x = p[c] - p[a]; val e2y = p[c + 1] - p[a + 1]; val e2z = p[c + 2] - p[a + 2]
            val px = dy * e2z - dz * e2y; val py = dz * e2x - dx * e2z; val pz = dx * e2y - dy * e2x
            val det = e1x * px + e1y * py + e1z * pz
            if (abs(det) > 1e-12f) {
                val inv = 1f / det
                val tx = o[0] - p[a]; val ty = o[1] - p[a + 1]; val tz = o[2] - p[a + 2]
                val u = (tx * px + ty * py + tz * pz) * inv
                if (u in 0f..1f) {
                    val qx = ty * e1z - tz * e1y; val qy = tz * e1x - tx * e1z; val qz = tx * e1y - ty * e1x
                    val v = (dx * qx + dy * qy + dz * qz) * inv
                    if (v >= 0f && u + v <= 1f) {
                        val d = (e2x * qx + e2y * qy + e2z * qz) * inv
                        if (d > 0f && d < best) best = d
                    }
                }
            }
            t += 3
        }
        return if (best == Float.MAX_VALUE) null else best
    }
}
