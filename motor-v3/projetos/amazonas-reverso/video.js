// "E se o Rio Amazonas corresse ao contrário?" — o rio sobe os Andes e deságua no Pacífico
const PESCA = { ...CAT.laranja, shirt: '#2e7d32', hat: HAT.straw };
const ANDES = [[-78, 7], [-78, 2], [-77.5, -3], [-76.5, -9], [-73, -14], [-70, -18], [-69, -24], [-70, -30], [-71, -36], [-72, -42], [-73, -48]];
const fish = (x, y, s, rot, col = '#ff9800') => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 60, 30, 0, 0, 2 * PI); ctx.fill(); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-95, -30); ctx.lineTo(-95, 30); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(30, -8, 10, 0, 2 * PI); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(32, -8, 5, 0, 2 * PI); ctx.fill(); ctx.restore(); };
const rod = (t, k, R) => { ctx.save(); ctx.rotate(-0.6); ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, -380); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -380); ctx.lineTo(160, -80 + Math.sin(t * 3) * 20); ctx.stroke(); fish(160, -60 + Math.sin(t * 3) * 20, 0.6, PI / 2 + Math.sin(t * 8) * 0.4); ctx.restore(); };
function riverMap(t, st, o = {}) {
  oceanBg(t, '#1976d2', '#0d3b66'); const pr = projLL(-60, -10, o.S || 19, W / 2, o.cy || 900);
  polyLL(MAPA.SA, pr, '#2e7d32', 'rgba(255,255,255,0.7)', 5);
  if (o.dry != null) { ctx.save(); ctx.globalAlpha = clamp(o.dry); polyLL(MAPA.AMZ, pr, '#c9a66b', null); ctx.restore(); }
  lineLL(ANDES, pr, '#8d6e63', 34); lineLL(ANDES, pr, '#efebe9', 10);
  const dir = o.dir ?? 1, flow = o.flow ?? 1, lw = o.dry ? lerp(26, 6, clamp(o.dry)) : 26;
  lineLL(MAPA.RIO_AM, pr, '#4fc3ff', lw);
  if (flow > 0) { ctx.save(); ctx.setLineDash([30, 30]); ctx.lineDashOffset = -t * 160 * dir * flow; lineLL(MAPA.RIO_AM, pr, 'rgba(255,255,255,0.9)', lw * 0.35); ctx.restore(); }
  if (o.toPac) { const p = clamp(o.toPac); const path = [[-77.5, -10.5], [-79, -9], [-80.5, -7], [-82, -6]]; lineLL(path, pr, '#4fc3ff', 26, p); }
  if (o.lake) { const [x, y] = pr([-74.5, -9]); ctx.fillStyle = 'rgba(79,195,255,0.9)'; ctx.beginPath(); ctx.ellipse(x, y, 160 * o.lake, 120 * o.lake, -0.4, 0, 2 * PI); ctx.fill(); }
  txt('ATLÂNTICO', 900, 600, 46, { fill: '#bfe9ff', sw: 8 }); txt('PACÍFICO', 150, 1250, 46, { fill: '#bfe9ff', sw: 8 });
  if (o.after) o.after(pr);
}
function mountain(t, st, o = {}) {
  skyBg(t, '#81d4fa', '#e1f5fe'); const h = o.h ?? 1; const base = 1500, peakY = lerp(base - 200, 420, h);
  ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.moveTo(-100, base); ctx.lineTo(W * 0.55, peakY); ctx.lineTo(W + 100, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(W * 0.55 - 130 * h, peakY + 160 * h); ctx.lineTo(W * 0.55, peakY); ctx.lineTo(W * 0.55 + 140 * h, peakY + 160 * h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e7d32'; ctx.fillRect(0, base, W, H - base);
  if (o.river) { ctx.strokeStyle = '#4fc3ff'; ctx.lineWidth = 40; ctx.beginPath(); ctx.moveTo(-50, base + 40); ctx.quadraticCurveTo(W * 0.3, base - 100, W * 0.5, peakY + 260); ctx.stroke(); }
  if (o.fish) for (let i = 0; i < 7; i++) { const p = (st * 0.6 + i / 7) % 1; const x = lerp(60, W * 0.53, p), y = lerp(base + 20, peakY + 140, p) - Math.abs(Math.sin(t * 8 + i)) * 60; fish(x, y, 0.8, -0.8, ['#ff9800', '#e91e63', '#ffd21f'][i % 3]); }
}

window.VIDEO = {
  canal: '@cafecomgato', flags: [], loop: 0.35, motionBlur: 3, autoSplit: 0.85, capY: 1560,
  captionFn: (t, y) => { captionRef(t, y); timeTagI(t, [[2, 'DIA 1'], [4, 'DIA 3'], [5, 'DIA 5'], [7, 'DIA 10'], [8, 'UM MÊS DEPOIS']], 12); },
  hlColor: () => ['#ffd21f', '#1d1b3a'],
  setup() {
    VIDEO.scenes = [
      /*0 E se o Rio Amazonas corresse ao contrário? */ { shots: [
        CATI(null, PESCA, { expr: 'smug', paw: 'up', hold: rod, R: 320, y: 1000, bg: (t, st) => riverMap(t, st, { S: 30, cy: 1100 }), after: () => capaTitle([[['E', '#fff'], ['SE', '#fff'], ['O', '#fff'], ['AMAZONAS', '#4fc3ff']], [['CORRESSE', '#fff'], ['AO', '#fff']], [['CONTRÁRIO?', '#ffd21f']]], 170, 118) }, { punch: false }),
        SHOTI('contrário', (t, st) => { const d = st < 0.5 ? 1 : -1; riverMap(t, st, { dir: d }); arrowR(W / 2, 360, 420, t, d > 0 ? '#27b04a' : '#e5262c', d); }, { tr: 'zoom', cues: [[0.5, 'scratch', 0.5]] }),
      ] },
      /*1 Ele joga duzentos milhões de litros de água no mar. Por segundo. */ { shots: [
        SHOTI(null, (t, st) => { riverMap(t, st, { dir: 1 }); counterCard(W / 2, 360, t, t - st, 200, (v) => Math.round(v) + ' MILHÕES', 'DE LITROS', { dur: 1.2, col: '#4fc3ff' }); }, { tr: 'whip', cues: [[0.05, 'chuva', 0.4], [1.2, 'ding', 0.45]] }),
        SHOTI('segundo', (t, st) => { gridBg(t, '#0d47a1', '#05173a'); for (let i = 0; i < 80; i++) { const a = prog(st, i * 0.012, 0.15); if (a <= 0) continue; const c = i % 10, r = Math.floor(i / 10); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#4fc3ff'; rrect(110 + c * 88, 640 + r * 70, 74, 52, 8); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); } txt('80 PISCINAS OLÍMPICAS', W / 2, 400, 80, { fill: '#fff', sw: 12 }); txt('POR SEGUNDO', W / 2, 1300, 110, { fill: '#ffd21f', sw: 16, sc: pop(t, t - st + 0.9) }); }, { tr: 'zoom', cues: [[0.05, 'pop', 0.3], [0.9, 'impacto', 0.5]] }),
      ] },
      /*2 Dia um. A água para... e começa a subir. */ { shots: [
        SHOTI(null, (t, st) => riverMap(t, st, { flow: Math.max(0, 1 - st / 0.8) }), { tr: 'whip', cues: [[0.1, 'scratch', 0.45]] }),
        SHOTI('para', (t, st) => { riverMap(t, st, { flow: 0 }); stamp('PAROU', W / 2, 360, 120, t, t - st + 0.05, '#e5262c', -0.08); }, { tr: 'zoom', cues: [[0.05, 'impacto', 0.5]] }),
        SHOTI('subir', (t, st) => { mountain(t, st, { h: 0.6, river: true }); arrowR(W / 2, 900, 460, t, '#4fc3ff', 1); stamp('SUBINDO!', W / 2, 360, 110, t, t - st + 0.1, '#1565c0', -0.06); }, { tr: 'whip', cues: [[0.1, 'whoosh', 0.45]] }),
      ] },
      /*3 Gato: Ué, meu barco tá indo de ré! */ { shots: [
        CATI(null, PESCA, { expr: 'shock', talk: true, paw: 'up', hold: rod, y: 700, bg: (t) => { oceanBg(t, '#26a69a', '#00695c'); speedLines(t, -1, 20); }, after: (t) => { ctx.fillStyle = '#8d6e63'; ctx.beginPath(); ctx.moveTo(150, 1300); ctx.lineTo(W - 150, 1300); ctx.lineTo(W - 250, 1460); ctx.lineTo(250, 1460); ctx.closePath(); ctx.fill(); } }, { tr: 'whip', react: true, cues: [[0, 'whoosh', 0.45]] }),
        CATI('ré', PESCA, { expr: 'cry', talk: true, R: 470, y: 800, paw: 'face', rot: -0.15, bg: (t) => { oceanBg(t, '#26a69a', '#00695c'); speedLines(t, -1, 26); } }, { react: true, tr: 'zoom' }),
      ] },
      /*4 Dia três. A água chega no Peru. E o Peru vira um lago. */ { shots: [
        SHOTI(null, (t, st) => riverMap(t, st, { dir: -1, after: (pr) => { const [x, y] = pr(MAPA.CITY['Lima']); pinAt(x, y, t, t - st + 0.5, 'PERU', '#e5262c', 56); } }), { tr: 'whip', cues: [[0.5, 'pino', 0.5]] }),
        SHOTI('lago', (t, st) => { riverMap(t, st, { dir: -1, lake: eOut(clamp(st / 0.8)) * 1.4 }); stamp('LAGO PERU', W / 2, 360, 110, t, t - st + 0.4, '#1565c0', -0.06); }, { tr: 'zoom', cues: [[0.05, 'chuva', 0.45], [0.4, 'impacto', 0.45]] }),
      ] },
      /*5 Dia cinco. Os peixes sobem os Andes. A cinco mil metros de altura. */ { shots: [
        SHOTI(null, (t, st) => mountain(t, st, { fish: true }), { tr: 'whip', cues: [[0.1, 'pop', 0.3], [0.4, 'pop', 0.3]] }),
        SHOTI('cinco', (t, st) => { mountain(t, st + 2, { fish: true }); counterCard(W / 2, 1300, t, t - st, 5000, (v) => Math.round(v).toLocaleString('pt-BR') + ' M', 'DE ALTURA', { dur: 0.9 }); }, { tr: 'zoom', cues: [[0.05, 'tum', 0.4], [0.9, 'ding', 0.5]] }),
      ] },
      /*6 Gato: Peixe na montanha? Melhor dia da minha vida! */ { shots: [
        CATI(null, PESCA, { expr: 'shock', talk: true, paw: 'up', hold: rod, bg: (t, st) => mountain(t, st, { fish: true, h: 0.7 }) }, { tr: 'whip' }),
        CATI('melhor', PESCA, { expr: 'love', talk: true, R: 470, y: 820, paw: 'up', hold: rod, bg: (t) => burst(t, '#ffd84a', '#c27a00'), after: (t, st) => { for (let i = 0; i < 10; i++) { const p = (st * 0.8 + rnd(i)) % 1; fish(rnd(i + 2) * W, p * H, 0.8, PI / 2, ['#ff9800', '#e91e63', '#4fc3ff'][i % 3]); } } }, { tr: 'zoom', react: true, cues: [[0, 'torcida', 0.35]] }),
      ] },
      /*7 Dia dez. O Norte do Brasil seca. E a floresta fica com sede. */ { shots: [
        SHOTI(null, (t, st) => riverMap(t, st, { dir: -1, dry: eIO(clamp(st / 1.2)) }), { tr: 'whip', cues: [[0.1, 'scratch', 0.4]] }),
        SHOTI('sede', (t, st) => { skyBg(t, '#ffb74d', '#ffe0b2'); sunIcon(W - 180, 320, 110, t); ctx.fillStyle = '#c9a66b'; ctx.fillRect(0, 1300, W, H - 1300); for (let i = 0; i < 4; i++) { const x = 160 + i * 250, droop = Math.sin(t * 2 + i) * 0.05 + 0.3; ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(x, 1300); ctx.lineTo(x, 1000); ctx.stroke(); ctx.save(); ctx.translate(x, 1000); ctx.rotate(droop); ctx.fillStyle = '#9e9d24'; ctx.beginPath(); ctx.ellipse(40, 40, 140, 90, 0, 0, 2 * PI); ctx.fill(); ctx.restore(); } cat(W / 2, 1220, 120, { ...PESCA, body: true, expr: 'cry', paw: 'up', glasses: null }, t); stamp('SEDE', W / 2, 520, 130, t, t - st + 0.1, '#e5262c', -0.08); }, { tr: 'zoom', face: true, react: true, cues: [[0.1, 'impacto', 0.45]] }),
      ] },
      /*8 Um mês depois... o Amazonas deságua no Pacífico. */ { shots: [
        SHOTI(null, (t, st) => riverMap(t, st, { dir: -1, toPac: eIO(clamp(st / 1.6)) }), { tr: 'whip', cues: [[0, 'whoosh', 0.45]] }),
        SHOTI('pacífico', (t, st) => { riverMap(t, st, { dir: -1, toPac: 1, after: (pr) => { const [x, y] = pr([-82, -6]); for (let i = 0; i < 3; i++) { const r = ((st * 1.2 + i / 3) % 1) * 160; ctx.strokeStyle = `rgba(255,255,255,${1 - r / 160})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); ctx.stroke(); } } }); stamp('NO PACÍFICO!', W / 2, 360, 110, t, t - st + 0.1, '#1565c0', -0.06); }, { tr: 'zoom', cues: [[0.1, 'impacto', 0.5], [0.1, 'chuva', 0.4]] }),
      ] },
      /*9 E o mais absurdo: isso já aconteceu de verdade. */ { shots: [
        SHOTI(null, (t, st) => { burst(t, '#ff5a4a', '#6b0d0d'); txt('O MAIS', W / 2, 640, 130, { fill: '#fff', sw: 16, sc: pop(t, t - st + 0.05) }); txt('ABSURDO', W / 2, 800, 170, { fill: '#ffd21f', sw: 20, sc: pop(t, t - st + 0.2) }); }, { tr: 'whip', cues: [[0.05, 'tum', 0.45]] }),
        SHOTI('verdade', (t, st) => { burst(t, '#ffd84a', '#c27a00'); for (let i = 0; i < 3; i++) cat(250 + i * 290, 1000, 120, { ...CAT[['laranja', 'preto', 'branco'][i]], body: true, expr: 'shock', paw: 'face', ph: i }, t + i); stamp('JÁ ACONTECEU', W / 2, 520, 110, t, t - st + 0.05, '#e5262c', -0.07); }, { tr: 'flash', flash: true, face: true, react: true, cues: [[0.05, 'impacto', 0.6], [0.1, 'susto', 0.35]] }),
      ] },
      /*10 Há milhões de anos, o Amazonas corria pro Pacífico. Até os Andes subirem e virarem o rio de lado. */ { shots: [
        SHOTI(null, (t, st) => { gridBg(t, '#6b4f2a', '#2a1c0c'); counterCard(W / 2, 800, t, t - st, 10, (v) => Math.round(v) + ' MILHÕES', 'DE ANOS ATRÁS (OU MAIS)', { dur: 0.9, size: 140 }); }, { tr: 'whip', cues: [[0.05, 'tum', 0.4]] }),
        SHOTI('corria', (t, st) => { riverMap(t, st, { dir: -1, toPac: 1 }); ctx.save(); ctx.fillStyle = 'rgba(107,79,42,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); arrowR(W / 2, 360, 420, t, '#4fc3ff', -1); }, { tr: 'zoom', cues: [[0.05, 'whoosh', 0.4]] }),
        SHOTI('andes', (t, st) => { mountain(t, st, { h: eOut(clamp(st / 1.0)) }); const d = st > 0.9 ? 1 : -1; arrowR(W / 2, 360, 420, t, d > 0 ? '#27b04a' : '#4fc3ff', d); txt('OS ANDES SUBIRAM', W / 2, 1650 - 1650 + 540, 80, { fill: '#fff', sw: 12, sc: pop(t, t - st + 0.3) }); }, { tr: 'whip', cues: [[0.05, 'queda', 0.45], [0.9, 'scratch', 0.45]] }),
      ] },
      /*11 Gato: Então o rio só tá voltando pra casa? */ { shots: [
        CATI(null, PESCA, { expr: 'worried', talk: true, paw: 'up', hold: rod, bg: (t, st) => riverMap(t, st, { dir: -1, S: 26 }) }, { tr: 'whip' }),
        CATI('casa', PESCA, { expr: 'love', talk: true, R: 470, y: 820, bg: (t) => burst(t, '#4fc3ff', '#0d3b66'), after: (t, st) => hearts2(t, st, 14, ['#4fc3ff', '#ffd21f']) }, { tr: 'zoom', react: true, cues: [[0, 'ding', 0.45]] }),
      ] },
      /*12 Comenta RIO */ { shots: [
        { at: null, noSplit: true, face: true, caption: false, tr: 'whip', draw: (t, st) => commentPanel(t, st, { word: 'RIO', typeAt: 0.25, bg: 'sala', peek: (t, st, e) => cat(W / 2, 330, 210, { ...PESCA, expr: e, look: [0, 1] }, t) }), cues: [[1.0, 'notificacao', 0.45]] },
      ] },
    ];
  },
};
