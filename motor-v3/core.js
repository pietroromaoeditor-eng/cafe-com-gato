// ================= MOTOR v3 — núcleo: mascote, planos (cortes rápidos), painel de comentário, loop =================
// O vídeo de cada projeto fica em projetos/<nome>/video.js e define window.VIDEO (ver PROCESSO.md).

let ENV = [], ENV_FPS = 60;
const env = (t) => { const i = Math.floor(t * ENV_FPS); return ENV[i] || 0; };
const talkOpen = (t) => clamp((env(t) - 0.06) / 0.45);

// ---------- MASCOTE: gato laranja (cabeça centrada em x,y; R = raio da cabeça) ----------
// o = { expr:'normal|shock|happy|laugh|worried|angry|sad|smug|cry|love', talk:true, look:[dx,dy], body:true, paw:'up|wave|point|mug|none', ph }
function cat(x, y, R, o = {}, t = 0) {
  const e = o.expr || 'normal';
  const k = R / 300; // escala
  const bob = Math.sin(t * 5 + (o.ph || 0)) * 6 * k * (o.bob ?? 1);
  ctx.save(); ctx.translate(x, y + bob);
  const OUT = o.out || '#4a2208', FUR = o.fur || '#f59a3c', FUR2 = o.fur2 || '#e07b1f', WHITE = o.white || '#fff7ec', PINK = '#ff9db0';
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // corpo (aparece em plano médio)
  if (o.body) {
    ctx.save(); ctx.translate(0, R * 1.55);
    ctx.fillStyle = o.shirt || '#27b04a'; ctx.strokeStyle = OUT; ctx.lineWidth = 10 * k;
    ctx.beginPath(); ctx.moveTo(-R * 0.75, R * 1.3); ctx.lineTo(-R * 0.7, -R * 0.3); ctx.quadraticCurveTo(-R * 0.65, -R * 0.62, 0, -R * 0.64); ctx.quadraticCurveTo(R * 0.65, -R * 0.62, R * 0.7, -R * 0.3); ctx.lineTo(R * 0.75, R * 1.3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff7ec'; ctx.beginPath(); ctx.ellipse(0, R * 0.55, R * 0.38, R * 0.55, 0, 0, 2 * PI); ctx.globalAlpha = o.shirt ? 0 : 0; ctx.fill(); ctx.globalAlpha = 1;
    if (o.shirtFlag && IMG[o.shirtFlag]) { ctx.save(); rrect(-R * 0.3, -R * 0.2, R * 0.6, R * 0.4, 10 * k); ctx.clip(); ctx.drawImage(IMG[o.shirtFlag], -R * 0.3, -R * 0.2, R * 0.6, R * 0.4); ctx.restore(); }
    if (o.belly) { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.ellipse(0, R * 0.35, R * 0.34, R * 0.5, 0, 0, 2 * PI); ctx.fill(); }
    if (o.xale) { ctx.fillStyle = o.xale; ctx.strokeStyle = OUT; ctx.lineWidth = 8 * k; ctx.beginPath(); ctx.moveTo(-R * 0.82, -R * 0.15); ctx.quadraticCurveTo(-R * 0.6, -R * 0.66, 0, -R * 0.62); ctx.quadraticCurveTo(R * 0.6, -R * 0.66, R * 0.82, -R * 0.15); ctx.lineTo(0, R * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6 * k; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-R * 0.7 + i * 0.1 * R, -R * 0.2 + i * 0.12 * R); ctx.lineTo(R * 0.7 - i * 0.1 * R, -R * 0.2 + i * 0.12 * R); ctx.stroke(); } }
    if (o.pearls) { for (let i = 0; i <= 10; i++) { const a = PI * 0.15 + (i / 10) * PI * 0.7; ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#c9b38a'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.arc(Math.cos(a) * R * 0.42, -R * 0.62 + Math.sin(a) * R * 0.32, 16 * k, 0, 2 * PI); ctx.fill(); ctx.stroke(); } }
    if (o.badge) { ctx.fillStyle = '#fff'; rrect(R * 0.15, -R * 0.1, R * 0.4, R * 0.26, 8 * k); ctx.fill(); ctx.fillStyle = o.badge; ctx.fillRect(R * 0.15, -R * 0.1, R * 0.4, R * 0.08); }
    // patas
    const paw = (side, mode) => {
      ctx.save(); ctx.translate(side * R * 0.62, -R * 0.35);
      let ang = side * 0.35; const sw = Math.sin(t * 10) * 0.3;
      if (mode === 'up') ang = side * (2.6 + sw * 0.4); else if (mode === 'wave' && side > 0) ang = 2.4 + sw; else if (mode === 'point' && side > 0) ang = 1.9; else if (mode === 'mug' && side > 0) ang = 2.2; else if (mode === 'face') ang = side * 2.75;
      ctx.rotate(-ang * (side > 0 ? 1 : 1));
      const L = R * 0.95;
      ctx.strokeStyle = OUT; ctx.lineWidth = 88 * k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L); ctx.stroke();
      ctx.strokeStyle = FUR; ctx.lineWidth = 68 * k; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L); ctx.stroke();
      ctx.fillStyle = WHITE; ctx.strokeStyle = OUT; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.arc(0, L + 10 * k, 52 * k, 0, 2 * PI); ctx.fill(); ctx.stroke();
      if (mode === 'mug' && side > 0) { ctx.save(); ctx.translate(0, L + 40 * k); ctx.rotate(PI); mug(0, 0, 1.1 * k, false); ctx.restore(); }
      if (side > 0 && o.hold) { ctx.save(); ctx.translate(0, L + 10 * k); ctx.rotate(ang); o.hold(t, k, R); ctx.restore(); }
      if (side < 0 && o.holdL) { ctx.save(); ctx.translate(0, L + 10 * k); ctx.rotate(-ang); o.holdL(t, k, R); ctx.restore(); }
      ctx.restore();
    };
    paw(-1, o.paw === 'up' || o.paw === 'face' ? o.paw : 'down'); paw(1, o.paw || 'down');
    ctx.restore();
  }
  // orelhas
  for (const s of [-1, 1]) {
    const wig = Math.sin(t * 3 + s) * 0.04;
    ctx.save(); ctx.translate(s * R * 0.62, -R * 0.62); ctx.rotate(s * (0.25 + wig) + (e === 'sad' || e === 'worried' ? s * 0.35 : 0));
    ctx.fillStyle = FUR; ctx.strokeStyle = OUT; ctx.lineWidth = 10 * k;
    ctx.beginPath(); ctx.moveTo(-R * 0.3, R * 0.15); ctx.lineTo(0, -R * 0.45); ctx.lineTo(R * 0.3, R * 0.15); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PINK; ctx.beginPath(); ctx.moveTo(-R * 0.16, R * 0.08); ctx.lineTo(0, -R * 0.28); ctx.lineTo(R * 0.16, R * 0.08); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // cabeça
  ctx.fillStyle = FUR; ctx.strokeStyle = OUT; ctx.lineWidth = 11 * k;
  ctx.beginPath(); ctx.ellipse(0, 0, R, R * 0.86, 0, 0, 2 * PI); ctx.fill(); ctx.stroke();
  // listras
  ctx.strokeStyle = FUR2; ctx.lineWidth = 22 * k;
  for (const [dx, l] of [[-0.22, 0.22], [0, 0.3], [0.22, 0.22]]) { ctx.beginPath(); ctx.moveTo(dx * R, -R * 0.84); ctx.lineTo(dx * R * 0.9, -R * (0.84 - l)); ctx.stroke(); }
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * R * 0.98, -R * 0.05); ctx.lineTo(s * R * 0.78, -R * 0.02); ctx.moveTo(s * R * 0.96, R * 0.15); ctx.lineTo(s * R * 0.8, R * 0.15); ctx.stroke(); }
  // focinho
  ctx.fillStyle = WHITE; ctx.beginPath(); ctx.ellipse(-R * 0.2, R * 0.38, R * 0.32, R * 0.26, 0, 0, 2 * PI); ctx.ellipse(R * 0.2, R * 0.38, R * 0.32, R * 0.26, 0, 0, 2 * PI); ctx.fill();
  // bochechas
  if (e !== 'angry') { ctx.fillStyle = 'rgba(255,110,140,0.45)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * R * 0.62, R * 0.28, R * 0.13, R * 0.08, 0, 0, 2 * PI); ctx.fill(); } }
  // olhos
  const [lx, ly] = o.look || [0, 0];
  const blink = (t * 1.1 + (o.ph || 0)) % 3.7 < 0.1 && !['happy', 'laugh', 'shock'].includes(e);
  for (const s of [-1, 1]) {
    const ex = s * R * 0.36, ey = -R * 0.12;
    if (e === 'happy' || e === 'laugh') { ctx.strokeStyle = OUT; ctx.lineWidth = 16 * k; ctx.beginPath(); ctx.arc(ex, ey + R * 0.06, R * 0.14, PI * 1.12, PI * 1.88); ctx.stroke(); continue; }
    if (e === 'love') { ctx.fillStyle = '#ff3b5c'; ctx.save(); ctx.translate(ex, ey); const hs = R * 0.0055 * (1 + 0.1 * Math.sin(t * 10)); ctx.scale(hs, hs); ctx.beginPath(); ctx.moveTo(0, 30); ctx.bezierCurveTo(-50, -10, -25, -45, 0, -20); ctx.bezierCurveTo(25, -45, 50, -10, 0, 30); ctx.fill(); ctx.restore(); continue; }
    const rx = R * (e === 'shock' ? 0.21 : 0.19), ry = R * (e === 'shock' ? 0.25 : 0.23) * (blink ? 0.08 : 1);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = OUT; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 2 * PI); ctx.fill(); ctx.stroke();
    if (!blink) {
      const pr = R * (e === 'shock' ? 0.055 : e === 'smug' ? 0.09 : 0.12);
      const px = ex + lx * R * 0.06, py = ey + ly * R * 0.06 + (e === 'smug' ? R * 0.06 : 0);
      ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(px, py, pr, 0, 2 * PI); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.4, pr * 0.35, 0, 2 * PI); ctx.fill();
      if (e === 'smug') { ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(ex, ey - ry * 0.55, rx * 1.1, ry * 0.55, 0, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.moveTo(ex - rx, ey - ry * 0.05); ctx.lineTo(ex + rx, ey - ry * 0.05); ctx.stroke(); }
    }
    // sobrancelhas
    ctx.strokeStyle = OUT; ctx.lineWidth = 14 * k;
    if (e === 'angry') { ctx.beginPath(); ctx.moveTo(ex - s * R * 0.2, ey - R * 0.36); ctx.lineTo(ex + s * R * 0.12, ey - R * 0.24); ctx.stroke(); }
    if (e === 'worried' || e === 'sad' || e === 'cry') { ctx.beginPath(); ctx.moveTo(ex - s * R * 0.16, ey - R * 0.28); ctx.lineTo(ex + s * R * 0.14, ey - R * 0.38); ctx.stroke(); }
    if (e === 'shock') { ctx.beginPath(); ctx.arc(ex, ey - R * 0.2, R * 0.16, PI * 1.2, PI * 1.8); ctx.stroke(); }
  }
  // nariz
  ctx.fillStyle = '#ff6f8e'; ctx.strokeStyle = OUT; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.moveTo(-R * 0.07, R * 0.2); ctx.lineTo(R * 0.07, R * 0.2); ctx.lineTo(0, R * 0.29); ctx.closePath(); ctx.fill(); ctx.stroke();
  // bigodes
  ctx.strokeStyle = OUT; ctx.lineWidth = 5 * k;
  for (const s of [-1, 1]) for (const a of [-0.12, 0.02, 0.16]) { ctx.beginPath(); ctx.moveTo(s * R * 0.48, R * 0.36 + a * R * 0.3); ctx.lineTo(s * R * 1.05, R * 0.3 + a * R * 1.1); ctx.stroke(); }
  // boca
  const op = o.talk ? talkOpen(t) : 0;
  ctx.strokeStyle = OUT; ctx.lineWidth = 9 * k; ctx.fillStyle = '#7a1630';
  const my = R * 0.4;
  if (e === 'shock') { const h = R * (0.16 + 0.08 * op); ctx.beginPath(); ctx.ellipse(0, my + h * 0.6, R * 0.12, h, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
  else if (e === 'laugh' || (e === 'happy' && op > 0.15)) { const h = R * (0.14 + 0.12 * Math.max(op, e === 'laugh' ? 0.6 + 0.4 * Math.abs(Math.sin(t * 14)) : 0)); ctx.beginPath(); ctx.moveTo(-R * 0.2, my); ctx.quadraticCurveTo(0, my + h * 2, R * 0.2, my); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff6f8e'; ctx.beginPath(); ctx.ellipse(0, my + h * 0.9, R * 0.09, h * 0.35, 0, 0, 2 * PI); ctx.fill(); }
  else if (op > 0.08) { const h = R * 0.05 + R * 0.17 * op; ctx.beginPath(); ctx.ellipse(0, my + h * 0.5, R * (0.1 + 0.05 * op), h, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
  else if (e === 'sad' || e === 'worried' || e === 'cry') { ctx.beginPath(); ctx.arc(0, my + R * 0.16, R * 0.12, PI * 1.15, PI * 1.85); ctx.stroke(); }
  else if (e === 'smug') { ctx.beginPath(); ctx.moveTo(-R * 0.12, my + 4); ctx.quadraticCurveTo(R * 0.05, my + R * 0.08, R * 0.18, my - R * 0.04); ctx.stroke(); }
  else if (e === 'angry') { ctx.beginPath(); ctx.moveTo(-R * 0.14, my + R * 0.06); ctx.lineTo(R * 0.14, my + R * 0.06); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-R * 0.08, my - 2, R * 0.08, 0.15 * PI, 0.95 * PI); ctx.arc(R * 0.08, my - 2, R * 0.08, 0.05 * PI, 0.85 * PI); ctx.stroke(); }
  // lágrimas / suor
  if (e === 'cry') { ctx.fillStyle = '#7fd3ff'; for (const s of [-1, 1]) { const dy = (t * 300 + (s > 0 ? 60 : 0)) % (R * 0.8); ctx.beginPath(); ctx.ellipse(s * R * 0.36, R * 0.05 + dy, R * 0.05, R * 0.08, 0, 0, 2 * PI); ctx.fill(); } }
  if (e === 'worried' || e === 'shock') { ctx.fillStyle = '#8fdcff'; const dy = (t * 90) % (R * 0.3); ctx.beginPath(); ctx.moveTo(R * 0.78, -R * 0.5 + dy); ctx.quadraticCurveTo(R * 0.9, -R * 0.3 + dy, R * 0.78, -R * 0.24 + dy); ctx.quadraticCurveTo(R * 0.66, -R * 0.3 + dy, R * 0.78, -R * 0.5 + dy); ctx.fill(); }
  // ---- acessórios de cabeça (identidade de cada gato) ----
  if (o.tuft) { ctx.fillStyle = o.tuft; ctx.strokeStyle = OUT; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.ellipse(0, -R * 0.92, R * 0.3, R * 0.2, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -R * 1.08, R * 0.18, R * 0.14, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
  if (o.glasses) { ctx.strokeStyle = o.glasses; ctx.lineWidth = 12 * k; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.36, -R * 0.12, R * 0.27, 0, 2 * PI); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.1, -R * 0.15); ctx.quadraticCurveTo(0, -R * 0.22, R * 0.1, -R * 0.15); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * R * 0.36, -R * 0.12, R * 0.25, 0, 2 * PI); ctx.fill(); } }
  if (o.cap) { ctx.fillStyle = o.cap; ctx.strokeStyle = OUT; ctx.lineWidth = 10 * k; ctx.beginPath(); ctx.ellipse(0, -R * 0.55, R * 0.82, R * 0.42, 0, PI, 2 * PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(o.capBack ? -R * 0.75 : R * 0.6, -R * 0.55, R * 0.48, R * 0.12, o.capBack ? 0.2 : -0.1, 0, 2 * PI); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -R * 0.78, R * 0.09, 0, 2 * PI); ctx.fill(); }
  if (o.headphones) { ctx.strokeStyle = '#222'; ctx.lineWidth = 22 * k; ctx.beginPath(); ctx.arc(0, -R * 0.1, R * 1.0, PI * 1.1, PI * 1.9); ctx.stroke(); ctx.fillStyle = o.headphones; ctx.strokeStyle = OUT; ctx.lineWidth = 8 * k; for (const s of [-1, 1]) { rrect(s * R * 0.98 - R * 0.13, -R * 0.25, R * 0.26, R * 0.42, R * 0.1); ctx.fill(); ctx.stroke(); } }
  if (o.bow) { ctx.fillStyle = o.bow; ctx.strokeStyle = OUT; ctx.lineWidth = 7 * k; ctx.save(); ctx.translate(R * 0.55, -R * 0.75); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-R * 0.22, -R * 0.13); ctx.lineTo(-R * 0.22, R * 0.13); ctx.closePath(); ctx.moveTo(0, 0); ctx.lineTo(R * 0.22, -R * 0.13); ctx.lineTo(R * 0.22, R * 0.13); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if (o.hat) o.hat(t, k, R);
  ctx.restore();
}
// fundos para os closes do mascote
function catBg(t, mood = 'blue') {
  if (typeof ROOMS !== 'undefined' && ROOMS[mood]) return roomBg(t, mood);
  const pal = { blue: ['#3a8be0', '#123a73'], red: ['#ff5a4a', '#6b0d0d'], yellow: ['#ffd84a', '#c27a00'], green: ['#3cc46a', '#0b4a24'], purple: ['#8b5cf6', '#2a0f6b'], dark: ['#334155', '#0b1220'], orange: ['#ffa53a', '#8a3a00'] }[mood] || ['#3a8be0', '#123a73'];
  burst(t, pal[0], pal[1], W / 2, H * 0.4);
}
// close do mascote: o rosto ocupa ~40-48% da altura
function catClose(t, st, o = {}) {
  catBg(t, o.bg || 'blue');
  const R = o.R || (o.extreme ? 560 : 430);
  const push = 1 + 0.04 * clamp(st / 1.2);
  cat(W / 2 + (o.dx || 0), (o.y || 860) * 1, R * push, { talk: true, ...o }, t);
}
// plano médio: corpo inteiro + objeto/cenário
function catMedium(t, st, o = {}) {
  catBg(t, o.bg || 'blue');
  cat(W / 2 + (o.dx || 0), o.y || 640, o.R || 250, { talk: true, body: true, ...o }, t);
}

// ---------- PAINEL DE COMENTÁRIO (fim do vídeo) ----------
const FAKE_USERS = ['@joao.mapas', '@ana_curiosa', '@pedrinho_fut', '@lu.viagens', '@rafa_geo', '@bia.sz', '@tiagao10', '@mari.curte'];
function commentPanel(t, st, o) {
  const word = o.word.toUpperCase();
  catBg(t, o.bg || 'purple');
  // gato espiando em cima, olhando para o celular
  const pe = st > o.typeAt + word.length * 0.09 + 0.2 ? 'laugh' : 'happy';
  if (o.peek) o.peek(t, st, pe); else cat(W / 2, 330, 230, { expr: pe, talk: true, look: [0, 1] }, t);
  const up = eOut(prog(st, 0, 0.35));
  const py = lerp(H, 600, up);
  ctx.save(); ctx.translate(0, py - 600);
  // celular
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(70, 610, W - 140, 1300, 50); ctx.fill();
  ctx.fillStyle = '#16181d'; rrect(60, 600, W - 120, 1300, 50); ctx.fill();
  ctx.fillStyle = '#fff'; rrect(80, 620, W - 160, 1260, 40); ctx.fill();
  txt('Comentários', 130, 680, 46, { align: 'left', font: 'Mont', weight: 900, fill: '#111', stroke: false, shadow: false });
  txt((o.count || '12,4 mil'), 470, 682, 40, { align: 'left', font: 'Mont', weight: 800, fill: '#888', stroke: false, shadow: false });
  // lista: comentários com a palavra caindo
  const posted = st > o.typeAt + word.length * 0.09 + 0.15;
  const list = [];
  if (posted) list.push({ u: CANAL, w: word, me: true, at: o.typeAt + word.length * 0.09 + 0.15 });
  for (let i = 0; i < 6; i++) list.push({ u: FAKE_USERS[i], w: i % 2 ? word + ' 🔥'.replace(' 🔥', '!!') : word, at: o.typeAt + word.length * 0.09 + 0.45 + i * 0.16 });
  let yy = 760;
  for (const c of list) {
    if (st < c.at) continue;
    const a = eBack(prog(st, c.at, 0.25));
    ctx.save(); ctx.translate(130, yy); ctx.scale(a, a);
    ctx.fillStyle = c.me ? '#f59a3c' : ['#2d8ee0', '#27b04a', '#e5262c', '#8b5cf6', '#ffb11f', '#14b8a6'][list.indexOf(c) % 6]; ctx.beginPath(); ctx.arc(30, 30, 30, 0, 2 * PI); ctx.fill();
    txt(c.u, 80, 12, 30, { align: 'left', font: 'Mont', weight: 800, fill: '#777', stroke: false, shadow: false });
    if (c.me) { ctx.fillStyle = '#fff3c4'; rrect(70, 30, measure(c.w, 54) + 30, 66, 12); ctx.fill(); }
    txt(c.w, 85, 64, 54, { align: 'left', fill: c.me ? '#e5262c' : '#111', stroke: false, shadow: false });
    ctx.restore(); yy += 112;
  }
  // campo de digitação + teclado
  const typed = word.slice(0, Math.max(0, Math.floor((st - o.typeAt) / 0.09) + 1)).slice(0, st >= o.typeAt ? word.length : 0);
  ctx.fillStyle = '#f1f2f4'; rrect(110, 1440, W - 220, 90, 45); ctx.fill();
  txt(posted ? 'Adicione um comentário...' : (typed || 'Adicione um comentário...') + (!posted && st > o.typeAt && Math.floor(t * 4) % 2 ? '|' : ''), 150, 1486, typed && !posted ? 48 : 36, { align: 'left', font: typed && !posted ? 'Anton' : 'Mont', weight: 800, fill: typed && !posted ? '#111' : '#999', stroke: false, shadow: false });
  ctx.fillStyle = '#d5d8de'; rrect(80, 1560, W - 160, 320, 20); ctx.fill();
  const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  rows.forEach((r, ri) => [...r].forEach((ch, ci) => {
    const kx = 110 + ci * 86 + ri * 40, ky = 1580 + ri * 95;
    const hot = !posted && typed && ch === typed[typed.length - 1] && (st - o.typeAt) % 0.09 < 0.07;
    ctx.fillStyle = hot ? '#ffd21f' : '#fff'; rrect(kx, ky, 76, 80, 10); ctx.fill();
    txt(ch, kx + 38, ky + 42, 40, { font: 'Mont', weight: 800, fill: '#222', stroke: false, shadow: false });
  }));
  ctx.restore();
  // pata digitando
  if (!posted && st > o.typeAt - 0.2) {
    const ch = typed[typed.length - 1] || 'Q'; let kx = W / 2, ky = 1650;
    rows.forEach((r, ri) => { const ci = r.indexOf(ch); if (ci >= 0) { kx = 110 + ci * 86 + ri * 40 + 38; ky = 1580 + ri * 95 + 40; } });
    const tap = (st - o.typeAt) % 0.09 < 0.04 ? 14 : 0;
    ctx.save(); ctx.translate(kx + 30, ky + 120 + tap); ctx.rotate(-0.35);
    ctx.fillStyle = '#4a2208'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 90, 0, 0, 2 * PI); ctx.fill();
    ctx.fillStyle = '#f59a3c'; ctx.beginPath(); ctx.ellipse(0, 0, 62, 82, 0, 0, 2 * PI); ctx.fill(); ctx.fillRect(-55, 0, 110, 400);
    ctx.fillStyle = '#ff9db0'; ctx.beginPath(); ctx.arc(0, -55, 18, 0, 2 * PI); ctx.fill(); for (const dx of [-35, 0, 35]) { ctx.beginPath(); ctx.arc(dx, -88, 12, 0, 2 * PI); ctx.fill(); }
    ctx.restore();
  }
  // chamada
  if (posted) boxTitle(`COMENTA "${word}"`, W / 2, 560, 84, '#ffd21f', st, o.typeAt + word.length * 0.09 + 0.3, { fg: '#1a1a1a' });
}

