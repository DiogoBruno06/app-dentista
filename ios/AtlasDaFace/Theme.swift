import SwiftUI
import UIKit

/// Visual "peça iluminada": fundo frio, cartões brancos (ou grafite no escuro) e o modelo em foco.
struct Tokens {
    let dark: Bool; let bg, ink, mute, line, card, well, stage: Color
    static let light = Tokens(dark: false, bg: Color(hex: "#eef1f3"), ink: Color(hex: "#142029"), mute: Color(hex: "#586571"), line: Color(hex: "#d5dce2"), card: .white, well: Color(hex: "#e4e9ed"), stage: .white)
    static let night = Tokens(dark: true, bg: Color(hex: "#0d1318"), ink: Color(hex: "#e7edf1"), mute: Color(hex: "#93a1ad"), line: Color(hex: "#26323d"), card: Color(hex: "#151d24"), well: Color(hex: "#1c262f"), stage: Color(hex: "#22303b"))
}

private struct TokensKey: EnvironmentKey { static let defaultValue = Tokens.light }
extension EnvironmentValues { var tokens: Tokens { get { self[TokensKey.self] } set { self[TokensKey.self] = newValue } } }

extension Color {
    init(hex: String) {
        var v: UInt64 = 0; Scanner(string: hex.replacingOccurrences(of: "#", with: "")).scanHexInt64(&v)
        self.init(red: Double((v >> 16) & 255) / 255, green: Double((v >> 8) & 255) / 255, blue: Double(v & 255) / 255)
    }
}
extension UIColor {
    convenience init(hex: String) {
        var v: UInt64 = 0; Scanner(string: hex.replacingOccurrences(of: "#", with: "")).scanHexInt64(&v)
        self.init(red: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1)
    }
}

/// Aplica os tokens do tema do sistema a toda a árvore.
struct Themed<Content: View>: View {
    @Environment(\.colorScheme) private var scheme
    @ViewBuilder let content: () -> Content
    var body: some View { content().environment(\.tokens, scheme == .dark ? .night : .light) }
}
