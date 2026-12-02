// ================= MUNDO 2D ("Nessa cidade...") — personagens de corpo inteiro + cidade com parallax =================
// Coordenadas do mundo: chão (calçada) em y = 0; câmera {x, y, z}: z=1 -> 1 unidade = 1 px; o chão aparece em GROUND_Y na tela.
const GROUND_Y = 1330;
let WCAM = { x: 0, y: 0, z: 1 };
const wx = (x, par = 1) => W / 2 + (x - WCAM.x * par) * WCAM.z;
const wy = (y) => GROUND_Y + (y - WCAM.y) * WCAM.z;
function camLerp(a, b, p) { return { x: lerp(a.x, b.x, p), y: lerp(a.y ?? 0, b.y ?? 0, p), z: Math.exp(lerp(Math.log(a.z ?? 1), Math.log(b.z ?? 1), p)) }; }

// ---------- IK de 2 ossos para os braços ----------
function ik2(sx, sy, tx, ty, l1, l2, bendSign) {
  let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy); const maxd = l1 + l2 - 0.01; if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
  const a = Math.atan2(dy, dx); const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1); const b = Math.acos(c) * bendSign;
  const ex = sx + Math.cos(a + b) * l1, ey = sy + Math.sin(a + b) * l1; return [ex, ey, sx + dx, sy + dy];
}
// poses = alvo das mãos (unidades do corpo; ombro em ±100, -420; cabeça em 0,-590)
const POSES = {
  idle: [[-150, -215], [150, -215]], hips: [[-150, -285], [150, -285]], wave: [[-150, -215], [250, -650]], up: [[-210, -760], [210, -760]],
  facepalm: [[-150, -215], [25, -585]], head: [[-95, -700], [95, -700]], point: [[-150, -215], [300, -470]], pointL: [[-300, -470], [150, -215]],
  shrug: [[-240, -420], [240, -420]], cheeks: [[-100, -545], [100, -545]], hide: [[-40, -585], [40, -585]], hold: [[-75, -330], [75, -330]],
  cross: [[70, -330], [-70, -330]], phone: [[-60, -380], [60, -420]], chin: [[-150, -215], [30, -480]], fist: [[-150, -215], [200, -700]], cup: [[-60, -560], [60, -560]],
};
const LIMB = { l1: 130, l2: 125 };
function poseAt(o, t) {
  const seq = o.poses || [[0, o.pose || 'idle']]; let cur = POSES[seq[0][1]], prev = cur, tc = -9;
  for (const [ts, p] of seq) { if (t >= ts) { prev = cur; cur = POSES[p] || POSES.idle; tc = ts; } }
  const k = eIO(clamp((t - tc) / 0.28));
  return [0, 1].map((i) => [lerp(prev[i][0], cur[i][0], k), lerp(prev[i][1], cur[i][1], k)]);
}
// ---------- roupas ----------
const TEAM = { azul: { base: '#1f5fd1', stripe: '#ffffff' }, rival: { base: '#d62828', stripe: '#1b1b1b' } };
function shirtFill(x0, y0, w, h, sh) {
  ctx.fillStyle = sh.base; ctx.fillRect(x0, y0, w, h);
  if (sh.stripe) { ctx.fillStyle = sh.stripe; const n = 5, sw = w / (n * 2); for (let i = 0; i < n; i++) ctx.fillRect(x0 + sw * (i * 2 + 0.5), y0, sw, h); }
}
// ---------- personagem de corpo inteiro ----------
// o = { head:{...face opts}, shirt:{base,stripe} | team:'azul'|'rival', pants, shoes, skin, poses, pose, walk, look, expr, talk, cassock, apron, chefHat, sash, veil, dress, backpack, bow, prop }
function toon(x, y, s, o = {}, t = 0) {
  const skin = o.skin || o.head?.skin || '#e8b48a';
  const sh = o.shirt || TEAM[o.team] || { base: '#3aa0e8' };
  const walk = o.walk || 0, ph = o.ph || 0;
  const step = walk ? Math.sin(t * 9 * walk + ph) : 0;
  const bob = walk ? Math.abs(Math.cos(t * 9 * walk + ph)) * 10 : Math.sin(t * 2.2 + ph) * 3;
  const jump = o.jump ? Math.abs(Math.sin(t * 8 + ph)) * 40 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.translate(0, -bob - jump);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // sombra
  ctx.save(); ctx.translate(0, bob + jump); shadowEllipse(0, 0, 150, 26, 0.22); ctx.restore();
  // pernas
  const leg = (side, sw) => { ctx.save(); ctx.translate(side * 45, -205); ctx.rotate(sw * 0.35); ctx.fillStyle = o.pants || '#2b3a55'; ctx.strokeStyle = OUTL; ctx.lineWidth = 8; rrect(-30, 0, 60, 195, 24); ctx.fill(); ctx.stroke(); ctx.fillStyle = o.shoes || '#2a2a2a'; ctx.beginPath(); ctx.ellipse(10 * side, 198, 44, 22, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.restore(); };
  if (o.sit) { ctx.translate(0, 150); for (const s2 of [-1, 1]) { ctx.save(); ctx.translate(s2 * 45, -205); ctx.rotate(-1.35 * (o.flip ? -1 : 1) * 0 - 1.35); ctx.fillStyle = o.pants || '#2b3a55'; ctx.strokeStyle = OUTL; ctx.lineWidth = 8; rrect(-30, 0, 60, 170, 24); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  else if (!o.dress && !o.cassock) { leg(-1, step); leg(1, -step); } else { ctx.fillStyle = o.shoes || '#2a2a2a'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * 45, -5, 44, 20, 0, 0, 2 * PI); ctx.fill(); } }
  // braços (atrás do tronco quando cruzados, na frente no resto)
  const [hl, hr] = poseAt(o, t);
  const sway = Math.sin(t * 3 + ph) * 6;
  const arm = (side, target) => {
    const sx = side * 100, sy = -420; const [ex, ey, hx, hy] = ik2(sx, sy, target[0] + sway * side, target[1] + (o.pose === 'wave' ? 0 : 0), LIMB.l1, LIMB.l2, side > 0 ? -1 : 1);
    const sleeve = o.cassock ? '#1b1b1b' : sh.base;
    ctx.strokeStyle = OUTL; ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = sleeve; ctx.lineWidth = 48; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = skin; ctx.strokeStyle = OUTL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(hx, hy, 30, 0, 2 * PI); ctx.fill(); ctx.stroke();
    return [hx, hy];
  };
  const crossed = (o.poses ? poseAt(o, t) : null) && (o.pose === 'cross' || (o.poses && o.poses.some(([ts, p]) => p === 'cross' && t >= ts && !o.poses.some(([t2, p2]) => t2 > ts && t2 <= t))));
  if (crossed) { arm(-1, hl); arm(1, hr); }
  // tronco
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-115, -450); ctx.quadraticCurveTo(0, -475, 115, -450); ctx.lineTo(128, -195); ctx.quadraticCurveTo(0, -180, -128, -195); ctx.closePath();
  ctx.save(); ctx.clip();
  if (o.cassock) { ctx.fillStyle = '#1b1b1b'; ctx.fillRect(-140, -480, 280, 300); }
  else if (o.dress) { ctx.fillStyle = o.dress; ctx.fillRect(-140, -480, 280, 300); }
  else shirtFill(-140, -480, 280, 300, sh);
  if (o.jerseyOver) { shirtFill(-140, -440, 280, 260, TEAM[o.jerseyOver]); }
  if (o.apron) { ctx.fillStyle = '#fff'; ctx.fillRect(-80, -380, 160, 200); }
  if (o.sash) { ctx.strokeStyle = '#27b04a'; ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(-110, -460); ctx.lineTo(120, -190); ctx.stroke(); ctx.strokeStyle = '#ffd21f'; ctx.lineWidth = 16; ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = OUTL; ctx.lineWidth = 8; ctx.stroke();
  // gola/colarinho
  if (o.cassock) { ctx.fillStyle = '#fff'; rrect(-22, -470, 44, 22, 6); ctx.fill(); }
  else { ctx.strokeStyle = sh.collar || '#fff'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, -470, 42, 0.15 * PI, 0.85 * PI); ctx.stroke(); }
  if (o.bow) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(0, -448); ctx.lineTo(-32, -468); ctx.lineTo(-32, -428); ctx.closePath(); ctx.moveTo(0, -448); ctx.lineTo(32, -468); ctx.lineTo(32, -428); ctx.closePath(); ctx.fill(); }
  if (o.num) txt(String(o.num), 0, -320, 90, { fill: '#fff', sw: 10, shadow: false });
  if (o.tie) { ctx.fillStyle = o.tie; ctx.strokeStyle = OUTL; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-18, -455); ctx.lineTo(18, -455); ctx.lineTo(28, -260); ctx.lineTo(0, -225); ctx.lineTo(-28, -260); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (o.necklace) { ctx.strokeStyle = '#f2d16b'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -455, 60, 0.2 * PI, 0.8 * PI); ctx.stroke(); }
  if (o.backpack) { ctx.strokeStyle = '#7a3fd1'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-70, -450); ctx.lineTo(-80, -260); ctx.moveTo(70, -450); ctx.lineTo(80, -260); ctx.stroke(); }
  ctx.restore();
  if (!crossed) { arm(-1, hl); const [hx, hy] = arm(1, hr); if (o.prop) { ctx.save(); ctx.translate(hx, hy); o.prop(t); ctx.restore(); } }
  // cabeça (usa o rosto expressivo do people.js)
  const hd = o.head || {};
  const tilt = (o.tilt || 0) + Math.sin(t * 1.8 + ph) * 0.03 + (o.talk ? (talkOpen(t) - 0.3) * 0.06 : 0);
  ctx.save(); ctx.translate(0, -470); ctx.rotate(tilt); ctx.translate(0, 470);
  if (hd.puffs) { ctx.fillStyle = hd.hair || '#2a160c'; ctx.strokeStyle = OUTL; ctx.lineWidth = 8; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * 170, -690, 68, 0, 2 * PI); ctx.fill(); ctx.stroke(); } ctx.fillStyle = '#ffd21f'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.arc(s2 * 125, -650, 16, 0, 2 * PI); ctx.fill(); } }
  if (o.chefHat) { ctx.fillStyle = '#fff'; ctx.strokeStyle = OUTL; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-50, -800, 55, 0, 2 * PI); ctx.arc(50, -800, 55, 0, 2 * PI); ctx.arc(0, -830, 60, 0, 2 * PI); ctx.fill(); ctx.stroke(); rrect(-85, -790, 170, 70, 10); ctx.fill(); ctx.stroke(); }
  if (o.veil) { ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(-120, -700); ctx.quadraticCurveTo(0, -840, 120, -700); ctx.lineTo(170, -360); ctx.lineTo(-170, -360); ctx.closePath(); ctx.fill(); }
  face(0, -590, 150, { ...hd, expr: o.expr || hd.expr, talk: o.talk, look: o.look, ph, sweat: o.sweat, ear: o.ear, earOn: o.earOn, earBlink: o.earBlink }, t);
  if (o.cap) { /* reservado */ }
  ctx.restore();
  ctx.restore();
}
// ---------- cenário: cidade ----------
const PAL = ['#f7c59f', '#a8d8b9', '#b8c0ff', '#ffd6a5', '#f4a6b7', '#9fd8e8', '#e2c2ff', '#ffe08a'];
const SPECIAL = { 2: 'PADARIA', 5: 'IGREJA', 8: 'PREFEITURA', 11: 'ESCOLA', 14: 'CASA' };
const HOUSE_W = 560;
function houseAt(i) { return { x: i * HOUSE_W, w: HOUSE_W - 30 - rnd(i) * 40, h: 760 + rnd(i + 3) * 220, col: PAL[(i * 3 + 1) % PAL.length], kind: SPECIAL[((i % 16) + 16) % 16] || 'casa' }; }
function drawHouse(hs, t) {
  const x0 = wx(hs.x), z = WCAM.z, w = hs.w * z, h = hs.h * z, gy = wy(0);
  if (x0 + w < -50 || x0 > W + 50) return;
  ctx.save();
  if (hs.kind === 'IGREJA') {
    ctx.fillStyle = '#fff6e6'; ctx.strokeStyle = '#c9b79a'; ctx.lineWidth = 6 * z; ctx.fillRect(x0, gy - h, w, h); ctx.strokeRect(x0, gy - h, w, h);
    ctx.fillRect(x0 + w * 0.35, gy - h - 330 * z, w * 0.3, 340 * z); ctx.strokeRect(x0 + w * 0.35, gy - h - 330 * z, w * 0.3, 340 * z);
    ctx.fillStyle = '#e07b39'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.3, gy - h - 330 * z); ctx.lineTo(x0 + w * 0.5, gy - h - 470 * z); ctx.lineTo(x0 + w * 0.7, gy - h - 330 * z); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 12 * z; ctx.beginPath(); ctx.moveTo(x0 + w * 0.5, gy - h - 470 * z); ctx.lineTo(x0 + w * 0.5, gy - h - 560 * z); ctx.moveTo(x0 + w * 0.45, gy - h - 525 * z); ctx.lineTo(x0 + w * 0.55, gy - h - 525 * z); ctx.stroke();
    ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.36, gy); ctx.lineTo(x0 + w * 0.36, gy - 300 * z); ctx.quadraticCurveTo(x0 + w * 0.5, gy - 420 * z, x0 + w * 0.64, gy - 300 * z); ctx.lineTo(x0 + w * 0.64, gy); ctx.fill();
    ctx.fillStyle = '#7fc8ff'; ctx.beginPath(); ctx.arc(x0 + w * 0.5, gy - h + 140 * z, 60 * z, 0, 2 * PI); ctx.fill();
    ctx.restore(); return;
  }
  ctx.fillStyle = hs.kind === 'PREFEITURA' ? '#f3e9d2' : hs.col; ctx.fillRect(x0, gy - h, w, h);
  ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(x0 + w - 18 * z, gy - h, 18 * z, h);
  // telhado
  ctx.fillStyle = '#e07b39'; ctx.beginPath(); ctx.moveTo(x0 - 20 * z, gy - h); ctx.lineTo(x0 + w + 20 * z, gy - h); ctx.lineTo(x0 + w, gy - h - 70 * z); ctx.lineTo(x0, gy - h - 70 * z); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,50,10,0.35)'; ctx.lineWidth = 4 * z; for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(x0 + (w * k) / 8, gy - h - 70 * z); ctx.lineTo(x0 + (w * k) / 8 - 6 * z, gy - h); ctx.stroke(); }
  // janelas
  const win = (cx, cy, ww, wh) => { ctx.fillStyle = '#fff'; rrect(cx - ww / 2 - 8 * z, cy - wh / 2 - 8 * z, ww + 16 * z, wh + 16 * z, 8 * z); ctx.fill(); ctx.fillStyle = '#7fc8ff'; rrect(cx - ww / 2, cy - wh / 2, ww, wh, 6 * z); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(cx - ww / 2 + 8 * z, cy - wh / 2 + 6 * z, 10 * z, wh - 12 * z); ctx.fillStyle = '#2e8b57'; ctx.fillRect(cx - ww / 2 - 40 * z, cy - wh / 2, 30 * z, wh); ctx.fillRect(cx + ww / 2 + 10 * z, cy - wh / 2, 30 * z, wh); };
  win(x0 + w * 0.28, gy - h * 0.62, 110 * z, 150 * z); win(x0 + w * 0.72, gy - h * 0.62, 110 * z, 150 * z);
  // porta
  ctx.fillStyle = hs.kind === 'CASA' ? '#d9482b' : '#7a4a2a'; rrect(x0 + w * 0.42, gy - 300 * z, w * 0.18, 300 * z, 10 * z); ctx.fill(); ctx.fillStyle = '#ffd21f'; ctx.beginPath(); ctx.arc(x0 + w * 0.57, gy - 150 * z, 8 * z, 0, 2 * PI); ctx.fill();
  // fachadas especiais
  const sign = (label, bg, fg = '#fff') => { const sw = w * 0.86; ctx.fillStyle = bg; rrect(x0 + (w - sw) / 2, gy - h + 40 * z, sw, 100 * z, 12 * z); ctx.fill(); txt(label, x0 + w / 2, gy - h + 92 * z, 64 * z, { fill: fg, stroke: false, shadow: false }); };
  if (hs.kind === 'PADARIA') { sign('PADARIA', '#e2572b'); ctx.save(); for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? '#fff' : '#e2572b'; ctx.beginPath(); ctx.moveTo(x0 + (w * k) / 8, gy - 330 * z); ctx.lineTo(x0 + (w * (k + 1)) / 8, gy - 330 * z); ctx.lineTo(x0 + (w * (k + 1)) / 8, gy - 280 * z); ctx.quadraticCurveTo(x0 + (w * (k + 0.5)) / 8, gy - 255 * z, x0 + (w * k) / 8, gy - 280 * z); ctx.fill(); } ctx.restore(); }
  if (hs.kind === 'PREFEITURA') { sign('PREFEITURA', '#2b6cb0'); ctx.fillStyle = '#fff'; for (let k = 0; k < 4; k++) ctx.fillRect(x0 + w * (0.12 + k * 0.24), gy - 330 * z, 26 * z, 330 * z); if (IMG.BR) { ctx.fillStyle = '#ddd'; ctx.fillRect(x0 + w - 60 * z, gy - h - 260 * z, 8 * z, 260 * z); ctx.drawImage(IMG.BR, x0 + w - 52 * z, gy - h - 255 * z, 110 * z, 75 * z); } }
  if (hs.kind === 'ESCOLA') { sign('ESCOLA', '#27b04a'); ctx.strokeStyle = '#3b3b3b'; ctx.lineWidth = 8 * z; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(x0 + (w * k) / 12, gy); ctx.lineTo(x0 + (w * k) / 12, gy - 180 * z); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x0, gy - 170 * z); ctx.lineTo(x0 + w, gy - 170 * z); ctx.stroke(); }
  // plantas no pé da parede
  ctx.fillStyle = '#3f9a52'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(x0 + w * (0.12 + k * 0.38), gy - 20 * z, 50 * z, 30 * z, 0, 0, 2 * PI); ctx.fill(); }
  ctx.restore();
}
function townBg(t, o = {}) {
  const night = o.night, rain = o.rain;
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  if (night) { g.addColorStop(0, '#1b2346'); g.addColorStop(1, '#4b3f72'); } else if (rain) { g.addColorStop(0, '#8792a6'); g.addColorStop(1, '#c4cad6'); } else { g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#fff1d6'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (!night && !rain) { const sx = o.sunX ?? 820, sy = o.sunY ?? 240; ctx.fillStyle = 'rgba(255,220,120,0.35)'; ctx.beginPath(); ctx.arc(sx, sy, 150, 0, 2 * PI); ctx.fill(); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(sx, sy, 85, 0, 2 * PI); ctx.fill(); }
  for (let i = 0; i < 6; i++) { const cx = ((i * 420 + t * 18 - WCAM.x * 0.15) % 2400 + 2400) % 2400 - 400; cloud(cx, 160 + (i % 3) * 110, 0.9 + (i % 2) * 0.4, night ? '#3a4470' : rain ? '#7b8597' : '#ffffff'); }
  // morros/árvores distantes (parallax 0.35)
  ctx.fillStyle = night ? '#2c3a5a' : '#8cc7a1';
  for (let i = -3; i < 12; i++) { const x = W / 2 + (i * 340 - WCAM.x * 0.35) * WCAM.z * 0.8; ctx.beginPath(); ctx.ellipse(x, wy(0) - 420 * WCAM.z, 240 * WCAM.z, 200 * WCAM.z, 0, 0, 2 * PI); ctx.fill(); }
  // casas
  const i0 = Math.floor((WCAM.x - W / WCAM.z) / HOUSE_W) - 1, i1 = Math.ceil((WCAM.x + W / WCAM.z) / HOUSE_W) + 1;
  for (let i = i0; i <= i1; i++) drawHouse(houseAt(i), t);
  // calçada + rua
  const gy = wy(0);
  ctx.fillStyle = night ? '#6b6788' : '#e9dcc7'; ctx.fillRect(0, gy - 6, W, 140 * WCAM.z);
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 3; for (let x = ((-WCAM.x * WCAM.z) % 120) - 120; x < W; x += 120 * WCAM.z) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x - 30, gy + 130 * WCAM.z); ctx.stroke(); }
  ctx.fillStyle = night ? '#3a3756' : '#7b7f94'; ctx.fillRect(0, gy + 134 * WCAM.z, W, H);
  ctx.fillStyle = '#fff'; for (let x = ((-WCAM.x * WCAM.z) % 260) - 260; x < W; x += 260 * WCAM.z) ctx.fillRect(x, gy + 330 * WCAM.z, 120 * WCAM.z, 14 * WCAM.z);
  if (rain) { ctx.fillStyle = 'rgba(70,80,100,0.25)'; ctx.fillRect(0, 0, W, H); }
}
if (typeof confetti === 'undefined') var confetti = function (t, n = 90) { for (let i = 0; i < n; i++) { const x = (rnd(i) * W + Math.sin(t * 2 + i) * 40) % W, y = (rnd(i + 3) * H + t * (300 + rnd(i + 7) * 300)) % H; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 4 + i); ctx.fillStyle = ['#ffd21f', '#27b04a', '#2d8ee0', '#fff', '#e5262c'][i % 5]; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); } };
// plantas desfocadas no primeiro plano (profundidade, como nas referências)
function foreground(t, o = {}) {
  ctx.save(); ctx.filter = 'blur(10px)';
  const leaves = o.leaves ?? [[-60, H - 160, 1.2], [W + 40, H - 120, 1.0]];
  for (const [x, y, s] of leaves) { ctx.save(); ctx.translate(x - WCAM.x * 0.05, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.5 + x) * 0.05); ctx.fillStyle = '#2f7d4a'; for (let k = 0; k < 7; k++) { ctx.save(); ctx.rotate(-1.4 + k * 0.45); ctx.beginPath(); ctx.ellipse(0, -150, 46, 160, 0, 0, 2 * PI); ctx.fill(); ctx.restore(); } ctx.restore(); }
  ctx.restore();
}
// cena de rua com câmera em movimento e personagens no mundo
// sc = { cam:{x,y,z}, cam2, ease, night, rain, actors:[{x, y, s, o, at, walkTo, dur}], fg, over(t,st) }
function streetShot(t, st, sc, dur) {
  const p = eIO(clamp(st / Math.max(0.6, dur)));
  WCAM = camLerp(sc.cam, sc.cam2 || { ...sc.cam, z: (sc.cam.z || 1) * 1.04 }, p);
  townBg(t, sc);
  for (const a of sc.actors || []) {
    if (a.at != null && st < a.at) continue;
    let ax = a.x; if (a.walkTo != null) ax = lerp(a.x, a.walkTo, clamp((st - (a.at || 0)) / (a.dur || dur)));
    const enter = a.pop ? eBack(prog(st, a.at || 0, 0.3)) : 1;
    ctx.save(); const X = wx(ax), Y = wy(a.y || 0); ctx.translate(X, Y); ctx.scale(enter, enter); ctx.translate(-X, -Y);
    toon(X, Y, (a.s || 0.62) * WCAM.z, { ...a.o, walk: a.walkTo != null ? (a.o.walk || 1) : a.o.walk }, t);
    ctx.restore();
  }
  if (sc.over) sc.over(t, st);
  if (sc.fg !== false) foreground(t, sc.fgOpts);
}
// legenda no estilo das referências: 1–3 palavras, minúsculas, palavra-chave vermelha com contorno branco
function captionRef(t, y) {
  const c = CHUNKS.find((c) => t >= c.t0 - 0.03 && t < c.t1); if (!c) return;
  const a = eOut(prog(t, c.t0 - 0.04, 0.12)); const sc = lerp(0.88, 1, a);
  const size = 84, f = 'Mont';
  const parts = c.words.map((w) => [w.w.toUpperCase(), w.hl]);
  ctx.save(); ctx.font = `800 ${size}px ${f}`; const sp = ctx.measureText(' ').width; const ws = parts.map(([s]) => ctx.measureText(s).width); const tot = ws.reduce((x, y) => x + y, 0) + sp * (parts.length - 1); ctx.restore();
  const Y = (y ?? 1080) + (1 - a) * 10;
  ctx.save(); ctx.translate(W / 2, Y); ctx.scale(sc, sc); let cx = -tot / 2;
  parts.forEach(([s, hl], i) => { const c = hl ? (VIDEO.hlColor ? VIDEO.hlColor(s) : ['#ff3d2e', '#ffffff']) : ['#ffffff', '#1d1b3a']; txt(s, cx + ws[i] / 2, 0, size, { font: f, weight: 800, fill: c[0], strokeCol: c[1], sw: hl ? 14 : 13, shadow: true }); cx += ws[i] + sp; });
  ctx.restore();
}
