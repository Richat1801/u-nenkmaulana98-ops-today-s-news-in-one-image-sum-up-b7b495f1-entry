// Today's News in One Image — Sunday 6 December 2026
// Renders a single newspaper-style front page (1024x1024 PNG) to /output/entry.png.
// Fully procedural: own PNG encoder (node:zlib + CRC32), hand-laid 5x7 bitmap
// font, SDF/shape-drawn scenes. No network, no borrowed images, deterministic.
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

// ---------------------------------------------------------------- PNG ------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function encodePNG(w: number, h: number, rgb: Uint8Array): Buffer {
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    raw[y * (1 + w * 3)] = 0; // filter: none
    raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (1 + w * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------- font 5x7 ----
// Each glyph: 7 rows of 5 bits ("#" = on). Hand-designed for this page.
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "11110", "10001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  d: ["00001", "00001", "01111", "10001", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "11110", "10001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["10000", "10000", "11110", "10001", "10001", "11110", "10000"],
  q: ["00000", "00000", "01111", "10001", "10001", "01111", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["00100", "00100", "11111", "00100", "00100", "00100", "00011"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "–": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "—": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "00000", "00000", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "•": ["00000", "00000", "01110", "01110", "01110", "00000", "00000"],
};

// ------------------------------------------------------------ canvas ------
type RGB = [number, number, number];
class Canvas {
  w: number; h: number; buf: Uint8Array;
  constructor(w: number, h: number, bg: RGB) {
    this.w = w; this.h = h;
    this.buf = new Uint8Array(w * h * 3);
    this.fillRect(0, 0, w, h, bg);
  }
  px(x: number, y: number, c: RGB) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.buf[i] = c[0]; this.buf[i + 1] = c[1]; this.buf[i + 2] = c[2];
  }
  fillRect(x: number, y: number, w: number, h: number, c: RGB) {
    const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(this.w, Math.ceil(x + w)), y1 = Math.min(this.h, Math.ceil(y + h));
    for (let yy = y0; yy < y1; yy++)
      for (let xx = x0; xx < x1; xx++) this.px(xx, yy, c);
  }
  rect(x: number, y: number, w: number, h: number, c: RGB, t = 1) {
    this.fillRect(x, y, w, t, c); this.fillRect(x, y + h - t, w, t, c);
    this.fillRect(x, y, t, h, c); this.fillRect(x + w - t, y, t, h, c);
  }
  circle(cx: number, cy: number, r: number, c: RGB) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) this.px(x, y, c);
      }
  }
  disc(cx: number, cy: number, r: number, c: RGB) { this.circle(cx, cy, r, c); }
  tri(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, c: RGB) {
    const minX = Math.floor(Math.min(x1, x2, x3)), maxX = Math.ceil(Math.max(x1, x2, x3));
    const minY = Math.floor(Math.min(y1, y2, y3)), maxY = Math.ceil(Math.max(y1, y2, y3));
    const d = (x: number, y: number, ax: number, ay: number, bx: number, by: number) =>
      (x - bx) * (ay - by) - (ax - bx) * (y - by);
    for (let y = minY; y <= maxY; y++)
      for (let x = minX; x <= maxX; x++) {
        const d1 = d(x, y, x1, y1, x2, y2), d2 = d(x, y, x2, y2, x3, y3), d3 = d(x, y, x3, y3, x1, y1);
        const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
        if (!(neg && pos)) this.px(x, y, c);
      }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 1) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, x = x0, y = y0;
    for (let i = 0; i < 4000; i++) {
      this.fillRect(x - Math.floor(t / 2), y - Math.floor(t / 2), t, t, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }
  // ---- text ----
  textWidth(s: string, scale: number): number {
    let w = 0;
    for (const ch of s) w += 6 * scale;
    return w > 0 ? w - scale : 0; // no trailing gap
  }
  drawChar(x: number, y: number, ch: string, scale: number, c: RGB) {
    const g = FONT[ch] || FONT["?"];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r][col] === "1") this.fillRect(x + col * scale, y + r * scale, scale, scale, c);
  }
  drawText(x: number, y: number, s: string, scale: number, c: RGB) {
    let cx = x;
    for (const ch of s) { this.drawChar(cx, y, ch, scale, c); cx += 6 * scale; }
    return cx;
  }
  wrap(s: string, maxW: number, scale: number): string[] {
    const words = s.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const trial = cur ? cur + " " + w : w;
      if (this.textWidth(trial, scale) <= maxW || !cur) cur = trial;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    return lines;
  }
  drawPara(x: number, y: number, s: string, maxW: number, scale: number, c: RGB, lh: number): number {
    const lines = this.wrap(s, maxW, scale);
    lines.forEach((ln, i) => this.drawText(x, y + i * lh, ln, scale, c));
    return y + lines.length * lh;
  }
  centerText(y: number, s: string, scale: number, c: RGB, cx = 512) {
    this.drawText(cx - Math.floor(this.textWidth(s, scale) / 2), y, s, scale, c);
  }
}

