// Motor 3D do atlas: three.js num contexto WebGL do expo-gl (iPhone) ou do navegador (web).
// Não conhece React: a interface chama os métodos e escuta onChange (estado) e onFrame (linha de chamada).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildAnatomy, parseHead } from './anatomy';
import { CATS, ITEMS, COLORS, TINTS } from '../data/data';
import { DEMOS, VIEWS, CUT_AXES as AXES } from './scripts';
import { addDetail, fiberAxis, occlusalY, toothCej, TISSUE, CAP } from './realism';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Curva ease-in-out forte (0.77, 0, 0.175, 1) para movimentos na tela.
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
const XRAY = 0.3;
// Pescoço some nas abas vistas de perto; na ATM, estas peças ficam sempre à vista na demonstração.
const NO_NECK = new Set(['atm', 'dentes']);
// Abas dos sistemas do corpo: mostram o esqueleto do tronco e deixam afastar até ver do encéfalo à pelve.
const BODY = new Set(CATS.filter(c => c.body).map(c => c.id));
// Nervos e vasos do corpo: cordões lisos e brilhantes, como os nervos e artérias da cabeça.
const CORD_KEYS = new Set(['nervo_vago', 'plexo_braq', 'intercostais', 'simpatico', 'nervo_optico', 'coronarias', 'aorta_asc', 'aorta_desc', 'tronco_braq', 'tronco_pulm', 'veias_pulm', 'cava_sup', 'cava_inf']);
const ATM_CTX = ['condilo', 'fossa', 'eminencia', 'disco'];
// Superfícies articulares da ATM: no corte ficam só por fora, senão manchariam a face cortada do osso.
const ATM_SURF = new Set(['condilo', 'fossa', 'eminencia']);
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
const scaleAt = (x, y, z, sx, sy, sz) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(sx, sy, sz)).multiply(new THREE.Matrix4().makeTranslation(-x, -y, -z));
const JAW_STEPS = [
  'Rotação: o côndilo gira dentro da fossa, no compartimento inferior (primeiros ~20 mm).',
  'Translação: côndilo e disco deslizam juntos sobre a eminência, no compartimento superior.',
  'Fechamento: o caminho se inverte e o côndilo volta à fossa.',
];

export const currentItems = cat => cat === 'all'
  ? CATS.filter(c => c.id !== 'all').flatMap(c => ITEMS.filter(i => i.cat === c.id))
  : ITEMS.filter(i => i.cat === cat);

export class AtlasEngine {
  constructor(gl, { reduceMotion = false, background = '#f2ece2' } = {}) {
    this.gl = gl;
    this.reduce = reduceMotion;
    this.listeners = new Set();
    this.frameListeners = new Set();
    this.size = { w: 1, h: 1 };
    this.inset = 0; this.insetTarget = 0; this.insetR = 0; this.insetRTarget = 0;
    this.ui = { cat: 'face', sel: null, loc: null, names: false, skin: false, skinReady: false, cut: { on: false, axis: 'x', depth: 0.5 }, view: null, side: 1, caption: null, motion: false, demo: false, jaw: false };
    this.cut = { on: false, axis: 'x', off: 0, sign: 1, plane: new THREE.Plane() };
    this.medialCut = false;
    this.fly = null;
    this.vel = { th: 0, ph: 0 };
    this.dragging = false;
    this.motion = null; this.demo = null; this.jawAnim = null;
    // Nomes desligados por padrão: todos de uma vez poluíam a frente do crânio (e pesavam a cada quadro).
    this.namesOn = false;
    this.loc = null;
    this.callout = { x: 0, y: 0, visible: false };

    // three.js num contexto que não é de um <canvas>: um "canvas" mínimo basta.
    const canvas = {
      width: gl.drawingBufferWidth, height: gl.drawingBufferHeight, style: {}, clientHeight: gl.drawingBufferHeight,
      addEventListener() {}, removeEventListener() {}, getContext: () => gl,
    };
    this.web = typeof HTMLCanvasElement !== 'undefined' && gl.canvas instanceof HTMLCanvasElement;
    this.dirty = true; this.sig = '';
    if (!gl.canvas) try { gl.canvas = canvas; } catch {}
    const r = this.renderer = new THREE.WebGLRenderer({ canvas: gl.canvas?.getContext ? gl.canvas : canvas, context: gl, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(1);
    r.toneMapping = THREE.NeutralToneMapping;
    r.shadowMap.enabled = true;
    // Sombra com filtro simples: quase igual à suave e bem mais leve no celular.
    r.shadowMap.type = THREE.PCFShadowMap;

    const scene = this.scene = new THREE.Scene();
    scene.background = new THREE.Color(background);
    const camera = this.camera = new THREE.PerspectiveCamera(30, 1, 0.05, 40);
    scene.add(camera);
    // Reflexos de estúdio, se o aparelho desenha em ponto flutuante; senão só as luzes.
    try {
      if (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) {
        const pmrem = new THREE.PMREMGenerator(r);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 0.45;
        pmrem.dispose();
      }
    } catch { scene.environment = null; }
    scene.add(new THREE.HemisphereLight(0xfff6ee, 0x6b5a50, scene.environment ? 0.35 : 1.0));
    const key = new THREE.DirectionalLight(0xfff4e8, 2.6);
    key.position.set(1.4, 2.2, 1.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 8 });
    key.shadow.bias = -0.0012; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
    camera.add(key); key.target.position.set(0, 0, -4); camera.add(key.target);
    const fill = new THREE.DirectionalLight(0xffeadd, scene.environment ? 0 : 0.7);
    fill.position.set(-1.5, 0.2, 1); camera.add(fill);
    const rim = new THREE.DirectionalLight(0xdfe9ff, 0.9);
    rim.position.set(-2.5, 1.2, -2.5); scene.add(rim);

    // Órbita: alvo + coordenadas esféricas da câmera.
    this.target = v3();
    this.sph = new THREE.Spherical(5, 1.2, 0.4);
  }

  // ---------- Assinaturas ----------
  onChange(cb) { this.listeners.add(cb); cb(this.ui); return () => this.listeners.delete(cb); }
  onFrame(cb) { this.frameListeners.add(cb); return () => this.frameListeners.delete(cb); }
  // Troca o fundo da cena (tema claro/escuro) sem recriar nada.
  // Fundo: foco de luz suave atrás do modelo (stage no centro, bg nas bordas), como no site.
  // Textura de pixels feita à mão: no expo-gl não há canvas 2D para desenhar o degradê.
  setBackground(bg, stage = bg) {
    const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const a = hex(stage), b = hex(bg), N = 64, d = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let t = Math.min(1, Math.hypot(x + 0.5 - N / 2, y + 0.5 - N * 0.56) / (N * 0.62)); t = t * t * (3 - 2 * t);
      const i = (y * N + x) * 4;
      for (let k = 0; k < 3; k++) d[i + k] = Math.round(a[k] + (b[k] - a[k]) * t);
      d[i + 3] = 255;
    }
    const tex = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
    tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    if (this.scene.background?.isTexture) this.scene.background.dispose();
    this.scene.background = tex; this.dirty = true;
  }
  emit() { this.dirty = true; this.ui = { ...this.ui }; for (const cb of this.listeners) cb(this.ui); }
  setUI(patch) { Object.assign(this.ui, patch); this.emit(); }

