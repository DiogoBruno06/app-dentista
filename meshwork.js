// Preparo das malhas do modelo, sem three.js: decodifica cada peça, suaviza as de baixa resolução, acerta a ordem
// dos triângulos e calcula as normais. Roda num Web Worker (headworker.js), fora da linha principal, para a tela
// não travar enquanto o modelo monta; se o navegador não tiver worker de módulo, roda aqui mesmo (anatomy.js).
import { smoothMesh, smoothPlan } from './smooth.js';

// Peças que já são desenhadas dos dois lados (ossos): não precisam de correção da ordem dos triângulos.
const NO_FIX = /^(cranium|mandible|teeth|cervicais|laringe|tronco|pelve)/;

// As peças espelhadas do Z-Anatomy vêm com a ordem dos triângulos invertida (normais para dentro).
// Se a maioria das faces aponta para o centro da peça, inverte a ordem.
function fixWinding(P, I) {
  const n = P.length / 3;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < P.length; i += 3) { cx += P[i]; cy += P[i + 1]; cz += P[i + 2]; }
  cx /= n; cy /= n; cz /= n;
  let score = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
    const vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const mx = (P[a] + P[b] + P[d]) / 3 - cx, my = (P[a + 1] + P[b + 1] + P[d + 1]) / 3 - cy, mz = (P[a + 2] + P[b + 2] + P[d + 2]) / 3 - cz;
    score += nx * mx + ny * my + nz * mz;
  }
  if (score < 0) for (let t = 0; t < I.length; t += 3) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; }
}

// Normais suaves por vértice (a mesma conta do computeVertexNormals do three.js).
function normals(P, I) {
  const N = new Float32Array(P.length);
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const cbx = P[c] - P[b], cby = P[c + 1] - P[b + 1], cbz = P[c + 2] - P[b + 2];
    const abx = P[a] - P[b], aby = P[a + 1] - P[b + 1], abz = P[a + 2] - P[b + 2];
    const nx = cby * abz - cbz * aby, ny = cbz * abx - cbx * abz, nz = cbx * aby - cby * abx;
    N[a] += nx; N[a + 1] += ny; N[a + 2] += nz;
    N[b] += nx; N[b + 1] += ny; N[b + 2] += nz;
    N[c] += nx; N[c + 1] += ny; N[c + 2] += nz;
  }
  for (let i = 0; i < N.length; i += 3) {
    const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
    N[i] /= l; N[i + 1] /= l; N[i + 2] /= l;
  }
  return N;
}

// meta: o JSON do modelo. lite: aparelho fraco (menos subdivisão). Devolve { nome: { P, I, N } }.
export function buildMeshes(meta, lite = false) {
  const raw = atob(meta.bin), bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const buf = bytes.buffer, out = {};
  for (const [name, g] of Object.entries(meta.groups)) {
    const q = new Int16Array(buf, g.vOff, g.v * 3), pos = new Float32Array(g.v * 3);
    // Peças do tronco têm escala e deslocamento próprios (s, o); as da cabeça usam a escala geral.
    const sc = g.s ?? meta.scale, o = g.o || [0, 0, 0];
    for (let i = 0; i < pos.length; i++) pos[i] = q[i] * sc + o[i % 3];
    const idx = g.big ? new Uint32Array(buf.slice(g.iOff, g.iOff + g.i * 4)) : new Uint16Array(buf.slice(g.iOff, g.iOff + g.i * 2));
    // Peças pequenas (músculos finos, nervos, dentes, disco) ficam lisas em vez de facetadas.
    const sm = smoothMesh(pos, idx, smoothPlan(name.split('|')[0], g.v, !!g.s, lite));
    // Índices em 16 bits quando cabem: metade da memória de vídeo.
    const I = sm.P.length / 3 <= 65535 && !(sm.I instanceof Uint16Array) ? Uint16Array.from(sm.I) : sm.I;
    if (!NO_FIX.test(name)) fixWinding(sm.P, I);
    out[name] = { P: sm.P, I, N: normals(sm.P, I) };
  }
  return out;
}