// ----------------------------------------------------------- palette ------
const PAPER: RGB = [247, 242, 231];
const INK: RGB = [26, 26, 28];
const MUTED: RGB = [90, 86, 78];
const RED: RGB = [178, 34, 28];
const RULE: RGB = [26, 26, 28];
const CARD: RGB = [255, 253, 247];
const TAGBG: RGB = [26, 26, 28];
const TAGFG: RGB = [247, 242, 231];

// ------------------------------------------------------------ scenes ------
// Each scene draws inside (x, y, w, h). All shapes are procedural.

function sceneTunnel(c: Canvas, x: number, y: number, w: number, h: number) {
  // Expressway tunnel at night, truck fire inside, smoke rolling out.
  c.fillRect(x, y, w, h, [18, 16, 22]);
  // tunnel mouth: rect with a peaked roof
  const mx = x + Math.floor(w * 0.2), mw = Math.floor(w * 0.6);
  const top = y + Math.floor(h * 0.3), bot = y + h;
  c.fillRect(mx, top, mw, bot - top, [46, 44, 52]);
  c.tri(mx, top, mx + mw, top, x + Math.floor(w * 0.5), y + Math.floor(h * 0.08), [46, 44, 52]);
  // road
  c.tri(x + Math.floor(w * 0.42), bot, x + Math.floor(w * 0.58), bot, x + Math.floor(w * 0.5), top + Math.floor(h * 0.12), [58, 58, 62]);
  c.fillRect(x + Math.floor(w * 0.49), top + Math.floor(h * 0.12), Math.floor(w * 0.02), bot - top - Math.floor(h * 0.12), [220, 190, 60]);
  // flames
  const fx = x + Math.floor(w * 0.5), fy = y + Math.floor(h * 0.72);
  c.tri(fx - 44, fy + 26, fx + 44, fy + 26, fx, fy - 52, [255, 122, 26]);
  c.tri(fx - 28, fy + 26, fx + 28, fy + 26, fx, fy - 30, [255, 196, 0]);
  c.tri(fx - 13, fy + 26, fx + 13, fy + 26, fx, fy - 12, [255, 240, 160]);
  // truck silhouettes
  c.fillRect(x + Math.floor(w * 0.24), y + Math.floor(h * 0.74), Math.floor(w * 0.1), Math.floor(h * 0.18), [12, 12, 14]);
  c.fillRect(x + Math.floor(w * 0.66), y + Math.floor(h * 0.74), Math.floor(w * 0.1), Math.floor(h * 0.18), [12, 12, 14]);
  // smoke
  c.circle(x + Math.floor(w * 0.4), y + Math.floor(h * 0.16), Math.floor(h * 0.16), [120, 118, 122]);
  c.circle(x + Math.floor(w * 0.56), y + Math.floor(h * 0.1), Math.floor(h * 0.2), [140, 138, 142]);
  c.circle(x + Math.floor(w * 0.66), y + Math.floor(h * 0.2), Math.floor(h * 0.13), [120, 118, 122]);
  // glow
  c.circle(fx, fy + 8, Math.floor(h * 0.11), [255, 160, 40]);
}

