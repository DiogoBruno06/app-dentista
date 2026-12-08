// Área 3D: GLView + gestos (girar, aproximar, tocar) + linha de chamada sobre a estrutura selecionada.
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { ExpoWebGLRenderingContext, GLView } from 'expo-gl';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture, useExclusiveGestures } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';
import { AtlasEngine, type DemoLabel } from '@/engine/atlas';
import { T } from './kit';
import { EASE_OUT, usePalette } from './theme';

const ease = Easing.bezier(...EASE_OUT);

async function readAsset(mod: number): Promise<ArrayBuffer> {
  const a = Asset.fromModule(mod);
  await a.downloadAsync();
  const uri = a.localUri || a.uri;
  if (Platform.OS === 'web') return fetch(uri).then(r => r.arrayBuffer());
  const bytes = await new File(uri).bytes();
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

type Props = { onEngine: (e: AtlasEngine) => void; label: string | null; accent: string; onError: (m: string) => void; reserveRight?: number };

export function Viewer({ onEngine, label, accent, onError, reserveRight = 0 }: Props) {
  const c = usePalette();
  const eng = useRef<AtlasEngine | null>(null);
  // A área 3D ocupa a tela toda: o tamanho da janela vale até o primeiro onLayout chegar.
  const win = useWindowDimensions();
  const size = useRef({ w: win.width, h: win.height });
  const [loading, setLoading] = useState(true);
  // Rótulos da demonstração (nome de cada estrutura da vez); só mudam o estado quando se movem de verdade.
  const [labels, setLabels] = useState<DemoLabel[] | null>(null);
  const lastLabels = useRef('');

  // Linha de chamada: posição atualizada a cada quadro pelo motor.
  const px = useSharedValue(0), py = useSharedValue(0), vis = useSharedValue(0), side = useSharedValue(1);
  const tagW = useSharedValue(120), sw = useSharedValue(win.width);
  const draw = useSharedValue(0), rr = useSharedValue(reserveRight);
  useEffect(() => { rr.set(reserveRight); }, [reserveRight, rr]);
  useEffect(() => {
    draw.set(0);
    if (label) draw.set(withDelay(380, withTiming(1, { duration: 320, easing: ease })));
  }, [label, draw]);

  useEffect(() => () => { eng.current?.dispose(); eng.current = null; }, []);
  // Na web, a roda do mouse (ou o gesto de pinça do trackpad) aproxima e afasta.
  const box = useRef<any>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = box.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const onWheel = (ev: WheelEvent) => { ev.preventDefault(); eng.current?.zoom(Math.exp(-ev.deltaY * 0.0015)); };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);
  useEffect(() => { size.current = { w: win.width, h: win.height }; sw.set(win.width); eng.current?.resize(win.width, win.height); }, [win.width, win.height, sw]);

  useEffect(() => { eng.current?.setBackground(c.bg, c.stage); }, [c.bg, c.stage]);

  async function onContextCreate(gl: ExpoWebGLRenderingContext) {
    try {
      const reduce = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      const e = new AtlasEngine(gl, { reduceMotion: reduce, background: c.bg });
      e.setBackground(c.bg, c.stage);
      e.resize(size.current.w, size.current.h);
      e.load(await readAsset(require('../../assets/model/head.atlas')));
      eng.current = e;
      if (__DEV__) (globalThis as any).__atlas = e;
      e.onFrame(p => {
        const key = p.labels ? p.labels.map(l => `${l.text}${Math.round(l.x)},${Math.round(l.y)}`).join('|') : '';
        if (key !== lastLabels.current) { lastLabels.current = key; setLabels(p.labels ? p.labels.map(l => ({ ...l })) : null); }
        vis.value = p.visible ? 1 : 0;
        px.value = p.x; py.value = p.y;
        const uw = size.current.w - rr.value;
        if (p.x < uw * 0.4) side.value = -1; else if (p.x > uw * 0.6) side.value = 1;
      });
      onEngine(e);
      setLoading(false);
      const loop = (t: number) => { if (!eng.current) return; e.frame(t); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
      readAsset(require('../../assets/model/skin.atlas')).then(b => e.loadSkin(b)).catch(() => {});
    } catch (err) {
      console.warn(err);
      onError('Não foi possível montar o modelo 3D neste aparelho.');
    }
  }

  const pan = usePanGesture({
    runOnJS: true, minDistance: 10,
    onUpdate: ev => eng.current?.orbit(ev.changeX, ev.changeY),
    onDeactivate: ev => eng.current?.release((ev as any).velocityX ?? 0, (ev as any).velocityY ?? 0),
  });
  const pinch = usePinchGesture({ runOnJS: true, onUpdate: ev => eng.current?.zoom(ev.scaleChange) });
  const tap = useTapGesture({ runOnJS: true, maxDistance: 12, onActivate: ev => { eng.current?.tap(ev.x, ev.y); } });
  const gesture = useExclusiveGestures(useSimultaneousGestures(pan, pinch), tap);

  // Etiqueta acima (ou abaixo, perto do topo) do ponto, para o lado de fora da tela.
  const geo = () => {
    'worklet';
    const ly = py.value - 64 < 28 ? py.value + 64 : py.value - 64;
    const lx = px.value + side.value * 54;
    const left = Math.min(Math.max(side.value > 0 ? lx : lx - tagW.value, 10), sw.value - rr.value - tagW.value - 10);
    return { ly, left, endX: side.value > 0 ? left : left + tagW.value };
  };
  const tagStyle = useAnimatedStyle(() => {
    const g = geo();
    return { opacity: withTiming(vis.value, { duration: 160 }), transform: [{ translateX: g.left }, { translateY: g.ly - 16 }] };
  });
  // Linha, ponto e halo feitos com Views (funcionam igual no iPhone, no Android e na web).
  const lineStyle = useAnimatedStyle(() => {
    const g = geo();
    const dx = g.endX - px.value, dy = g.ly - py.value;
    return {
      opacity: vis.value, width: Math.hypot(dx, dy) * draw.value,
      transform: [{ translateX: px.value }, { translateY: py.value - 0.7 }, { rotate: `${Math.atan2(dy, dx)}rad` }],
    };
  });
  const dotStyle = useAnimatedStyle(() => ({ opacity: vis.value, transform: [{ translateX: px.value - 6 }, { translateY: py.value - 6 }] }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: vis.value * 0.55 * draw.value,
    transform: [{ translateX: px.value - 11 }, { translateY: py.value - 11 }, { scale: 0.5 + 0.5 * draw.value }],
  }));

  return (
    <View ref={box} style={StyleSheet.absoluteFill} onLayout={ev => { const { width, height } = ev.nativeEvent.layout; size.current = { w: width, h: height }; sw.set(width); eng.current?.resize(width, height); }}>
      <GestureDetector gesture={gesture}>
        <View style={StyleSheet.absoluteFill}>
          <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} msaaSamples={4} />
        </View>
      </GestureDetector>
      {label && (
        <>
          <Animated.View pointerEvents="none" style={[styles.line, { backgroundColor: c.ink }, lineStyle]} />
          <Animated.View pointerEvents="none" style={[styles.halo, { borderColor: accent }, haloStyle]} />
          <Animated.View pointerEvents="none" style={[styles.dot, { backgroundColor: accent, borderColor: c.card }, dotStyle]} />
          <Animated.View pointerEvents="none" style={[styles.tag, { backgroundColor: c.ink }, tagStyle]} onLayout={ev => tagW.set(ev.nativeEvent.layout.width)}>
            <T weight="bold" style={{ color: c.bg, fontSize: 15.5 }}>{label}</T>
          </Animated.View>
        </>
      )}
      {labels && <DemoLabels labels={labels} w={size.current.w - reserveRight} h={size.current.h} />}
      {loading && (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.center]}>
          <T serif style={{ fontSize: 19, color: c.mute }}>Montando o crânio…</T>
        </View>
      )}
    </View>
  );
}

