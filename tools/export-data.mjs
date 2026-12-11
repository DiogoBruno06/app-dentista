// Exporta o conteúdo do atlas (data.js + media.js) para um JSON único, lido pelos apps nativos (Kotlin e Swift).
// Uso: node tools/export-data.mjs <pasta-de-saída>
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join, resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..');
const { COLORS, TINTS, CATS, ITEMS } = await import(pathToFileURL(join(root, 'data.js')));
const M = await import(pathToFileURL(join(root, 'media.js')));
const items = ITEMS.map(it => ({
  ...it,
  media: {
    videos: M.videosFor(it.id).map(([clip, caption]) => ({ clip, caption, ...M.CLIPS[clip] })),
    photos: M.photosFor(it.id),
    plate: M.plateFor(it),
    yt: M.YT[it.id] || null,
  },
}));
const out = { colors: COLORS, tints: TINTS, cats: CATS, items, photoCaptions: M.PHOTO, plates: M.PLATES };
const dir = resolve(process.argv[2] || '.');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'atlas-data.json'), JSON.stringify(out));
console.log('ok', items.length, 'fichas,', Math.round(JSON.stringify(out).length / 1024), 'KB');
