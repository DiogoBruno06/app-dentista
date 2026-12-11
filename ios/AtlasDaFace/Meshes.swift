import Foundation
import simd

/// Peça do modelo: "chave|lado" (lado 1 = esquerdo do paciente, -1 = direito, 0 = mediano).
final class Mesh {
    let key: String; let side: Int
    var pos: [Float]; var idx: [UInt32]; var nrm: [Float] = []
    init(key: String, side: Int, pos: [Float], idx: [UInt32]) { self.key = key; self.side = side; self.pos = pos; self.idx = idx }
    var center: SIMD3<Float> {
        var lo = SIMD3<Float>(repeating: .greatestFiniteMagnitude), hi = -lo
        for i in stride(from: 0, to: pos.count, by: 3) { let p = SIMD3<Float>(pos[i], pos[i + 1], pos[i + 2]); lo = simd_min(lo, p); hi = simd_max(hi, p) }
        return (lo + hi) / 2
    }
}

/// Porte de meshwork.js + smooth.js: decodifica, suaviza, acerta a ordem dos triângulos e calcula as normais.
enum MeshLoader {
    private static let noFix = try! NSRegularExpression(pattern: "^(cranium|mandible|teeth|cervicais|laringe|tronco|pelve)")
    private static let skip = try! NSRegularExpression(pattern: "^(cranium|mandible|cervicais|laringe$|tronco|pelve|su_|lingua$|submandibular|sublingual|parotida)")
    private static func match(_ r: NSRegularExpression, _ s: String) -> Bool { r.firstMatch(in: s, range: NSRange(s.startIndex..., in: s)) != nil }

    static func load(url: URL, lite: Bool) throws -> [Mesh] {
        let raw = try Data(contentsOf: url, options: .mappedIfSafe)
        guard let meta = try JSONSerialization.jsonObject(with: raw) as? [String: Any], let b64 = meta["bin"] as? String,
              let bin = Data(base64Encoded: b64), let groups = meta["groups"] as? [String: [String: Any]] else { throw CocoaError(.fileReadCorruptFile) }
        let scale = (meta["scale"] as? NSNumber)?.floatValue ?? 1
        var out: [Mesh] = []
        bin.withUnsafeBytes { (b: UnsafeRawBufferPointer) in
            for name in groups.keys.sorted() {
                let g = groups[name]!
                let v = (g["v"] as! NSNumber).intValue, n = (g["i"] as! NSNumber).intValue
                let vOff = (g["vOff"] as! NSNumber).intValue, iOff = (g["iOff"] as! NSNumber).intValue
                let own = g["s"] != nil
                let sc = (g["s"] as? NSNumber)?.floatValue ?? scale
                let o = (g["o"] as? [NSNumber])?.map { $0.floatValue } ?? [0, 0, 0]
                var pos = [Float](repeating: 0, count: v * 3)
                for k in 0..<(v * 3) { pos[k] = Float(b.loadUnaligned(fromByteOffset: vOff + k * 2, as: Int16.self)) * sc + o[k % 3] }
                let big = (g["big"] as? Bool) ?? false
                var idx = [UInt32](repeating: 0, count: n)
                for k in 0..<n { idx[k] = big ? b.loadUnaligned(fromByteOffset: iOff + k * 4, as: UInt32.self) : UInt32(b.loadUnaligned(fromByteOffset: iOff + k * 2, as: UInt16.self)) }
                let key = String(name.split(separator: "|", maxSplits: 1)[0])
                if let plan = plan(key, v, own, lite) {
                    for _ in 0..<plan.div { (pos, idx) = subdivide(pos, idx) }
                    taubin(&pos, idx, plan.iters)
                }
                if !match(noFix, key) { fixWinding(pos, &idx) }
                let side = Int(name.split(separator: "|", maxSplits: 1).last ?? "0") ?? 0
                let m = Mesh(key: key, side: side, pos: pos, idx: idx)
                m.nrm = normals(pos, idx)
                out.append(m)
            }
        }
        return out
    }

    /// Peças desenhadas à mão (músculos do pescoço e dos olhos), geradas por tools/export-extras.mjs.
    static func extras(url: URL) throws -> [Mesh] {
        guard let root = try JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [String: [String: [NSNumber]]] else { throw CocoaError(.fileReadCorruptFile) }
        return root.keys.sorted().map { name in
            let g = root[name]!
            let parts = name.split(separator: "|", maxSplits: 1)
            let pos = g["pos"]!.map { $0.floatValue }, idx = g["idx"]!.map { $0.uint32Value }
            let m = Mesh(key: String(parts[0]), side: Int(parts.last ?? "0") ?? 0, pos: pos, idx: idx)
            m.nrm = normals(pos, idx)
            return m
        }
    }

    /// (subdivisões, passos de Taubin) de cada peça, ou nil se ela fica como veio.
    private static func plan(_ key: String, _ v: Int, _ own: Bool, _ lite: Bool) -> (div: Int, iters: Int)? {
        if own || match(skip, key) { return nil }
        if key.hasPrefix("d_") { return (lite ? 0 : 1, 4) }
        if v < 200 { return (lite ? 1 : 2, 10) }
        if v < 1200 { return (lite ? 0 : 1, 8) }
        if v < 3500 { return (0, 6) }
        return nil
    }

