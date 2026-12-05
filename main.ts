// cutest-puppy-01 — "Draw the Cutest Puppy"
// Pure Node (no dependencies, no network). Draws ONE cute puppy image
// with code (shapes / pixels / procedural drawing) to
// $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png).
// Deterministic: no clock, no randomness, no network.
// 1024x1024 PNG, rendered at 2x supersampling then downsampled.
import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;
const SS = 2; // supersampling factor
const SW = W * SS;
const SH = H * SS;

type RGB = [number, number, number];

// ---- palette ----
const CREAM_BG_TOP: RGB = [253, 232, 214];
const CREAM_BG_BOT: RGB = [250, 214, 186];
const FUR: RGB = [233, 184, 114];       // golden fur
const FUR_DARK: RGB = [176, 122, 62];   // floppy ears
const FUR_LIGHT: RGB = [246, 220, 168]; // belly / muzzle / chest
const OUTLINE: RGB = [124, 74, 33];     // soft dark-brown outline
const EYE: RGB = [43, 28, 18];
const NOSE: RGB = [58, 34, 24];
const TONGUE: RGB = [242, 140, 160];
const TONGUE_DARK: RGB = [214, 110, 130];
const BLUSH: RGB = [244, 150, 150];
const COLLAR: RGB = [214, 69, 65];
const GOLD: RGB = [240, 196, 90];
const HEART: RGB = [232, 90, 110];
const BONE: RGB = [250, 244, 232];
const GRASS: RGB = [168, 205, 140];
const WHITE: RGB = [255, 255, 255];

// ---- pixel buffer (supersampled) ----
const px = new Uint8Array(SW * SH * 3);

function setRaw(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= SW || y >= SH) return;
  const i = (y * SW + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function blendRaw(x: number, y: number, c: RGB, a: number): void {
  if (x < 0 || y < 0 || x >= SW || y >= SH) return;
  const i = (y * SW + x) * 3;
  px[i] = Math.round(px[i] * (1 - a) + c[0] * a);
  px[i + 1] = Math.round(px[i + 1] * (1 - a) + c[1] * a);
  px[i + 2] = Math.round(px[i + 2] * (1 - a) + c[2] * a);
}

// ---- shapes (coordinates in final 1024 space, scaled by SS) ----
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0, alpha = 1): void {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const x0 = Math.floor((cx - rx - ry) * SS), x1 = Math.ceil((cx + rx + ry) * SS);
  const y0 = Math.floor((cy - rx - ry) * SS), y1 = Math.ceil((cy + rx + ry) * SS);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x / SS - cx, dy = y / SS - cy;
      const u = dx * cos + dy * sin, v = -dx * sin + dy * cos;
      if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1) {
        if (alpha >= 1) setRaw(x, y, c); else blendRaw(x, y, c, alpha);
      }
    }
  }
}
function circle(cx: number, cy: number, r: number, c: RGB, alpha = 1): void {
  ellipse(cx, cy, r, r, c, 0, alpha);
}
function rect(x: number, y: number, w: number, h: number, c: RGB, alpha = 1): void {
  for (let yy = Math.floor(y * SS); yy < Math.ceil((y + h) * SS); yy++)
    for (let xx = Math.floor(x * SS); xx < Math.ceil((x + w) * SS); xx++)
      if (alpha >= 1) setRaw(xx, yy, c); else blendRaw(xx, yy, c, alpha);
}
function poly(pts: [number, number][], c: RGB, alpha = 1): void {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  for (let y = Math.floor(minY * SS); y <= Math.ceil(maxY * SS); y++) {
    const yy = y / SS;
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
      if ((y0 <= yy && y1 > yy) || (y1 <= yy && y0 > yy)) {
        xs.push(x0 + ((yy - y0) * (x1 - x0)) / (y1 - y0));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.ceil(xs[k] * SS); x <= Math.floor(xs[k + 1] * SS); x++) {
        if (alpha >= 1) setRaw(x, y, c); else blendRaw(x, y, c, alpha);
      }
    }
  }
}
function capsule(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB): void {
  const dx = x1 - x0, dy = y1 - y0;
  const n = Math.max(8, Math.ceil(Math.hypot(dx, dy) * SS));
  for (let i = 0; i <= n; i++) {
    circle(x0 + (dx * i) / n, y0 + (dy * i) / n, w / 2, c);
  }
}
function quadBezier(p0: [number, number], p1: [number, number], p2: [number, number], w: number, c: RGB): void {
  let prev: [number, number] | null = null;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
    const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
    if (prev) capsule(prev[0], prev[1], x, y, w, c);
    prev = [x, y];
  }
}
// outline helper: draw shape slightly larger in outline colour, then fill
function ellipseO(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0, pad = 5): void {
  ellipse(cx, cy, rx + pad, ry + pad, OUTLINE, rot);
  ellipse(cx, cy, rx, ry, c, rot);
}
function heart(cx: number, cy: number, s: number, c: RGB): void {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([cx + (x / 16) * s, cy - (y / 16) * s]);
  }
  poly(pts, c);
}
function sparkle(cx: number, cy: number, s: number, c: RGB): void {
  poly([[cx, cy - s], [cx + s * 0.28, cy - s * 0.28], [cx + s, cy], [cx + s * 0.28, cy + s * 0.28],
        [cx, cy + s], [cx - s * 0.28, cy + s * 0.28], [cx - s, cy], [cx - s * 0.28, cy - s * 0.28]], c);
}
function bone(cx: number, cy: number, s: number, c: RGB): void {
  // small bone, horizontal, rotated -18 degrees
  const rot = -0.32, cos = Math.cos(rot), sin = Math.sin(rot);
  const T = (x: number, y: number): [number, number] => [cx + x * cos - y * sin, cy + x * sin + y * cos];
  const shaft: [number, number][] = [T(-1.1 * s, -0.32 * s), T(1.1 * s, -0.32 * s), T(1.1 * s, 0.32 * s), T(-1.1 * s, 0.32 * s)];
  poly(shaft, c);
  for (const [bx, by] of [[-1.15, -0.42], [-1.15, 0.42], [1.15, -0.42], [1.15, 0.42]] as [number, number][]) {
    const [tx, ty] = T(bx * s, by * s);
    circle(tx, ty, 0.42 * s, c);
  }
}

