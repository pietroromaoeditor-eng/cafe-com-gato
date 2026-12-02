// node measure.mjs <projeto>  -> compara o video_final.mp4 com as metas do PLAYBOOK e grava medidas.md
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const FF = [path.resolve(AQUI, '../kit-mapas-3d/motor/node_modules/ffmpeg-static/ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg')].find((p) => fs.existsSync(p)) || 'ffmpeg';
const PD = path.join(AQUI, 'projetos', process.argv[2]); const V = path.join(PD, 'video_final.mp4');
const S = JSON.parse(fs.readFileSync(path.join(PD, 'shots.json'), 'utf8'));
const rot = JSON.parse(fs.readFileSync(path.join(PD, 'roteiro.json'), 'utf8').replace(/^\uFEFF/, ''));
const env = JSON.parse(fs.readFileSync(path.join(PD, 'envelope.json'), 'utf8'));
const info = spawnSync(FF, ['-hide_banner', '-i', V], { encoding: 'utf8' }).stderr;
const dur = (() => { const m = info.match(/Duration: (\d+):(\d+):([\d.]+)/); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : S.total; })();
const fps = +(info.match(/(\d+(?:\.\d+)?) fps/) || [0, 0])[1]; const res = (info.match(/(\d{3,4})x(\d{3,4})/) || [''])[0];
// ritmo: cortes + elementos novos (efeitos que não coincidem com corte)
const cuts = S.shots.slice(1).map((s) => s.t0);
const extras = S.events.filter(([t, s]) => s !== 'whoosh' && !cuts.some((c) => Math.abs(c - t) < 0.12)).map(([t]) => t);
const changes = ((cuts.length + extras.length) / dur) * 10;
const lens = S.shots.map((s) => s.t1 - s.t0).sort((a, b) => a - b); const median = lens[Math.floor(lens.length / 2)];
const faceT = S.shots.filter((s) => s.face).reduce((a, s) => a + s.t1 - s.t0, 0) / dur * 100;
const reacts = S.shots.filter((s) => s.react).length;
// volume integrado
const eb = spawnSync(FF, ['-hide_banner', '-i', V, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const lufs = +(eb.match(/I:\s+(-?[\d.]+) LUFS/g) || ['I: 0 LUFS']).pop().match(/-?[\d.]+/)[0];
// som entre falas vs durante a fala (RMS do mix, janelas de 50 ms)
const raw = spawnSync(FF, ['-loglevel', 'error', '-i', V, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { maxBuffer: 1e9 }).stdout;
const win = 400, rms = []; for (let i = 0; i + win * 2 <= raw.length; i += win * 2) { let s = 0; for (let k = 0; k < win; k++) { const v = raw.readInt16LE(i + k * 2) / 32768; s += v * v; } rms.push(Math.sqrt(s / win)); }
const sp = [], gp = []; rms.forEach((r, i) => { const t = i * 0.05; if (t < 0.3 || t > dur - 0.5) return; const e = env.v[Math.floor(t * env.fps)] || 0; const e2 = Math.max(...[-6, -3, 0, 3, 6].map((d) => env.v[Math.floor(t * env.fps) + d] || 0)); if (e > 0.25) sp.push(r); else if (e2 < 0.06) gp.push(r); });
const dbm = (a) => 20 * Math.log10(a.reduce((x, y) => x + y, 0) / Math.max(1, a.length) + 1e-9);
const gapDiff = gp.length ? dbm(sp) - dbm(gp) : 0;
const falas = rot.cenas.map((c) => c.fala).join(' ').toLowerCase();
const subAsk = /(^|[^\p{L}])(inscrev\p{L}*|segue|seguir|siga|me segue)(?=[^\p{L}]|$)/u.test(falas);
const lastFala = rot.cenas[rot.cenas.length - 1].fala.toLowerCase();
const oneWord = /comenta\s+["“*]?(?!(?:a[ií]|ae|e)(?:[\s.,!?]|$))[\p{L}\d]{2,}/u.test(lastFala);
const ok = (b) => (b ? '✅' : '❌');
const rows = [
  ['Duração', '46–55 s', dur.toFixed(1) + ' s', dur >= 46 && dur <= 55],
  ['Formato', '1080x1920, 60 fps', `${res}, ${fps} fps`, res === '1080x1920' && fps >= 59],
  ['Quadro 0', 'rosto enchendo a tela', S.frame0Face ? 'close do mascote' : 'sem rosto', S.frame0Face],
  ['Coisas novas na tela', '10–13 a cada 10 s', changes.toFixed(1), changes >= 10],
  ['Plano: mediana', '≤ 0,9 s', median.toFixed(2) + ' s', median <= 0.9],
  ['Rosto em close', '≥ 20% do tempo', faceT.toFixed(0) + '%', faceT >= 20],
  ['Planos de reação', '≥ 8', String(reacts), reacts >= 8],
  ['Som entre falas', '5–6 dB abaixo da fala', gapDiff.toFixed(1) + ' dB abaixo', gapDiff > 0 && gapDiff <= 8],
  ['Volume', '≈ −14 LUFS', lufs.toFixed(1) + ' LUFS', Math.abs(lufs + 14) <= 1.2],
  ['Pedido de inscrição', 'nenhum', subAsk ? 'TEM no texto' : 'nenhum', !subAsk],
  ['Final', 'comenta 1 palavra + loop', oneWord ? 'comenta 1 palavra' : 'sem palavra única', oneWord],
];
const md = ['| Medida | Meta | Este vídeo | Bate? |', '|---|---|---|---|', ...rows.map(([a, b, c, d]) => `| ${a} | ${b} | ${c} | ${ok(d)} |`)].join('\n');
fs.writeFileSync(path.join(PD, 'medidas.md'), `# Medidas — ${process.argv[2]}\n\n${md}\n\nPlanos: ${S.shots.length} | cortes: ${cuts.length} | elementos extras: ${extras.length}\n`);
console.log(md); console.log(`\nplanos ${S.shots.length} | cortes ${cuts.length} | extras ${extras.length} | falham: ${rows.filter((r) => !r[3]).map((r) => r[0]).join(', ') || 'nenhuma'}`);
