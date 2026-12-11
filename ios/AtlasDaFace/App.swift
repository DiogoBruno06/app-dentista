import SwiftUI
import SceneKit
import Observation

/// Treino "Onde fica?": a aluna toca no 3D; `result` guarda a resposta depois do toque.
struct Locate { let targetId: String; var result: String? = nil; var ok: Bool? = nil }

@Observable final class AppModel {
    let store = Store()
    var atlas: Atlas?
    var scene: AtlasScene?
    var error: String?
    var cat = "face"
    var selected: String?
    var locate: Locate?

    init() {
        Task.detached(priority: .userInitiated) { [self] in
            do {
                let atlas = try Atlas.load()
                guard let url = Bundle.main.url(forResource: "head", withExtension: "json") else { throw CocoaError(.fileNoSuchFile) }
                var meshes = try MeshLoader.load(url: url, lite: true)
                if let ex = Bundle.main.url(forResource: "extras", withExtension: "json") { meshes += try MeshLoader.extras(url: ex) } // celular: uma subdivisão a menos
                await MainActor.run { self.atlas = atlas; self.scene = AtlasScene(meshes: meshes) }
            } catch { await MainActor.run { self.error = error.localizedDescription } }
        }
    }
}

enum Screen { case home, atlas, quiz, notes }

@main
struct AtlasDaFaceApp: App {
    @State private var model = AppModel()
    var body: some Scene { WindowGroup { Themed { Root(model: model) } } }
}

struct Root: View {
    let model: AppModel
    @Environment(\.tokens) private var t
    @State private var screen = Screen.home
    var body: some View {
        ZStack {
            t.bg.ignoresSafeArea()
            switch screen {
            case .home: HomeView(model: model, go: { screen = $0 })
            case .atlas: AtlasView(model: model, back: { screen = .home })
            case .quiz: QuizView(model: model, back: { screen = .home })
            case .notes: NotesView(model: model, back: { screen = .home })
            }
        }
    }
}

struct TopBar: View {
    let title: String; var sub: String? = nil; let back: () -> Void
    @Environment(\.tokens) private var t
    var body: some View {
        HStack(spacing: 4) {
            Button(action: back) { Image(systemName: "chevron.left").font(.system(size: 20, weight: .semibold)).frame(width: 44, height: 44) }.foregroundStyle(t.ink)
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(.system(size: 20, weight: .semibold)).foregroundStyle(t.ink)
                if let sub { Text(sub).font(.system(size: 12)).foregroundStyle(t.mute).lineLimit(1) }
            }
            Spacer()
        }.padding(.horizontal, 6)
    }
}

struct HomeView: View {
    let model: AppModel; let go: (Screen) -> Void
    @Environment(\.tokens) private var t
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 10) {
                Text("Atlas da face").font(.system(size: 34, weight: .semibold)).foregroundStyle(t.ink)
                Text("Músculos da face, da mastigação e supra-hióideos, ATM, nervo trigêmeo, artérias da cabeça, suturas, língua, glândulas salivares e dentes em 3D, além dos sistemas respiratório, cardiovascular, nervoso e reprodutor.")
                    .font(.system(size: 15)).lineSpacing(4).foregroundStyle(t.mute).padding(.bottom, 12)
                card("Abrir o atlas", model.error != nil ? "Erro ao montar o modelo" : model.scene == nil ? "Preparando o modelo 3D…" : "Crânio em 3D, fichas, cortes e movimentos", main: true) { go(.atlas) }
                let n = model.store.notes.count
                card("Minhas anotações", n == 0 ? "Nenhuma anotação ainda" : "\(n) \(n == 1 ? "estrutura anotada" : "estruturas anotadas")", main: false) { go(.notes) }
                card("Questões", "Treino e simulados por tema", main: false) { go(.quiz) }
                Text("Modelo 3D: Z-Anatomy (CC BY-SA 4.0). Referência dos textos: Rossi, Anatomia craniofacial aplicada à odontologia, 2ª ed., 2017.")
                    .font(.system(size: 12)).foregroundStyle(t.mute).padding(.top, 14)
            }.padding(20)
        }
    }
    private func card(_ title: String, _ sub: String, main: Bool, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(.system(size: 18, weight: .semibold)).foregroundStyle(main ? t.bg : t.ink)
                    Text(sub).font(.system(size: 13)).foregroundStyle(main ? t.bg.opacity(0.75) : t.mute)
                }
                Spacer(); Image(systemName: "chevron.right").foregroundStyle(main ? t.bg : t.mute)
            }.padding(18).background(main ? t.ink : t.card, in: RoundedRectangle(cornerRadius: 20))
                .overlay(RoundedRectangle(cornerRadius: 20).stroke(main ? t.ink : t.line, lineWidth: 1))
        }.buttonStyle(.plain)
    }
}