  // ---------- Modelo ----------
  load(headBuf) {
    // Celular (fora da web) usa o modelo um pouco mais leve: menos triângulos, mesma suavidade.
    const A = buildAnatomy(parseHead(headBuf, !this.web));
    const { scene } = this;
    const PIVOT = this.PIVOT = A.pivot;
    this.condyles = A.condyles;
    const root = this.root = new THREE.Group(); scene.add(root);
    const jaw = this.jaw = new THREE.Group(); jaw.position.copy(PIVOT); root.add(jaw);
    const jawIn = this.jawIn = new THREE.Group(); jawIn.position.copy(PIVOT).negate(); jaw.add(jawIn);
    const disc = this.disc = new THREE.Group(); root.add(disc);
    const PARENT = { skull: root, jaw: jawIn, disc };

    const mat = (color, o = {}, physical = false) => new (physical ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ color, roughness: 0.75, metalness: 0, ...o });
    const skel = this.skel = [];
    const skelMat = (color, o) => { const m = mat(color, o); m.userData = { kind: 'skel', base: new THREE.Color(color), op: 1, em: 0 }; m.userData.col = m.userData.base; skel.push(m); return m; };
    this.boneMat = skelMat(COLORS.bone, { roughness: 0.62, side: THREE.DoubleSide });
    this.teethMat = skelMat(COLORS.teeth, { roughness: 0.22, side: THREE.DoubleSide });
    // Cartilagens da laringe: branco-azulado, um pouco mais liso que o osso.
    const cartMat = skelMat(COLORS.cartilage, { roughness: 0.4, side: THREE.DoubleSide });
    const addMesh = (g, m, parent) => { const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; parent.add(me); return me; };
    this.addMesh = addMesh;
    const boneMeshes = this.boneMeshes = [];
    for (const g of A.bones.cranium) boneMeshes.push(addMesh(g, this.boneMat, root));
    for (const g of A.bones.jaw) boneMeshes.push(addMesh(g, this.boneMat, jawIn));
    for (const g of A.bones.teethU) boneMeshes.push(addMesh(g, this.teethMat, root));
    for (const g of A.bones.teethL) boneMeshes.push(addMesh(g, this.teethMat, jawIn));
    // Pescoço (vértebras cervicais e laringe), só como ilustração: acompanha a transparência do crânio, sem ficha.
    this.neckMeshes = [...A.bones.neck.map(g => addMesh(g, this.boneMat, root)), ...A.bones.larynx.map(g => addMesh(g, cartMat, root))];
    boneMeshes.push(...this.neckMeshes);
    // Tronco (costelas, esterno, coluna): só nas abas do corpo e em "Tudo", sem sombra.
    this.trunkMeshes = A.bones.trunk.map(g => { const me = addMesh(g, this.boneMat, root); me.castShadow = me.receiveShadow = false; return me; });
    boneMeshes.push(...this.trunkMeshes);

