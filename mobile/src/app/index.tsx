// Tela inicial: imagem do próprio modelo, e os caminhos (atlas, anotações e questões).
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { noteCount, useNotes } from '@/data/notes';
import { Icon, Press, T, ThemeButton } from '@/ui/kit';
import { EASE_OUT, usePalette } from '@/ui/theme';

// Na web as entradas ficam de fora: a página já aparece pronta.
const web = Platform.OS === 'web';
const enter = (i: number) => web ? undefined : FadeInDown.duration(420).delay(120 + i * 60).easing(Easing.bezier(...EASE_OUT)).withInitialValues({ opacity: 0, transform: [{ translateY: 12 }] });

export default function Home() {
  const c = usePalette();
  const ins = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const n = noteCount(useNotes());
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ minHeight: height, paddingTop: ins.top + 8, paddingBottom: ins.bottom + 24 }}>
      <Animated.View entering={web ? undefined : FadeIn.duration(600)} style={styles.hero}>
        {/* Foco de luz atrás do modelo: degradê radial que some nas bordas. */}
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <RadialGradient id="glow" cx="50%" cy="48%" rx="50%" ry="48%">
              <Stop offset="0" stopColor={c.stage} stopOpacity={1} />
              <Stop offset="1" stopColor={c.stage} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#glow)" />
        </Svg>
        <Image source={require('../../assets/hero.png')} style={{ width: '100%', height: Math.min(460, height * 0.5) }} contentFit="contain" accessibilityLabel="Crânio com músculos da face e da mastigação" />
        {/* Legenda dos tecidos: as mesmas cores do modelo 3D. */}
        <View style={styles.tissues} accessibilityLabel="Cores do modelo">
          {TISSUES.map(([name, color]) => (
            <View key={name} style={[styles.tissue, { backgroundColor: c.card }, shadow(c.dark)]}>
              <View style={[styles.swatch, { backgroundColor: color }]} />
              <T weight="medium" style={{ fontSize: 13 }}>{name}</T>
            </View>
          ))}
        </View>
      </Animated.View>
      <View style={styles.text}>
        <Animated.View entering={enter(0)}>
          <T serif style={{ fontSize: 48, lineHeight: 50, letterSpacing: -2 }}>Atlas da face</T>
          <T style={{ color: c.mute, fontSize: 17, lineHeight: 25, marginTop: 10, maxWidth: 360 }}>
            Músculos da face, da mastigação e supra-hióideos, ATM, nervo trigêmeo, artérias da cabeça, suturas do crânio, língua, glândulas salivares e dentes em 3D, além dos sistemas respiratório, cardiovascular, nervoso e reprodutor. Toque numa estrutura para vê-la no lugar.
          </T>
        </Animated.View>
        <Animated.View entering={enter(1)} style={[styles.group, { backgroundColor: c.card }, shadow(c.dark)]}>
          <Press onPress={() => router.push('/atlas')} style={[styles.go, { backgroundColor: c.ink, marginBottom: 4 }]}>
            <View style={{ flex: 1 }}>
              <T serif style={{ fontSize: 19, color: c.bg }}>Abrir o atlas</T>
              <T style={{ fontSize: 15, color: c.bg, opacity: 0.72, marginTop: 2 }}>Cabeça e dentes, e os sistemas respiratório, cardiovascular, nervoso e reprodutor</T>
            </View>
            <Icon name="next" color={c.bg} />
          </Press>
          <Press onPress={() => router.push('/notas')} style={styles.go}>
            <View style={{ flex: 1 }}>
              <T serif style={{ fontSize: 19 }}>Minhas anotações</T>
              <T style={{ fontSize: 15, color: c.mute, marginTop: 2 }}>{n ? `${n} ${n === 1 ? 'estrutura anotada' : 'estruturas anotadas'}` : 'Nenhuma anotação ainda'}</T>
            </View>
            <Icon name="next" color={c.mute} />
          </Press>
          <View style={[styles.sep, { backgroundColor: c.line }]} />
          <Press onPress={() => router.push('/questoes')} style={styles.go}>
            <View style={{ flex: 1 }}>
              <T serif style={{ fontSize: 19 }}>Questões</T>
              <T style={{ fontSize: 15, color: c.mute, marginTop: 2 }}>Treino e simulados por tema</T>
            </View>
            <Icon name="next" color={c.mute} />
          </Press>
        </Animated.View>
        <Animated.View entering={enter(2)}>
          <T style={{ color: c.mute, fontSize: 13.5, lineHeight: 19, marginTop: 18 }}>
            Para estudo. Modelo 3D: Z-Anatomy, baseado no BodyParts3D (© The Database Center for Life Science), CC BY-SA 4.0. Textos revisados com base em Rossi, Anatomia craniofacial aplicada à odontologia (2ª ed., Santos, 2017).
          </T>
        </Animated.View>
      </View>
      <View style={[styles.tema, { top: ins.top + 6 }]}><ThemeButton style={styles.temaIn} /></View>
    </ScrollView>
  );
}

// Cores dos tecidos no modelo (data: COLORS).
const TISSUES: [string, string][] = [['Músculo', '#a8453b'], ['Nervo', '#e2c98a'], ['Artéria', '#b8282f'], ['Osso', '#e4d6ba']];
const shadow = (dark: boolean) => ({ shadowColor: '#0b1520', shadowOpacity: dark ? 0.45 : 0.09, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 3 });

const styles = StyleSheet.create({
  hero: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  tissues: { position: 'absolute', bottom: 4, left: 12, right: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  tissue: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 6, paddingLeft: 9, paddingRight: 12, borderRadius: 999 },
  swatch: { width: 10, height: 10, borderRadius: 5, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.2)' },
  group: { marginTop: 22, padding: 4, borderRadius: 20 },
  sep: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  tema: { position: 'absolute', right: 10, zIndex: 1 },
  temaIn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  text: { paddingHorizontal: 22, maxWidth: 560, width: '100%', alignSelf: 'center' },
  go: { minHeight: 68, borderRadius: 16, paddingVertical: 13, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
});
