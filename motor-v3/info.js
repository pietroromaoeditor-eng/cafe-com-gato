// ================= INFO.JS — kit de infográficos (estilo "E se...?" dinâmico) =================
// mapas por lon/lat, globo que gira, contadores, fundos, selo de tempo, gato-personagem com figurino.

// ---------- fundos ----------
function gridBg(t, c1 = '#1f4f7a', c2 = '#0b1f36') {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 2; const o = (t * 30) % 90;
  for (let x = -90 + o; x < W + 90; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = -90 + o; y < H + 90; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
function hotBg(t, k = 1) { burst(t, k > 1 ? '#fff3b0' : '#ffb347', k > 1 ? '#ff4d00' : '#8a1300', W / 2, H * 0.42); for (let i = 0; i < 26; i++) { const p = (t * 0.6 + rnd(i)) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - p); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(rnd(i + 9) * W + Math.sin(t * 3 + i) * 20, H - p * H, 6 + rnd(i + 4) * 10, 0, 2 * PI); ctx.fill(); ctx.restore(); } }
function coldBg(t) { burst(t, '#bfe9ff', '#123a73', W / 2, H * 0.42); for (let i = 0; i < 40; i++) { const p = (t * 0.25 + rnd(i)) % 1; ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(rnd(i + 9) * W + Math.sin(t * 2 + i) * 30, p * H, 4 + rnd(i + 4) * 8, 0, 2 * PI); ctx.fill(); ctx.restore(); } }
function nightBg(t) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#1d1b4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`; ctx.beginPath(); ctx.arc(rnd(i) * W, rnd(i + 5) * H * 0.8, 2 + rnd(i + 2) * 3, 0, 2 * PI); ctx.fill(); } }
function skyBg(t, c1 = '#6ec3ff', c2 = '#cfefff') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { const x = ((rnd(i) * W + t * 30 * (1 + i * 0.3)) % (W + 400)) - 200, y = 200 + i * 150; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(x, y, 120, 40, 0, 0, 2 * PI); ctx.ellipse(x + 70, y - 20, 80, 40, 0, 0, 2 * PI); ctx.fill(); } }
function oceanBg(t, c1 = '#1e88e5', c2 = '#0d3b66') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 6; for (let i = 0; i < 26; i++) { const x = ((rnd(i) * W + t * 40) % (W + 200)) - 100, y = rnd(i + 4) * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 14, x + 60, y); ctx.stroke(); } }
function skyline(t, y, col = '#2d3a55') { for (let i = 0; i < 12; i++) { const w = 70 + rnd(i) * 70, h = 220 + rnd(i + 5) * 420, x = i * 95 - 30; ctx.fillStyle = col; ctx.fillRect(x, y - h, w, h); ctx.fillStyle = 'rgba(255,225,140,0.55)'; for (let yy = y - h + 25; yy < y - 20; yy += 45) for (let xx = x + 12; xx < x + w - 15; xx += 28) if (rnd(xx * 3 + yy) > 0.35) ctx.fillRect(xx, yy, 12, 18); } }
function speedLines(t, dir = 1, n = 18, col = 'rgba(255,255,255,0.5)') { ctx.strokeStyle = col; ctx.lineWidth = 8; for (let i = 0; i < n; i++) { const y = rnd(i) * H, L = 200 + rnd(i + 3) * 400, x = ((rnd(i + 7) * W * 2 + t * 2600 * dir) % (W * 2) + W * 2) % (W * 2) - W / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L * dir, y); ctx.stroke(); } }
// ---------- efeitos ----------
function glowBall(x, y, r, c1, c2, t) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, c1); g.addColorStop(0.62, c2); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 1.6 * (1 + 0.03 * Math.sin(t * 7)), 0, 2 * PI); ctx.fill(); }
function sunIcon(x, y, r, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.4); ctx.fillStyle = '#ffb300'; for (let i = 0; i < 12; i++) { ctx.rotate(PI / 6); ctx.beginPath(); ctx.moveTo(-r * 0.18, -r * 1.1); ctx.lineTo(r * 0.18, -r * 1.1); ctx.lineTo(0, -r * 1.45); ctx.fill(); } ctx.restore(); glowBall(x, y, r, '#ffe066', '#ffb300', t); }
function moonIcon(x, y, r, t) { ctx.fillStyle = '#f4f1de'; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.18], [0.25, 0.3, 0.14], [0.1, -0.4, 0.1]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, 2 * PI); ctx.fill(); } }
function spray(t, st, x, y, dir = 1) { for (let i = 0; i < 46; i++) { const p = (st * 2.2 + rnd(i)) % 1; const ang = -0.9 + (rnd(i + 3) - 0.5) * 0.9; const sp = 900 + rnd(i + 5) * 500; const xx = x + dir * Math.cos(ang) * sp * p, yy = y + Math.sin(ang) * sp * p + 1100 * p * p; ctx.fillStyle = 'rgba(140,215,255,0.9)'; ctx.beginPath(); ctx.arc(xx, yy, 10 + rnd(i) * 16, 0, 2 * PI); ctx.fill(); } }
function waterRise(t, st, level, dur = 0.8) {
  const y = lerp(H, level, eOut(clamp(st / dur))); ctx.save(); ctx.globalAlpha = 0.82; ctx.fillStyle = '#2f9be6'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, y); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 6) * 18); ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 8; ctx.beginPath(); for (let x = 0; x <= W; x += 30) { const yy = y + Math.sin(x * 0.02 + t * 6) * 18; x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } ctx.stroke();
}
function hearts2(t, st, n = 18, col = ['#ff2d55', '#ffd21f']) { for (let i = 0; i < n; i++) { const p = ((st * 0.9 + rnd(i)) % 1); const x = W * 0.1 + rnd(i + 3) * W * 0.8, y = H * 0.85 - p * H * 0.75; ctx.save(); ctx.globalAlpha = 1 - p; ctx.fillStyle = col[i % col.length]; ctx.translate(x, y); ctx.scale(2, 2); ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-20, -4, -10, -18, 0, -8); ctx.bezierCurveTo(10, -18, 20, -4, 0, 12); ctx.fill(); ctx.restore(); } }
function zzz(t, x, y) { for (let i = 0; i < 3; i++) { const p = (t * 0.6 + i / 3) % 1; txt('Z', x + p * 120 + i * 10, y - p * 260, 60 + p * 50, { fill: '#fff', sw: 10, alpha: 1 - p }); } }
function arrowR(x, y, len, t, col = '#ffd21f', dir = 1) { const w = 0.5 + 0.5 * Math.sin(t * 8); ctx.save(); ctx.translate(x + w * 20 * dir, y); ctx.scale(dir, 1); ctx.fillStyle = col; ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-len / 2, -28); ctx.lineTo(len / 2 - 70, -28); ctx.lineTo(len / 2 - 70, -70); ctx.lineTo(len / 2, 0); ctx.lineTo(len / 2 - 70, 70); ctx.lineTo(len / 2 - 70, 28); ctx.lineTo(-len / 2, 28); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
function thermoI(t, st, val, o = {}) {
  (o.cold ? coldBg : hotBg)(t, o.white ? 2 : 1);
  const x = 280, top = 420, bot = 1250, p = eOut(clamp(st / (o.dur || 1.0)));
  ctx.fillStyle = '#fff'; rrect(x - 60, top - 40, 120, bot - top + 40, 60); ctx.fill(); ctx.beginPath(); ctx.arc(x, bot + 40, 110, 0, 2 * PI); ctx.fill();
  const col = o.cold ? '#2d8ee0' : o.white ? '#ffeb3b' : '#e5262c'; ctx.fillStyle = col; const lv = o.cold ? lerp(0.7, 0.08, p) : p; const ly = lerp(bot, top + 10, lv); rrect(x - 36, ly, 72, bot - ly + 20, 36); ctx.fill(); ctx.beginPath(); ctx.arc(x, bot + 40, 84, 0, 2 * PI); ctx.fill();
  for (let i = 0; i <= 8; i++) { const y = lerp(bot, top + 20, i / 8); ctx.fillStyle = '#333'; ctx.fillRect(x + 64, y, 40, 8); }
  txt(Math.round(val * p).toLocaleString('pt-BR') + '°C', 720, 760, 150, { fill: o.cold ? '#bfe9ff' : o.white ? '#fff' : '#ffd21f', sw: 16, sc: 1 + 0.04 * Math.sin(t * 12) });
  if (o.sub) txt(o.sub, 720, 900, 54, { font: 'Mont', weight: 900, fill: '#fff', sw: 9 });
}
// barras horizontais comparativas: items [[rótulo, valor, cor, textoValor]]
function hBars(t, st, items, o = {}) {
  const max = Math.max(...items.map((i) => i[1])); const y0 = o.y0 || 620, gap = o.gap || 230;
  items.forEach(([lab, v, c, vt], i) => { const y = y0 + i * gap, a = eOut(prog(st, 0.08 + i * 0.22, 0.5)), w = (v / max) * 760 * a; txt(lab, 140, y - 62, 70, { align: 'left', fill: '#fff', sw: 12 }); ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(148, y + 8, Math.max(w, 1), 110, 18); ctx.fill(); ctx.fillStyle = c; rrect(140, y, Math.max(w, 1), 110, 18); ctx.fill(); if (a > 0.1) txt(vt, w < 260 ? 140 + w + 20 : 140 + w - 20, y + 56, 70, { align: w < 260 ? 'left' : 'right', fill: '#fff', sw: 12 }); });
}
function gauge(t, st, val, max, label, o = {}) {
  const cx = W / 2, cy = o.cy || 950, R = 380, p = eOut(clamp(st / (o.dur || 1.0))), v = val * p;
  ctx.lineCap = 'round'; ctx.lineWidth = 60; ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.arc(cx, cy, R, PI * 0.8, PI * 2.2); ctx.stroke();
  const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0); g.addColorStop(0, '#27b04a'); g.addColorStop(0.6, '#ffd21f'); g.addColorStop(1, '#e5262c'); ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, PI * 0.8, PI * 0.8 + PI * 1.4 * (v / max)); ctx.stroke();
  const ang = PI * 0.8 + PI * 1.4 * (v / max) + Math.sin(t * 40) * 0.01 * p; ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (R - 70), cy + Math.sin(ang) * (R - 70)); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 2 * PI); ctx.fill();
  txt(Math.round(v).toLocaleString('pt-BR'), cx, cy + 210, 150, { fill: '#ffd21f', sw: 16 }); txt(label, cx, cy + 320, 56, { font: 'Mont', weight: 900, fill: '#fff', sw: 9 });
}
// ---------- mapas lon/lat ----------
const MAPA = {
  BR: [[-60, 5], [-51, 4], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -13], [-39, -18], [-41, -22], [-45, -23.5], [-48, -26], [-49, -29], [-53, -33.7], [-57, -30], [-54, -26], [-55, -22], [-58, -20], [-58, -16], [-60, -13.5], [-65, -11], [-70, -11], [-73, -8], [-70, -4], [-70, 0], [-67, 1.5], [-63, 1.5]],
  SA: [[-77, 8], [-72, 12], [-62, 10.5], [-52, 5], [-50, 0], [-44, -2], [-35, -5], [-35, -9], [-39, -13], [-39, -18], [-41, -22], [-45, -23.5], [-48, -26], [-53, -33.7], [-58, -34.5], [-57, -38], [-62, -39], [-65, -42], [-66, -47], [-69, -52], [-68.5, -55], [-72, -53], [-74, -47], [-73.5, -40], [-71.5, -30], [-70.5, -18], [-76, -14], [-81, -6], [-80, -1], [-78, 2], [-78, 7]],
  AF: [[-17, 15], [-17, 21], [-13, 27], [-9, 32], [-6, 35.8], [10, 37], [11, 33], [20, 31], [32, 31.5], [35, 28], [39, 22], [43, 12], [51, 11.8], [50, 6], [40, -3], [40, -11], [35, -20], [33, -27], [27, -34], [20, -35], [18, -30], [12, -18], [13, -10], [9, -1], [9, 4], [5, 6], [-3, 5], [-8, 4.5], [-13, 8], [-16, 12]],
  NA: [[-168, 66], [-140, 70], [-110, 72], [-80, 70], [-62, 58], [-55, 50], [-66, 44], [-75, 35], [-81, 25], [-90, 29], [-97, 26], [-105, 20], [-92, 15], [-83, 9], [-78, 8], [-88, 14], [-106, 23], [-117, 33], [-124, 40], [-124, 48], [-135, 58], [-152, 60], [-165, 60]],
  EU: [[-10, 36], [-9, 43], [-2, 47], [-5, 48.5], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [60, 69], [80, 73], [110, 76], [140, 72], [170, 69], [178, 65], [160, 60], [143, 52], [135, 43], [122, 40], [121, 31], [110, 20], [105, 10], [100, 3], [95, 15], [80, 8], [72, 20], [57, 25], [50, 30], [35, 36], [27, 37], [23, 36], [12, 44], [3, 43]],
  AU: [[114, -22], [122, -18], [131, -12], [137, -12], [142, -11], [146, -19], [153, -26], [151, -34], [145, -39], [138, -35], [131, -31], [117, -35], [115, -33]],
  AN: [[-180, -70], [-120, -73], [-60, -64], [-30, -77], [0, -70], [60, -67], [120, -66], [180, -70], [180, -90], [-180, -90]],
  AMZ: [[-73, -8], [-70, -4], [-70, 0], [-67, 1.5], [-63, 1.5], [-60, 5], [-51, 4], [-50, 0], [-44, -2], [-45, -6], [-48, -10], [-50, -13], [-51, -16], [-58, -16], [-60, -13.5], [-65, -11], [-70, -11]],
  RIO_AM: [[-77.5, -10.5], [-75.5, -8], [-73.5, -4.5], [-70, -4], [-66, -3.5], [-63, -3.6], [-60, -3.1], [-58, -3], [-55, -2.3], [-52, -1.6], [-50, -0.2], [-49, 0]],
  CITY: { 'São Paulo': [-46.6, -23.5], 'Rio': [-43.2, -22.9], 'Santos': [-46.3, -23.96], 'Recife': [-34.9, -8.05], 'Belém': [-48.5, -1.45], 'Porto Alegre': [-51.2, -30.0], 'Brasília': [-47.9, -15.8], 'Manaus': [-60, -3.1], 'Lima': [-77, -12], 'Luanda': [13.2, -8.8], 'Assunção': [-57.6, -25.3], 'Buenos Aires': [-58.4, -34.6], 'Copacabana': [-43.18, -22.97] },
};
// projeção plana: lon0/lat0 no centro (cx,cy), S px por grau
const projLL = (lon0, lat0, S, cx = W / 2, cy = H * 0.45) => ([lo, la]) => [cx + (lo - lon0) * S, cy - (la - lat0) * S];
function polyLL(pts, pr, fill, stroke = '#fff', lw = 6, dx = 0, dy = 0) { ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = pr(p); i ? ctx.lineTo(x + dx, y + dy) : ctx.moveTo(x + dx, y + dy); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); } }
function lineLL(pts, pr, col, lw, prog1 = 1) { const n = Math.max(2, Math.ceil(pts.length * prog1)); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.slice(0, n).forEach((p, i) => { const [x, y] = pr(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
function brFlag(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#27b04a'; ctx.fillRect(-60, -42, 120, 84); ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(54, 0); ctx.lineTo(0, 36); ctx.lineTo(-54, 0); ctx.fill(); ctx.fillStyle = '#1f3c94'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 2 * PI); ctx.fill(); ctx.restore(); }
function pinAt(x, y, t, t0, label, col = '#e5262c', size = 54) {
  const pp = pop(t, t0); if (pp <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(pp, pp); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, -60, 34, 0, 2 * PI); ctx.moveTo(-25, -40); ctx.lineTo(0, 0); ctx.lineTo(25, -40); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -60, 13, 0, 2 * PI); ctx.fill(); ctx.restore();
  for (let i = 0; i < 2; i++) { const r = (((t - t0) * 1.2 + i / 2) % 1) * 90; ctx.strokeStyle = `rgba(255,255,255,${1 - r / 90})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * PI); ctx.stroke(); }
  if (label) txt(label, x, y + 55, size, { fill: '#ffd21f', sw: size * 0.18, sc: pp });
}
// globo ortográfico: rot = longitude no centro, tilt = latitude no centro
function globe(t, cx, cy, R, rot, o = {}) {
  const lat0 = (o.tilt ?? 10) * PI / 180;
  const P = ([lo, la]) => { const l = (lo - rot) * PI / 180, f = la * PI / 180; const cosc = Math.sin(lat0) * Math.sin(f) + Math.cos(lat0) * Math.cos(f) * Math.cos(l); return [cx + R * Math.cos(f) * Math.sin(l), cy - R * (Math.cos(lat0) * Math.sin(f) - Math.sin(lat0) * Math.cos(f) * Math.cos(l)), cosc]; };
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * PI); ctx.clip();
  const og = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R); og.addColorStop(0, o.ocean2 || '#4fb3ff'); og.addColorStop(1, o.ocean || '#1565c0'); ctx.fillStyle = og; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  if (o.oceanFn) o.oceanFn(P);
  const lands = o.lands || ['SA', 'AF', 'NA', 'EU', 'AU', 'AN'];
  for (const k of lands) { const pts = MAPA[k].map(P); if (pts.every((p) => p[2] < 0)) continue; ctx.beginPath(); pts.forEach(([x, y, c], i) => { let X = x, Y = y; if (c < 0) { const d = Math.hypot(x - cx, y - cy) || 1; X = cx + ((x - cx) / d) * R; Y = cy + ((y - cy) / d) * R; } i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fillStyle = o.landCol?.[k] || (k === 'AN' ? '#f4f8ff' : '#3cb371'); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 4; ctx.stroke(); }
  if (o.br !== false) { const pts = MAPA.BR.map(P); if (pts.some((p) => p[2] > 0)) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = '#27b04a'; ctx.fill(); ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 6; ctx.stroke(); } }
  if (o.over) o.over(P);
  if (o.night != null) { const g = ctx.createLinearGradient(cx - R, 0, cx + R, 0); const n = o.night; g.addColorStop(clamp(n - 0.08), 'rgba(5,8,30,0)'); g.addColorStop(clamp(n + 0.08), 'rgba(5,8,30,0.78)'); ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
  const sh = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.2, cx, cy, R * 1.05); sh.addColorStop(0, 'rgba(255,255,255,0.18)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * PI); ctx.stroke();
  return P;
}
// ---------- personagem gato com figurino (close/plano médio) ----------
function catI(t, st, who, o = {}) {
  if (o.bg) o.bg(t, st); else gridBg(t);
  const R = o.R || 380, y = o.y || 760; const push = 1 + (o.push ?? 0.05) * eIO(clamp(st / 1.4)); const enter = 0.94 + 0.06 * eBack(prog(st, 0, 0.3));
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(push * enter, push * enter); if (o.rot) ctx.rotate(o.rot); ctx.translate(-W / 2, -y);
  cat(W / 2 + (o.dx || 0), y, R, { body: true, ...who, ...o, bg: undefined, rot: undefined }, t);
  ctx.restore(); if (o.after) o.after(t, st);
}
// figurinos
const HAT = {
  helmet: (t, k, R) => { ctx.fillStyle = '#ffc61a'; ctx.strokeStyle = '#4a2208'; ctx.lineWidth = 10 * k; ctx.beginPath(); ctx.ellipse(0, -R * 0.6, R * 0.8, R * 0.52, 0, PI, 2 * PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -R * 0.6, R * 0.98, R * 0.13, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); },
  captain: (t, k, R) => { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#4a2208'; ctx.lineWidth = 10 * k; ctx.beginPath(); ctx.ellipse(0, -R * 0.78, R * 0.85, R * 0.32, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1b2a4a'; ctx.beginPath(); ctx.ellipse(0, -R * 0.58, R * 0.9, R * 0.13, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.arc(0, -R * 0.8, R * 0.12, 0, 2 * PI); ctx.fill(); },
  straw: (t, k, R) => { ctx.fillStyle = '#e8c35a'; ctx.strokeStyle = '#7a5a1e'; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.ellipse(0, -R * 0.62, R * 1.25, R * 0.2, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -R * 0.75, R * 0.62, R * 0.36, 0, PI, 2 * PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c62828'; ctx.fillRect(-R * 0.62, -R * 0.74, R * 1.24, R * 0.1); },
  crown: (t, k, R) => { ctx.fillStyle = '#ffd21f'; ctx.strokeStyle = '#7a5a1e'; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 0.62); ctx.lineTo(-R * 0.55, -R * 1.05); ctx.lineTo(-R * 0.25, -R * 0.85); ctx.lineTo(0, -R * 1.15); ctx.lineTo(R * 0.25, -R * 0.85); ctx.lineTo(R * 0.55, -R * 1.05); ctx.lineTo(R * 0.5, -R * 0.62); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e5262c'; ctx.beginPath(); ctx.arc(0, -R * 0.8, R * 0.07, 0, 2 * PI); ctx.fill(); },
  lifeguard: (t, k, R) => { ctx.fillStyle = '#e5262c'; ctx.strokeStyle = '#4a2208'; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.ellipse(0, -R * 0.68, R * 0.82, R * 0.38, 0, PI, 2 * PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(R * 0.45, -R * 0.66, R * 0.55, R * 0.1, 0.1, 0, 2 * PI); ctx.fill(); ctx.stroke(); txt('+', 0, -R * 0.86, R * 0.3, { fill: '#fff', stroke: false, shadow: false }); },
  sleep: (t, k, R) => { ctx.fillStyle = '#7e57c2'; ctx.strokeStyle = '#4a2208'; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(-R * 0.8, -R * 0.55); ctx.quadraticCurveTo(0, -R * 1.5, R * 1.1, -R * 1.0); ctx.lineTo(R * 0.8, -R * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(R * 1.12, -R * 1.0, R * 0.14, 0, 2 * PI); ctx.fill(); },
};
const CAT = {
  laranja: { fur: '#f59a3c', fur2: '#e07b1f', shirt: '#2d8ee0' },
  branco: { fur: '#f4f1ec', fur2: '#c9c2b8', white: '#ffffff', shirt: '#ff7a00' },
  cinza: { fur: '#9ea3ad', fur2: '#6d727c', white: '#f2f2f2', shirt: '#27b04a' },
  preto: { fur: '#3d3d3d', fur2: '#262626', white: '#ffffff', shirt: '#e5262c' },
  onca: { fur: '#f2b43c', fur2: '#6b3e1e', white: '#fff3d6', shirt: '#27b04a' },
};
// selo de tempo genérico: days = [[índiceCena, 'DIA 1'], ...]; some antes da cena endK
function timeTagI(t, days, endK) {
  if (endK != null && TIM.scenes[endK] && t >= TIM.scenes[endK].t0) return;
  let cur = null; for (const [k, s] of days) if (TIM.scenes[k] && t >= TIM.scenes[k].t0 - 0.05) cur = [TIM.scenes[k].t0 - 0.05, s]; if (!cur) return;
  const [t0, s] = cur, st = t - t0, shrink = eIO(prog(st, 1.05, 0.3));
  const size = lerp(110, 44, shrink), x = lerp(W / 2, 40 + measure(s, 44) / 2 + 30, shrink), y = lerp(260, 120, shrink), a = pop(t, t0, 0.3);
  const w = measure(s, size) + size * 0.9, h = size * 1.3;
  ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.rotate(shrink < 1 ? -0.03 * (1 - shrink) : 0);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(-w / 2 + 6, -h / 2 + 8, w, h, 14); ctx.fill();
  ctx.fillStyle = '#c62828'; rrect(-w / 2, -h / 2, w, h, 14); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = size * 0.07; ctx.stroke();
  txt(s, 0, 2, size, { fill: '#fff', sw: size * 0.1 }); ctx.restore();
}
// título de capa (3 linhas no topo)
function capaTitle(lines, y0 = 170, size = 112) { lines.forEach((parts, i) => txtParts(parts, W / 2, y0 + i * (size + 14), size - i * 4, { sw: 18 })); }
const SHOTI = (at, fn, extra = {}) => ({ at, draw: fn, ...extra });
const CATI = (at, who, o = {}, extra = {}) => ({ at, face: true, react: !!extra.react, draw: (t, st) => catI(t, st, who, o), ...extra });
