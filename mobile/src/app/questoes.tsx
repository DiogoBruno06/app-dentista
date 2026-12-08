// Questões geradas das fichas, em três modos: Treino (uma por vez, corrigida na hora),
// Simulado (várias questões; a correção só aparece quando você envia) e No 3D ("Onde fica?": aparece o nome
// e você toca na estrutura no modelo; roda na tela do atlas). Placar e histórico ficam no aparelho.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATS, ITEMS } from '@/data/data';
import { plateFor } from '@/data/plates';
import { makeQuestion } from '@/data/quizgen';
import { PHOTO, PHOTO_FILES, photosFor } from '@/data/videos';
import { Icon, Press, T, tick } from '@/ui/kit';
import { usePalette } from '@/ui/theme';

type Opt = { text: string; ok: boolean };
type Q = { kind: 'which' | 'about'; id: string; label: string; prompt: string; quote: string | null; options: Opt[]; answer: string };
type Score = Record<string, { ok: number; n: number }>;
type Exam = { cat: string; qs: Q[]; ans: (number | null)[]; i: number; done: boolean; confirm: boolean };
type Hist = { cat: string; n: number; ok: number; at: number };
const KEY = 'atlas-questoes', HKEY = 'atlas-simulados';
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const OK = '#3f9a5c', NO = '#c4483a';
const SIZES = [10, 20, 30, 50];
const recent: Record<string, Set<string>> = {};
const save = (k: string, v: unknown) => AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {});

function newExam(cat: string, n: number, from?: Q[]): Exam {
  const qs: Q[] = [];
  if (from) for (const q of from) qs.push({ ...q, options: [...q.options].sort(() => Math.random() - 0.5) });
  else {
    const seen = new Set<string>(), used = new Set<string>();
    for (let tries = 0; qs.length < n && tries < n * 3; tries++) {
      const q = makeQuestion(ITEMS, cat, used) as Q | null;
      if (!q) break;
      const k = q.id + '|' + q.label;
      if (seen.has(k)) continue;
      seen.add(k); qs.push(q);
    }
  }
  return { cat, qs, ans: qs.map(() => null), i: 0, done: false, confirm: false };
}

// Imagem da questão: foto real da estrutura (nos dentes, a arcada com o dente circulado); sem foto, a prancha do Gray.
function Figure({ id }: { id: string }) {
  const c = usePalette();
  const [ratio, setRatio] = useState(1.2);
  const p = photosFor(id);
  let src: number | undefined, cap = '', marks: number[][] = [], plate = false;
  if (p) {
    const name = p.singles[0] || p.arch!;
    src = PHOTO_FILES[name]; cap = PHOTO[name] || ''; marks = p.singles[0] ? [] : p.marks;
  } else {
    const it = ITEM[id], pl = it && plateFor(id, it.cat);
    if (pl) { src = pl.src; cap = `${pl.title}. Gray's Anatomy (1918), prancha ${pl.key.slice(4)}, domínio público.`; plate = true; }
  }
  if (!src) return null;
  return (
    <View style={{ marginVertical: 12 }}>
      <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center', aspectRatio: ratio, borderRadius: 12, overflow: 'hidden', backgroundColor: plate ? '#fff' : '#000' }}>
        <Image source={src} style={StyleSheet.absoluteFill} contentFit="contain" accessibilityLabel={cap}
          onLoad={e => { const { width, height } = e.source; if (width && height) setRatio(Math.max(0.8, width / height)); }} />
        {marks.map(([x, y], i) => (
          <View key={i} pointerEvents="none" style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: '9%', aspectRatio: 1, transform: [{ translateX: '-50%' }, { translateY: '-50%' }], borderWidth: 3, borderColor: '#ffd23f', borderRadius: 999 }} />
        ))}
      </View>
      <T style={{ fontSize: 13, color: c.mute, marginTop: 6, lineHeight: 18 }}>{cap}</T>
    </View>
  );
}

