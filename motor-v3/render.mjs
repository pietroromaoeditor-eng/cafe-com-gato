// node render.mjs <projeto> --snap 0.5,1.2,...   -> projetos/<p>/snaps/folha.jpg
// node render.mjs <projeto> [--fps 60]           -> projetos/<p>/video_final.mp4 + capa.jpg + shots.json
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
// assets e ffmpeg: usa o kit-mapas-3d se existir; senão, motor-v3/assets e o ffmpeg-static do próprio motor
const KIT = [path.resolve(AQUI, '../kit-mapas-3d/motor/assets'), path.join(AQUI, 'assets')].find((p) => fs.existsSync(p)) || path.join(AQUI, 'assets');
const FF = [path.resolve(AQUI, '../kit-mapas-3d/motor/node_modules/ffmpeg-static/ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg')].find((p) => fs.existsSync(p)) || 'ffmpeg';
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const args = process.argv.slice(2); const PROJ = args[0]; const PD = path.join(AQUI, 'projetos', PROJ);
const FPS = args.includes('--fps') ? Number(args[args.indexOf('--fps') + 1]) : 60;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = u.startsWith('/kit/') ? path.join(KIT, u.slice(5)) : path.join(AQUI, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${srv.address().port}/index.html?proj=${encodeURIComponent(PROJ)}`;
const browser = await chromium.launch({ executablePath: CHROME });
async function page() {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.error('[página]', e.message)); p.on('console', (m) => { if (['warning', 'error'].includes(m.type()) && !m.text().includes('favicon') && !m.text().includes('404')) console.log('[console]', m.text()); });
  await p.goto(URL0); const info = await p.evaluate(() => MOTOR.ready); return { p, info };
}
const frame = async (p, t, q = 0.92) => Buffer.from(await p.evaluate(([t, q]) => { MOTOR.draw(t); return document.getElementById('c').toDataURL('image/jpeg', q).split(',')[1]; }, [t, q]), 'base64');

if (args.includes('--snap')) {
  const { p, info } = await page(); const SD = path.join(PD, 'snaps'); fs.rmSync(SD, { recursive: true, force: true }); fs.mkdirSync(SD, { recursive: true });
  let ts = args[args.indexOf('--snap') + 1];
  ts = ts === 'shots' ? info.shots.map((s) => +(s.t0 + Math.min(0.35, (s.t1 - s.t0) * 0.6)).toFixed(2)) : ts.split(',').map(Number);
  for (let i = 0; i < ts.length; i++) fs.writeFileSync(path.join(SD, `q${String(i).padStart(3, '0')}.jpg`), await frame(p, ts[i], 0.8));
  const cols = 8, rows = Math.ceil(ts.length / cols);
  spawnSync(FF, ['-loglevel', 'error', '-y', '-i', path.join(SD, 'q%03d.jpg'), '-vf', `scale=200:-1,tile=${cols}x${rows}`, '-frames:v', '1', path.join(SD, 'folha.jpg')]);
  console.log(`${ts.length} snaps -> ${path.join(SD, 'folha.jpg')} | planos: ${info.shots.length}`);
  // --meta: atualiza só as marcações dos planos (face/react) no shots.json, sem renderizar de novo
  const SJ = path.join(PD, 'shots.json');
  if (args.includes('--meta') && fs.existsSync(SJ)) { const j = JSON.parse(fs.readFileSync(SJ, 'utf8')); j.shots = info.shots; j.frame0Face = info.frame0Face; fs.writeFileSync(SJ, JSON.stringify(j, null, 1)); console.log('shots.json atualizado'); }
  await browser.close(); srv.close(); process.exit(0);
}

const first = await page(); const { total, events, shots } = first.info;
const AUDIO_ONLY = args.includes('--audio-only');
fs.writeFileSync(path.join(PD, 'shots.json'), JSON.stringify({ total, fps: FPS, shots, events, frame0Face: first.info.frame0Face }, null, 1));
const N = Math.ceil(total * FPS);
const FR = path.join(PD, 'frames');
const SRC = path.join(PD, 'video_src.mp4');
if (AUDIO_ONLY) { fs.copyFileSync(path.join(PD, 'video_final.mp4'), SRC); }
else {
  fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR);
  const NW = 4; const pages = [first.p]; for (let i = 1; i < NW; i++) pages.push((await page()).p);
  let done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async (p, w) => { for (let i = w; i < N; i += NW) { fs.writeFileSync(path.join(FR, `f${String(i).padStart(5, '0')}.jpg`), await frame(p, i / FPS)); if (++done % 120 === 0) process.stdout.write(`\r${done}/${N} quadros (${((Date.now() - t0) / 1000).toFixed(0)}s)   `); } }));
  console.log(`\r${N}/${N} quadros ok              `);
}
await browser.close(); srv.close();

// áudio: voz + música com ducking (sem buracos) + efeitos + master −14 LUFS
const SONS = path.join(KIT, 'sons'); const VAR = { whoosh: 4, pop: 4, ding: 3, impacto: 3, pino: 3, brilho: 3 }; const cnt = {};
const mus = [path.join(PD, 'musica.mp3'), path.join(KIT, 'musica/fundo.mp3')].find((p) => fs.existsSync(p));
const ins = [...(AUDIO_ONLY ? ['-i', SRC] : ['-framerate', String(FPS), '-i', path.join(FR, 'f%05d.jpg')]), '-i', path.join(PD, 'narracao.wav'), ...(mus ? ['-stream_loop', '-1', '-i', mus] : ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo'])];
const filt = [
  `[1:a]aresample=44100,aformat=channel_layouts=stereo,asplit=2[nar][key]`,
  `[2:a]aresample=44100,aformat=channel_layouts=stereo,volume=${process.env.MUSVOL || (fs.existsSync(path.join(PD, 'musica.mp3')) ? 0.25 : 0.42)},atrim=0:${total},afade=t=in:st=0:d=0.3,afade=t=out:st=${Math.max(0, total - 0.6)}:d=0.6[m0]`,
  `[m0][key]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=260:makeup=1[mus]`,
];
const mix = ['[nar]', '[mus]']; let n = 3; const last = {};
for (const [t, s, v] of events) {
  if (last[s] != null && t - last[s] < (s === 'swoosh' ? 0.2 : 0.12)) continue; last[s] = t;
  const own = path.join(PD, 'sons', `${s}.mp3`);
  let f; if (fs.existsSync(own)) f = own; else { cnt[s] = ((cnt[s] || 0) % (VAR[s] || 1)) + 1; f = path.join(SONS, `${s}_${cnt[s]}.wav`); } if (!fs.existsSync(f)) continue;
  const ms = Math.max(0, Math.round(t * 1000)); ins.push('-i', f);
  filt.push(`[${n}:a]aresample=44100,aformat=channel_layouts=stereo,volume=${v},adelay=${ms}|${ms}[e${n}]`); mix.push(`[e${n}]`); n++;
}
filt.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.2:LRA=9,aresample=44100[aout]`);
fs.writeFileSync(path.join(PD, 'filtro.txt'), filt.join(';\n'));
const out = path.join(PD, 'video_final.mp4');
const r = spawnSync(FF, ['-loglevel', 'error', '-y', ...ins, '-filter_complex_script', path.join(PD, 'filtro.txt'), '-map', '0:v', '-map', '[aout]', ...(AUDIO_ONLY ? ['-c:v', 'copy'] : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS)]), '-c:a', 'aac', '-b:a', '192k', '-t', String(total), '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status !== 0) { console.error('ffmpeg falhou'); process.exit(1); }
spawnSync(FF, ['-loglevel', 'error', '-y', '-ss', '0.3', '-i', out, '-frames:v', '1', '-q:v', '2', path.join(PD, 'capa.jpg')]);
fs.rmSync(FR, { recursive: true, force: true }); fs.rmSync(SRC, { force: true });
console.log('✅ PRONTO:', out, '\n→ agora rode: node measure.mjs', PROJ);