function sceneRiyadh(c: Canvas, x: number, y: number, w: number, h: number) {
  // Desert dusk sky, Riyadh skyline, missile arc with smoke trail.
  c.fillRect(x, y, w, h, [232, 148, 84]);
  c.fillRect(x, y + Math.floor(h * 0.55), w, Math.floor(h * 0.45), [214, 120, 58]);
  c.circle(x + Math.floor(w * 0.78), y + Math.floor(h * 0.3), 26, [255, 226, 150]);
  // skyline (heights as fractions of h so nothing escapes the scene)
  const base = y + h;
  const bld = (fx: number, fw: number, fh: number, peak = 0) => {
    const bx = x + Math.floor(w * fx), bw = Math.floor(w * fw), bh = Math.floor(h * fh);
    c.fillRect(bx, base - bh, bw, bh, [64, 38, 30]);
    if (peak) c.tri(bx, base - bh, bx + bw, base - bh, bx + Math.floor(bw / 2), base - bh - Math.floor(h * peak), [64, 38, 30]);
  };
  bld(0.04, 0.11, 0.62); bld(0.17, 0.1, 0.85, 0.14); bld(0.3, 0.13, 0.7);
  bld(0.46, 0.085, 0.95, 0.12); bld(0.58, 0.14, 0.55); bld(0.74, 0.1, 0.75); bld(0.86, 0.11, 0.48);
  // lit windows
  for (let i = 0; i < 8; i++)
    c.fillRect(x + Math.floor(w * 0.06) + i * 34, base - 40 - (i % 3) * 18, 5, 7, [255, 226, 150]);
  // missile arc + trail
  c.line(x + Math.floor(w * 0.08), y + Math.floor(h * 0.78), x + Math.floor(w * 0.5), y + Math.floor(h * 0.18), [255, 244, 214], 3);
  c.line(x + Math.floor(w * 0.5), y + Math.floor(h * 0.18), x + Math.floor(w * 0.82), y + Math.floor(h * 0.52), [255, 244, 214], 3);
  c.circle(x + Math.floor(w * 0.5), y + Math.floor(h * 0.18), 7, [255, 255, 255]);
  c.circle(x + Math.floor(w * 0.82), y + Math.floor(h * 0.52), 9, [255, 120, 40]);
}

function sceneMine(c: Canvas, x: number, y: number, w: number, h: number) {
  // Balochistan mountains, open-pit mine terraces, floodlights.
  c.fillRect(x, y, w, h, [168, 196, 214]);
  c.circle(x + Math.floor(w * 0.82), y + Math.floor(h * 0.22), 22, [255, 244, 200]);
  c.tri(x, y + h, x + Math.floor(w * 0.42), y + h, x + Math.floor(w * 0.2), y + Math.floor(h * 0.28), [112, 96, 78]);
  c.tri(x + Math.floor(w * 0.3), y + h, x + Math.floor(w * 0.85), y + h, x + Math.floor(w * 0.58), y + Math.floor(h * 0.18), [140, 122, 98]);
  c.tri(x + Math.floor(w * 0.68), y + h, x + w, y + h, x + Math.floor(w * 0.88), y + Math.floor(h * 0.4), [96, 82, 66]);
  // snow caps
  c.tri(x + Math.floor(w * 0.17), y + Math.floor(h * 0.38), x + Math.floor(w * 0.23), y + Math.floor(h * 0.38), x + Math.floor(w * 0.2), y + Math.floor(h * 0.28), [250, 250, 248]);
  c.tri(x + Math.floor(w * 0.55), y + Math.floor(h * 0.3), x + Math.floor(w * 0.61), y + Math.floor(h * 0.3), x + Math.floor(w * 0.58), y + Math.floor(h * 0.18), [250, 250, 248]);
  // pit terraces
  for (let i = 0; i < 3; i++)
    c.fillRect(x + Math.floor(w * 0.1) + i * 8, y + Math.floor(h * 0.72) + i * 12, Math.floor(w * 0.8) - i * 16, 8, [74, 60, 46]);
  // floodlight poles
  c.fillRect(x + Math.floor(w * 0.12), y + Math.floor(h * 0.6), 3, Math.floor(h * 0.3), [30, 30, 30]);
  c.circle(x + Math.floor(w * 0.12), y + Math.floor(h * 0.58), 7, [255, 240, 170]);
  c.fillRect(x + Math.floor(w * 0.85), y + Math.floor(h * 0.64), 3, Math.floor(h * 0.26), [30, 30, 30]);
  c.circle(x + Math.floor(w * 0.85), y + Math.floor(h * 0.62), 7, [255, 240, 170]);
}

