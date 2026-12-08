// Paletas da "peça iluminada" (iguais às do site): porcelana fria, tinta azul-ardósia e um foco de luz (stage) atrás do modelo.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Platform, useColorScheme } from 'react-native';

export const LIGHT = {
  bg: '#eef1f3', ink: '#142029', mute: '#586571', line: '#d5dce2', card: '#ffffff', well: '#e4e9ed', seal: '#cfe0f0', stage: '#ffffff', glass: 'rgba(255,255,255,0.9)', scrim: 'rgba(0,0,0,0.25)',
};
export const DARK: typeof LIGHT = {
  bg: '#0d1318', ink: '#e7edf1', mute: '#93a1ad', line: '#26323d', card: '#151d24', well: '#1c262f', seal: '#26405a', stage: '#22303b', glass: 'rgba(21,29,36,0.92)', scrim: 'rgba(0,0,0,0.5)',
};
export type Palette = typeof LIGHT;

// Escolha de tema: null segue o sistema; o toque grava 'light' ou 'dark'.
type Mode = 'light' | 'dark' | null;
let mode: Mode = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
AsyncStorage.getItem('atlas-tema').then(v => { if (v === 'light' || v === 'dark') { mode = v; emit(); } }).catch(() => {});
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function setThemeMode(m: 'light' | 'dark') { mode = m; emit(); AsyncStorage.setItem('atlas-tema', m).catch(() => {}); }

export function usePalette(): Palette & { dark: boolean } {
  const sys = useColorScheme();
  const m = useSyncExternalStore(subscribe, () => mode, () => mode);
  const dark = (m ?? sys) === 'dark';
  return { ...(dark ? DARK : LIGHT), dark };
}

// Uma família só (Geist, como no site) e um mono do sistema para rótulos e números.
export const F = {
  serif: 'Geist_600SemiBold',
  serifItalic: 'Geist_400Regular',
  sans: 'Geist_400Regular',
  sansMed: 'Geist_500Medium',
  sansBold: 'Geist_600SemiBold',
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' }) as string,
};
// Cantos com hierarquia, como no site: painéis 20, botões 12, linhas 8.
export const R = 12, R_LG = 20, R_SM = 8;
// Curvas: ease-out forte para entradas, ease-in-out para movimentos na tela.
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
