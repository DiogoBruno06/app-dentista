// Gerador de questões de múltipla escolha a partir das fichas do atlas (sem DOM: o app usa o mesmo arquivo).
// Dois tipos: "Que estrutura é esta?" (um trecho da ficha, sem o nome) e "Sobre X, qual alternativa está certa?"
// (o trecho certo entre trechos do mesmo tópico de outras fichas).

const SKIP = new Set(['O modelo']);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// Palavras do nome que entregariam a resposta (ignora as curtas e as genéricas).
const GENERIC = new Set(['nervo', 'nervos', 'arteria', 'arterias', 'musculo', 'lobo', 'sutura', 'superior', 'inferior', 'maior', 'menor', 'medial', 'lateral', 'direito', 'esquerdo', 'glandula', 'glandulas', 'ducto', 'tronco', 'veias', 'valva', 'osso', 'dente', 'pre-molar']);
const giveaways = it => norm(it.name.replace(/\(.*?\)/g, '')).split(/[^a-z0-9-]+/).filter(w => w.length > 4 && !GENERIC.has(w));
const reveals = (text, it) => { const t = norm(text); return giveaways(it).some(w => t.includes(w.slice(0, Math.max(5, w.length - 2)))); };

// Ficha 'gêmea' (o mesmo dente na outra arcada): fatos parecidos, não serve de alternativa errada.
const twin = (a, b) => a.id.replace(/_(sup|inf)$/, '') === b.id.replace(/_(sup|inf)$/, '') && a.id !== b.id;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// items: ITEMS do atlas; cat: id da aba ('all' = todas); recent: Set de chaves já usadas (evita repetir).
export function makeQuestion(items, cat, recent = new Set(), rnd = Math.random) {
  const pool = items.filter(it => (cat === 'all' || it.cat === cat) && it.rows?.length);
  if (pool.length < 2) return null;
  const cands = [];
  for (const it of pool) for (const [label, text] of it.rows) if (!SKIP.has(label)) cands.push({ it, label, text, key: it.id + '|' + label });
  // Primeiro o que ainda não saiu; se nada servir, recomeça do zero.
  for (const list of [cands.filter(c => !recent.has(c.key)), cands]) {
    if (list === cands) recent.clear();
    for (const c of shuffle(list.slice(), rnd)) {
      const q = rnd() < 0.5 ? whichStructure(c, pool, items, rnd) || aboutStructure(c, pool, items, rnd) : aboutStructure(c, pool, items, rnd) || whichStructure(c, pool, items, rnd);
      if (q) { recent.add(c.key); return q; }
    }
  }
  return null;
}

// "Que estrutura é esta?": o trecho não pode citar o nome, e nenhuma alternativa errada pode ter o mesmo trecho.
function whichStructure(c, pool, items, rnd) {
  if (reveals(c.text, c.it)) return null;
  const same = t => t.rows.some(([l, x]) => l === c.label && x === c.text);
  const shares = t => twin(t, c.it) || t.keys.some(k => c.it.keys.includes(k));
  let others = pool.filter(t => t !== c.it && !same(t) && !shares(t) && t.name !== c.it.name);
  if (others.length < 3) others = others.concat(items.filter(t => t.cat !== c.it.cat && !same(t) && !shares(t)));
  if (others.length < 3) return null;
  const wrong = shuffle([...new Set(others)], rnd).slice(0, 3);
  const opts = shuffle([c.it, ...wrong].map(t => ({ text: t.name, ok: t === c.it })), rnd);
  return { kind: 'which', id: c.it.id, label: c.label, prompt: 'Que estrutura é esta?', quote: c.text, options: opts, answer: c.text, explain: `${c.it.name} · ${c.label}: ${c.text}` };
}

// "Sobre X": o trecho certo contra trechos do mesmo tópico de outras fichas (de preferência da mesma aba).
function aboutStructure(c, pool, items, rnd) {
  if (c.text.length > 240) return null;
  const from = list => list.filter(t => t !== c.it && !twin(t, c.it) && !t.keys.some(k => c.it.keys.includes(k)))
    .flatMap(t => t.rows.filter(([l, x]) => l === c.label && x !== c.text && x.length <= 240 && !reveals(x, t)).map(([, x]) => x));
  let texts = [...new Set(from(pool))];
  if (texts.length < 3) texts = [...new Set([...texts, ...from(items.filter(t => t.cat !== c.it.cat))])];
  if (texts.length < 3) return null;
  const wrong = shuffle(texts, rnd).slice(0, 3);
  const opts = shuffle([{ text: c.text, ok: true }, ...wrong.map(text => ({ text, ok: false }))], rnd);
  return { kind: 'about', id: c.it.id, label: c.label, prompt: c.it.name, quote: null, options: opts, answer: c.text, explain: `${c.it.name} · ${c.label}: ${c.text}` };
}

