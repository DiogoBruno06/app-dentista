// Atlas: modelo 3D em tela cheia, barra de ferramentas, painéis de vista e corte, e a ficha deslizante.
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { createElement, useEffect, useRef, useState } from 'react';
import { Asset } from 'expo-asset';
import { Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATS, ITEMS } from '@/data/data';
import { setNote, useNotes } from '@/data/notes';
import { plateFor } from '@/data/plates';
import { AtlasEngine, AtlasUI, CAT, currentItems, LocUI } from "@/engine/atlas";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CUT_AXES, VIEWS } from '@/engine/scripts';
import { CLIPS, PHOTO, PHOTO_FILES, photosFor, videosFor } from '@/data/videos';
import { YT, ytUrl } from '@/data/youtube';
import { Icon, Press, T, ThemeButton, tick } from '@/ui/kit';
import { SIDE_W, Sheet, SheetRef } from '@/ui/Sheet';
import { Viewer } from '@/ui/Viewer';
import { EASE_OUT, F, usePalette } from '@/ui/theme';

type UI = AtlasUI;
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const ease = Easing.bezier(...EASE_OUT);
const pop = Platform.OS === 'web' ? undefined : FadeInDown.duration(220).easing(ease).withInitialValues({ opacity: 0, transform: [{ translateY: 8 }] });

