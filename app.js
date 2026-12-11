import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildAnatomy, loadHead } from './anatomy.js';
import { CATS, ITEMS, COLORS, TINTS } from './data.js';
import { CLIPS, videosFor, PHOTO, photosFor, YT, ytUrl, PLATES, plateFor } from './media.js';
import { addDetail, fiberAxis, occlusalY, toothCej, TISSUE, CAP } from './realism.js';
import { notes, setNote, flushNotes, onNotes, setEditing } from './notes.js';

const $ = s => document.querySelector(s);
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wide = matchMedia('(min-width: 900px)');
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));

// Curvas de easing (Emil Kowalski): forte ease-in-out para movimento na tela, ease-out para entradas.
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t, sy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    let t = x;
    for (let i = 0; i < 8; i++) { const e = sx(t) - x, d = dx(t); if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break; t -= e / d; }
    return sy(clamp(t, 0, 1));
  };
}
const easeInOut = bezier(0.77, 0, 0.175, 1);
const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';

const viewer = $('#viewer'), canvas = $('#c'), loading = $('#loading');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch {
  loading.textContent = 'Este navegador não conseguiu abrir o modelo 3D. Tente atualizar o navegador do celular.';
  throw new Error('WebGL indisponível');
}
const coarse = matchMedia('(pointer: coarse)').matches;
// Celular: densidade de até 1,5× (nítido e bem mais leve que os 3× da tela), sem oclusão de ambiente e com sombra simples,
// para manter 60 quadros por segundo como no computador.
const phone = coarse || Math.min(screen.width, screen.height) < 600;
let pixelRatio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 2);
renderer.setPixelRatio(pixelRatio);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = phone ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
scene.add(camera);
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, minDistance: 0.5, maxDistance: 5.5, enablePan: false, rotateSpeed: 0.8 });
// Luz de estúdio: ambiente refletido (PBR), luz principal com sombras suaves e uma luz de recorte.
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
// Luz de preenchimento mais baixa: mais volume e cores menos lavadas.
scene.environmentIntensity = 0.45;
scene.add(new THREE.HemisphereLight(0xfff6ee, 0x6b5a50, 0.35));
const keyLight = new THREE.DirectionalLight(0xfff4e8, 2.6);
keyLight.position.set(1.4, 2.2, 1.6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
Object.assign(keyLight.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
keyLight.shadow.bias = -0.0012;
keyLight.shadow.normalBias = 0.03;
keyLight.shadow.radius = 4;
camera.add(keyLight);
keyLight.target.position.set(0, 0, -4);
camera.add(keyLight.target);
const rim = new THREE.DirectionalLight(0xdfe9ff, 0.9);
rim.position.set(-2.5, 1.2, -2.5);
scene.add(rim);

// ---------- Modelo ----------
let head;
try { head = await loadHead('assets/head.json', phone); } catch {
  loading.textContent = 'Não foi possível carregar o modelo do crânio. Verifique a conexão e recarregue a página.';
  throw new Error('modelo indisponível');
}
const A = buildAnatomy(head);
const PIVOT = A.pivot;
const root = new THREE.Group(); scene.add(root);
const jaw = new THREE.Group(); jaw.position.copy(PIVOT); root.add(jaw);
const jawIn = new THREE.Group(); jawIn.position.copy(PIVOT).negate(); jaw.add(jawIn);
const discGroup = new THREE.Group(); root.add(discGroup);
const PARENT = { skull: root, jaw: jawIn, disc: discGroup };

const mat = (color, o = {}, physical = false) => new (physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ color, roughness: 0.75, metalness: 0, ...o });
const skel = [];
const skelMat = (color, o) => { const m = mat(color, o); m.userData = { kind: 'skel', base: new THREE.Color(color), op: 1, em: 0 }; m.userData.col = m.userData.base; skel.push(m); return m; };
const boneMat = skelMat(COLORS.bone, { roughness: 0.62, side: THREE.DoubleSide });
const teethMat = skelMat(COLORS.teeth, { roughness: 0.22, side: THREE.DoubleSide });
// Cartilagens da laringe: branco-azulado, um pouco mais liso que o osso.
const cartMat = skelMat(COLORS.cartilage, { roughness: 0.4, side: THREE.DoubleSide });
const boneMeshes = [];
const addMesh = (g, m, parent) => { const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; parent.add(me); return me; };
renderer.localClippingEnabled = false;
const B = A.bones;
for (const g of B.cranium) boneMeshes.push(addMesh(g, boneMat, root));
for (const g of B.jaw) boneMeshes.push(addMesh(g, boneMat, jawIn));
for (const g of B.teethU) boneMeshes.push(addMesh(g, teethMat, root));
// Pescoço (vértebras cervicais e laringe), só como ilustração: acompanha a transparência do crânio, sem ficha.
// Some nas abas em que atrapalha a vista (ATM e dentes, vistas de perto).
const neckMeshes = [...B.neck.map(g => addMesh(g, boneMat, root)), ...B.larynx.map(g => addMesh(g, cartMat, root))];
boneMeshes.push(...neckMeshes);
const NO_NECK = new Set(['atm', 'dentes', 'olhos']);
// Tronco (costelas, esterno, coluna torácica e lombar): só nas abas dos sistemas do corpo e em "Tudo", sem sombra.
const trunkMeshes = B.trunk.map(g => { const me = addMesh(g, boneMat, root); me.castShadow = me.receiveShadow = false; return me; });
boneMeshes.push(...trunkMeshes);
const BODY = new Set(CATS.filter(c => c.body).map(c => c.id));
// Nas abas do corpo dá para afastar até ver do encéfalo à pelve.
function maxDist() { return BODY.has(state.cat) || state.cat === 'all' ? fit(20) : Math.max(5.5, fit(5.5)); }
// Nervos e vasos do corpo: cordões lisos e brilhantes, como os nervos e artérias da cabeça.
const CORD_KEYS = new Set(['nervo_vago', 'plexo_braq', 'intercostais', 'simpatico', 'nervo_optico', 'coronarias', 'aorta_asc', 'aorta_desc', 'tronco_braq', 'tronco_pulm', 'veias_pulm', 'cava_sup', 'cava_inf']);
for (const g of B.teethL) boneMeshes.push(addMesh(g, teethMat, jawIn));

// Pele (regiões de superfície do Z-Anatomy), opcional.
let skinOn = false;
const skinMat = mat(COLORS.skin, { roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#ffd9c7'), sheenRoughness: 0.6, opacity: 0, transparent: true, depthWrite: false }, true);
skinMat.userData = { kind: 'skin', base: new THREE.Color(COLORS.skin), op: 0, em: 0, sheen0: 0.5 };
skinMat.userData.col = skinMat.userData.base;
skel.push(skinMat);
loadHead('assets/skin.json').then(g => {
  const me = addMesh(g['skin|0'], skinMat, root);
  me.castShadow = false;
  me.renderOrder = 3;
  $('#skin').hidden = false;
}).catch(() => {});

const keyCat = {}, keyItem = {};
for (const it of ITEMS) for (const k of it.keys) {
  keyCat[k] ??= it.cat;
  if (!keyItem[k] || keyItem[k].keys.length > it.keys.length) keyItem[k] = it;
}
// Peças ósseas com ficha: partes da ATM, hioide e cada dente (d_*).
const BONE_KEYS = new Set(['condilo', 'fossa', 'eminencia', 'hioide', 'pelve', ...A.parts.filter(p => /^(d|su)_/.test(p.key)).map(p => p.key)]);
// Suturas: faixas sobre a superfície do crânio (um pouco acima dela, sem sombra).
const isSuture = k => k.startsWith('su_');
const isTooth = k => k.startsWith('d_');
function colorFor(key) {
  if (BONE_KEYS.has(key)) return isTooth(key) ? COLORS.teeth : COLORS[key] || COLORS.bone;
  if (COLORS[key]) return COLORS[key];
  const c = keyCat[key];
  return c === 'trig' ? COLORS.nerve : c === 'mast' ? COLORS.mast : c === 'art' ? COLORS.artery : c === 'supra' ? COLORS.supra : c === 'lingua' || c === 'pescoco' ? COLORS.mast : COLORS.face;
}
const mats = {}, meshesByKey = {}, pickables = [];
for (const p of A.parts) {
  if (!mats[p.key]) {
    // Artérias usam o mesmo material liso e brilhante dos nervos (cordões), na cor arterial.
    const bone = BONE_KEYS.has(p.key), nerve = keyCat[p.key] === 'trig' || keyCat[p.key] === 'art' || p.key === 'facial' || CORD_KEYS.has(p.key);
    const color = colorFor(p.key);
    // Órgãos dos sistemas do corpo (pulmões, coração, encéfalo...): superfície úmida, como a língua.
    const muscle = !bone && !nerve && !COLORS[p.key], wet = p.key === 'lingua' || (BODY.has(keyCat[p.key]) && !nerve && !bone);
    // Músculo: tecido úmido (sheen + verniz leve). Nervo: cordão brilhante. Osso: fosco.
    const m = mat(color, {
      roughness: isTooth(p.key) ? 0.22 : bone ? 0.62 : nerve ? 0.38 : 0.48, opacity: bone ? 1 : 0, emissive: color, emissiveIntensity: 0,
      // Côndilo e eminência também dos dois lados: no corte sagital da ATM aparece o lado de dentro.
      // Órgãos do tronco também: a simplificação deixou pequenos furos, que o lado de dentro tampa.
      side: ['fossa', 'capsula', 'condilo', 'eminencia', 'pelve'].includes(p.key) || isTooth(p.key) || isSuture(p.key) || BODY.has(keyCat[p.key]) ? THREE.DoubleSide : THREE.FrontSide,
      ...(muscle ? { sheen: 0.6, sheenColor: new THREE.Color('#ffb3a6'), sheenRoughness: 0.45, clearcoat: 0.18, clearcoatRoughness: 0.45 } : {}),
      ...(nerve ? { clearcoat: 0.3, clearcoatRoughness: 0.3 } : {}),
      // Língua: mucosa úmida, com brilho suave.
      ...(wet ? { roughness: 0.55, sheen: 0.25, sheenColor: new THREE.Color('#f0a0a8'), sheenRoughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.4 } : {}),
      ...(!bone ? { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6 } : {}),
      ...(bone ? { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : {}),
    }, muscle || nerve || wet);
    m.userData = { key: p.key, side0: m.side, organ: BODY.has(keyCat[p.key]), kind: bone ? 'bone' : 'soft', base: new THREE.Color(color), tint: TINTS[p.key] ? new THREE.Color(TINTS[p.key]) : null, dbl: isTooth(p.key), op: m.opacity, em: 0, sheen0: m.sheen || 0, cc0: m.clearcoat || 0 };
    m.userData.col = m.userData.base;
    mats[p.key] = m;
    meshesByKey[p.key] = [];
  }
  // Afasta músculos e nervos do osso uma fração de milímetro, para o osso não "furar" a superfície.
  const lift = isSuture(p.key) ? 0.004 : BONE_KEYS.has(p.key) ? 0 : p.key === 'temporal' ? 0.012 : keyCat[p.key] === 'trig' || keyCat[p.key] === 'art' || p.key === 'facial' || CORD_KEYS.has(p.key) ? 0.003 : 0.007;
  if (lift) {
    const pos = p.geo.attributes.position, nor = p.geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * lift, pos.getY(i) + nor.getY(i) * lift, pos.getZ(i) + nor.getZ(i) * lift);
    pos.needsUpdate = true;
  }
  const me = addMesh(p.geo, mats[p.key], PARENT[p.where]);
  me.renderOrder = BONE_KEYS.has(p.key) ? 0 : 2;
  // Músculos e nervos não projetam sombra: lâminas finas sombreando a si mesmas causavam riscos escuros.
  if (!BONE_KEYS.has(p.key) || isSuture(p.key)) me.castShadow = me.receiveShadow = false;
  // Dentes recebem sombra mas não projetam: 60 peças pequenas a menos no passe de sombra, sem diferença visível.
  if (isTooth(p.key)) me.castShadow = false;
  me.userData = { key: p.key, side: p.side };
  meshesByKey[p.key].push(me);
  pickables.push(me);
}
// Textura de cada tecido (fibras, poros, lóbulos), gerada no shader.
const BRAIN = new Set(['lobo_frontal', 'lobo_parietal', 'lobo_temporal', 'lobo_occipital', 'insula', 'corpo_caloso', 'diencefalo', 'cerebelo', 'tronco_encef', 'medula']);
const LUNG = new Set(['lobo_sup_dir', 'lobo_med_dir', 'lobo_inf_dir', 'lobo_sup_esq', 'lobo_inf_esq']);
const GLAND = new Set(['parotida', 'submandibular', 'sublingual', 'gl_seminal', 'prostata', 'testiculo']);
const CART = new Set(['laringe_r', 'traqueia', 'bronquios', 'disco', 'capsula']);
const FIBROUS = new Set(['ligamento', 'lig_esfeno', 'digastrico_tendao', 'ducto_parotideo', 'ducto_submandibular', 'ducto_def']);
const MUSCLE_ORGAN = new Set(['diafragma']);
function tissueOf(k) {
  if (isTooth(k)) return TISSUE.tooth;
  if (BONE_KEYS.has(k)) return TISSUE.bone;
  if (BRAIN.has(k)) return TISSUE.brain;
  if (LUNG.has(k)) return TISSUE.lung;
  if (GLAND.has(k)) return TISSUE.gland;
  if (CART.has(k)) return TISSUE.cartilage;
  const cord = keyCat[k] === 'trig' || keyCat[k] === 'art' || k === 'facial' || CORD_KEYS.has(k);
  if (cord || FIBROUS.has(k)) return TISSUE.cord;
  if (MUSCLE_ORGAN.has(k)) return TISSUE.muscle;
  return COLORS[k] ? TISSUE.organ : TISSUE.muscle;
}
for (const k in mats) {
  const t = tissueOf(k);
  const geos = meshesByKey[k].map(m => m.geometry);
  addDetail(mats[k], t, t === TISSUE.muscle || t === TISSUE.cord ? fiberAxis(geos) : [0, 1, 0], undefined, t === TISSUE.tooth ? toothCej(k, geos) : undefined);
}
addDetail(boneMat, TISSUE.bone, [0, 1, 0], 0);
addDetail(teethMat, TISSUE.tooth, [0, 1, 0], 0, { cej: occlusalY(B.teethU, B.teethL), dir: 0 });
addDetail(cartMat, TISSUE.cartilage, [0, 1, 0], 0);
root.updateMatrixWorld(true);

// Ponto onde a linha de chamada encosta: vértice voltado para a câmera, mais perto do centro da estrutura.
const anchors = {};
for (const it of ITEMS) {
  const ms = meshesByKey[it.keys[0]];
  const m = ms.find(x => x.userData.side >= 0) || ms[0];
  const g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal;
  g.computeBoundingBox();
  const c = g.boundingBox.getCenter(v3());
  const d = v3(...(it.view?.dir || CAT[it.cat].view.dir)).normalize();
  const p = v3(), n = v3();
  let best = null, bd = Infinity;
  for (let i = 0; i < pos.count; i++) {
    n.fromBufferAttribute(nor, i);
    if (n.dot(d) < 0.3) continue;
    p.fromBufferAttribute(pos, i);
    const dd = p.distanceToSquared(c);
    if (dd < bd) { bd = dd; best = p.clone(); }
  }
  anchors[it.id] = { local: best || c, mesh: m, mirror: ms.find(x => x.userData.side === -1), size: g.boundingBox.getSize(v3()).length() };
}
function viewFor(it) {
  const c = CAT[it.cat].view, v = it.view || {}, a = anchors[it.id];
  return { dir: v.dir || c.dir, dist: v.dist || clamp(a.size * 3.4, 2.4, 4), target: [a.local.x, a.local.y, a.local.z] };
}

// ---------- Estado ----------
const state = { cat: 'face', sel: null };
// Simulado "Onde fica?" no 3D (ver mais abaixo): a estrutura revelada é destacada como uma seleção.
let loc = null;
const XRAY = 0.3;
const cutState = { on: false };
const inCat = k => state.cat === 'all' || keyCat[k] === state.cat;
const currentItems = () => state.cat === 'all' ? CATS.filter(c => c.id !== 'all').flatMap(c => ITEMS.filter(i => i.cat === c.id)) : ITEMS.filter(i => i.cat === state.cat);
let accent = new THREE.Color(CAT.face.accent);

const ATM_CTX = new Set(['condilo', 'fossa', 'eminencia', 'disco']);
// Olhos: o globo fica à vista (e os músculos na frente dele) como referência quando uma ficha está aberta.
const EYE_CTX = new Set(['globo', 'iris', 'pupila']);
const ATM_SURF = new Set(['condilo', 'fossa', 'eminencia']);
// Cor própria da peça (TINTS), só dentro da sua aba.
const tintOf = (k, u) => u.tint && keyCat[k] === state.cat ? u.tint : null;
function applyTargets() {
  const c = CAT[state.cat], sel = state.sel || loc?.show;
  for (const m of neckMeshes) m.visible = !NO_NECK.has(state.cat);
  const bodyOn = BODY.has(state.cat) || state.cat === 'all';
  for (const m of trunkMeshes) m.visible = bodyOn;
  for (const m of meshesByKey.pelve || []) m.visible = bodyOn;
  controls.maxDistance = maxDist();
  if (demo) {
    for (const m of skel) m.userData.op = demo.bone;
    skinMat.userData.op = skinOn ? 0.18 : 0;
    for (const k in mats) {
      // Na ATM, côndilo, fossa, eminência e disco ficam sempre à vista (mais apagados) como referência.
      const u = mats[k].userData, on = demo.active.has(k), ctx = demo.ctx.has(k);
      // Suturas só aparecem na aba delas: fora dela as faixas sobre o osso confundiam a vista.
      if (isSuture(k) && keyCat[k] !== state.cat) { u.op = 0; continue; }
      if (u.kind === 'bone') { u.op = on ? 1 : ctx ? 0.85 : demo.bone; u.col = (on || ctx) && !u.dbl ? tintOf(k, u) || u.base : u.base; u.em = on ? 0.2 : 0; }
      else if (demo.nerves.has(k)) { u.op = 1; u.em = 0.15; }
      else { u.op = !inCat(k) ? 0 : on ? 1 : ctx ? 0.6 : demo.dim; u.em = on ? 0.1 : 0; }
    }
    return;
  }
  // Com o corte ligado, o osso fica opaco: a face cortada mostra o que há dentro.
  // No simulado 3D o osso fica semitransparente: estruturas por dentro dele (pterigóideos, disco) também podem ser tocadas.
  const boneOp = cutState.on ? 1 : sel ? sel.xray ?? XRAY : loc ? Math.min(c.bone, 0.5) : c.bone;
  for (const m of skel) m.userData.op = boneOp;
  skinMat.userData.op = skinOn ? (sel ? 0.18 : 1) : 0;
  for (const k in mats) {
    const u = mats[k].userData, on = !!sel?.keys.includes(k);
    if (isSuture(k) && keyCat[k] !== state.cat) { u.op = 0; continue; }
    if (u.kind === 'bone') {
      // Sem nada selecionado, as peças coloridas da aba (ATM, dentes) ficam inteiras e com sua cor, como uma legenda.
      const t = tintOf(k, u);
      // Na ATM, com uma ficha aberta, as outras peças coloridas continuam bem visíveis.
      const keep = t && sel && state.cat === 'atm';
      u.op = on || (t && !sel) ? 1 : keep ? 0.8 : boneOp; // Dente: mantém a cor real (esmalte e cemento); destaca-se porque os outros ficam translúcidos.
      u.col = t && (on || !sel || keep) ? t : u.base; // cor real; o destaque vem do brilho e da transparência das outras peças u.em = on && !u.dbl ? 0.12 : 0;
    } else if (sel?.nerves?.includes(k)) {
      // Nervos do dente selecionado: aparecem mesmo fora da aba Trigêmeo.
      u.op = 1; u.em = 0.15;
    } else {
      u.op = !inCat(k) || (jawAnim && (k === 'capsula' || k === 'ligamento')) ? 0 : sel && !on ? (state.cat === 'atm' ? (ATM_CTX.has(k) ? 0.5 : 0.2) : state.cat === 'olhos' && EYE_CTX.has(k) ? 0.85 : 0.06) : !sel && keyItem[k]?.veil != null ? keyItem[k].veil : 1;
      u.em = on ? 0.1 : 0;
    }
  }
}
function stepMaterials(dt) {
  const f = 1 - Math.exp(-dt / (reduce ? 0.05 : 0.09));
  const all = [...skel, ...Object.values(mats)];
  let moving = false;
  for (const m of all) {
    const u = m.userData;
    // Ainda em transição? (opacidade, brilho ou cor longe do alvo)
    if (Math.abs(u.op - m.opacity) > 0.002 || Math.abs((u.em || 0) - (m.emissiveIntensity || 0)) > 0.002 ||
        Math.abs(u.col.r - m.color.r) + Math.abs(u.col.g - m.color.g) + Math.abs(u.col.b - m.color.b) > 0.003) moving = true;
    m.opacity += (u.op - m.opacity) * f;
    m.color.lerp(u.col, f);
    m.emissiveIntensity += (u.em - m.emissiveIntensity) * f;
    m.visible = m.opacity > 0.01;
    // Brilho (sheen e verniz) não respeita a transparência: acompanha a opacidade, com um mínimo para não recompilar o shader.
    if (u.sheen0) m.sheen = Math.max(0.001, u.sheen0 * m.opacity * m.opacity);
    if (u.cc0) m.clearcoat = Math.max(0.001, u.cc0 * m.opacity * m.opacity);
    m.depthWrite = m.opacity > 0.97;
    // Com o osso translúcido (modo raio X), nervos e músculos são desenhados depois dele e aparecem por inteiro.
    const tr = u.kind === 'skin' || m.opacity < 0.995 || (u.kind === 'soft' && boneMat.opacity < 0.9);
    // O shader opaco força alfa = 1; trocar para transparente exige recompilar.
    if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
    // Osso opaco: dois lados (algumas malhas têm faces invertidas). Translúcido: só a face externa, para não embaralhar.
    // Com o corte, as peças opacas são desenhadas dos dois lados: o lado de dentro vira a superfície cortada (realism.js).
    // As superfícies articulares da ATM ficam só por fora, senão manchariam o corte do osso em que estão.
    let side = m === boneMat || m === teethMat || u.dbl ? (m.opacity < 0.9 ? THREE.FrontSide : THREE.DoubleSide) : u.side0 ?? m.side;
    if (u.organ && m.opacity < 0.97) side = THREE.FrontSide; // órgão translúcido: só a face de fora, para não embaralhar
    if (cut.on && m.opacity > 0.9) side = ATM_SURF.has(u.key) ? THREE.FrontSide : THREE.DoubleSide;
    if (m.side !== side) { m.side = side; m.needsUpdate = true; }
  }
  return moving;
}

// ---------- Câmera ----------
let fly = null;
// No celular os botões de cima (Vista, Corte, Pele) e a dica de baixo cobrem parte da área 3D:
// o crânio é enquadrado e centralizado no espaço que sobra entre eles.
const PAD_T = phone ? 50 : 0, PAD_B = 0;
const fit = d => {
  const h = viewer.clientHeight || 1;
  return d * Math.max(1, h / Math.max(h * 0.5, h - PAD_T - PAD_B), Math.pow(0.95 / camera.aspect, 0.75));
};
function flyTo(v) {
  const dir = v3(...v.dir).normalize(), tgt = v3(...v.target);
  if (!v.abs && camera.position.x < -0.02) { dir.x *= -1; tgt.x *= -1; }
  const s0 = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  const s1 = new THREE.Spherical().setFromVector3(dir.multiplyScalar(fit(v.dist)));
  const dth = Math.atan2(Math.sin(s1.theta - s0.theta), Math.cos(s1.theta - s0.theta));
  fly = { t0: performance.now(), dur: reduce ? 1 : 900, s0, s1, dth, from: controls.target.clone(), to: tgt };
}
function stepFly(now) {
  if (!fly) return;
  const k = clamp((now - fly.t0) / fly.dur, 0, 1), e = easeInOut(k);
  controls.target.lerpVectors(fly.from, fly.to, e);
  camera.position.setFromSphericalCoords(lerp(fly.s0.radius, fly.s1.radius, e), lerp(fly.s0.phi, fly.s1.phi, e), fly.s0.theta + fly.dth * e).add(controls.target);
  if (k >= 1) fly = null;
}
{
  const v = CAT.face.view, d = v3(...v.dir).normalize().multiplyScalar(v.dist);
  controls.target.set(...v.target);
  camera.position.copy(controls.target).add(d);
}
const hint = $('#hint');
controls.addEventListener('start', () => { fly = null; hint.classList.add('off'); });

// ---------- Linha de chamada ----------
const lines = $('#lines'), lead = $('#lead'), dot = $('#dot'), halo = $('#halo'), tag = $('#tag');
let tagW = 0, tagH = 0, side = 1;
lines.classList.add('off');
function showCallout(it) {
  tag.textContent = it.name;
  tagW = tag.offsetWidth; tagH = tag.offsetHeight;
  tag.classList.remove('on');
  void tag.offsetWidth;
  tag.classList.add('on');
  lines.classList.remove('off');
  if (!reduce) {
    lead.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 320, delay: 380, easing: easeOut, fill: 'backwards' });
    halo.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 0.55, transform: 'scale(1)' }], { duration: 260, delay: 600, easing: easeOut, fill: 'backwards' });
  }
}
function hideCallout() { tag.classList.remove('on'); lines.classList.add('off'); }
const tmp = v3(), tmp2 = v3();
function stepCallout() {
  const it = state.sel || loc?.show;
  if (!it) return;
  const a = anchors[it.id];
  a.mesh.updateWorldMatrix(true, false);
  tmp.copy(a.local).applyMatrix4(a.mesh.matrixWorld);
  if (a.mirror) {
    a.mirror.updateWorldMatrix(true, false);
    tmp2.set(-a.local.x, a.local.y, a.local.z).applyMatrix4(a.mirror.matrixWorld);
    if (tmp2.distanceToSquared(camera.position) < tmp.distanceToSquared(camera.position)) tmp.copy(tmp2);
  }
  tmp.project(camera);
  const w = viewer.clientWidth, h = viewer.clientHeight;
  if (tmp.z > 1) { lines.classList.add('off'); return; }
  lines.classList.remove('off');
  const usable = sheetOpen() && wide.matches ? w - 420 : w;
  const x = ((tmp.x + 1) / 2) * w, y = ((1 - tmp.y) / 2) * h;
  if (x < usable * 0.4) side = -1; else if (x > usable * 0.6) side = 1;
  let ly = y - 64;
  if (ly < tagH) ly = y + 64;
  ly = clamp(ly, tagH / 2 + 8, h - tagH / 2 - 8);
  const lx = x + side * 54;
  const left = clamp(side > 0 ? lx : lx - tagW, 10, Math.max(10, usable - tagW - 10));
  const endX = side > 0 ? left : left + tagW;
  tag.style.transform = `translate(${left}px, ${ly - tagH / 2}px)`;
  lead.setAttribute('x1', endX); lead.setAttribute('y1', ly);
  lead.setAttribute('x2', x); lead.setAttribute('y2', y);
  for (const c of [dot, halo]) { c.setAttribute('cx', x); c.setAttribute('cy', y); c.style.transformOrigin = `${x}px ${y}px`; }
}