// Enunciado. No tipo "sobre X" o nome já está à mostra, então a imagem vem junto.
function Stem({ q, accent }: { q: Q; accent: string }) {
  const c = usePalette();
  return (
    <>
      <T serif style={{ fontSize: 25, lineHeight: 29, marginBottom: 6 }}>{q.prompt}</T>
      {q.kind === 'which'
        ? <>
            <T style={{ color: c.mute, fontSize: 15.5 }}>Trecho da ficha, no tópico “{q.label.toLowerCase()}”:</T>
            <View style={[styles.quote, { backgroundColor: c.well }]}><T serif style={{ fontSize: 17, lineHeight: 25 }}>{q.quote}</T></View>
          </>
        : <>
            <T style={{ color: c.mute, fontSize: 15.5 }}>Qual alternativa está certa sobre “{q.label.toLowerCase()}”?</T>
            <Figure id={q.id} />
          </>}
    </>
  );
}

function Options({ q, picked, reveal, accent, onPick }: { q: Q; picked: number | null; reveal: boolean; accent: string; onPick: (i: number) => void }) {
  const c = usePalette();
  return (
    <View style={{ gap: 8, marginTop: q.kind === 'which' ? 0 : 2 }}>
      {q.options.map((o, i) => {
        const state = !reveal ? (i === picked ? 'sel' : null) : o.ok ? 'ok' : i === picked ? 'no' : null;
        // Marcada no simulado: cor neutra, para não parecer certa nem errada antes da correção.
        const col = state === 'ok' ? OK : state === 'no' ? NO : state === 'sel' ? c.ink : null;
        return (
          <Press key={i} scaleTo={0.985} disabled={reveal} onPress={() => onPick(i)} accessibilityState={{ disabled: reveal, selected: i === picked }}
            style={[styles.opt, { borderColor: col || c.line, backgroundColor: col && state !== 'sel' ? col + '1c' : c.bg, borderWidth: state === 'sel' ? 2 : 1, opacity: reveal && !state ? 0.6 : 1 }]}>
            <View style={[styles.letter, { backgroundColor: col || c.well }]}><T weight="bold" style={{ fontSize: 13, color: state === 'sel' ? c.bg : col ? '#fff' : c.mute }}>{'ABCD'[i]}</T></View>
            <T style={{ flex: 1, fontSize: 16, lineHeight: 23 }}>{o.text}</T>
          </Press>
        );
      })}
    </View>
  );
}

// Correção: certo/errado, a resposta da ficha e, no tipo "que estrutura é esta?", a imagem.
function Explain({ q, ok, picked }: { q: Q; ok: boolean; picked: number | null }) {
  const c = usePalette();
  return (
    <View style={[styles.fb, { borderTopColor: c.line }]} accessibilityLiveRegion="polite">
      <T serif style={{ fontSize: 22, color: ok ? OK : NO, marginBottom: 4 }}>{ok ? 'Certo!' : picked == null ? 'Sem resposta.' : 'Não foi dessa vez.'}</T>
      <T style={{ fontSize: 15, lineHeight: 22, color: c.mute }}><T weight="bold" style={{ color: c.ink, fontSize: 15 }}>{ITEM[q.id]?.name}</T> · {q.label}: {q.answer}</T>
      {q.kind === 'which' && <Figure id={q.id} />}
    </View>
  );
}

function Btn({ label, onPress, primary, disabled, flex = true }: { label: string; onPress: () => void; primary?: boolean; disabled?: boolean; flex?: boolean }) {
  const c = usePalette();
  return (
    <Press wrap={flex ? { flex: 1 } : undefined} disabled={disabled} onPress={onPress} accessibilityState={{ disabled }}
      style={[styles.btn, { backgroundColor: primary ? c.ink : c.well, borderColor: primary ? c.ink : c.line, opacity: disabled ? 0.45 : 1 }]}>
      <T weight="bold" style={{ fontSize: 16, color: primary ? c.bg : c.ink, textAlign: 'center' }}>{label}</T>
    </Press>
  );
}

