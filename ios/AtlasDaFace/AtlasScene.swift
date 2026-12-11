import SceneKit
import SwiftUI
import UIKit

/// Como uma peça aparece agora: cor, opacidade (0 = escondida) e se responde ao toque.
struct PieceStyle { let color: UIColor; let alpha: CGFloat; let pickable: Bool }

/// Cena 3D (SceneKit) com câmera em órbita: arrastar gira, pinça aproxima, toque escolhe a peça.
final class AtlasScene {
    let scene = SCNScene()
    let meshes: [Mesh]
    private var nodes: [SCNNode] = []
    private var styles: [PieceStyle?]
    private let camera = SCNNode()
    private var yaw: Float = 0.6, pitch: Float = 0.1, dist: Float = 5.2
    private var target = SIMD3<Float>(0, 0, 0)

    init(meshes: [Mesh]) {
        self.meshes = meshes
        styles = Array(repeating: nil, count: meshes.count)
        camera.camera = SCNCamera(); camera.camera?.fieldOfView = 38; camera.camera?.zNear = 0.05; camera.camera?.zFar = 40
        scene.rootNode.addChildNode(camera)
        let amb = SCNNode(); amb.light = SCNLight(); amb.light?.type = .ambient; amb.light?.intensity = 520; scene.rootNode.addChildNode(amb)
        let key = SCNNode(); key.light = SCNLight(); key.light?.type = .directional; key.light?.intensity = 820
        key.eulerAngles = SCNVector3(-0.8, 0.5, 0); camera.addChildNode(key) // a luz acompanha a câmera
        for m in meshes {
            let g = SCNGeometry(
                sources: [SCNGeometrySource(vertices: stride(from: 0, to: m.pos.count, by: 3).map { SCNVector3(m.pos[$0], m.pos[$0 + 1], m.pos[$0 + 2]) }),
                          SCNGeometrySource(normals: stride(from: 0, to: m.nrm.count, by: 3).map { SCNVector3(m.nrm[$0], m.nrm[$0 + 1], m.nrm[$0 + 2]) })],
                elements: [SCNGeometryElement(indices: m.idx, primitiveType: .triangles)])
            let mat = SCNMaterial(); mat.lightingModel = .blinn; mat.isDoubleSided = true; mat.specular.contents = UIColor(white: 0.25, alpha: 1)
            g.materials = [mat]
            let n = SCNNode(geometry: g); n.name = m.key; n.isHidden = true
            scene.rootNode.addChildNode(n); nodes.append(n)
        }
        updateCamera()
    }

    private func updateCamera() {
        let p = target + dist * SIMD3(cos(pitch) * sin(yaw), sin(pitch), cos(pitch) * cos(yaw))
        camera.position = SCNVector3(p.x, p.y, p.z)
        camera.look(at: SCNVector3(target.x, target.y, target.z))
    }

    func rotate(dx: Float, dy: Float) { yaw -= dx * 0.008; pitch = max(-1.45, min(1.45, pitch + dy * 0.008)); updateCamera() }
    func zoom(_ f: Float) { dist = max(0.8, min(9, dist / f)); updateCamera() }

    /// Voo até uma vista: dir/dist/alvo como em CATS e nas fichas.
    func flyTo(dir: [Float], dist d: Float, target tg: SIMD3<Float>) {
        let len = (dir[0] * dir[0] + dir[1] * dir[1] + dir[2] * dir[2]).squareRoot()
        var ny = atan2(dir[0], dir[2])
        while ny - yaw > .pi { ny -= 2 * .pi }
        while ny - yaw < -.pi { ny += 2 * .pi }
        let y0 = yaw, p0 = pitch, d0 = dist, t0 = target, p1 = asin(dir[1] / len)
        scene.rootNode.removeAction(forKey: "fly")
        scene.rootNode.runAction(.customAction(duration: 0.65) { [weak self] _, t in
            guard let self else { return }
            let k = Float(t) / 0.65, e = k < 0.5 ? 2 * k * k : 1 - pow(-2 * k + 2, 2) / 2
            self.yaw = y0 + (ny - y0) * e; self.pitch = p0 + (p1 - p0) * e; self.dist = d0 + (d - d0) * e
            self.target = t0 + (tg - t0) * e
            self.updateCamera()
        }, forKey: "fly")
    }

    func apply(_ s: [PieceStyle?], background: UIColor) {
        styles = s
        scene.background.contents = background
        for (i, n) in nodes.enumerated() {
            guard let st = s[i] else { n.isHidden = true; continue }
            n.isHidden = false; n.opacity = st.alpha
            n.geometry?.firstMaterial?.diffuse.contents = st.color
        }
    }

