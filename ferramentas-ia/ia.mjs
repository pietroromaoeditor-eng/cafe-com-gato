// Ferramentas de IA locais (WebAssembly no Chrome do PC — não dependem de DLLs bloqueadas pelo Windows)
//   node ia.mjs transcrever <audio> [saida.json] [--modelo small|base]   (Whisper + tempo de cada palavra, no lugar do WhisperX)
//   node ia.mjs rosto <imagem|video> [saida.json] [--fps 2]             (YuNet)
//   node ia.mjs maos <imagem|video> [saida.json] [--fps 2]              (MediaPipe Hands)
//   node ia.mjs recorte <imagem> [saida.png]                            (BEN2 — fundo transparente)
//   node ia.mjs profundidade <imagem> [saida.png]                       (Depth Anything V2)
//   HyperFrames:  node ia.mjs hyperframes <args...>                     (npx hyperframes com Chrome/FFmpeg já configurados)
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
// ffmpeg: bin/ local se existir; senão, os pacotes ffmpeg-static/ffprobe-static instalados pelo npm
const achar = (...ps) => ps.find((p) => fs.existsSync(p)) || ps[0];
const FF = achar(path.join(AQUI, 'bin', 'ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg.exe'), path.join(AQUI, 'node_modules/ffmpeg-static/ffmpeg'));
const FP = achar(path.join(AQUI, 'bin', 'ffprobe.exe'), path.join(AQUI, 'node_modules/ffprobe-static/bin/win32/x64/ffprobe.exe'));
const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const [cmd, entrada, ...resto] = process.argv.slice(2);
const flag = (n, d) => { const i = resto.indexOf('--' + n); return i >= 0 ? resto[i + 1] : d; };
const saida = resto.find((a) => !a.startsWith('--') && !resto[resto.indexOf(a) - 1]?.startsWith('--'));

if (cmd === 'hyperframes') {
  const env = { ...process.env, HYPERFRAMES_FFMPEG_PATH: FF, HYPERFRAMES_FFPROBE_PATH: FP, PATH: path.join(AQUI, 'bin') + path.delimiter + process.env.PATH };
  const r = spawnSync(process.execPath, [path.join(AQUI, 'node_modules/hyperframes/bin/hyperframes.mjs'), ...process.argv.slice(3)], { stdio: 'inherit', env });
  process.exit(r.status ?? 0);
}
if (!cmd || !entrada) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 8).join('\n')); process.exit(1); }

// servidor local: o próprio projeto + arquivo temporário de entrada
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ia-'));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream', '.task': 'application/octet-stream', '.png': 'image/png', '.jpg': 'image/jpeg', '.f32': 'application/octet-stream' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/lab.html';
  const f = u.startsWith('/tmp/') ? path.join(TMP, u.slice(5)) : path.join(AQUI, u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' }); r.end(d); });
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const { chromium } = await import('playwright');
// perfil persistente: os modelos baixados do Hugging Face ficam em cache e não são baixados de novo
const ctx = await chromium.launchPersistentContext(path.join(AQUI, '.perfil-chrome'), { executablePath: CHROME, headless: true, args: ['--enable-features=SharedArrayBuffer'] });
const page = await ctx.newPage(); page.on('console', (m) => { if (m.type() === 'error') console.error('[lab]', m.text()); });
await page.goto(`http://127.0.0.1:${srv.address().port}/lab.html`); await page.waitForFunction(() => window.IA?.pronto, null, { timeout: 120000 });
const call = (fn, ...a) => page.evaluate(([fn, a]) => window.IA[fn](...a), [fn, a]);
const isVideo = /\.(mp4|mov|webm|mkv)$/i.test(entrada);
const t0 = Date.now(); let res;
try {
  if (cmd === 'transcrever') {
    spawnSync(FF, ['-loglevel', 'error', '-y', '-i', entrada, '-ac', '1', '-ar', '16000', '-f', 'f32le', path.join(TMP, 'a.f32')]);
    res = await call('transcrever', '/tmp/a.f32', flag('modelo', 'small'), flag('idioma', 'portuguese'));
    fs.writeFileSync(saida || entrada.replace(/\.\w+$/, '') + '.palavras.json', JSON.stringify(res, null, 1));
    console.log(res.texto.trim().slice(0, 300) + (res.texto.length > 300 ? '…' : '')); console.log(`${res.palavras.length} palavras com tempo`);
  } else if (cmd === 'rosto' || cmd === 'maos') {
    let frames = [];
    if (isVideo) { const fps = flag('fps', '2'); spawnSync(FF, ['-loglevel', 'error', '-y', '-i', entrada, '-vf', `fps=${fps},scale=720:-2`, path.join(TMP, 'f%05d.jpg')]); frames = fs.readdirSync(TMP).filter((f) => f.endsWith('.jpg')).sort().map((f, i) => ({ t: +(i / fps).toFixed(3), url: '/tmp/' + f })); }
    else { fs.copyFileSync(entrada, path.join(TMP, 'img' + path.extname(entrada))); frames = [{ t: 0, url: '/tmp/img' + path.extname(entrada) }]; }
    res = []; for (const fr of frames) res.push({ t: fr.t, ...(await call(cmd, fr.url)) });
    fs.writeFileSync(saida || entrada.replace(/\.\w+$/, '') + `.${cmd}.json`, JSON.stringify(isVideo ? res : res[0], null, 1));
    const n = res.reduce((s, r) => s + (r.rostos || r.maos || []).length, 0); console.log(`${frames.length} quadro(s) analisado(s), ${n} ${cmd === 'rosto' ? 'rosto(s)' : 'mão(s)'} encontrado(s)`);
  } else if (cmd === 'recorte' || cmd === 'profundidade') {
    fs.copyFileSync(entrada, path.join(TMP, 'img' + path.extname(entrada)));
    res = await call(cmd, '/tmp/img' + path.extname(entrada));
    const out = saida || entrada.replace(/\.\w+$/, '') + (cmd === 'recorte' ? '.recorte.png' : '.profundidade.png');
    fs.writeFileSync(out, Buffer.from(res.png, 'base64')); console.log(`${out} (${res.w}x${res.h})`);
  } else console.log('comando desconhecido:', cmd);
} finally { await ctx.close(); srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); }
console.log(`ok em ${((Date.now() - t0) / 1000).toFixed(1)}s`);