// ---- background: warm vertical gradient + soft dots ----
for (let y = 0; y < SH; y++) {
  const t = y / SH;
  const r = Math.round(CREAM_BG_TOP[0] * (1 - t) + CREAM_BG_BOT[0] * t);
  const g = Math.round(CREAM_BG_TOP[1] * (1 - t) + CREAM_BG_BOT[1] * t);
  const b = Math.round(CREAM_BG_TOP[2] * (1 - t) + CREAM_BG_BOT[2] * t);
  for (let x = 0; x < SW; x++) setRaw(x, y, [r, g, b]);
}
// soft polka dots (fixed positions, very light)
const DOTS: [number, number, number][] = [
  [120, 140, 26], [900, 110, 30], [180, 700, 22], [880, 760, 24],
  [90, 420, 18], [940, 430, 20], [300, 90, 16], [700, 80, 18],
  [60, 800, 26], [960, 900, 26], [250, 950, 18], [760, 950, 18],
];
for (const [x, y, r] of DOTS) circle(x, y, r, [255, 255, 255], 0.35);
// grass strip at the bottom
ellipse(512, 1080, 700, 130, GRASS);
ellipse(512, 1090, 700, 120, [150, 190, 122]);

// ---- tail (behind body, right side — fluffy, wagging up) ----
quadBezier([688, 860], [800, 850], [848, 742], 62, OUTLINE);
quadBezier([688, 860], [800, 850], [848, 742], 50, FUR);
circle(852, 726, 52, OUTLINE);
circle(852, 726, 44, FUR);
circle(852, 726, 26, FUR_LIGHT);

// ---- body (sitting) ----
ellipseO(512, 800, 215, 175, FUR);
// fluffy chest
ellipse(512, 820, 140, 120, FUR_LIGHT);
// belly patch
ellipse(512, 860, 95, 85, [250, 234, 200]);

// ---- back paws / haunches ----
ellipseO(330, 920, 78, 52, FUR);
ellipseO(694, 920, 78, 52, FUR);

