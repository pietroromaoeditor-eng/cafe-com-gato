// ================= MOTOR 2D — "E se o Brasil sumisse?" (estilo cartoon vetorial) =================
const cv = document.getElementById('c'); let ctx = cv.getContext('2d');
const W = 1080, H = 1920, PI = Math.PI;
let CANAL = '@cafecomgato';

// ---------- util ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, d) => clamp((t - a) / d);
const eOut = (x) => 1 - Math.pow(1 - x, 3);
const eIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const eBack = (x) => { const c1 = 2.0, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const pop = (t, a, d = 0.32) => (t < a ? 0 : eBack(prog(t, a, d)));
const fadeIn = (t, a, d = 0.2) => eOut(prog(t, a, d));
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- assets ----------
const IMG = {};
function loadImg(k, src) { return new Promise((r) => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = () => r(); i.src = src; }); }
let GEO, TIM;
const PATH = {}, BBOX = {};
function mercDeg(lat) { lat = clamp(lat, -85, 85); return (Math.log(Math.tan(PI / 4 + (lat * PI) / 360)) * 180) / PI; }
function buildPath(polys) {
  const p = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const poly of polys) for (const ring of poly) {
    ring.forEach(([lo, la], i) => { const y = -mercDeg(la); i ? p.lineTo(lo, y) : p.moveTo(lo, y); x0 = Math.min(x0, lo); x1 = Math.max(x1, lo); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    p.closePath();
  }
  return { p, b: [x0, y0, x1, y1] };
}
function ringPath(ring) { return buildPath([[ring]]); }

// ---------- câmera do mapa ----------
// cam = {lon, lat, s} s = pixels por grau
let CAM = { lon: -55, lat: -15, s: 20 };
function camT() { const cy = -mercDeg(CAM.lat); return [CAM.s, 0, 0, CAM.s, W / 2 - CAM.lon * CAM.s, H / 2 - cy * CAM.s]; }
function proj(lon, lat) { return [W / 2 + (lon - CAM.lon) * CAM.s, H / 2 + (-mercDeg(lat) + mercDeg(CAM.lat)) * CAM.s]; }
function camMix(a, b, x) { return { lon: lerp(a.lon, b.lon, x), lat: lerp(a.lat, b.lat, x), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), x)) }; }

const C = { ocean1: '#2a63a6', ocean2: '#163e74', land: '#a9c77c', landDark: '#7e9d5a', border: 'rgba(60,85,40,0.75)', water: '#2f71b8' };