function sceneSpy(c: Canvas, x: number, y: number, w: number, h: number) {
  // Night sky, searchlight beams over a dark city, shield emblem.
  c.fillRect(x, y, w, h, [24, 34, 58]);
  for (let i = 0; i < 14; i++) {
    const sx = x + 12 + ((i * 67) % (w - 24));
    const sy = y + 10 + ((i * 37) % Math.floor(h * 0.4));
    c.fillRect(sx, sy, 3, 3, [220, 226, 240]);
  }
  // beams
  c.tri(x + Math.floor(w * 0.2), y + h, x + Math.floor(w * 0.34), y + h, x + Math.floor(w * 0.62), y + Math.floor(h * 0.1), [240, 240, 200]);
  c.tri(x + Math.floor(w * 0.62), y + h, x + Math.floor(w * 0.76), y + h, x + Math.floor(w * 0.3), y + Math.floor(h * 0.06), [200, 210, 230]);
  // city (heights as fractions of h)
  const base = y + h;
  const cb = (fx: number, fw: number, fh: number) => {
    const bx = x + Math.floor(w * fx), bw = Math.floor(w * fw), bh = Math.floor(h * fh);
    c.fillRect(bx, base - bh, bw, bh, [12, 16, 26]);
  };
  cb(0.05, 0.1, 0.55); cb(0.2, 0.11, 0.85); cb(0.38, 0.09, 0.42);
  cb(0.55, 0.1, 0.95); cb(0.72, 0.11, 0.6); cb(0.88, 0.08, 0.46);
  for (let i = 0; i < 10; i++)
    c.fillRect(x + Math.floor(w * 0.07) + i * 28, base - 30 - (i % 4) * 14, 4, 5, [255, 220, 120]);
  // shield
  const sx = x + Math.floor(w * 0.5), sy = y + Math.floor(h * 0.34);
  c.tri(sx - 26, sy - 18, sx + 26, sy - 18, sx, sy + 26, [196, 40, 32]);
  c.fillRect(sx - 26, sy - 18, 52, 16, [196, 40, 32]);
  c.tri(sx - 16, sy - 10, sx + 16, sy - 10, sx, sy + 16, [247, 242, 231]);
}

