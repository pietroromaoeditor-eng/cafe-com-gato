// Monta a narração sozinho a partir dos MP3s (um arquivo por voz, falas na ordem do roteiro).
//   node vozes_auto.mjs <projeto> [--alvo 50]
// Precisa de: projetos/<p>/roteiro.json e projetos/<p>/vozes/<voz>_a.mp3 (ex.: narrador_a.mp3, gato_a.mp3).
// Faz: transcreve cada voz (Whisper base, com tempo de cada palavra) -> acha o corte entre as falas
// -> montar_vozes.mjs com cortes manuais -> se ficou curto, estica com pausas.mjs -> align.mjs.
import fs from 'fs'; import path from 'path'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const IA = path.resolve(AQUI, '../ferramentas-ia/ia.mjs');
const args = process.argv.slice(2); const PROJ = args[0];
const ALVO = args.includes('--alvo') ? Number(args[args.indexOf('--alvo') + 1]) : 50;
const PD = path.join(AQUI, 'projetos', PROJ);
const rot = JSON.parse(fs.readFileSync(path.join(PD, 'roteiro.json'), 'utf8'));
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const words = (s) => s.replace(/\*/g, '').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const NUM = { um: '1', uma: '1', dois: '2', duas: '2', tres: '3', quatro: '4', cinco: '5', seis: '6', sete: '7', oito: '8', nove: '9', dez: '10', vinte: '20', trinta: '30', cem: '100', cento: '100', duzentos: '200', trezentos: '300', quinhentos: '500', mil: '000' };
const clean = (s) => norm(s).split(/\s+/).map((w) => w.replace(/[^a-z0-9]/g, '')).map((w) => NUM[w] ?? w).join('');
const run = (file, a, opt = {}) => { const r = spawnSync(process.execPath, [file, ...a], { stdio: 'inherit', cwd: AQUI, ...opt }); if (r.status !== 0) { console.error(`falhou: ${path.basename(file)} ${a.join(' ')}`); process.exit(1); } };

const vozes = [...new Set(rot.cenas.map((c) => c.voz))];
const montar = [PROJ];
for (const v of vozes) {
  const key = norm(v); const dir = path.join(PD, 'vozes');
  const mp3 = fs.readdirSync(dir).filter((f) => f.endsWith('.mp3') && norm(f).startsWith(key)).sort()[0];
  if (!mp3) { console.error(`falta o MP3 da voz "${v}" em ${dir} (nome deve começar com "${key}")`); process.exit(1); }
  const base = mp3.replace(/\.mp3$/, ''); const pj = path.join(dir, base + '.palavras.json');
  if (!fs.existsSync(pj)) { console.log(`transcrevendo ${mp3}...`); run(IA, ['transcrever', path.join(dir, mp3), pj, '--modelo', 'base'], { cwd: path.dirname(IA) }); }
  const Wd = JSON.parse(fs.readFileSync(pj, 'utf8')).palavras;
  const falas = rot.cenas.filter((c) => c.voz === v).map((c) => words(c.fala));
  montar.push(`${key}=${base}`);
  if (falas.length < 2) continue;
  // alinhamento: divide as palavras do Whisper em N blocos seguidos, minimizando a distância de edição
  // entre cada bloco e a fala do roteiro, com bônus para cortar em silêncio/pontuação
  const A = falas.map((f) => clean(f.join(' '))), Wt = Wd.map((w) => clean(w.w)), N = A.length, M = Wd.length;
  const cost = A.map((a) => { const m = a.length, rows = []; for (let k = 0; k < M; k++) { let D = Array.from({ length: m + 1 }, (_, i) => i); const out = new Array(M + 1).fill(Infinity); for (let j = k; j < M; j++) { for (const b of Wt[j]) { const nD = [D[0] + 1]; for (let i = 1; i <= m; i++) nD[i] = Math.min(D[i] + 1, nD[i - 1] + 1, D[i - 1] + (a[i - 1] === b ? 0 : 1)); D = nD; } out[j + 1] = D[m]; if (Wt.slice(k, j + 1).join('').length > m * 2 + 12) break; } rows.push(out); } return rows; });
  const bonus = (k) => (k <= 0 || k >= M ? 0 : 10 * Math.max(0, Wd[k].t0 - Wd[k - 1].t1) + (/[.!?…,]$/.test(Wd[k - 1].w.trim()) ? 2 : 0));
  const dp = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(Infinity)), bk = Array.from({ length: N + 1 }, () => new Array(M + 1).fill(-1)); dp[0][0] = 0;
  for (let i = 1; i <= N; i++) for (let j = i; j <= M; j++) for (let k = i - 1; k < j; k++) { if (dp[i - 1][k] === Infinity) continue; const c = dp[i - 1][k] + cost[i - 1][k][j] - (i > 1 ? bonus(k) : 0); if (c < dp[i][j]) { dp[i][j] = c; bk[i][j] = k; } }
  const starts = []; for (let i = N, j = M; i > 0; i--) { const k = bk[i][j]; starts.unshift(k); j = k; }
  const cuts = starts.slice(1).map((k) => +((Wd[k - 1].t1 + Wd[k].t0) / 2).toFixed(2));
  // conferência: o que caiu em cada fala
  const bs = [0, ...cuts, 1e9];
  falas.forEach((f, i) => console.log(`  ${v} ${i + 1}: ${Wd.filter((w) => w.t0 >= bs[i] && w.t0 < bs[i + 1]).map((w) => w.w).join(' ').trim()}`));
  montar.push(`cortes_${key}=${cuts.join(',')}`);
}
run(path.join(AQUI, 'montar_vozes.mjs'), montar);
// curto demais? distribui pausas depois das falas do meio (máx 0,6 s cada) até chegar no alvo − 2 s
const tp = JSON.parse(fs.readFileSync(path.join(PD, 'tempos.json'), 'utf8')); const min = Math.max(46, ALVO - 2);
if (tp.total < min) {
  const ks = rot.cenas.map((c, k) => k).filter((k) => k > 0 && k < rot.cenas.length - 1);
  const each = Math.min(0.6, (min - tp.total) / ks.length);
  console.log(`curto (${tp.total} s): +${each.toFixed(2)} s depois de ${ks.length} falas`);
  run(path.join(AQUI, 'pausas.mjs'), [PROJ, ...ks.map((k) => `${k}:${each.toFixed(2)}`)]);
}
run(path.join(AQUI, 'align.mjs'), [PROJ]);
const fim = JSON.parse(fs.readFileSync(path.join(PD, 'tempos.json'), 'utf8')).total;
console.log(`\nPRONTO: ${fim} s (alvo ${ALVO} s)${fim > ALVO + 4 ? ' — LONGO: corte falas no roteiro ou aceite' : ''}`);
