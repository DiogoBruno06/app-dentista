package com.atlasdaface.engine

import android.annotation.SuppressLint
import android.content.Context
import android.opengl.GLSurfaceView
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import kotlin.math.abs

/** Superfície 3D: arrastar gira, pinça aproxima, toque curto escolhe a peça sob o dedo. */
@SuppressLint("ViewConstructor")
class AtlasSurface(ctx: Context, private val renderer: AtlasRenderer, var onPick: (Mesh?) -> Unit) : GLSurfaceView(ctx) {
    private var lastX = 0f; private var lastY = 0f; private var downX = 0f; private var downY = 0f
    private var moved = false; private var pinched = false
    private val scale = ScaleGestureDetector(ctx, object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
        override fun onScale(d: ScaleGestureDetector): Boolean { val f = d.scaleFactor; queueEvent { renderer.zoom(f) }; requestRender(); return true }
    })

    init {
        setEGLContextClientVersion(3)
        setEGLConfigChooser(8, 8, 8, 8, 16, 0)
        setRenderer(renderer)
        renderMode = RENDERMODE_WHEN_DIRTY
        renderer.onFrameRequest = { requestRender() }
    }

    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(e: MotionEvent): Boolean {
        parent?.requestDisallowInterceptTouchEvent(true)
        scale.onTouchEvent(e)
        when (e.actionMasked) {
            MotionEvent.ACTION_DOWN -> { lastX = e.x; lastY = e.y; downX = e.x; downY = e.y; moved = false; pinched = false }
            MotionEvent.ACTION_POINTER_DOWN -> pinched = true
            MotionEvent.ACTION_MOVE -> if (e.pointerCount == 1 && !scale.isInProgress) {
                val dx = e.x - lastX; val dy = e.y - lastY
                if (abs(e.x - downX) + abs(e.y - downY) > 14f) moved = true
                if (moved) { queueEvent { renderer.rotate(dx, dy) }; requestRender() }
                lastX = e.x; lastY = e.y
            } else { lastX = e.x; lastY = e.y }
            MotionEvent.ACTION_UP -> if (!moved && !pinched) {
                val x = e.x; val y = e.y
                queueEvent { val m = renderer.pick(x, y); post { onPick(m) } }
            }
        }
        return true
    }
}