    /// Toque em `pt`: vários pontos ao redor (o dedo é mais largo que um nervo); vale a peça tocável mais perto.
    func pick(at pt: CGPoint, in view: SCNView) -> Mesh? {
        let offsets: [(CGFloat, CGFloat)] = [(0, 0), (14, 0), (-14, 0), (0, 14), (0, -14), (24, 24), (-24, 24), (24, -24), (-24, -24)]
        for (dx, dy) in offsets {
            let hits = view.hitTest(CGPoint(x: pt.x + dx, y: pt.y + dy), options: [.searchMode: SCNHitTestSearchMode.all.rawValue, .ignoreHiddenNodes: true])
            for h in hits {
                if let i = nodes.firstIndex(where: { $0 === h.node }), let st = styles[i], st.pickable, st.alpha > 0 { return meshes[i] }
            }
        }
        return nil
    }
}

/// Decide o que aparece e com que cor, para a aba atual e a estrutura escolhida.
enum Styler {
    private static let catColor = ["face": "face", "mast": "mast", "atm": "disco", "trig": "nerve", "supra": "supra", "art": "artery", "lingua": "lingua", "dentes": "teeth", "pescoco": "mast"]

    static func compute(atlas: Atlas, meshes: [Mesh], cat catId: String, selected: Item?) -> [PieceStyle?] {
        let cat = atlas.cat(catId)
        let inCat = catId == "all" ? atlas.items : atlas.items.filter { $0.cat == catId }
        var byKey: [String: Item] = [:]
        for it in inCat { for k in it.keys where byKey[k] == nil { byKey[k] = it } }
        let sel = Set(selected?.keys ?? [])
        let accent = UIColor(hex: cat.accent)
        let bone = UIColor(hex: atlas.colors["bone"] ?? "#e4d6ba"), teeth = UIColor(hex: atlas.colors["teeth"] ?? "#efe7d6")
        return meshes.map { m in
            if let item = byKey[m.key] {
                let base = UIColor(hex: atlas.colors[m.key] ?? atlas.colors[catColor[item.cat] ?? ""] ?? atlas.colors["bone"] ?? "#e4d6ba")
                let on = sel.contains(m.key)
                return PieceStyle(color: on ? mix(base, accent, 0.3) : base, alpha: selected != nil && !on ? 0.35 : 1, pickable: true)
            }
            if m.key.hasPrefix("cranium") || m.key.hasPrefix("mandible") { return PieceStyle(color: bone, alpha: CGFloat(cat.bone), pickable: false) }
            if m.key.hasPrefix("d_") { return PieceStyle(color: teeth, alpha: CGFloat(cat.bone), pickable: false) }
            return nil
        }
    }

    private static func mix(_ a: UIColor, _ b: UIColor, _ t: CGFloat) -> UIColor {
        var (ar, ag, ab, aa) = (CGFloat(0), CGFloat(0), CGFloat(0), CGFloat(0)), (br, bg, bb, ba) = (CGFloat(0), CGFloat(0), CGFloat(0), CGFloat(0))
        a.getRed(&ar, green: &ag, blue: &ab, alpha: &aa); b.getRed(&br, green: &bg, blue: &bb, alpha: &ba)
        return UIColor(red: ar + (br - ar) * t, green: ag + (bg - ag) * t, blue: ab + (bb - ab) * t, alpha: 1)
    }
}

/// Ponte SwiftUI para o SCNView, com os gestos.
struct SceneContainer: UIViewRepresentable {
    let atlasScene: AtlasScene
    let onPick: (Mesh?) -> Void
    let onReady: (SCNView) -> Void

    func makeUIView(context: Context) -> SCNView {
        let v = SCNView()
        v.scene = atlasScene.scene; v.antialiasingMode = .multisampling4X; v.rendersContinuously = false
        v.pointOfView = atlasScene.scene.rootNode.childNodes.first { $0.camera != nil }
        v.addGestureRecognizer(UIPanGestureRecognizer(target: context.coordinator, action: #selector(Coordinator.pan(_:))))
        v.addGestureRecognizer(UIPinchGestureRecognizer(target: context.coordinator, action: #selector(Coordinator.pinch(_:))))
        v.addGestureRecognizer(UITapGestureRecognizer(target: context.coordinator, action: #selector(Coordinator.tap(_:))))
        v.isPlaying = true // o voo da câmera anima por ações; mantém o desenho em dia
        DispatchQueue.main.async { onReady(v) }
        return v
    }
    func updateUIView(_ v: SCNView, context: Context) { context.coordinator.parent = self }
    func makeCoordinator() -> Coordinator { Coordinator(self) }

    final class Coordinator: NSObject {
        var parent: SceneContainer
        init(_ p: SceneContainer) { parent = p }
        @objc func pan(_ g: UIPanGestureRecognizer) {
            let t = g.translation(in: g.view); g.setTranslation(.zero, in: g.view)
            parent.atlasScene.rotate(dx: Float(t.x), dy: Float(t.y))
        }
        @objc func pinch(_ g: UIPinchGestureRecognizer) { parent.atlasScene.zoom(Float(g.scale)); g.scale = 1 }
        @objc func tap(_ g: UITapGestureRecognizer) {
            guard let v = g.view as? SCNView else { return }
            parent.onPick(parent.atlasScene.pick(at: g.location(in: v), in: v))
        }
    }
}