// ---------- SISTEMA DE PLANOS ----------
let VIDEO, SHOTS = [], CAPTION_Y = 1235, CAPTION_ON = true;
function resolveAt(k, at) {
  const sc = TIM.scenes[k];
  if (at == null) return sc.t0;
  if (typeof at === 'number') return sc.t0 + at;
  if (typeof at === 'string') return wt(k, at);
  if (at.w) return wt(k, at.w, at.n || 1) + (at.d || 0);
  return sc.t0;
}
function buildShots() {
  SHOTS = [];
  VIDEO.scenes.forEach((scene, k) => {
    if (!TIM.scenes[k]) return;
    scene.shots.forEach((sh) => SHOTS.push({ ...sh, k, t0: resolveAt(k, sh.at) }));
  });
  SHOTS.sort((a, b) => a.t0 - b.t0);
  SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : TIM.total; });
  // autoSplit: plano longo vira cortes de "punch-in" (reenquadra alternando zoom; animação continua)
  if (VIDEO.autoSplit) {
    const max = VIDEO.autoSplit, out = [];
    for (const s of SHOTS) {
      const d = s.t1 - s.t0; out.push(s);
      if (s.noSplit || d <= max * 1.45) continue;
      const n = Math.ceil(d / max), step = d / n; s.t1 = s.t0 + step;
      for (let j = 1; j < n; j++) {
        const off = step * j, z = j % 2 ? 1.16 : 1.0, dx = j % 2 ? 0 : (j % 4 ? 30 : -30);
        out.push({ ...s, at: undefined, t0: s.t0 + off, t1: s.t0 + off + step, tr: 'cut', cues: [], sfx: false, punch: true,
          draw: (t, st, ss) => { ctx.translate(W / 2 + dx, H * 0.4); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.4); s.draw(t, st + off, ss); } });
      }
    }
    SHOTS = out;
  }
  // efeitos: corte = whoosh suave (alternando), close = pop; e cues de cada plano
  SHOTS.forEach((s, i) => {
    if (i > 0 && s.sfx !== false) { if (s.tr === 'whip' || s.tr === 'zoom') ev(s.t0 - 0.13, 'swoosh', 0.55); else ev(s.t0, s.sfx || (s.face ? 'pop' : 'whoosh'), s.face ? 0.2 : 0.16); }
    (s.cues || []).forEach(([at, snd, v]) => ev(typeof at === 'number' ? s.t0 + at : resolveAt(s.k, at), snd, v ?? 0.5));
  });
}
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) { if (x.t0 <= t) s = x; else break; } return s; }
function drawShot(s, t) {
  const st = t - s.t0;
  ctx.save();
  // micro "zoom de repente" nos cortes secos + leve empurrão contínuo (transições suaves não usam punch)
  const punch = s.punch === false || (s.tr && s.tr !== 'cut') ? 0 : 0.035 * (1 - eOut(prog(st, 0, 0.25)));
  const push = (s.push ?? 0.03) * clamp(st / Math.max(0.3, s.t1 - s.t0));
  const z = 1 + punch + push;
  ctx.translate(W / 2, H * 0.45); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.45);
  s.draw(t, st, s);
  ctx.restore();
}

