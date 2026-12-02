// node align.mjs <projeto>   (precisa de: roteiro.json, tempos.json, narracao.wav na pasta do projeto)
// gera timing.json (tempo de cada palavra) + envelope.json (abertura da boca do mascote, 60/s)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const P = path.join(AQUI, 'projetos', process.argv[2]);
const rot = JSON.parse(fs.readFileSync(P + '/roteiro.json', 'utf8').replace(/^﻿/, ''));
const tempos = JSON.parse(fs.readFileSync(P + '/tempos.json', 'utf8'));
const buf = fs.readFileSync(P + '/narracao.wav');
let p = 12, data = null, sr = 44100;
while (p < buf.length) { const id = buf.toString('ascii', p, p + 4), sz = buf.readUInt32LE(p + 4); if (id === 'fmt ') sr = buf.readUInt32LE(p + 12); if (id === 'data') { data = buf.subarray(p + 8, p + 8 + sz); break; } p += 8 + sz; }
const n = data.length / 2;
const rmsAt = (i0, len) => { let s = 0, c = 0; for (let k = i0; k < Math.min(n, i0 + len); k++) { const v = data.readInt16LE(k * 2) / 32768; s += v * v; c++; } return Math.sqrt(s / Math.max(1, c)); };
// envelope 60/s
const ef = 60, step = Math.round(sr / ef), ev = [];
for (let i = 0; i < n; i += step) ev.push(rmsAt(i, step));
const srt = [...ev].sort((a, b) => a - b), ref = srt[Math.floor(srt.length * 0.95)] || 1;
// suaviza (ataque rápido, soltura lenta) para a boca não "tremer" quadro a quadro
const sm = []; let y = 0; for (const x0 of ev) { const x = Math.min(1, x0 / ref); y += (x > y ? 0.55 : 0.2) * (x - y); sm.push(+y.toFixed(3)); }
fs.writeFileSync(P + '/envelope.json', JSON.stringify({ fps: ef, v: sm }));
// segmentos de voz
const hop = Math.round(sr * 0.01), win = Math.round(sr * 0.025), db = [];
for (let i = 0; i + win < n; i += hop) db.push(20 * Math.log10(rmsAt(i, win) + 1e-9));
const sorted = [...db].sort((a, b) => a - b), lim = Math.max(sorted[Math.floor(sorted.length * 0.9)] - 30, -55);
const voiced = db.map((d) => d > lim); const segs = []; let i = 0;
while (i < voiced.length) { if (voiced[i]) { let j = i; while (j < voiced.length && (voiced[j] || voiced.slice(j, j + 7).some(Boolean))) j++; segs.push([i / 100, j / 100]); i = j; } else i++; }
const out = { total: tempos.total, scenes: [] };
rot.cenas.forEach((c, k) => {
  const t0 = tempos.cenas[k].inicio, t1 = t0 + tempos.cenas[k].dur;
  const raw = c.fala.split(/\s+/).filter(Boolean);
  const words = raw.map((w) => ({ w: w.replace(/\*/g, ''), hl: false }));
  let on = false; raw.forEach((w, q) => { if (w.startsWith('*')) on = true; words[q].hl = on; if (w.replace(/[.,!?:;"]+$/, '').endsWith('*')) on = false; });
  const ss = segs.map(([a, b]) => [Math.max(a, t0), Math.min(b, t1)]).filter(([a, b]) => b - a > 0.04);
  const vt = ss.reduce((s, [a, b]) => s + b - a, 0) || t1 - t0;
  const wgt = words.map((x) => x.w.replace(/[^\p{L}\p{N}]/gu, '').length + 1.2), Wt = wgt.reduce((a, b) => a + b, 0);
  const real = (v) => { for (const [a, b] of ss) { if (v <= b - a) return a + v; v -= b - a; } return ss.length ? ss[ss.length - 1][1] : t0 + v; };
  let acc = 0; words.forEach((x, q) => { x.t0 = +real((acc / Wt) * vt).toFixed(3); acc += wgt[q]; x.t1 = +real((acc / Wt) * vt).toFixed(3); });
  out.scenes.push({ t0, t1, fala: c.fala, words });
});
fs.writeFileSync(P + '/timing.json', JSON.stringify(out, null, 1));
console.log('timing.json + envelope.json ok —', out.scenes.length, 'cenas,', out.total.toFixed(2), 's');
