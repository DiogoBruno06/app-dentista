// Gera as peças desenhadas à mão (músculos do pescoço e dos olhos) em JSON, para os apps nativos.
// Espelha o bloco "Pescoço e olhos" de anatomy.js (mesmas coordenadas); sem Three.js.
// Uso: node tools/export-extras.mjs <pasta-de-saída>
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
const V = (x, y, z) => [x, y, z];
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a);
const norm = a => { const l = len(a) || 1; return mul(a, 1 / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
// Curva Catmull-Rom centripetal, reamostrada por comprimento de arco.
function curve(pts) {
  const P = [add(pts[0], sub(pts[0], pts[1])), ...pts, add(pts[pts.length - 1], sub(pts[pts.length - 1], pts[pts.length - 2]))], dense = [];
  for (let s = 0; s < P.length - 3; s++) {
    const [p0, p1, p2, p3] = P.slice(s, s + 4), d = (a, b) => Math.max(len(sub(a, b)) ** 0.5, 1e-4);
    const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = 0; k < 40; k++) {
      const t = t1 + (t2 - t1) * k / 40, f = (a, b, ta, tb) => add(mul(a, (tb - t) / (tb - ta)), mul(b, (t - ta) / (tb - ta)));
      const A1 = f(p0, p1, t0, t1), A2 = f(p1, p2, t1, t2), A3 = f(p2, p3, t2, t3);
      dense.push(f(f(A1, A2, t0, t2), f(A2, A3, t1, t3), t1, t2));
    }
  }
  dense.push(pts[pts.length - 1]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + len(sub(dense[i], dense[i - 1])));
  const at = u => { const d = u * cum[cum.length - 1]; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; return lerp(dense[i - 1], dense[i], (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1)); };
  return at;
}
function band(pts, w, th) {
  const at = curve(pts), n = 40, radial = 10, pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = at(t), T = norm(sub(at(Math.min(1, t + 0.01)), at(Math.max(0, t - 0.01)))), k = 0.45 + 0.55 * Math.sin(Math.PI * t) ** 0.6;
    const U = norm(cross(T, [0, 1, 0])), S = norm(cross(U, T));
    for (let j = 0; j < radial; j++) { const a = j / radial * Math.PI * 2; pos.push(...add(p, add(mul(S, Math.cos(a) * w * k), mul(U, Math.sin(a) * th * k)))); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) { const j2 = (j + 1) % radial, A = i * radial + j, B = (i + 1) * radial + j, C = (i + 1) * radial + j2, D = i * radial + j2; idx.push(A, D, B, B, D, C); }
  return { pos, idx };
}
function sph(c, r, sz = 1) {
  const W = 28, H = 20, pos = [], idx = [];
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
    const u = x / W, v = y / H;
    pos.push(c[0] - r * Math.cos(u * Math.PI * 2) * Math.sin(v * Math.PI), c[1] + r * Math.cos(v * Math.PI), (-r * Math.sin(u * Math.PI * 2) * Math.sin(v * Math.PI)) * sz + c[2]);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = y * (W + 1) + x + 1, b = y * (W + 1) + x, c2 = (y + 1) * (W + 1) + x, d = (y + 1) * (W + 1) + x + 1; if (y !== 0) idx.push(a, b, d); if (y !== H - 1) idx.push(b, c2, d); }
  return { pos, idx };
}
const merge = list => { const pos = [], idx = []; for (const g of list) { const b = pos.length / 3; pos.push(...g.pos); idx.push(...g.idx.map(i => i + b)); } return { pos: pos.map(v => +v.toFixed(4)), idx }; };
const out = {}, add2 = (key, s, geo) => { out[`${key}|${s}`] = merge(geo); };
const range = n => [...Array(n).keys()];
for (const s of [1, -1]) {
  add2('esternocleido', s, [band([V(s * 0.4, -0.34, -0.17), V(s * 0.37, -0.75, 0), V(s * 0.22, -1.3, 0.2), V(s * 0.07, -1.74, 0.25)], 0.032, 0.014), band([V(s * 0.41, -0.36, -0.15), V(s * 0.4, -0.8, 0.04), V(s * 0.34, -1.35, 0.2), V(s * 0.26, -1.68, 0.2)], 0.026, 0.01)]);
  add2('trapezio', s, [[V(s * 0.03, -0.14, -0.98), V(s * 0.3, -0.5, -0.9), V(s * 0.52, -1.1, -0.62), V(s * 0.8, -1.6, -0.3)], [V(s * 0.01, -0.7, -0.76), V(s * 0.35, -1.1, -0.74), V(s * 0.62, -1.5, -0.5), V(s * 0.88, -1.62, -0.36)], [V(s * 0.01, -1.3, -0.98), V(s * 0.3, -1.5, -0.86), V(s * 0.62, -1.62, -0.6), V(s * 0.9, -1.64, -0.4)]].map(l => band(l, 0.07, 0.014)));
  add2('escalenos', s, [band([V(s * 0.27, -0.86, -0.1), V(s * 0.25, -1.3, 0.04), V(s * 0.2, -1.64, 0.12)], 0.024, 0.014), band([V(s * 0.32, -0.88, -0.22), V(s * 0.32, -1.3, -0.08), V(s * 0.3, -1.66, 0.02)], 0.03, 0.016), band([V(s * 0.34, -0.92, -0.32), V(s * 0.37, -1.3, -0.24), V(s * 0.42, -1.62, -0.14)], 0.02, 0.012)]);
  add2('platisma', s, range(6).map(i => { const x = s * (0.1 + i * 0.07); return band([V(x * 1.1, -0.74 - 0.02 * i, 0.5 - 0.06 * i), V(x * 1.12, -1.15, 0.3 - 0.02 * i), V(x * 1.4, -1.66, 0.12 - 0.06 * i)], 0.026, 0.004); }));
  add2('esterno_hioideo', s, [band([V(s * 0.05, -0.85, 0.2), V(s * 0.06, -1.3, 0.2), V(s * 0.06, -1.74, 0.25)], 0.014, 0.006)]);
  add2('esternotireoideo', s, [band([V(s * 0.075, -1.0, 0.16), V(s * 0.08, -1.4, 0.19), V(s * 0.08, -1.74, 0.23)], 0.016, 0.006)]);
  add2('tireo_hioideo', s, [band([V(s * 0.11, -0.86, 0.14), V(s * 0.1, -0.93, 0.15), V(s * 0.09, -1.02, 0.15)], 0.014, 0.006)]);
  add2('omo_hioideo', s, [band([V(s * 0.15, -0.86, 0.14), V(s * 0.27, -1.1, 0.17), V(s * 0.38, -1.36, 0.12)], 0.008, 0.005), band([V(s * 0.38, -1.36, 0.12), V(s * 0.55, -1.52, -0.08), V(s * 0.76, -1.62, -0.4)], 0.01, 0.005)]);
  const G = V(s * 0.31, 0.11, 0.52), R = 0.095, A = V(s * 0.2, 0.12, 0.2);
  const on = (ax, ay, deg) => { const t = deg * Math.PI / 180; return V(G[0] + s * ax * R * 1.04 * Math.sin(t), G[1] + ay * R * 1.04 * Math.sin(t), G[2] + R * 1.04 * Math.cos(t)); };
  const side = (ox, oy) => add(lerp(A, G, 0.55), V(s * ox, oy, 0));
  add2('globo', s, [sph(G, R)]);
  add2('iris', s, [sph(V(G[0], G[1], G[2] + R * 0.93), R * 0.43, 0.28)]);
  add2('pupila', s, [sph(V(G[0], G[1], G[2] + R * 0.99), R * 0.17, 0.4)]);
  add2('reto_superior', s, [band([add(A, V(0, 0.015, 0)), side(0, 0.1), on(0, 1, 52)], 0.006, 0.017)]);
  add2('reto_inferior', s, [band([add(A, V(0, -0.015, 0)), side(0, -0.1), on(0, -1, 52)], 0.006, 0.017)]);
  add2('reto_medial', s, [band([add(A, V(-s * 0.012, 0, 0)), side(-0.1, 0), on(-1, 0, 52)], 0.017, 0.006)]);
  add2('reto_lateral', s, [band([add(A, V(s * 0.012, 0, 0)), side(0.1, 0), on(1, 0, 52)], 0.017, 0.006)]);
  add2('obliquo_superior', s, [band([add(A, V(-s * 0.012, 0.022, 0)), V(s * 0.17, 0.19, 0.4), V(s * 0.2, 0.2, 0.58), V(G[0] - s * 0.02, G[1] + 0.11, G[2] + 0.05), V(G[0] + s * 0.045, G[1] + 0.075, G[2] - 0.045)], 0.008, 0.008)]);
  add2('obliquo_inferior', s, [band([V(s * 0.2, G[1] - 0.09, 0.6), V(G[0] - s * 0.03, G[1] - 0.12, G[2] + 0.04), V(G[0] + s * 0.03, G[1] - 0.12, G[2] - 0.03), V(G[0] + s * 0.08, G[1] - 0.07, G[2] - 0.062)], 0.012, 0.007)]);
  add2('levantador_palpebra', s, [band([add(A, V(0, 0.035, 0)), V(G[0], G[1] + 0.13, G[2] - 0.12), V(G[0], G[1] + 0.145, G[2] + 0.04), V(G[0], G[1] + 0.12, G[2] + 0.145)], 0.005, 0.026)]);
}
const dir = resolve(process.argv[2] || '.'); mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'extras.json'), JSON.stringify(out));
console.log('ok', Object.keys(out).length, 'peças');