export default function Questoes() {
  const c = usePalette();
  const ins = useSafeAreaInsets();
  const [mode, setMode] = useState<'treino' | 'simulado' | 'localizar'>('treino');
  const [locSize, setLocSize] = useState(10);
  const [locHist, setLocHist] = useState<Hist[]>([]);
  const [cat, setCat] = useState('face');
  const [q, setQ] = useState<Q | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState<Score>({});
  const [hist, setHist] = useState<Hist[]>([]);
  const [size, setSize] = useState(20);
  const [ex, setEx] = useState<Exam | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const top = () => scroll.current?.scrollTo({ y: 0, animated: false });

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(s => setScore(JSON.parse(s || '{}') || {})).catch(() => {});
    AsyncStorage.getItem(HKEY).then(s => setHist(JSON.parse(s || '[]') || [])).catch(() => {});
  }, []);
  // Rodadas do modo No 3D (gravadas pela tela do atlas): relidas ao abrir o modo.
  useEffect(() => { if (mode === 'localizar') AsyncStorage.getItem('atlas-localizar').then(s => setLocHist(JSON.parse(s || '[]') || [])).catch(() => {}); }, [mode]);
  const next = (id = cat) => { setQ(makeQuestion(ITEMS, id, (recent[id] ??= new Set())) as Q | null); setPicked(null); top(); };
  useEffect(() => { next(cat); }, [cat]);

  const answer = (i: number) => {
    if (!q || picked != null) return;
    tick();
    setPicked(i);
    const s = { ...score, [cat]: { ok: (score[cat]?.ok || 0) + (q.options[i].ok ? 1 : 0), n: (score[cat]?.n || 0) + 1 } };
    setScore(s); save(KEY, s);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  };
  const reset = () => { const s = { ...score }; delete s[cat]; setScore(s); save(KEY, s); };

  // Simulado
  const upd = (f: (e: Exam) => Partial<Exam>) => setEx(e => (e ? { ...e, ...f(e) } : e));
  const go = (i: number) => { upd(() => ({ i, confirm: false })); top(); };
  const right = (e: Exam, j: number) => e.ans[j] != null && e.qs[j].options[e.ans[j]!].ok;
  const finish = () => {
    if (!ex) return;
    const ok = ex.qs.filter((_, j) => right(ex, j)).length;
    const h = [{ cat: ex.cat, n: ex.qs.length, ok, at: Date.now() }, ...hist].slice(0, 40);
    setHist(h); save(HKEY, h);
    setEx({ ...ex, done: true, confirm: false }); top();
  };
  const submit = () => {
    if (!ex) return;
    if (ex.ans.some(a => a == null)) { upd(() => ({ confirm: true })); setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50); }
    else finish();
  };

  const inRun = mode === 'simulado' && ex && !ex.done;
  const accent = CAT[inRun ? ex.cat : cat].accent;

  const header = (
    <View style={{ gap: 10, marginBottom: 12 }}>
      <View style={[styles.seg, { backgroundColor: c.well }]} accessibilityRole="tablist">
        {(['treino', 'simulado', 'localizar'] as const).map(m => {
          const on = mode === m;
          return (
            <Pressable key={m} onPress={() => { if (!on) { tick(); setMode(m); top(); } }} accessibilityRole="tab" accessibilityState={{ selected: on }}
              style={[styles.segBtn, on && { backgroundColor: c.card }]}>
              <T weight={on ? 'bold' : 'medium'} style={{ fontSize: 15.5, color: on ? c.ink : c.mute }}>{m === 'treino' ? 'Treino' : m === 'simulado' ? 'Simulado' : 'No 3D'}</T>
            </Pressable>
          );
        })}
      </View>
      {!inRun && (
        <View style={styles.themes} accessibilityRole="tablist">
          {CATS.map(t => {
            const on = t.id === cat;
            return (
              <Pressable key={t.id} onPress={() => { if (!on) { tick(); setCat(t.id); } }} accessibilityRole="tab" accessibilityState={{ selected: on }}
                style={[styles.theme, { backgroundColor: on ? t.accent : c.card, borderColor: on ? t.accent : c.line }]}>
                <T weight={on ? 'bold' : 'medium'} style={{ fontSize: 14.5, color: on ? '#fff' : c.mute }}>{t.name}</T>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );

  let body: React.ReactNode;
  if (mode === 'localizar') {
    const past = locHist.filter(h => h.cat === cat).slice(0, 5);
    body = (
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]}>
        <T serif style={{ fontSize: 25, marginBottom: 6 }}>Onde fica? No crânio em 3D</T>
        <T style={{ color: c.mute, fontSize: 15.5, lineHeight: 22 }}>Tema: {CAT[cat].name}. Aparece o nome de uma estrutura e você toca nela no modelo 3D; pode girar e aproximar. A correção vem na hora, com a estrutura certa destacada.</T>
        <T weight="bold" style={[styles.label, { color: c.mute }]}>Número de estruturas</T>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          {[5, 10, 20].map(n => {
            const on = n === locSize;
            return (
              <Pressable key={n} onPress={() => { tick(); setLocSize(n); }} accessibilityState={{ selected: on }}
                style={[styles.size, { borderColor: on ? accent : c.line, backgroundColor: on ? accent + '22' : c.bg }]}>
                <T weight="bold" style={{ fontSize: 17, color: on ? accent : c.ink }}>{n}</T>
              </Pressable>
            );
          })}
        </View>
        <Btn label="Começar no 3D" primary flex={false} onPress={() => { tick(); router.push({ pathname: '/atlas', params: { locate: cat, n: String(locSize) } }); }} />
        {past.length > 0 && (
          <>
            <T weight="bold" style={[styles.label, { color: c.mute }]}>Últimas rodadas deste tema</T>
            {past.map(h => <T key={h.at} style={{ color: c.mute, fontSize: 14.5, lineHeight: 24 }}>• {new Date(h.at).toLocaleDateString('pt-BR')} · {h.ok} de {h.n} ({Math.round((100 * h.ok) / h.n)}%)</T>)}
          </>
        )}
      </View>
    );
  } else if (mode === 'treino') {
    const sc = score[cat], ok = picked != null && !!q?.options[picked].ok;
    body = (
      <>
        <View style={styles.bar}>
          <T style={{ color: c.mute, fontSize: 14.5 }}>{sc?.n ? `${sc.ok} de ${sc.n} certas nesta aba` : 'Nenhuma resposta ainda nesta aba'}</T>
          {!!sc?.n && <Press onPress={reset} style={styles.small}><T weight="medium" style={{ color: c.mute, fontSize: 14 }}>Zerar placar</T></Press>}
        </View>
        {!q ? <T style={{ color: c.mute }}>Ainda não há questões para esta aba.</T> : (
          <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]}>
            <Stem q={q} accent={accent} />
            <Options q={q} picked={picked} reveal={picked != null} accent={accent} onPick={answer} />
            {picked != null && (
              <>
                <Explain q={q} ok={ok} picked={picked} />
                <View style={styles.row}>
                  <Btn label="Ver no atlas" onPress={() => router.push({ pathname: '/atlas', params: { open: q.id } })} />
                  <Btn label="Próxima" primary onPress={() => next()} />
                </View>
              </>
            )}
          </View>
        )}
      </>
    );
  } else if (!ex) {
    const past = hist.filter(h => h.cat === cat).slice(0, 5);
    body = (
      <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]}>
        <T serif style={{ fontSize: 25, marginBottom: 6 }}>Simulado</T>
        <T style={{ color: c.mute, fontSize: 15.5, lineHeight: 22 }}>Tema: {CAT[cat].name}. Responda todas as questões; a correção, com as respostas certas, aparece só quando você enviar.</T>
        <T weight="bold" style={[styles.label, { color: c.mute }]}>Número de questões</T>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          {SIZES.map(n => {
            const on = n === size;
            return (
              <Pressable key={n} onPress={() => { tick(); setSize(n); }} accessibilityState={{ selected: on }}
                style={[styles.size, { borderColor: on ? accent : c.line, backgroundColor: on ? accent + '22' : c.bg }]}>
                <T weight="bold" style={{ fontSize: 17, color: on ? accent : c.ink }}>{n}</T>
              </Pressable>
            );
          })}
        </View>
        <Btn label="Começar simulado" primary flex={false} onPress={() => { tick(); setEx(newExam(cat, size)); top(); }} />
        {past.length > 0 && (
          <>
            <T weight="bold" style={[styles.label, { color: c.mute }]}>Últimos simulados deste tema</T>
            {past.map(h => <T key={h.at} style={{ color: c.mute, fontSize: 14.5, lineHeight: 24 }}>• {new Date(h.at).toLocaleDateString('pt-BR')} · {h.ok} de {h.n} ({Math.round((100 * h.ok) / h.n)}%)</T>)}
          </>
        )}
      </View>
    );
  } else if (!ex.done) {
    const n = ex.qs.length, cur = ex.qs[ex.i], answered = ex.ans.filter(a => a != null).length, last = ex.i === n - 1, miss = n - answered;
    body = (
      <>
        <View style={styles.bar}>
          <T style={{ color: c.mute, fontSize: 14.5, flex: 1 }}>{CAT[ex.cat].name} · questão {ex.i + 1} de {n} · {answered} {answered === 1 ? 'respondida' : 'respondidas'}</T>
          <Press onPress={() => { setEx(null); top(); }} style={styles.small}><T weight="medium" style={{ color: c.mute, fontSize: 14 }}>Desistir</T></Press>
        </View>
        <View style={styles.grid} accessibilityLabel="Ir para a questão">
          {ex.qs.map((_, j) => {
            const now = j === ex.i, done = ex.ans[j] != null;
            return (
              <Pressable key={j} onPress={() => go(j)} accessibilityLabel={`Questão ${j + 1}${done ? ', respondida' : ''}`}
                style={[styles.num, { borderColor: now ? accent : c.line, borderWidth: now ? 2 : 1, backgroundColor: done ? accent + '2a' : c.card }]}>
                <T weight="bold" style={{ fontSize: 13.5, color: now || done ? c.ink : c.mute }}>{j + 1}</T>
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]}>
          <Stem q={cur} accent={accent} />
          <Options q={cur} picked={ex.ans[ex.i]} reveal={false} accent={accent} onPick={i => { tick(); upd(e => ({ ans: e.ans.map((a, j) => (j === e.i ? i : a)), confirm: false })); }} />
          <View style={styles.row}>
            <Btn label="Anterior" disabled={ex.i === 0} onPress={() => go(ex.i - 1)} />
            {last ? <Btn label="Enviar simulado" primary onPress={submit} /> : <Btn label="Próxima" primary onPress={() => go(ex.i + 1)} />}
          </View>
          {!last && (
            <Press onPress={submit} style={[styles.small, { alignSelf: 'center', marginTop: 6 }]}>
              <T weight="medium" style={{ color: c.mute, fontSize: 14, textDecorationLine: 'underline' }}>Enviar simulado agora</T>
            </Press>
          )}
          {ex.confirm && (
            <View style={[styles.confirm, { backgroundColor: c.well }]}>
              <T style={{ fontSize: 15, lineHeight: 22 }}>{miss === 1 ? 'Falta 1 questão' : `Faltam ${miss} questões`} sem resposta; elas contam como erradas.</T>
              <View style={styles.row}>
                <Btn label="Continuar respondendo" onPress={() => { const j = ex.ans.findIndex(a => a == null); go(j >= 0 ? j : ex.i); }} />
                <Btn label="Enviar assim mesmo" primary onPress={finish} />
              </View>
            </View>
          )}
        </View>
      </>
    );
  } else {
    const n = ex.qs.length, ok = ex.qs.filter((_, j) => right(ex, j)).length, pct = Math.round((100 * ok) / n);
    const wrong = ex.qs.filter((_, j) => !right(ex, j));
    const by: Record<string, { ok: number; n: number }> = {};
    if (ex.cat === 'all') ex.qs.forEach((qq, j) => { const t = (by[ITEM[qq.id].cat] ??= { ok: 0, n: 0 }); t.n++; if (right(ex, j)) t.ok++; });
    const acc = CAT[ex.cat].accent;
    body = (
      <>
        <View style={[styles.card, { backgroundColor: c.card, borderColor: c.line }]}>
          <T serif style={{ fontSize: 46, lineHeight: 52 }}>{ok} de {n}</T>
          <T style={{ color: c.mute, fontSize: 15.5, lineHeight: 22 }}>Simulado de {CAT[ex.cat].name}: {pct}% de acertos. {pct >= 80 ? 'Muito bem!' : pct >= 60 ? 'Bom caminho: revise as que errou.' : 'Vale revisar as fichas das que errou.'}</T>
          {ex.cat === 'all' && (
            <View style={{ marginTop: 8 }}>
              {CATS.filter(t => by[t.id]).map(t => <T key={t.id} style={{ color: c.mute, fontSize: 14.5, lineHeight: 24 }}>• {t.name}: {by[t.id].ok} de {by[t.id].n}</T>)}
            </View>
          )}
          <View style={styles.row}>
            <Btn label="Novo simulado" onPress={() => { setEx(null); top(); }} />
            {wrong.length > 0 && <Btn label={`Refazer as ${wrong.length} erradas`} primary onPress={() => { setEx(newExam(ex.cat, 0, wrong)); top(); }} />}
          </View>
        </View>
        <T serif style={{ fontSize: 22, marginTop: 18, marginBottom: 10, marginLeft: 2 }}>Correção</T>
        <View style={{ gap: 12 }}>
          {ex.qs.map((qq, j) => {
            const good = right(ex, j), a = CAT[ITEM[qq.id].cat].accent;
            return (
              <View key={j} style={[styles.card, { backgroundColor: c.card, borderColor: c.line, borderLeftWidth: 4, borderLeftColor: good ? OK : NO }]}>
                <T weight="bold" style={{ fontSize: 13, color: c.mute, marginBottom: 6 }}>Questão {j + 1}</T>
                <Stem q={qq} accent={a} />
                <Options q={qq} picked={ex.ans[j]} reveal accent={a} onPick={() => {}} />
                <Explain q={qq} ok={good} picked={ex.ans[j]} />
                <View style={styles.row}><Btn label="Ver no atlas" onPress={() => router.push({ pathname: '/atlas', params: { open: qq.id } })} /></View>
              </View>
            );
          })}
        </View>
      </>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ paddingTop: ins.top + 6, paddingHorizontal: 18 }}>
        <View style={styles.top}>
          <Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.icon} accessibilityLabel="Voltar"><Icon name="back" /></Press>
          <T serif style={{ fontSize: 32, letterSpacing: -0.4 }}>Questões</T>
        </View>
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: ins.bottom + 28 }}>
        {header}
        {body}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 10, marginLeft: -10 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  seg: { flexDirection: 'row', padding: 3, borderRadius: 12, gap: 2 },
  segBtn: { flex: 1, minHeight: 42, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  themes: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  theme: { minHeight: 38, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, minHeight: 40, marginBottom: 8 },
  small: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 6 },
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 16 },
  kicker: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, marginBottom: 8 },
  quote: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, marginTop: 6, marginBottom: 14 },
  opt: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, minHeight: 52, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 12 },
  letter: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: -1 },
  fb: { marginTop: 14, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', gap: 8, marginTop: 14 },
  btn: { minHeight: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  label: { fontSize: 13.5, marginTop: 16, marginBottom: 8 },
  size: { flex: 1, minHeight: 46, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  num: { width: 38, height: 38, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  confirm: { marginTop: 14, padding: 14, borderRadius: 12 },
});
