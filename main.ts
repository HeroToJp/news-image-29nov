// Gabriel (Builder A) — draw-by-code front page for Sunday 29 November 2026.
// Written fresh in this session. Node 22, stdlib only, no network, deterministic:
// same bytes on every run. Own PNG encoder (node:zlib) + own 5x7 bitmap font.
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join } from 'node:path';

const W = 1024;
const H = 1024;

// ---- palette ----
const PAPER: RGB = [246, 241, 227];
const INK: RGB = [20, 20, 20];
const RED: RGB = [163, 30, 34];
const BLUE: RGB = [31, 78, 121];
const TEAL: RGB = [15, 118, 110];
const GREEN: RGB = [46, 125, 50];
const YELLOW: RGB = [232, 180, 0];
const SKY: RGB = [191, 217, 232];
const SAND: RGB = [227, 213, 176];
const WHITE: RGB = [255, 255, 255];
const GREY: RGB = [120, 116, 104];

type RGB = [number, number, number];

// ---- canvas ----
const px = new Uint8Array(W * H * 3);
function fill(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2];
  }
}
function set(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(i, j, c);
}
function frame(x: number, y: number, w: number, h: number, t: number, c: RGB): void {
  rect(x, y, w, t, c); rect(x, y + h - t, w, t, c);
  rect(x, y, t, h, c); rect(x + w - t, y, t, h, c);
}
function line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy, x = x0, y = y0;
  for (;;) {
    set(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}
function thickLine(x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void {
  for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) line(x0 + a, y0 + b, x1 + a, y1 + b, c);
}
function disc(cx: number, cy: number, r: number, c: RGB): void {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    const dx = x - cx, dy = y - cy;
    if (dx * dx + dy * dy <= r * r) set(x, y, c);
  }
}
function ring(cx: number, cy: number, r: number, t: number, c: RGB): void {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    const d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
    if (d <= r && d > r - t) set(x, y, c);
  }
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const s = (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0);
    const t2 = (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1);
    const u = (x0 - x2) * (y - y2) - (x - x2) * (y0 - y2);
    if ((s >= 0 && t2 >= 0 && u >= 0) || (s <= 0 && t2 <= 0 && u <= 0)) {
      if (area !== 0) set(x, y, c);
    }
  }
}