export default function Atlas() {
  const c = usePalette();
  const ins = useSafeAreaInsets();
  const { open, locate, n } = useLocalSearchParams<{ open?: string; locate?: string; n?: string }>();
  const [eng, setEng] = useState<AtlasEngine | null>(null);
  const [ui, setUi] = useState<UI | null>(null);
  const [panel, setPanel] = useState<'view' | 'cut' | null>(null);
  const [bottom, setBottom] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const sheet = useRef<SheetRef>(null);
  // Na web, o navegador rola a tela inteira para mostrar o que ganha foco dentro da ficha (que passa da borda de baixo),
  // e o crânio some para cima. Esta tela nunca rola: a rolagem é desfeita na hora.
  const root = useRef<any>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = root.current as HTMLElement | null;
    if (!el?.addEventListener) return;
    const keep = () => { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; } };
    el.addEventListener('scroll', keep);
    return () => el.removeEventListener('scroll', keep);
  }, []);
  // Tela larga: ficha fixa à direita; o modelo e os controles ocupam o resto.
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const side = wide ? SIDE_W + 32 : 12;
  // Áreas cobertas pela barra de cima, pela ficha e pelo painel lateral: o crânio fica centralizado no espaço livre.
  const topInset = ins.top + 112;
  const low = Math.round(Math.min(260, Math.max(200, height * 0.3)));
  useEffect(() => {
    if (!eng) return;
    eng.setInsetTop(topInset);
    eng.setInsetRight(wide ? SIDE_W + 32 : 0);
    eng.setInsetBottom(wide ? 0 : bottom);
  }, [eng, wide, bottom, topInset]);
  // Quando o modelo fica pronto, já aplica essas áreas e reenquadra a vista inicial.
  useEffect(() => { eng?.refit(); }, [eng]);
  const above = (wide ? ins.bottom + 16 : bottom) + 12;

  useEffect(() => { if (!eng) return; const off = eng.onChange(u => setUi({ ...u })); return () => { off(); }; }, [eng]);
  useEffect(() => { if (eng && open) eng.select(open); }, [eng, open]);
  // Vindo das Questões (modo No 3D): começa o simulado no próprio modelo.
  useEffect(() => { if (eng && locate) eng.startLocate(locate, Number(n) || 10); }, [eng, locate, n]);
  // Fim do simulado no 3D: guarda o resultado no aparelho (a tela de Questões mostra as últimas rodadas).
  const loc = ui?.loc ?? null;
  const saved = useRef<LocUI | null>(null);
  useEffect(() => {
    if (!loc || loc.phase !== 'end' || saved.current === loc) return;
    saved.current = loc;
    const ok = loc.res.filter(r => r.ok).length;
    AsyncStorage.getItem('atlas-localizar').then(s => {
      const h = [{ cat: loc.cat, n: loc.n, ok, at: Date.now() }, ...(JSON.parse(s || '[]') || [])].slice(0, 40);
      return AsyncStorage.setItem('atlas-localizar', JSON.stringify(h));
    }).catch(() => {});
  }, [loc?.phase]);
  const locShow = loc?.show ? ITEM[loc.show] : null;
  // Ao selecionar, a ficha sobe até a metade; ao fechar, volta para a lista.
  const sel = ui?.sel ? ITEM[ui.sel] : null;
  useEffect(() => { sheet.current?.snap(sel ? 'mid' : 'low'); }, [sel?.id]);

  const cat = CAT[ui?.cat ?? 'face'];
  const accent = sel ? CAT[sel.cat].accent : cat.accent;

  const togglePanel = (p: 'view' | 'cut') => {
    if (!eng) return;
    const next = panel === p ? null : p;
    setPanel(next);
    if (p === 'cut') eng.setCut(next === 'cut' ? true : false);
    if (p === 'view' && next === 'view') eng.setView(ui?.view || 'lateral', eng.currentSide());
    if (p === 'view' && next !== 'view' && ui?.view === 'medial') eng.setView(null);
  };

  return (
    <View ref={root} style={{ flex: 1, backgroundColor: c.bg, overflow: 'hidden' }}>
      <Viewer onEngine={setEng} label={sel?.name ?? locShow?.name ?? null} accent={accent} onError={setError} reserveRight={wide ? SIDE_W + 32 : 0} />

      {/* Barra de cima */}
      <View style={[styles.top, { paddingTop: ins.top + 4, paddingRight: side }]} pointerEvents="box-none">
        <Glass style={styles.round}><Press onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={styles.roundIn} accessibilityLabel="Voltar ao início"><Icon name="back" /></Press></Glass>
        <View style={{ flex: 1, paddingHorizontal: 10 }} pointerEvents="none">
          <T serif style={{ fontSize: 25, lineHeight: 29 }} numberOfLines={1}>{cat.name === 'Tudo' ? 'Todas as estruturas' : cat.name}</T>
          <T style={{ fontSize: 14.5, color: c.mute }} numberOfLines={1}>{cat.note}</T>
        </View>
        <Glass style={[styles.round, { marginRight: 8 }]}><ThemeButton style={styles.roundIn} /></Glass>
        <Glass style={styles.round}><Press onPress={() => { setPanel(null); eng?.setCut(false); eng?.setView(null); eng?.resetView(); }} style={styles.roundIn} accessibilityLabel="Voltar à vista inicial"><Icon name="reset" /></Press></Glass>
      </View>

      {/* Ferramentas */}
      <View style={[styles.tools, { top: ins.top + 60, right: side }]} pointerEvents="box-none">
        {/* Celular estreito: os quatro botões só com ícone, para caberem numa linha. */}
        {!loc && <Tool icon="tag" label="Nomes" short={width < 430} on={!!ui?.names} onPress={() => eng?.setNames(!ui?.names)} />}
        <Tool icon="view" label="Vista" short={width < 430} on={panel === 'view'} onPress={() => togglePanel('view')} />
        <Tool icon="cut" label="Corte" short={width < 430} on={!!ui?.cut.on} onPress={() => togglePanel('cut')} />
        {ui?.skinReady && <Tool icon="skin" label="Pele" short={width < 430} on={!!ui?.skin} onPress={() => eng?.setSkin(!ui.skin)} />}
      </View>

      {/* Legenda do movimento ou da demonstração */}
      {ui?.caption && (
        <Animated.View entering={pop} exiting={Platform.OS === 'web' ? undefined : FadeOut.duration(150)} style={[styles.caption, { bottom: above, right: side }]} pointerEvents="none">
          <Glass style={styles.capIn}>
            {ui.demoStep ? <T weight="bold" style={{ fontSize: 13.5, color: accent, marginBottom: 2 }}>{ui.demoStep}</T> : null}
            <T style={{ fontSize: 16, lineHeight: 22 }}>{ui.caption}</T>
          </Glass>
        </Animated.View>
      )}

      {/* Painel de vistas ou de corte, logo abaixo dos botões */}
      {panel && ui && (
        <Animated.View key={panel} entering={pop} exiting={Platform.OS === 'web' ? undefined : FadeOut.duration(150)} style={[styles.panel, { top: ins.top + 112, right: side }]}>
          <Glass style={styles.panelIn}>
            {panel === 'view' ? (
              <>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Seg items={Object.entries(VIEWS).map(([k, v]) => [k, v.label])} value={ui.view} onChange={k => eng?.setView(k, ui.side)} style={{ flex: 1 }} />
                  <Seg items={[['-1', 'Dir.'], ['1', 'Esq.']]} value={String(ui.side)} onChange={k => eng?.setView(ui.view || 'lateral', +k)} />
                </View>
                {ui.view && <T style={{ fontSize: 15, lineHeight: 21, color: c.mute, marginTop: 8 }}><T weight="bold" style={{ fontSize: 15 }}>{VIEWS[ui.view as keyof typeof VIEWS].title}. </T>{VIEWS[ui.view as keyof typeof VIEWS].text}</T>}
              </>
            ) : (
              <>
                <Seg items={Object.entries(CUT_AXES).map(([k, v]) => [k, v.label])} value={ui.cut.axis} onChange={k => eng?.setCutAxis(k)} />
                <Depth value={ui.cut.depth} onChange={v => eng?.setCutDepth(v)} />
              </>
            )}
          </Glass>
        </Animated.View>
      )}

      {error && <View style={[StyleSheet.absoluteFill, styles.center]}><T style={{ color: c.mute, textAlign: 'center', paddingHorizontal: 32 }}>{error}</T></View>}

      <Sheet
        ref={sheet}
        low={low}
        wide={wide ? 1 : 0}
        onVisible={wide ? undefined : h => { setBottom(h); eng?.setInsetBottom(h); }}
        header={loc ? <LocHeader loc={loc} onExit={() => eng?.endLocate()} /> : sel ? <DetailHeader it={sel} onClose={() => eng?.deselect()} /> : <Tabs value={ui?.cat ?? 'face'} onChange={id => { setPanel(null); eng?.setCut(false); eng?.setCat(id); }} />}
      >
        {loc && eng ? <LocPanel loc={loc} eng={eng} /> : sel && eng && ui ? <Detail key={sel.id} it={sel} eng={eng} ui={ui} /> : <Browse eng={eng} ui={ui} />}
      </Sheet>
    </View>
  );
}

