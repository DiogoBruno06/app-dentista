// Suavização das peças de baixa resolução, feita ao carregar (o arquivo do modelo continua do mesmo tamanho):
// subdivide cada triângulo em 4 e aplica a suavização de Taubin, que alisa as facetas sem encolher a peça.
// Ossos grandes, suturas e as peças do tronco ficam como vieram.

const SKIP = /^(cranium|mandible|cervicais|laringe$|tronco|pelve|su_|lingua$|submandibular|sublingual|parotida)/;
// Quantas subdivisões e passos de Taubin cada peça recebe (null = nenhuma mudança).
// lite (celular): uma subdivisão a menos nas peças médias; a suavização continua, só com menos triângulos.
export function smoothPlan(key, vCount, ownScale, lite = false) {
  if (ownScale || SKIP.test(key)) return null;
  if (key.startsWith('d_')) return { div: lite ? 0 : 1, iters: 4 }; // dentes: alisa sem apagar as cúspides
  if (vCount < 200) return { div: lite ? 1 : 2, iters: 10 };
  if (vCount < 1200) return { div: lite ? 0 : 1, iters: 8 };
  if (vCount < 3500) return { div: 0, iters: 6 };
  return null;
}

function subdivide(P, I) {
  const mid = new Map(), out = new Uint32Array(I.length * 4);
  let n = P.length / 3, o = 0;
  const grow = [];
  const m = (a, b) => {
    const k = a < b ? a * 4194304 + b : b * 4194304 + a;
    let v = mid.get(k);
    if (v === undefined) {
      v = n++; mid.set(k, v);
      grow.push(a, b);
    }
    return v;
  };
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2], ab = m(a, b), bc = m(b, c), ca = m(c, a);
    out[o++] = a; out[o++] = ab; out[o++] = ca;
    out[o++] = ab; out[o++] = b; out[o++] = bc;
    out[o++] = ca; out[o++] = bc; out[o++] = c;
    out[o++] = ab; out[o++] = bc; out[o++] = ca;
  }
  const Q = new Float32Array(n * 3);
  Q.set(P);
  for (let i = 0, v = P.length / 3; i < grow.length; i += 2, v++) {
    const a = grow[i] * 3, b = grow[i + 1] * 3;
    Q[v * 3] = (Q[a] + Q[b]) / 2; Q[v * 3 + 1] = (Q[a + 1] + Q[b + 1]) / 2; Q[v * 3 + 2] = (Q[a + 2] + Q[b + 2]) / 2;
  }
  return { P: Q, I: out };
}

// Vizinhos de cada vértice em formato compacto (CSR), sem repetição.
function neighbors(n, I) {
  const deg = new Uint32Array(n + 1);
  for (let t = 0; t < I.length; t++) deg[I[t] + 1] += 2;
  for (let i = 0; i < n; i++) deg[i + 1] += deg[i];
  const fill = deg.slice(0, n), adj = new Uint32Array(deg[n]);
  for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = I[t + k], b = I[t + (k + 1) % 3];
    adj[fill[a]++] = b; adj[fill[b]++] = a;
  }
  return { start: deg, adj, end: fill };
}

function taubin(P, I, iters, lambda = 0.5, mu = -0.53) {
  const n = P.length / 3, { start, adj, end } = neighbors(n, I), Q = new Float32Array(P.length);
  const step = f => {
    for (let i = 0; i < n; i++) {
      const s = start[i], e = end[i], c = e - s;
      if (!c) { Q[i * 3] = P[i * 3]; Q[i * 3 + 1] = P[i * 3 + 1]; Q[i * 3 + 2] = P[i * 3 + 2]; continue; }
      let x = 0, y = 0, z = 0;
      for (let k = s; k < e; k++) { const j = adj[k] * 3; x += P[j]; y += P[j + 1]; z += P[j + 2]; }
      Q[i * 3] = P[i * 3] + f * (x / c - P[i * 3]);
      Q[i * 3 + 1] = P[i * 3 + 1] + f * (y / c - P[i * 3 + 1]);
      Q[i * 3 + 2] = P[i * 3 + 2] + f * (z / c - P[i * 3 + 2]);
    }
    P.set(Q);
  };
  for (let k = 0; k < iters; k++) { step(lambda); step(mu); }
}

// P: Float32Array de posições, I: índices. Devolve { P, I } novos (ou os mesmos, se a peça não muda).
export function smoothMesh(P, I, plan) {
  if (!plan) return { P, I };
  let g = { P: Float32Array.from(P), I: Uint32Array.from(I) };
  for (let k = 0; k < plan.div; k++) g = subdivide(g.P, g.I);
  taubin(g.P, g.I, plan.iters);
  return g;
}
