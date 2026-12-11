import SwiftUI
import SceneKit

struct AtlasView: View {
    let model: AppModel; let back: () -> Void
    @Environment(\.tokens) private var t
    @State private var scnView: SCNView?

    var body: some View {
        VStack(spacing: 0) {
            if let atlas = model.atlas, let scene = model.scene { content(atlas, scene) }
            else {
                TopBar(title: "Atlas da face", back: back)
                Spacer(); Text(model.error.map { "Erro: \($0)" } ?? "Montando o crânio…").foregroundStyle(t.mute); Spacer()
            }
        }
    }

    private func items(_ atlas: Atlas) -> [Item] { model.cat == "all" ? atlas.items : atlas.items.filter { $0.cat == model.cat } }

    @ViewBuilder private func content(_ atlas: Atlas, _ scene: AtlasScene) -> some View {
        let cat = atlas.cat(model.cat), list = items(atlas)
        let selected = model.selected.flatMap { atlas.item($0) }
        TopBar(title: "Atlas da face", sub: cat.note, back: back)
        ZStack(alignment: .bottom) {
            SceneContainer(atlasScene: scene, onPick: { m in pick(m, atlas, list) }, onReady: { scnView = $0; refresh(atlas, scene, selected) })
            Text("Arraste para girar · pinça para aproximar · toque numa estrutura").font(.system(size: 11)).foregroundStyle(t.mute).padding(8)
        }.frame(maxWidth: .infinity).containerRelativeFrame(.vertical) { h, _ in h * 0.42 }.background(t.stage)
        .onChange(of: model.cat) { fly(atlas, scene, nil); refresh(atlas, scene, nil) }
        .onChange(of: model.selected) { fly(atlas, scene, model.selected.flatMap { atlas.item($0) }); refresh(atlas, scene, model.selected.flatMap { atlas.item($0) }) }
        .onChange(of: t.dark) { refresh(atlas, scene, selected) }
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(atlas.cats) { c in
                    let on = c.id == model.cat
                    Button { model.cat = c.id; model.selected = nil; model.locate = nil } label: {
                        Text(c.name).font(.system(size: 14)).foregroundStyle(on ? t.bg : t.ink).padding(.horizontal, 14).padding(.vertical, 9)
                            .background(on ? t.ink : t.card, in: Capsule()).overlay(Capsule().stroke(on ? t.ink : t.line, lineWidth: 1))
                    }
                }
            }.padding(.horizontal, 14).padding(.vertical, 10)
        }
        locatePanel(atlas, scene, list)
        ScrollView {
            LazyVStack(spacing: 0) {
                ForEach(Array(list.enumerated()), id: \.element.id) { i, it in
                    Button { choose(it, atlas) } label: {
                        HStack {
                            Text(String(format: "%02d", i + 1)).font(.system(size: 12).monospacedDigit()).foregroundStyle(t.mute).frame(width: 30, alignment: .leading)
                            Circle().fill(Color(hex: cat.accent)).frame(width: 9, height: 9)
                            Text(it.name).font(.system(size: 16)).foregroundStyle(t.ink).padding(.leading, 10)
                            Spacer()
                        }.padding(.vertical, 13).contentShape(Rectangle())
                    }.buttonStyle(.plain)
                    Divider().overlay(t.line)
                }
            }.padding(.horizontal, 14)
        }
        .sheet(isPresented: Binding(get: { selected != nil && model.locate == nil }, set: { if !$0 { model.selected = nil } })) {
            if let selected { Themed { SheetView(model: model, atlas: atlas, item: selected, list: list) }.presentationDetents([.medium, .large]) }
        }
    }

    private func refresh(_ atlas: Atlas, _ scene: AtlasScene, _ selected: Item?) {
        let bg = UIColor(t.stage)
        scene.apply(Styler.compute(atlas: atlas, meshes: scene.meshes, cat: model.cat, selected: selected), background: bg)
    }

    /// A câmera voa para a vista da ficha (ou da aba). Ficha sem alvo: mira o centro das peças dela.
    private func fly(_ atlas: Atlas, _ scene: AtlasScene, _ item: Item?) {
        let v = item?.view ?? atlas.cat(model.cat).view
        var tg = v.target.map { SIMD3<Float>($0[0], $0[1], $0[2]) }
        if tg == nil, let item {
            let own = scene.meshes.filter { item.keys.contains($0.key) }.map { $0.center }
            if !own.isEmpty { tg = own.reduce(SIMD3<Float>(0, 0, 0), +) / Float(own.count) }
        }
        let fallback = atlas.cat(model.cat).view.target ?? [0, 0, 0]
        scene.flyTo(dir: v.dir, dist: v.dist, target: tg ?? SIMD3(fallback[0], fallback[1], fallback[2]))
    }

    private func pick(_ m: Mesh?, _ atlas: Atlas, _ list: [Item]) {
        guard let m, let it = list.first(where: { $0.keys.contains(m.key) }) else { return }
        choose(it, atlas)
    }

    private func choose(_ item: Item, _ atlas: Atlas) {
        if let loc = model.locate, loc.result == nil, let want = atlas.item(loc.targetId) {
            model.locate = item.id == want.id ? Locate(targetId: want.id, result: "Certo! É \(want.name).", ok: true)
                                              : Locate(targetId: want.id, result: "Você tocou em \(item.name). Era \(want.name).", ok: false)
        } else { model.selected = item.id }
    }

    @ViewBuilder private func locatePanel(_ atlas: Atlas, _ scene: AtlasScene, _ list: [Item]) -> some View {
        let keys = Set(scene.meshes.map { $0.key })
        let pool = list.filter { $0.keys.contains { keys.contains($0) } }
        HStack {
            if let loc = model.locate {
                Text(loc.result ?? "Toque em: \(atlas.item(loc.targetId)?.name ?? "")").font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(loc.ok == true ? Color(hex: "#2e7d4f") : loc.ok == false ? Color(hex: "#b8282f") : t.ink)
                Spacer()
                if loc.result != nil { Button("Próxima") { if let n = pool.randomElement() { model.locate = Locate(targetId: n.id); model.selected = nil } }.foregroundStyle(t.ink) }
                Button("Sair") { model.locate = nil }.foregroundStyle(t.mute)
            } else {
                Text("Onde fica? Treine tocando no 3D.").font(.system(size: 14)).foregroundStyle(t.mute)
                Spacer()
                if !pool.isEmpty { Button("Começar") { if let n = pool.randomElement() { model.locate = Locate(targetId: n.id); model.selected = nil } }.fontWeight(.semibold).foregroundStyle(t.ink) }
            }
        }.padding(12).background(t.card, in: RoundedRectangle(cornerRadius: 12)).overlay(RoundedRectangle(cornerRadius: 12).stroke(t.line, lineWidth: 1))
            .padding(.horizontal, 14).padding(.bottom, 6)
    }
}
