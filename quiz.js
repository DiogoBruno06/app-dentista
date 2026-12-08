// Tela de questões (#questoes): modo Treino (corrige na hora), modo Simulado (corrige só no fim)
// e modo No 3D ("Onde fica?": aparece o nome e a pessoa toca na estrutura no modelo; roda dentro do atlas, em app.js).
// Uma aba por tema do atlas; as perguntas saem das fichas e as fotos reais vêm de media.js.
import { CATS, ITEMS } from './data.js';
import { makeQuestion } from './quizgen.js';
import { PHOTO, photosFor, PLATES, plateFor } from './media.js';

const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const btn = (cls, text, on) => { const b = el('button', cls, text); b.type = 'button'; if (on) b.addEventListener('click', on); return b; };
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const SIZES = [10, 20, 30, 50];

// Placar do treino e histórico de simulados, guardados no aparelho.
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let score = load('atlas-questoes', {});
let history = load('atlas-simulados', []);

const view = $('#quizView'), root = $('#qzRoot');
const recent = {};
const st = { mode: 'treino', cat: 'face', size: 20, q: null, exam: null };

// Imagem da questão: a primeira foto real isolada; nos dentes, a arcada com o dente circulado;
// sem foto, a prancha do Gray que o atlas mostra.
function figure(id) {
  const p = photosFor(id);
  if (!p) {
    const it = ITEMS.find(i => i.id === id), pl = it && plateFor(it);
    if (!pl) return null;
    const f = el('figure', 'foto qz-foto qz-plate'), w = el('div', 'fw'), img = el('img');
    img.src = 'assets/gray/' + pl + '.png'; img.alt = PLATES[pl]; img.loading = 'lazy';
    w.append(img);
    f.append(w, el('figcaption', null, `${PLATES[pl]}. Gray's Anatomy (1918), prancha ${pl.slice(4)}, domínio público.`));
    return f;
  }
  const name = p.singles[0] || p.arch, marks = p.singles[0] ? [] : p.marks;
  const f = el('figure', 'foto qz-foto'), w = el('div', 'fw'), img = el('img');
  img.src = 'assets/fotos/' + name + '.jpg'; img.alt = PHOTO[name] || ''; img.loading = 'lazy';
  w.append(img);
  for (const [x, y] of marks) { const m = el('span', 'fmark'); m.style.left = x + '%'; m.style.top = y + '%'; w.append(m); }
  f.append(w, el('figcaption', null, PHOTO[name] || ''));
  return f;
}
const openAtlas = id => {
  if (window.__atlasReady) window.dispatchEvent(new CustomEvent('atlas:open', { detail: id }));
  else window.__atlasPending = id;
  location.hash = 'atlas';
};

// Enunciado: rótulo do tópico, pergunta e (no tipo "sobre X") a foto já junto, pois o nome está à mostra.
function stem(q, withFig) {
  const box = el('div', 'qz-stem');
  // Sem rótulo acima do título: o tópico vai na linha de apoio, junto do que ele explica.
  if (q.kind === 'which') box.append(el('h2', 'qz-q', q.prompt), el('p', 'qz-sub', `Trecho da ficha, no tópico “${q.label.toLowerCase()}”:`), el('blockquote', 'qz-quote', q.quote));
  else {
    box.append(el('h2', 'qz-q', q.prompt), el('p', 'qz-sub', `Qual alternativa está certa sobre “${q.label.toLowerCase()}”?`));
    const f = withFig && figure(q.id); if (f) box.append(f);
  }
  return box;
}
function explain(q, ok, picked) {
  const fb = el('div', 'qz-fb');
  fb.dataset.state = ok ? 'ok' : 'no';
  if (picked !== undefined) fb.append(el('p', 'qz-fb-t', ok ? 'Certo!' : picked == null ? 'Sem resposta.' : 'Não foi dessa vez.'));
  const ex = el('p', 'qz-fb-x');
  ex.append(el('b', null, ITEM[q.id].name), ` · ${q.label}: ${q.answer}`);
  fb.append(ex);
  // No tipo "que estrutura é esta?" a foto (com legendas) só aparece depois de responder.
  if (q.kind === 'which') { const f = figure(q.id); if (f) fb.append(f); }
  return fb;
}
function options(q, picked, onPick, reveal) {
  const list = el('div', 'qz-opts');
  list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Alternativas');
  q.options.forEach((o, i) => {
    const b = btn('qz-opt', null, () => onPick(i));
    b.append(el('span', 'qz-letter', 'ABCD'[i]), el('span', 'qz-text', o.text));
    if (reveal) {
      b.disabled = true;
      if (o.ok) b.dataset.state = 'ok'; else if (i === picked) b.dataset.state = 'no';
    } else b.setAttribute('aria-pressed', i === picked);
    list.append(b);
  });
  return list;
}