// ---------- Abertura da boca (ATM) ----------
const caption = $('#caption');
let jawAnim = null;
const STEPS = [
  'Rotação: o côndilo gira dentro da fossa, no compartimento inferior (primeiros ~20 mm).',
  'Translação: côndilo e disco deslizam juntos sobre a eminência, no compartimento superior.',
  'Fechamento: o caminho se inverte e o côndilo volta à fossa.',
];
function setJaw(p) {
  const rot = p < 0.4 ? (p / 0.4) * 0.2 : 0.2 + ((p - 0.4) / 0.6) * 0.3;
  const tr = p < 0.4 ? 0 : (p - 0.4) / 0.6;
  jaw.rotation.x = rot;
  jaw.position.set(PIVOT.x, PIVOT.y - 0.035 * tr, PIVOT.z + 0.12 * tr);
  discGroup.position.set(0, -0.03 * tr, 0.1 * tr);
}
function stepJaw(now) {
  if (!jawAnim) return;
  const T = (now - jawAnim.t0) / 1000;
  if (T < 0) return;
  let p, step;
  if (T < 1.8) { p = easeInOut(T / 1.8); step = p < 0.4 ? 0 : 1; }
  else if (T < 2.6) { p = 1; step = 1; }
  else if (T < 4.2) { p = 1 - easeInOut((T - 2.6) / 1.6); step = 2; }
  else { p = 0; jawAnim = null; caption.classList.remove('on'); applyTargets(); }
  setJaw(p);
  if (jawAnim && caption.dataset.step !== String(step)) {
    caption.dataset.step = step;
    caption.textContent = STEPS[step];
    caption.classList.add('on');
  }
}
function playJaw() {
  deselect();
  stopMotion();
  hint.classList.add('off');
  flyTo({ dir: [1, 0.05, 0.2], dist: 3, target: [0.3, -0.22, 0.12] });
  jawAnim = { t0: performance.now() + (reduce ? 0 : 700) };
  caption.dataset.step = '';
  applyTargets();
}
function stopJaw() { jawAnim = null; setJaw(0); caption.classList.remove('on'); applyTargets(); }

