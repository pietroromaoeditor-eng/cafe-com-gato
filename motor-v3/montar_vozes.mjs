// node montar_vozes.mjs <projeto> [narrador=narrador_a mae=mae_a filho=filho_a] [--checar]
// Cada voz foi gerada num arquivo só (falas separadas por [long pause]). Este script corta as falas
// pelos silêncios, monta na ordem do roteiro.json e gera narracao.wav + tempos.json (sincronia exata).
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const FF = [path.resolve(AQUI, '../kit-mapas-3d/motor/node_modules/ffmpeg-static/ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg')].find((p) => fs.existsSync(p)) || 'ffmpeg';
const PD = path.join(AQUI, 'projetos', process.argv[2]);
const rot = JSON.parse(fs.readFileSync(path.join(PD, 'roteiro.json'), 'utf8'));
const SR = 44100;
const pick = {}; process.argv.slice(3).filter((a) => a.includes('=')).forEach((a) => { const [k, v] = a.split('='); pick[k] = v; });
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const decode = (f) => { const b = spawnSync(FF, ['-loglevel', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'], { maxBuffer: 1e9 }).stdout; const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
function segments(a, minGap = 0.42) {
  const hop = Math.round(SR * 0.01), win = Math.round(SR * 0.03), db = [];
  for (let i = 0; i + win < a.length; i += hop) { let s = 0; for (let k = 0; k < win; k++) s += a[i + k] * a[i + k]; db.push(10 * Math.log10(s / win + 1e-12)); }
  const srt = [...db].sort((x, y) => x - y), lim = Math.max(srt[Math.floor(srt.length * 0.9)] - 32, -60);
  const v = db.map((d) => d > lim); const segs = []; let i = 0;
  while (i < v.length) { if (v[i]) { let j = i, gap = 0; while (j < v.length) { if (v[j]) gap = 0; else if (++gap > minGap * 100) break; j++; } segs.push([Math.max(0, i / 100 - 0.03), Math.min(a.length / SR, (j - gap) / 100 + 0.06)]); i = j; } else i++; }
  return segs.filter(([s, e]) => e - s > 0.25);
}
const vozes = [...new Set(rot.cenas.map((c) => c.voz))];
const need = Object.fromEntries(vozes.map((v) => [v, rot.cenas.filter((c) => c.voz === v).length]));
const files = fs.readdirSync(path.join(PD, 'vozes')).filter((f) => f.endsWith('.mp3'));
// relatório de cada take
const takes = {};
for (const f of files) {
  const a = decode(path.join(PD, 'vozes', f)); const k = f.replace('.mp3', '');
  const v = vozes.find((x) => norm(k).startsWith(norm(x)));
  // pausas curtas demais? baixa o limiar até achar falas suficientes
  let segs = segments(a); for (const g of [0.3, 0.22, 0.16, 0.12, 0.09]) { if (!v || segs.length >= need[v]) break; segs = segments(a, g); }
  // cortes manuais: cortes_<voz>=t1,t2,... (segundos no arquivo da voz)
  const man = v && pick['cortes_' + norm(v)];
  if (man) { const fine = segments(a, 0.05); const bs = [0, ...man.split(',').map(Number), a.length / SR]; segs = []; for (let q = 0; q + 1 < bs.length; q++) { const ins = fine.filter(([s, e]) => e > bs[q] && s < bs[q + 1]); segs.push([Math.max(bs[q], ins[0]?.[0] ?? bs[q]), Math.min(bs[q + 1], ins[ins.length - 1]?.[1] ?? bs[q + 1])]); } }
  // se veio fala a mais (ex.: "Dia um." separado), junta as pausas mais curtas
  while (v && segs.length > need[v]) { let bi = 0, bg = 1e9; for (let i = 0; i + 1 < segs.length; i++) { const g = segs[i + 1][0] - segs[i][1]; if (g < bg) { bg = g; bi = i; } } segs.splice(bi, 2, [segs[bi][0], segs[bi + 1][1]]); }
  takes[k] = { a, segs };
}
for (const v of vozes) for (const [k, tk] of Object.entries(takes)) if (norm(k).startsWith(norm(v))) console.log(`${k}: ${tk.segs.length} falas (precisa ${need[v]}) ${tk.segs.length === need[v] ? '✅' : '❌'}  [${tk.segs.map(([s, e]) => (e - s).toFixed(1)).join(', ')}]`);
if (process.argv.includes('--checar')) process.exit(0);
// escolhe take: o pedido, ou o primeiro com a contagem certa
const chosen = {};
for (const v of vozes) {
  const key = pick[norm(v)] || Object.keys(takes).filter((k) => norm(k).startsWith(norm(v))).sort().find((k) => takes[k].segs.length === need[v]);
  if (!key) { console.error(`nenhum take de ${v} com ${need[v]} falas — gere de novo ou ajuste`); process.exit(1); }
  chosen[v] = key;
}
console.log('takes usados:', chosen);
const idx = Object.fromEntries(vozes.map((v) => [v, 0]));
const parts = [], cenas = []; let t = 0.15; const GAP = { troca: 0.12, mesma: 0.2 };
parts.push(new Float32Array(Math.round(SR * 0.15)));
rot.cenas.forEach((c, i) => {
  const tk = takes[chosen[c.voz]]; const [s, e] = tk.segs[idx[c.voz]++];
  const seg = tk.a.slice(Math.round(s * SR), Math.round(e * SR));
  const f = Math.round(SR * 0.006); for (let k = 0; k < f; k++) { seg[k] *= k / f; seg[seg.length - 1 - k] *= k / f; }
  cenas.push({ inicio: +t.toFixed(3) }); parts.push(seg); t += seg.length / SR;
  const nx = rot.cenas[i + 1]; if (nx) { const g = nx.voz === c.voz ? GAP.mesma : GAP.troca; parts.push(new Float32Array(Math.round(SR * g))); t += g; }
});
parts.push(new Float32Array(Math.round(SR * 0.35))); t += 0.35;
cenas[0].inicio = 0;
cenas.forEach((c, i) => { c.dur = +((i + 1 < cenas.length ? cenas[i + 1].inicio : t) - c.inicio).toFixed(3); });
// normaliza o pico e grava wav
const total = parts.reduce((n, p) => n + p.length, 0), out = new Float32Array(total); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
let pk = 0; for (const x of out) pk = Math.max(pk, Math.abs(x)); const g = 0.95 / (pk || 1);
const pcm = Buffer.alloc(total * 2); for (let i = 0; i < total; i++) pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i] * g)) * 32767), i * 2);
const hdr = Buffer.alloc(44); hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24); hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
fs.writeFileSync(path.join(PD, 'narracao.wav'), Buffer.concat([hdr, pcm]));
fs.writeFileSync(path.join(PD, 'tempos.json'), JSON.stringify({ cenas, total: +t.toFixed(3), voz: 'vozes:' + JSON.stringify(chosen) }, null, 1));
console.log(`narracao.wav: ${t.toFixed(1)} s | ${cenas.length} falas`);
rot.cenas.forEach((c, i) => console.log(`  ${String(i + 1).padStart(2)} ${cenas[i].inicio.toFixed(2)}s (${cenas[i].dur.toFixed(2)}) ${c.voz.padEnd(8)} ${c.fala.replace(/\*/g, '').slice(0, 50)}`));