// ---------- Cabeçalho: modo e temas ----------
function header(locked) {
  const frag = document.createDocumentFragment();
  const seg = el('div', 'qz-mode');
  seg.setAttribute('role', 'tablist'); seg.setAttribute('aria-label', 'Modo');
  for (const [id, name] of [['treino', 'Treino'], ['simulado', 'Simulado'], ['localizar', 'No 3D']]) {
    const b = btn(null, name, () => { if (st.mode !== id) { st.mode = id; render(); } });
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', st.mode === id);
    seg.append(b);
  }
  frag.append(seg);
  if (locked) return frag;
  const tabs = el('div', 'qz-themes');
  tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Temas');
  for (const c of CATS) {
    const b = btn(null, c.name, () => { if (st.cat !== c.id) { st.cat = c.id; st.q = null; render(); } });
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', st.cat === c.id);
    b.style.setProperty('--accent', c.accent);
    tabs.append(b);
  }
  frag.append(tabs);
  return frag;
}

// ---------- Treino: uma questão por vez, corrigida na hora ----------
function treino() {
  if (!st.q) st.q = { q: makeQuestion(ITEMS, st.cat, recent[st.cat] ??= new Set()), picked: null };
  const { q, picked } = st.q, s = score[st.cat];
  const bar = el('div', 'qz-bar');
  bar.append(el('p', 'qz-score', s?.n ? `${s.ok} de ${s.n} certas nesta aba` : 'Nenhuma resposta ainda nesta aba'));
  if (s?.n) bar.append(btn('qz-reset', 'Zerar placar', () => { delete score[st.cat]; store('atlas-questoes', score); render(); }));
  root.append(bar);
  const card = el('div', 'qz-card');
  if (!q) { card.append(el('p', 'qz-none', 'Ainda não há questões para esta aba.')); root.append(card); return; }
  const done = picked != null;
  card.append(stem(q, true), options(q, picked, i => {
    if (done) return;
    st.q.picked = i;
    const t = score[st.cat] ??= { ok: 0, n: 0 };
    t.n++; if (q.options[i].ok) t.ok++;
    store('atlas-questoes', score);
    render(); root.querySelector('.qz-fb')?.scrollIntoView({ block: 'nearest' });
  }, done));
  if (done) {
    const fb = explain(q, q.options[picked].ok, picked), acts = el('div', 'qz-acts');
    const nx = btn('qz-btn qz-next', 'Próxima', () => { st.q = null; render(); view.scrollTo(0, 0); });
    acts.append(btn('qz-btn', 'Ver no atlas', () => openAtlas(q.id)), nx);
    fb.append(acts); card.append(fb);
    requestAnimationFrame(() => nx.focus({ preventScroll: true }));
  }
  root.append(card);
}