// ---------- Interface ----------
const tabs = $('#tabs'), list = $('#list'), sheet = $('#sheet');
const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>';
const sheetOpen = () => sheet.hasAttribute('data-open');

function renderTabs() {
  tabs.innerHTML = CATS.map(c => `<button role="tab" data-cat="${c.id}" aria-selected="${c.id === state.cat}">${c.name}</button>`).join('');
  // A aba ativa sempre à vista na faixa que rola de lado.
  const on = tabs.querySelector('[aria-selected=true]');
  if (on) {
    const a = on.getBoundingClientRect(), b = tabs.getBoundingClientRect();
    tabs.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }
}
const chip = i => `<button class="chip" data-id="${i.id}" style="--accent:${CAT[i.cat].accent}" aria-pressed="${state.sel?.id === i.id}"${notes[i.id]?.trim() ? ' data-note' : ''}><span class="dot"></span>${i.name}</button>`;
function renderList() {
  const groups = state.cat === 'all' ? CATS.filter(c => c.id !== 'all') : [CAT[state.cat]];
  list.innerHTML =
    demoButton() +
    groups.map(g => (state.cat === 'all' ? `<h3 class="group">${g.name}</h3>` : '') + ITEMS.filter(i => i.cat === g.id).map(chip).join('')).join('') +
    '<p class="fine">Para estudo. Modelo 3D: <a href="https://www.z-anatomy.com/">Z-Anatomy</a>, baseado no <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">BodyParts3D</a> (© The Database Center for Life Science), licença CC BY-SA 4.0; simplificado e recortado para este app. O bucinador e os músculos estiloglosso, palatoglosso e intrínsecos da língua foram modelados à parte. Textos revisados com base em Rossi, <i>Anatomia craniofacial aplicada à odontologia</i> (2ª ed., Santos, 2017), e em descrições anatômicas clássicas; confira na fonte antes de usar na clínica.</p>';
}
function setCat(id, move = true) {
  stopDemo();
  if (state.cat === 'atm' && id !== 'atm') stopJaw();
  state.cat = id;
  state.sel = null;
  jawIn.visible = discGroup.visible = true;
  setDemoLabels([]);
  const c = CAT[id];
  accent = new THREE.Color(c.accent);
  document.documentElement.style.setProperty('--accent', c.accent);
  $('#catNote').textContent = c.note;
  closeSheet();
  hideCallout();
  renderTabs();
  renderList();
  list.scrollTop = 0;
  applyTargets();
  refreshNames();
  if (move) flyTo(c.view);
}
// ---------- Vista geral (gerada do próprio 3D) e prancha do Gray ----------
const ovCanvas = $('#ov'), ovDot = $('#ovdot');
const ovCam = new THREE.PerspectiveCamera(26, 480 / 300, 0.05, 40);
let ovRenderer = null, ovTimer = 0;
function anchorWorld(it) {
  const a = anchors[it.id];
  a.mesh.updateWorldMatrix(true, false);
  const p = a.local.clone().applyMatrix4(a.mesh.matrixWorld);
  if (a.mirror) {
    a.mirror.updateWorldMatrix(true, false);
    const q = v3(-a.local.x, a.local.y, a.local.z).applyMatrix4(a.mirror.matrixWorld);
    if (q.distanceToSquared(camera.position) < p.distanceToSquared(camera.position)) return q;
  }
  return p;
}
function renderOverview(it) {
  try {
    if (!ovRenderer) {
      ovRenderer = new THREE.WebGLRenderer({ canvas: ovCanvas, antialias: true, alpha: true });
      ovRenderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      ovRenderer.setSize(480, 300, false);
      ovRenderer.toneMapping = renderer.toneMapping;
    }
  } catch { ovCanvas.parentElement.hidden = true; return; }
  const p = anchorWorld(it), lateral = it.cat === 'dentes' ? Math.abs(p.x) > 0.2 : it.cat !== 'face' || Math.abs(p.x) > 0.3;
  const dir = lateral ? v3(Math.sign(p.x) || 1, 0.15, 0.35) : v3(0.3, 0.1, 1);
  const c = v3(0, 0.12, -0.05);
  ovCam.position.copy(c).addScaledVector(dir.normalize(), 6.6);
  ovCam.lookAt(c);
  ovCam.updateMatrixWorld();
  ovRenderer.render(scene, ovCam);
  const q = p.project(ovCam);
  ovDot.style.left = ovCanvas.offsetLeft + ((q.x + 1) / 2) * ovCanvas.clientWidth + 'px';
  ovDot.style.top = ovCanvas.offsetTop + ((1 - q.y) / 2) * ovCanvas.clientHeight + 'px';
}
const plateFig = $('.plate');
const plateImg = $('#plateImg'), lightbox = $('#lightbox');
$('#plateBtn').addEventListener('click', () => { $('#lbImg').src = plateImg.src; $('#lbImg').alt = plateImg.alt; lightbox.hidden = false; $('#lbClose').focus(); });
lightbox.addEventListener('click', () => { lightbox.hidden = true; $('#plateBtn').focus(); });
// ---------- Corte do crânio (plano de corte global, inclusive na oclusão de ambiente) ----------
const CUT_AXES = { x: { v: v3(1, 0, 0), min: -0.6, max: 0.6, def: 0 }, z: { v: v3(0, 0, 1), min: -1.2, max: 0.8, def: -0.12 }, y: { v: v3(0, 1, 0), min: -0.9, max: 1.3, def: -0.05 } };
const cut = { on: false, axis: 'x', off: 0, sign: 1, plane: new THREE.Plane() };
const cutBar = $('#cutbar'), cutRange = $('#cutRange');
function updateCut() {
  const a = CUT_AXES[cut.axis];
  // remove a metade voltada para a câmera, para ver o lado de dentro
  cut.plane.normal.copy(a.v).multiplyScalar(-cut.sign);
  cut.plane.constant = cut.sign * cut.off;
  renderer.clippingPlanes = cut.on ? [cut.plane] : [];
  CAP.value = cut.on ? 1 : 0;
}
function syncCutUI() {
  const a = CUT_AXES[cut.axis];
  cutRange.value = String(Math.round(clamp((cut.off - a.min) / (a.max - a.min), 0, 1) * 100));
  for (const b of cutBar.querySelectorAll('[data-axis]')) b.setAttribute('aria-pressed', b.dataset.axis === cut.axis);
}
function setCutAxis(axis) {
  cut.axis = axis;
  const a = CUT_AXES[axis];
  if (state.sel) return focusCut(state.sel, axis);
  cut.sign = Math.sign(camera.position.dot(a.v) - controls.target.dot(a.v)) || 1;
  cut.off = a.def;
  syncCutUI();
  updateCut();
}
// Corta logo antes da estrutura, do lado da câmera, e gira a câmera para olhar a face cortada.
function focusCut(it, forced) {
  const p = anchorWorld(it);
  const axis = forced || (Math.abs(p.x) > 0.18 ? 'x' : 'z');
  const av = CUT_AXES[axis].v;
  const sign = axis === 'x' ? Math.sign(p.x) || 1 : axis === 'z' ? 1 : 1;
  // extensão da estrutura ao longo do eixo (malha do lado mais perto)
  const box = new THREE.Box3();
  const ms = (meshesByKey[it.keys[0]] || []).filter(m => axis !== 'x' || Math.sign(m.userData.side || sign) === sign || m.userData.side === 0);
  for (const m of ms.length ? ms : meshesByKey[it.keys[0]] || []) box.expandByObject(m);
  const hi = sign > 0 ? box.max.dot(av) : box.min.dot(av);
  cut.axis = axis; cut.sign = sign;
  cut.off = hi + sign * 0.012;
  syncCutUI();
  updateCut();
  const dir = axis === 'x' ? [sign, 0.12, 0.2] : axis === 'z' ? [0.2, 0.12, 1] : [0.2, 1, 0.3];
  flyTo({ dir, dist: clamp(anchors[it.id].size * 3.4, 2.4, 4), target: [p.x, p.y, p.z] });
}
$('#cut').addEventListener('click', e => {
  cut.on = cutState.on = !cut.on;
  applyTargets();
  vstate.medialCut = false;
  if (cut.on) { viewBar.hidden = true; viewBtn.setAttribute('aria-pressed', 'false'); }
  if (cut.on && state.sel) { e.currentTarget.setAttribute('aria-pressed', 'true'); cutBar.hidden = false; hint.classList.add('off'); focusCut(state.sel); return; }
  e.currentTarget.setAttribute('aria-pressed', cut.on);
  cutBar.hidden = !cut.on;
  hint.classList.add('off');
  if (cut.on) setCutAxis(cut.axis); else updateCut();
});
// ---------- Vistas anatômicas (normas do crânio, plano de Frankfurt na horizontal) ----------
const VIEWS = {
  lateral: { dir: s => [s, 0, 0], text: '<b>Norma lateral</b> (Frankfurt na horizontal): masseter, temporal, mímica e ligamento lateral da ATM.' },
  oblique: { dir: s => [s * 0.8, 0.12, 0.6], text: '<b>Anterolateral ¾</b>: mímica, masseter e temporal juntos, como nos atlas.' },
  frontal: { dir: () => [0, 0, 1], text: '<b>Norma frontal</b>: mímica, simetria e forames supraorbital, infraorbital e mentual.' },
  medial: { dir: s => [-s, 0.05, 0.12], text: '<b>Medial</b>, corte sagital visto por dentro: pterigóideos, ligamentos esfenomandibular e estilomandibular, forame mandibular.' },
};
const viewBar = $('#viewbar'), viewBtn = $('#view'), vnote = $('#vnote');
const vstate = { view: null, side: 1, medialCut: false };
function syncViewUI() {
  for (const b of viewBar.querySelectorAll('[data-norma]')) b.setAttribute('aria-pressed', b.dataset.norma === vstate.view);
  for (const b of viewBar.querySelectorAll('[data-side]')) b.setAttribute('aria-pressed', +b.dataset.side === vstate.side);
  vnote.innerHTML = vstate.view ? VIEWS[vstate.view].text : '';
}
function setCutOn(on) {
  cut.on = cutState.on = on;
  $('#cut').setAttribute('aria-pressed', on);
  applyTargets();
}
function applyView() {
  const name = vstate.view, s = vstate.side;
  if (!name) return;
  if (name === 'medial') {
    // corte sagital na linha média, mantendo a metade do lado escolhido; a câmera olha a face de dentro
    vstate.medialCut = !cut.on || vstate.medialCut;
    setCutOn(true);
    cut.axis = 'x'; cut.sign = -s; cut.off = 0;
    syncCutUI(); updateCut();
  } else if (vstate.medialCut) {
    vstate.medialCut = false;
    setCutOn(false); updateCut();
  }
  let target = [0, -0.22, 0.12], dist = 5.8; // cabeça inteira, acima da barra de vistas
  if (state.sel) {
    const p = anchorWorld(state.sel);
    const x = name === 'frontal' ? p.x : Math.abs(p.x) * s;
    target = [x, p.y, p.z];
    dist = clamp(anchors[state.sel.id].size * 3.4, 2.4, 4);
  } else if (state.cat === 'atm') { target = [0.42 * s, -0.1, -0.08]; dist = 2.2; }
  if (name === 'medial' && !state.sel) target = [0.05 * s, -0.1, 0.1];
  hint.classList.add('off');
  flyTo({ dir: VIEWS[name].dir(s), dist, target, abs: true });
}
viewBtn.addEventListener('click', () => {
  const open = viewBar.hidden;
  viewBar.hidden = !open;
  viewBtn.setAttribute('aria-pressed', open);
  if (open) {
    cutBar.hidden = true;
    vstate.side = camera.position.x - controls.target.x < 0 ? -1 : 1;
    vstate.view = vstate.view || 'lateral';
    syncViewUI();
    applyView();
  }
});
viewBar.addEventListener('click', e => {
  const v = e.target.closest('[data-norma]'), sd = e.target.closest('[data-side]');
  if (v) vstate.view = v.dataset.norma;
  else if (sd) vstate.side = +sd.dataset.side;
  else return;
  syncViewUI();
  applyView();
});
cutBar.addEventListener('click', e => { const b = e.target.closest('[data-axis]'); if (b) setCutAxis(b.dataset.axis); });
cutRange.addEventListener('input', () => {
  const a = CUT_AXES[cut.axis];
  cut.off = a.min + (a.max - a.min) * (+cutRange.value / 100);
  updateCut();
});
const isCut = p => cut.on && cut.plane.distanceToPoint(p) < 0;