function drawOcean(t) {
  const g = ctx.createRadialGradient(W / 2, H * 0.42, 100, W / 2, H * 0.5, H * 0.75);
  g.addColorStop(0, C.ocean1); g.addColorStop(1, C.ocean2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // grade sutil
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.045)'; ctx.lineWidth = 2;
  const step = 90, off = (t * 6) % step;
  for (let x = -step + off; x < W + step; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = -step + off; y < H + step; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function drawLands(skip = []) {
  ctx.save(); ctx.setTransform(...camT());
  ctx.fillStyle = C.land; ctx.strokeStyle = C.border; ctx.lineWidth = 1.6 / CAM.s; ctx.lineJoin = 'round';
  for (const k in PATH) { if (k === 'AQ' || skip.includes(k) || k.startsWith('_')) continue; ctx.fill(PATH[k].p); }
  for (const k in PATH) { if (k === 'AQ' || skip.includes(k) || k.startsWith('_')) continue; ctx.stroke(PATH[k].p); }
  ctx.restore();
  // sombra interna da costa (dá relevo "cartoon")
}
function screenBox(k) { const [x0, y0, x1, y1] = PATH[k].b; const T = camT(); return [x0 * T[0] + T[4], y0 * T[3] + T[5], x1 * T[0] + T[4], y1 * T[3] + T[5]]; }
function fillFlag(k, img, alpha = 1, extra = 1) {
  if (!img) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.setTransform(...camT()); ctx.clip(PATH[k].p); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const [x0, y0, x1, y1] = screenBox(k); const bw = x1 - x0, bh = y1 - y0, fa = img.width / img.height;
  let fw, fh; if (bw / bh > fa) { fw = bw; fh = bw / fa; } else { fh = bh; fw = bh * fa; }
  fw *= extra; fh *= extra;
  ctx.drawImage(img, (x0 + x1) / 2 - fw / 2, (y0 + y1) / 2 - fh / 2, fw, fh);
  ctx.restore();
}
function fillColor(k, col, alpha = 1) { ctx.save(); ctx.globalAlpha = alpha; ctx.setTransform(...camT()); ctx.fillStyle = col; ctx.fill(PATH[k].p); ctx.restore(); }
function glow(k, col = '#7ff9ff', w = 7, blur = 28, alpha = 1, dash = null) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.setTransform(...camT()); ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash.map((d) => d / CAM.s));
  ctx.shadowColor = col; ctx.shadowBlur = blur; ctx.strokeStyle = col; ctx.lineWidth = (w + 5) / CAM.s; ctx.stroke(PATH[k].p);
  ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = w / CAM.s; ctx.stroke(PATH[k].p);
  ctx.restore();
}
function liftShadow(k, h = 14) { ctx.save(); ctx.setTransform(1, 0, 0, 1, h * 0.4, h); ctx.transform(...camT()); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill(PATH[k].p); ctx.restore(); }
// país "levantado": sombra + bandeira + contorno neon, com escala de entrada
function raised(k, img, t0, t, col = '#7ff9ff', opts = {}) {
  const a = pop(t, t0, 0.38); if (a <= 0) return;
  const [x0, y0, x1, y1] = screenBox(k); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const pulse = 1 + 0.012 * Math.sin(t * 5);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(a * pulse, a * pulse); ctx.translate(-cx, -cy - 10 * a);
  liftShadow(k, 16);
  if (img) fillFlag(k, img); else fillColor(k, opts.fill || '#e33');
  glow(k, col, opts.w || 7, 30);
  ctx.restore();
}
// Brasil "sumido": água + ondas + contorno tracejado
function waterHole(k, t, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.setTransform(...camT()); ctx.clip(PATH[k].p); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const [x0, y0, x1, y1] = screenBox(k);
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#3a86d4'); g.addColorStop(1, '#245ea8');
  ctx.fillStyle = g; ctx.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const sp = 46;
  for (let y = y0 + 10; y < y1; y += sp) {
    for (let x = x0 - 40; x < x1 + 40; x += 120) {
      const o = ((t * 40 + (y / sp) * 37) % 120);
      ctx.beginPath(); const xx = x + o; ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + 15, y - 9, xx + 30, y); ctx.quadraticCurveTo(xx + 45, y + 9, xx + 60, y); ctx.stroke();
    }
  }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; glow(k, '#bfe9ff', 4, 14, 0.9, [18, 14]); ctx.restore();
}