    private static func subdivide(_ p: [Float], _ idx: [UInt32]) -> ([Float], [UInt32]) {
        var mid: [UInt64: UInt32] = [:], out = [UInt32](); out.reserveCapacity(idx.count * 4)
        var n = UInt32(p.count / 3); var grow: [(UInt32, UInt32)] = []
        func m(_ a: UInt32, _ b: UInt32) -> UInt32 {
            let k = a < b ? UInt64(a) << 32 | UInt64(b) : UInt64(b) << 32 | UInt64(a)
            if let v = mid[k] { return v }
            let v = n; n += 1; mid[k] = v; grow.append((a, b)); return v
        }
        for t in stride(from: 0, to: idx.count, by: 3) {
            let a = idx[t], b = idx[t + 1], c = idx[t + 2], ab = m(a, b), bc = m(b, c), ca = m(c, a)
            out += [a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca]
        }
        var q = p + [Float](repeating: 0, count: (Int(n) * 3) - p.count)
        var v = p.count / 3
        for (a, b) in grow {
            for k in 0..<3 { q[v * 3 + k] = (q[Int(a) * 3 + k] + q[Int(b) * 3 + k]) / 2 }
            v += 1
        }
        return (q, out)
    }

    /// Suavização de Taubin: alisa as facetas sem encolher a peça.
    private static func taubin(_ p: inout [Float], _ idx: [UInt32], _ iters: Int, _ lambda: Float = 0.5, _ mu: Float = -0.53) {
        let n = p.count / 3
        var start = [Int](repeating: 0, count: n + 1)
        for v in idx { start[Int(v) + 1] += 2 }
        for i in 0..<n { start[i + 1] += start[i] }
        var fill = Array(start[0..<n]); var adj = [Int](repeating: 0, count: start[n])
        for t in stride(from: 0, to: idx.count, by: 3) {
            for k in 0..<3 {
                let a = Int(idx[t + k]), b = Int(idx[t + (k + 1) % 3])
                adj[fill[a]] = b; fill[a] += 1; adj[fill[b]] = a; fill[b] += 1
            }
        }
        var q = [Float](repeating: 0, count: p.count)
        func step(_ f: Float) {
            for i in 0..<n {
                let s = start[i], e = fill[i], c = e - s
                if c == 0 { q[i * 3] = p[i * 3]; q[i * 3 + 1] = p[i * 3 + 1]; q[i * 3 + 2] = p[i * 3 + 2]; continue }
                var x: Float = 0, y: Float = 0, z: Float = 0
                for k in s..<e { let j = adj[k] * 3; x += p[j]; y += p[j + 1]; z += p[j + 2] }
                q[i * 3] = p[i * 3] + f * (x / Float(c) - p[i * 3])
                q[i * 3 + 1] = p[i * 3 + 1] + f * (y / Float(c) - p[i * 3 + 1])
                q[i * 3 + 2] = p[i * 3 + 2] + f * (z / Float(c) - p[i * 3 + 2])
            }
            p = q
        }
        for _ in 0..<iters { step(lambda); step(mu) }
    }

    /// Peças espelhadas do Z-Anatomy vêm com os triângulos invertidos: se a maioria aponta para o centro, inverte.
    private static func fixWinding(_ p: [Float], _ idx: inout [UInt32]) {
        let n = p.count / 3
        var c = SIMD3<Float>(0, 0, 0)
        for i in stride(from: 0, to: p.count, by: 3) { c += SIMD3(p[i], p[i + 1], p[i + 2]) }
        c /= Float(n)
        func P(_ i: UInt32) -> SIMD3<Float> { SIMD3(p[Int(i) * 3], p[Int(i) * 3 + 1], p[Int(i) * 3 + 2]) }
        var score: Double = 0
        for t in stride(from: 0, to: idx.count, by: 3) {
            let a = P(idx[t]), b = P(idx[t + 1]), d = P(idx[t + 2])
            let nrm = simd_cross(b - a, d - a), m = (a + b + d) / 3 - c
            score += Double(simd_dot(nrm, m))
        }
        if score < 0 { for t in stride(from: 0, to: idx.count, by: 3) { idx.swapAt(t + 1, t + 2) } }
    }

    private static func normals(_ p: [Float], _ idx: [UInt32]) -> [Float] {
        var nm = [Float](repeating: 0, count: p.count)
        func P(_ i: UInt32) -> SIMD3<Float> { SIMD3(p[Int(i) * 3], p[Int(i) * 3 + 1], p[Int(i) * 3 + 2]) }
        for t in stride(from: 0, to: idx.count, by: 3) {
            let a = P(idx[t]), b = P(idx[t + 1]), c = P(idx[t + 2])
            let f = simd_cross(c - b, a - b)
            for v in [idx[t], idx[t + 1], idx[t + 2]] { let o = Int(v) * 3; nm[o] += f.x; nm[o + 1] += f.y; nm[o + 2] += f.z }
        }
        for i in stride(from: 0, to: nm.count, by: 3) {
            var l = (nm[i] * nm[i] + nm[i + 1] * nm[i + 1] + nm[i + 2] * nm[i + 2]).squareRoot(); if l == 0 { l = 1 }
            nm[i] /= l; nm[i + 1] /= l; nm[i + 2] /= l
        }
        return nm
    }
}