    const skinMat = this.skinMat = mat(COLORS.skin, { roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#ffd9c7'), sheenRoughness: 0.6, opacity: 0, transparent: true, depthWrite: false }, true);
    skinMat.userData = { kind: 'skin', base: new THREE.Color(COLORS.skin), op: 0, em: 0, sheen0: 0.5 };
    skinMat.userData.col = skinMat.userData.base;
    skel.push(skinMat);

    const keyCat = this.keyCat = {}, keyItem = this.keyItem = {};
    for (const it of ITEMS) for (const k of it.keys) {
      keyCat[k] ??= it.cat;
      if (!keyItem[k] || keyItem[k].keys.length > it.keys.length) keyItem[k] = it;
    }
    // Peças ósseas com ficha: partes da ATM, hioide e cada dente (d_*).
    const isTooth = k => k.startsWith('d_');
    const BONE_KEYS = new Set(['condilo', 'fossa', 'eminencia', 'hioide', 'pelve', ...A.parts.filter(p => /^(d|su)_/.test(p.key)).map(p => p.key)]);
    // Suturas: faixas sobre a superfície do crânio (um pouco acima dela, sem sombra).
    const isSuture = k => k.startsWith('su_');
    this.atmKeys = [...new Set(ITEMS.filter(i => i.cat === 'atm').flatMap(i => i.keys))];
    this.isSuture = isSuture;
    const colorFor = this.colorFor = k => BONE_KEYS.has(k) ? (isTooth(k) ? COLORS.teeth : COLORS[k] || COLORS.bone) : COLORS[k] || (keyCat[k] === 'trig' ? COLORS.nerve : keyCat[k] === 'mast' ? COLORS.mast : keyCat[k] === 'art' ? COLORS.artery : keyCat[k] === 'supra' ? COLORS.supra : keyCat[k] === 'lingua' ? COLORS.mast : COLORS.face);
    const mats = this.mats = {}, meshesByKey = this.meshesByKey = {}, pickables = this.pickables = [];
    for (const p of A.parts) {
      if (!mats[p.key]) {
        // Artérias usam o mesmo material liso e brilhante dos nervos (cordões), na cor arterial.
        const bone = BONE_KEYS.has(p.key), nerve = keyCat[p.key] === 'trig' || keyCat[p.key] === 'art' || p.key === 'facial' || CORD_KEYS.has(p.key);
        // Órgãos dos sistemas do corpo (pulmões, coração, encéfalo...): superfície úmida, como a língua.
        const color = colorFor(p.key), muscle = !bone && !nerve && !COLORS[p.key], wet = p.key === 'lingua' || (BODY.has(keyCat[p.key]) && !nerve && !bone);
        const m = mat(color, {
          roughness: isTooth(p.key) ? 0.22 : bone ? 0.62 : nerve ? 0.38 : 0.48, opacity: bone ? 1 : 0, emissive: color, emissiveIntensity: 0,
          // Órgãos do tronco dos dois lados: a simplificação deixou pequenos furos, que o lado de dentro tampa.
          side: ['fossa', 'capsula', 'condilo', 'eminencia', 'pelve'].includes(p.key) || isTooth(p.key) || isSuture(p.key) || BODY.has(keyCat[p.key]) ? THREE.DoubleSide : THREE.FrontSide,
          ...(muscle ? { sheen: 0.6, sheenColor: new THREE.Color('#ffb3a6'), sheenRoughness: 0.45, clearcoat: 0.18, clearcoatRoughness: 0.45 } : {}),
          ...(nerve ? { clearcoat: 0.3, clearcoatRoughness: 0.3 } : {}),
          // Língua: mucosa úmida, com brilho suave.
          ...(wet ? { roughness: 0.55, sheen: 0.25, sheenColor: new THREE.Color('#f0a0a8'), sheenRoughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.4 } : {}),
          polygonOffset: true, polygonOffsetFactor: bone ? -2 : -1, polygonOffsetUnits: bone ? -2 : -6,
        }, muscle || nerve || wet);
        m.userData = { key: p.key, side0: m.side, organ: BODY.has(keyCat[p.key]), kind: bone ? 'bone' : 'soft', base: new THREE.Color(color), tint: TINTS[p.key] ? new THREE.Color(TINTS[p.key]) : null, dbl: isTooth(p.key), op: m.opacity, em: 0, sheen0: m.sheen || 0, cc0: m.clearcoat || 0 };
        m.userData.col = m.userData.base;
        mats[p.key] = m; meshesByKey[p.key] = [];
      }
      // Afasta músculos e nervos do osso uma fração de milímetro, para o osso não "furar" a superfície.
      const lift = isSuture(p.key) ? 0.004 : BONE_KEYS.has(p.key) ? 0 : p.key === 'temporal' ? 0.012 : keyCat[p.key] === 'trig' || keyCat[p.key] === 'art' || p.key === 'facial' || CORD_KEYS.has(p.key) ? 0.003 : 0.007;
      if (lift) {
        const pos = p.geo.attributes.position, nor = p.geo.attributes.normal;
        for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * lift, pos.getY(i) + nor.getY(i) * lift, pos.getZ(i) + nor.getZ(i) * lift);
      }
      const me = addMesh(p.geo, mats[p.key], PARENT[p.where]);
      me.renderOrder = BONE_KEYS.has(p.key) ? 0 : 2;
      if (!BONE_KEYS.has(p.key) || isSuture(p.key)) me.castShadow = me.receiveShadow = false;
      me.userData = { key: p.key, side: p.side };
      meshesByKey[p.key].push(me); pickables.push(me);
    }
    // Textura de cada tecido (fibras, poros, lóbulos), gerada no shader (realism.js, o mesmo do site).
    const BRAIN = new Set(['lobo_frontal', 'lobo_parietal', 'lobo_temporal', 'lobo_occipital', 'insula', 'corpo_caloso', 'diencefalo', 'cerebelo', 'tronco_encef', 'medula']);
    const LUNG = new Set(['lobo_sup_dir', 'lobo_med_dir', 'lobo_inf_dir', 'lobo_sup_esq', 'lobo_inf_esq']);
    const GLAND = new Set(['parotida', 'submandibular', 'sublingual', 'gl_seminal', 'prostata', 'testiculo']);
    const CART = new Set(['laringe_r', 'traqueia', 'bronquios', 'disco', 'capsula']);
    const FIBROUS = new Set(['ligamento', 'lig_esfeno', 'digastrico_tendao', 'ducto_parotideo', 'ducto_submandibular', 'ducto_def']);
    const tissueOf = k => isTooth(k) ? TISSUE.tooth : BONE_KEYS.has(k) ? TISSUE.bone : BRAIN.has(k) ? TISSUE.brain : LUNG.has(k) ? TISSUE.lung
      : GLAND.has(k) ? TISSUE.gland : CART.has(k) ? TISSUE.cartilage
      : keyCat[k] === 'trig' || keyCat[k] === 'art' || k === 'facial' || CORD_KEYS.has(k) || FIBROUS.has(k) ? TISSUE.cord
      : k === 'diafragma' ? TISSUE.muscle : COLORS[k] ? TISSUE.organ : TISSUE.muscle;
    for (const k in mats) {
      const t = tissueOf(k), geos = meshesByKey[k].map(m => m.geometry);
      addDetail(mats[k], t, t === TISSUE.muscle || t === TISSUE.cord ? fiberAxis(geos) : [0, 1, 0], undefined, t === TISSUE.tooth ? toothCej(k, geos) : undefined);
    }
    addDetail(this.boneMat, TISSUE.bone, [0, 1, 0], 0);
    addDetail(this.teethMat, TISSUE.tooth, [0, 1, 0], 0, { cej: occlusalY(A.bones.teethU, A.bones.teethL), dir: 0 });
    addDetail(cartMat, TISSUE.cartilage, [0, 1, 0], 0);
    root.updateMatrixWorld(true);

    // Ponto de encosto da linha de chamada: vértice voltado para a vista, perto do centro da estrutura.
    const anchors = this.anchors = {};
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
        const dd = p.fromBufferAttribute(pos, i).distanceToSquared(c);
        if (dd < bd) { bd = dd; best = p.clone(); }
      }
      anchors[it.id] = { local: best || c, mesh: m, mirror: ms.find(x => x.userData.side === -1), size: g.boundingBox.getSize(v3()).length() };
    }
    const mouthBox = new THREE.Box3();
    for (const m of meshesByKey.orbicular_boca || []) mouthBox.expandByObject(m);
    this.mouthC = mouthBox.getCenter(v3());

    const v = CAT.face.view;
    this.target.set(...v.target);
    this.sph.setFromVector3(v3(...v.dir).normalize().multiplyScalar(this.fit(v.dist)));
    this.fitted = this.size.w > 10 && this.size.h > 10;
    this.applyTargets();
    for (const m of [...skel, ...Object.values(mats)]) m.opacity = m.userData.op;
    this.ready = true;
  }
  loadSkin(buf) {
    const g = parseHead(buf)['skin|0'];
    if (!g) return;
    const me = this.addMesh(g, this.skinMat, this.root);
    me.castShadow = false; me.renderOrder = 3;
    this.setUI({ skinReady: true });
  }

  // ---------- Tamanho ----------
  resize(w, h) {
    const first = !this.fitted && w > 10 && h > 10;
    this.size = { w, h };
    this.fitBuffer();
    this.camera.aspect = w / h;
    this.updateProjection();
    // Primeiro tamanho de verdade: reenquadra a vista inicial para a proporção da tela.
    if (first && this.ready) { this.fitted = true; const v = CAT[this.ui.cat].view; this.sph.radius = this.fit(v.dist); }
  }
  // Na web o canvas nasce na densidade total da tela (3× em celulares): limita a 1,5× no celular e 2× no resto,
  // que fica nítido e custa bem menos para desenhar. No app nativo vale o tamanho do próprio GLView.
  bufferSize() {
    const { w, h } = this.size;
    if (!this.web || !(w > 10 && h > 10)) return [this.gl.drawingBufferWidth, this.gl.drawingBufferHeight];
    const pr = Math.min(globalThis.devicePixelRatio || 1, Math.min(w, h) < 600 ? 1.5 : 2);
    return [Math.round(w * pr), Math.round(h * pr)];
  }
  fitBuffer() {
    const [bw, bh] = this.bufferSize(), cv = this.gl.canvas;
    if (this.web && cv.width === bw && cv.height === bh) return;
    this.renderer.setSize(bw, bh, false);
    this.dirty = true;
  }
  // Área coberta embaixo (ficha aberta): o modelo é centralizado no espaço que sobra.
  setInsetBottom(px) { this.insetTarget = px; }
  // Área coberta à direita (ficha lateral em telas largas).
  setInsetRight(px) { this.insetRTarget = px; }
  // Área coberta em cima (barra e ferramentas): o modelo fica abaixo dela.
  setInsetTop(px) { this.insetTop = px; if (this.size) this.updateProjection(); }
  // Aplica as áreas cobertas na hora (sem deslizar) e reenquadra a vista inicial: usado quando a tela abre.
  refit() {
    this.inset = this.insetTarget; this.insetR = this.insetRTarget;
    this.updateProjection();
    if (this.ready && !this.ui.sel && !this.fly) this.sph.radius = this.fit(CAT[this.ui.cat].view.dist);
  }
  updateProjection() {
    const { w, h } = this.size, c = this.camera, k = this.inset, r = this.insetR, t = this.insetTop || 0;
    // Centraliza o modelo na área livre entre a barra de cima, a ficha embaixo e o painel à direita, sem mudar a escala.
    const dy = (k - t) / 2;
    if (Math.abs(dy) > 0.5 || r > 0.5) c.setViewOffset(w, h, r / 2, dy, w, h); else c.clearViewOffset();
    c.updateProjectionMatrix();
    this.dirty = true;
  }
  // Distância para o modelo caber na área livre: na altura entre a barra e a ficha, e na largura.
  fit(d) {
    const { w, h } = this.size;
    if (!(w > 10 && h > 10)) return d * Math.max(1, Math.pow(0.95 / (this.camera.aspect || 1), 0.75));
    const free = Math.max(h * 0.4, h - this.insetTarget - (this.insetTop || 0));
    return d * Math.max(1, h / free, Math.pow(0.95 * h / (w - this.insetRTarget), 0.75));
  }

  // ---------- Câmera ----------
  flyTo(v) {
    const dir = v3(...v.dir).normalize(), tgt = v3(...v.target);
    const camX = Math.sin(this.sph.phi) * Math.sin(this.sph.theta);
    if (!v.abs && camX < -0.02) { dir.x *= -1; tgt.x *= -1; }
    const s1 = new THREE.Spherical().setFromVector3(dir.multiplyScalar(this.fit(v.dist)));
    const s0 = this.sph.clone();
    const dth = Math.atan2(Math.sin(s1.theta - s0.theta), Math.cos(s1.theta - s0.theta));
    this.vel = { th: 0, ph: 0 };
    this.fly = { t0: now(), dur: this.reduce ? 1 : 900, s0, s1, dth, from: this.target.clone(), to: tgt };
  }
  stepFly(t) {
    const f = this.fly;
    if (!f) return;
    const k = clamp((t - f.t0) / f.dur, 0, 1), e = easeInOut(k);
    this.target.lerpVectors(f.from, f.to, e);
    this.sph.radius = lerp(f.s0.radius, f.s1.radius, e);
    this.sph.phi = lerp(f.s0.phi, f.s1.phi, e);
    this.sph.theta = f.s0.theta + f.dth * e;
    if (k >= 1) this.fly = null;
  }
  // Gestos: arrastar gira, pinça aproxima.
  orbit(dx, dy) {
    this.fly = null;
    const k = 2.6 / Math.max(240, this.size.h);
    this.sph.theta -= dx * k; this.sph.phi = clamp(this.sph.phi - dy * k, 0.12, Math.PI - 0.12);
    this.vel = { th: -dx * k, ph: -dy * k };
    this.dragging = true;
  }
  release(vx = 0, vy = 0) {
    this.dragging = false;
    const k = 2.6 / Math.max(240, this.size.h) / 60;
    this.vel = { th: -vx * k, ph: -vy * k };
  }
  // O limite de afastamento acompanha a proporção da tela (no celular em pé a câmera precisa ir mais longe).
  bodyOn() { return BODY.has(this.ui.cat) || this.ui.cat === 'all'; }
  zoom(scale) { this.fly = null; this.sph.radius = clamp(this.sph.radius / scale, 0.5, Math.max(this.fit(this.bodyOn() ? 20 : 7.5), this.sph.radius)); }
  stepOrbit(dt) {
    if (this.dragging || this.fly) return;
    const d = Math.exp(-dt / 0.12);
    this.sph.theta += this.vel.th; this.sph.phi = clamp(this.sph.phi + this.vel.ph, 0.12, Math.PI - 0.12);
    this.vel.th *= d; this.vel.ph *= d;
    if (Math.abs(this.vel.th) < 1e-5) this.vel.th = 0;
    if (Math.abs(this.vel.ph) < 1e-5) this.vel.ph = 0;
  }
  resetView() { this.deselect(); this.stopJaw(); this.flyTo(CAT[this.ui.cat].view); }

  // ---------- Estado visual ----------
  inCat(k) { return this.ui.cat === 'all' || this.keyCat[k] === this.ui.cat; }
  applyTargets() {
    const c = CAT[this.ui.cat], sel = this.ui.sel ? ITEM[this.ui.sel] : this.loc?.show ? ITEM[this.loc.show] : null, accent = this.accent || new THREE.Color(c.accent);
    const { demo, skinMat, mats, skel } = this, skinOn = this.ui.skin;
    for (const m of this.neckMeshes) m.visible = !NO_NECK.has(this.ui.cat);
    const bodyOn = this.bodyOn();
    for (const m of this.trunkMeshes) m.visible = bodyOn;
    for (const m of this.meshesByKey.pelve || []) m.visible = bodyOn;
    // Cor própria da peça (TINTS), só dentro da sua aba.
    const tintOf = (k, u) => u.tint && this.keyCat[k] === this.ui.cat ? u.tint : null;
    if (demo) {
      for (const m of skel) m.userData.op = demo.bone;
      skinMat.userData.op = skinOn ? 0.18 : 0;
      for (const k in mats) {
        const u = mats[k].userData, on = demo.active.has(k), ctx = demo.ctx.has(k);
        // Suturas só aparecem na aba delas: fora dela as faixas sobre o osso confundiam a vista.
        if (this.isSuture(k) && this.keyCat[k] !== this.ui.cat) { u.op = 0; continue; }
        if (u.kind === 'bone') { u.op = on ? 1 : ctx ? 0.85 : demo.bone; u.col = (on || ctx) && !u.dbl ? tintOf(k, u) || u.base : u.base; u.em = on ? 0.2 : 0; }
        else if (demo.nerves.has(k)) { u.op = 1; u.em = 0.15; }
        else { u.op = !this.inCat(k) ? 0 : on ? 1 : ctx ? 0.6 : demo.dim; u.em = on ? 0.1 : 0; }
      }
      return;
    }
    // Com o corte ligado, o osso fica opaco: a face cortada mostra o que há dentro.
    // No simulado 3D o osso fica semitransparente: estruturas por dentro dele também podem ser tocadas.
    const boneOp = this.cut.on ? 1 : sel ? sel.xray ?? XRAY : this.loc ? Math.min(c.bone, 0.5) : c.bone;
    for (const m of skel) m.userData.op = boneOp;
    skinMat.userData.op = skinOn ? (sel ? 0.18 : 1) : 0;
    for (const k in mats) {
      const u = mats[k].userData, on = !!sel?.keys.includes(k);
      if (this.isSuture(k) && this.keyCat[k] !== this.ui.cat) { u.op = 0; continue; }
      if (u.kind === 'bone') {
        // Sem nada selecionado, as peças coloridas da aba (ATM, dentes) ficam inteiras e com sua cor, como uma legenda.
        const t = tintOf(k, u);
        // Na ATM, com uma ficha aberta, as outras peças coloridas continuam bem visíveis.
        const keep = t && sel && this.ui.cat === 'atm';
        u.op = on || (t && !sel) ? 1 : keep ? 0.8 : boneOp; // Dente: mantém a cor real (esmalte e cemento); destaca-se porque os outros ficam translúcidos.
        u.col = t && (on || !sel || keep) ? t : u.base; u.em = on && !u.dbl ? 0.12 : 0; // cor real; o destaque vem do brilho
      } else if (sel?.nerves?.includes(k)) {
        // Nervos do dente selecionado: aparecem mesmo fora da aba Trigêmeo.
        u.op = 1; u.em = 0.15;
      } else {
        u.op = !this.inCat(k) || (this.jawAnim && (k === 'capsula' || k === 'ligamento')) ? 0 : sel && !on ? (this.ui.cat === 'atm' ? (ATM_CTX.includes(k) ? 0.5 : 0.2) : 0.06) : !sel && this.keyItem[k]?.veil != null ? this.keyItem[k].veil : 1;
        u.em = on ? 0.1 : 0;
      }
    }
  }
  // Os nomes da aba dependem do que está visível: refeitos a cada mudança de estado.
  get namesV() { return `${this.ui.cat}|${this.ui.sel}|${!!this.demo}|${this.ui.skin}`; }
  stepMaterials(dt) {
    const f = 1 - Math.exp(-dt / (this.reduce ? 0.05 : 0.09));
    let moving = false;
    for (const m of [...this.skel, ...Object.values(this.mats)]) {
      const u = m.userData;
      // Ainda em transição? (opacidade, brilho ou cor longe do alvo)
      if (Math.abs(u.op - m.opacity) > 0.002 || Math.abs((u.em || 0) - (m.emissiveIntensity || 0)) > 0.002 ||
          Math.abs(u.col.r - m.color.r) + Math.abs(u.col.g - m.color.g) + Math.abs(u.col.b - m.color.b) > 0.003) moving = true;
      m.opacity += (u.op - m.opacity) * f;
      m.color.lerp(u.col, f);
      m.emissiveIntensity += (u.em - m.emissiveIntensity) * f;
      m.visible = m.opacity > 0.01;
      if (u.sheen0) m.sheen = Math.max(0.001, u.sheen0 * m.opacity * m.opacity);
      if (u.cc0) m.clearcoat = Math.max(0.001, u.cc0 * m.opacity * m.opacity);
      m.depthWrite = m.opacity > 0.97;
      const tr = u.kind === 'skin' || m.opacity < 0.995 || (u.kind === 'soft' && this.boneMat.opacity < 0.9);
      if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
      // Com o corte, as peças opacas são desenhadas dos dois lados: o lado de dentro vira a superfície cortada (realism.js).
      let side = m === this.boneMat || m === this.teethMat || u.dbl ? (m.opacity < 0.9 ? THREE.FrontSide : THREE.DoubleSide) : u.side0 ?? m.side;
      if (u.organ && m.opacity < 0.97) side = THREE.FrontSide; // órgão translúcido: só a face de fora
      if (this.cut.on && m.opacity > 0.9) side = ATM_SURF.has(u.key) ? THREE.FrontSide : THREE.DoubleSide;
      if (m.side !== side) { m.side = side; m.needsUpdate = true; }
    }
    return moving;
  }

  // ---------- Categoria e seleção ----------
  setCat(id, move = true) {
    this.stopDemo();
    if (this.ui.cat === 'atm' && id !== 'atm') this.stopJaw();
    this.stopMotion();
    this.accent = new THREE.Color(CAT[id].accent);
    this.ui.cat = id; this.ui.sel = null; this.selLabels = null;
    this.jawIn.visible = this.disc.visible = true;
    this.applyTargets();
    if (move) this.flyTo(CAT[id].view);
    this.emit();
  }
  anchorWorld(it) {
    const a = this.anchors[it.id];
    a.mesh.updateWorldMatrix(true, false);
    const p = a.local.clone().applyMatrix4(a.mesh.matrixWorld);
    if (a.mirror) {
      a.mirror.updateWorldMatrix(true, false);
      const q = v3(-a.local.x, a.local.y, a.local.z).applyMatrix4(a.mirror.matrixWorld);
      if (q.distanceToSquared(this.camera.position) < p.distanceToSquared(this.camera.position)) return q;
    }
    return p;
  }
  viewFor(it) {
    const c = CAT[it.cat].view, v = it.view || {}, a = this.anchors[it.id];
    return { dir: v.dir || c.dir, dist: v.dist || clamp(a.size * 4, 2.8, 4.6), target: [a.local.x, a.local.y, a.local.z] };
  }
  select(id) {
    const it = ITEM[id];
    if (!it) return;
    if (it.cat !== this.ui.cat && this.ui.cat !== 'all') this.setCat(it.cat, false);
    this.accent = new THREE.Color(CAT[it.cat].accent);
    this.stopJaw(); this.stopMotion(); this.stopDemo();
    this.ui.sel = id;
    // Fossa: a mandíbula (e o disco) saem de cena para a cavidade aparecer, vista de baixo.
    this.jawIn.visible = this.disc.visible = !it.noJaw;
    this.selLabels = this.nerveLabels(it.nerves || []);
    this.applyTargets();
    if (this.cut.on) this.focusCut(it); else this.flyTo(this.viewFor(it));
    this.emit();
  }
  deselect() {
    this.stopMotion();
    if (!this.ui.sel) return;
    this.ui.sel = null;
    this.selLabels = null;
    this.jawIn.visible = this.disc.visible = true;
    this.applyTargets();
    this.emit();
  }
  step(d) {
    const sel = this.ui.sel && ITEM[this.ui.sel];
    if (!sel) return;
    const items = currentItems(this.ui.cat);
    this.select(items[(items.indexOf(sel) + d + items.length) % items.length].id);
  }
  setSkin(on) { this.ui.skin = on; this.applyTargets(); this.emit(); }

  // Toque direto no modelo (coordenadas em pontos, relativas à área 3D).
  tap(x, y) {
    if (!this.ready) return;
    const ndc = new THREE.Vector2((x / this.size.w) * 2 - 1, -(y / this.size.h) * 2 + 1);
    const ray = new THREE.Raycaster();
    this.camera.updateMatrixWorld();
    ray.setFromCamera(ndc, this.camera);
    const cands = this.pickables.filter(m => m.visible && m.material.visible && m.material.opacity > 0.05 && this.inCat(m.userData.key));
    const occl = this.boneMat.opacity > 0.9 ? this.boneMeshes.filter(m => m.visible) : [];
    const hit = ray.intersectObjects([...cands, ...occl], false).find(h => !this.isCut(h.point));
    if (this.loc) {
      const k = hit?.object.userData.key, it = this.loc.phase === 'ask' && ITEM[this.loc.qs[this.loc.i]];
      // Folga para o dedo: nervos e artérias têm 1 a 2 pontos na tela. Maior no vazio, menor sobre outra estrutura.
      if (it && !(k && it.keys.includes(k)) && this.screenGap(it, x, y, hit) <= (k && this.keyItem[k] ? 14 : 28)) { this.locAnswer(it.keys[0]); return true; }
      if (k && this.keyItem[k]) this.locAnswer(k);
      return !!k;
    }
    if (hit?.object.userData.key) { this.select(this.keyItem[hit.object.userData.key].id); return true; }
    if (!hit && this.ui.sel) this.deselect();
    return false;
  }

  // Distância na tela (pontos) do toque até a estrutura, ignorando o que fica bem atrás da superfície tocada.
  screenGap(it, x, y, hit) {
    const w = new THREE.Vector3(), p = new THREE.Vector3(), maxD = hit ? hit.distance * 1.05 : Infinity;
    let best = Infinity;
    for (const k of it.keys) for (const m of this.meshesByKey[k] || []) {
      if (!m.visible || !m.material.visible) continue;
      const pos = m.geometry.attributes.position, stepV = Math.max(1, Math.floor(pos.count / 30000));
      for (let i = 0; i < pos.count; i += stepV) {
        w.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
        if (this.isCut(w) || this.camera.position.distanceTo(w) > maxD) continue;
        p.copy(w).project(this.camera);
        if (p.z > 1) continue;
        const d = Math.hypot(((p.x + 1) / 2) * this.size.w - x, ((1 - p.y) / 2) * this.size.h - y);
        if (d < best) best = d;
      }
    }
    return best;
  }

  // ---------- Corte ----------
  isCut(p) { return this.cut.on && this.cut.plane.distanceToPoint(p) < 0; }
  updateCut() {
    const c = this.cut, a = AXES[c.axis];
    c.plane.normal.copy(a.v).multiplyScalar(-c.sign);
    c.plane.constant = c.sign * c.off;
    this.renderer.clippingPlanes = c.on ? [c.plane] : [];
    CAP.value = c.on ? 1 : 0;
    this.ui.cut = { on: c.on, axis: c.axis, depth: clamp((c.off - a.min) / (a.max - a.min), 0, 1) };
  }
  setCut(on) {
    this.cut.on = on;
    this.medialCut = false;
    if (on && this.ui.view === 'medial') this.ui.view = null;
    this.applyTargets();
    const sel = this.ui.sel && ITEM[this.ui.sel];
    if (on && sel) this.focusCut(sel); else if (on) this.setCutAxis(this.cut.axis); else this.updateCut();
    this.emit();
  }
  setCutAxis(axis) {
    const c = this.cut, a = AXES[axis];
    c.axis = axis;
    const sel = this.ui.sel && ITEM[this.ui.sel];
    if (sel) { this.focusCut(sel, axis); this.emit(); return; }
    this.camera.updateMatrixWorld();
    c.sign = Math.sign(this.camera.position.dot(a.v) - this.target.dot(a.v)) || 1;
    c.off = a.def;
    this.updateCut(); this.emit();
  }
  setCutDepth(t) {
    const a = AXES[this.cut.axis];
    this.cut.off = a.min + (a.max - a.min) * t;
    this.updateCut(); this.emit();
  }
  // Corta logo antes da estrutura, do lado da câmera, e gira a câmera para olhar a face cortada.
  focusCut(it, forced) {
    const p = this.anchorWorld(it);
    const axis = forced || (Math.abs(p.x) > 0.18 ? 'x' : 'z');
    const av = AXES[axis].v, sign = axis === 'x' ? Math.sign(p.x) || 1 : 1;
    const box = new THREE.Box3(), all = this.meshesByKey[it.keys[0]] || [];
    const ms = all.filter(m => axis !== 'x' || Math.sign(m.userData.side || sign) === sign || m.userData.side === 0);
    for (const m of ms.length ? ms : all) box.expandByObject(m);
    const hi = sign > 0 ? box.max.dot(av) : box.min.dot(av);
    Object.assign(this.cut, { axis, sign, off: hi + sign * 0.012 });
    this.updateCut();
    const dir = axis === 'x' ? [sign, 0.12, 0.2] : axis === 'z' ? [0.2, 0.12, 1] : [0.2, 1, 0.3];
    this.flyTo({ dir, dist: clamp(this.anchors[it.id].size * 3.4, 2.4, 4), target: [p.x, p.y, p.z], abs: true });
  }

  // ---------- Vistas anatômicas (plano de Frankfurt na horizontal) ----------
  setView(name, side = this.ui.side) {
    this.ui.view = name; this.ui.side = side;
    if (!name) { this.emit(); return; }
    if (name === 'medial') {
      this.medialCut = !this.cut.on || this.medialCut;
      this.cut.on = true;
      Object.assign(this.cut, { axis: 'x', sign: -side, off: 0 });
      this.applyTargets(); this.updateCut();
    } else if (this.medialCut) {
      this.medialCut = false; this.cut.on = false;
      this.applyTargets(); this.updateCut();
    }
    let target = [0, 0.02, 0.12], dist = 5.4;
    const sel = this.ui.sel && ITEM[this.ui.sel];
    if (sel) {
      const p = this.anchorWorld(sel);
      target = [name === 'frontal' ? p.x : Math.abs(p.x) * side, p.y, p.z];
      dist = clamp(this.anchors[sel.id].size * 3.4, 2.4, 4);
    } else if (this.ui.cat === 'atm') { target = [0.42 * side, -0.1, -0.08]; dist = 2.2; }
    if (name === 'medial' && !sel) target = [0.05 * side, -0.1, 0.1];
    this.flyTo({ dir: VIEWS[name].dir(side), dist, target, abs: true });
    this.emit();
  }
  currentSide() { return Math.sin(this.sph.phi) * Math.sin(this.sph.theta) < 0 ? -1 : 1; }

  // ---------- Abertura da boca (ATM) ----------
  setJaw(p) {
    const rot = p < 0.4 ? (p / 0.4) * 0.2 : 0.2 + ((p - 0.4) / 0.6) * 0.3;
    const tr = p < 0.4 ? 0 : (p - 0.4) / 0.6;
    this.jaw.rotation.x = rot;
    this.jaw.position.set(this.PIVOT.x, this.PIVOT.y - 0.035 * tr, this.PIVOT.z + 0.12 * tr);
    this.disc.position.set(0, -0.03 * tr, 0.1 * tr);
  }
  setJawPose(rot, dy, dz) { this.jaw.rotation.x = rot; this.jaw.position.set(this.PIVOT.x, this.PIVOT.y - dy, this.PIVOT.z + dz); }
  stopJaw() {
    if (!this.jawAnim) return;
    this.jawAnim = null; this.setJaw(0);
    this.ui.jaw = false; this.ui.caption = null;
    this.applyTargets(); this.emit();
  }
  stepJaw(t) {
    const j = this.jawAnim;
    if (!j) return;
    const T = (t - j.t0) / 1000;
    if (T < 0) return;
    let p, step;
    if (T < 1.8) { p = easeInOut(T / 1.8); step = p < 0.4 ? 0 : 1; }
    else if (T < 2.6) { p = 1; step = 1; }
    else if (T < 4.2) { p = 1 - easeInOut((T - 2.6) / 1.6); step = 2; }
    else { this.stopJaw(); return; }
    this.setJaw(p);
    if (j.step !== step) { j.step = step; this.setUI({ caption: JAW_STEPS[step] }); }
  }

  // ---------- Movimento de cada músculo (contração ao longo do eixo do feixe) ----------
  muscleAxis(mesh, rule) {
    const pos = mesh.geometry.attributes.position, c = v3(), p = v3();
    for (let i = 0; i < pos.count; i++) c.add(p.fromBufferAttribute(pos, i));
    c.divideScalar(pos.count);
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
    const e0 = c.clone().addScaledVector(ax, lo), e1 = c.clone().addScaledVector(ax, hi), mc = this.mouthC;
    const score = e => rule === 'top' ? e.y : rule === 'bottom' ? -e.y : rule === 'medial' ? -Math.abs(e.x) : rule === 'lateral' ? Math.abs(e.x)
      : rule === 'front' ? e.z : rule === 'back' ? -e.z : e.distanceTo(mc);
    const [fixed, moving] = score(e0) >= score(e1) ? [e0, e1] : [e1, e0];
    return { c, ax, fixed, moving };
  }
  scaleAlong(f, ax, s) {
    const m = new THREE.Matrix4(), k = s - 1;
    m.set(1 + k * ax.x * ax.x, k * ax.x * ax.y, k * ax.x * ax.z, 0,
      k * ax.y * ax.x, 1 + k * ax.y * ax.y, k * ax.y * ax.z, 0,
      k * ax.z * ax.x, k * ax.z * ax.y, 1 + k * ax.z * ax.z, 0, 0, 0, 0, 1);
    return new THREE.Matrix4().makeTranslation(f.x, f.y, f.z).multiply(m).multiply(new THREE.Matrix4().makeTranslation(-f.x, -f.y, -f.z));
  }
  pulseMatrix(part, mv, p) {
    if (part.info) return this.scaleAlong(part.info.fixed, part.info.ax, 1 - (mv.amount ?? 0.16) * p);
    const c = part.center, s = 1 - 0.1 * p;
    return new THREE.Matrix4().makeTranslation(c.x, c.y, c.z).multiply(new THREE.Matrix4().makeScale(s, s, s)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z));
  }
  makeParts(it, arrows) {
    const mv = it.motion;
    return (this.meshesByKey[it.keys[0]] || []).map(mesh => {
      const info = mv.fixed === 'ring' ? null : this.muscleAxis(mesh, mv.fixed);
      let arrow = null;
      if (info && arrows) {
        const dir = info.fixed.clone().sub(info.moving).normalize();
        arrow = new THREE.ArrowHelper(dir, info.moving.clone().addScaledVector(dir, -0.09), 0.11, 0x1b1d20, 0.04, 0.028);
        arrow.traverse(o => { if (o.material) { o.material.depthTest = false; o.material.transparent = true; } o.renderOrder = 10; });
        mesh.parent.add(arrow);
      }
      mesh.geometry.boundingBox || mesh.geometry.computeBoundingBox();
      mesh.matrixAutoUpdate = false;
      return { mesh, info, arrow, mv, center: mesh.geometry.boundingBox.getCenter(v3()) };
    });
  }
  organParts(kind) {
    const parts = [];
    for (const [role, keys] of ORGAN[kind].groups) {
      const ms = keys.flatMap(k => this.meshesByKey[k] || []), box = new THREE.Box3();
      for (const m of ms) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox); }
      const c = box.getCenter(v3());
      for (const m of ms) { m.matrixAutoUpdate = false; parts.push({ mesh: m, role, c, top: box.max.y }); }
    }
    return parts;
  }
  // Aplica a pose do instante T (s) e devolve a fase (índice do texto).
  poseOrgan(kind, parts, T) {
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
    // respiração: os pulmões crescem para baixo (o ápice fica parado) e o diafragma desce ~1,5 cm
    const r = (1 - Math.cos(ph * Math.PI * 2)) / 2;
    for (const p of parts) {
      if (p.role === 'l') p.mesh.matrix.copy(scaleAt(p.c.x, p.top, p.c.z, 1 + 0.035 * r, 1 + 0.07 * r, 1 + 0.04 * r));
      else p.mesh.matrix.makeTranslation(0, -0.15 * r, 0.01 * r);
      p.mesh.matrixWorldNeedsUpdate = true;
    }
    return ph < 0.5 ? 0 : 1;
  }
  playMotion() {
    const it = this.ui.sel && ITEM[this.ui.sel];
    if (!it?.motion) return;
    this.stopMotion(); this.stopJaw();
    if (it.motion.organ) {
      const kind = it.motion.organ;
      this.motion = { it, organ: kind, parts: this.organParts(kind), t0: now(), phase: -1 };
      this.setUI({ motion: true, caption: ORGAN_TEXT[kind][0] });
      return;
    }
    this.motion = { it, parts: this.makeParts(it, true), t0: now() };
    this.setUI({ motion: true, caption: it.motion.text });
  }
  stopMotion() {
    if (!this.motion) return;
    for (const p of this.motion.parts) { p.mesh.matrix.identity(); p.mesh.matrixAutoUpdate = true; p.arrow?.removeFromParent(); }
    this.motion = null;
    this.setJawPose(0, 0, 0);
    this.setUI({ motion: false, caption: null });
  }
  stepMotion(t) {
    const m = this.motion;
    if (!m) return;
    if (m.organ) {
      const T = (t - m.t0) / 1000, o = ORGAN[m.organ];
      if (T > o.period * o.cycles) { this.stopMotion(); return; }
      const ph = this.poseOrgan(m.organ, m.parts, T);
      if (ph !== m.phase) { m.phase = ph; this.setUI({ caption: ORGAN_TEXT[m.organ][ph] }); }
      return;
    }
    const T = (t - m.t0) / 1000, cycle = 1.8;
    if (T > cycle * 3) { this.stopMotion(); return; }
    const p = (1 - Math.cos(((T % cycle) / cycle) * Math.PI * 2)) / 2, mv = m.it.motion;
    for (const part of m.parts) {
      part.mesh.matrix.copy(this.pulseMatrix(part, mv, p));
      part.mesh.matrixWorldNeedsUpdate = true;
      if (part.arrow) part.arrow.visible = p > 0.08;
    }
    if (mv.jaw === 'close') this.setJawPose(0.32 * (1 - p), 0.012 * (1 - p), 0.03 * (1 - p));
    else if (mv.jaw === 'protrude') this.setJawPose(0.05 * p, 0.015 * p, 0.07 * p);
  }

  // ---------- Demonstração: as estruturas da aba funcionando juntas ----------
  // custom: passos de um vídeo; after: id do item cuja ficha reabre no fim.
  startDemo(custom, after) {
    this.stopMotion(); this.stopJaw();
    if (this.ui.sel) this.deselect();
    const steps = custom || DEMOS[this.ui.cat] || [];
    if (!steps.length) return;
    this.demo = { steps, i: -1, t0: 0, parts: [], labels: [], ctx: new Set(), after };
    if (this.ui.cat === 'atm') {
      // Só a articulação do lado da câmera, de perto, com o osso opaco como num crânio real.
      const s = this.camera.position.x < 0 ? -1 : 1, c = this.condyles[s];
      this.demo.atm = { s };
      this.flyTo({ dir: [s, -0.12, 0.18], dist: 1.2, target: [c.x, c.y - 0.04, c.z + 0.06], abs: true });
    } else this.flyTo(CAT[this.ui.cat].view);
    this.ui.demo = true;
    this.nextDemoStep(now() + (this.reduce ? 0 : 500));
  }
  nextDemoStep(t) {
    const d = this.demo;
    this.clearDemoParts();
    d.i++;
    if (d.i >= d.steps.length) { const after = d.after; this.stopDemo(); if (after) this.select(after); return; }
    const st = d.steps[d.i], items = st.ids.map(id => ITEM[id]).filter(Boolean);
    d.active = new Set(items.flatMap(i => i.keys));
    d.bone = st.bone ?? 1;
    // Nos passos da fossa e da eminência a mandíbula sai de cena, para a cavidade aparecer vista de baixo.
    this.jawIn.visible = this.disc.visible = !st.noJaw;
    d.dim = d.atm ? 0.15 : 0.22;
    // Peças de referência do passo (na ATM, por padrão côndilo, fossa, eminência e disco).
    d.ctx = new Set(st.ctx || (d.atm ? ATM_CTX : []));
    d.nerves = new Set(st.nerves || []);
    d.t0 = t;
    // Cada passo dura o tempo de ler o texto (entre 3,2 e 8 s).
    d.dur = clamp(st.text.length / 22, 3.2, 8);
    d.jaw0 = this.jaw.rotation.x;
    if (d.atm && st.look) {
      const c = this.condyles[d.atm.s], [x, y, z] = st.look;
      this.flyTo({ dir: [x * d.atm.s, y, z], dist: 0.95, target: [c.x, c.y + (y < -0.3 ? 0.01 : -0.06), c.z + 0.05], abs: true });
    }
    if (st.view) this.flyTo(st.view);
    d.labels = [
      ...(st.labels === false ? [] : items.map(i => ({ text: i.name, color: TINTS[i.keys[0]] || this.colorFor(i.keys[0]), get: () => this.anchorWorld(i) }))),
      ...(st.marks === 'spaces' ? this.spaceMarks() : []),
      ...this.nerveLabels(st.nerves || []),
    ];
    d.organ = st.anim || null;
    d.parts = st.anim ? this.organParts(st.anim) : items.filter(i => i.motion && !i.motion.organ).flatMap(i => this.makeParts(i, false));
    this.applyTargets();
    this.setUI({ caption: st.text, demoStep: `${d.i + 1}/${d.steps.length}` });
  }
  // Rótulos dos nervos (itens da aba Trigêmeo) que inervam um dente.
  nerveLabels(ks) {
    return ks.map(k => ITEMS.find(i => i.cat === 'trig' && i.keys[0] === k)).filter(Boolean)
      .map(i => ({ text: i.name, color: COLORS.nerve, get: () => this.anchorWorld(i) }));
  }
  // Pontos dos dois espaços da ATM: logo acima e logo abaixo do disco, no lado da vista.
  spaceMarks() {
    const m = this.meshesByKey.disco.find(x => x.userData.side === this.demo.atm.s), box = new THREE.Box3();
    const at = up => () => { box.setFromObject(m); const c = box.getCenter(v3()); return v3(c.x, up ? box.max.y + 0.012 : box.min.y - 0.012, c.z); };
    return [{ text: 'Espaço superior', color: COLORS.fossa, get: at(true) }, { text: 'Espaço inferior', color: COLORS.condilo, get: at(false) }];
  }
  // Na aba ATM, só a articulação do lado da câmera: na vista lateral a do outro lado fica atrás e embaralha.
  stepAtmSide() {
    const x = this.camera.position.x, near = this.ui.cat === 'atm' && Math.abs(x) > 0.6 ? Math.sign(x) : 0;
    for (const k of this.atmKeys) for (const m of this.meshesByKey[k] || []) m.visible = !near || m.userData.side === near;
  }
  clearDemoParts() {
    for (const p of this.demo?.parts || []) { p.mesh.matrix.identity(); p.mesh.matrixAutoUpdate = true; }
    if (this.demo) this.demo.parts = [];
  }
  stopDemo() {
    if (!this.demo) return;
    this.clearDemoParts();
    this.demo = null;
    this.jawIn.visible = this.disc.visible = true;
    this.jaw.rotation.set(0, 0, 0);
    this.setJaw(0);
    this.applyTargets();
    this.setUI({ demo: false, caption: null, demoStep: null });
  }
  stepDemo(t) {
    const d = this.demo;
    if (!d || t < d.t0) return;
    const T = (t - d.t0) / 1000;
    if (T >= d.dur) { this.nextDemoStep(t); return; }
    const u = T / d.dur, pulse = (1 - Math.cos(u * Math.PI * 2)) / 2, ramp = easeInOut(Math.min(1, u * 1.4));
    if (d.organ) { this.poseOrgan(d.organ, d.parts, T); return; }
    for (const p of d.parts) { p.mesh.matrix.copy(this.pulseMatrix(p, p.mv, pulse)); p.mesh.matrixWorldNeedsUpdate = true; }
    const mode = d.steps[d.i].jaw;
    this.jaw.rotation.y = 0;
    if (mode === 'open') this.setJawPose(0.32 * ramp, 0.012 * ramp, 0.03 * ramp);
    else if (mode === 'close') this.setJawPose(0.32 * (1 - ramp), 0.012 * (1 - ramp), 0.03 * (1 - ramp));
    else if (mode === 'side') { this.setJawPose(0.06, 0.004, 0.01); this.jaw.rotation.y = 0.07 * Math.sin(u * Math.PI); }
    else if (mode === 'atmOpen') this.setJaw(ramp);
    else if (mode === 'atmRot') this.setJaw(0.4 * ramp);
    else if (mode === 'atmTrans') this.setJaw(0.4 + 0.6 * ramp);
    else if (mode === 'atmClose') this.setJaw(1 - ramp);
    else if (mode === 'ajar') { const r = lerp(d.jaw0, 0.13, ramp); this.setJawPose(r, 0.004 * r / 0.13, 0.012 * r / 0.13); }
  }

  // ---------- Nomes: o nome de cada estrutura visível da aba, ligado a ela por uma linha ----------
  setNames(on) { this.namesOn = on; this.names = null; this.ui.names = on; this.emit(); }
  tabNames() {
    if (!this.namesOn || this.ui.cat === 'all') return null;
    if (this.names?.cat === this.ui.cat && this.names.v === this.namesV) return this.names.list;
    const seen = new Set();
    const list = currentItems(this.ui.cat).filter(it => {
      const k = it.keys[0], m = this.mats[k];
      if (!m || !this.anchors[it.id] || seen.has(k) || m.userData.op < 0.25) return false;
      seen.add(k);
      return true;
    }).map(it => ({ text: it.name, color: TINTS[it.keys[0]] || this.colorFor(it.keys[0]), get: () => this.anchorWorld(it), small: true }));
    this.names = { cat: this.ui.cat, v: this.namesV, list };
    return list;
  }

  // ---------- Linha de chamada ----------
  // moving: câmera ou modelo em movimento neste quadro.
  stepCallout(moving) {
    const sel = (this.ui.sel && ITEM[this.ui.sel]) || (this.loc?.show && ITEM[this.loc.show]);
    const c = this.callout;
    // Rótulos da demonstração: nome de cada estrutura da vez, na posição da tela.
    const W = this.size.w, H = this.size.h;
    // Com uma ficha aberta (nervos do dente), os rótulos ficam do lado oposto ao da etiqueta da estrutura.
    const list = this.demo ? this.demo.labels : this.ui.sel ? this.selLabels : this.tabNames(), opp = sel && !this.demo ? (c.x >= W / 2 ? -1 : 1) : 0;
    if (list?.length && list[0].small) {
      // Nomes da aba: somem enquanto o modelo gira e são posicionados uma vez quando ele para. Assim a tela
      // (React) não é refeita a cada quadro, e só ficam os mais à frente e afastados entre si.
      if (moving || list !== this.namesShown) { this.namesStill = 0; this.namesShown = list; c.labels = null; }
      else if (++this.namesStill === 3) c.labels = this.pickNames(list, W, H);
    } else {
      this.namesShown = null;
      c.labels = list?.length ? list.map(l => {
        const p = l.get().project(this.camera);
        return { text: l.text, color: l.color, x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H, side: opp, small: l.small };
      }) : null;
    }
    if (!sel) { c.visible = false; return; }
    const p = this.anchorWorld(sel).project(this.camera);
    c.visible = p.z < 1 && Math.abs(p.x) < 1.2 && Math.abs(p.y) < 1.2;
    c.x = ((p.x + 1) / 2) * this.size.w;
    c.y = ((1 - p.y) / 2) * this.size.h;
  }
  // Até 6 nomes: os mais próximos da câmera, dentro da área livre da tela e a pelo menos 34 pt uns dos outros.
  pickNames(list, W, H) {
    const top = (this.insetTop || 0) + 8, bottom = H - this.inset - 10, right = W - this.insetR - 12;
    const pts = list.map(l => {
      const q = l.get(), d = q.distanceToSquared(this.camera.position), p = q.project(this.camera);
      return { l, d, z: p.z, x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H };
    }).filter(p => p.z < 1 && p.x > 12 && p.x < right && p.y > top && p.y < bottom).sort((a, b) => a.d - b.d);
    const keep = [];
    for (const p of pts) {
      if (keep.length >= 6) break;
      if (keep.every(k => Math.hypot(k.x - p.x, k.y - p.y) > 34)) keep.push(p);
    }
    return keep.length ? keep.map(p => ({ text: p.l.text, color: p.l.color, x: p.x, y: p.y, side: 0, small: true })) : null;
  }

  // ---------- Simulado no 3D: aparece o nome e a pessoa toca na estrutura no modelo ----------
  // Estruturas que dá para tocar: têm peça no modelo e aparecem na vista da aba (as de véu zero ficam de fora).
  locPool(cat) {
    const seen = new Set();
    return ITEMS.filter(it => {
      if (it.cat === 'all' || (cat !== 'all' && it.cat !== cat) || !this.anchors[it.id] || !it.keys.every(k => this.mats[k])) return false;
      if (!it.keys.some(k => (this.keyItem[k]?.veil ?? 1) > 0.2)) return false;
      const sig = it.keys.slice().sort().join();
      if (seen.has(sig)) return false;
      seen.add(sig);
      return true;
    }).map(it => it.id);
  }
  startLocate(cat, n = 10, ids = null) {
    if (!this.ready) return;
    this.loc = null;
    this.deselect(); this.stopDemo(); this.stopMotion(); this.stopJaw();
    if (this.cut.on) this.setCut(false);
    const pool = ids ? ids.filter(id => ITEM[id]) : shuffle(this.locPool(cat)).slice(0, n);
    if (!pool.length) return;
    if (this.namesBefore == null) this.namesBefore = this.namesOn;
    this.namesOn = false; this.ui.names = false; this.names = null;
    this.loc = { cat, qs: pool, i: 0, res: [], phase: 'ask', show: null, got: null };
    this.askLoc(true);
  }
  askLoc(first) {
    const L = this.loc, it = ITEM[L.qs[L.i]];
    L.phase = 'ask'; L.show = null; L.got = null;
    if (first || it.cat !== this.ui.cat) this.setCat(it.cat);
    else { this.applyTargets(); this.flyTo(CAT[this.ui.cat].view); }
    this.syncLoc();
  }
  // key: chave da peça tocada, ou null para "não sei".
  locAnswer(key) {
    const L = this.loc;
    if (!L || L.phase !== 'ask') return;
    const it = ITEM[L.qs[L.i]], ok = !!key && it.keys.includes(key);
    L.got = key ? this.keyItem[key]?.id ?? null : null;
    L.res.push({ id: it.id, ok, got: L.got });
    L.phase = 'fb'; L.show = it.id;
    this.applyTargets();
    if (!ok) this.flyTo(this.viewFor(it));
    this.syncLoc();
  }
  locNext() {
    const L = this.loc;
    if (!L) return;
    L.i++;
    if (L.i < L.qs.length) { this.askLoc(false); return; }
    L.phase = 'end'; L.show = null;
    this.applyTargets();
    this.syncLoc();
  }
  endLocate() {
    if (!this.loc) return;
    this.loc = null; this.ui.loc = null;
    this.namesOn = !!this.namesBefore; this.ui.names = this.namesOn; this.names = null; this.namesBefore = null;
    this.applyTargets();
    this.emit();
  }
  syncLoc() {
    const L = this.loc, n = L.qs.length;
    this.ui.loc = {
      cat: L.cat, i: L.i, n, phase: L.phase, id: L.qs[Math.min(L.i, n - 1)], show: L.show, got: L.got,
      res: L.res.map(r => ({ ...r })),
    };
    this.emit();
  }

  // ---------- Laço ----------
  frame(t) {
    if (!this.ready) return;
    const dt = Math.min(0.05, (t - (this.last ?? t)) / 1000);
    this.last = t;
    if (Math.abs(this.insetTarget - this.inset) > 0.5 || Math.abs(this.insetRTarget - this.insetR) > 0.5) {
      const f = 1 - Math.exp(-dt / 0.1);
      this.inset += (this.insetTarget - this.inset) * f;
      this.insetR += (this.insetRTarget - this.insetR) * f;
      this.updateProjection();
    }
    this.stepFly(t); this.stepOrbit(dt);
    this.stepJaw(t); this.stepMotion(t); this.stepDemo(t);
    this.camera.position.setFromSpherical(this.sph).add(this.target);
    this.camera.lookAt(this.target);
    const fading = this.stepMaterials(dt);
    // Só desenha quando algo mudou: câmera, mandíbula, corte, materiais em transição ou animação em curso.
    // Parado, o celular não gasta bateria nem esquenta redesenhando a mesma imagem.
    if (this.web) this.fitBuffer();
    const p = this.camera.position, q = this.camera.quaternion, j = this.jaw, d = this.disc, pl = this.cut.plane;
    const sig = [p.x, p.y, p.z, q.x, q.y, q.z, q.w, this.inset, this.insetR, this.insetTop,
      j?.rotation.x, j?.rotation.y, j?.rotation.z, j?.position.x, j?.position.z, d?.position.x, d?.position.y, d?.position.z,
      this.cut.on, pl.constant, pl.normal.x, pl.normal.y, pl.normal.z, this.jawIn?.visible].map(v => typeof v === 'number' ? v.toFixed(5) : String(v)).join();
    const busy = this.fly || this.dragging || this.motion || this.demo || this.jawAnim || this.vel.th || this.vel.ph;
    const moving = !!busy || !!fading || sig !== this.sig;
    if (this.dirty || moving) {
      this.sig = sig; this.dirty = false;
      this.renderer.render(this.scene, this.camera);
      this.gl.endFrameEXP?.();
    }
    this.stepAtmSide();
    this.stepCallout(moving);
    for (const cb of this.frameListeners) cb(this.callout);
  }
  dispose() {
    this.ready = false;
    this.listeners.clear(); this.frameListeners.clear();
    try { this.renderer.dispose(); } catch {}
  }
}
const now = () => (globalThis.performance?.now ? performance.now() : Date.now());
