import Foundation

/// Vista de câmera de uma aba ou ficha (mesmas unidades do modelo 3D). Sem alvo: mira o centro das peças.
struct CamView: Codable { let dir: [Float]; let dist: Float; let target: [Float]? }
struct Cat: Codable, Identifiable { let id: String; let name: String; let accent: String; let note: String; let bone: Float; let view: CamView }
struct Video: Codable { let clip: String; let caption: String?; let credit: String?; let page: String? }
struct Photos: Codable { let arch: String?; let singles: [String]? }
struct Media: Codable { let videos: [Video]; let photos: Photos?; let plate: String?; let yt: [String]? }

struct Item: Codable, Identifiable, Hashable {
    let id: String; let cat: String; let name: String; let alt: String?
    let keys: [String]; let rows: [[String]]; let view: CamView?; let media: Media
    static func == (a: Item, b: Item) -> Bool { a.id == b.id }
    func hash(into h: inout Hasher) { h.combine(id) }
}

struct Atlas: Codable {
    let colors: [String: String]; let cats: [Cat]; let items: [Item]
    let photoCaptions: [String: String]; let plates: [String: String]
    func item(_ id: String) -> Item? { items.first { $0.id == id } }
    func cat(_ id: String) -> Cat { cats.first { $0.id == id } ?? cats[cats.count - 1] }

    /// Lê atlas-data.json (gerado por tools/export-data.mjs a partir de data.js e media.js).
    static func load() throws -> Atlas {
        guard let url = Bundle.main.url(forResource: "atlas-data", withExtension: "json") else { throw CocoaError(.fileNoSuchFile) }
        return try JSONDecoder().decode(Atlas.self, from: Data(contentsOf: url))
    }
}