// ---------- Simulado: várias questões, respostas só no fim ----------
function newExam(cat, n, from) {
  const qs = [];
  if (from) for (const q of from) qs.push({ ...q, options: [...q.options].sort(() => Math.random() - 0.5) });
  else {
    const seen = new Set(), used = new Set();
    for (let tries = 0; qs.length < n && tries < n * 3; tries++) {
      const q = makeQuestion(ITEMS, cat, used);
      if (!q) break;
      const k = q.id + '|' + q.label;
      if (seen.has(k)) continue;
      seen.add(k); qs.push(q);
    }
  }
  st.exam = { cat, qs, ans: qs.map(() => null), i: 0, done: false, confirm: false };
}
function setup() {
  const card = el('div', 'qz-card qz-setup');
  card.append(el('h2', 'qz-q', 'Simulado'), el('p', 'qz-sub', `Tema: ${CAT[st.cat].name}. Responda todas as questões; a correção, com as respostas certas, aparece só quando você enviar.`));
  card.append(el('p', 'qz-label', 'Número de questões'));
  const chips = el('div', 'qz-sizes');
  for (const n of SIZES) {
    const b = btn(null, String(n), () => { st.size = n; render(); });
    b.setAttribute('aria-pressed', st.size === n);
    chips.append(b);
  }
  card.append(chips, btn('qz-btn qz-next qz-start', 'Começar simulado', () => { newExam(st.cat, st.size); render(); view.scrollTo(0, 0); }));
  const past = history.filter(h => h.cat === st.cat).slice(0, 5);
  if (past.length) {
    card.append(el('p', 'qz-label', 'Últimos simulados deste tema'));
    const ul = el('ul', 'qz-hist');
    for (const h of past) ul.append(el('li', null, `${new Date(h.at).toLocaleDateString('pt-BR')} · ${h.ok} de ${h.n} (${Math.round(100 * h.ok / h.n)}%)`));
    card.append(ul);
  }
  root.append(card);
}
function run() {
  const ex = st.exam, q = ex.qs[ex.i], n = ex.qs.length, answered = ex.ans.filter(a => a != null).length;
  const top = el('div', 'qz-bar');
  top.append(el('p', 'qz-score', `${CAT[ex.cat].name} · questão ${ex.i + 1} de ${n} · ${answered} ${answered === 1 ? 'respondida' : 'respondidas'}`));
  top.append(btn('qz-reset', 'Desistir', () => { st.exam = null; render(); }));
  root.append(top);
  // Mapa das questões: toque para pular; as respondidas ficam marcadas.
  const grid = el('div', 'qz-grid');
  grid.setAttribute('aria-label', 'Ir para a questão');
  ex.qs.forEach((_, j) => {
    const b = btn(null, String(j + 1), () => { ex.i = j; ex.confirm = false; render(); });
    if (ex.ans[j] != null) b.dataset.state = 'done';
    if (j === ex.i) b.setAttribute('aria-current', 'true');
    grid.append(b);
  });
  root.append(grid);
  const card = el('div', 'qz-card');
  card.append(stem(q, true), options(q, ex.ans[ex.i], i => { ex.ans[ex.i] = i; ex.confirm = false; render(); }, false));
  const nav = el('div', 'qz-acts');
  const prev = btn('qz-btn', 'Anterior', () => { ex.i--; ex.confirm = false; render(); });
  prev.disabled = ex.i === 0;
  const last = ex.i === n - 1;
  nav.append(prev, last ? btn('qz-btn qz-next', 'Enviar simulado', submit) : btn('qz-btn qz-next', 'Próxima', () => { ex.i++; render(); }));
  card.append(nav);
  if (!last) card.append(btn('qz-link', 'Enviar simulado agora', submit));
  if (ex.confirm) {
    const w = el('div', 'qz-confirm');
    const miss = n - answered;
    w.append(el('p', null, `${miss === 1 ? 'Falta 1 questão' : `Faltam ${miss} questões`} sem resposta; elas contam como erradas.`));
    const a = el('div', 'qz-acts');
    a.append(btn('qz-btn', 'Continuar respondendo', () => { ex.confirm = false; const j = ex.ans.findIndex(x => x == null); if (j >= 0) ex.i = j; render(); }),
      btn('qz-btn qz-next', 'Enviar assim mesmo', () => finish()));
    w.append(a); card.append(w);
  }
  root.append(card);
}
function submit() {
  const ex = st.exam;
  if (ex.ans.some(a => a == null)) { ex.confirm = true; render(); root.querySelector('.qz-confirm')?.scrollIntoView({ block: 'nearest' }); return; }
  finish();
}
function finish() {
  const ex = st.exam;
  ex.done = true;
  const ok = ex.qs.filter((q, j) => ex.ans[j] != null && q.options[ex.ans[j]].ok).length;
  history.unshift({ cat: ex.cat, n: ex.qs.length, ok, at: Date.now() });
  history = history.slice(0, 40); store('atlas-simulados', history);
  render(); view.scrollTo(0, 0);
}
function result() {
  const ex = st.exam, n = ex.qs.length;
  const right = j => ex.ans[j] != null && ex.qs[j].options[ex.ans[j]].ok;
  const ok = ex.qs.filter((_, j) => right(j)).length, pct = Math.round(100 * ok / n);
  const sum = el('div', 'qz-card qz-result');
  sum.append(el('h2', 'qz-big', `${ok} de ${n}`), el('p', 'qz-sub', `Simulado de ${CAT[ex.cat].name}: ${pct}% de acertos. ${pct >= 80 ? 'Muito bem!' : pct >= 60 ? 'Bom caminho: revise as que errou.' : 'Vale revisar as fichas das que errou.'}`));
  // Acertos por tema (no simulado de todos os temas).
  if (ex.cat === 'all') {
    const by = {};
    ex.qs.forEach((q, j) => { const c = ITEM[q.id].cat, t = by[c] ??= { ok: 0, n: 0 }; t.n++; if (right(j)) t.ok++; });
    const ul = el('ul', 'qz-hist');
    for (const c of CATS) if (by[c.id]) ul.append(el('li', null, `${c.name}: ${by[c.id].ok} de ${by[c.id].n}`));
    sum.append(ul);
  }
  const acts = el('div', 'qz-acts');
  const wrong = ex.qs.filter((_, j) => !right(j));
  acts.append(btn('qz-btn', 'Novo simulado', () => { st.exam = null; render(); }));
  if (wrong.length) acts.append(btn('qz-btn qz-next', `Refazer as ${wrong.length} erradas`, () => { newExam(ex.cat, 0, wrong); render(); view.scrollTo(0, 0); }));
  sum.append(acts);
  root.append(sum);
  root.append(el('h2', 'qz-section', 'Correção'));
  ex.qs.forEach((q, j) => {
    const card = el('div', 'qz-card qz-review');
    card.dataset.state = right(j) ? 'ok' : 'no';
    card.append(el('p', 'qz-num', `Questão ${j + 1}`), stem(q, true), options(q, ex.ans[j], () => {}, true), explain(q, right(j), ex.ans[j]));
    const a = el('div', 'qz-acts qz-one');
    a.append(btn('qz-btn', 'Ver no atlas', () => openAtlas(q.id)));
    card.append(a);
    root.append(card);
  });
}