// ---------- Movimento de cada músculo (contração ao longo do eixo do feixe) ----------
const mouthBox = new THREE.Box3();
for (const m of meshesByKey.orbicular_boca || []) mouthBox.expandByObject(m);
const mouthC = mouthBox.getCenter(v3());
function muscleAxis(mesh, rule) {
  const pos = mesh.geometry.attributes.position, c = v3(), p = v3();
  for (let i = 0; i < pos.count; i++) c.add(p.fromBufferAttribute(pos, i));
  c.divideScalar(pos.count);
  // eixo principal por iteração de potência sobre a covariância
  const C = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).sub(c);
    const q = [p.x, p.y, p.z];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) C[r * 3 + k] += q[r] * q[k];
  }
  let ax = v3(0.3, 1, 0.2).normalize();
  for (let it = 0; it < 24; it++) ax = v3(C[0] * ax.x + C[1] * ax.y + C[2] * ax.z, C[3] * ax.x + C[4] * ax.y + C[5] * ax.z, C[6] * ax.x + C[7] * ax.y + C[8] * ax.z).normalize();
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < pos.count; i++) { const t = p.fromBufferAttribute(pos, i).sub(c).dot(ax); lo = Math.min(lo, t); hi = Math.max(hi, t); }
  const e0 = c.clone().addScaledVector(ax, lo), e1 = c.clone().addScaledVector(ax, hi);
  const score = e => rule === 'top' ? e.y : rule === 'bottom' ? -e.y : rule === 'medial' ? -Math.abs(e.x) : rule === 'lateral' ? Math.abs(e.x)
    : rule === 'front' ? e.z : rule === 'back' ? -e.z : e.distanceTo(mouthC);
  const [fixed, moving] = score(e0) >= score(e1) ? [e0, e1] : [e1, e0];
  return { c, ax, fixed, moving };
}
let motion = null;
const motionBtn = $('#mplay');
function scaleAlong(f, ax, s) {
  // escala s ao longo de ax, mantendo o ponto f parado
  const m = new THREE.Matrix4(), k = s - 1;
  m.set(1 + k * ax.x * ax.x, k * ax.x * ax.y, k * ax.x * ax.z, 0,
    k * ax.y * ax.x, 1 + k * ax.y * ax.y, k * ax.y * ax.z, 0,
    k * ax.z * ax.x, k * ax.z * ax.y, 1 + k * ax.z * ax.z, 0, 0, 0, 0, 1);
  return new THREE.Matrix4().makeTranslation(f.x, f.y, f.z).multiply(m).multiply(new THREE.Matrix4().makeTranslation(-f.x, -f.y, -f.z));
}
// ---------- Órgãos em movimento (4D): batimento do coração e respiração ----------
// O coração bate em câmera lenta (cerca de 40 por minuto) para dar tempo de ver a ordem: átrios, depois ventrículos.
const LUNG_KEYS = ['lobo_sup_dir', 'lobo_med_dir', 'lobo_inf_dir', 'lobo_sup_esq', 'lobo_inf_esq'];
const ORGAN = {
  beat: { period: 1.5, cycles: 6, groups: [['a', ['atrio_dir', 'atrio_esq']], ['v', ['ventr_dir', 'ventr_esq', 'coronarias']]] },
  breath: { period: 4.5, cycles: 3, groups: [['l', LUNG_KEYS], ['d', ['diafragma']]] },
};
const ORGAN_TEXT = {
  beat: ['Sístole atrial: os átrios contraem e completam o enchimento dos ventrículos.',
    'Sístole ventricular: os ventrículos contraem, as valvas atrioventriculares fecham e o sangue sai pelo tronco pulmonar e pela aorta.',
    'Diástole: o coração relaxa e os átrios e ventrículos se enchem de novo. (Em câmera lenta.)'],
  breath: ['Inspiração: o diafragma contrai e desce, as costelas sobem e os pulmões se expandem; o ar entra.',
    'Expiração: o diafragma relaxa e sobe, e a retração elástica dos pulmões empurra o ar para fora.'],
};
function organParts(kind) {
  const parts = [];
  for (const [role, keys] of ORGAN[kind].groups) {
    const ms = keys.flatMap(k => meshesByKey[k] || []), box = new THREE.Box3();
    for (const m of ms) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); }
    const c = box.getCenter(v3());
    for (const m of ms) { m.matrixAutoUpdate = false; parts.push({ mesh: m, role, c, top: box.max.y }); }
  }
  return parts;
}
const scaleAt = (x, y, z, sx, sy, sz) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(sx, sy, sz)).multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z));
// Aplica a pose do instante T (s) e devolve a fase (índice do texto).
function poseOrgan(kind, parts, T) {
  const P = ORGAN[kind].period, ph = (T % P) / P;
  if (kind === 'beat') {
    const a = ph < 0.14 ? Math.sin(Math.PI * ph / 0.14) : 0, v = ph >= 0.14 && ph < 0.5 ? Math.sin(Math.PI * (ph - 0.14) / 0.36) : 0;
    for (const p of parts) {
      const k = p.role === 'a' ? 1 - 0.1 * a : 1 - 0.08 * v;
      p.mesh.matrix.copy(scaleAt(p.c.x, p.c.y, p.c.z, k, p.role === 'a' ? k : 1 - 0.05 * v, k));
      p.mesh.matrixWorldNeedsUpdate = true;
    }
    return a > 0 ? 0 : v > 0 ? 1 : 2;
  }
  // respiração: sobe e desce suave; os pulmões crescem para baixo (o ápice fica parado) e o diafragma desce ~1,5 cm
  const r = (1 - Math.cos(ph * Math.PI * 2)) / 2;
  for (const p of parts) {
    if (p.role === 'l') p.mesh.matrix.copy(scaleAt(p.c.x, p.top, p.c.z, 1 + 0.035 * r, 1 + 0.07 * r, 1 + 0.04 * r));
    else p.mesh.matrix.makeTranslation(0, -0.15 * r, 0.01 * r);
    p.mesh.matrixWorldNeedsUpdate = true;
  }
  return ph < 0.5 ? 0 : 1;
}
function playMotion(it) {
  stopMotion();
  if (jawAnim) stopJaw();
  if (it.motion.organ) {
    const kind = it.motion.organ;
    motion = { it, organ: kind, parts: organParts(kind), t0: performance.now(), phase: -1 };
    caption.classList.add('on');
    motionBtn.setAttribute('aria-pressed', 'true');
    return;
  }
  const mv = it.motion, meshes = meshesByKey[it.keys[0]] || [];
  const parts = meshes.map(mesh => {
    const info = mv.fixed === 'ring' ? null : muscleAxis(mesh, mv.fixed);
    let arrow = null;
    if (info) {
      const dir = info.fixed.clone().sub(info.moving).normalize();
      arrow = new THREE.ArrowHelper(dir, info.moving.clone().addScaledVector(dir, -0.09), 0.11, 0x1b1d20, 0.04, 0.028);
      arrow.traverse(o => { if (o.material) { o.material.depthTest = false; o.material.transparent = true; } o.renderOrder = 10; });
      mesh.parent.add(arrow);
    }
    mesh.matrixAutoUpdate = false;
    return { mesh, info, arrow, center: mesh.geometry.boundingBox?.getCenter(v3()) || (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox.getCenter(v3())) };
  });
  motion = { it, parts, t0: performance.now() };
  caption.textContent = mv.text;
  caption.classList.add('on');
  motionBtn.setAttribute('aria-pressed', 'true');
}
function stopMotion() {
  if (!motion) return;
  for (const p of motion.parts) { p.mesh.matrix.identity(); p.mesh.matrixAutoUpdate = true; p.arrow?.removeFromParent(); }
  motion = null;
  setJawPose(0, 0, 0);
  caption.classList.remove('on');
  motionBtn.setAttribute('aria-pressed', 'false');
}
function setJawPose(rot, dy, dz) {
  jaw.rotation.x = rot;
  jaw.position.set(PIVOT.x, PIVOT.y - dy, PIVOT.z + dz);
}
function stepMotion(now) {
  if (!motion) return;
  if (motion.organ) {
    const T = (now - motion.t0) / 1000, o = ORGAN[motion.organ];
    if (T > o.period * o.cycles) { stopMotion(); return; }
    const ph = poseOrgan(motion.organ, motion.parts, T);
    if (ph !== motion.phase) { motion.phase = ph; caption.textContent = ORGAN_TEXT[motion.organ][ph]; }
    return;
  }
  const T = (now - motion.t0) / 1000, cycle = 1.8, n = 3;
  if (T > cycle * n) { stopMotion(); return; }
  const ph = (T % cycle) / cycle, p = (1 - Math.cos(ph * Math.PI * 2)) / 2; // 0 → contraído → 0
  const mv = motion.it.motion;
  for (const part of motion.parts) {
    if (part.info) part.mesh.matrix.copy(scaleAlong(part.info.fixed, part.info.ax, 1 - (mv.amount ?? 0.16) * p));
    else part.mesh.matrix.makeTranslation(part.center.x, part.center.y, part.center.z).multiply(new THREE.Matrix4().makeScale(1 - 0.1 * p, 1 - 0.1 * p, 1 - 0.1 * p)).multiply(new THREE.Matrix4().makeTranslation(-part.center.x, -part.center.y, -part.center.z));
    part.mesh.matrixWorldNeedsUpdate = true;
    if (part.arrow) part.arrow.visible = p > 0.08;
  }
  if (mv.jaw === 'close') setJawPose(0.32 * (1 - p), 0.012 * (1 - p), 0.03 * (1 - p));
  else if (mv.jaw === 'protrude') setJawPose(0.05 * p, 0.015 * p, 0.07 * p);
}
const ytBox = $('#ytBox'), ytReal = $('#ytReal'), ytImg = $('#ytImg');
function showYoutube(it) {
  const q = YT[it.id];
  ytBox.hidden = !q;
  if (!q) return;
  ytReal.href = ytUrl(q[0]); ytImg.href = ytUrl(q[1]);
}
const vidBox = $('#vidBox'), vidList = $('#vidList'), fotoBox = $('#fotoBox'), fotoList = $('#fotoList');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function pauseVideos() { for (const v of vidList.querySelectorAll('video')) v.pause(); }
// Vídeos reais da ficha, um embaixo do outro. Só o primeiro que não é cena cirúrgica toca sozinho.
function showVideo(it) {
  pauseVideos();
  vidList.replaceChildren();
  const list = videosFor(it.id);
  vidBox.hidden = !list.length;
  let auto = true;
  for (const [name, note] of list) {
    const c = CLIPS[name], fig = el('div', 'vitem');
    if (c.sensitive) fig.append(el('p', 'vwarn', 'Cena cirúrgica real, com sangue. Toque para assistir.'));
    const v = el('video');
    Object.assign(v, { src: 'assets/video/' + name + '.mp4', muted: true, loop: true, controls: true, playsInline: true, preload: 'metadata' });
    v.setAttribute('playsinline', '');
    if (!c.sensitive) v.poster = 'assets/video/' + name + '.jpg';
    fig.append(v);
    const cap = el('p', 'vcap'); cap.append(el('b', null, 'Vídeo real: '), note); fig.append(cap);
    const cred = el('p', 'vcred', c.credit + ' '); const link = el('a', null, 'Ver a fonte'); link.href = c.page; link.target = '_blank'; link.rel = 'noopener'; cred.append(link); fig.append(cred);
    vidList.append(fig);
    if (auto && !c.sensitive) { auto = false; v.play().catch(() => {}); }
  }
}
// Fotos reais do dente: arcada com o dente circulado dos dois lados, depois as fotos do dente isolado.
function showPhotos(it) {
  fotoList.replaceChildren();
  const p = photosFor(it.id);
  fotoBox.hidden = !p;
  if (!p) return;
  const add = (name, marks) => {
    const f = el('figure', 'foto'), w = el('div', 'fw'), img = el('img');
    img.src = 'assets/fotos/' + name + '.jpg'; img.alt = PHOTO[name]; img.loading = 'lazy';
    w.append(img);
    for (const [x, y] of marks || []) { const m = el('span', 'fmark'); m.style.left = x + '%'; m.style.top = y + '%'; w.append(m); }
    f.append(w, el('figcaption', null, (marks?.length ? 'O dente está circulado nos dois lados. ' : '') + PHOTO[name]));
    fotoList.append(f);
  };
  if (p.arch) add(p.arch, p.marks);
  for (const s of p.singles) add(s);
}