function sceneKnesset(c: Canvas, x: number, y: number, w: number, h: number) {
  // Bright day, parliament building with columns, ballot box in front.
  c.fillRect(x, y, w, h, [190, 214, 232]);
  c.circle(x + Math.floor(w * 0.84), y + Math.floor(h * 0.2), 20, [255, 240, 180]);
  c.fillRect(x, y + Math.floor(h * 0.72), w, Math.floor(h * 0.28), [120, 150, 110]);
  // building
  const bx = x + Math.floor(w * 0.14), bw = Math.floor(w * 0.72);
  c.fillRect(bx, y + Math.floor(h * 0.42), bw, Math.floor(h * 0.3), [240, 234, 220]);
  c.tri(bx - 8, y + Math.floor(h * 0.42), bx + bw + 8, y + Math.floor(h * 0.42), bx + Math.floor(bw / 2), y + Math.floor(h * 0.26), [214, 206, 188]);
  for (let i = 0; i < 5; i++)
    c.fillRect(bx + 10 + i * Math.floor((bw - 20) / 5), y + Math.floor(h * 0.46), 8, Math.floor(h * 0.26), [180, 172, 152]);
  // flag pole + flag
  c.fillRect(x + Math.floor(w * 0.86), y + Math.floor(h * 0.3), 3, Math.floor(h * 0.42), [60, 60, 60]);
  c.fillRect(x + Math.floor(w * 0.86) + 3, y + Math.floor(h * 0.3), 26, 16, [255, 255, 255]);
  c.fillRect(x + Math.floor(w * 0.86) + 3, y + Math.floor(h * 0.3), 26, 3, [0, 56, 184]);
  c.fillRect(x + Math.floor(w * 0.86) + 3, y + Math.floor(h * 0.43), 26, 3, [0, 56, 184]);
  // ballot box
  c.fillRect(x + Math.floor(w * 0.42), y + Math.floor(h * 0.76), Math.floor(w * 0.16), Math.floor(h * 0.14), [40, 90, 160]);
  c.fillRect(x + Math.floor(w * 0.46), y + Math.floor(h * 0.72), 4, Math.floor(h * 0.05), [255, 255, 255]);
}

function sceneHeat(c: Canvas, x: number, y: number, w: number, h: number) {
  // Scorching sun over dry outback, thermometer climbing past 40.
  c.fillRect(x, y, w, h, [255, 214, 130]);
  c.circle(x + Math.floor(w * 0.76), y + Math.floor(h * 0.3), 24, [255, 120, 30]);
  c.circle(x + Math.floor(w * 0.76), y + Math.floor(h * 0.3), 16, [255, 170, 60]);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    c.line(
      x + Math.floor(w * 0.76) + Math.floor(Math.cos(a) * 30),
      y + Math.floor(h * 0.3) + Math.floor(Math.sin(a) * 30),
      x + Math.floor(w * 0.76) + Math.floor(Math.cos(a) * 40),
      y + Math.floor(h * 0.3) + Math.floor(Math.sin(a) * 40),
      [255, 120, 30], 3
    );
  }
  // dry ground
  c.fillRect(x, y + Math.floor(h * 0.66), w, Math.floor(h * 0.34), [196, 140, 70]);
  c.tri(x + Math.floor(w * 0.1), y + h, x + Math.floor(w * 0.34), y + h, x + Math.floor(w * 0.2), y + Math.floor(h * 0.62), [150, 104, 52]);
  c.tri(x + Math.floor(w * 0.55), y + h, x + Math.floor(w * 0.85), y + h, x + Math.floor(w * 0.7), y + Math.floor(h * 0.58), [150, 104, 52]);
  // thermometer
  c.fillRect(x + Math.floor(w * 0.12), y + Math.floor(h * 0.14), 10, Math.floor(h * 0.56), [255, 255, 255]);
  c.circle(x + Math.floor(w * 0.12) + 5, y + Math.floor(h * 0.68), 9, [220, 40, 30]);
  c.fillRect(x + Math.floor(w * 0.12) + 3, y + Math.floor(h * 0.2), 4, Math.floor(h * 0.48), [220, 40, 30]);
  c.fillRect(x + Math.floor(w * 0.12) + 12, y + Math.floor(h * 0.3), 8, 2, [120, 60, 20]);
  c.fillRect(x + Math.floor(w * 0.12) + 12, y + Math.floor(h * 0.44), 8, 2, [120, 60, 20]);
}