// ---------- Peças ----------
function Glass({ children, style }: { children: React.ReactNode; style?: any }) {
  const c = usePalette();
  if (Platform.OS === 'ios') return <BlurView intensity={40} tint={c.dark ? 'dark' : 'light'} style={[style, { overflow: 'hidden', borderColor: c.line, borderWidth: StyleSheet.hairlineWidth }]}>{children}</BlurView>;
  return <View style={[style, { backgroundColor: c.glass, borderColor: c.line, borderWidth: StyleSheet.hairlineWidth }]}>{children}</View>;
}

function Tool({ icon, label, on, onPress, short }: { icon: string; label: string; on: boolean; onPress: () => void; short?: boolean }) {
  const c = usePalette();
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} style={[styles.tool, short && { paddingHorizontal: 0, width: 46, justifyContent: 'center' }, on ? { backgroundColor: c.ink, borderColor: c.ink } : { backgroundColor: c.card, borderColor: 'transparent', shadowColor: '#0b1520', shadowOpacity: c.dark ? 0.4 : 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 2 }]}>
      <Icon name={icon} size={19} color={on ? c.card : c.ink} />
      {!short && <T weight="bold" style={{ fontSize: 15.5, color: on ? c.card : c.ink }}>{label}</T>}
    </Press>
  );
}