// ---------- Demonstração: as estruturas da aba funcionando juntas ----------
const DEMOS = {
  face: [
    { ids: ['zigomatico_maior', 'zigomatico_menor', 'risorio', 'levantador_angulo'], text: 'Sorriso: zigomáticos maior e menor, risório e levantador do ângulo da boca puxam os cantos da boca para cima e para fora.' },
    { ids: ['frontal'], text: 'Surpresa: o frontal eleva os supercílios e enruga a fronte.' },
    { ids: ['corrugador', 'procero'], text: 'Franzir: o corrugador aproxima os supercílios e o prócero abaixa a pele da glabela.' },
    { ids: ['orbicular_olho'], text: 'Fechar os olhos com força: orbicular do olho.' },
    { ids: ['orbicular_boca', 'bucinador', 'mentual_m'], text: 'Bico e sopro: o orbicular da boca projeta os lábios, o bucinador comprime as bochechas e o mentual eleva o queixo.' },
    { ids: ['depressor', 'depressor_labio'], text: 'Tristeza: os depressores do ângulo da boca e do lábio inferior puxam para baixo.' },
    { ids: ['levantador_labio', 'nasal'], text: 'Desdém: o levantador do lábio superior eleva o lábio e o nasal comprime a narina.' },
  ],
  mast: [
    { ids: ['pterigoideo_lateral'], jaw: 'open', text: 'Abertura: o pterigóideo lateral puxa côndilo e disco para a frente enquanto a boca abre.' },
    { ids: ['masseter', 'temporal', 'pterigoideo_medial'], jaw: 'close', text: 'Fechamento: masseter, temporal e pterigóideo medial elevam a mandíbula.' },
    { ids: ['pterigoideo_lateral', 'pterigoideo_medial'], jaw: 'side', text: 'Lateralidade: os pterigóideos de um lado levam a mandíbula para o lado oposto, na moagem.' },
    { ids: ['masseter', 'temporal', 'pterigoideo_medial'], jaw: 'close', text: 'Novo fechamento: o ciclo mastigatório se repete.' },
  ],
  // ATM vista de lado, com o osso opaco como num crânio real: uma peça por vez, depois o movimento.
  atm: [
    { ids: ['fossa'], ctx: ['eminencia'], noJaw: true, look: [1, -0.7, 0.35], text: 'Fossa mandibular: a cavidade do osso temporal onde o côndilo fica com a boca fechada.' },
    { ids: ['eminencia'], ctx: ['fossa'], noJaw: true, look: [1, -0.7, 0.35], text: 'Eminência articular: a rampa à frente da fossa, por onde o côndilo desliza quando a boca abre muito.' },
    { ids: ['condilo'], ctx: ['fossa', 'eminencia'], look: [1, -0.05, 0.12], text: 'Côndilo: a cabeça da mandíbula, que gira e desliza dentro da articulação.' },
    { ids: ['disco'], ctx: ['condilo', 'fossa', 'eminencia'], look: [1, -0.05, 0.12], text: 'Disco articular: lâmina de fibrocartilagem entre o côndilo e a fossa.' },
    { ids: ['disco'], ctx: ['condilo', 'fossa', 'eminencia'], look: [1, -0.05, 0.12], marks: 'spaces', text: 'O disco divide a articulação em dois espaços: o superior, entre disco e fossa, onde acontece a translação; e o inferior, entre disco e côndilo, onde acontece a rotação.' },
    { ids: ['capsula', 'ligamento'], look: [1, -0.08, 0.3], text: 'Por fora, a cápsula articular envolve a articulação e o ligamento lateral a reforça.' },
    { ids: ['condilo', 'disco'], jaw: 'atmRot', text: 'Abertura, 1ª fase (rotação): o côndilo gira sob o disco, no espaço inferior, nos primeiros cerca de 20 mm.' },
    { ids: ['condilo', 'disco', 'eminencia'], jaw: 'atmTrans', text: 'Abertura, 2ª fase (translação): côndilo e disco deslizam juntos para a frente e para baixo sobre a eminência, no espaço superior.' },
    { ids: ['condilo', 'disco', 'fossa'], jaw: 'atmClose', text: 'Fechamento: o caminho se inverte e côndilo e disco voltam à fossa.' },
  ],
  suturas: [
    { ids: ['su_coronal', 'su_sagital', 'su_lambdoide'], view: { dir: [0.5, 1, -0.35], dist: 5, target: [0, 0.4, -0.1] }, text: 'Calota: coronal (frontal e parietais), sagital (entre os parietais) e lambdoide (occipital e parietais). Bregma e lambda são as antigas fontanelas.' },
    { ids: ['su_escamosa', 'su_pterio', 'su_occipitomastoide'], view: { dir: [1, 0.15, 0.1], dist: 4.6, target: [0, 0.05, -0.1] }, text: 'Lateral: escamosa (temporal sobre o parietal), ptério (encontro de frontal, parietal, esfenoide e temporal, sobre a artéria meníngea média) e occipitomastóidea.' },
    { ids: ['su_frontozigomatica', 'su_zigomaticomaxilar', 'su_temporozigomatica'], view: { dir: [0.85, 0.05, 0.75], dist: 3.6, target: [0.25, -0.05, 0.3] }, text: 'Zigomático: preso ao frontal, à maxila e ao temporal; nas fraturas do complexo zigomático, ele se solta nessas suturas.' },
    { ids: ['su_frontonasal', 'su_internasal'], view: { dir: [0.3, 0.1, 1], dist: 3.2, target: [0, 0.05, 0.6] }, text: 'Nariz: frontonasal (com o násio, ponto da cefalometria) e internasal.' },
    { ids: ['su_palatina_mediana', 'su_palatina_transversa'], view: { dir: [0.2, -1, 0.3], dist: 3, target: [0, -0.35, 0.35] }, text: 'Palato duro, visto de baixo: palatina mediana (aberta na expansão rápida da maxila) e palatina transversa (junto ao forame palatino maior).' },
  ],
  lingua: [
    { ids: ['lingua'], bone: 0.3, view: { dir: [0.8, 0.2, 0.7], dist: 2.3, target: [0.02, -0.72, 0.3] }, text: 'Língua: músculo coberto de mucosa, com papilas e botões gustativos; movida pelo hipoglosso (XII) e sentida pelo lingual (V3), corda do tímpano (VII) e glossofaríngeo (IX).' },
    { ids: ['genioglosso'], bone: 0.3, view: { dir: [1, 0.05, 0.35], dist: 2.3, target: [0.05, -0.74, 0.34] }, text: 'Genioglosso: do mento ao dorso da língua, em leque; põe a língua para fora e impede que ela caia para trás.' },
    { ids: ['hioglosso'], bone: 0.3, view: { dir: [1, -0.1, 0.25], dist: 2.3, target: [0.1, -0.78, 0.2] }, text: 'Hioglosso: do hioide às bordas da língua; abaixa e retrai a língua.' },
    { ids: ['estiloglosso', 'palatoglosso'], bone: 0.3, view: { dir: [1, 0.1, 0.35], dist: 2.7, target: [0.2, -0.55, 0.08] }, text: 'Estiloglosso (do processo estiloide, puxa a língua para trás e para cima) e palatoglosso (do palato mole, eleva a raiz e fecha a passagem para a orofaringe; inervado pelo vago).' },
    { ids: ['long_sup', 'long_inf', 'transverso', 'vertical'], bone: 0.3, view: { dir: [0.55, 0.45, 0.8], dist: 2.3, target: [0, -0.62, 0.36] }, text: 'Intrínsecos, dentro da própria língua: longitudinais superior e inferior (encurtam e curvam), transverso (estreita e alonga) e vertical (achata e alarga).' },
    { ids: ['parotida', 'ducto_parotideo'], bone: 0.3, view: { dir: [1, 0.05, 0.45], dist: 3, target: [0.48, -0.4, 0.15] }, text: 'Parótida: a maior glândula salivar, à frente da orelha; seu ducto cruza o masseter e se abre em frente ao 2º molar superior.' },
    { ids: ['submandibular', 'ducto_submandibular'], bone: 0.3, view: { dir: [0.9, -0.4, 0.45], dist: 2.5, target: [0.18, -0.76, 0.3] }, text: 'Submandibular: abaixo da mandíbula; produz a maior parte da saliva em repouso e se abre ao lado do frênulo da língua.' },
    { ids: ['sublingual'], bone: 0.3, view: { dir: [0.45, 0.65, 0.7], dist: 2.3, target: [0.08, -0.76, 0.48] }, text: 'Sublingual: no soalho da boca, sob a língua; saliva mucosa por vários ductos pequenos.' },
  ],
  dentes: [
    { ids: ['dente_ic_sup', 'dente_il_sup', 'dente_ic_inf', 'dente_il_inf'], jaw: 'ajar', view: { dir: [0.25, 0.02, 1], dist: 2.1, target: [0, -0.56, 0.6] }, text: 'Incisivos (8): bordas retas para cortar os alimentos; uma raiz cada.' },
    { ids: ['dente_c_sup', 'dente_c_inf'], jaw: 'ajar', view: { dir: [0.75, 0.02, 1], dist: 2.2, target: [0.12, -0.56, 0.52] }, text: 'Caninos (4): uma cúspide pontiaguda para perfurar e rasgar; têm a raiz mais longa e guiam a mandíbula nos movimentos laterais.' },
    { ids: ['dente_pm1_sup', 'dente_pm2_sup', 'dente_pm1_inf', 'dente_pm2_inf'], jaw: 'ajar', view: { dir: [1, 0.02, 0.6], dist: 2.2, target: [0.18, -0.56, 0.42] }, text: 'Pré-molares (8): duas cúspides; rasgam e começam a triturar. Nascem no lugar dos molares de leite.' },
    { ids: ['dente_m1_sup', 'dente_m2_sup', 'dente_m1_inf', 'dente_m2_inf'], jaw: 'ajar', view: { dir: [1, 0.02, 0.25], dist: 2.3, target: [0.22, -0.56, 0.3] }, text: 'Molares (8 aqui, 12 com os sisos): várias cúspides e raízes; trituram e moem.' },
    { ids: ['dente_inervacao'], jaw: 'ajar', bone: 0.25, labels: false, nerves: ['v2', 'alveolar_inferior', 'mentual_n'], view: { dir: [1, 0.08, 0.45], dist: 3.4, target: [0.15, -0.3, 0.15] }, text: 'Inervação: os dentes superiores recebem os alveolares superiores, ramos do nervo maxilar (V2); os inferiores, o alveolar inferior, ramo do mandibular (V3), que corre dentro da mandíbula e termina no mentual e no incisivo.' },
    { ids: ['dente_partes'], jaw: 'ajar', bone: 0.3, labels: false, view: { dir: [0.5, -0.05, 1], dist: 3.1, target: [0, -0.52, 0.42] }, text: 'Com o osso translúcido aparecem as raízes dentro dos alvéolos: a coroa fica na boca e a raiz, presa no osso.' },
  ],
  trig: [
    { ids: ['ganglio'], bone: 0.25, text: 'Gânglio trigeminal: dele partem os nervos oftálmico (V1), maxilar (V2) e mandibular (V3).' },
    { ids: ['v1'], bone: 0.25, text: 'V1, oftálmico: fronte, pálpebra superior, córnea e dorso do nariz.' },
    { ids: ['v2'], bone: 0.25, text: 'V2, maxilar: dentes e gengiva superiores, palato, bochecha e lábio superior.' },
    { ids: ['v3'], bone: 0.25, text: 'V3, mandibular: dentes inferiores, língua, lábio inferior e os músculos da mastigação.' },
    { ids: ['alveolar_inferior', 'mentual_n'], bone: 0.25, text: 'Alveolar inferior e mentual: o alvo do bloqueio mandibular.' },
    { ids: ['lingual', 'bucal'], bone: 0.25, text: 'Lingual (língua e gengiva lingual) e bucal (bochecha e gengiva vestibular dos molares).' },
  ],
  supra: [
    { ids: ['hioide'], text: 'O hioide fica suspenso no pescoço, sem articular com outro osso; os supra-hióideos o ligam à mandíbula e ao crânio.' },
    { ids: ['digastrico_ant', 'digastrico_post', 'digastrico_tendao'], text: 'Digástrico: dois ventres unidos por um tendão preso ao hioide. Abaixa a mandíbula ou eleva o hioide.' },
    { ids: ['estilo_hioideo'], text: 'Estilo-hióideo: do processo estiloide ao hioide, que eleva e puxa para trás ao engolir.' },
    { ids: ['milo_hioideo'], text: 'Milo-hióideo: o soalho da boca; eleva a língua no início da deglutição.' },
    { ids: ['genio_hioideo'], text: 'Gênio-hióideo: do mento ao hioide, puxa o hioide para a frente e alarga a faringe.' },
  ],
  art: [
    { ids: ['a_carotida_comum'], bone: 0.25, text: 'Carótida comum: sobe no pescoço e se divide em externa e interna na altura da cartilagem tireóidea.' },
    { ids: ['a_carotida_externa', 'a_faringea_asc', 'a_occipital'], bone: 0.25, text: 'Carótida externa e seus ramos para a faringe e a nuca (faríngea ascendente e occipital).' },
    { ids: ['a_facial'], bone: 0.25, text: 'Facial: contorna a base da mandíbula à frente do masseter e sobe pela face até o canto do olho.' },
    { ids: ['a_temporal_sup', 'a_maxilar'], bone: 0.25, text: 'Ramos terminais da externa: temporal superficial (têmpora e couro cabeludo) e maxilar (dentes, mastigação, palato, nariz).' },
    { ids: ['a_alveolar_inf'], bone: 0.25, text: 'Alveolar inferior: ramo da maxilar que percorre o canal mandibular e irriga os dentes inferiores.' },
    { ids: ['a_carotida_interna', 'a_oftalmica'], bone: 0.25, text: 'Carótida interna: sem ramos no pescoço, entra no crânio e irriga o encéfalo; dá a oftálmica para a órbita.' },
  ],
};
Object.assign(DEMOS, {
  resp: [
    { ids: ['cav_nasal'], bone: 0.25, view: { dir: [0.9, 0.1, 0.6], dist: 2.8, target: [0, -0.1, 0.5] }, text: 'Inspiração: o ar entra pela cavidade nasal, onde é filtrado, aquecido e umedecido.' },
    { ids: ['faringe', 'laringe_r'], bone: 0.25, view: { dir: [1, 0.05, 0.4], dist: 3.4, target: [0, -0.6, 0.15] }, text: 'Desce pela faringe (caminho comum com o alimento) e passa pela laringe, entre as pregas vocais.' },
    { ids: ['traqueia', 'bronquios'], bone: 0.25, view: { dir: [0.4, 0.1, 1], dist: 4.4, target: [0.1, -2.2, -0.3] }, text: 'A traqueia leva o ar até a carina, onde se divide nos brônquios principais; o direito é mais vertical.' },
    { ids: ['pulmao_dir', 'pulmao_esq'], anim: 'breath', bone: 0.25, view: { dir: [0.4, 0.1, 1], dist: 7, target: [0, -2.8, 0] }, text: 'Nos pulmões (três lobos à direita, dois à esquerda), os alvéolos trocam oxigênio por gás carbônico.' },
    { ids: ['diafragma'], anim: 'breath', bone: 0.25, view: { dir: [0.6, 0.25, 1], dist: 7, target: [0, -4.2, 0] }, text: 'O diafragma contrai e desce: o tórax aumenta e o ar entra. Ao relaxar, sobe e o ar sai.' },
  ],
  cardio: [
    { ids: ['cavas'], bone: 0.25, view: { dir: [-0.5, 0.1, 1], dist: 7, target: [0, -3.2, 0] }, text: 'O sangue venoso do corpo chega pelas veias cavas superior e inferior (em azul).' },
    { ids: ['atrio_dir', 'ventr_dir'], anim: 'beat', bone: 0.25, view: { dir: [-0.2, 0.1, 1], dist: 3.2, target: [0.1, -2.9, 0.2] }, text: 'Entra no átrio direito e passa pela tricúspide ao ventrículo direito.' },
    { ids: ['tronco_pulm'], bone: 0.25, view: { dir: [0.2, 0.3, 1], dist: 3.4, target: [0.2, -2.6, 0] }, text: 'O ventrículo direito o bombeia pelo tronco pulmonar até os pulmões, onde recebe oxigênio.' },
    { ids: ['veias_pulm', 'atrio_esq'], bone: 0.25, view: { dir: [0.2, 0.2, -1], dist: 3.4, target: [0.1, -2.7, -0.2] }, text: 'Volta oxigenado pelas veias pulmonares ao átrio esquerdo, atrás do coração.' },
    { ids: ['ventr_esq', 'valva_aortica'], anim: 'beat', bone: 0.25, view: { dir: [0.9, 0.1, 0.5], dist: 3.2, target: [0.35, -2.9, 0.1] }, text: 'Passa pela mitral ao ventrículo esquerdo, que o empurra pela valva aórtica.' },
    { ids: ['aorta', 'coronarias'], bone: 0.25, view: { dir: [0.8, 0.1, 0.6], dist: 7, target: [0.1, -3.2, 0] }, text: 'A aorta distribui o sangue para o corpo; os primeiros ramos, as coronárias, irrigam o próprio coração.' },
  ],
  nervoso: [
    { ids: ['lobo_frontal', 'lobo_parietal', 'lobo_temporal', 'lobo_occipital'], bone: 0.12, view: { dir: [1, 0.3, 0.4], dist: 3.6, target: [0, 0.55, -0.2] }, text: 'Cérebro: lobos frontal (movimento, decisão), parietal (sensibilidade), temporal (audição, memória) e occipital (visão).' },
    { ids: ['insula', 'diencefalo'], bone: 0.12, view: { dir: [1, 0.2, 0.3], dist: 2.8, target: [0, 0.45, -0.15] }, text: 'Por dentro: a ínsula (paladar) e o diencéfalo, cujo tálamo retransmite as sensações, inclusive a dor de dente.' },
    { ids: ['tronco_encef', 'cerebelo'], bone: 0.12, view: { dir: [1, 0.05, -0.3], dist: 3, target: [0, 0, -0.5] }, text: 'Tronco encefálico, com os núcleos do trigêmeo e de outros nervos cranianos, e cerebelo, que coordena os movimentos.' },
    { ids: ['medula'], bone: 0.2, view: { dir: [1, 0.05, 0.3], dist: 10, target: [0, -3.5, -0.6] }, text: 'A medula espinal desce no canal vertebral e solta os nervos espinais.' },
    { ids: ['nervo_vago', 'simpatico'], bone: 0.2, view: { dir: [1, 0.05, 0.6], dist: 7, target: [0, -2.2, -0.2] }, text: 'Sistema autônomo: o vago (parassimpático) freia o coração; o tronco simpático o acelera, como a adrenalina do anestésico.' },
    { ids: ['plexo_braq', 'intercostais'], bone: 0.25, view: { dir: [0.6, 0.1, 1], dist: 8, target: [0, -3, 0] }, text: 'Nervos periféricos: o plexo braquial vai para os braços e os intercostais correm sob as costelas.' },
  ],
  repro: [
    { ids: ['pelve'], bone: 0.3, view: { dir: [0.5, 0.2, 1], dist: 5, target: [0, -7.2, 0] }, text: 'A pelve abriga a bexiga e os órgãos reprodutores. O modelo 3D é masculino.' },
    { ids: ['testiculo', 'epididimo'], bone: 0.3, view: { dir: [0.5, 0, 1], dist: 2.4, target: [0, -8.35, 0.35] }, text: 'Os testículos produzem os espermatozoides, que amadurecem no epidídimo.' },
    { ids: ['ducto_def'], bone: 0.3, view: { dir: [1, 0.1, 0.5], dist: 3.6, target: [0, -7.7, 0] }, text: 'O ducto deferente sobe pelo canal inguinal e contorna a bexiga por trás.' },
    { ids: ['gl_seminal', 'prostata'], bone: 0.3, view: { dir: [0.4, 0.2, -1], dist: 2.6, target: [0, -7.45, -0.4] }, text: 'As glândulas seminais e a próstata acrescentam o líquido seminal.' },
    { ids: ['uretra', 'penis', 'bexiga'], bone: 0.3, view: { dir: [1, 0.1, 0.5], dist: 3.4, target: [0, -7.8, 0.1] }, text: 'A uretra atravessa a próstata e o pênis, levando a urina da bexiga e o sêmen.' },
  ],
});
DEMOS.all = [...DEMOS.face, ...DEMOS.mast];
// Cada passo dura o tempo de ler o texto (entre 3,2 e 8 s).
const stepDur = st => clamp(st.text.length / 22, 3.2, 8);
let demo = null;
function demoButton() { return `<button class="play" id="demo" aria-pressed="${!!demo}">${PLAY_ICON}${demo ? 'Parar a demonstração' : 'Demonstração'}</button>`; }
// custom: passos de um vídeo; after: item cuja ficha reabre no fim.
function startDemo(custom, after) {
  stopMotion(); if (jawAnim) stopJaw();
  if (state.sel) deselect();
  const steps = custom || DEMOS[state.cat] || [];
  if (!steps.length) return;
  demo = { steps, i: -1, t0: 0, after };
  hint.classList.add('off');
  if (state.cat === 'atm') {
    // Só a articulação do lado da câmera, de perto e um pouco de baixo, com o crânio quase transparente.
    const s = camera.position.x < 0 ? -1 : 1, c = A.condyles[s];
    demo.atm = { s };
    flyTo({ dir: [s, -0.12, 0.18], dist: 1.2, target: [c.x, c.y - 0.04, c.z + 0.06], abs: true });
  } else flyTo(CAT[state.cat].view);
  renderList();
  nextDemoStep(performance.now() + (reduce ? 0 : 500));
}
function nextDemoStep(now) {
  clearDemoParts();
  demo.i++;
  if (demo.i >= demo.steps.length) { const after = demo.after; stopDemo(); if (after) select(after); return; }
  const st = demo.steps[demo.i], items = st.ids.map(id => ITEMS.find(i => i.id === id)).filter(Boolean);
  demo.active = new Set(items.flatMap(i => i.keys));
  // ATM com o osso opaco, como num crânio real. Nos passos da fossa e da eminência a mandíbula sai de cena,
  // para a cavidade aparecer vista de baixo.
  demo.bone = st.bone ?? 1;
  jawIn.visible = !st.noJaw;
  discGroup.visible = jawIn.visible;
  demo.dim = demo.atm ? 0.15 : 0.22;
  // Peças de referência do passo (na ATM, por padrão côndilo, fossa, eminência e disco).
  demo.ctx = new Set(st.ctx || (demo.atm ? ATM_CTX : []));
  demo.nerves = new Set(st.nerves || []);
  if (demo.atm && st.look) {
    const c = A.condyles[demo.atm.s], [x, y, z] = st.look;
    flyTo({ dir: [x * demo.atm.s, y, z], dist: 0.95, target: [c.x, c.y + (y < -0.3 ? 0.01 : -0.06), c.z + 0.05], abs: true });
  }
  demo.t0 = now;
  demo.dur = stepDur(st);
  demo.jaw0 = jaw.rotation.x;
  if (st.view) flyTo(st.view);
  setDemoLabels([
    ...(st.labels === false ? [] : items.map(i => ({ text: i.name, color: TINTS[i.keys[0]] || colorFor(i.keys[0]), get: () => anchorWorld(i) }))),
    ...(st.marks === 'spaces' ? spaceMarks() : []),
    ...nerveLabels(st.nerves || []),
  ]);
  demo.organ = st.anim || null;
  demo.parts = st.anim ? organParts(st.anim) : items.filter(i => i.motion && !i.motion.organ).flatMap(i => (meshesByKey[i.keys[0]] || []).map(mesh => {
    mesh.geometry.boundingBox || mesh.geometry.computeBoundingBox();
    mesh.matrixAutoUpdate = false;
    return { mesh, mv: i.motion, info: i.motion.fixed === 'ring' ? null : muscleAxis(mesh, i.motion.fixed), center: mesh.geometry.boundingBox.getCenter(v3()) };
  }));
  caption.textContent = `${demo.i + 1}/${demo.steps.length} · ${st.text}`;
  caption.classList.add('on');
  applyTargets();
}
// Na aba ATM, só a articulação do lado da câmera: na vista lateral a do outro lado fica atrás e embaralha.
const ATM_KEYS = [...new Set(ITEMS.filter(i => i.cat === 'atm').flatMap(i => i.keys))];
function stepAtmSide() {
  const near = state.cat === 'atm' && Math.abs(camera.position.x) > 0.6 ? Math.sign(camera.position.x) : 0;
  for (const k of ATM_KEYS) for (const m of meshesByKey[k] || []) m.visible = !near || m.userData.side === near;
}
// Pontos dos dois espaços da ATM: logo acima e logo abaixo do disco, no lado do corte.
function spaceMarks() {
  const m = meshesByKey.disco.find(x => x.userData.side === demo.atm.s), box = new THREE.Box3();
  const at = dy => () => { box.setFromObject(m); const c = box.getCenter(v3()); return v3(c.x, dy > 0 ? box.max.y + 0.012 : box.min.y - 0.012, c.z); };
  return [{ text: 'Espaço superior', color: COLORS.fossa, get: at(1) }, { text: 'Espaço inferior', color: COLORS.condilo, get: at(-1) }];
}

