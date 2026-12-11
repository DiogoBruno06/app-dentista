import Foundation
import Observation

/// Dados só no aparelho (sem login): anotações por estrutura e placar das questões.
@Observable final class Store {
    var notes: [String: String]
    var score: [String: [Int]] // aba -> [feitas, certas]
    private let d = UserDefaults.standard

    init() {
        notes = (d.dictionary(forKey: "atlas-notes") as? [String: String]) ?? [:]
        score = (d.dictionary(forKey: "atlas-questoes") as? [String: [Int]]) ?? [:]
    }

    func setNote(_ id: String, _ text: String) {
        if text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { notes.removeValue(forKey: id) } else { notes[id] = text }
        d.set(notes, forKey: "atlas-notes")
    }

    func answer(_ cat: String, ok: Bool) {
        let s = score[cat] ?? [0, 0]
        score[cat] = [s[0] + 1, s[1] + (ok ? 1 : 0)]
        d.set(score, forKey: "atlas-questoes")
    }

    func resetScore(_ cat: String) { score.removeValue(forKey: cat); d.set(score, forKey: "atlas-questoes") }
}