// ---------- texto ----------
function txt(s, x, y, size, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || ''} ${size}px ${o.font || 'Anton, AntonX'}`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
  if (o.sc != null) { ctx.translate(x, y); ctx.scale(o.sc, o.sc); x = 0; y = 0; }
  ctx.globalAlpha = o.alpha ?? 1;
  ctx.lineJoin = 'round';
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(s, x + 5, y + 7); }
  if (o.stroke !== false) { ctx.strokeStyle = o.strokeCol || '#111'; ctx.lineWidth = o.sw ?? size * 0.16; ctx.strokeText(s, x, y); }
  ctx.fillStyle = o.fill || '#fff'; ctx.fillText(s, x, y);
  ctx.restore();
}
function measure(s, size, font = 'Anton, AntonX') { ctx.save(); ctx.font = `${size}px ${font}`; const w = ctx.measureText(s).width; ctx.restore(); return w; }
// texto multicolorido: partes [[texto, cor], ...]
function txtParts(parts, x, y, size, o = {}) {
  const sp = measure(' ', size);
  const ws = parts.map(([s]) => measure(s, size));
  const tot = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  ctx.save(); ctx.translate(x, y); if (o.sc != null) ctx.scale(o.sc, o.sc); if (o.rot) ctx.rotate(o.rot);
  let cx = -tot / 2;
  parts.forEach(([s, col], i) => { txt(s, cx + ws[i] / 2, 0, size, { ...o, sc: null, rot: null, fill: col }); cx += ws[i] + sp; });
  ctx.restore();
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// caixa de título estilo "DIA 1" (fundo colorido, borda escura)
function boxTitle(s, x, y, size, bg, t, t0, o = {}) {
  const a = pop(t, t0, 0.34); if (a <= 0) return;
  const acc = /[ÃÕÂÊÔÁÉÍÓÚÀÇ]/.test(s); const w = measure(s, size) + size * 0.9, h = size * (acc ? 1.55 : 1.32);
  ctx.save(); ctx.translate(x, y); ctx.scale(a, a); if (o.rot) ctx.rotate(o.rot);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(-w / 2 + 6, -h / 2 + 9, w, h, 18); ctx.fill();
  ctx.fillStyle = '#10241a'; rrect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 22); ctx.fill();
  ctx.fillStyle = bg; rrect(-w / 2, -h / 2, w, h, 16); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rrect(-w / 2 + 8, -h / 2 + 6, w - 16, h * 0.32, 10); ctx.fill();
  const dark = o.fg && o.fg !== '#fff';
  txt(s, 0, 2 + (acc ? size * 0.08 : 0), size, { fill: o.fg || '#fff', sw: size * 0.12, shadow: false, stroke: !dark });
  ctx.restore();
}
// carimbo inclinado ("SUMIU!", "ESGOTADO")
function stamp(s, x, y, size, t, t0, col = '#e5262c', rot = -0.12) {
  if (t < t0) return; const p = prog(t, t0, 0.22);
  const sc = lerp(1.9, 1, eOut(p)), al = clamp(p * 3);
  const w = measure(s, size) + size * 0.8, h = size * 1.35;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = al;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(-w / 2 + 6, -h / 2 + 8, w, h, 14); ctx.fill();
  ctx.fillStyle = '#fff'; rrect(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14, 18); ctx.fill();
  ctx.fillStyle = col; rrect(-w / 2, -h / 2, w, h, 12); ctx.fill();
  txt(s, 0, 2, size, { fill: '#fff', stroke: false, shadow: false });
  ctx.restore();
}
// card com contador
function counterCard(x, y, t, t0, val, fmt, sub, o = {}) {
  const a = pop(t, t0, 0.34); if (a <= 0) return;
  const p = eOut(prog(t, t0 + 0.05, o.dur || 0.9));
  const s = fmt(val * p);
  const size = o.size || 150; const w = Math.max(measure(s, size) + 90, o.minW || 420), h = size * 1.05 + (sub ? 70 : 20);
  ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rrect(-w / 2 + 8, -h / 2 + 10, w, h, 28); ctx.fill();
  ctx.fillStyle = o.bg || 'rgba(14,26,48,0.88)'; rrect(-w / 2, -h / 2, w, h, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 4; ctx.stroke();
  txt(s, 0, sub ? -26 : 0, size, { fill: o.col || '#ffd21f', sw: size * 0.1 });
  if (sub) txt(sub, 0, h / 2 - 46, 40, { font: 'Mont', weight: 900, fill: '#fff', sw: 7 });
  ctx.restore();
}
// fundo "explosão" (raios girando + brilhos)
function burst(t, c1, c2, cx = W / 2, cy = H * 0.42) {
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, H * 0.8); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.12); ctx.fillStyle = 'rgba(255,255,255,0.055)';
  const n = 20; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, (i * 2 * PI) / n, ((i + 0.5) * 2 * PI) / n); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, 300 + 10 * Math.sin(t * 2), 0, 2 * PI); ctx.stroke(); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 420, 0, 2 * PI); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 26; i++) { const x = rnd(i) * W, y = rnd(i + 50) * H, tw = 0.5 + 0.5 * Math.sin(t * 3 + i); sparkle(x, y, 8 + 10 * rnd(i + 9), 0.25 + 0.5 * tw); }
}
function sparkle(x, y, r, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); ctx.restore(); }
function shadowEllipse(x, y, rx, ry, a = 0.25) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 2 * PI); ctx.fill(); ctx.restore(); }

// ---------- personagem cartoon ----------
function person(x, y, s, o = {}, t = 0) {
  const skin = o.skin || '#f1c27d', shirt = o.shirt || '#3aa0e8', pants = o.pants || '#2b3a55', hair = o.hair || '#3b2414';
  const bob = (o.bob ?? 1) * Math.sin(t * 6 + (o.ph || 0)) * 4;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  shadowEllipse(0, 6, 70, 14, 0.25);
  // pernas
  ctx.fillStyle = pants; rrect(-34, -150, 30, 150, 10); ctx.fill(); rrect(4, -150, 30, 150, 10); ctx.fill();
  ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.ellipse(-22, -2, 26, 13, 0, 0, 2 * PI); ctx.fill(); ctx.beginPath(); ctx.ellipse(22, -2, 26, 13, 0, 0, 2 * PI); ctx.fill();
  ctx.strokeStyle = '#bbb'; ctx.lineWidth = 3; ctx.stroke();
  // braços
  ctx.strokeStyle = shirt; ctx.lineCap = 'round'; ctx.lineWidth = 26;
  const up = o.arms === 'up', wave = o.arms === 'wave', hold = o.arms === 'hold';
  const sw = Math.sin(t * 9) * 0.25;
  const arm = (side) => {
    ctx.save(); ctx.translate(side * 46, -270);
    let ang = up ? side * (-2.5 + sw * 0.6) : wave && side > 0 ? -2.3 + sw : hold ? side * -0.6 - 0.9 * (side > 0 ? 1 : 0) : side * -0.25;
    if (hold) ang = side < 0 ? 0.9 : -0.9;
    ctx.rotate(ang);
    ctx.strokeStyle = shirt; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 95); ctx.stroke();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0, 108, 17, 0, 2 * PI); ctx.fill();
    ctx.restore();
  };
  arm(-1); arm(1);
  // tronco
  ctx.fillStyle = shirt; rrect(-56, -300, 112, 165, 30); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; rrect(-56, -170, 112, 35, 12); ctx.fill();
  if (o.flag && IMG[o.flag]) { ctx.save(); rrect(-34, -265, 68, 46, 6); ctx.clip(); ctx.drawImage(IMG[o.flag], -34, -265, 68, 46); ctx.restore(); }
  // pescoço/cabeça
  ctx.fillStyle = skin; rrect(-14, -322, 28, 30, 8); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -385, 72, 0, 2 * PI); ctx.fill();
  ctx.beginPath(); ctx.arc(-70, -382, 14, 0, 2 * PI); ctx.arc(70, -382, 14, 0, 2 * PI); ctx.fill();
  // cabelo
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -395, 74, PI * 1.02, PI * 1.98); ctx.quadraticCurveTo(40, -430, 0, -425); ctx.quadraticCurveTo(-40, -430, -73, -400); ctx.fill();
  if (o.cap) { ctx.fillStyle = o.cap; ctx.beginPath(); ctx.arc(0, -405, 74, PI, 2 * PI); ctx.fill(); rrect(-10, -415, 110, 18, 8); ctx.fill(); }
  // olhos
  const mood = o.mood || 'happy';
  const blink = (t * 1.3 + (o.ph || 0)) % 3.2 < 0.12;
  const ey = -392;
  if (mood === 'happy' && !o.openEyes) {
    ctx.strokeStyle = '#222'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-26, ey + 6, 13, PI * 1.1, PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(26, ey + 6, 13, PI * 1.1, PI * 1.9); ctx.stroke();
  } else {
    const r = mood === 'shock' ? 21 : 17;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222'; ctx.lineWidth = 4;
    for (const sx of [-26, 26]) { ctx.beginPath(); ctx.ellipse(sx, ey, r, blink ? 2 : r * 1.12, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
    if (!blink) { ctx.fillStyle = '#222'; for (const sx of [-26, 26]) { ctx.beginPath(); ctx.arc(sx + (o.look || 0), ey + 2, mood === 'shock' ? 8 : 9, 0, 2 * PI); ctx.fill(); } }
    if (mood === 'worried' || mood === 'sad') { ctx.strokeStyle = '#3b2414'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-42, ey - 30); ctx.lineTo(-14, ey - 22); ctx.moveTo(42, ey - 30); ctx.lineTo(14, ey - 22); ctx.stroke(); }
  }
  // boca
  ctx.fillStyle = '#7a1f1f'; ctx.strokeStyle = '#222'; ctx.lineWidth = 5;
  if (mood === 'shock') { ctx.beginPath(); ctx.ellipse(0, -340, 17, 22, 0, 0, 2 * PI); ctx.fill(); ctx.stroke(); }
  else if (mood === 'sad' || mood === 'worried') { ctx.beginPath(); ctx.arc(0, -330, 20, PI * 1.15, PI * 1.85); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(0, -352, 28, 0.1 * PI, 0.9 * PI); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e46a6a'; ctx.beginPath(); ctx.arc(0, -336, 10, PI, 2 * PI); ctx.fill(); }
  if (mood === 'worried') { ctx.fillStyle = '#7fd3ff'; const dy = (t * 40) % 40; ctx.beginPath(); ctx.moveTo(62, -420 + dy); ctx.quadraticCurveTo(76, -396 + dy, 62, -388 + dy); ctx.quadraticCurveTo(48, -396 + dy, 62, -420 + dy); ctx.fill(); }
  // segurando caneca
  if (o.mug) { ctx.save(); ctx.translate(60, -200); mug(0, 0, 0.8, o.mugEmpty); ctx.restore(); }
  ctx.restore();
}

// ---------- ícones/ilustrações ----------
function mug(x, y, s, empty = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#e9edf2'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(62, 10, 30, -PI / 2, PI / 2); ctx.stroke();
  ctx.fillStyle = '#f7f9fb'; rrect(-60, -60, 125, 140, 18); ctx.fill(); ctx.strokeStyle = '#c8d0da'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = empty ? '#d9e1ea' : '#5a3518'; ctx.beginPath(); ctx.ellipse(2, -58, 58, 12, 0, 0, 2 * PI); ctx.fill();
  ctx.restore();
}
function coffeeCup(x, y, s, on, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.fillStyle = on ? '#fff' : '#8b97a8';
  ctx.beginPath(); ctx.ellipse(0, 52, 78, 14, 0, 0, 2 * PI); ctx.fill();
  ctx.strokeStyle = on ? '#fff' : '#8b97a8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(52, 8, 20, -PI / 2, PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-52, -30); ctx.lineTo(52, -30); ctx.lineTo(40, 40); ctx.quadraticCurveTo(0, 54, -40, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = on ? '#6b3b16' : '#5f6b7c'; ctx.beginPath(); ctx.ellipse(0, -30, 52, 10, 0, 0, 2 * PI); ctx.fill();
  if (on) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const sx of [-18, 0, 18]) { ctx.beginPath(); ctx.moveTo(sx, -45); ctx.bezierCurveTo(sx - 12, -62, sx + 12, -74, sx, -92); ctx.stroke(); } }
  ctx.restore();
}
function juiceGlass(x, y, s, fill, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const top = -130, bot = 120;
  ctx.save(); ctx.beginPath(); ctx.moveTo(-62, top); ctx.lineTo(62, top); ctx.lineTo(50, bot); ctx.lineTo(-50, bot); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(-70, top, 140, bot - top);
  const lvl = bot - (bot - top - 18) * fill;
  const g = ctx.createLinearGradient(0, lvl, 0, bot); g.addColorStop(0, on ? '#ffb11f' : '#9aa5b5'); g.addColorStop(1, on ? '#ff7a00' : '#6f7b8c');
  ctx.fillStyle = g; ctx.fillRect(-70, lvl, 140, bot - lvl);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(-44, top + 10, 14, bot - top - 20);
  ctx.restore();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-62, top); ctx.lineTo(-50, bot); ctx.lineTo(50, bot); ctx.lineTo(62, top); ctx.stroke();
  if (on && fill > 0.9) { ctx.fillStyle = '#ff9d0a'; ctx.beginPath(); ctx.arc(52, top, 34, 0, 2 * PI); ctx.fill(); ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(52, top, 24, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = '#ff9d0a'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(52, top); ctx.lineTo(52 + 24 * Math.cos(i * PI / 3), top + 24 * Math.sin(i * PI / 3)); ctx.stroke(); } }
  ctx.restore();
}
function soyGrain(x, y, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = on ? '#f2d16b' : '#7c8798'; ctx.strokeStyle = on ? '#b8902e' : '#5a6576'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 0, 40, 32, 0.3, 0, 2 * PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(-12, -10, 12, 7, 0.3, 0, 2 * PI); ctx.fill();
  ctx.strokeStyle = on ? '#9b7420' : '#4b5566'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(8, -6); ctx.quadraticCurveTo(14, 2, 8, 10); ctx.stroke();
  ctx.restore();
}
function ship(x, y, s, ang = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.rotate(Math.sin(t * 4) * 0.04);
  ctx.fillStyle = '#d63a3a'; ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(90, 0); ctx.lineTo(70, 30); ctx.lineTo(-70, 30); ctx.closePath(); ctx.fill();
  const cols = ['#f2c21a', '#2d8ee0', '#3cb371', '#f26b1d'];
  for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(-62 + i * 20, -26, 18, 24); }
  ctx.fillStyle = '#fff'; ctx.fillRect(56, -42, 24, 42); ctx.fillStyle = '#333'; ctx.fillRect(60, -36, 16, 8);
  ctx.restore();
}
function steak(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#b5332f'; ctx.beginPath(); ctx.moveTo(-90, -20); ctx.bezierCurveTo(-90, -80, 40, -90, 80, -40); ctx.bezierCurveTo(110, 0, 70, 70, 0, 60); ctx.bezierCurveTo(-60, 55, -90, 30, -90, -20); ctx.fill();
  ctx.strokeStyle = '#f6e7d7'; ctx.lineWidth = 14; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,210,0.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-50, -20); ctx.quadraticCurveTo(0, -40, 40, -10); ctx.moveTo(-40, 20); ctx.quadraticCurveTo(0, 0, 50, 25); ctx.stroke();
  ctx.fillStyle = '#f6e7d7'; ctx.beginPath(); ctx.arc(20, 10, 16, 0, 2 * PI); ctx.fill();
  ctx.restore();
}
function drumstick(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.6);
  ctx.fillStyle = '#f5ecd8'; rrect(-12, 20, 24, 90, 10); ctx.fill(); ctx.beginPath(); ctx.arc(-14, 112, 16, 0, 2 * PI); ctx.arc(14, 112, 16, 0, 2 * PI); ctx.fill();
  ctx.fillStyle = '#d98a2b'; ctx.beginPath(); ctx.ellipse(0, -30, 62, 75, 0, 0, 2 * PI); ctx.fill();
  ctx.fillStyle = '#efb04f'; ctx.beginPath(); ctx.ellipse(-16, -48, 22, 30, 0, 0, 2 * PI); ctx.fill();
  ctx.restore();
}
function cloud(x, y, s, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(-50, 10, 40, 0, 2 * PI); ctx.arc(0, -15, 55, 0, 2 * PI); ctx.arc(55, 8, 42, 0, 2 * PI); ctx.fill(); rrect(-90, 10, 185, 42, 21); ctx.fill();
  ctx.restore();
}
function rain(x, y, s, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#8fd3ff'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const ox = (i - 3) * 22 * s, oy = ((t * 260 + i * 37) % 90) * s; ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.lineTo(x + ox - 6 * s, y + oy + 22 * s); ctx.stroke(); }
  ctx.restore();
}
function palm(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2) * 0.03);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -60, 0, -120); ctx.stroke();
  ctx.fillStyle = '#2fa84f';
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(0, -120); ctx.rotate(-PI / 2 + (i - 2) * 0.6); ctx.beginPath(); ctx.ellipse(45, 0, 50, 14, 0, 0, 2 * PI); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function umbrella(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = '#eee'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -80); ctx.stroke();
  const cols = ['#ff4d4d', '#fff', '#ff4d4d', '#fff'];
  for (let i = 0; i < 4; i++) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(0, -80); ctx.arc(0, -80, 56, PI + (i * PI) / 4, PI + ((i + 1) * PI) / 4); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function medal(x, y, s, t, label = 'Nº1') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 2.5) * 0.05);
  ctx.fillStyle = '#2d6fd6'; ctx.beginPath(); ctx.moveTo(-40, -150); ctx.lineTo(-10, -60); ctx.lineTo(10, -60); ctx.lineTo(40, -150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e94141'; ctx.beginPath(); ctx.moveTo(-10, -150); ctx.lineTo(0, -60); ctx.lineTo(10, -150); ctx.fill();
  const g = ctx.createRadialGradient(-20, -20, 10, 0, 0, 90); g.addColorStop(0, '#fff1a8'); g.addColorStop(1, '#e0a419');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 86, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = '#b07c0c'; ctx.lineWidth = 8; ctx.stroke();
  txt(label, 0, 4, 62, { fill: '#8a5a00', stroke: false, shadow: false });
  ctx.restore();
}
function flagRect(k, x, y, w, h, r = 10) { if (!IMG[k]) return; ctx.save(); rrect(x, y, w, h, r); ctx.clip(); ctx.drawImage(IMG[k], x, y, w, h); ctx.restore(); ctx.save(); rrect(x, y, w, h, r); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
function warn(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); const p = 1 + 0.08 * Math.sin(t * 12); ctx.scale(s * p, s * p);
  ctx.fillStyle = '#ffd21f'; ctx.strokeStyle = '#111'; ctx.lineWidth = 12; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(100, 80); ctx.lineTo(-100, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
  txt('!', 0, 18, 120, { fill: '#111', stroke: false, shadow: false });
  ctx.restore();
}
function trophy(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, '#d79a12'); g.addColorStop(0.5, '#ffe27a'); g.addColorStop(1, '#c98a0c');
  ctx.fillStyle = g; ctx.strokeStyle = '#8a5d00'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-70, -150); ctx.lineTo(70, -150); ctx.quadraticCurveTo(70, -30, 0, -10); ctx.quadraticCurveTo(-70, -30, -70, -150); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 14; ctx.strokeStyle = '#e0a419'; ctx.beginPath(); ctx.arc(-80, -110, 28, PI * 0.5, PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(80, -110, 28, -PI * 0.5, PI * 0.5); ctx.stroke();
  ctx.fillStyle = g; rrect(-14, -12, 28, 50, 6); ctx.fill(); rrect(-55, 36, 110, 34, 8); ctx.fill(); ctx.strokeStyle = '#8a5d00'; ctx.lineWidth = 5; ctx.stroke();
  sparkle(-40, -120, 18, 0.5 + 0.5 * Math.sin(t * 5));
  ctx.restore();
}
function ball(x, y, r, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * PI); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = r * 0.07; ctx.stroke();
  ctx.fillStyle = '#222'; const pent = (cx, cy, rr) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i * 2 * PI) / 5; ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } ctx.closePath(); ctx.fill(); };
  pent(0, 0, r * 0.32); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i * 2 * PI) / 5; pent(r * 0.78 * Math.cos(a), r * 0.78 * Math.sin(a), r * 0.2); }
  ctx.restore();
}
function hand(x, y, s, press) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.5);
  ctx.fillStyle = '#f1c27d'; ctx.strokeStyle = '#b8864b'; ctx.lineWidth = 5;
  rrect(-22, -10 + press * 10, 44, 150, 22); ctx.fill(); ctx.stroke();
  rrect(-40, 100, 90, 120, 30); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ---------- legenda ----------
let CHUNKS = [];
function buildChunks() {
  CHUNKS = [];
  TIM.scenes.forEach((sc) => {
    let cur = [];
    const flush = () => { if (cur.length) CHUNKS.push({ words: cur, t0: cur[0].t0 }); cur = []; };
    sc.words.forEach((w, i) => {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(' ').length;
      const nextChars = i + 1 < sc.words.length ? chars + 1 + sc.words[i + 1].w.length : 99;
      if (/[.,!?:;]$/.test(w.w) || cur.length >= 3 || nextChars > 17) flush();
    });
    flush();
  });
  CHUNKS.forEach((c, i) => { const nx = CHUNKS[i + 1]; c.t1 = nx ? nx.t0 : TIM.total; });
}
function caption(t, y = 1235) {
  const c = CHUNKS.find((c) => t >= c.t0 - 0.03 && t < c.t1); if (!c) return;
  const a = eOut(prog(t, c.t0 - 0.04, 0.14)); const sc = lerp(0.9, 1, a); y += (1 - a) * 14;
  const size = 104;
  const parts = c.words.map((w) => { const s = w.w.toUpperCase().replace(/[.,:;]$/, ''); const on = t >= w.t0 - 0.05; return [s, w.hl ? '#ffd21f' : on ? '#ffffff' : '#ffffff']; });
  // palavra atual levemente maior? mantemos tudo branco/amarelo como nas referências
  txtParts(parts, W / 2, y, size, { sc, sw: 18, alpha: 0.35 + 0.65 * a });
}

// ---------- estrutura de cenas ----------
const S = []; // {t0,t1,draw(t, lt)}
function wt(k, word, n = 1) { const ws = TIM.scenes[k].words; let c = 0; for (const w of ws) { if (w.w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').startsWith(word.toLowerCase())) { c++; if (c === n) return w.t0; } } console.warn('palavra não achada', k, word); return TIM.scenes[k].t0; }
const EVENTS = []; // [tempo, som, volume]
function ev(t, s, v = 0.5) { EVENTS.push([+t.toFixed(3), s, v]); }

// etapa da linha do tempo
let STAGES = ['DIA 1', 'DIA 2', 'SEMANA 1', 'MÊS 1'];
function stageTag(t, i, t0) {
  const a = fadeIn(t, t0, 0.25); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const s = STAGES[i]; const w = measure(s, 38) + 60 + STAGES.length * 26;
  ctx.fillStyle = 'rgba(10,18,32,0.75)'; rrect(28, 40, w, 62, 31); ctx.fill();
  ctx.fillStyle = '#e5262c'; ctx.beginPath(); ctx.arc(56, 71, 9, 0, 2 * PI); ctx.fill();
  txt(s, 76 + measure(s, 38) / 2, 73, 38, { stroke: false, shadow: false });
  for (let k = 0; k < STAGES.length; k++) { ctx.fillStyle = k <= i ? '#ffd21f' : 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(96 + measure(s, 38) + k * 26, 71, 8, 0, 2 * PI); ctx.fill(); }
  ctx.restore();
}
function watermark() { txt(CANAL, W - 40, H - 330, 34, { align: 'right', font: 'Mont', weight: 800, fill: 'rgba(255,255,255,0.75)', sw: 6, shadow: false }); }