// ---------- Nomes: o nome de cada estrutura visível da aba, ligado a ela por uma linha ----------
const namesBtn = $('#names');
// Desligado por padrão: com todos os nomes de uma vez, a frente do crânio ficava poluída. Ligado, mostra só os
// mais à frente e sem se sobrepor (ver stepDemoLabels); passar o mouse sobre uma peça também mostra o nome.
let namesOn = localStorage.getItem('atlas-nomes-2') === '1';
namesBtn.setAttribute('aria-pressed', namesOn);
function tabNames() {
  if (!namesOn || state.cat === 'all') return [];
  const seen = new Set();
  return currentItems().filter(it => {
    const k = it.keys[0], m = mats[k];
    if (!m || !anchors[it.id] || seen.has(k) || m.userData.op < 0.25) return false;
    seen.add(k);
    return true;
  }).map(it => ({ text: it.name, color: TINTS[it.keys[0]] || colorFor(it.keys[0]), get: () => anchorWorld(it), small: true }));
}
// Sem ficha aberta nem demonstração, mostra (ou tira) os nomes da aba.
function refreshNames() { if (!demo && !state.sel) setDemoLabels(tabNames()); }
namesBtn.addEventListener('click', () => {
  namesOn = !namesOn;
  localStorage.setItem('atlas-nomes-2', namesOn ? '1' : '0');
  namesBtn.setAttribute('aria-pressed', namesOn);
  refreshNames();
});

// Rótulos dos nervos (itens da aba Trigêmeo) que inervam um dente.
const nerveLabels = ks => ks.map(k => ITEMS.find(i => i.cat === 'trig' && i.keys[0] === k)).filter(Boolean)
  .map(i => ({ text: i.name, color: COLORS.nerve, get: () => anchorWorld(i) }));

// ---------- Rótulos da demonstração: o nome de cada estrutura da vez, ligado a ela por uma linha ----------
const dlabels = $('#dlabels'), dlines = $('#dlines');
let dlab = [];
let namesStill = 0;
const NAMES_MAX = phone ? 6 : 9;
function setDemoLabels(list) {
  dlabels.replaceChildren(); dlines.replaceChildren();
  namesStill = 0;
  const NS = 'http://www.w3.org/2000/svg';
  dlab = list.map(l => {
    const el = document.createElement('div');
    el.className = l.small ? 'dlabel sm' : 'dlabel';
    el.innerHTML = `<i style="background:${l.color}"></i>`;
    el.append(l.text);
    dlabels.append(el);
    const ln = document.createElementNS(NS, 'line'), dt = document.createElementNS(NS, 'circle');
    dt.setAttribute('r', 3.5); dt.style.fill = l.color;
    dlines.append(ln, dt);
    return { ...l, el, ln, dt, w: el.offsetWidth, h: el.offsetHeight };
  });
  // Nomes da aba começam escondidos até serem posicionados (sem piscar no canto da tela).
  const rest = !!list[0]?.small;
  dlabels.classList.toggle('rest', rest); dlines.classList.toggle('rest', rest);
}
// drew: o quadro foi redesenhado; moving: a câmera ou o modelo estão se mexendo.
function stepDemoLabels(drew, moving) {
  if (!dlab.length) return;
  const names = dlab[0].small;
  if (names) {
    // Nomes da aba: somem enquanto o modelo gira e voltam quando ele para. Menos poluição na frente do crânio
    // e nenhum trabalho de página a cada quadro (antes, 16 rótulos eram reposicionados o tempo todo).
    if (moving) { if (namesStill) { namesStill = 0; dlabels.classList.add('rest'); dlines.classList.add('rest'); } return; }
    if (++namesStill !== 3) return; // posiciona uma vez, logo depois de parar
  } else if (!drew) return;
  const w = viewer.clientWidth, h = viewer.clientHeight, cx = w / 2;
  const bottom = h - (caption.classList.contains('on') ? caption.offsetHeight + 18 : 10);
  let pts = dlab.map(l => {
    const q = l.get(), d = q.distanceToSquared(camera.position), p = q.project(camera);
    // Com uma ficha aberta, os rótulos vão para o lado oposto ao da etiqueta da estrutura selecionada.
    const x = ((p.x + 1) / 2) * w;
    return { l, x, y: ((1 - p.y) / 2) * h, d, z: p.z, side: state.sel && !demo ? -side : x >= cx ? 1 : -1 };
  });
  if (names) {
    // Só os mais próximos da câmera, dentro da tela e afastados uns dos outros (no máximo NAMES_MAX).
    const keep = [];
    for (const p of pts.filter(p => p.z < 1 && p.x > 12 && p.x < w - 12 && p.y > 56 && p.y < bottom).sort((a, b) => a.d - b.d)) {
      if (keep.length >= NAMES_MAX) break;
      if (keep.every(k => Math.hypot(k.x - p.x, k.y - p.y) > 34)) keep.push(p);
    }
    const on = new Set(keep);
    for (const p of pts) { const show = on.has(p); p.l.el.style.display = p.l.ln.style.display = p.l.dt.style.display = show ? '' : 'none'; }
    pts = keep;
  }
  // Largura medida de novo se o rótulo nasceu com o atlas escondido (aí ela sai 0 e o rótulo vazaria da tela).
  for (const p of pts) if (!p.l.w) { p.l.w = p.l.el.offsetWidth; p.l.h = p.l.el.offsetHeight; }
  // Rótulo que não cabe do seu lado (tela estreita, ponto perto da borda) vai para o outro, em vez de ser cortado.
  for (const p of pts) {
    const fitsR = p.x + 44 + p.l.w <= w - 8, fitsL = p.x - 44 - p.l.w >= 8;
    if (p.side > 0 && !fitsR && fitsL) p.side = -1; else if (p.side < 0 && !fitsL && fitsR) p.side = 1;
  }
  // De cada lado, os rótulos descem em fila, sem se sobrepor.
  for (const side of [-1, 1]) {
    const g = pts.filter(p => p.side === side).sort((a, b) => a.y - b.y);
    let next = 64; // abaixo dos botões Nomes, Vista, Corte e Pele
    for (const p of g) { p.ly = Math.max(p.y - 34, next); next = p.ly + p.l.h + 6; }
    const over = next - 6 - bottom;
    if (over > 0) for (const p of g) p.ly -= over;
  }
  for (const p of pts) {
    const { l } = p;
    const lx = clamp(p.side > 0 ? p.x + 44 : p.x - 44 - l.w, 8, w - l.w - 8);
    l.el.style.transform = `translate(${lx}px, ${p.ly}px)`;
    const ex = p.side > 0 ? lx : lx + l.w, ey = p.ly + l.h / 2;
    l.ln.setAttribute('x1', ex); l.ln.setAttribute('y1', ey); l.ln.setAttribute('x2', p.x); l.ln.setAttribute('y2', p.y);
    l.dt.setAttribute('cx', p.x); l.dt.setAttribute('cy', p.y);
  }
  if (names) { dlabels.classList.remove('rest'); dlines.classList.remove('rest'); }
}