function Seg({ items, value, onChange, style }: { items: [string, string][]; value: string | null; onChange: (k: string) => void; style?: any }) {
  const c = usePalette();
  return (
    <View style={[styles.seg, { backgroundColor: c.well }, style]}>
      {items.map(([k, label]) => {
        const on = k === value;
        return (
          <Pressable key={k} onPress={() => { tick(); onChange(k); }} style={[styles.segBtn, on && { backgroundColor: c.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }]} accessibilityRole="button" accessibilityState={{ selected: on }}>
            <T weight={on ? 'bold' : 'medium'} style={{ fontSize: 15, color: on ? c.ink : c.mute }}>{label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

// Profundidade do corte: arrastar na barra (sem depender de um componente nativo de slider).
function Depth({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const c = usePalette();
  const w = useRef(1);
  const set = (x: number) => onChange(Math.min(1, Math.max(0, x / w.current)));
  return (
    <View style={{ marginTop: 10 }}>
      <T style={{ fontSize: 14.5, color: c.mute, marginBottom: 6 }}>Profundidade</T>
      <View
        onLayout={e => { w.current = e.nativeEvent.layout.width; }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={e => set(e.nativeEvent.locationX)}
        onResponderMove={e => set(e.nativeEvent.locationX)}
        style={{ height: 32, justifyContent: 'center' }}
        accessibilityRole="adjustable"
        accessibilityLabel="Profundidade do corte"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      >
        <View style={{ height: 4, borderRadius: 12, backgroundColor: c.well }}>
          <View style={{ height: 4, borderRadius: 12, width: `${value * 100}%`, backgroundColor: c.ink }} />
        </View>
        <View pointerEvents="none" style={[styles.knob, { left: `${value * 100}%`, backgroundColor: c.card, borderColor: c.line }]} />
      </View>
    </View>
  );
}

function Tabs({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const c = usePalette();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, gap: 6, paddingBottom: 10, paddingTop: 2 }}>
      {CATS.map(t => {
        const on = t.id === value;
        return (
          <Pressable key={t.id} onPress={() => { if (!on) { tick(); onChange(t.id); } }} style={[styles.tab, on ? { backgroundColor: t.accent + '26' } : { backgroundColor: c.well }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            <T weight={on ? 'bold' : 'medium'} style={{ fontSize: 16.5, color: on ? c.ink : c.mute }}>{t.name}</T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Browse({ eng, ui }: { eng: AtlasEngine | null; ui: UI | null }) {
  const c = usePalette();
  const notes = useNotes();
  const catId = ui?.cat ?? 'face';
  const groups = catId === 'all' ? CATS.filter(g => g.id !== 'all') : [CAT[catId]];
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 30 }}>
      <Press onPress={() => (ui?.demo ? eng?.stopDemo() : eng?.startDemo())} style={[styles.demo, { backgroundColor: CAT[catId].accent + '22' }]}>
        <Icon name={ui?.demo ? 'stop' : 'play'} size={16} color={CAT[catId].accent} fill />
        <T weight="bold" style={{ color: CAT[catId].accent, fontSize: 16 }}>{ui?.demo ? 'Parar a demonstração' : 'Demonstração'}</T>
      </Press>
      {groups.map(g => (
        <View key={g.id}>
          {catId === 'all' && <T serif style={{ fontSize: 21, marginTop: 14, marginBottom: 6, marginLeft: 2 }}>{g.name}</T>}
          <View style={styles.grid}>
            {ITEMS.filter(i => i.cat === g.id).map(it => (
              <Press key={it.id} scaleTo={0.96} wrap={{ width: '48.6%' }} onPress={() => eng?.select(it.id)} style={[styles.chip, { backgroundColor: c.bg }]}>
                <View style={[styles.dot, { backgroundColor: g.accent }]} />
                <T weight="medium" style={{ fontSize: 16, lineHeight: 20, flex: 1 }} numberOfLines={2}>{it.name}</T>
                {notes[it.id]?.trim() ? <View style={[styles.noteDot, { backgroundColor: c.mute }]} accessibilityLabel="tem anotação" /> : null}
              </Press>
            ))}
          </View>
        </View>
      ))}
      <T style={{ fontSize: 13.5, lineHeight: 19, color: c.mute, marginTop: 18 }}>
        Para estudo. Modelo 3D: Z-Anatomy, baseado no BodyParts3D (© The Database Center for Life Science), licença CC BY-SA 4.0; simplificado e recortado para este app. O bucinador e os músculos estiloglosso, palatoglosso e intrínsecos da língua foram modelados à parte. Textos revisados com base em Rossi, Anatomia craniofacial aplicada à odontologia (2ª ed., Santos, 2017); confira na fonte antes de usar na clínica.
      </T>
    </ScrollView>
  );
}

// ---------- Simulado no 3D ("Onde fica?"): no lugar das abas e da lista, que entregariam os nomes ----------
const OK = '#3f9a5c', NO = '#c4483a';
function LocHeader({ loc, onExit }: { loc: LocUI; onExit: () => void }) {
  const c = usePalette();
  const accent = CAT[loc.cat]?.accent ?? c.ink;
  const done = loc.phase === 'end' ? loc.n : loc.i + (loc.phase === 'fb' ? 1 : 0);
  return (
    <View style={{ paddingHorizontal: 18, paddingBottom: 8, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T weight="bold" style={{ fontSize: 14, color: c.mute }}>Onde fica?{loc.phase === 'end' ? ' · Resultado' : ` · ${loc.i + 1} de ${loc.n}`}</T>
        <Press onPress={onExit} style={[styles.locX, { borderColor: 'transparent', backgroundColor: c.well }]} accessibilityLabel="Sair do simulado"><T weight="bold" style={{ fontSize: 14, color: c.mute }}>Sair</T></Press>
      </View>
      <View style={{ height: 4, borderRadius: 12, backgroundColor: c.well, overflow: 'hidden' }}>
        <View style={{ width: `${(100 * done) / loc.n}%`, height: 4, borderRadius: 12, backgroundColor: accent }} />
      </View>
    </View>
  );
}
function LocBtn({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  const c = usePalette();
  return (
    <Press wrap={{ flexGrow: 1, flexBasis: 140 }} onPress={onPress} style={[styles.locBtn, { backgroundColor: primary ? c.ink : c.well, borderColor: primary ? c.ink : c.line }]}>
      <T weight="bold" style={{ fontSize: 16, color: primary ? c.bg : c.ink, textAlign: 'center' }}>{label}</T>
    </Press>
  );
}
function LocPanel({ loc, eng }: { loc: LocUI; eng: AtlasEngine }) {
  const c = usePalette();
  const open = (id: string) => { eng.endLocate(); eng.select(id); };
  if (loc.phase === 'end') {
    const ok = loc.res.filter(r => r.ok).length, pct = Math.round((100 * ok) / loc.n), wrong = loc.res.filter(r => !r.ok);
    return (
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 30, gap: 10 }}>
        <T serif style={{ fontSize: 40, lineHeight: 44 }}>{ok} de {loc.n}</T>
        <T style={{ fontSize: 15, lineHeight: 21, color: c.mute }}>{pct}% de acertos. {pct >= 80 ? 'Muito bem!' : pct >= 60 ? 'Bom caminho: revise as que errou.' : 'Vale rever onde ficam as que errou.'}</T>
        {wrong.length > 0 && <T weight="bold" style={{ fontSize: 13.5, color: c.mute, marginTop: 4 }}>Erradas (toque para abrir a ficha)</T>}
        {wrong.map(r => (
          <Press key={r.id} onPress={() => open(r.id)} style={{ minHeight: 36, justifyContent: 'center' }}>
            <T style={{ fontSize: 15, color: c.mute }}><T weight="bold" style={{ fontSize: 15, color: c.ink, textDecorationLine: 'underline' }}>{ITEM[r.id].name}</T>{r.got ? ` · você tocou: ${ITEM[r.got].name}` : ''}</T>
          </Press>
        ))}
        <View style={styles.locRow}>
          {wrong.length > 0 && <LocBtn primary label={`Refazer as ${wrong.length} erradas`} onPress={() => eng.startLocate(loc.cat, 0, wrong.map(r => r.id))} />}
          <LocBtn label="Novo" onPress={() => eng.startLocate(loc.cat, loc.n)} />
          <LocBtn label="Voltar às questões" onPress={() => { eng.endLocate(); router.replace('/questoes'); }} />
        </View>
      </ScrollView>
    );
  }
  const it = ITEM[loc.id], last = loc.res[loc.res.length - 1];
  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 30, gap: 10 }}>
      <T serif style={{ fontSize: 28, lineHeight: 32 }}>{it.name}</T>
      {loc.phase === 'ask' ? (
        <>
          <T style={{ fontSize: 15, lineHeight: 21, color: c.mute }}>Toque nesta estrutura no modelo 3D. Gire e aproxime à vontade.</T>
          <View style={styles.locRow}><LocBtn label="Não sei: mostrar" onPress={() => eng.locAnswer(null)} /></View>
        </>
      ) : (
        <>
          <View style={[styles.locFb, { backgroundColor: c.card, borderColor: last?.ok ? OK : NO }]}>
            <T serif style={{ fontSize: 20, color: last?.ok ? OK : NO }}>{last?.ok ? 'Certo!' : loc.got ? `Você tocou: ${ITEM[loc.got].name}.` : 'Ela está destacada no modelo.'}</T>
            {!last?.ok && <T style={{ fontSize: 14.5, lineHeight: 20, color: c.mute, marginTop: 2 }}>A estrutura certa agora está destacada, com o nome ligado a ela.</T>}
          </View>
          <View style={styles.locRow}>
            <LocBtn label="Abrir a ficha" onPress={() => open(it.id)} />
            <LocBtn primary label={loc.i + 1 < loc.n ? 'Próxima' : 'Ver resultado'} onPress={() => eng.locNext()} />
          </View>
        </>
      )}
    </ScrollView>
  );
}

function DetailHeader({ it, onClose }: { it: (typeof ITEMS)[number]; onClose: () => void }) {
  const c = usePalette();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 18, paddingBottom: 10, gap: 8 }}>
      <View style={{ flex: 1 }}>
        <T serif style={{ fontSize: 29, lineHeight: 33, letterSpacing: -0.3 }}>{it.name}</T>
        <T style={{ fontSize: 15, color: c.mute, marginTop: 2 }}>{(it as any).alt || CAT[it.cat].name}</T>
      </View>
      <Press onPress={onClose} style={[styles.close, { backgroundColor: c.well }]} accessibilityLabel="Fechar a ficha"><Icon name="close" size={16} /></Press>
    </View>
  );
}

// Botões que abrem o YouTube na busca pronta da estrutura: vídeo real e exames de imagem (raio X, ressonância...).
// Na web são links comuns (o artefato bloqueia window.open); no aparelho, abrem pelo Linking.
function YoutubeLinks({ id }: { id: string }) {
  const c = usePalette();
  const q = YT[id];
  if (!q) return null;
  const btn = (label: string, query: string) => {
    const style = { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: c.line, backgroundColor: c.well, alignItems: 'center' as const, justifyContent: 'center' as const, flexDirection: 'row' as const, gap: 6, paddingHorizontal: 8 };
    const inner = (<><Icon name="play" size={14} color="#e0302a" fill /><T weight="bold" style={{ fontSize: 15 }}>{label}</T></>);
    return Platform.OS === 'web'
      ? createElement('a', { key: label, href: ytUrl(query), target: '_blank', rel: 'noopener', style: { flex: 1, textDecoration: 'none', display: 'flex' } }, <View style={[style, { width: '100%' }]}>{inner}</View>)
      : <Pressable key={label} onPress={() => Linking.openURL(ytUrl(query))} style={style}>{inner}</Pressable>;
  };
  return (
    <View style={{ marginTop: 4, marginBottom: 10 }}>
      <T weight="bold" style={{ fontSize: 14.5, marginBottom: 6 }}>Mais vídeos no YouTube <T style={{ fontSize: 13, color: c.mute }}>(abre fora do atlas; pode ter cenas de cirurgia e dissecação)</T></T>
      <View style={{ flexDirection: 'row', gap: 8 }}>{btn('Vídeo real', q[0])}{btn('Raio X e imagem', q[1])}</View>
    </View>
  );
}

// Vídeos reais da ficha, um embaixo do outro. Só o primeiro que não é cena cirúrgica toca sozinho; cenas cirúrgicas esperam o toque.
function RealVideo({ id }: { id: string }) {
  const c = usePalette();
  const list = videosFor(id);
  if (!list.length) return null;
  const firstAuto = list.findIndex(([n]) => !CLIPS[n].sensitive);
  return (
    <View style={{ marginTop: 4, marginBottom: 4 }}>
      <T weight="bold" style={{ fontSize: 14.5, marginBottom: 6 }}>Vídeos reais</T>
      {list.map(([name, note], i) => {
        const clip = CLIPS[name];
        const uri = Asset.fromModule(clip.src!).uri, poster = clip.sensitive ? undefined : Asset.fromModule(clip.poster!).uri;
        const auto = i === firstAuto;
        return (
          <View key={id + name} style={{ marginBottom: 14 }}>
            {clip.sensitive && <T weight="bold" style={{ color: '#c4533e', fontSize: 14, marginBottom: 6 }}>Cena cirúrgica real, com sangue. Toque para assistir.</T>}
            {Platform.OS === 'web'
              ? createElement('video', {
                  src: uri, poster, playsInline: true, loop: true, controls: true, autoPlay: auto, preload: 'metadata',
                  // muted precisa ir direto no elemento para o navegador deixar tocar sozinho
                  ref: (el: any) => { if (el) { el.muted = true; if (auto) el.play?.().catch(() => {}); } },
                  style: { display: 'block', width: '100%', maxWidth: 380, maxHeight: '46vh', margin: '0 auto', background: '#000', borderRadius: 12 },
                })
              : (
                <Pressable onPress={() => Linking.openURL(clip.page)} accessibilityLabel="Abrir o vídeo real">
                  {!clip.sensitive && <Image source={clip.poster} style={{ width: '100%', maxWidth: 380, aspectRatio: 16 / 9, alignSelf: 'center', borderRadius: 12 }} contentFit="cover" />}
                  <T weight="bold" style={{ textAlign: 'center', marginTop: 6 }}>Abrir o vídeo</T>
                </Pressable>
              )}
            <T style={{ fontSize: 15.5, lineHeight: 22, marginTop: 8 }}><T weight="bold">Vídeo real: </T>{note}</T>
            <T style={{ fontSize: 13, color: c.mute, marginTop: 6, lineHeight: 18 }}>{clip.credit}</T>
          </View>
        );
      })}
    </View>
  );
}

// Fotos reais do dente: arcada com o dente circulado dos dois lados e fotos do dente isolado.
function ToothPhotos({ id }: { id: string }) {
  const c = usePalette();
  const p = photosFor(id);
  const [ratio, setRatio] = useState<Record<string, number>>({});
  if (!p) return null;
  const one = (name: string, marks: number[][] = []) => (
    <View key={name} style={{ marginBottom: 12 }}>
      <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', aspectRatio: ratio[name] || 1.2, borderRadius: 12, overflow: 'hidden', backgroundColor: '#000' }}>
        <Image source={PHOTO_FILES[name]} style={StyleSheet.absoluteFill} contentFit="contain"
          onLoad={e => { const { width, height } = e.source; if (width && height) setRatio(r => ({ ...r, [name]: width / height })); }} />
        {marks.map(([x, y], i) => (
          <View key={i} pointerEvents="none" style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: '9%', aspectRatio: 1, transform: [{ translateX: '-50%' }, { translateY: '-50%' }], borderWidth: 3, borderColor: '#ffd23f', borderRadius: 999 }} />
        ))}
      </View>
      <T style={{ fontSize: 13, color: c.mute, marginTop: 6, lineHeight: 18 }}>{(marks.length ? 'O dente está circulado nos dois lados. ' : '') + PHOTO[name]}</T>
    </View>
  );
  return (
    <View style={{ marginTop: 4, marginBottom: 4 }}>
      <T weight="bold" style={{ fontSize: 14.5, marginBottom: 6 }}>Fotos reais</T>
      {p.arch && one(p.arch, p.marks)}
      {p.singles.map(s => one(s))}
    </View>
  );
}

function Detail({ it, eng, ui }: { it: (typeof ITEMS)[number]; eng: AtlasEngine; ui: UI }) {
  const c = usePalette();
  const notes = useNotes();
  const [status, setStatus] = useState('');
  const [zoom, setZoom] = useState(false);
  const plate = plateFor(it.id, it.cat);
  const items = currentItems(ui.cat);
  const idx = items.findIndex(i => i.id === it.id);
  const accent = CAT[it.cat].accent;
  return (
    <>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" automaticallyAdjustKeyboardInsets>
        <ToothPhotos id={it.id} />
        <RealVideo id={it.id} />
        <YoutubeLinks id={it.id} />
        {(it as any).motion && (
          <Press onPress={() => (ui.motion ? eng.stopMotion() : eng.playMotion())} style={[styles.demo, { backgroundColor: accent + '22', marginTop: 2 }]}>
            <Icon name={ui.motion ? 'stop' : 'play'} size={16} color={accent} fill />
            <T weight="bold" style={{ color: accent, fontSize: 16 }}>{ui.motion ? 'Parar o movimento' : 'Ver o movimento'}</T>
          </Press>
        )}
        <View style={{ marginTop: 6 }}>
          {(it.rows as [string, string][]).map(([k, v]) => (
            <View key={k} style={[styles.row, { borderTopColor: c.line }]}>
              <T weight="bold" style={{ fontSize: 14, color: c.mute }}>{k}</T>
              <T style={{ fontSize: 17, lineHeight: 25, marginTop: 3 }}>{v}</T>
            </View>
          ))}
        </View>
        {/* A aba Dentes não tem prancha do Gray. */}
        {plate && (
          <>
            <Pressable onPress={() => setZoom(true)} style={[styles.plate, { borderColor: c.line, backgroundColor: '#fbf8f2' }]} accessibilityLabel={`Ampliar prancha: ${plate.title}`}>
              <Image source={plate.src} style={{ width: '100%', aspectRatio: 1.35 }} contentFit="contain" />
            </Pressable>
            <T style={{ fontSize: 13.5, color: c.mute, marginTop: 6, lineHeight: 19 }}>{plate.title}. Gray’s Anatomy (1918), prancha {plate.key.slice(4)}, domínio público.</T>
          </>
        )}
        <View style={{ marginTop: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <T serif style={{ fontSize: 21 }}>Minhas anotações</T>
            <T style={{ fontSize: 13.5, color: c.mute }}>{status}</T>
          </View>
          <TextInput
            multiline value={notes[it.id] || ''} placeholder="Escreva observações, dicas clínicas, dúvidas…" placeholderTextColor={c.mute}
            onChangeText={t => { setStatus('Salvando…'); setNote(it.id, t, setStatus); }}
            style={[styles.note, { color: c.ink, backgroundColor: c.bg, borderColor: c.line, fontFamily: F.sans }]}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { borderTopColor: c.line }]}>
        <Press onPress={() => eng.step(-1)} style={styles.footBtn} accessibilityLabel="Estrutura anterior"><Icon name="back" /></Press>
        <T style={{ color: c.mute, fontSize: 15 }}>{idx + 1} de {items.length}</T>
        <Press onPress={() => eng.step(1)} style={styles.footBtn} accessibilityLabel="Próxima estrutura"><Icon name="next" /></Press>
      </View>
      <Modal visible={zoom && !!plate} transparent animationType="fade" onRequestClose={() => setZoom(false)}>
        <Pressable style={[styles.center, { flex: 1, backgroundColor: 'rgba(20,16,12,0.92)', padding: 12 }]} onPress={() => setZoom(false)} accessibilityLabel="Fechar a prancha">
          {plate && <Image source={plate.src} style={{ width: '100%', height: '80%', backgroundColor: '#fbf8f2', borderRadius: 12 }} contentFit="contain" />}
          {plate && <T style={{ color: '#f0e8dc', marginTop: 12, textAlign: 'center' }}>{plate.title}</T>}
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  round: { width: 44, height: 44, borderRadius: 22 },
  roundIn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  tools: { position: 'absolute', right: 12, flexDirection: 'row', gap: 8 },
  tool: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 14, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  caption: { position: 'absolute', left: 12, right: 12 },
  capIn: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 },
  panel: { position: 'absolute', left: 12, right: 12 },
  panelIn: { borderRadius: 20, padding: 10 },
  seg: { flexDirection: 'row', padding: 3, borderRadius: 12, gap: 2 },
  segBtn: { flexGrow: 1, minHeight: 40, paddingHorizontal: 9, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  knob: { position: 'absolute', width: 24, height: 24, marginLeft: -12, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  tab: { height: 42, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  demo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, borderRadius: 12, borderWidth: 0, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  chip: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 56, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  noteDot: { width: 6, height: 6, borderRadius: 12 },
  locX: { minHeight: 34, paddingHorizontal: 12, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  locBtn: { minHeight: 48, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  locRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  locFb: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  close: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  row: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 11 },
  plate: { marginTop: 14, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', padding: 6 },
  note: { minHeight: 110, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, padding: 12, fontSize: 16, lineHeight: 22, marginTop: 8 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 8, paddingTop: 4 },
  footBtn: { width: 48, height: 44, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
