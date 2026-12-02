// ================= PERSONAGENS HUMANOS (rosto grande para closes + busto/corpo) =================
// face(x, y, R, o, t) — R = raio da cabeça. o = { skin, hair, style:'bun|cap|curly|short|bald|long', capCol, glasses, earrings,
//   lips, mustache, expr:'normal|happy|laugh|shock|worried|angry|sad|cry|smug|proud|stare', talk, look:[dx,dy], wide }
const OUTL = '#2a1a12';
function face(x, y, R, o = {}, t = 0) {
  const e = o.expr || 'normal', k = R / 300;
  const skin = o.skin || '#e8b48a', hair = o.hair || '#3b2414';
  const wide = o.wide || 1;
  const bob = Math.sin(t * 5 + (o.ph || 0)) * 5 * k * (o.bob ?? 1);
  const shake = e === 'angry' && o.talk ? Math.sin(t * 60) * 3 * k * talkOpen(t) : 0;
  ctx.save(); ctx.translate(x + shake, y + bob); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const RX = R * 0.92 * wide, RY = R;
  // cabelo de trás
  ctx.fillStyle = hair; ctx.strokeStyle = OUTL; ctx.lineWidth = 10 * k;
  if (o.style === 'bun') { ctx.beginPath(); ctx.arc(0, -RY * 1.02, R * 0.36, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
  if (o.style === 'long') { ctx.beginPath(); ctx.ellipse(0, R * 0.15, RX * 1.12, RY * 1.15, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
  if (o.style === 'curly') { for (let i = 0; i < 11; i++) { const a = PI + (i / 10) * PI; ctx.beginPath(); ctx.arc(Math.cos(a) * RX * 0.95, Math.sin(a) * RY * 0.9 - R * 0.05, R * 0.26, 0, 2 * PI); ctx.fill(); ctx.stroke(); } }
  // orelhas (podem ACENDER como lâmpada: o.ear = 'verde' | 'vermelha' | '#hex', o.earOn 0..1, o.earBlink Hz)
  const EARC = { verde: '#39ff7a', vermelha: '#ff2d2d', amarela: '#ffe14a' };
  let eon = o.ear ? (o.earOn ?? 1) : 0; if (o.earBlink) eon *= 0.55 + 0.45 * (Math.sin(t * o.earBlink * 2 * PI) > 0 ? 1 : 0.15);
  const ec = EARC[o.ear] || o.ear || '#fff';
  if (eon > 0) { for (const s of [-1, 1]) { const g = ctx.createRadialGradient(s * RX * 1.0, R * 0.05, R * 0.05, s * RX * 1.0, R * 0.05, R * 0.9); g.addColorStop(0, ec); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.save(); ctx.globalAlpha = 0.75 * eon; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s * RX * 1.0, R * 0.05, R * 0.9, 0, 2 * PI); ctx.fill(); ctx.restore(); ctx.save(); ctx.globalAlpha = eon; ctx.strokeStyle = ec; ctx.lineWidth = 9 * k; for (let r = 0; r < 5; r++) { const an = (s > 0 ? -0.9 : PI - 0.9 * -1) + (r - 2) * 0.38 * s; const a0 = s > 0 ? -0.75 + (r - 2) * 0.38 : PI + 0.75 - (r - 2) * 0.38; const x0 = s * RX * 1.0 + Math.cos(a0) * R * 0.3, y0 = R * 0.05 + Math.sin(a0) * R * 0.3; const L = R * (0.18 + 0.06 * Math.sin(t * 10 + r)); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a0) * L, y0 + Math.sin(a0) * L); ctx.stroke(); } ctx.restore(); } }
  for (const s of [-1, 1]) { ctx.fillStyle = eon > 0 ? ec : skin; if (eon > 0) { ctx.save(); ctx.shadowColor = ec; ctx.shadowBlur = 40 * eon; } ctx.beginPath(); ctx.ellipse(s * RX * 0.98, R * 0.05, R * 0.14, R * 0.2, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); if (eon > 0) { ctx.restore(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(s * RX * 0.98 - R * 0.03, R * -0.02, R * 0.04, R * 0.07, 0, 0, 2 * PI); ctx.fill(); } }
  if (o.earrings) { ctx.fillStyle = '#ffd21f'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * RX * 1.0, R * 0.28, R * 0.07, 0, 2 * PI); ctx.fill(); ctx.stroke(); } }
  // cabeça
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, 2 * PI); ctx.fill(); ctx.stroke();
  // cabelo da frente
  ctx.fillStyle = hair;
  if (o.style === 'bun' || o.style === 'long') { ctx.beginPath(); ctx.moveTo(-RX * 1.0, R * 0.05); ctx.quadraticCurveTo(-RX * 1.05, -RY * 1.1, 0, -RY * 1.02); ctx.quadraticCurveTo(RX * 1.05, -RY * 1.1, RX * 1.0, R * 0.05); ctx.quadraticCurveTo(RX * 0.85, -RY * 0.55, RX * 0.1, -RY * 0.62); ctx.quadraticCurveTo(-RX * 0.5, -RY * 0.5, -RX * 1.0, R * 0.05); ctx.fill(); ctx.stroke(); }
  if (o.style === 'short' || o.style === 'curly') { ctx.beginPath(); ctx.moveTo(-RX * 0.98, -R * 0.1); ctx.quadraticCurveTo(-RX, -RY * 1.12, 0, -RY * 1.06); ctx.quadraticCurveTo(RX, -RY * 1.12, RX * 0.98, -R * 0.1); ctx.quadraticCurveTo(RX * 0.7, -RY * 0.6, 0, -RY * 0.66); ctx.quadraticCurveTo(-RX * 0.7, -RY * 0.6, -RX * 0.98, -R * 0.1); ctx.fill(); ctx.stroke(); if (o.dye) { ctx.fillStyle = o.dye; ctx.beginPath(); ctx.ellipse(0, -RY * 0.9, RX * 0.55, RY * 0.17, 0, 0, 2 * PI); ctx.fill(); } }
  if (o.style === 'bald') { ctx.fillStyle = hair; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * RX * 0.88, -R * 0.2, R * 0.16, R * 0.3, 0, 0, 2 * PI); ctx.fill(); } ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-R * 0.25, -R * 0.72, R * 0.2, R * 0.08, -0.3, 0, 2 * PI); ctx.fill(); }
  if (o.style === 'cap') { ctx.fillStyle = o.capCol || '#1f5fd1'; ctx.beginPath(); ctx.moveTo(-RX * 1.02, -R * 0.2); ctx.quadraticCurveTo(-RX * 0.95, -RY * 1.15, 0, -RY * 1.1); ctx.quadraticCurveTo(RX * 0.95, -RY * 1.15, RX * 1.02, -R * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(o.capBack ? -RX * 0.9 : RX * 0.75, -R * 0.24, R * 0.55, R * 0.12, o.capBack ? 0.15 : -0.12, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -RY * 0.68, R * 0.12, 0, 2 * PI); ctx.fill(); }
  // bochechas
  ctx.fillStyle = 'rgba(255,90,90,0.22)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * RX * 0.58, R * 0.3, R * 0.15, R * 0.09, 0, 0, 2 * PI); ctx.fill(); }
  // olhos
  const [lx, ly] = o.look || [0, 0];
  const blink = (t * 1.1 + (o.ph || 0)) % 3.5 < 0.1 && !['happy', 'laugh', 'shock', 'stare'].includes(e);
  for (const s of [-1, 1]) {
    const ex = s * R * 0.36, ey = -R * 0.05;
    if (e === 'happy' || e === 'laugh' || e === 'proud') { ctx.strokeStyle = OUTL; ctx.lineWidth = 15 * k; ctx.beginPath(); ctx.arc(ex, ey + R * 0.06, R * 0.13, PI * 1.12, PI * 1.88); ctx.stroke(); continue; }
    let rx = R * 0.17, ry = R * 0.2;
    if (e === 'shock') { rx = R * 0.21; ry = R * 0.25; }
    if (e === 'stare' || e === 'smug') ry *= 0.55;
    if (blink) ry = R * 0.02;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = OUTL; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 2 * PI); ctx.fill(); ctx.stroke();
    if (!blink) {
      const pr = Math.min(ry * 0.9, R * (e === 'shock' ? 0.06 : 0.1)); const px = ex + lx * R * 0.05, py = ey + ly * R * 0.05;
      ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(px, py, pr, 0, 2 * PI); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.4, pr * 0.33, 0, 2 * PI); ctx.fill();
    }
    if (o.lashes) { ctx.strokeStyle = OUTL; ctx.lineWidth = 6 * k; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(ex + s * rx * 0.7 + a * rx * 0.4 * s, ey - ry * 0.85); ctx.lineTo(ex + s * rx * 0.95 + a * rx * 0.5 * s, ey - ry * 1.25); ctx.stroke(); } }
  }
  if (o.glasses) { ctx.strokeStyle = '#222'; ctx.lineWidth = 10 * k; for (const s of [-1, 1]) { rrect(s * R * 0.36 - R * 0.24, -R * 0.24, R * 0.48, R * 0.38, R * 0.1); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.12, -R * 0.08); ctx.lineTo(R * 0.12, -R * 0.08); ctx.stroke(); }
  // sobrancelhas
  ctx.strokeStyle = hair === '#f5f5f5' ? '#888' : (o.style === 'bald' ? hair : OUTL); ctx.lineWidth = 13 * k;
  for (const s of [-1, 1]) {
    const bx = s * R * 0.36, by = -R * 0.33; ctx.beginPath();
    if (e === 'angry' || e === 'stare') { ctx.moveTo(bx - s * R * 0.18, by - R * 0.04); ctx.lineTo(bx + s * R * 0.14, by + R * 0.08); }
    else if (e === 'worried' || e === 'sad' || e === 'cry') { ctx.moveTo(bx - s * R * 0.16, by + R * 0.05); ctx.lineTo(bx + s * R * 0.14, by - R * 0.06); }
    else if (e === 'shock') { ctx.arc(bx, by - R * 0.06, R * 0.15, PI * 1.15, PI * 1.85); }
    else if (e === 'smug') { if (s > 0) { ctx.moveTo(bx - R * 0.15, by - R * 0.08); ctx.quadraticCurveTo(bx, by - R * 0.16, bx + R * 0.16, by - R * 0.05); } else { ctx.moveTo(bx - R * 0.15, by); ctx.lineTo(bx + R * 0.15, by); } }
    else { ctx.moveTo(bx - R * 0.15, by); ctx.quadraticCurveTo(bx, by - R * 0.07, bx + R * 0.15, by); }
    ctx.stroke();
  }
  // nariz
  ctx.strokeStyle = 'rgba(80,40,20,0.55)'; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(0, R * 0.05); ctx.quadraticCurveTo(R * 0.08, R * 0.2, -R * 0.02, R * 0.22); ctx.stroke();
  if (o.mustache) { ctx.fillStyle = o.hair; ctx.beginPath(); ctx.ellipse(-R * 0.12, R * 0.33, R * 0.16, R * 0.06, 0.2, 0, 2 * PI); ctx.ellipse(R * 0.12, R * 0.33, R * 0.16, R * 0.06, -0.2, 0, 2 * PI); ctx.fill(); }
  // boca (sincronizada com a voz quando talk=true)
  const op = o.talk ? talkOpen(t) : 0; const my = R * 0.45;
  ctx.strokeStyle = OUTL; ctx.lineWidth = 9 * k; ctx.fillStyle = '#6e1424';
  const lipCol = o.lips;
  if (e === 'shock' && op < 0.3) { const h = R * 0.16; ctx.beginPath(); ctx.ellipse(0, my + h * 0.3, R * 0.13, h, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
  else if (e === 'laugh' || ((e === 'happy' || e === 'proud') && op > 0.12)) { const h = R * (0.14 + 0.14 * Math.max(op, e === 'laugh' ? 0.5 + 0.5 * Math.abs(Math.sin(t * 14)) : 0)); ctx.beginPath(); ctx.moveTo(-R * 0.24, my - R * 0.03); ctx.quadraticCurveTo(0, my + h * 2, R * 0.24, my - R * 0.03); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(-R * 0.18, my - R * 0.02, R * 0.36, R * 0.06); ctx.fillStyle = '#ff6f8e'; ctx.beginPath(); ctx.ellipse(0, my + h * 0.95, R * 0.1, h * 0.3, 0, 0, 2 * PI); ctx.fill(); }
  else if (op > 0.08) { const h = R * 0.04 + R * 0.17 * op, w = R * (e === 'angry' ? 0.2 : 0.13) * (1 + 0.3 * op); ctx.beginPath(); ctx.ellipse(0, my + h * 0.4, w, h, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); if (e === 'angry') { ctx.fillStyle = '#fff'; ctx.fillRect(-w * 0.7, my + h * 0.4 - h * 0.85, w * 1.4, h * 0.3); } }
  else if (e === 'sad' || e === 'worried' || e === 'cry') { ctx.beginPath(); ctx.arc(0, my + R * 0.16, R * 0.13, PI * 1.15, PI * 1.85); ctx.stroke(); }
  else if (e === 'angry' || e === 'stare') { ctx.beginPath(); ctx.moveTo(-R * 0.15, my + R * 0.04); ctx.lineTo(R * 0.15, my + R * 0.04); ctx.stroke(); }
  else if (e === 'smug') { ctx.beginPath(); ctx.moveTo(-R * 0.14, my + R * 0.02); ctx.quadraticCurveTo(R * 0.05, my + R * 0.1, R * 0.2, my - R * 0.06); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, my - R * 0.06, R * 0.17, 0.18 * PI, 0.82 * PI); ctx.stroke(); }
  if (lipCol && op <= 0.08 && !['laugh', 'shock'].includes(e)) { ctx.strokeStyle = lipCol; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.arc(0, my - R * 0.06, R * 0.17, 0.22 * PI, 0.78 * PI); ctx.stroke(); }
  if (e === 'cry') { ctx.fillStyle = '#7fd3ff'; for (const s of [-1, 1]) { const dy = (t * 280 + (s > 0 ? 50 : 0)) % (R * 0.7); ctx.beginPath(); ctx.ellipse(s * R * 0.36, R * 0.15 + dy, R * 0.05, R * 0.08, 0, 0, 2 * PI); ctx.fill(); } }
  if (e === 'worried' || o.sweat) { ctx.fillStyle = '#8fdcff'; const dy = (t * 90) % (R * 0.3); ctx.beginPath(); ctx.moveTo(RX * 0.8, -R * 0.55 + dy); ctx.quadraticCurveTo(RX * 0.92, -R * 0.35 + dy, RX * 0.8, -R * 0.28 + dy); ctx.quadraticCurveTo(RX * 0.68, -R * 0.35 + dy, RX * 0.8, -R * 0.55 + dy); ctx.fill(); }
  if (e === 'angry' && o.vein !== false) { ctx.strokeStyle = '#e5262c'; ctx.lineWidth = 9 * k; const vx = -RX * 0.55, vy = -R * 0.62; ctx.beginPath(); ctx.moveTo(vx - 20 * k, vy); ctx.lineTo(vx - 5 * k, vy); ctx.lineTo(vx - 5 * k, vy - 15 * k); ctx.moveTo(vx + 20 * k, vy); ctx.lineTo(vx + 5 * k, vy); ctx.lineTo(vx + 5 * k, vy - 15 * k); ctx.moveTo(vx - 20 * k, vy + 30 * k); ctx.lineTo(vx - 5 * k, vy + 30 * k); ctx.lineTo(vx - 5 * k, vy + 45 * k); ctx.moveTo(vx + 20 * k, vy + 30 * k); ctx.lineTo(vx + 5 * k, vy + 30 * k); ctx.lineTo(vx + 5 * k, vy + 45 * k); ctx.stroke(); }
  ctx.restore();
}
// busto: ombros + roupa + braço opcional (desenhado ANTES do rosto)
// o.outfit = { col, trim, num, whistle, coat, collar }
function bust(x, y, R, o = {}, t = 0) {
  const k = R / 300, f = o.outfit || {};
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  ctx.fillStyle = o.skin || '#e8b48a'; ctx.strokeStyle = OUTL; ctx.lineWidth = 10 * k; rrect(-R * 0.22, R * 0.7, R * 0.44, R * 0.5, 20 * k); ctx.fill(); ctx.stroke();
  ctx.fillStyle = f.coat ? '#2b3a55' : f.col || '#ffd21f';
  ctx.beginPath(); ctx.moveTo(-R * 1.25, R * 2.6); ctx.quadraticCurveTo(-R * 1.25, R * 1.05, -R * 0.5, R * 0.98); ctx.lineTo(R * 0.5, R * 0.98); ctx.quadraticCurveTo(R * 1.25, R * 1.05, R * 1.25, R * 2.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (f.coat) { ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 8 * k; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-R * 1.15, R * (1.1 + i * 0.35)); ctx.quadraticCurveTo(0, R * (1.2 + i * 0.35), R * 1.15, R * (1.1 + i * 0.35)); ctx.stroke(); } ctx.fillStyle = '#2b3a55'; ctx.strokeStyle = OUTL; ctx.lineWidth = 10 * k; rrect(-R * 0.55, R * 0.82, R * 1.1, R * 0.3, 30 * k); ctx.fill(); ctx.stroke(); }
  else {
    if (f.trim) { ctx.strokeStyle = f.trim; ctx.lineWidth = 26 * k; ctx.beginPath(); ctx.moveTo(-R * 0.42, R * 1.0); ctx.quadraticCurveTo(0, R * 1.35, R * 0.42, R * 1.0); ctx.stroke(); ctx.lineWidth = 30 * k; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 1.05, R * 1.3); ctx.lineTo(s * R * 1.2, R * 2.5); ctx.stroke(); } }
    if (f.num) txt(String(f.num), 0, R * 1.85, 170 * k, { fill: f.numCol || '#1f8a3a', stroke: false, shadow: false });
    if (f.label) txt(f.label, 0, R * 1.62, 70 * k, { fill: '#fff', sw: 8 * k, shadow: false });
  }
  if (f.whistle) { ctx.strokeStyle = '#ddd'; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.moveTo(-R * 0.3, R * 1.0); ctx.quadraticCurveTo(0, R * 1.7, R * 0.3, R * 1.0); ctx.stroke(); ctx.fillStyle = '#c9ced6'; ctx.strokeStyle = OUTL; ctx.lineWidth = 6 * k; rrect(-R * 0.1, R * 1.5, R * 0.26, R * 0.14, 8 * k); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
// ---------- fundos de cômodo (calmos, sem raios girando) ----------
const ROOMS = {
  sala: { wall: ['#8e6cf0', '#5b3fc4'], stripe: 'rgba(255,255,255,0.06)', floor: '#3d2a8a', win: true, frame: '#ffd21f' },
  quarto: { wall: ['#4aa3ff', '#2563c9'], stripe: 'rgba(255,255,255,0.07)', floor: '#1d3f86', win: true, frame: '#27b04a', poster: true },
  cozinha: { wall: ['#ffb36b', '#e0762a'], stripe: 'rgba(255,255,255,0.08)', floor: '#8a3f12', tiles: true },
  vestiario: { wall: ['#3cc46a', '#16753a'], stripe: 'rgba(0,0,0,0.08)', floor: '#0d4a24', lockers: true },
  noite: { wall: ['#2b3a5c', '#0f1830'], stripe: 'rgba(255,255,255,0.04)', floor: '#0a1020', lights: true },
  tensao: { wall: ['#d23a3a', '#5a0d0d'], stripe: 'rgba(0,0,0,0.12)', floor: '#3a0808', vignette: true },
  ouro: { wall: ['#ffd84a', '#d18a00'], stripe: 'rgba(255,255,255,0.12)', floor: '#7a4a00', rays: true },
};
function roomBg(t, name = 'sala', st = 0) {
  const r = ROOMS[name] || ROOMS.sala; const px = Math.sin(st * 0.6) * 10; // leve parallax
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, r.wall[0]); g.addColorStop(1, r.wall[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(px, 0);
  ctx.fillStyle = r.stripe; for (let x = -100; x < W + 100; x += 120) ctx.fillRect(x, 0, 50, H);
  if (r.tiles) { ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; for (let x = -100; x < W + 100; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(W + 100, y); ctx.stroke(); } }
  if (r.win) { ctx.fillStyle = '#fff'; rrect(70, 180, 300, 330, 18); ctx.fill(); const sg = ctx.createLinearGradient(0, 195, 0, 495); sg.addColorStop(0, '#7fd0ff'); sg.addColorStop(1, '#d6f1ff'); ctx.fillStyle = sg; rrect(85, 195, 270, 300, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(214, 195, 12, 300); ctx.fillRect(85, 338, 270, 12); cloud(170 + Math.sin(t * 0.5) * 15, 260, 0.35); }
  if (r.frame) { ctx.fillStyle = r.frame; rrect(760, 230, 230, 180, 14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.85)'; rrect(778, 248, 194, 144, 8); ctx.fill(); if (IMG.BR) { ctx.save(); rrect(790, 260, 170, 120, 6); ctx.clip(); ctx.drawImage(IMG.BR, 790, 260, 170, 120); ctx.restore(); } }
  if (r.poster) { ctx.fillStyle = '#ffd21f'; rrect(780, 560, 200, 260, 10); ctx.fill(); ball(880, 660, 55, t * 0.5); }
  if (r.lockers) { for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; rrect(40 + i * 175, 160, 160, 900, 10); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(60 + i * 175, 220, 120, 10); ctx.fillRect(60 + i * 175, 250, 120, 10); } }
  if (r.lights) for (let i = 0; i < 14; i++) { const a = 0.25 + 0.25 * Math.sin(t * 2 + i); ctx.fillStyle = `rgba(255,248,200,${a})`; ctx.beginPath(); ctx.arc((rnd(i) * W), 100 + rnd(i + 4) * 500, 20 + rnd(i + 8) * 50, 0, 2 * PI); ctx.fill(); }
  if (r.rays) { ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.rotate(t * 0.05); ctx.fillStyle = 'rgba(255,255,255,0.1)'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, (i * 2 * PI) / 16, ((i + 0.5) * 2 * PI) / 16); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = r.floor; ctx.fillRect(0, H * 0.78, W, H);
  if (r.vignette) { const v = ctx.createRadialGradient(W / 2, H * 0.45, 200, W / 2, H * 0.45, H * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
}
// ---------- mãos e objetos para os closes ----------
function mitten(x, y, s, rot, skin, open = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = skin; ctx.strokeStyle = OUTL; ctx.lineWidth = 9;
  rrect(-55, -70, 110, 130, 50); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-58, 0, 22, 40, -0.5, 0, 2 * PI); ctx.fill(); ctx.stroke();
  if (open) { ctx.lineWidth = 6; for (const dx of [-20, 5, 30]) { ctx.beginPath(); ctx.moveTo(dx, -70); ctx.lineTo(dx, -35); ctx.stroke(); } }
  ctx.restore();
}
function pointHand(x, y, s, rot, skin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = skin; ctx.strokeStyle = OUTL; ctx.lineWidth = 9;
  rrect(-18, -150, 40, 120, 20); ctx.fill(); ctx.stroke();
  rrect(-55, -50, 110, 110, 40); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function phoneProp(x, y, s, rot, screen = '#128c4a') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = '#16181d'; rrect(-120, -200, 240, 400, 34); ctx.fill();
  ctx.fillStyle = screen; rrect(-104, -180, 208, 360, 22); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 4; i++) { rrect(-84, -150 + i * 80, 120 + (i % 2) * 40, 52, 12); ctx.fill(); }
  ctx.restore();
}
function drawHands(c, R, y, t, st) {
  const skin = c.skin, h = c.hands; if (!h) return;
  const sw = Math.sin(t * 6) * 0.06, tk = c.talk ? talkOpen(t) : 0;
  if (h === 'phone') { const by = y + R * 1.35 + Math.sin(t * 3) * 6; phoneProp(W / 2, by, R / 330, -0.05, c.screen); mitten(W / 2 - R * 0.42, by + R * 0.25, R / 330, 0.5, skin); mitten(W / 2 + R * 0.42, by + R * 0.25, R / 330, -0.5, skin); }
  if (h === 'point') { const k = eBack(prog(st, 0.05, 0.3)); pointHand(W / 2 + R * 0.75, y + R * (1.65 - 0.5 * k) + tk * 10, R / 300, -0.35 + sw * 0.5, skin); }
  if (h === 'cheeks') { for (const s of [-1, 1]) mitten(W / 2 + s * R * 0.92, y + R * 0.38, R / 320, s * 0.25 + sw * 0.3, skin, true); }
  if (h === 'facepalm') { const k = eOut(prog(st, 0.05, 0.3)); mitten(W / 2 - R * 0.05, y + lerp(R * 1.6, -R * 0.02, k), R / 230, -0.15, skin, true); }
  if (h === 'fists') { const k = eBack(prog(st, 0.02, 0.3)); for (const s of [-1, 1]) mitten(W / 2 + s * R * 1.05, y + lerp(R * 1.8, R * 0.35, k) + Math.sin(t * 12 + s) * 14, R / 300, s * 0.3, skin); }
  if (h === 'whistle') { ctx.fillStyle = '#c9ced6'; ctx.strokeStyle = OUTL; ctx.lineWidth = 8; rrect(W / 2 - R * 0.06, y + R * 0.52, R * 0.42, R * 0.18, 12); ctx.fill(); ctx.stroke(); mitten(W / 2 + R * 0.48, y + R * 0.7, R / 320, -0.4, skin); }
  if (h === 'trophy') { const k = eBack(prog(st, 0.05, 0.4)); trophy(W / 2, y + R * lerp(2.2, 1.45, k), R / 300 * 1.2, t); for (const s of [-1, 1]) mitten(W / 2 + s * R * 0.55, y + R * lerp(2.3, 1.45, k), R / 320, s * 0.4, skin); }
  if (h === 'three') { const n = c.fingers || 1; ctx.save(); ctx.translate(W / 2 + R * 0.85, y + R * 1.05); ctx.rotate(-0.15); ctx.scale(R / 300, R / 300); ctx.fillStyle = skin; ctx.strokeStyle = OUTL; ctx.lineWidth = 9; for (let i = 0; i < n; i++) { rrect(-48 + i * 34, -170, 30, 120, 15); ctx.fill(); ctx.stroke(); } rrect(-60, -60, 120, 110, 40); ctx.fill(); ctx.stroke(); ctx.restore(); }
}
// selo "DIA X" em estilo explosão de quadrinho
function dayBurst(t, t0, num, x = W / 2, y = 300, col = '#e5262c') {
  const a = pop(t, t0, 0.35); if (a <= 0) return;
  const shake = t - t0 < 0.3 ? Math.sin(t * 80) * 6 * (1 - (t - t0) / 0.3) : 0;
  ctx.save(); ctx.translate(x + shake, y); ctx.rotate(-0.08 + Math.sin(t * 3) * 0.02); ctx.scale(a, a);
  const spikes = 14, R1 = 260, R2 = 190;
  const star = (r1, r2) => { ctx.beginPath(); for (let i = 0; i < spikes * 2; i++) { const r = i % 2 ? r2 : r1, an = (i / (spikes * 2)) * 2 * PI; ctx.lineTo(Math.cos(an) * r * 1.15, Math.sin(an) * r * 0.8); } ctx.closePath(); };
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.save(); ctx.translate(10, 14); star(R1, R2); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#fff'; star(R1 + 18, R2 + 14); ctx.fill();
  ctx.fillStyle = col; star(R1, R2); ctx.fill();
  txt('DIA', 0, -62, 86, { fill: '#fff', sw: 14 });
  txt(num, 0, 52, 150, { fill: '#ffd21f', sw: 22 });
  ctx.restore();
}
// personagem em close: fundo + busto + rosto + mãos. Rosto ~42% da altura da tela.
function charClose(t, st, who, o = {}) {
  const c = { ...CHARS[who], ...o };
  if (c.bgFn) c.bgFn(t, st); else if (c.room) roomBg(t, c.room, st); else catBg(t, c.bg || 'blue');
  if (c.expr2 && st >= c.at2) c.expr = c.expr2;
  const R = c.R || (c.extreme ? 520 : 390), y = c.y || (c.extreme ? 900 : 780);
  const push = 1 + (c.pushAmt ?? 0.05) * eIO(clamp(st / 1.6));
  const enter = 0.94 + 0.06 * eBack(prog(st, 0, 0.32)); // pequeno "respiro" de entrada
  const tilt = (c.tilt || 0) + Math.sin(t * 2.1 + (c.ph || 0)) * 0.025 + (c.talk ? (talkOpen(t) - 0.3) * 0.05 : 0);
  ctx.save(); ctx.translate(W / 2, y + R); ctx.scale(push * enter, push * enter); ctx.rotate(tilt * 0.4); ctx.translate(-W / 2, -(y + R));
  const breathe = Math.sin(t * 2.4 + (c.ph || 0)) * 4;
  ctx.save(); ctx.translate(0, breathe); bust(W / 2 + (c.dx || 0), y, R, c, t); ctx.restore();
  ctx.save(); ctx.translate(W / 2, y + R * 0.8); ctx.rotate(tilt); ctx.translate(-W / 2, -(y + R * 0.8));
  face(W / 2 + (c.dx || 0), y, R, c, t);
  ctx.restore();
  drawHands(c, R, y, t, st);
  ctx.restore();
}
// personagens fixos do vídeo (podem ser sobrescritos por projeto)
const CHARS = {
  mae: { skin: '#e3a57d', hair: '#4a2412', style: 'bun', earrings: true, lips: '#c2185b', lashes: true, outfit: { col: '#1f8a3a', trim: '#ffd21f', whistle: true } },
  filho: { skin: '#c68a5e', hair: '#1d1208', style: 'cap', capCol: '#1f5fd1', capBack: true, outfit: { col: '#ffd21f', trim: '#1f8a3a', num: 7 } },
  primo: { skin: '#f2c7a0', hair: '#c8501e', style: 'curly', glasses: true, wide: 1.12, outfit: { col: '#ffd21f', trim: '#1f8a3a', num: 99 } },
  craque: { skin: '#8d5a3b', hair: '#111', dye: '#ffe27a', style: 'short', outfit: { col: '#ffd21f', trim: '#1f8a3a', num: 10 } },
  juiz: { skin: '#d9a27c', hair: '#3a2a1e', style: 'bald', mustache: true, outfit: { col: '#1b1b1b', trim: '#444', whistle: true } },
};