function clearDemoParts() {
  for (const p of demo?.parts || []) { p.mesh.matrix.identity(); p.mesh.matrixAutoUpdate = true; }
  if (demo) demo.parts = [];
}
function stopDemo() {
  if (!demo) return;
  clearDemoParts();
  setDemoLabels([]);
  demo = null;
  jawIn.visible = discGroup.visible = true;
  jaw.rotation.set(0, 0, 0);
  setJaw(0);
  caption.classList.remove('on');
  applyTargets();
  refreshNames();
  renderList();
}
function stepDemo(now) {
  if (!demo || now < demo.t0) return;
  const t = (now - demo.t0) / 1000;
  if (t >= demo.dur) { nextDemoStep(now); return; }
  const u = t / demo.dur, pulse = (1 - Math.cos(u * Math.PI * 2)) / 2, ramp = easeInOut(Math.min(1, u * 1.4));
  if (demo.organ) { poseOrgan(demo.organ, demo.parts, t); return; }
  for (const p of demo.parts) {
    if (p.info) p.mesh.matrix.copy(scaleAlong(p.info.fixed, p.info.ax, 1 - (p.mv.amount ?? 0.16) * pulse));
    else p.mesh.matrix.makeTranslation(p.center.x, p.center.y, p.center.z).multiply(new THREE.Matrix4().makeScale(1 - 0.1 * pulse, 1 - 0.1 * pulse, 1 - 0.1 * pulse)).multiply(new THREE.Matrix4().makeTranslation(-p.center.x, -p.center.y, -p.center.z));
    p.mesh.matrixWorldNeedsUpdate = true;
  }
  const mode = demo.steps[demo.i].jaw;
  jaw.rotation.y = 0;
  if (mode === 'open') setJawPose(0.32 * ramp, 0.012 * ramp, 0.03 * ramp);
  else if (mode === 'close') setJawPose(0.32 * (1 - ramp), 0.012 * (1 - ramp), 0.03 * (1 - ramp));
  else if (mode === 'side') { setJawPose(0.06, 0.004, 0.01); jaw.rotation.y = 0.07 * Math.sin(u * Math.PI); }
  else if (mode === 'atmOpen') setJaw(ramp);
  else if (mode === 'atmRot') setJaw(0.4 * ramp);
  else if (mode === 'atmTrans') setJaw(0.4 + 0.6 * ramp);
  else if (mode === 'atmClose') setJaw(1 - ramp);
  else if (mode === 'ajar') { const r = lerp(demo.jaw0, 0.13, ramp); setJawPose(r, 0.004 * r / 0.13, 0.012 * r / 0.13); }
}

motionBtn.addEventListener('click', () => { if (motion) stopMotion(); else if (state.sel?.motion) playMotion(state.sel); });

$('#skin').addEventListener('click', e => { skinOn = !skinOn; e.currentTarget.setAttribute('aria-pressed', skinOn); applyTargets(); });

function fillSheet(it) {
  const pl = plateFor(it);
  // Aba sem prancha (dentes): esconde o quadro.
  plateFig.hidden = !pl;
  if (pl) {
    plateImg.src = 'assets/gray/' + pl + '.png';
    plateImg.alt = PLATES[pl];
    $('#plateCap').textContent = `${PLATES[pl]}. Gray's Anatomy (1918), prancha ${pl.slice(4)}, domínio público.`;
  }
  clearTimeout(ovTimer);
  ovTimer = setTimeout(() => renderOverview(it), reduce ? 60 : 700);
  $('#sTitle').textContent = it.name;
  $('#sAlt').textContent = it.alt || CAT[it.cat].name;
  $('#sRows').innerHTML = it.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  $('#sBody').scrollTop = 0;
  noteEl.value = notes[it.id] || '';
  nstatus.textContent = '';
  const items = currentItems();
  $('#count').textContent = `${items.indexOf(it) + 1} de ${items.length}`;
}
function select(it) {
  if (!it) return;
  if (it.cat !== state.cat && state.cat !== 'all') setCat(it.cat, false);
  accent = new THREE.Color(CAT[it.cat].accent);
  sheet.style.setProperty('--accent', CAT[it.cat].accent);
  if (jawAnim) stopJaw();
  stopMotion();
  if (demo) stopDemo();
  state.sel = it;
  // Fossa: a mandíbula sai de cena para a cavidade aparecer, vista de baixo.
  jawIn.visible = !it.noJaw;
  discGroup.visible = jawIn.visible;
  motionBtn.hidden = !it.motion;
  showPhotos(it);
  showVideo(it);
  showYoutube(it);
  for (const b of list.querySelectorAll('.chip')) b.setAttribute('aria-pressed', b.dataset.id === it.id);
  fillSheet(it);
  sheet.setAttribute('data-open', '');
  sheet.setAttribute('aria-hidden', 'false');
  hint.classList.add('off');
  applyTargets();
  if (cutState.on) focusCut(it); else flyTo(viewFor(it));
  showCallout(it);
  setDemoLabels(nerveLabels(it.nerves || []));
}
function closeSheet() { sheet.removeAttribute('data-open'); sheet.setAttribute('aria-hidden', 'true'); }
function deselect() {
  stopMotion();
  pauseVideos();
  state.sel = null;
  jawIn.visible = discGroup.visible = true;
  closeSheet();
  hideCallout();
  for (const b of list.querySelectorAll('.chip')) b.setAttribute('aria-pressed', 'false');
  applyTargets();
  refreshNames();
}
function step(d) {
  if (!state.sel) return;
  const items = currentItems();
  select(items[(items.indexOf(state.sel) + d + items.length) % items.length]);
  list.querySelector(`[data-id="${state.sel.id}"]`)?.scrollIntoView({ block: 'nearest' });
}

tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.cat !== state.cat) setCat(b.dataset.cat); });
list.addEventListener('click', e => {
  if (e.target.closest('#demo')) return demo ? stopDemo() : startDemo();
  const b = e.target.closest('.chip');
  if (b) select(ITEMS.find(i => i.id === b.dataset.id));
});
$('#close').addEventListener('click', deselect);
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));
$('#reset').addEventListener('click', () => { deselect(); if (jawAnim) stopJaw(); flyTo(CAT[state.cat].view); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !lightbox.hidden) { lightbox.hidden = true; return; }
  if (e.key === 'Escape' && state.sel) deselect();
  if (sheetOpen() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.target.closest?.('input, textarea')) step(e.key === 'ArrowRight' ? 1 : -1);
});

// Toque direto no modelo.
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let down = null;
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
// Peça sob um ponto da tela (ou null). Ossos opacos tampam o que está atrás deles.
function pickAt(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const cands = pickables.filter(m => m.visible && m.material.visible && m.material.opacity > 0.05 && inCat(m.userData.key));
  const occl = boneMat.opacity > 0.9 ? boneMeshes.filter(m => m.visible) : [];
  return ray.intersectObjects([...cands, ...occl], false).find(h => !isCut(h.point)) || null;
}
// Distância na tela (px) do ponto tocado até a estrutura. Nervos, artérias e suturas têm 1 a 2 px no celular:
// sem essa folga o dedo quase nunca acerta. Ignora o que fica bem atrás da superfície tocada.
const gapW = new THREE.Vector3(), gapP = new THREE.Vector3();
function screenGap(it, cx, cy, hit) {
  const r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
  const maxD = hit ? hit.distance * 1.05 : Infinity;
  let best = Infinity;
  for (const k of it.keys) for (const m of meshesByKey[k] || []) {
    if (!m.visible || !m.material.visible) continue;
    const pos = m.geometry.attributes.position, stepV = Math.max(1, Math.floor(pos.count / 30000));
    for (let i = 0; i < pos.count; i += stepV) {
      gapW.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      if (isCut(gapW) || camera.position.distanceTo(gapW) > maxD) continue;
      gapP.copy(gapW).project(camera);
      if (gapP.z > 1) continue;
      const d = Math.hypot(((gapP.x + 1) / 2) * r.width - x, ((1 - gapP.y) / 2) * r.height - y);
      if (d < best) best = d;
    }
  }
  return best;
}
canvas.addEventListener('pointerup', e => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
  down = null;
  if (moved > (e.pointerType === 'mouse' ? 6 : 12)) return; // o dedo treme mais que o mouse
  const hit = pickAt(e.clientX, e.clientY), key = hit?.object.userData.key;
  if (loc) {
    const it = loc.phase === 'ask' && loc.qs[loc.i];
    if (it && !(key && it.keys.includes(key))) {
      // Folga maior quando o toque caiu no vazio; menor quando caiu em outra estrutura (para não dar acerto de graça ao vizinho).
      const tol = (key && keyItem[key] ? 14 : 28) * (e.pointerType === 'mouse' ? 0.6 : 1);
      if (screenGap(it, e.clientX, e.clientY, hit) <= tol) { locPick(it.keys[0]); return; }
    }
    locPick(key && keyItem[key] ? key : null);
    return;
  }
  if (key) select(keyItem[key]);
  else if (!hit && state.sel) deselect();
});

// Nome da peça sob o mouse (só no computador, fora do simulado). Busca no máximo a cada 90 ms, com o mouse parado.
const htip = $('#htip');
let hoverT = 0, hoverXY = null, hoverKey = null;
function hideTip() { htip.classList.remove('on'); hoverKey = null; }
function hoverPick() {
  hoverT = 0;
  if (!hoverXY || loc || demo || down) return hideTip();
  const hit = pickAt(hoverXY[0], hoverXY[1]), key = hit?.object.userData.key, it = key && keyItem[key];
  if (!it) return hideTip();
  if (key !== hoverKey) { htip.textContent = it.name; hoverKey = key; }
  const r = viewer.getBoundingClientRect();
  const x = Math.min(hoverXY[0] - r.left + 14, r.width - htip.offsetWidth - 8), y = hoverXY[1] - r.top + 16;
  htip.style.transform = `translate(${x}px, ${y}px)`;
  htip.classList.add('on');
}
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  canvas.addEventListener('pointermove', e => {
    if (e.buttons) { hoverXY = null; hideTip(); return; }
    hoverXY = [e.clientX, e.clientY];
    htip.classList.remove('on');
    clearTimeout(hoverT); hoverT = setTimeout(hoverPick, 90);
  });
  canvas.addEventListener('pointerleave', () => { hoverXY = null; clearTimeout(hoverT); hideTip(); });
  canvas.addEventListener('pointerdown', () => { clearTimeout(hoverT); hideTip(); });
  canvas.addEventListener('wheel', () => { clearTimeout(hoverT); hideTip(); }, { passive: true });
}

