// Modelo anatômico real da cabeça: Z-Anatomy (baseado no BodyParts3D), CC BY-SA 4.0.
// assets/head.json traz cada estrutura já simplificada, como "chave|lado" (lado 1 = esquerdo do paciente, -1 = direito, 0 = mediano).
// Unidades: 1 = 10 cm. x = lado esquerdo do paciente, y = cima, z = frente.
import * as THREE from 'three';
import { smoothMesh, smoothPlan } from './smooth';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const range = n => [...Array(n).keys()];

// UTF-8 sem depender de TextDecoder (nem todo motor JS do celular tem).
function utf8(b) {
  let s = '';
  for (let i = 0; i < b.length;) {
    const c = b[i++];
    if (c < 0x80) s += String.fromCharCode(c);
    else if (c < 0xe0) s += String.fromCharCode(((c & 31) << 6) | (b[i++] & 63));
    else if (c < 0xf0) s += String.fromCharCode(((c & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63));
    else { const cp = ((c & 7) << 18) | ((b[i++] & 63) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63); s += String.fromCodePoint(cp); }
  }
  return s;
}
// Arquivo .atlas: [u32 tamanho do JSON][JSON com escala e grupos][preenchimento até múltiplo de 4][binário]
// lite: aparelho fraco (celular), com uma subdivisão a menos nas peças médias.
export function parseHead(ab, lite = false) {
  const n = new DataView(ab).getUint32(0, true);
  const meta = JSON.parse(utf8(new Uint8Array(ab, 4, n)));
  const start = 4 + n + ((4 - ((4 + n) % 4)) % 4);
  const buf = ab.slice(start), geos = {};
  for (const [name, g] of Object.entries(meta.groups)) {
    const q = new Int16Array(buf, g.vOff, g.v * 3), pos = new Float32Array(g.v * 3);
    // Peças do tronco têm escala e deslocamento próprios (s, o); as da cabeça usam a escala geral.
    const sc = g.s ?? meta.scale, o = g.o || [0, 0, 0];
    for (let i = 0; i < pos.length; i++) pos[i] = q[i] * sc + o[i % 3];
    const idx = g.big ? new Uint32Array(buf.slice(g.iOff, g.iOff + g.i * 4)) : new Uint16Array(buf.slice(g.iOff, g.iOff + g.i * 2));
    // Peças pequenas (músculos finos, nervos, dentes, disco) ficam lisas em vez de facetadas.
    const sm = smoothMesh(pos, idx, smoothPlan(name.split('|')[0], g.v, !!g.s, lite));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(sm.P, 3));
    geo.setIndex(new THREE.BufferAttribute(sm.I, 1));
    if (!/^(cranium|mandible|teeth|cervicais|laringe|tronco|pelve)/.test(name)) fixWinding(geo); // ossos já são desenhados dos dois lados
    geo.computeVertexNormals();
    geos[name] = geo;
  }
  return geos;
}

// As peças espelhadas do Z-Anatomy vêm com a ordem dos triângulos invertida (normais para dentro).
// Se a maioria das faces aponta para o centro da peça, inverte a ordem.
function fixWinding(geo) {
  const pos = geo.attributes.position, idx = geo.index.array, c = v3(), a = v3(), b = v3(), d = v3(), n = v3(), m = v3();
  for (let i = 0; i < pos.count; i++) c.add(a.fromBufferAttribute(pos, i));
  c.divideScalar(pos.count);
  let score = 0;
  for (let t = 0; t < idx.length; t += 3) {
    a.fromBufferAttribute(pos, idx[t]); b.fromBufferAttribute(pos, idx[t + 1]); d.fromBufferAttribute(pos, idx[t + 2]);
    n.crossVectors(b.clone().sub(a), d.clone().sub(a));
    m.copy(a).add(b).add(d).divideScalar(3).sub(c);
    score += n.dot(m);
  }
  if (score < 0) for (let t = 0; t < idx.length; t += 3) { const k = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = k; }
  return score < 0;
}