function sceneFootball(c: Canvas, x: number, y: number, w: number, h: number) {
  // Floodlit pitch, goal, ball flying into the top corner.
  c.fillRect(x, y, w, h, [34, 122, 58]);
  for (let i = 0; i < 5; i++)
    c.fillRect(x + (i % 2) * Math.floor(w / 2), y + i * Math.floor(h / 5), Math.floor(w / 2), Math.floor(h / 5), i % 2 ? [34, 122, 58] : [40, 134, 64]);
  // pitch lines
  c.circle(x + Math.floor(w * 0.5), y + Math.floor(h * 0.55), 42, [240, 244, 238]);
  c.circle(x + Math.floor(w * 0.5), y + Math.floor(h * 0.55), 39, [36, 126, 60]);
  c.fillRect(x, y + Math.floor(h * 0.55) - 2, w, 3, [240, 244, 238]);
  // goal
  const gx = x + Math.floor(w * 0.62), gy = y + Math.floor(h * 0.14);
  c.fillRect(gx, gy, 6, 62, [255, 255, 255]);
  c.fillRect(gx + Math.floor(w * 0.3), gy, 6, 62, [255, 255, 255]);
  c.fillRect(gx, gy, Math.floor(w * 0.3) + 6, 6, [255, 255, 255]);
  for (let i = 0; i < 4; i++) {
    c.fillRect(gx + 8 + i * 16, gy + 8, 2, 50, [220, 224, 220]);
    c.fillRect(gx + 8, gy + 8 + i * 12, Math.floor(w * 0.3) - 8, 2, [220, 224, 220]);
  }
  // ball + motion trail
  c.circle(x + Math.floor(w * 0.24), y + Math.floor(h * 0.3), 16, [255, 255, 255]);
  c.circle(x + Math.floor(w * 0.24), y + Math.floor(h * 0.3), 5, [26, 26, 28]);
  c.line(x + Math.floor(w * 0.08), y + Math.floor(h * 0.42), x + Math.floor(w * 0.2), y + Math.floor(h * 0.33), [255, 255, 255], 3);
  // players
  c.circle(x + Math.floor(w * 0.3), y + Math.floor(h * 0.72), 8, [178, 34, 28]);
  c.fillRect(x + Math.floor(w * 0.3) - 7, y + Math.floor(h * 0.72) + 6, 14, 20, [178, 34, 28]);
  c.circle(x + Math.floor(w * 0.72), y + Math.floor(h * 0.7), 8, [30, 60, 140]);
  c.fillRect(x + Math.floor(w * 0.72) - 7, y + Math.floor(h * 0.7) + 6, 14, 20, [30, 60, 140]);
}

// ------------------------------------------------------------- page -------
interface Story {
  tag: string;
  headline: string;
  body: string;
  source: string;
  scene: (c: Canvas, x: number, y: number, w: number, h: number) => void;
}

const LEAD: Story = {
  tag: "LEAD STORY  •  CHINA",
  headline: "Tunnel blaze kills 26 in Fujian",
  body: "A truck caught fire inside an expressway tunnel in Fujian province, eastern China, killing 26 people, state media reported. The driver was detained as investigators examine the cause.",
  source: "Sources: Reuters  •  Xinhua  •  BBC  —  6 December 2026",
  scene: sceneTunnel,
};

const STORIES: Story[] = [
  {
    tag: "MIDDLE EAST",
    headline: "Saudi strikes back at Houthi threats",
    body: "Coalition hits back after Houthi threats; a missile is shot down.",
    source: "Reuters  —  6 Dec 2026",
    scene: sceneRiyadh,
  },
  {
    tag: "PAKISTAN",
    headline: "Eight killed in Pakistan mine attack",
    body: "Gunmen stormed a Balochistan mine; eight killed, hostages taken.",
    source: "BBC  —  6 Dec 2026",
    scene: sceneMine,
  },
  {
    tag: "UKRAINE WAR",
    headline: "MI6: 600,000 Russians killed in Ukraine",
    body: "UK spy chief: over 600,000 Russian troops killed in Ukraine.",
    source: "BBC  —  6 Dec 2026",
    scene: sceneSpy,
  },
  {
    tag: "ISRAEL",
    headline: "Eisenkot faces Sunday deadline",
    body: "Eisenkot must form a coalition by Sunday after a deadlocked vote.",
    source: "Reuters  —  6 Dec 2026",
    scene: sceneKnesset,
  },
  {
    tag: "SPORT",
    headline: "Thiago's late strike holds Man City",
    body: "Thiago struck in the 88th minute as Brentford held Man City 1-1.",
    source: "BBC Sport  —  6 Dec 2026",
    scene: sceneFootball,
  },
  {
    tag: "WEATHER",
    headline: "Heatwave pushes Australia past 40C",
    body: "Fire warnings as heat soars past 40C in eastern Australia.",
    source: "news.com.au  —  6 Dec 2026",
    scene: sceneHeat,
  },
];