// ================= TRANSIÇÕES (whip com motion blur, zoom-blur) =================
const OFF = {}; function off(name) { if (!OFF[name]) { const c = document.createElement('canvas'); c.width = W; c.height = H; OFF[name] = c; } return OFF[name]; }
function renderInto(name, fn) { const c = off(name), prev = ctx; ctx = c.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H); fn(); ctx = prev; return c; }
const TD = 0.26;
function transitionAt(t) {
  for (let i = 1; i < SHOTS.length; i++) { const n = SHOTS[i]; if (!n.tr || n.tr === 'cut') continue; const a = n.t0 - TD / 2; if (t >= a && t < a + TD) return { a: SHOTS[i - 1], b: n, p: (t - a) / TD }; }
  return null;
}
function drawTransition(tr, t) {
  const A = renderInto('A', () => drawShot(tr.a, Math.min(t, tr.b.t0 - 1e-4)));
  const B = renderInto('B', () => drawShot(tr.b, Math.max(t, tr.b.t0)));
  const p = eIO(tr.p), kind = tr.b.tr, dir = tr.b.dir || 1;
  if (kind === 'whip') {
    const speed = Math.sin(PI * tr.p); const N = 6, spread = 160 * speed;
    for (const [img, base] of [[A, -p * W * dir], [B, (1 - p) * W * dir]]) for (let k = 0; k < N; k++) { ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(img, base + (k / (N - 1) - 0.5) * spread * dir, 0); }
    ctx.globalAlpha = 1;
  } else if (kind === 'zoom') {
    const speed = Math.sin(PI * tr.p); const N = 6;
    const drawZ = (img, z, al) => { for (let k = 0; k < N; k++) { const zz = z * (1 + (k / (N - 1)) * 0.12 * speed); ctx.globalAlpha = al / (k + 1); ctx.drawImage(img, W / 2 - (W * zz) / 2, H * 0.45 - (H * zz) / 2, W * zz, H * zz); } };
    drawZ(A, 1 + 0.6 * p, 1); drawZ(B, 0.7 + 0.3 * p, clamp(p * 1.6)); ctx.globalAlpha = 1;
  } else if (kind === 'flash') {
    ctx.drawImage(tr.p < 0.5 ? A : B, 0, 0); ctx.fillStyle = `rgba(255,255,255,${0.9 * Math.sin(PI * tr.p)})`; ctx.fillRect(0, 0, W, H);
  } else ctx.drawImage(tr.p < 0.5 ? A : B, 0, 0);
}
// cena (sem legenda/overlays) num tempo t
function drawScene(t) {
  const tr = transitionAt(t);
  if (tr) drawTransition(tr, t); else drawShot(shotAt(t), t);
}