// Triângulos de uma malha dentro de um elipsoide, como peça separada (para destacar parte de um osso).
function region(geo, center, radii, test = () => true) {
  const pos = geo.attributes.position, idx = geo.index.array, out = [];
  const a = v3(), b = v3(), c = v3(), m = v3(), n = v3(), e1 = v3(), e2 = v3();
  for (let t = 0; t < idx.length; t += 3) {
    a.fromBufferAttribute(pos, idx[t]); b.fromBufferAttribute(pos, idx[t + 1]); c.fromBufferAttribute(pos, idx[t + 2]);
    m.copy(a).add(b).add(c).divideScalar(3);
    const q = ((m.x - center.x) / radii[0]) ** 2 + ((m.y - center.y) / radii[1]) ** 2 + ((m.z - center.z) / radii[2]) ** 2;
    if (q > 1) continue;
    n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
    if (!test(n, m)) continue;
    out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}

// Feixe muscular achatado ao longo de uma curva (usado só no bucinador, que o Z-Anatomy não tem).
function band(pts, w, th) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const n = 40, radial = 10, pos = [], idx = [], T = v3(), S = v3(), U = v3();
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPointAt(t), k = 0.45 + 0.55 * Math.sin(Math.PI * t) ** 0.6;
    curve.getTangentAt(t, T);
    S.set(0, 1, 0); U.crossVectors(T, S).normalize(); S.crossVectors(U, T).normalize();
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      pos.push(...p.clone().addScaledVector(S, Math.cos(a) * w * k).addScaledVector(U, Math.sin(a) * th * k).toArray());
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) {
    const j2 = (j + 1) % radial, A = i * radial + j, B = (i + 1) * radial + j, C = (i + 1) * radial + j2, D = i * radial + j2;
    idx.push(A, D, B, B, D, C);
  }
  return { pos, idx };
}
function mergeList(list) {
  const pos = [], idx = [];
  for (const g of list) { const base = pos.length / 3; pos.push(...g.pos); idx.push(...g.idx.map(i => i + base)); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Língua com forma anatômica, montada pelo perfil sagital: dorso convexo (com sulco mediano e papilas valadas em V),
// raiz arredondada voltada para a orofaringe, base larga presa ao soalho da boca e ápice livre e afilado.
// Comprimento, largura, altura do dorso e fundo vêm da malha original do Z-Anatomy, que tem poucos triângulos.
function tongueShape(src) {
  const sp = src.attributes.position, P = range(sp.count).map(i => v3(sp.getX(i), sp.getY(i), sp.getZ(i)));
  const box = new THREE.Box3().setFromPoints(P);
  const z0 = box.min.z, z1 = box.max.z, L = z1 - z0, W = Math.max(Math.abs(box.min.x), box.max.x), yMin = box.min.y;
  const topO = z => { const l = P.filter(p => Math.abs(p.z - z) < 0.035 && Math.abs(p.x) < 0.05); return l.length ? Math.max(...l.map(p => p.y)) : box.max.y; };
  const ease = t => t * t * (3 - 2 * t);
  const tab = (rows, s) => {
    if (s <= rows[0][0]) return rows[0][1];
    for (let i = 0; i < rows.length - 1; i++) { const [a, va] = rows[i], [b, vb] = rows[i + 1]; if (s <= b) return va + (vb - va) * ease((s - a) / (b - a)); }
    return rows[rows.length - 1][1];
  };
  // Dorso: medido na malha original (média de 3 amostras) e arredondado atrás, onde a raiz desce para a epiglote.
  const dorsum = s => { const z = z0 + s * L; return (topO(z - 0.02) + topO(z) + topO(z + 0.02)) / 3; };
  const sR = 0.2, yR = dorsum(sR);
  const top = s => s < sR ? yMin + 0.11 + (yR - yMin - 0.11) * Math.sin((s / sR) * Math.PI / 2) : dorsum(s) - (s > 0.88 ? 0.015 * ((s - 0.88) / 0.12) ** 2 : 0);
  // Espessura até a base (soalho da boca / genioglosso); na frente a língua fica livre e fina.
  const bottom = s => s < 0.62 ? tab([[0, yMin + 0.05], [0.25, yMin + 0.03], [0.62, yMin + 0.17]], s) : top(s) - tab([[0.62, top(0.62) - yMin - 0.17], [0.82, 0.085], [0.95, 0.055], [1, 0.04]], s);
  const width = s => W * tab([[0, 0.5], [0.15, 0.86], [0.4, 0.98], [0.58, 1], [0.78, 0.84], [0.92, 0.55], [1, 0.08]], s);
  const NU = 150, NV = 72, pos = [], idx = [];
  const papillae = [];
  for (let k = -4; k <= 4; k++) papillae.push([0.27 + Math.abs(k) * 0.025, k * 0.19]); // fileira em V, com o vértice para trás
  for (let i = 0; i <= NU; i++) {
    const s = (1 - Math.cos((Math.PI * i) / NU)) / 2, z = z0 + s * L;
    // Fecha as duas pontas em cúpula (raiz atrás, ápice na frente).
    const close = Math.min(1, Math.sqrt(s / 0.035), Math.sqrt((1 - s) / 0.07));
    const t = top(s), b = bottom(s), cy = (t + b) / 2, hh = ((t - b) / 2) * Math.max(close, 0.02), w = width(s) * Math.max(close, 0.02);
    for (let j = 0; j < NV; j++) {
      const a = (j / NV) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const ex = sa > 0 ? 3.2 : 2.4; // dorso largo e pouco curvo; embaixo mais arredondado
      const narrow = 0.78 + 0.22 * (sa + 1) / 2; // mais estreita junto à base
      let x = w * narrow * Math.sign(ca) * Math.abs(ca) ** (2 / ex), y = cy + hh * Math.sign(sa) * Math.abs(sa) ** (2 / ex);
      if (sa > 0) {
        const xv = x / Math.max(w, 1e-4);
        y -= 0.008 * Math.exp(-((xv / 0.12) ** 2)) * Math.min(1, s * 5) * Math.min(1, (1 - s) * 8); // sulco mediano
        for (const [pu, pv] of papillae) y += 0.005 * Math.exp(-(((s - pu) / 0.016) ** 2 + ((xv - pv) / 0.06) ** 2)); // papilas valadas
      }
      pos.push(x, y, z);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const j2 = (j + 1) % NV, a = i * NV + j, b = (i + 1) * NV + j, c = (i + 1) * NV + j2, d = i * NV + j2;
    idx.push(a, b, d, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  fixWinding(g);
  g.computeVertexNormals();
  return g;
}

// Língua e soalho da boca acompanham a mandíbula quando a boca abre.
const JAW_KEYS = new Set(['alveolar_inferior', 'mentual_n', 'a_alveolar_inf', 'lingua', 'genioglosso', 'submandibular', 'ducto_submandibular', 'sublingual']);
// Dentes separados um a um ("d_<dente>_sup|lado" e "d_<dente>_inf|lado"); os inferiores acompanham a mandíbula.
const isLowerTooth = k => k.startsWith('d_') && k.endsWith('_inf');

export function buildAnatomy(geos) {
  const parts = [], SIDES = [1, -1];
  const add = (key, side, geo, where) => parts.push({ key, side, geo, where: where || (JAW_KEYS.has(key) || isLowerTooth(key) ? 'jaw' : key === 'disco' ? 'disc' : 'skull') });
  const bones = { cranium: [], jaw: [], teethU: [], teethL: [], neck: [], larynx: [], trunk: [] };
  for (const [name, geo] of Object.entries(geos)) {
    const [key, s] = name.split('|');
    if (key === 'cranium') bones.cranium.push(geo);
    else if (key === 'mandible') bones.jaw.push(geo);
    else if (key === 'teethU') bones.teethU.push(geo);
    else if (key === 'teethL') bones.teethL.push(geo);
    // Pescoço (vértebras cervicais e laringe): só ilustração, desenhado junto com o esqueleto.
    else if (key === 'cervicais') bones.neck.push(geo);
    else if (key === 'tronco') bones.trunk.push(geo); // costelas, esterno e coluna torácica e lombar: só contexto, nas abas dos sistemas
    else if (key === 'laringe') bones.larynx.push(geo);
    else add(key, +s, geo);
  }

  // Côndilos: a região mais alta de cada lado da mandíbula.
  const mp = geos['mandible|0'].attributes.position, C = {};
  const mbox = new THREE.Box3().setFromBufferAttribute(mp);
  const back = mbox.min.z + (mbox.max.z - mbox.min.z) * 0.3; // côndilo fica no terço posterior; o coronoide, à frente
  const ok = (i, s) => mp.getX(i) * s > 0.2 && mp.getZ(i) < back;
  for (const s of SIDES) {
    let top = -1e9;
    for (let i = 0; i < mp.count; i++) if (ok(i, s)) top = Math.max(top, mp.getY(i));
    const sum = v3(); let n = 0;
    for (let i = 0; i < mp.count; i++) if (ok(i, s) && mp.getY(i) > top - 0.05) { sum.add(v3(mp.getX(i), mp.getY(i), mp.getZ(i))); n++; }
    C[s] = sum.divideScalar(n).add(v3(0, -0.035, 0));
  }
  const pivot = v3(0, (C[1].y + C[-1].y) / 2, (C[1].z + C[-1].z) / 2);

  // ATM: côndilo, fossa e eminência recortados do osso real.
  for (const s of SIDES) {
    const c = C[s], temporal = geos['cranium|' + s];
    add('condilo', s, region(geos['mandible|0'], c, [0.09, 0.06, 0.07], (nn, m) => m.x * s > 0 && m.y > c.y - 0.05), 'jaw');
    add('fossa', s, region(temporal, c.clone().add(v3(0, 0.035, -0.005)), [0.085, 0.06, 0.07], nn => Math.abs(nn.y) > 0.25));
    add('eminencia', s, region(temporal, c.clone().add(v3(0, 0.01, 0.11)), [0.08, 0.05, 0.055], nn => Math.abs(nn.y) > 0.2));
  }

  // Bucinador: dos processos alveolares dos molares até o ângulo da boca.
  for (const s of SIDES) {
    // Arcada de cada lado: malha inteira (teethU/teethL) ou a soma dos dentes separados.
    const arch = (whole, jaw) => {
      if (geos[whole + '|' + s]) return new THREE.Box3().setFromBufferAttribute(geos[whole + '|' + s].attributes.position);
      const b = new THREE.Box3();
      for (const [n, g] of Object.entries(geos)) if (n.startsWith('d_') && n.endsWith(`_${jaw}|${s}`)) b.union(new THREE.Box3().setFromBufferAttribute(g.attributes.position));
      return b;
    };
    const ub = arch('teethU', 'sup'), lb = arch('teethL', 'inf');
    const ob = new THREE.Box3().setFromBufferAttribute(geos['orbicular_boca|' + s].attributes.position);
    const occl = (ub.min.y + lb.max.y) / 2, back = Math.min(ub.min.z, lb.min.z) - 0.06;
    const lat = Math.max(...[ub.max.x, ub.min.x, lb.max.x, lb.min.x].map(Math.abs));
    const mod = v3(s > 0 ? ob.max.x : ob.min.x, (ob.min.y + ob.max.y) / 2, ob.min.z + (ob.max.z - ob.min.z) * 0.35);
    add('bucinador', s, mergeList(range(9).map(i => {
      const y = occl + (i - 4) * 0.026;
      return band([v3(s * (lat - 0.01), y, back), v3(s * (lat + 0.08), y, back + 0.18), v3(s * (lat + 0.06), y * 0.6 + mod.y * 0.4, back + 0.38), mod.clone().add(v3(-s * 0.01, (i - 4) * 0.006, 0))], 0.02, 0.008);
    })));
  }

  // A língua do Z-Anatomy é um bloco de poucos triângulos: é redesenhada com a forma anatômica, nas medidas dela.
  if (geos['lingua|0']) {
    const g = tongueShape(geos['lingua|0']), part = parts.find(p => p.key === 'lingua');
    geos['lingua|0'] = g;
    if (part) part.geo = g;
  }
  const tg = geos['lingua|0'];
  if (tg) {
    const tp = tg.attributes.position, T = range(tp.count).map(i => v3(tp.getX(i), tp.getY(i), tp.getZ(i)));
    // Dorso (ponto mais alto perto da linha média) e meia largura da língua em cada profundidade z.
    const top = z => { const l = T.filter(p => Math.abs(p.z - z) < 0.04 && Math.abs(p.x) < 0.05); return l.length ? Math.max(...l.map(p => p.y)) : -0.45; };
    const half = z => { const t = top(z), l = T.filter(p => Math.abs(p.z - z) < 0.04 && p.y > t - 0.12); return l.length ? Math.max(...l.map(p => Math.abs(p.x))) : 0.12; };
    // Meia largura numa altura y: os feixes internos ficam sempre dentro da superfície.
    const halfAt = (z, y) => { const l = T.filter(p => Math.abs(p.z - z) < 0.03 && Math.abs(p.y - y) < 0.025); return l.length ? Math.max(...l.map(p => Math.abs(p.x))) : half(z) * 0.7; };
    const zs = n => range(n).map(i => 0.14 + (0.42 * i) / (n - 1)); // da raiz (z 0,14) até perto do ápice (z 0,56)
    const one = (key, side, list) => add(key, side, mergeList(list), 'jaw');
    // Longitudinal superior: logo abaixo do dorso, da raiz ao ápice.
    one('long_sup', 0, [-0.035, 0, 0.035].map(x => band(zs(7).map(z => v3(x, top(z) - 0.028, z)), 0.018, 0.005)));
    // Longitudinal inferior: dois feixes na parte de baixo do corpo da língua, entre genioglosso e hioglosso.
    for (const s of SIDES) one('long_inf', s, [band(zs(6).map(z => v3(s * Math.min(0.06, halfAt(z, top(z) - 0.095) * 0.45), top(z) - 0.095, z)), 0.011, 0.009)]);
    // Transverso: feixes de lado a lado, do septo às bordas.
    one('transverso', 0, [0.24, 0.31, 0.38, 0.45, 0.52].map(z => {
      const y = top(z) - 0.06, w = Math.max(0.03, halfAt(z, y) - 0.025);
      return band([v3(-w, y - 0.015, z), v3(-w / 2, y, z), v3(w / 2, y, z), v3(w, y - 0.015, z)], 0.009, 0.006);
    }));
    // Vertical: feixes curtos do dorso para baixo, nas partes laterais.
    one('vertical', 0, [0.26, 0.36, 0.46].flatMap(z => [-1, 1].map(s => {
      const t = top(z), x = s * halfAt(z, t - 0.06) * 0.5;
      return band([v3(x, t - 0.02, z), v3(x, t - 0.06, z + 0.01), v3(x, t - 0.1, z + 0.02)], 0.008, 0.008);
    })));
    // Estiloglosso: da ponta do processo estiloide até a borda lateral da língua, seguindo para a frente.
    const sg = geos['estilo_hioideo|1'];
    for (const s of SIDES) {
      const g = geos['estilo_hioideo|' + s] || sg;
      let tip = null;
      if (g) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (!tip || p.getY(i) > tip.y) tip = v3(p.getX(i), p.getY(i), p.getZ(i)); }
      tip ??= v3(s * 0.4, -0.2, -0.25);
      // Na língua, as fibras correm rente à face lateral (logo por fora da superfície), da raiz até perto do ápice.
      const side = (z, dy) => { const y = top(z) - dy; return v3(s * (halfAt(z, y) + 0.004), y, z); };
      const back = side(0.18, 0.08), front = side(0.46, 0.055);
      add('estiloglosso', s, mergeList([band([tip, tip.clone().lerp(back, 0.45).add(v3(0, -0.03, 0)), back, side(0.32, 0.065), front], 0.02, 0.006)]));
      // Palatoglosso: do palato mole, descendo à frente da tonsila (arco palatoglosso), até a lateral da raiz da língua.
      const pal = v3(s * 0.05, top(0.12) + 0.06, 0.1), low = side(0.17, 0.04);
      add('palatoglosso', s, mergeList([band([pal, v3(s * 0.1, (pal.y + low.y) / 2 + 0.005, 0.13), low], 0.013, 0.005)]));
    }
  }

  return { parts, bones, pivot, condyles: C };
}