function drawTag(c: Canvas, x: number, y: number, text: string, scale: number) {
  const w = c.textWidth(text, scale) + 12 * scale;
  const h = 7 * scale + 8 * scale;
  c.fillRect(x, y, w, h, TAGBG);
  c.drawText(x + 6 * scale, y + 4 * scale, text, scale, TAGFG);
  return w;
}

function drawCard(c: Canvas, x: number, y: number, w: number, h: number, s: Story, lead: boolean) {
  c.fillRect(x, y, w, h, CARD);
  c.rect(x, y, w, h, INK, 2);
  const sceneH = lead ? 158 : 70;
  s.scene(c, x + 2, y + 2, w - 4, sceneH);
  const tx = x + 12;
  const tw = w - 24;
  let cy = y + sceneH + 10;
  if (lead) {
    drawTag(c, tx, cy, s.tag, 2);
    cy += 34;
    cy = c.drawPara(tx, cy, s.headline, tw, 4, INK, 34);
    cy += 8;
    cy = c.drawPara(tx, cy, s.body, tw, 2, INK, 17);
    cy += 10;
    c.fillRect(tx, cy, tw, 2, RULE);
    cy += 8;
    c.drawText(tx, cy, s.source, 2, MUTED);
  } else {
    drawTag(c, tx, cy, s.tag, 1);
    cy += 20;
    cy = c.drawPara(tx, cy, s.headline, tw, 2, INK, 16);
    cy += 4;
    cy = c.drawPara(tx, cy, s.body, tw, 2, MUTED, 15);
    c.drawText(tx, y + h - 18, s.source, 1, MUTED);
  }
}

function buildPage(): Buffer {
  const W = 1024, H = 1024;
  const c = new Canvas(W, H, PAPER);
  const M = 26;

  // masthead
  c.fillRect(M, M, W - 2 * M, 4, RED);
  c.centerText(44, "THE SUNDAY GLOBE", 6, INK);
  c.fillRect(M, 96, W - 2 * M, 2, RULE);
  c.centerText(108, "SUNDAY 6 DECEMBER 2026  •  WORLD NEWS IN ONE PAGE", 2, MUTED);
  c.fillRect(M, 130, W - 2 * M, 2, RULE);

  // lead card
  drawCard(c, M, 142, W - 2 * M, 330, LEAD, true);

  // grid: 3 x 2
  const gap = 12;
  const cw = Math.floor((W - 2 * M - 2 * gap) / 3);
  const ch = 212;
  const gy = 484;
  STORIES.forEach((s, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    drawCard(c, M + col * (cw + gap), gy + row * (ch + gap), cw, ch, s, false);
  });

  // footer: yesterday in brief
  const fy = 932;
  c.fillRect(M, fy, W - 2 * M, 2, RULE);
  c.drawText(M, fy + 12, "YESTERDAY IN BRIEF —", 2, RED);
  c.drawPara(M, fy + 30, "Fort Hood shooter Nidal Hasan was executed by firing squad in Texas.", W - 2 * M, 2, INK, 17);
  c.drawText(M, fy + 50, "Source: USA Today, 5 December 2026. All stories on this page are dated 6 December 2026 unless noted.", 1, MUTED);

  return encodePNG(W, H, c.buf);
}

function main() {
  const out = process.env.OUTPUT || "/output/entry.png";
  mkdirSync(out.slice(0, out.lastIndexOf("/")), { recursive: true });
  const png = buildPage();
  writeFileSync(out, png);
  console.log(`wrote ${out} (${png.length} bytes)`);
}
main();
