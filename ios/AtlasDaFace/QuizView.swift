import SwiftUI

struct QuizView: View {
    let model: AppModel; let back: () -> Void
    @Environment(\.tokens) private var t
    @State private var cat = "face"
    @State private var q: Question?
    @State private var picked: Int?
    @State private var recent = Set<String>()

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            TopBar(title: "Questões", back: back)
            if let atlas = model.atlas {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(atlas.cats.filter { $0.id != "all" } + atlas.cats.filter { $0.id == "all" }) { c in
                            let on = c.id == cat
                            Button { cat = c.id; recent.removeAll(); next(atlas) } label: {
                                Text(c.name).font(.system(size: 14)).foregroundStyle(on ? t.bg : t.ink).padding(.horizontal, 14).padding(.vertical, 9)
                                    .background(on ? t.ink : t.card, in: Capsule()).overlay(Capsule().stroke(on ? t.ink : t.line, lineWidth: 1))
                            }
                        }
                    }.padding(.horizontal, 14).padding(.bottom, 8)
                }
                let s = model.store.score[cat]
                HStack {
                    Text(s == nil ? "Sem respostas ainda nesta aba" : "Placar: \(s![1]) de \(s![0])").font(.system(size: 13)).foregroundStyle(t.mute)
                    Spacer()
                    if s != nil { Button("Zerar placar") { model.store.resetScore(cat) }.font(.system(size: 13)).foregroundStyle(t.mute) }
                }.padding(.horizontal, 20).padding(.vertical, 4)
                ScrollView {
                    VStack(alignment: .leading, spacing: 8) {
                        if let q {
                            Text(q.prompt).font(.system(size: 20, weight: .semibold)).foregroundStyle(t.ink)
                            if let quote = q.quote { Text("“\(quote)”").font(.system(size: 15)).lineSpacing(4).foregroundStyle(t.ink) } else { Text(q.label).font(.system(size: 13)).foregroundStyle(t.mute) }
                            ForEach(Array(q.options.enumerated()), id: \.offset) { i, o in
                                let done = picked != nil
                                let color: Color = !done ? t.line : o.ok ? Color(hex: "#2e7d4f") : picked == i ? Color(hex: "#b8282f") : t.line
                                Button { picked = i; model.store.answer(cat, ok: o.ok) } label: {
                                    Text(o.text).font(.system(size: 15)).lineSpacing(3).foregroundStyle(t.ink).multilineTextAlignment(.leading).frame(maxWidth: .infinity, alignment: .leading)
                                        .padding(14).background(t.card, in: RoundedRectangle(cornerRadius: 12))
                                        .overlay(RoundedRectangle(cornerRadius: 12).stroke(color, lineWidth: done && (o.ok || picked == i) ? 2 : 1))
                                }.buttonStyle(.plain).disabled(done)
                            }
                            if let p = picked {
                                Text(q.options[p].ok ? "Certo!" : "Não foi dessa vez.").font(.system(size: 16, weight: .semibold)).foregroundStyle(t.ink).padding(.top, 6)
                                Text(q.explain).font(.system(size: 14)).lineSpacing(3).foregroundStyle(t.mute)
                                Button("Próxima questão ›") { next(atlas) }.font(.system(size: 16, weight: .semibold)).foregroundStyle(t.ink).padding(.top, 10)
                            }
                        } else { Text("Poucas fichas nesta aba para montar questões.").foregroundStyle(t.mute) }
                    }.padding(20)
                }
                .onAppear { if q == nil { next(atlas) } }
            } else { Text("Carregando…").foregroundStyle(t.mute).padding(20) }
            Spacer(minLength: 0)
        }
    }
    private func next(_ atlas: Atlas) { q = QuizGen.make(items: atlas.items, cat: cat, recent: &recent); picked = nil }
}

struct NotesView: View {
    let model: AppModel; let back: () -> Void
    @Environment(\.tokens) private var t
    @State private var query = ""

    private func norm(_ s: String) -> String { s.lowercased().folding(options: .diacriticInsensitive, locale: nil) }

    var body: some View {
        let found = (model.atlas?.items ?? []).filter { model.store.notes[$0.id] != nil }
            .filter { query.isEmpty || norm($0.name + " " + (model.store.notes[$0.id] ?? "")).contains(norm(query)) }
        VStack(alignment: .leading, spacing: 0) {
            TopBar(title: "Minhas anotações", back: back)
            TextField("Buscar estrutura ou palavra", text: $query).textFieldStyle(.roundedBorder).padding(.horizontal, 14)
            if found.isEmpty {
                Text(model.store.notes.isEmpty ? "Nenhuma anotação ainda. Abra uma ficha no atlas e escreva no campo de anotações." : "Nada encontrado.").font(.system(size: 14)).foregroundStyle(t.mute).padding(20)
            }
            ScrollView {
                LazyVStack(spacing: 10) {
                    ForEach(found) { it in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(it.name).font(.system(size: 16, weight: .semibold)).foregroundStyle(t.ink)
                            Text(model.store.notes[it.id] ?? "").font(.system(size: 14)).lineSpacing(3).foregroundStyle(t.mute)
                        }.frame(maxWidth: .infinity, alignment: .leading).padding(14).background(t.card, in: RoundedRectangle(cornerRadius: 12))
                    }
                }.padding(14)
            }
        }
    }
}