// ---- 5x7 bitmap font (own glyphs, uppercase + digits + punctuation) ----
const FONT: Record<string, number[]> = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11], B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e], D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f], F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f], H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e], J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11], L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11], N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e], P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d], R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e], T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e], V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11], X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04], Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  '0': [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e], '1': [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  '2': [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f], '3': [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  '4': [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02], '5': [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  '6': [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e], '7': [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  '8': [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e], '9': [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ',': [0, 0, 0, 0, 0x0c, 0x04, 0x08], ':': [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  ';': [0, 0x0c, 0x0c, 0, 0x0c, 0x04, 0x08], "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  '-': [0, 0, 0, 0x1f, 0, 0, 0], '!': [0x04, 0x04, 0x04, 0x04, 0x04, 0, 0x04],
  '?': [0x0e, 0x11, 0x01, 0x02, 0x04, 0, 0x04], '/': [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  '(': [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02], ')': [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  '&': [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d], '%': [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
  '+': [0, 0x04, 0x04, 0x1f, 0x04, 0x04, 0], '=': [0, 0, 0x1f, 0, 0x1f, 0, 0],
  '*': [0, 0x04, 0x15, 0x0e, 0x15, 0x04, 0],
};
const BLANK = [0, 0, 0, 0, 0, 0, 0];
function textWidth(s: string, sc: number): number {
  const t = s.toUpperCase();
  return t.length * 6 * sc - sc;
}
function drawText(x: number, y: number, sc: number, c: RGB, s: string): void {
  const t = s.toUpperCase();
  for (let ci = 0; ci < t.length; ci++) {
    const g = FONT[t[ci]!] ?? BLANK;
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++) {
      if ((g[r]! >> (4 - col)) & 1) rect(x + ci * 6 * sc + col * sc, y + r * sc, sc, sc, c);
    }
  }
}
function drawTextC(cx: number, y: number, sc: number, c: RGB, s: string): void {
  drawText(cx - Math.floor(textWidth(s, sc) / 2), y, sc, c, s);
}
function wrap(s: string, sc: number, maxW: number): string[] {
  const words = s.toUpperCase().split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur === '' ? w : cur + ' ' + w;
    if (textWidth(test, sc) <= maxW || cur === '') cur = test;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== '') lines.push(cur);
  return lines;
}
function drawPara(x: number, y: number, sc: number, c: RGB, s: string, maxW: number): number {
  const lines = wrap(s, sc, maxW);
  for (let i = 0; i < lines.length; i++) drawText(x, y + i * (7 * sc + 4), sc, c, lines[i]!);
  return y + lines.length * (7 * sc + 4);
}

// ---- PNG encoder (own, deterministic) ----
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE.push(c >>> 0);
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---- pictograms (shapes only) ----
function sun(x: number, y: number, r: number): void {
  disc(x, y, r, YELLOW);
  for (let a = 0; a < 8; a++) {
    const t = (a * Math.PI) / 4;
    line(Math.round(x + Math.cos(t) * (r + 3)), Math.round(y + Math.sin(t) * (r + 3)),
      Math.round(x + Math.cos(t) * (r + 10)), Math.round(y + Math.sin(t) * (r + 10)), YELLOW);
  }
}
// Spain: flag + ballot box + ballot + check
function picSpain(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  sun(x + w - 46, y + 30, 16);
  // Spanish flag, top left
  rect(x + 16, y + 16, 110, 12, RED); rect(x + 16, y + 28, 110, 24, YELLOW); rect(x + 16, y + 52, 110, 12, RED);
  frame(x + 16, y + 16, 110, 48, 2, INK);
  // ballot box
  const bx = x + Math.floor(w / 2) - 90, by = y + 88, bw = 180, bh = 58;
  rect(bx, by, bw, bh, RED); frame(bx, by, bw, bh, 4, INK);
  rect(bx + 20, by + 18, bw - 40, 10, INK); // slot
  // ballot paper above the slot
  rect(bx + 50, by - 40, 80, 44, WHITE); frame(bx + 50, by - 40, 80, 44, 3, INK);
  thickLine(bx + 64, by - 16, bx + 78, by - 2, 4, GREEN);
  thickLine(bx + 78, by - 2, bx + 108, by - 32, 4, GREEN);
  // voters: three simple figures
  for (let i = 0; i < 3; i++) {
    const fx = x + 30 + i * 52, fy = y + 98;
    disc(fx + 12, fy, 10, INK);
    rect(fx, fy + 12, 24, 34, [31 + i * 40, 78, 121]);
  }
}
// Israel: table, two chairs, two flags, document (compact strip)
function picIsrael(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SAND);
  // document on table
  rect(x + Math.floor(w / 2) - 22, y + 2, 44, 10, WHITE); frame(x + Math.floor(w / 2) - 22, y + 2, 44, 10, 2, INK);
  // table
  rect(x + 30, y + 14, w - 60, 6, INK);
  rect(x + 40, y + 20, 5, h - 20, INK); rect(x + w - 45, y + 20, 5, h - 20, INK);
  // chairs + figures
  rect(x + 16, y + 18, 20, h - 18, BLUE); rect(x + w - 36, y + 18, 20, h - 18, TEAL);
  disc(x + 26, y + 10, 7, BLUE); disc(x + w - 26, y + 10, 7, TEAL);
}
// Myanmar: plane above a damaged house (compact strip, flat roof)
function picMyanmar(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  // plane: fuselage, nose, tail fin, wing
  const px0 = x + 16, py0 = y + 2;
  rect(px0, py0 + 2, 58, 6, INK);
  tri(px0 + 58, py0 + 2, px0 + 58, py0 + 8, px0 + 72, py0 + 5, INK);
  rect(px0 + 4, py0 - 2, 5, 8, INK);
  rect(px0 + 28, py0 + 8, 6, 8, INK);
  // damaged house, flat roof with crack
  const hx = x + 110, hy = y + h - 16;
  rect(hx, hy, 80, 16, [176, 120, 84]); frame(hx, hy, 80, 16, 2, INK);
  rect(hx - 4, hy - 4, 88, 4, RED);
  thickLine(hx + 30, hy - 4, hx + 44, hy + 8, 2, INK); // crack
  rect(hx + 34, hy + 6, 12, 10, INK);
  // candle of remembrance
  rect(x + w - 30, hy - 8, 7, 24, WHITE); frame(x + w - 30, hy - 8, 7, 24, 2, INK);
  tri(x + w - 30, hy - 14, x + w - 23, hy - 14, x + w - 26, hy - 20, YELLOW);
}
// Falklands: oil rig on waves
function picFalklands(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SKY);
  const wy = y + h - 26;
  rect(x, y + 30, w, 12, INK); // platform
  // derrick as an open A-frame, not a solid block
  thickLine(x + 44, y + 30, x + 70, y + 4, 4, INK);
  thickLine(x + 96, y + 30, x + 70, y + 4, 4, INK);
  line(x + 57, y + 17, x + 83, y + 17, INK);
  rect(x + 68, y + 30, 4, 12, INK);
  rect(x + 20, y + 42, 8, wy - y - 42, INK); rect(x + w - 28, y + 42, 8, wy - y - 42, INK);
  for (let i = 0; i < 3; i++) {
    const yy = wy + i * 8;
    for (let k = 0; k < 5; k++) line(x + 8 + k * 56, yy, x + 30 + k * 56, yy, BLUE);
  }
  sun(x + w - 30, y + 16, 10);
}
// Britain cyber: screen + padlock
function picCyber(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, SAND);
  const mx = x + 26, my = y + 6, mw = w - 52, mh = 44;
  rect(mx, my, mw, mh, INK); rect(mx + 4, my + 4, mw - 8, mh - 8, [24, 60, 90]);
  drawText(mx + 12, my + 14, 2, WHITE, 'ERROR');
  rect(mx + Math.floor(mw / 2) - 14, my + mh + 4, 28, 8, INK);
  // padlock
  const lx = x + w - 66, ly = y + h - 34;
  ring(lx + 12, ly + 2, 10, 4, RED);
  rect(lx, ly + 6, 24, 20, RED); frame(lx, ly + 6, 24, 20, 2, INK);
  disc(lx + 12, ly + 14, 3, WHITE);
}
// Davis Cup: ball + racket + net
function picTennis(x: number, y: number, w: number, h: number): void {
  rect(x, y, w, h, GREEN);
  // court lines
  rect(x, y + h - 8, w, 4, WHITE);
  // racket
  ring(x + 44, y + 22, 20, 5, WHITE);
  line(x + 44, y + 42, x + 30, y + h - 10, WHITE);
  // ball
  disc(x + w - 48, y + 26, 18, YELLOW);
  line(x + w - 62, y + 14, x + w - 40, y + 22, WHITE);
  line(x + w - 62, y + 38, x + w - 40, y + 30, WHITE);
  // net
  line(x, y + h - 30, x + w, y + h - 30, WHITE);
  for (let k = 0; k < 8; k++) line(x + 10 + k * 34, y + h - 30, x + 10 + k * 34, y + h - 14, WHITE);
}

// ---- compose ----
fill(PAPER);
frame(8, 8, W - 16, H - 16, 3, INK);
frame(16, 16, W - 32, H - 32, 1, INK);

// masthead
drawTextC(512, 34, 6, INK, 'THE WORLD IN ONE DAY');
drawTextC(512, 92, 4, RED, 'SUNDAY 29 NOVEMBER 2026');
drawTextC(512, 130, 2, INK, 'VOTING DAY IN SPAIN AS ISRAEL LEADERS MEET');
rect(24, 156, 976, 3, INK);

// LEAD — Spain
frame(24, 170, 592, 372, 3, INK);
drawText(44, 186, 2, RED, 'LEAD - SPAIN');
drawText(44, 210, 5, INK, 'SPAIN VOTES TODAY');
rect(44, 252, 552, 3, RED);
picSpain(44, 264, 552, 156);
drawPara(44, 432, 2, INK, 'SNAP ELECTION CALLED OVER HOUSING AND LIVING COSTS. POLLS OPEN 9AM TO 8PM. THE FAR RIGHT COULD ENTER GOVERNMENT FOR THE FIRST TIME SINCE 1975.', 552);

// Israel
frame(632, 170, 368, 178, 3, INK);
drawText(652, 184, 2, RED, 'ISRAEL');
drawText(652, 206, 3, INK, 'A DEAL TO');
drawText(652, 231, 3, INK, 'SHARE POWER?');
drawPara(652, 258, 2, INK, 'NETANYAHU OFFERS EISENKOT FIRST TURN AS PM. THEY MEET TODAY AT 10AM.', 328);
picIsrael(652, 316, 328, 28);

// Myanmar
frame(632, 362, 368, 180, 3, INK);
drawText(652, 376, 2, RED, 'MYANMAR - REPORTED OVERNIGHT');
drawText(652, 398, 3, INK, 'BOMBS HIT');
drawText(652, 423, 3, INK, 'A WEDDING');
// Arthur (Tester) — fix: school strike was Thursday 26 Nov, not overnight.
// Gabriel's build verified, then this one line fixed and re-verified (two runs).
drawPara(652, 450, 2, INK, 'AT LEAST 21 DEAD AT A WEDDING, SAY RESCUERS. 20 DIED AT A SCHOOL THURSDAY.', 328);
picMyanmar(652, 508, 328, 28);

// Row B — Falklands
frame(24, 558, 320, 252, 3, INK);
drawText(40, 572, 2, RED, 'FALKLANDS');
drawText(40, 594, 3, INK, 'FALKLANDS OIL');
drawText(40, 619, 3, INK, 'BID FAILS');
picFalklands(40, 648, 288, 66);
drawPara(40, 722, 2, INK, 'COURT REJECTS ARGENTINA 18-3. DRILLING AT SEA LION CAN GO AHEAD.', 288);

// Row B — Britain cyber
frame(360, 558, 320, 252, 3, INK);
drawText(376, 572, 2, RED, 'BRITAIN');
drawText(376, 594, 3, INK, 'BENEFITS STILL');
drawText(376, 619, 3, INK, 'OFFLINE');
picCyber(376, 648, 288, 66);
drawPara(376, 722, 2, INK, 'DWP CONFIRMS CYBER ATTACK. PAYMENTS GO ON AS NORMAL, IT SAYS.', 288);

// Row B — Davis Cup
frame(696, 558, 304, 252, 3, INK);
drawText(712, 572, 2, RED, 'SPORT');
drawText(712, 594, 3, INK, 'SPAIN INTO');
drawText(712, 619, 3, INK, 'DAVIS CUP FINAL');
picTennis(712, 648, 272, 66);
drawPara(712, 722, 2, INK, 'ALCARAZ SEALS 2-0 WIN OVER BRITAIN. FINAL V ITALY TODAY.', 272);

// Also this weekend strip
frame(24, 826, 976, 118, 3, INK);
drawText(44, 840, 3, RED, 'ALSO THIS WEEKEND');
rect(44, 872, 936, 2, INK);
const strip: string[] = [
  'VICTORIA: CONSERVATIVES END 12 YEARS OF LABOR RULE',
  'MAN UTD STAY SECOND BOTTOM AFTER BRENTFORD DEFEAT',
  "MACY'S 100TH PARADE MARCHES AFTER STORM DELAY",
];
for (let i = 0; i < 3; i++) {
  const sx = 44 + i * 320;
  rect(sx, 890, 12, 12, RED);
  drawPara(sx + 20, 886, 2, INK, strip[i]!, 284);
}

// footer
drawTextC(512, 962, 2, GREY, 'SOURCES: REUTERS - BBC - CNN - AP - ATP');

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), encodePNG());
