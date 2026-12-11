import SwiftUI

/// Ficha da estrutura: dados, mídia livre, prancha de Gray e anotações salvas no aparelho.
struct SheetView: View {
    let model: AppModel; let atlas: Atlas; let item: Item; let list: [Item]
    @Environment(\.tokens) private var t
    @Environment(\.openURL) private var openURL

    private func image(_ folder: String, _ name: String, _ ext: String) -> UIImage? {
        Bundle.main.url(forResource: name, withExtension: ext, subdirectory: folder).flatMap { UIImage(contentsOfFile: $0.path) }
    }
    @ViewBuilder private func asset(_ folder: String, _ name: String, _ ext: String) -> some View {
        if let img = image(folder, name, ext) { Image(uiImage: img).resizable().scaledToFit().background(t.card, in: RoundedRectangle(cornerRadius: 12)) }
    }
    private func yt(_ q: String) { if let u = URL(string: "https://www.youtube.com/results?search_query=" + (q.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? q)) { openURL(u) } }

    var body: some View {
        let idx = list.firstIndex(of: item) ?? 0
        ScrollView {
            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 10) {
                    Circle().fill(Color(hex: atlas.cat(item.cat).accent)).frame(width: 12, height: 12)
                    VStack(alignment: .leading) {
                        Text(item.name).font(.system(size: 22, weight: .semibold)).foregroundStyle(t.ink)
                        if let alt = item.alt { Text(alt).font(.system(size: 13)).foregroundStyle(t.mute) }
                    }
                }
                ForEach(item.rows, id: \.self) { r in
                    VStack(alignment: .leading, spacing: 2) {
                        Text(r[0].uppercased()).font(.system(size: 11)).tracking(1).foregroundStyle(t.mute)
                        Text(r[1]).font(.system(size: 15)).lineSpacing(4).foregroundStyle(t.ink)
                    }.padding(.vertical, 4)
                }
                if let plate = item.media.plate {
                    asset("gray", plate, "png")
                    if let cap = atlas.plates[plate] { Text(cap).font(.system(size: 12)).foregroundStyle(t.mute) }
                }
                if let arch = item.media.photos?.arch { asset("fotos", arch, "jpg") }
                ForEach(item.media.photos?.singles ?? [], id: \.self) { asset("fotos", $0, "jpg") }
                if !item.media.videos.isEmpty {
                    Text("VÍDEOS REAIS").font(.system(size: 11)).tracking(1).foregroundStyle(t.mute).padding(.top, 8)
                    ForEach(item.media.videos, id: \.clip) { v in
                        Button { if let p = v.page, let u = URL(string: p) { openURL(u) } } label: {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(v.caption ?? "").font(.system(size: 14)).foregroundStyle(t.ink)
                                Text((v.credit ?? "") + " Toque para abrir a página.").font(.system(size: 12)).foregroundStyle(t.mute)
                            }.frame(maxWidth: .infinity, alignment: .leading)
                        }.buttonStyle(.plain)
                    }
                }
                if let q = item.media.yt, q.count >= 2 {
                    Text("Mais vídeos no YouTube (abre fora do atlas; pode ter cenas de cirurgia e dissecação)").font(.system(size: 12)).foregroundStyle(t.mute)
                    HStack(spacing: 18) {
                        Button("Vídeo real") { yt(q[0]) }
                        Button("Raio X e imagem") { yt(q[1]) }
                    }.fontWeight(.semibold).foregroundStyle(t.ink)
                }
                Text("MINHAS ANOTAÇÕES").font(.system(size: 11)).tracking(1).foregroundStyle(t.mute).padding(.top, 10)
                TextField("Observações, dicas para a prova, casos da clínica…", text: Binding(get: { model.store.notes[item.id] ?? "" }, set: { model.store.setNote(item.id, $0) }), axis: .vertical)
                    .lineLimit(3...8).padding(12).background(t.card, in: RoundedRectangle(cornerRadius: 12)).overlay(RoundedRectangle(cornerRadius: 12).stroke(t.line, lineWidth: 1))
                HStack {
                    Button("‹ Anterior") { model.selected = list[idx - 1].id }.disabled(idx == 0)
                    Spacer(); Text("\(idx + 1) de \(list.count)").foregroundStyle(t.mute); Spacer()
                    Button("Próxima ›") { model.selected = list[idx + 1].id }.disabled(idx >= list.count - 1)
                }.foregroundStyle(t.ink).padding(.vertical, 12)
            }.padding(20)
        }.background(t.bg)
    }
}
