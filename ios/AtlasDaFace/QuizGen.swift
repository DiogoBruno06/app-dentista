import Foundation

struct Option { let text: String; let ok: Bool }
struct Question { let id: String; let label: String; let prompt: String; let quote: String?; let options: [Option]; let answer: String; let explain: String }

/// Porte de quizgen.js: "Que estrutura é esta?" (trecho da ficha sem o nome) e "Sobre X, qual está certo?".
enum QuizGen {
    private static let skip: Set<String> = ["O modelo"]
    private static let generic: Set<String> = ["nervo", "nervos", "arteria", "arterias", "musculo", "lobo", "sutura", "superior", "inferior", "maior", "menor", "medial", "lateral", "direito", "esquerdo", "glandula", "glandulas", "ducto", "tronco", "veias", "valva", "osso", "dente", "pre-molar"]
    private static func norm(_ s: String) -> String { s.lowercased().folding(options: .diacriticInsensitive, locale: nil) }
    private static func giveaways(_ it: Item) -> [String] {
        norm(it.name.replacingOccurrences(of: "\\(.*?\\)", with: "", options: .regularExpression))
            .split(whereSeparator: { !($0.isLetter || $0.isNumber || $0 == "-") }).map(String.init).filter { $0.count > 4 && !generic.contains($0) }
    }
    private static func reveals(_ text: String, _ it: Item) -> Bool {
        let t = norm(text)
        return giveaways(it).contains { t.contains($0.prefix(max(5, $0.count - 2))) }
    }
    private static func base(_ id: String) -> String { id.replacingOccurrences(of: "_(sup|inf)$", with: "", options: .regularExpression) }
    private static func twin(_ a: Item, _ b: Item) -> Bool { base(a.id) == base(b.id) && a.id != b.id }

    private struct Cand { let it: Item; let label: String; let text: String; var key: String { it.id + "|" + label } }

    static func make(items: [Item], cat: String, recent: inout Set<String>) -> Question? {
        let pool = items.filter { (cat == "all" || $0.cat == cat) && !$0.rows.isEmpty }
        if pool.count < 2 { return nil }
        let cands = pool.flatMap { it in it.rows.filter { !skip.contains($0[0]) }.map { Cand(it: it, label: $0[0], text: $0[1]) } }
        for pass in 0..<2 {
            var list = cands
            if pass == 0 { list = cands.filter { !recent.contains($0.key) } } else { recent.removeAll() }
            for c in list.shuffled() {
                let q = Bool.random() ? (which(c, pool, items) ?? about(c, pool, items)) : (about(c, pool, items) ?? which(c, pool, items))
                if let q { recent.insert(c.key); return q }
            }
        }
        return nil
    }

    private static func which(_ c: Cand, _ pool: [Item], _ items: [Item]) -> Question? {
        if reveals(c.text, c.it) { return nil }
        func same(_ t: Item) -> Bool { t.rows.contains { $0[0] == c.label && $0[1] == c.text } }
        func shares(_ t: Item) -> Bool { twin(t, c.it) || t.keys.contains { c.it.keys.contains($0) } }
        var others = pool.filter { $0 != c.it && !same($0) && !shares($0) && $0.name != c.it.name }
        if others.count < 3 { others += items.filter { $0.cat != c.it.cat && !same($0) && !shares($0) } }
        if others.count < 3 { return nil }
        var seen = Set<String>()
        let wrong = others.filter { seen.insert($0.id).inserted }.shuffled().prefix(3)
        let opts = ([c.it] + wrong).map { Option(text: $0.name, ok: $0 == c.it) }.shuffled()
        return Question(id: c.it.id, label: c.label, prompt: "Que estrutura é esta?", quote: c.text, options: opts, answer: c.text, explain: "\(c.it.name) · \(c.label): \(c.text)")
    }

    private static func about(_ c: Cand, _ pool: [Item], _ items: [Item]) -> Question? {
        if c.text.count > 240 { return nil }
        func from(_ list: [Item]) -> [String] {
            list.filter { $0 != c.it && !twin($0, c.it) && !$0.keys.contains { c.it.keys.contains($0) } }
                .flatMap { t in t.rows.filter { $0[0] == c.label && $0[1] != c.text && $0[1].count <= 240 && !reveals($0[1], t) }.map { $0[1] } }
        }
        func unique(_ a: [String]) -> [String] { var s = Set<String>(); return a.filter { s.insert($0).inserted } }
        var texts = unique(from(pool))
        if texts.count < 3 { texts = unique(texts + from(items.filter { $0.cat != c.it.cat })) }
        if texts.count < 3 { return nil }
        let opts = ([Option(text: c.text, ok: true)] + texts.shuffled().prefix(3).map { Option(text: $0, ok: false) }).shuffled()
        return Question(id: c.it.id, label: c.label, prompt: c.it.name, quote: nil, options: opts, answer: c.text, explain: "\(c.it.name) · \(c.label): \(c.text)")
    }
}
