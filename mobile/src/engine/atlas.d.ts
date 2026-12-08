// Tipos do motor 3D (atlas.js) para a interface em TypeScript.
import type { ExpoWebGLRenderingContext } from 'expo-gl';

export type AtlasUI = {
  cat: string;
  sel: string | null;
  names: boolean;
  skin: boolean;
  skinReady: boolean;
  cut: { on: boolean; axis: string; depth: number };
  view: string | null;
  side: number;
  caption: string | null;
  motion: boolean;
  demo: boolean;
  jaw: boolean;
  demoStep?: string | null;
  // Simulado no 3D ("Onde fica?"): id = estrutura da vez; show = a revelada; got = a que foi tocada.
  loc: LocUI | null;
};
export type LocUI = {
  cat: string; i: number; n: number; phase: 'ask' | 'fb' | 'end'; id: string; show: string | null; got: string | null;
  res: { id: string; ok: boolean; got: string | null }[];
};
export type DemoLabel = { text: string; color: string; x: number; y: number; side?: number; small?: boolean };
export type Callout = { x: number; y: number; visible: boolean; labels?: DemoLabel[] | null };

export const CAT: Record<string, { id: string; name: string; accent: string; note: string; bone: number; view: { dir: number[]; dist: number; target: number[] } }>;
export function currentItems(cat: string): any[];

export class AtlasEngine {
  ui: AtlasUI;
  constructor(gl: ExpoWebGLRenderingContext, opts?: { reduceMotion?: boolean; background?: string });
  onChange(cb: (ui: AtlasUI) => void): () => void;
  onFrame(cb: (c: Callout) => void): () => void;
  load(buf: ArrayBuffer): void;
  loadSkin(buf: ArrayBuffer): void;
  resize(w: number, h: number): void;
  setInsetBottom(px: number): void;
  setInsetRight(px: number): void;
  setInsetTop(px: number): void;
  refit(): void;
  orbit(dx: number, dy: number): void;
  release(vx?: number, vy?: number): void;
  zoom(scale: number): void;
  tap(x: number, y: number): boolean | undefined;
  resetView(): void;
  setCat(id: string, move?: boolean): void;
  select(id: string): void;
  deselect(): void;
  step(d: number): void;
  setSkin(on: boolean): void;
  setNames(on: boolean): void;
  setCut(on: boolean): void;
  setCutAxis(axis: string): void;
  setCutDepth(t: number): void;
  setView(name: string | null, side?: number): void;
  currentSide(): number;
  playMotion(): void;
  stopMotion(): void;
  startDemo(custom?: any[], after?: string): void;
  stopDemo(): void;
  startLocate(cat: string, n?: number, ids?: string[] | null): void;
  locAnswer(key: string | null): void;
  locNext(): void;
  endLocate(): void;
  frame(t: number): void;
  dispose(): void;
  setBackground(bg: string, stage?: string): void;
}