// ---------- Simulado no 3D: aparece o nome e a pessoa toca na estrutura no modelo ----------
const locBox = $('#locate');
const LOC_HIST = 'atlas-localizar';
let namesBefore = false;
const shuffled = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Estruturas que dá para tocar: têm peça no modelo e aparecem na vista da aba (as de véu zero, como a cápsula, ficam de fora).
function locPool(cat) {
  const seen = new Set();
  return ITEMS.filter(it => {
    if (it.cat === 'all' || (cat !== 'all' && it.cat !== cat) || !anchors[it.id] || !it.keys.every(k => mats[k])) return false;
    if (!it.keys.some(k => (keyItem[k]?.veil ?? 1) > 0.2)) return false;
    const sig = it.keys.slice().sort().join();
    if (seen.has(sig)) return false;
    seen.add(sig);
    return true;
  });
}
function startLocate({ cat, n = 10, ids = null }) {
  if (loc) endLocate(false);
  deselect(); stopDemo(); stopMotion(); if (jawAnim) stopJaw();
  if (cut.on) $('#cut').click();
  const pool = ids ? ids.map(id => ITEMS.find(i => i.id === id)).filter(Boolean) : shuffled(locPool(cat)).slice(0, n);
  if (!pool.length) return;
  namesBefore = namesOn; namesOn = false;
  loc = { cat, qs: pool, i: 0, res: [], phase: 'ask', show: null, got: null };
  document.body.dataset.locate = '';
  hint.classList.add('off');
  askLoc(true);
}
function askLoc(first) {
  const it = loc.qs[loc.i];
  loc.phase = 'ask'; loc.show = null; loc.got = null;
  hideCallout();
  if (it.cat !== state.cat || first) setCat(it.cat);
  else { applyTargets(); flyTo(CAT[state.cat].view); }
  drawLoc();
}
function locPick(key) {
  if (!loc || loc.phase !== 'ask') return;
  if (key === null) { // toque no vazio: só lembra o que fazer
    const p = locBox.querySelector('.lc-help');
    if (p) { p.textContent = 'Toque numa estrutura do modelo. Gire e aproxime à vontade.'; }
    return;
  }
  const it = loc.qs[loc.i], ok = key !== 'skip' && it.keys.includes(key);
  loc.got = key === 'skip' ? null : keyItem[key] || null;
  loc.res.push({ id: it.id, ok, got: loc.got?.id ?? null });
  loc.phase = 'fb'; loc.show = it;
  applyTargets();
  showCallout(it);
  if (!ok) flyTo(viewFor(it));
  drawLoc();
}
function nextLoc() {
  loc.i++;
  if (loc.i < loc.qs.length) { askLoc(false); return; }
  loc.phase = 'end'; loc.show = null;
  hideCallout(); applyTargets();
  const ok = loc.res.filter(r => r.ok).length;
  try {
    const h = JSON.parse(localStorage.getItem(LOC_HIST) || '[]');
    h.unshift({ cat: loc.cat, n: loc.qs.length, ok, at: Date.now() });
    localStorage.setItem(LOC_HIST, JSON.stringify(h.slice(0, 40)));
  } catch {}
  drawLoc();
}
function endLocate(toQuiz) {
  if (!loc) return;
  loc = null;
  delete document.body.dataset.locate;
  locBox.replaceChildren();
  namesOn = namesBefore;
  hideCallout(); applyTargets(); refreshNames(); renderList();
  if (toQuiz) location.hash = 'questoes';
}
const lcEl = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const lcBtn = (cls, text, on) => { const b = lcEl('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; };
function drawLoc() {
  locBox.replaceChildren();
  const n = loc.qs.length, it = loc.qs[loc.i];
  if (loc.phase === 'end') {
    const ok = loc.res.filter(r => r.ok).length, pct = Math.round(100 * ok / n);
    const top = lcEl('div', 'lc-top');
    top.append(lcEl('p', 'lc-kicker', 'Onde fica? · Resultado'), lcBtn('lc-x', 'Sair', () => endLocate(false)));
    locBox.append(top,
      lcEl('h2', 'lc-big', `${ok} de ${n}`),
      lcEl('p', 'lc-help', `${loc.cat === 'all' ? 'Todos os temas' : CAT[loc.cat].name}: ${pct}% de acertos. ${pct >= 80 ? 'Muito bem!' : pct >= 60 ? 'Bom caminho: revise as que errou.' : 'Vale rever onde ficam as que errou.'}`));
    const wrong = loc.res.filter(r => !r.ok);
    if (wrong.length) {
      const ul = lcEl('ul', 'lc-list');
      for (const r of wrong) {
        const li = lcEl('li');
        li.append(lcBtn('lc-link', ITEMS.find(i => i.id === r.id).name, () => { const t = ITEMS.find(i => i.id === r.id); endLocate(false); select(t); }));
        if (r.got) li.append(lcEl('span', null, ` · você tocou: ${ITEMS.find(i => i.id === r.got).name}`));
        ul.append(li);
      }
      locBox.append(lcEl('p', 'lc-label', 'Erradas (toque para abrir a ficha)'), ul);
    }
    const acts = lcEl('div', 'lc-acts');
    if (wrong.length) acts.append(lcBtn('lc-btn lc-main', `Refazer as ${wrong.length} erradas`, () => startLocate({ cat: loc.cat, ids: wrong.map(r => r.id) })));
    acts.append(lcBtn('lc-btn', 'Novo', () => startLocate({ cat: loc.cat, n })), lcBtn('lc-btn', 'Voltar às questões', () => endLocate(true)));
    locBox.append(acts);
    acts.querySelector('button').focus({ preventScroll: true });
    return;
  }
  const top = lcEl('div', 'lc-top');
  top.append(lcEl('p', 'lc-kicker', `Onde fica? · ${loc.i + 1} de ${n}`), lcBtn('lc-x', 'Sair', () => endLocate(false)));
  const bar = lcEl('div', 'lc-prog'), fill = lcEl('i');
  fill.style.width = `${(100 * (loc.i + (loc.phase === 'fb' ? 1 : 0))) / n}%`;
  bar.append(fill);
  locBox.append(top, bar, lcEl('h2', 'lc-name', it.name));
  if (loc.phase === 'ask') {
    locBox.append(lcEl('p', 'lc-help', 'Toque nesta estrutura no modelo 3D. Gire e aproxime à vontade.'));
    const acts = lcEl('div', 'lc-acts');
    acts.append(lcBtn('lc-btn', 'Não sei: mostrar', () => locPick('skip')));
    locBox.append(acts);
  } else {
    const r = loc.res[loc.res.length - 1], fb = lcEl('div', 'lc-fb');
    fb.dataset.state = r.ok ? 'ok' : 'no';
    fb.append(lcEl('p', 'lc-fb-t', r.ok ? 'Certo!' : loc.got ? `Você tocou: ${loc.got.name}.` : 'Ela está destacada no modelo.'));
    if (!r.ok) fb.append(lcEl('p', 'lc-help', 'A estrutura certa agora está destacada, com o nome ligado a ela.'));
    locBox.append(fb);
    const acts = lcEl('div', 'lc-acts');
    const nx = lcBtn('lc-btn lc-main', loc.i + 1 < n ? 'Próxima' : 'Ver resultado', nextLoc);
    acts.append(lcBtn('lc-btn', 'Abrir a ficha', () => { const t = loc.qs[loc.i]; endLocate(false); select(t); }), nx);
    locBox.append(acts);
    nx.focus({ preventScroll: true });
  }
}
window.addEventListener('atlas:locate', e => startLocate(e.detail));

// ---------- Anotações (módulo notes.js, compartilhado com a tela de anotações) ----------
const noteEl = $('#note'), nstatus = $('#nstatus');
function markChip(id) { list.querySelector(`[data-id="${id}"]`)?.toggleAttribute('data-note', !!notes[id]?.trim()); }
noteEl.addEventListener('input', () => {
  if (!state.sel) return;
  nstatus.textContent = 'Salvando…';
  setNote(state.sel.id, noteEl.value, t => { nstatus.textContent = t; });
});
noteEl.addEventListener('focus', () => setEditing(state.sel?.id ?? null));
noteEl.addEventListener('blur', () => { setEditing(null); flushNotes(); });
onNotes(() => {
  for (const it of ITEMS) markChip(it.id);
  if (state.sel && document.activeElement !== noteEl) noteEl.value = notes[state.sel.id] || '';
});

// ---------- Laço de desenho (com oclusão de ambiente) ----------
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, 1, 1);
gtao.blendIntensity = 1;
gtao.updateGtaoMaterial({ radius: 0.12, distanceExponent: 1.4, thickness: 0.6, scale: 1.1, samples: 16 });
// No celular a oclusão de ambiente é o passo mais caro de cada quadro: desenha direto, sem pós-processamento.
const useAO = !phone;
composer.addPass(gtao);
composer.addPass(new OutputPass());
// Fundo da cena: foco de luz suave atrás do modelo (--stage no centro, --bg nas bordas), como uma peça sob a luminária.
function syncBackground() {
  const cs = getComputedStyle(document.documentElement);
  const bg = cs.getPropertyValue('--bg').trim() || '#f4f4f1', stage = cs.getPropertyValue('--stage').trim() || bg;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 112, 0, 128, 128, 170);
  gr.addColorStop(0, stage); gr.addColorStop(1, bg);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  if (scene.background && scene.background.isTexture) scene.background.dispose();
  scene.background = tex;
}
syncBackground();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncBackground);
new MutationObserver(syncBackground).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let viewOff = 0;
function resize() {
  const w = viewer.clientWidth, h = viewer.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  composer.setPixelRatio(renderer.getPixelRatio());
  composer.setSize(w, h);
  camera.aspect = w / h;
  applyOffset();
  // O limite de afastamento acompanha o enquadramento (em tela estreita o crânio precisa de mais distância para caber).
  controls.maxDistance = maxDist();
  dirty = 2;
}
// Desloca o quadro: para a esquerda quando a ficha lateral está aberta (tela larga) e para baixo no celular.
function applyOffset() {
  const w = viewer.clientWidth, h = viewer.clientHeight, dy = (PAD_B - PAD_T) / 2;
  if (viewOff > 0.5 || dy) camera.setViewOffset(w + viewOff, h, viewOff, dy, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}

// Só redesenha quando algo muda (câmera, corte, materiais, animações, toque): parado, não gasta bateria nem esquenta.
let dirty = 2, sig = '', aoRamp = 0;
const poke = () => { dirty = Math.max(dirty, 2); };
for (const ev of ['pointerdown', 'pointermove', 'wheel', 'click', 'input', 'keydown']) addEventListener(ev, poke, { passive: true, capture: true });
new MutationObserver(poke).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', poke);
window.addEventListener('atlas:show', poke);

new ResizeObserver(resize).observe(viewer);
let last = performance.now();
// Ajuste automático: se, desenhando sem parar, o aparelho ficar abaixo de ~50 quadros por segundo, baixa a densidade.
const perf = { n: 0, t: 0 };
function frame(now) {
  const rawDt = (now - last) / 1000;
  const dt = Math.min(0.05, rawDt);
  last = now;
  if (document.body.dataset.view !== 'atlas' || document.hidden) { requestAnimationFrame(frame); return; }
  const target = sheetOpen() && wide.matches ? 420 : 0;
  if (Math.abs(target - viewOff) > 0.5) {
    viewOff += (target - viewOff) * (1 - Math.exp(-dt / 0.12));
    applyOffset();
  }
  stepFly(now);
  stepJaw(now);
  stepMotion(now);
  stepDemo(now);
  const orbiting = controls.update();
  const fading = stepMaterials(dt);
  camera.updateMatrixWorld();
  const e = camera.matrixWorld.elements, pe = camera.projectionMatrix.elements, pl = cut.plane;
  const s = [e[0], e[1], e[2], e[4], e[5], e[6], e[12], e[13], e[14], pe[8], pe[9], pe[0], pe[5],
    jaw.rotation.x, jaw.rotation.y, jaw.rotation.z, jaw.position.x, jaw.position.z, jawIn.visible, discGroup.position.x, discGroup.position.y, discGroup.position.z,
    cut.on, pl.constant, pl.normal.x, pl.normal.y, pl.normal.z, renderer.getPixelRatio()].map(v => typeof v === 'number' ? v.toFixed(5) : String(v)).join();
  const busy = fly || jawAnim || motion || demo || orbiting;
  // Em movimento (girando, voando, animando, trocando transparências) desenha direto, sem a oclusão de ambiente;
  // parado, desenha um quadro completo com ela. A sombra suave de contato volta assim que o modelo para.
  const changed = s !== sig, moving = !!busy || changed || fading;
  // A oclusão entra aos poucos (~0,25 s) quando o modelo para, sem estalo.
  const aoOn = useAO && boneMat.opacity > 0.9;
  if (moving || !aoOn) aoRamp = 0;
  else if (aoRamp < 1) { aoRamp = Math.min(1, aoRamp + dt / 0.25); gtao.blendIntensity = aoRamp; dirty = Math.max(dirty, 1); }
  let drew = false;
  if (dirty > 0 || moving) {
    sig = s; dirty = Math.max(0, dirty - 1); drew = true;
    if (aoRamp > 0) composer.render(); else renderer.render(scene, camera);
    // Mede só quadros desenhados em sequência (o laço parado não conta).
    if (rawDt < 0.2 && pixelRatio > 1) {
      perf.n++; perf.t += rawDt;
      if (perf.n >= 60) {
        if (perf.n / perf.t < 50) { pixelRatio = Math.max(1, +(pixelRatio - 0.25).toFixed(2)); renderer.setPixelRatio(pixelRatio); resize(); }
        perf.n = 0; perf.t = 0;
      }
    }
  } else { perf.n = 0; perf.t = 0; }
  stepAtmSide();
  if (drew) stepCallout();
  stepDemoLabels(drew, changed || !!busy);
  requestAnimationFrame(frame);
}

resize();
{
  const v = CAT.face.view;
  controls.target.set(...v.target);
  camera.position.copy(controls.target).add(v3(...v.dir).normalize().multiplyScalar(fit(v.dist)));
}
setCat('face', false);
for (const m of [...skel, ...Object.values(mats)]) m.opacity = m.userData.op;
resize();
loading.hidden = true;
requestAnimationFrame(frame);

// Ponte com a tela inicial e a tela de anotações (home.js).
// A tela do atlas pode abrir depois do modelo (antes ela tinha tamanho zero): reenquadra a vista inicial com o tamanho real.
let framed = false;
function frameInitial() {
  if (framed || !viewer.clientHeight || state.sel || fly) return;
  framed = true;
  const d = camera.position.clone().sub(controls.target);
  camera.position.copy(controls.target).add(d.setLength(fit(CAT[state.cat].view.dist)));
}
frameInitial();
window.addEventListener('atlas:show', () => { resize(); frameInitial(); });
window.addEventListener('atlas:open', e => { const it = ITEMS.find(i => i.id === e.detail); if (it) select(it); });
if (window.__locatePending) { const d = window.__locatePending; window.__locatePending = null; startLocate(d); }
if (window.__atlasPending) { const it = ITEMS.find(i => i.id === window.__atlasPending); window.__atlasPending = null; if (it) select(it); }
// Imagem da tela inicial, gerada do próprio modelo.
setTimeout(() => {
  try {
    if (!ovRenderer) renderOverview(ITEMS[0]);
    const cam = new THREE.PerspectiveCamera(24, 0.82, 0.05, 40), c = v3(0, 0.12, 0.05);
    cam.position.copy(c).addScaledVector(v3(0.55, 0.12, 1).normalize(), 7.4);
    cam.lookAt(c);
    ovRenderer.setSize(820, 1000, false);
    const bg = scene.background;
    scene.background = null;
    ovRenderer.setClearColor(0x000000, 0);
    ovRenderer.render(scene, cam);
    scene.background = bg;
    const url = ovCanvas.toDataURL('image/webp', 0.9);
    ovRenderer.setSize(480, 300, false);
    window.__atlasHero = url;
    window.dispatchEvent(new CustomEvent('atlas:hero', { detail: url }));
  } catch {}
}, reduce ? 50 : 900);
window.__atlasReady = true;
window.dispatchEvent(new Event('atlas:ready'));
