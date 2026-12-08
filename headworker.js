// Web Worker: baixa e prepara o modelo fora da linha principal (ver meshwork.js) e devolve as malhas
// como buffers transferidos (sem cópia).
import { buildMeshes } from './meshwork.js';

self.onmessage = async ({ data: { url, lite } }) => {
  try {
    const meta = await fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const out = buildMeshes(meta, lite), moved = [];
    for (const g of Object.values(out)) moved.push(g.P.buffer, g.I.buffer, g.N.buffer);
    self.postMessage({ out }, moved);
  } catch (e) { self.postMessage({ error: String(e) }); }
};