// ---- ears (floppy, hanging visibly beside the head) ----
ellipse(292, 470, 88, 200, OUTLINE, 0.30);
ellipse(292, 470, 79, 191, FUR_DARK, 0.30);
ellipse(732, 470, 88, 200, OUTLINE, -0.30);
ellipse(732, 470, 79, 191, FUR_DARK, -0.30);
// ear inner highlight
ellipse(292, 450, 36, 110, [196, 142, 80], 0.30);
ellipse(732, 450, 36, 110, [196, 142, 80], -0.30);

// ---- head ----
ellipseO(512, 430, 235, 215, FUR);
// forehead tuft
ellipse(470, 232, 42, 26, FUR_LIGHT, -0.25);
ellipse(512, 222, 46, 28, FUR_LIGHT, 0);
ellipse(554, 232, 42, 26, FUR_LIGHT, 0.25);

// ---- muzzle ----
ellipseO(512, 540, 138, 92, FUR_LIGHT);
// nose (rounded: ellipse top + tapered bottom)
ellipse(512, 502, 46, 28, NOSE);
poly([[472, 506], [552, 506], [512, 538]], NOSE);
circle(492, 496, 9, [255, 255, 255], 0.85);
// philtrum + mouth (arcs swing clear of the tongue)
capsule(512, 536, 512, 554, 6, OUTLINE);
quadBezier([512, 554], [478, 578], [446, 550], 6, OUTLINE);
quadBezier([512, 554], [546, 578], [578, 550], 6, OUTLINE);
// tongue (sticking out, happy)
ellipse(512, 612, 40, 46, OUTLINE);
ellipse(512, 610, 34, 40, TONGUE);
capsule(512, 588, 512, 628, 5, TONGUE_DARK);

// ---- eyes (big, round, glossy) ----
for (const ex of [404, 620]) {
  circle(ex, 410, 48, OUTLINE);
  circle(ex, 410, 42, EYE);
  circle(ex - 14, 394, 15, WHITE);
  circle(ex + 12, 424, 6, WHITE);
}
// eyebrows (tiny, raised = eager)
quadBezier([372, 348], [404, 336], [436, 348], 8, FUR_DARK);
quadBezier([588, 348], [620, 336], [652, 348], 8, FUR_DARK);

// ---- blush ----
circle(356, 512, 30, BLUSH, 0.55);
circle(668, 512, 30, BLUSH, 0.55);

// ---- collar + bell ----
quadBezier([330, 640], [512, 700], [694, 640], 30, COLLAR);
circle(512, 690, 30, OUTLINE);
circle(512, 690, 24, GOLD);
circle(512, 690, 6, OUTLINE);
circle(504, 682, 5, WHITE);

// ---- front paws (resting forward) ----
ellipseO(432, 936, 66, 44, FUR_LIGHT);
ellipseO(592, 936, 66, 44, FUR_LIGHT);
// toe lines
capsule(420, 920, 420, 956, 4, OUTLINE);
capsule(444, 920, 444, 958, 4, OUTLINE);
capsule(580, 920, 580, 958, 4, OUTLINE);
capsule(604, 920, 604, 956, 4, OUTLINE);

// ---- props: bone (left) + floating hearts + sparkles ----
bone(185, 918, 40, BONE);
heart(872, 220, 42, HEART);
heart(150, 250, 30, HEART);
heart(880, 480, 24, [240, 130, 145]);
sparkle(240, 180, 16, GOLD);
sparkle(800, 330, 13, GOLD);
sparkle(120, 560, 12, GOLD);
sparkle(920, 640, 14, GOLD);
sparkle(700, 140, 11, GOLD);

// ---- downsample 2x2 -> final 1024x1024 RGB ----
const out = new Uint8Array(W * H * 3);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0;
    for (let dy = 0; dy < SS; dy++) {
      for (let dx = 0; dx < SS; dx++) {
        const i = ((y * SS + dy) * SW + (x * SS + dx)) * 3;
        r += px[i]; g += px[i + 1]; b += px[i + 2];
      }
    }
    const o = (y * W + x) * 3;
    out[o] = Math.round(r / (SS * SS));
    out[o + 1] = Math.round(g / (SS * SS));
    out[o + 2] = Math.round(b / (SS * SS));
  }
}

// ---- PNG encode (filter 0, zlib deflate) ----
const CRC_TABLE = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c;
}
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
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(out.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(`${outDir}/entry.png`, png);
