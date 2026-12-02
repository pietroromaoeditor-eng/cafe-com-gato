// Insere pausas (silêncio) DEPOIS de cenas específicas e estica a cena — para vídeos curtos demais.
//   node pausas.mjs <projeto> k:seg [k:seg ...]     (k = índice da cena, 0-based)
// Depois rode: node align.mjs <projeto>
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const [proj, ...args] = process.argv.slice(2);
const PD = path.join(AQUI, 'projetos', proj);
const tp = JSON.parse(fs.readFileSync(path.join(PD, 'tempos.json'), 'utf8'));
const wav = fs.readFileSync(path.join(PD, 'narracao.wav'));
let off = 12, fmt = null, dataOff = -1, dataLen = 0;
while (off < wav.length) { const id = wav.toString('ascii', off, off + 4), len = wav.readUInt32LE(off + 4); if (id === 'fmt ') fmt = { ch: wav.readUInt16LE(off + 10), sr: wav.readUInt32LE(off + 12), bits: wav.readUInt16LE(off + 22) }; if (id === 'data') { dataOff = off + 8; dataLen = len; break; } off += 8 + len; }
const bps = fmt.ch * fmt.bits / 8, SR = fmt.sr;
const add = Object.fromEntries(args.map((a) => a.split(':').map(Number)));
const pieces = []; let shift = 0, last = 0;
tp.cenas.forEach((c, k) => {
  c.inicio = +(c.inicio + shift).toFixed(3);
  if (add[k]) {
    const endOrig = (c.inicio - shift) + c.dur; const cut = Math.round(endOrig * SR) * bps;
    pieces.push(wav.subarray(dataOff + last, dataOff + Math.min(cut, dataLen))); pieces.push(Buffer.alloc(Math.round(add[k] * SR) * bps)); last = Math.min(cut, dataLen);
    c.dur = +(c.dur + add[k]).toFixed(3); shift += add[k];
  }
});
pieces.push(wav.subarray(dataOff + last, dataOff + dataLen));
const data = Buffer.concat(pieces); const hdr = Buffer.from(wav.subarray(0, dataOff)); hdr.writeUInt32LE(data.length, dataOff - 4); hdr.writeUInt32LE(hdr.length - 8 + data.length, 4);
fs.writeFileSync(path.join(PD, 'narracao.wav'), Buffer.concat([hdr, data]));
tp.total = +(tp.total + shift).toFixed(3); fs.writeFileSync(path.join(PD, 'tempos.json'), JSON.stringify(tp, null, 1));
console.log(`+${shift.toFixed(2)} s → total ${tp.total} s`);