// De cada lado da tela, os rótulos descem em fila sem se sobrepor, ligados ao ponto por uma linha fina.
function DemoLabels({ labels, w, h }: { labels: DemoLabel[]; w: number; h: number }) {
  const c = usePalette();
  const H = 30, bottom = h - 170;
  // Nomes da aba (botão Nomes): menores, para não tampar o modelo.
  const pts = labels.map(l => ({ ...l, side: l.side || (l.x >= w / 2 ? 1 : -1), lw: l.small ? 20 + l.text.length * 6.4 : 26 + l.text.length * 7.6, lh: l.small ? 24 : H, ly: 0 }));
  for (const side of [-1, 1]) {
    const g = pts.filter(p => p.side === side).sort((a, b) => a.y - b.y);
    let next = 70;
    for (const p of g) { p.ly = Math.max(p.y - 36, next); next = p.ly + p.lh + (p.small ? 4 : 6); }
    const over = next - 6 - bottom;
    if (over > 0) for (const p of g) p.ly -= over;
  }
  return (
    <>
      {pts.map(p => {
        const lx = Math.min(Math.max(p.side > 0 ? p.x + 40 : p.x - 40 - p.lw, 8), w - p.lw - 8);
        const ex = p.side > 0 ? lx : lx + p.lw, ey = p.ly + p.lh / 2, dx = ex - p.x, dy = ey - p.y;
        return (
          <View key={p.text} pointerEvents="none" style={StyleSheet.absoluteFill}>
            <View style={[styles.line, { backgroundColor: c.ink, opacity: 0.7, width: Math.hypot(dx, dy), transform: [{ translateX: p.x }, { translateY: p.y - 0.7 }, { rotate: `${Math.atan2(dy, dx)}rad` }] }]} />
            <View style={[styles.ldot, { backgroundColor: p.color, borderColor: c.card, transform: [{ translateX: p.x - 4.5 }, { translateY: p.y - 4.5 }] }]} />
            <View style={[styles.label, p.small && { height: 24, paddingHorizontal: 8, gap: 5, borderRadius: 12 }, { backgroundColor: c.card, transform: [{ translateX: lx }, { translateY: p.ly }] }]}>
              <View style={[styles.lsw, { backgroundColor: p.color }]} />
              <T weight="bold" numberOfLines={1} style={{ fontSize: p.small ? 12 : 14 }}>{p.text}</T>
            </View>
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  label: { position: 'absolute', left: 0, top: 0, height: 30, paddingHorizontal: 10, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 7, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  lsw: { width: 9, height: 9, borderRadius: 4.5 },
  ldot: { position: 'absolute', left: 0, top: 0, width: 9, height: 9, borderRadius: 4.5, borderWidth: 1.5 },
  line: { position: 'absolute', left: 0, top: 0, height: 1.4, transformOrigin: 'left center' },
  dot: { position: 'absolute', left: 0, top: 0, width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  halo: { position: 'absolute', left: 0, top: 0, width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  tag: { position: 'absolute', left: 0, top: 0, paddingHorizontal: 11, height: 32, borderRadius: 12, justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