// ---------- No 3D: escolhe tema e tamanho; a prova acontece no próprio modelo ----------
const LOC_SIZES = [5, 10, 20];
function locSetup() {
  const card = el('div', 'qz-card qz-setup');
  card.append(el('h2', 'qz-q', 'Onde fica? No crânio em 3D'),
    el('p', 'qz-sub', `Tema: ${CAT[st.cat].name}. Aparece o nome de uma estrutura e você toca nela no modelo 3D; pode girar e aproximar. A correção vem na hora, com a estrutura certa destacada.`));
  card.append(el('p', 'qz-label', 'Número de estruturas'));
  const chips = el('div', 'qz-sizes');
  st.locSize ??= 10;
  for (const n of LOC_SIZES) {
    const b = btn(null, String(n), () => { st.locSize = n; render(); });
    b.setAttribute('aria-pressed', st.locSize === n);
    chips.append(b);
  }
  card.append(chips, btn('qz-btn qz-next qz-start', 'Começar no 3D', () => {
    const detail = { cat: st.cat, n: st.locSize };
    if (window.__atlasReady) window.dispatchEvent(new CustomEvent('atlas:locate', { detail }));
    else window.__locatePending = detail;
    location.hash = 'atlas';
  }));
  const past = load('atlas-localizar', []).filter(h => h.cat === st.cat).slice(0, 5);
  if (past.length) {
    card.append(el('p', 'qz-label', 'Últimas rodadas deste tema'));
    const ul = el('ul', 'qz-hist');
    for (const h of past) ul.append(el('li', null, `${new Date(h.at).toLocaleDateString('pt-BR')} · ${h.ok} de ${h.n} (${Math.round(100 * h.ok / h.n)}%)`));
    card.append(ul);
  }
  root.append(card);
}

function render() {
  view.style.setProperty('--accent', CAT[st.exam && !st.exam.done ? st.exam.cat : st.cat].accent);
  root.replaceChildren();
  const inExam = st.mode === 'simulado' && st.exam;
  root.append(header(inExam && !st.exam.done));
  if (st.mode === 'treino') treino();
  else if (st.mode === 'localizar') locSetup();
  else if (!st.exam) setup();
  else if (!st.exam.done) run();
  else result();
}

addEventListener('quiz:show', render);
export function quizSummary() {
  const t = Object.values(score).reduce((a, s) => ({ ok: a.ok + s.ok, n: a.n + s.n }), { ok: 0, n: 0 });
  const last = history[0];
  if (last) return `Último simulado: ${last.ok} de ${last.n} (${CAT[last.cat].name})`;
  return t.n ? `${t.ok} de ${t.n} certas no treino` : 'Treino e simulados por tema';
}