// ================= FRAME =================
function drawFrame(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
  const s = shotAt(t);
  CAPTION_Y = s.capY ?? VIDEO.capY ?? 1235; CAPTION_ON = s.caption !== false;
  // motion blur: média de sub-quadros dentro do "obturador" (meio quadro)
  const MB = VIDEO.motionBlur ?? 3, FPSR = VIDEO.fps || 60;
  if (MB > 1) {
    const acc = renderInto('ACC', () => {});
    const actx = acc.getContext('2d');
    for (let k = 0; k < MB; k++) { const tk = t + (k / MB) * (0.5 / FPSR); const fr = renderInto('SUB', () => drawScene(tk)); actx.globalAlpha = 1 / (k + 1); actx.drawImage(fr, 0, 0); }
    actx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  } else drawScene(t);
  // flash branco curto em cortes marcados
  if (s.flash && t - s.t0 < 0.12) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - (t - s.t0) / 0.12)})`; ctx.fillRect(0, 0, W, H); }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (CAPTION_ON) (VIDEO.captionFn || caption)(t, CAPTION_Y);
  if (VIDEO.stageTag) { const st = VIDEO.stageTag(t); if (st) stageTag(t, st.i, st.t0); }
  watermark();
  // LOOP: os últimos quadros se fundem no quadro 0
  const L = VIDEO.loop ?? 0.35;
  if (L > 0 && t > TIM.total - L) {
    const a = eIO(prog(t, TIM.total - L, L));
    ctx.save(); ctx.globalAlpha = a; ctx.setTransform(1, 0, 0, 1, 0, 0); drawShot(SHOTS[0], SHOTS[0].t0 + 0.0001); ctx.restore();
  }
}

window.MOTOR = {
  ready: (async () => {
    const proj = new URLSearchParams(location.search).get('proj');
    await new Promise((r) => { const s = document.createElement('script'); s.src = `projetos/${proj}/video.js`; s.onload = r; s.onerror = () => { console.error('video.js não encontrado'); r(); }; document.body.appendChild(s); });
    VIDEO = window.VIDEO; CANAL = VIDEO.canal || CANAL; if (VIDEO.stages) STAGES = VIDEO.stages;
    const [g, tm, en] = await Promise.all([fetch('kit/geo/geo.json').then((r) => r.json()).catch(() => ({ paises: {} })), fetch(`projetos/${proj}/timing.json`).then((r) => r.json()), fetch(`projetos/${proj}/envelope.json`).then((r) => r.json()).catch(() => ({ fps: 60, v: [] }))]);
    GEO = g; TIM = tm; ENV = en.v; ENV_FPS = en.fps;
    for (const k in GEO.paises) PATH[k] = buildPath(GEO.paises[k].poly);
    await Promise.all((VIDEO.flags || []).map((k) => loadImg(k, `kit/bandeiras/paises/${k}.webp`)));
    await Promise.all((VIDEO.stateFlags || []).map((k) => loadImg('UF_' + k, `kit/bandeiras/estados/${k}.webp`)));
    await document.fonts.load('100px Anton'); await document.fonts.load('900 40px Mont'); await document.fonts.load('800 40px Mont'); await document.fonts.load('100px AntonX');
    buildChunks();
    if (VIDEO.setup) VIDEO.setup();
    buildShots(); EVENTS.sort((x, y) => x[0] - y[0]);
    return { total: TIM.total, events: EVENTS, shots: SHOTS.map((s) => ({ t0: s.t0, t1: s.t1, face: !!s.face, react: !!s.react, k: s.k })), frame0Face: !!SHOTS[0].face };
  })(),
  draw: drawFrame,
};
