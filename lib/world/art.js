// All sprites, drawn from rectangles and small pixel maps. Light comes from
// the left. Every function returns a canvas whose bottom row stands on the
// ground, unless it says otherwise.
import { canvas, hash, noise } from './noise';

const INK = '#1a1c26';

function sheet(w, h, draw) {
  const c = canvas(w, h);
  const g = c.getContext('2d');
  const r = (x, y, w2, h2, col) => {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w2), Math.round(h2));
  };
  draw(r, g);
  return c;
}

function pixels(rows, palette) {
  const w = Math.max(...rows.map((s) => s.length));
  return sheet(w, rows.length, (r) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (palette[row[x]]) r(x, y, 1, 1, palette[row[x]]);
    });
  });
}

// Fills a shape given as spans, with an outline and a shaded right side.
function blob(r, cx, cy, rx, ry, [dark, mid, light, high], seed = 0, leaf = 2.2) {
  for (let y = -ry; y <= ry; y++) {
    for (let x = -rx; x <= rx; x++) {
      const wob = (noise((cx + x) / leaf, (cy + y) / leaf, seed) - 0.5) * 0.42;
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry) + wob;
      if (d > 1) continue;
      const lit = -x / rx - (y / ry) * 1.25 + (noise((cx + x) / 2.4, (cy + y) / 2, seed + 4) - 0.5) * 1.5;
      r(cx + x, cy + y, 1, 1, d > 0.86 && lit < 0.6 ? dark : lit > 1 ? high : lit > 0.25 ? light : lit > -0.6 ? mid : dark);
    }
  }
}

// ---------- the player ----------

const LOOK = {
  k: '#17171d', h: '#2c2b36', s: '#f0bf98', d: '#d29a70', w: '#f3f1ec', b: '#22222b',
  j: '#35527a', J: '#263c5c', o: '#d2331a', O: '#96220f', e: '#17171d', m: '#b87254',
};
const HEAD = [
  '..kkkkkkk...',
  '.kkhhkkkkk..',
  'kkhkkkkkkkk.',
  'kkkkkkkkkkk.',
  'kkkksksskss.',
  'kkdsssssss..',
  '.kdssesses..',
  '.ddsssssss..',
  '..dssssmm...',
  '...ddsss....',
];
const BODY = [
  '..wwwwwwww..',
  '.bbbbbbbbb..',
  '.wwwwwwwww..',
  '.bbbbbbbbb..',
  '.wwwwwwwww..',
  '.bbbbbbbbb..',
  '..wwwwwww...',
];
const LEGS = {
  stand: ['..jjjjjjj...', '..jjjjjjj...', '..jjj.jjj...', '..Jjj.jjj...', '..Jjj.jjj...', '..ooo.oooo..'],
  w1: ['..jjjjjjj...', '..jjjjjjj...', '.JJjj.jjj...', '.JJ....jjj..', 'OJJ....jjj..', 'OO......ooo.'],
  w2: ['..jjjjjjj...', '..jjjjjjj...', '..JJjjjj....', '..JJ.jjj....', '.OJ...jj....', '.OO...ooo...'],
  w3: ['..jjjjjjj...', '..jjjjjjj...', '...jjjJJ....', '...jjj.JJ...', '...jj..JJ...', '...ooo.OO...'],
  jump: ['..jjjjjjj...', '..jjjjjjj...', '.JJjj..jjj..', '.JJ....jjj..', '.OO....ooo..', '............'],
};
const ARMS = {
  down: [[3, 11, 2, 3, 'w'], [3, 12, 2, 1, 'b'], [3, 14, 2, 3, 's']],
  back: [[1, 11, 3, 2, 'w'], [0, 13, 2, 3, 's']],
  fore: [[5, 11, 3, 2, 'w'], [8, 13, 3, 2, 's']],
  up: [[1, 6, 2, 5, 's'], [1, 10, 3, 2, 'w'], [9, 5, 2, 5, 's'], [8, 10, 3, 2, 'w']],
};

export function playerFrames(look = LOOK) {
  const make = (legs, arm, dy = 0) =>
    sheet(14, 25, (r, g) => {
      const paint = (rows, x0, y0) =>
        rows.forEach((row, y) => {
          for (let x = 0; x < row.length; x++) if (look[row[x]]) r(x0 + x, y0 + y, 1, 1, look[row[x]]);
        });
      paint(LEGS[legs], 1, 18);
      paint(BODY, 1, 11 + dy);
      paint(HEAD, 1, 1 + dy);
      for (const [x, y, w, h, c] of ARMS[arm]) r(x + 1, y + dy + 1, w, h, look[c]);
      g.globalCompositeOperation = 'destination-over';
      // a dark outline keeps the figure readable on any ground
      const base = canvas(14, 25);
      base.getContext('2d').drawImage(g.canvas, 0, 0);
      const o = base.getContext('2d');
      o.globalCompositeOperation = 'source-in';
      o.fillStyle = INK;
      o.fillRect(0, 0, 14, 25);
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(base, x, y);
    });
  return {
    stand: [make('stand', 'down'), make('stand', 'down', 0)],
    walk: [make('w1', 'fore'), make('w2', 'down', -1), make('w3', 'back'), make('w2', 'down', -1)],
    jump: [make('jump', 'back')],
    climb: [make('w1', 'up'), make('w3', 'up')],
    swim: [make('w1', 'fore'), make('w3', 'back')],
  };
}

// Volunteers at the festival, in a yellow vest with a grey band.
const VEST = { ...LOOK, w: '#f2dc3a', b: '#c3cad2', j: '#2b2f3d', J: '#1f222d', o: '#3a3230', O: '#2a2422' };
export const volunteers = () => [
  playerFrames({ ...VEST, k: '#7a4c2a', h: '#a56f42' }),
  playerFrames({ ...VEST, k: '#c79a4e', h: '#ecc983', s: '#f6cdae' }),
];

// ---------- plants ----------

export function spruce(h, seed) {
  const w = Math.round(h * 0.56);
  return sheet(w, h, (r) => {
    const cx = w >> 1;
    r(cx - 1, h - 7, 3, 7, '#4a3328');
    r(cx + 1, h - 7, 1, 7, '#33231e');
    const tiers = Math.max(4, Math.round(h / 9));
    for (let i = tiers - 1; i >= 0; i--) {
      const y0 = Math.round((i / tiers) * (h - 12));
      const y1 = y0 + Math.round((h / tiers) * 1.5);
      for (let y = y0; y <= Math.min(y1, h - 5); y++) {
        const t = (y - y0) / (y1 - y0);
        const half = Math.round(((i + 1.2) / tiers) * (w / 2) * (0.25 + t * 0.75) + (hash(y, i, seed) - 0.5) * 2);
        for (let x = -half; x <= half; x++) {
          if (Math.abs(x) === half && hash(x, y, seed) > 0.5) continue;
          const side = x / (half + 1);
          const snow = t < 0.42 - side * 0.22 + (hash(x, y >> 1, seed + 1) - 0.5) * 0.25;
          r(cx + x, y, 1, 1, snow ? (side > 0.35 ? '#b4c8e4' : '#f3f7ff') : side > 0.3 ? '#1a3a3a' : side < -0.35 ? '#36685a' : '#27504b');
        }
      }
    }
  });
}

export function stonePine(h, seed) {
  const w = Math.round(h * 0.95);
  return sheet(w, h, (r) => {
    const cx = w >> 1;
    for (let y = Math.round(h * 0.3); y < h; y++) {
      const lean = Math.round(Math.sin(y / 14 + seed) * 2);
      r(cx - 2 + lean, y, 4, 1, '#7a4a33');
      r(cx - 2 + lean, y, 1, 1, '#a56a47');
      r(cx + 1 + lean, y, 1, 1, '#54301f');
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < h * 0.22; k++) r(cx + s * k * 0.9, h * 0.5 - k * 0.75, 2, 2, '#6b402c');
    }
    const c = ['#2a4a2b', '#3f6a33', '#5f8c3f', '#86ad4e'];
    blob(r, cx - w * 0.2, h * 0.27, w * 0.28, h * 0.12, c, seed);
    blob(r, cx + w * 0.2, h * 0.26, w * 0.28, h * 0.12, c, seed + 2);
    blob(r, cx, h * 0.17, w * 0.34, h * 0.15, c, seed + 3);
  });
}

export function strawberryTree(seed) {
  return sheet(44, 46, (r) => {
    r(20, 26, 4, 20, '#8a4a33');
    r(20, 26, 1, 20, '#b56a48');
    r(16, 22, 3, 8, '#7a4130');
    r(26, 22, 3, 8, '#6a3528');
    blob(r, 22, 17, 20, 15, ['#1f4a2c', '#2f6b36', '#4b8d40', '#77b053'], seed);
    for (let i = 0; i < 16; i++) {
      const x = 6 + hash(i, 1, seed) * 32;
      const y = 6 + hash(i, 2, seed) * 21;
      r(x, y, 2, 2, i % 3 ? '#d2331a' : '#f0a02c');
      r(x, y, 1, 1, '#ffb28a');
    }
  });
}

// One stalk. A grove is many of these, so that each can stand on its own ground.
export function bamboo(h, seed, back) {
  return sheet(36, h, (r) => {
    const c = back ? ['#2f5f3a', '#477f43', '#5f9a4c'] : ['#3d7a3e', '#69a647', '#a5cf63'];
    let x = 17;
    for (let y = h - 1; y >= 0; y--) {
      x = 17 + Math.pow((h - y) / h, 2) * 7 * (hash(5, seed) - 0.4);
      r(x, y, 3, 1, c[1]);
      r(x, y, 1, 1, c[2]);
      r(x + 2, y, 1, 1, c[0]);
      if ((h - y) % 11 === 0) r(x - 1, y, 5, 1, c[0]);
    }
    for (let k = 0; k < 15; k++) {
      const y = k * 4 + hash(k, seed) * 4;
      const s = k % 2 ? 1 : -1;
      const len = 4 + hash(k, seed + 1) * 6;
      for (let q = 0; q < len; q++) r(x + 1 + s * q, y + q * 0.55, 1, q < 2 ? 1 : 2, q > len - 3 ? c[2] : k % 3 ? c[1] : c[0]);
    }
  });
}

export function camphor(seed) {
  return sheet(132, 104, (r) => {
    for (let y = 48; y < 104; y++) {
      const flare = Math.max(0, y - 88) * 0.9;
      const half = 8 + flare + Math.sin(y / 6) * 1;
      r(66 - half, y, half * 2, 1, '#5b4030');
      r(66 - half, y, 3, 1, '#8a6648');
      r(66 + half - 4, y, 4, 1, '#3d2a22');
      if (y % 7 < 3) r(62 + ((y * 5) % 9), y, 2, 1, '#3d2a22');
    }
    for (const [dx, dy] of [[-1, 0.62], [1, 0.55], [-0.45, 1], [0.5, 1]]) {
      for (let k = 0; k < 34; k++) r(64 + dx * k, 56 - dy * k * 0.8, 5 - k / 10, 4, k % 5 ? '#5b4030' : '#4a3328');
    }
    const c = ['#1d4a37', '#2f6d42', '#4f924a', '#86ba58'];
    blob(r, 32, 42, 30, 19, c, seed);
    blob(r, 100, 40, 30, 20, c, seed + 1);
    blob(r, 66, 24, 42, 23, c, seed + 2);
    blob(r, 48, 50, 18, 10, c, seed + 3);
    blob(r, 88, 52, 16, 9, c, seed + 4);
    for (const [x, y] of [[26, 58], [52, 60], [106, 58], [84, 61]]) lantern(r, x, y);
  });
}

function lantern(r, x, y) {
  r(x, y - 5, 1, 5, '#2a1a18');
  r(x - 2, y, 5, 1, '#e8b53c');
  r(x - 3, y + 1, 7, 5, '#d2331a');
  r(x - 2, y + 1, 2, 5, '#ff7a4a');
  r(x + 3, y + 2, 1, 3, '#96220f');
  r(x - 2, y + 6, 5, 1, '#e8b53c');
  r(x, y + 7, 1, 3, '#e8b53c');
}

// ---------- Wenxi ----------

function tileRoof(r, x, y, w, h, lift = 5) {
  for (let i = 0; i < h; i++) {
    const inset = (h - i) * 0.9;
    r(x + inset, y + i, w - inset * 2, 1, i % 3 === 0 ? '#23262f' : '#3c414d');
    for (let k = x + inset; k < x + w - inset; k += 4) r(k, y + i, 1, 1, '#565d6b');
  }
  for (let k = 0; k < 8; k++) {
    r(x - k + 1, y + h - 1 - (k * k * lift) / 64, 2, 3, '#23262f');
    r(x + w - 2 + k, y + h - 1 - (k * k * lift) / 64, 2, 3, '#23262f');
  }
  r(x + h * 0.9, y - 2, w - h * 1.8, 3, '#23262f');
  r(x + h * 0.9 - 2, y - 4, 4, 4, '#23262f');
  r(x + w - h * 0.9 - 2, y - 4, 4, 4, '#23262f');
  r(x, y + h, w, 2, '#14161d');
}

export function wenxiHouse(w = 92, floors = 2, seed = 1) {
  const h = 22 + floors * 27;
  return sheet(w + 20, h, (r) => {
    const x = 10;
    const top = 18;
    r(x + 4, top, w - 8, h - top, '#e9e6da');
    for (let i = 0; i < 90; i++) {
      const px = x + 4 + hash(i, 1, seed) * (w - 10);
      const py = top + hash(i, 2, seed) * (h - top);
      r(px, py, 2 + hash(i, 3, seed) * 5, 1, hash(i, 4, seed) > 0.5 ? '#d6d2c3' : '#f5f3ea');
    }
    r(x + w - 9, top, 5, h - top, '#c9c6ba');
    r(x + 4, h - 5, w - 8, 5, '#8f8f8a');
    for (let k = 0; k < w - 8; k += 7) r(x + 4 + k, h - 5, 1, 5, '#6f706e');
    r(x + 4, top, w - 8, 3, '#a9a698');
    for (let f = 0; f < floors; f++) {
      const y = top + 8 + f * 27;
      if (f > 0) {
        r(x, y - 7, w, 2, '#23262f');
        for (let i = 0; i < 4; i++) r(x + i, y - 5 + i, w - i * 2, 1, i % 2 ? '#3c414d' : '#2c303a');
      }
      const door = f === floors - 1;
      for (let k = 0; k < 3; k++) {
        const wx = x + 12 + k * ((w - 34) / 2);
        if (door && k === 1) {
          r(wx - 2, y - 1, 15, 23, '#5a3524');
          r(wx, y + 1, 5, 21, '#8a5434');
          r(wx + 6, y + 1, 5, 21, '#7a472c');
          r(wx + 4, y + 11, 1, 2, '#e8b53c');
          r(wx + 6, y + 11, 1, 2, '#e8b53c');
          r(wx - 5, y + 2, 2, 14, '#d2331a');
          r(wx + 14, y + 2, 2, 14, '#d2331a');
        } else {
          r(wx, y, 11, 12, '#5a3524');
          r(wx + 1, y + 1, 9, 10, '#f0c263');
          for (let q = 1; q < 9; q += 3) r(wx + q + 1, y + 1, 1, 10, '#7a472c');
          r(wx + 1, y + 4, 9, 1, '#7a472c');
          r(wx + 1, y + 8, 9, 1, '#7a472c');
        }
      }
    }
    tileRoof(r, x - 2, 5, w + 4, 13);
    lantern(r, x + 7, h - 27);
    lantern(r, x + w - 8, h - 27);
  });
}

export function sealStall() {
  return sheet(74, 50, (r) => {
    r(6, 14, 3, 36, '#6b3f2a');
    r(65, 14, 3, 36, '#4d2b1e');
    r(6, 14, 1, 36, '#9a6242');
    tileRoof(r, 3, 4, 68, 9, 4);
    r(8, 14, 58, 4, '#d2331a');
    r(8, 17, 58, 1, '#96220f');
    r(5, 38, 64, 3, '#a56a47');
    r(5, 41, 64, 9, '#6b3f2a');
    for (let k = 0; k < 5; k++) r(9 + k * 12, 42, 9, 7, '#7d4c33');
    // stones, uncut and cut, and one large seal
    r(12, 33, 5, 5, '#8fb29a');
    r(12, 33, 2, 5, '#bcd6bf');
    r(20, 30, 4, 8, '#c9a35c');
    r(20, 30, 1, 8, '#ecd08e');
    r(56, 34, 6, 4, '#a7b7a0');
    r(31, 20, 17, 18, '#96220f');
    r(31, 20, 16, 17, '#d2331a');
    const w = '#fff4ea';
    // the character 朱 in nine by eleven pixels
    ['....#....', '.#..#....', '.#######.', '#...#....', '....#....', '#########', '...###...', '..#.#.#..', '.#..#..#.', '#...#...#', '....#....'].forEach((row, y) => {
      for (let x = 0; x < 9; x++) if (row[x] === '#') r(35 + x, 23 + y, 1, 1, w);
    });
  });
}

export function coveredBridge(w) {
  // stands on the deck: the bottom rows hang below it
  return sheet(w, 92, (r) => {
    const deck = 46;
    for (let x = 0; x < w; x++) {
      const t = (x / (w - 1)) * 2 - 1;
      const arch = Math.round(deck + 6 + t * t * 38);
      if (arch < 91) {
        r(x, arch, 1, 5, x % 9 === 0 ? '#3d251b' : '#7a4a33');
        r(x, arch, 1, 1, '#a56a47');
        if (x % 13 === 0) r(x, deck + 4, 2, arch - deck - 4, '#5a3524');
      }
    }
    r(0, deck, w, 6, '#6b3f2a');
    r(0, deck, w, 1, '#b57b54');
    r(0, deck + 5, w, 1, '#3d251b');
    for (let x = 6; x < w - 4; x += 22) {
      r(x, 16, 3, 30, '#6b2a1c');
      r(x, 16, 1, 30, '#b04a2e');
    }
    for (let x = 0; x < w; x += 4) r(x, 34, 1, 12, '#7a3522');
    r(0, 33, w, 2, '#b04a2e');
    r(0, 40, w, 1, '#8a3a25');
    tileRoof(r, 2, 6, w - 4, 11, 6);
    tileRoof(r, w / 2 - 34, -1 + 3, 68, 8, 5);
    for (let x = 28; x < w - 10; x += 44) lantern(r, x, 22);
  });
}

export function raft() {
  return sheet(58, 26, (r) => {
    for (let k = 0; k < 4; k++) r(2, 20 + k, 52 - k * 2, 1, k % 2 ? '#8a7a3c' : '#c4b15a');
    r(52, 18, 5, 3, '#c4b15a');
    r(12, 13, 9, 7, '#8a5434');
    r(12, 13, 9, 2, '#b57b54');
    r(38, 14, 5, 5, INK);
    r(40, 10, 2, 5, INK);
    r(41, 9, 4, 2, INK);
    r(44, 10, 2, 1, '#f0a02c');
    r(27, 0, 1, 22, '#8a7a3c');
  });
}

export function stoneChunk() {
  return sheet(30, 22, (r) => {
    blob(r, 15, 14, 14, 9, ['#3a5a4e', '#6f9a82', '#a9cbae', '#e6f3dc'], 4, 3.5);
    r(10, 6, 2, 2, '#fff');
    r(18, 9, 1, 3, '#fff');
  });
}

// ---------- gates: every city's portal is a gate that suits it ----------

export function gateWenxi() {
  return sheet(108, 86, (r) => {
    const stone = (x, y, w, h) => {
      r(x, y, w, h, '#a9aa9f');
      r(x, y, 1, h, '#d8d8cb');
      r(x + w - 2, y, 2, h, '#75776f');
    };
    for (const x of [10, 32, 70, 92]) {
      stone(x, 28, 7, 58);
      stone(x - 3, 78, 13, 8);
    }
    stone(8, 42, 92, 7);
    stone(30, 28, 49, 7);
    r(38, 36, 33, 6, '#d2331a');
    for (let k = 0; k < 4; k++) r(42 + k * 7, 37, 4, 4, '#e8b53c');
    tileRoof(r, 4, 32, 32, 7, 5);
    tileRoof(r, 72, 32, 32, 7, 5);
    tileRoof(r, 24, 14, 60, 11, 6);
    r(32, 25, 45, 3, '#96220f');
  });
}

export function gateMadrid() {
  return sheet(148, 84, (r) => {
    const g1 = '#cfc4b0';
    const lit = '#f0e7d3';
    const dark = '#978b78';
    r(4, 26, 140, 58, g1);
    for (let y = 30; y < 84; y += 6) r(4, y, 140, 1, '#b9ad97');
    r(0, 22, 148, 5, lit);
    r(0, 26, 148, 1, dark);
    r(46, 8, 56, 14, g1);
    r(44, 6, 60, 3, lit);
    for (let i = 0; i < 6; i++) r(56 + i * 3, 5 - i, 36 - i * 6, 1, i % 2 ? g1 : lit);
    r(60, 11, 28, 8, '#b3a68f');
    for (let k = 0; k < 7; k++) r(63 + k * 3.4, 13 + (k % 2), 2, 3, '#7d725f');
    for (const x of [12, 34, 112, 134]) {
      r(x - 2, 16, 5, 6, lit);
      r(x - 1, 12, 3, 4, g1);
    }
    const arch = (x, w, y0, round) => {
      for (let y = y0; y < 84; y++) {
        const k = y - y0;
        const inset = round && k < w / 2 ? w / 2 - Math.sqrt(Math.max(0, (w / 2) ** 2 - (w / 2 - k) ** 2)) : 0;
        r(x + inset - 1, y, w - inset * 2 + 2, 1, dark);
        r(x + inset, y, w - inset * 2, 1, '#2f2a33');
      }
    };
    arch(9, 13, 52, false);
    arch(30, 20, 40, true);
    arch(63, 22, 38, true);
    arch(98, 20, 40, true);
    arch(126, 13, 52, false);
    for (const x of [25, 54, 59, 89, 94, 121]) {
      r(x, 30, 3, 54, lit);
      r(x + 3, 30, 1, 54, dark);
      r(x - 1, 28, 6, 3, lit);
    }
    r(140, 27, 4, 57, '#b3a68f');
  });
}

export function gateTrondheim() {
  return sheet(74, 78, (r) => {
    const red = '#b3261b';
    const lit = '#e0523a';
    const dark = '#701410';
    for (const x of [8, 56]) {
      r(x, 18, 10, 60, red);
      r(x, 18, 2, 60, lit);
      r(x + 8, 18, 2, 60, dark);
      r(x - 2, 72, 14, 6, '#8f98a8');
      r(x - 2, 72, 14, 1, '#dbe4f2');
      r(x - 2, 14, 14, 4, red);
      r(x - 2, 14, 14, 1, lit);
      for (let y = 26; y < 70; y += 12) {
        r(x + 3, y, 4, 7, dark);
        r(x + 3, y, 4, 1, '#e8b53c');
      }
    }
    for (let x = 6; x < 68; x++) {
      const t = (x - 37) / 31;
      const y = 6 + t * t * 14;
      r(x, y, 1, 9, red);
      r(x, y, 1, 2, lit);
      r(x, y + 8, 1, 2, dark);
      if (x % 5 === 0) r(x, y + 4, 2, 2, '#e8b53c');
      r(x, y - 2, 1, 2, hash(x, 1, 3) > 0.15 ? '#f3f7ff' : '#b4c8e4');
    }
    r(34, 0, 6, 7, red);
    r(34, 0, 2, 7, lit);
    for (const s of [-1, 1]) for (let k = 0; k < 12; k++) r(37 + s * (19 - k) - 1, 30 - k, 3, 2, red);
  });
}

// ---------- Madrid ----------

const windowRows = (r, x, y, cols, rows, dx, dy, w, h, seed, lit = '#ffd479', off = '#3d4d63') => {
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      r(x + i * dx, y + j * dy, w, h, hash(i, j, seed) > 0.72 ? lit : off);
      r(x + i * dx, y + j * dy, w, 1, hash(i, j, seed) > 0.72 ? '#fff0c4' : '#5f7590');
    }
  }
};

export function shop() {
  return sheet(98, 78, (r) => {
    r(4, 6, 90, 72, '#d98f5c');
    r(4, 6, 2, 72, '#f0b283');
    r(88, 6, 6, 72, '#b06b41');
    r(2, 3, 94, 4, '#f0dcc0');
    for (let k = 0; k < 4; k++) {
      const x = 11 + k * 21;
      r(x, 13, 10, 16, '#f0dcc0');
      r(x + 1, 14, 8, 14, '#4a7a5a');
      r(x + 5, 14, 1, 14, '#35593f');
      r(x - 2, 29, 14, 1, '#2f2a33');
      for (let q = 0; q < 14; q += 2) r(x - 2 + q, 25, 1, 4, '#2f2a33');
    }
    r(8, 45, 82, 33, '#2f2a33');
    r(10, 48, 44, 26, '#ffd98f');
    // shelves of colourful packets
    const packs = ['#d2331a', '#f0a02c', '#6a3d8a', '#3f8a4a', '#2f6fa8', '#f3f1ec'];
    for (let j = 0; j < 3; j++) {
      r(11, 55 + j * 8, 42, 1, '#8a6238');
      for (let i = 0; i < 13; i++) r(12 + i * 3.2, 50 + j * 8, 2, 5, packs[Math.floor(hash(i, j, 2) * 6)]);
    }
    r(60, 50, 16, 28, '#8a5434');
    r(62, 52, 12, 17, '#ffd98f');
    r(73, 63, 2, 2, '#f3f1ec');
    for (let i = 0; i < 86; i++) {
      const stripe = Math.floor(i / 6) % 2;
      r(6 + i, 36, 1, 10 + (i % 6 === 0 || i % 6 === 5 ? 0 : 2), stripe ? '#f3f1ec' : '#d2331a');
    }
    r(6, 35, 86, 1, '#96220f');
    for (let k = 0; k < 3; k++) {
      r(78 + k * 5, 69, 4, 5, '#a56a47');
      r(78 + k * 5, 67, 4, 3, ['#f0a02c', '#d2331a', '#7fb04a'][k]);
    }
  });
}

export function campus() {
  return sheet(176, 92, (r) => {
    r(4, 24, 168, 68, '#b0573c');
    for (let y = 26; y < 92; y += 3) for (let x = 4 + (y % 2) * 3; x < 172; x += 7) r(x, y, 1, 1, '#8f4230');
    r(4, 24, 2, 68, '#d27a58');
    r(2, 20, 172, 5, '#e7dac4');
    r(2, 24, 172, 1, '#a8977c');
    r(62, 6, 52, 86, '#bd6345');
    r(62, 6, 2, 86, '#db8a66');
    r(110, 6, 4, 86, '#8f4230');
    r(58, 2, 60, 5, '#e7dac4');
    windowRows(r, 12, 34, 4, 2, 12, 18, 7, 11, 3);
    windowRows(r, 122, 34, 4, 2, 12, 18, 7, 11, 5);
    windowRows(r, 70, 14, 4, 2, 10, 14, 6, 9, 8);
    for (let x = 4; x < 172; x += 14) {
      if (x > 56 && x < 116) continue;
      r(x + 2, 76, 10, 16, '#5c2a20');
      r(x + 3, 75, 8, 1, '#5c2a20');
      r(x + 4, 74, 6, 1, '#5c2a20');
    }
    r(72, 48, 32, 44, '#e7dac4');
    r(75, 58, 12, 34, '#4a6a86');
    r(89, 58, 12, 34, '#3d5870');
    r(75, 58, 12, 1, '#9cc0d8');
    r(72, 48, 32, 7, '#24508a');
    ['#.#.###.###.#...#', '#.#.#.....#.##.##', '#.#.#....##.#.#.#', '#.#.#.....#.#...#', '###.###.###.#...#'].forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === '#') r(80 + x, 49 + y, 1, 1, '#fff');
    });
  });
}

export function tower() {
  return sheet(84, 196, (r) => {
    r(10, 14, 60, 182, '#3f6688');
    for (let y = 18; y < 176; y += 6) {
      r(10, y, 60, 1, '#28445f');
      for (let x = 12; x < 68; x += 6) {
        const h = hash(x, y, 4);
        r(x, y + 1, 5, 4, h > 0.86 ? '#ffd479' : h > 0.5 ? '#6f9cbd' : '#54809f');
        if (h > 0.6 && h < 0.86) r(x, y + 1, 2, 2, '#b5d6e6');
      }
    }
    r(10, 14, 2, 182, '#a6cde0');
    r(62, 14, 8, 182, '#2c4a66');
    r(8, 10, 64, 5, '#dfe7ea');
    r(36, 0, 2, 10, '#c5ced2');
    r(4, 172, 72, 24, '#dfe7ea');
    r(4, 172, 72, 2, '#fff');
    r(24, 178, 32, 18, '#28445f');
    r(26, 179, 13, 17, '#8fc0d8');
    r(41, 179, 13, 17, '#6fa3bf');
    r(8, 179, 12, 13, '#8fc0d8');
    r(60, 179, 12, 13, '#6fa3bf');
  });
}

export function gym() {
  return sheet(104, 58, (r) => {
    r(3, 8, 98, 50, '#4c5266');
    r(3, 8, 2, 50, '#7c839b');
    r(0, 4, 104, 5, '#2a2d3a');
    r(10, 18, 84, 40, '#1f212c');
    r(12, 20, 80, 38, '#e8c79a');
    r(12, 50, 80, 8, '#3a3d4c');
    // rack, bench and a loaded bar
    for (const x of [30, 72]) {
      r(x, 24, 3, 28, '#2a2d3a');
      r(x, 24, 1, 28, '#6c738a');
    }
    r(18, 32, 68, 2, '#8d95a8');
    for (const [x, h, c] of [[20, 16, '#d2331a'], [24, 16, '#d2331a'], [27, 10, '#2f6fa8'], [76, 10, '#2f6fa8'], [79, 16, '#d2331a'], [83, 16, '#d2331a']]) {
      r(x, 33 - h / 2, 3, h, c);
      r(x, 33 - h / 2, 1, h, '#ff9a78');
    }
    r(40, 44, 26, 3, '#d2331a');
    r(43, 47, 3, 6, '#2a2d3a');
    r(60, 47, 3, 6, '#2a2d3a');
    for (let k = 0; k < 4; k++) r(14, 22 + k * 7, 5, 1, '#c49a68');
  });
}

export function kiosk() {
  return sheet(46, 52, (r) => {
    r(4, 14, 38, 38, '#1f5a4a');
    r(4, 14, 2, 38, '#3f8a70');
    for (let i = 0; i < 12; i++) r(4 + i * 1.6, 13 - i, 38 - i * 3.2, 1, i % 2 ? '#17473a' : '#2a6d59');
    r(2, 13, 42, 2, '#e8b53c');
    r(9, 20, 28, 15, '#ffe7ae');
    r(11, 22, 9, 12, '#fff');
    for (let y = 24; y < 33; y += 2) r(12, y, y === 24 ? 4 : 7, 1, '#7a8794');
    r(23, 22, 12, 12, '#fff');
    r(24, 23, 4, 5, '#d2331a');
    for (let y = 24; y < 33; y += 2) r(29, y, 5, 1, '#7a8794');
    r(4, 36, 38, 2, '#e8b53c');
  });
}

export function metro() {
  return sheet(34, 44, (r) => {
    r(16, 12, 2, 32, '#3a3d4c');
    r(16, 12, 1, 32, '#8d95a8');
    r(6, 2, 22, 13, '#24508a');
    r(6, 2, 22, 1, '#6f9cd0');
    // an arrow pointing down
    r(16, 4, 2, 5, '#fff');
    for (let k = 0; k < 4; k++) r(13 + k, 8 + k, 8 - k * 2, 1, '#fff');
  });
}

export function desk() {
  return sheet(60, 42, (r) => {
    r(3, 26, 54, 3, '#a56a47');
    r(5, 29, 3, 13, '#6b3f2a');
    r(52, 29, 3, 13, '#6b3f2a');
    r(14, 6, 30, 18, INK);
    r(16, 8, 26, 14, '#1f6b5c');
    // three lanes between two corners
    for (let k = 0; k < 13; k++) r(17 + k * 1.9, 20 - k * 0.9, 2, 1, '#d8c98a');
    r(17, 9, 1, 11, '#d8c98a');
    r(17, 9, 22, 1, '#d8c98a');
    r(18, 20, 23, 1, '#d8c98a');
    r(40, 10, 1, 11, '#d8c98a');
    r(17, 19, 3, 2, '#5fb0ff');
    r(39, 9, 2, 2, '#ff6a4a');
    r(27, 24, 4, 2, '#3a3d4c');
    r(18, 25, 18, 1, '#6c738a');
    r(40, 25, 3, 1, '#d2331a');
    r(47, 13, 8, 13, '#2a2d3a');
    r(49, 15, 1, 9, '#5fe0c0');
    r(8, 21, 4, 5, '#d2331a');
    silverCup(r, 46, 0);
  });
}

// Second place. 11 wide, 13 high.
function silverCup(r, x, y) {
  const rows = [
    '.wllllllld.',
    'd.wlllmmd.d',
    'd.wlllmmd.d',
    '.dwlllmmdd.',
    '...wlmmd...',
    '....wmd....',
    '....lmd....',
    '...wlmmd...',
    '..kkkkkkk..',
    '..kbbbbbk..',
    '..kkkkkkk..',
  ];
  const c = { w: '#ffffff', l: '#dfe7ec', m: '#a9b6c0', d: '#6c7a87', k: '#3d2a22', b: '#8a6648' };
  rows.forEach((row, j) => [...row].forEach((q, i) => c[q] && r(x + i, y + 2 + j, 1, 1, c[q])));
}

// The picture on the League of Legends card: the ten tiers as a staircase,
// Liang on the one they reached, and the cup from Trondheim beside it.
const TIERS = ['#6f6a68', '#a5673f', '#a9b6c0', '#e0b040', '#45b5ac', '#35a566', '#6f8fe0', '#a45ad0', '#d2453a', '#f0d890'];

export function rankLadder(w, h, tier) {
  return sheet(w, h, (r, g) => {
    for (let y = 0; y < h; y++) {
      const row = y >> 2;
      for (let x = 0; x < w; x++) {
        const mortar = y % 4 === 0 || (x + (row & 1) * 4) % 8 === 0;
        r(x, y, 1, 1, mortar ? '#241a1d' : hash((x + (row & 1) * 4) >> 3, row, 7) > 0.7 ? '#4a332f' : '#3b2829');
      }
    }
    r(0, h - 5, w, 5, '#241a1d');
    r(0, h - 5, w, 1, '#7d4a38');

    // the cup, on the second step of a podium
    r(9, h - 23, 25, 18, '#6c7a87');
    r(9, h - 23, 25, 2, '#dfe7ec');
    r(9, h - 23, 1, 18, '#a9b6c0');
    ['###', '..#', '###', '#..', '###'].forEach((row, j) =>
      [...row].forEach((q, i) => q === '#' && r(18 + i * 2, h - 18 + j * 2, 2, 2, '#ffffff'))
    );
    silverCup(r, 16, h - 36);

    const step = Math.min(24, Math.floor((w - 52) / 10));
    const x0 = 46 + Math.floor((w - 52 - step * 10) / 2);
    const rise = Math.floor((h - 34) / 10);
    TIERS.forEach((c, i) => {
      const x = x0 + i * step;
      const top = h - 5 - (i + 1) * rise;
      g.globalAlpha = i > tier ? 0.3 : 1;
      r(x, top, step, h - 5 - top, c);
      r(x, top, step, 1, '#ffffff');
      g.globalAlpha = i > tier ? 0.12 : 0.28;
      r(x + step - 2, top + 1, 2, h - 6 - top, '#000000');
      for (let y = top + 6; y < h - 6; y += 5) r(x, y, step - 2, 1, '#000000');
      g.globalAlpha = 1;
      if (i === tier) g.drawImage(playerFrames().stand[0], x + ((step - 14) >> 1), top - 24);
    });
  });
}

export function chest(open) {
  return sheet(20, 18, (r) => {
    if (open) {
      r(1, 0, 18, 6, '#5a3524');
      r(2, 1, 16, 4, '#2b1812');
      r(2, 6, 16, 3, '#ffe08a');
      r(5, 5, 3, 2, '#fff3c4');
    } else {
      r(1, 3, 18, 6, '#9a5f38');
      r(2, 2, 16, 1, '#c98a55');
      r(1, 3, 18, 1, '#c98a55');
    }
    r(1, 9, 18, 9, '#7f4a2c');
    r(1, 9, 18, 1, open ? '#5a3524' : '#4a2a1a');
    r(1, 13, 18, 1, '#5f3520');
    r(1, open ? 9 : 3, 2, open ? 9 : 15, '#e8b53c');
    r(17, open ? 9 : 3, 2, open ? 9 : 15, '#b8842a');
    r(1, 17, 18, 1, '#4a2a1a');
    r(8, 8, 4, 5, '#e8b53c');
    r(9, 10, 2, 2, INK);
  });
}

export function tripod() {
  return sheet(20, 30, (r) => {
    for (let k = 0; k < 16; k++) {
      r(9 - k * 0.45, 14 + k, 1, 1, '#2a2d3a');
      r(11 + k * 0.45, 14 + k, 1, 1, '#2a2d3a');
      r(10, 14 + k, 1, 1, '#4c5266');
    }
    r(3, 4, 14, 9, '#2a2d3a');
    r(3, 4, 14, 1, '#6c738a');
    r(6, 2, 6, 2, '#2a2d3a');
    r(8, 6, 6, 6, '#6c738a');
    r(9, 7, 4, 4, '#1a2c4a');
    r(10, 7, 1, 1, '#cfe8ff');
    r(4, 6, 2, 1, '#d2331a');
  });
}

// Cameras and lenses, to scale: sizes in millimetres, about 3.5 to a pixel.
const MM = 0.28;

export function camera(width, height, finder) {
  const w = Math.round(width * MM);
  const h = Math.round(height * MM);
  const top = finder ? 5 : 1; // how far the viewfinder stands above the body
  return sheet(w, h, (r) => {
    const cx = Math.round(w * 0.56);
    const cy = Math.round((h + top) / 2);
    r(0, top + 1, w, h - top - 2, '#22242f');
    r(1, top, w - 2, h - top, '#22242f');
    r(1, top, w - 2, 1, '#6c738a');
    r(0, top + 2, 6, h - top - 3, '#343746'); // the grip
    r(1, top + 2, 1, h - top - 4, '#565c70');
    r(2, top - 1, 4, 1, '#d2331a'); // the shutter
    r(w - 7, top - 1, 4, 1, '#565c70');
    if (finder) {
      for (let k = 0; k < 5; k++) r(cx - 4 - k * 0.6, 1 + k, 8 + k * 1.2, 1, '#343746');
      r(cx - 4, 0, 8, 1, '#6c738a');
      r(cx - 2, 2, 4, 2, '#1a1c26');
    }
    const R = finder ? 9 : 8;
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.hypot(x, y);
        if (d > R + 0.3) continue;
        r(cx + x, cy + y, 1, 1, d > R - 1 ? '#a9b6c0' : d > R - 3 ? '#12131a' : d > R - 4 ? '#3a3d4c' : x + y < -2 ? '#4f7fb0' : '#1a2c4a');
      }
    }
    r(cx - 3, cy - 3, 2, 1, '#dff0ff');
    r(cx + 2, cy + 2, 1, 1, '#a45ad0');
  });
}

// A flash with its head turned up.
export function flash() {
  return sheet(24, 42, (r) => {
    r(1, 0, 22, 15, '#22242f');
    r(1, 0, 22, 1, '#6c738a');
    r(3, 3, 18, 8, '#e9f2f6');
    r(3, 3, 18, 2, '#ffffff');
    for (let x = 5; x < 20; x += 3) r(x, 5, 1, 6, '#c5d2da');
    r(1, 13, 22, 2, '#12131a');
    r(7, 15, 10, 2, '#565c70');
    r(4, 17, 16, 20, '#22242f');
    r(4, 17, 1, 20, '#565c70');
    r(18, 17, 2, 20, '#12131a');
    r(6, 27, 11, 7, '#7a1d14'); // the window for the focus light
    r(7, 28, 3, 1, '#d2331a');
    r(9, 37, 6, 2, '#565c70');
    r(6, 39, 12, 3, '#12131a');
  });
}

const TINY = {
  0: ['###', '#.#', '#.#', '#.#', '###'],
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '###', '..#', '###'],
  6: ['#..', '#..', '###', '#.#', '###'],
  8: ['###', '#.#', '###', '#.#', '###'],
};

export function lens(width, length, label = '') {
  const w = Math.round(width * MM);
  const h = Math.round(length * MM);
  return sheet(w, h, (r) => {
    r(0, 0, w, h - 1, '#22242f');
    r(0, 0, w, 1, '#4f7fb0'); // the front glass, seen from the side
    r(2, 0, 4, 1, '#dff0ff');
    r(0, 1, 2, h - 2, '#565c70');
    r(w - 3, 1, 3, h - 2, '#12131a');
    const rings = h > 16 ? [[3, h > 28 ? 8 : 6], [h - 8, 3]] : [[3, Math.max(3, h - 7)]];
    for (const [y, n] of rings) for (let x = 1; x < w - 1; x += 2) r(x, y, 1, n, x < 5 ? '#8d95a8' : '#4c5266');
    if (h <= 16) r(5, h - 3, 5, 1, '#f3f1ec');
    [...label].forEach((q, i) =>
      TINY[q].forEach((row, j) =>
        [...row].forEach((on, k) => on === '#' && r(Math.round((w - label.length * 4) / 2) + i * 4 + k, h - 14 + j, 1, 1, '#f3f1ec'))
      )
    );
    r(2, h - 1, w - 4, 1, '#c5ced6'); // the mount
  });
}

// A board with prints pinned to it.
export function photoBoard() {
  return sheet(40, 34, (r) => {
    r(5, 4, 3, 30, '#4b2e20');
    r(32, 4, 3, 30, '#4b2e20');
    r(1, 2, 38, 23, '#6b3f2a');
    r(1, 2, 38, 1, '#cf9466');
    r(3, 4, 34, 19, '#c99a63');
    const print = (x, y, w, h, sky, land) => {
      r(x + 1, y + 1, w, h, '#8a5f36');
      r(x, y, w, h, '#fff');
      r(x + 1, y + 1, w - 2, h - 3, sky);
      r(x + 1, y + Math.floor(h / 2), w - 2, h - 2 - Math.floor(h / 2), land);
    };
    print(5, 6, 10, 9, '#8cc1dc', '#5b7a45');
    print(17, 5, 8, 11, '#f0b483', '#7a4638');
    print(27, 7, 8, 8, '#a9b8d8', '#e6ecf6');
    print(9, 14, 10, 8, '#2f7f8a', '#143f50');
    print(22, 15, 11, 7, '#ffd9a0', '#96603f');
  });
}

export function rowboat() {
  return sheet(36, 11, (r) => {
    r(2, 3, 32, 2, '#c98a55');
    r(3, 5, 30, 2, '#2f6fa8');
    r(5, 7, 26, 2, '#24508a');
    r(8, 9, 20, 1, '#1a3a68');
    r(14, 1, 8, 2, '#8a5434');
  });
}

export function lampPost(snowy) {
  return sheet(12, 40, (r) => {
    r(5, 10, 2, 30, '#23262f');
    r(3, 37, 6, 3, '#23262f');
    r(3, 3, 6, 7, '#ffe08a');
    r(3, 3, 1, 7, '#23262f');
    r(8, 3, 1, 7, '#23262f');
    r(2, 1, 8, 2, snowy ? '#f3f7ff' : '#23262f');
    r(3, 10, 6, 1, '#23262f');
  });
}

// ---------- Trondheim ----------

export function pole() {
  return sheet(4, 34, (r) => {
    r(1, 0, 2, 34, '#d2331a');
    r(1, 0, 1, 34, '#ff6a45');
    r(1, 4, 2, 4, '#fff');
    r(1, 11, 2, 2, '#fff');
    r(0, 32, 4, 2, '#f3f7ff');
  });
}

export function car() {
  return sheet(52, 26, (r) => {
    r(3, 11, 46, 9, '#2f6fa8');
    r(3, 11, 46, 2, '#6fa8d8');
    r(11, 3, 27, 9, '#2f6fa8');
    r(13, 5, 10, 7, '#cfe8f5');
    r(25, 5, 11, 7, '#a5cbe0');
    r(10, 1, 28, 3, '#f3f7ff');
    r(38, 9, 10, 2, '#f3f7ff');
    r(47, 13, 3, 3, '#ffe08a');
    r(2, 13, 2, 4, '#d2331a');
    r(2, 19, 48, 2, '#1d3f63');
    // the camera on the roof
    r(30, 0, 6, 3, INK);
    r(35, 1, 2, 1, '#6fe0ff');
    for (const x of [8, 34]) {
      r(x, 17, 10, 9, INK);
      r(x + 1, 16, 8, 1, INK);
      r(x + 3, 20, 4, 3, '#8d95a8');
    }
  });
}

export function ntnu() {
  return sheet(188, 128, (r) => {
    const st = '#8f8a92';
    const lit = '#b8b2b8';
    const dk = '#645f6b';
    const snow = '#f3f7ff';
    const wall = (x, y, w, h) => {
      r(x, y, w, h, st);
      for (let j = 0; j < h; j += 4) for (let i = (j % 8 ? 4 : 0); i < w; i += 8) r(x + i, y + j, 1, 3, '#79747e');
      r(x, y, 2, h, lit);
      r(x + w - 3, y, 3, h, dk);
    };
    const gable = (x, y, w, h) => {
      for (let i = 0; i < h; i++) {
        const half = ((i + 1) / h) * (w / 2);
        r(x + w / 2 - half, y + i, half * 2, 1, '#4d5563');
        r(x + w / 2 - half, y + i, 3, 1, snow);
        r(x + w / 2 + half - 3, y + i, 3, 1, '#b4c8e4');
      }
    };
    wall(8, 66, 172, 62);
    r(4, 58, 180, 9, '#4d5563');
    r(4, 56, 180, 5, snow);
    wall(76, 30, 36, 98);
    gable(70, 6, 48, 24);
    r(93, 0, 2, 8, dk);
    wall(16, 58, 30, 70);
    gable(11, 40, 40, 18);
    wall(142, 58, 30, 70);
    gable(137, 40, 40, 18);
    const win = (x, y) => {
      r(x - 1, y - 1, 8, 13, lit);
      r(x, y + 1, 6, 10, '#ffd479');
      r(x + 1, y, 4, 1, '#ffd479');
      r(x + 2, y, 1, 11, dk);
      r(x, y + 5, 6, 1, dk);
      r(x - 1, y + 12, 8, 1, snow);
    };
    for (const y of [68, 90]) for (const x of [22, 34, 52, 64, 118, 130, 148, 160]) win(x, y);
    win(84, 46);
    win(98, 46);
    r(88, 64, 13, 13, lit);
    r(90, 66, 9, 9, '#f3f7ff');
    r(94, 67, 1, 4, INK);
    r(94, 70, 3, 1, INK);
    r(83, 96, 22, 32, lit);
    r(86, 100, 16, 28, '#5a3524');
    r(88, 98, 12, 2, '#5a3524');
    r(93, 100, 1, 28, '#2b1812');
    r(82, 88, 24, 7, '#24508a');
    ['#..#.###.#..#.#..#', '##.#..#..##.#.#..#', '#.##..#..#.##.#..#', '#..#..#..#..#..##.'].forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === '#') r(85 + x, 90 + y, 1, 1, '#fff');
    });
  });
}

export function cabin() {
  return sheet(74, 56, (r) => {
    r(8, 24, 58, 32, '#7a4a33');
    for (let y = 24; y < 56; y += 4) {
      r(8, y, 58, 1, '#a56a47');
      r(8, y + 3, 58, 1, '#54301f');
    }
    for (let i = 0; i < 20; i++) {
      r(35 - i * 1.7, 5 + i, 4 + i * 3.4, 1, '#4d3a36');
      r(35 - i * 1.7, 4 + i, 5, 3, '#f3f7ff');
      r(36 + i * 1.7, 4 + i, 5, 3, '#cddcf0');
    }
    for (let i = 0; i < 8; i++) r(36 - i * 1.7, 14 + i, 3 + i * 3.4, 1, '#7a4a33');
    r(52, 4, 7, 14, '#79747e');
    r(51, 2, 9, 3, '#f3f7ff');
    r(15, 32, 14, 12, '#f3f1ec');
    r(16, 33, 12, 10, '#ffd479');
    r(21, 33, 1, 10, '#f3f1ec');
    r(16, 37, 12, 1, '#f3f1ec');
    r(42, 32, 13, 24, '#d2331a');
    r(42, 32, 2, 24, '#ff6a45');
    r(52, 43, 1, 2, '#e8b53c');
    r(6, 53, 62, 3, '#f3f7ff');
  });
}

// A concert tent on a festival night, behind the fences the volunteers put up.
export function concert() {
  return sheet(108, 82, (r) => {
    const w = 104;
    const eaves = 34;
    // where the roof is above each column: two peaks held up by masts
    const roof = (x) => {
      const peak = Math.min(Math.abs(x - 30), Math.abs(x - 74));
      return Math.round(eaves - 24 * Math.pow(Math.max(0, 1 - peak / 31), 1.55));
    };
    for (const [x, c] of [[30, '#d2331a'], [74, '#f0a02c']]) {
      r(x + 1, 0, 1, 14, INK);
      r(x + 2, 1, 7, 2, c);
      r(x + 2, 3, 4, 1, c);
    }
    for (let x = 0; x < w; x++) {
      const top = roof(x);
      const seam = x % 11 === 4;
      r(x + 2, top, 1, eaves - top + 5, seam ? '#a9b8d2' : x % 44 < 30 ? '#f6f8fc' : '#d3deee');
      r(x + 2, top - 1, 1, 1, '#7d8cab');
      r(x + 2, eaves + 3 + (x % 8 < 5 ? 1 : 0), 1, 2, '#8d9cb9');
    }
    // the open side, with the stage
    r(4, 40, 100, 42, '#24143a');
    r(4, 40, 4, 42, '#dfe7f3');
    r(100, 40, 4, 42, '#b6c4dc');
    for (let y = 0; y < 24; y++) r(12, 40 + y, 84, 1, ['#3a1a5c', '#54207a', '#7a2a94', '#a83a9e'][Math.floor(y / 6)]);
    for (const [x, lean, c] of [[24, 7, '#ff8ad0'], [40, 3, '#ffd479'], [66, -3, '#6fe0ff'], [82, -7, '#ff8ad0']]) {
      r(x - 2, 41, 5, 3, INK);
      for (let y = 0; y < 18; y++) r(x + (lean * y) / 18 - y / 7, 44 + y, 1 + y / 3.5, 1, `${c}66`);
      r(x - 1, 43, 3, 1, c);
    }
    r(20, 62, 68, 3, '#1a0f2a');
    for (const x of [13, 87]) {
      r(x, 48, 8, 17, INK);
      for (const y of [50, 56]) {
        r(x + 2, y, 4, 4, '#4a4f63');
        r(x + 3, y + 1, 2, 2, '#8d95a8');
      }
    }
    // the band: a singer, a guitar and drums
    r(52, 48, 4, 4, '#f0bf98');
    r(52, 47, 4, 2, INK);
    r(51, 52, 6, 6, '#f3f7ff');
    r(52, 58, 2, 4, INK);
    r(55, 58, 2, 4, INK);
    r(57, 51, 3, 1, '#f0bf98');
    r(60, 49, 1, 13, '#aab1bb');
    r(34, 50, 4, 4, '#d29a70');
    r(34, 49, 4, 2, '#7a4c2a');
    r(33, 54, 6, 5, '#2f6fa8');
    r(34, 59, 1, 3, INK);
    r(37, 59, 1, 3, INK);
    for (let i = 0; i < 9; i++) r(31 + i, 58 - i / 2, 1, 2, i < 4 ? '#d2331a' : '#e8b53c');
    r(72, 49, 4, 4, '#f0bf98');
    r(68, 55, 12, 7, '#d2331a');
    r(70, 56, 8, 5, '#f3f7ff');
    r(66, 53, 4, 1, '#e8b53c');
    r(79, 52, 4, 1, '#e8b53c');
    // the public
    for (let i = 0; i < 17; i++) {
      const x = 9 + i * 5.4;
      const y = 64 + Math.round(hash(i, 1, 8) * 4);
      const c = ['#120b1e', '#1e1430', '#2a1a3e'][i % 3];
      r(x, y, 5, 5, c);
      r(x - 1, y + 5, 7, 14, c);
      if (hash(i, 2, 8) > 0.55) r(x + (i % 2 ? 5 : -1), y - 5, 2, 10, c);
    }
    // the fences, one after another
    for (let k = 0; k < 5; k++) {
      const x = 1 + k * 21.4;
      r(x, 68, 20, 2, '#dfe6ee');
      r(x, 79, 20, 1, '#97a3b4');
      for (let i = 0; i < 20; i += 3) r(x + i, 70, 1, 9, '#b6c0ce');
      r(x, 68, 1, 14, '#f3f7ff');
      r(x + 19, 68, 1, 14, '#8d99aa');
      r(x + 1, 81, 4, 1, '#5b6576');
      r(x + 15, 81, 4, 1, '#5b6576');
    }
    // the sign over the entrance
    r(39, 28, 29, 11, INK);
    r(40, 29, 27, 9, '#d2331a');
    ['#..#.#..#..##.', '#..#.#.#..#..#', '#..#.##...####', '#..#.#.#..#..#', '.##..#..#.#..#'].forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row[x] === '#') r(46 + x, 31 + y, 1, 1, '#fff');
    });
  });
}

export function wharves() {
  const cols = [
    ['#b3392b', '#d8604a', '#7f2219'],
    ['#d99a35', '#f2c164', '#a06c1e'],
    ['#e6e0d0', '#fffaf0', '#b5ae9c'],
    ['#3f7a5c', '#63a37f', '#2a5640'],
    ['#8a3a2a', '#b35c45', '#5f2419'],
  ];
  return sheet(212, 104, (r) => {
    cols.forEach(([c, l, d], k) => {
      const x = 4 + k * 41;
      const w = 38;
      const top = 22 + [0, 6, 2, 8, 3][k];
      for (let p = 0; p < 5; p++) {
        r(x + 1 + p * 8.6, 84, 3, 20, '#54382b');
        r(x + 1 + p * 8.6, 84, 1, 20, '#7f5a45');
      }
      r(x, top, w, 84 - top, c);
      for (let q = 0; q < w; q += 3) r(x + q, top, 1, 84 - top, q % 6 ? d : c);
      r(x, top, 2, 84 - top, l);
      for (let i = 0; i < 17; i++) {
        const half = (i / 17) * (w / 2 + 3);
        r(x + w / 2 - half, top - 17 + i, half * 2, 1, c);
        r(x + w / 2 - half - 1, top - 18 + i, 4, 2, '#f3f7ff');
        r(x + w / 2 + half - 3, top - 18 + i, 4, 2, '#cddcf0');
      }
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) {
          const wx = x + 5 + i * 11;
          const wy = top + 6 + j * 16;
          if (wy > 72) continue;
          const on = hash(i, j, k) > 0.45;
          r(wx - 1, wy - 1, 8, 10, '#f3f1ec');
          r(wx, wy, 6, 8, on ? '#ffd479' : '#3d4d63');
          r(wx + 3, wy, 1, 8, '#f3f1ec');
          r(wx, wy + 4, 6, 1, '#f3f1ec');
        }
      }
      r(x + w / 2 - 1, top - 12, 3, 6, '#54382b');
      r(x, 82, w, 3, '#54382b');
    });
  });
}

export function climbingWall(w, h) {
  return sheet(w, h, (r) => {
    r(0, 0, w, h, '#c9a57c');
    for (let y = 0; y < h; y += 16) r(0, y, w, 1, '#a88560');
    for (let x = 0; x < w; x += 16) r(x, 0, 1, h, '#a88560');
    r(0, 0, 2, h, '#e6c79d');
    r(w - 3, 0, 3, h, '#8f6e4c');
    const c = ['#d2331a', '#2f6fa8', '#f0a02c', '#3f8a4a', '#6a3d8a'];
    for (let i = 0; i < (w * h) / 95; i++) {
      const x = 4 + hash(i, 1, 6) * (w - 11);
      const y = 3 + hash(i, 2, 6) * (h - 8);
      const k = c[Math.floor(hash(i, 3, 6) * 5)];
      r(x, y, 3 + hash(i, 4, 6) * 2, 2, k);
      r(x + 1, y + 2, 2, 1, INK);
      r(x, y, 1, 1, '#fff');
    }
    r(-2, 0, w + 4, 3, '#f3f7ff');
  });
}

export function boat() {
  return sheet(72, 46, (r) => {
    r(3, 27, 64, 4, '#f3f1ec');
    r(5, 31, 60, 5, '#b3261b');
    r(8, 36, 54, 4, '#8a1d14');
    r(12, 40, 46, 3, '#5f130e');
    r(26, 14, 20, 13, '#f3f1ec');
    r(28, 17, 7, 6, '#3d4d63');
    r(37, 17, 7, 6, '#3d4d63');
    r(24, 12, 24, 3, '#d99a35');
    r(35, 0, 2, 12, '#54382b');
    r(37, 1, 8, 5, '#d2331a');
    r(39, 1, 2, 5, '#fff');
    r(37, 3, 8, 1, '#fff');
    r(40, 1, 1, 5, '#24508a');
    r(37, 3, 8, 1, '#24508a');
  });
}

export function valves() {
  return sheet(86, 52, (r) => {
    const y1 = '#e0a21c';
    const l = '#ffd45e';
    const d = '#97660f';
    r(6, 6, 74, 5, y1);
    r(6, 6, 74, 1, l);
    for (const x of [6, 76]) {
      r(x, 6, 5, 46, y1);
      r(x, 6, 1, 46, l);
      r(x + 4, 6, 1, 46, d);
    }
    r(2, 49, 13, 3, d);
    r(72, 49, 13, 3, d);
    r(14, 14, 44, 28, y1);
    r(14, 14, 44, 1, l);
    r(14, 41, 44, 1, d);
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 3; i++) {
        const x = 18 + i * 14;
        const y = 17 + j * 13;
        r(x + 1, y, 8, 10, '#dfe7ea');
        r(x, y + 1, 10, 8, '#dfe7ea');
        r(x + 1, y + 1, 8, 8, '#2b3a40');
        if ((i + j) % 2) r(x + 2, y + 4, 6, 2, '#d2331a');
        else r(x + 4, y + 2, 2, 6, '#d2331a');
      }
    }
    r(62, 16, 12, 36, '#7f9296');
    r(62, 16, 2, 36, '#b5c5c6');
    r(60, 14, 16, 3, '#dfe7ea');
    r(0, 45, 60, 4, '#62777a');
    r(0, 45, 60, 1, '#93a7a8');
  });
}

export function recorder() {
  return sheet(26, 28, (r) => {
    r(4, 8, 18, 14, '#e0a21c');
    r(4, 8, 18, 1, '#ffd45e');
    r(6, 10, 14, 8, '#0f2b30');
    for (let k = 0; k < 6; k++) r(7 + k * 2, 14 - Math.round(Math.sin(k * 1.9) * 2), 1, 1, '#6fe0c0');
    r(2, 22, 22, 3, '#3a4a50');
    r(4, 25, 3, 3, '#3a4a50');
    r(19, 25, 3, 3, '#3a4a50');
    r(12, 0, 2, 8, '#8d95a8');
    r(11, 0, 4, 2, '#d2331a');
  });
}

export function bottle() {
  return sheet(24, 14, (r) => {
    r(2, 5, 15, 8, '#3f9a7a');
    r(2, 5, 15, 2, '#a5e6c8');
    r(17, 7, 5, 4, '#3f9a7a');
    r(21, 7, 3, 4, '#a56a47');
    r(5, 7, 9, 4, '#fff4d6');
    r(5, 8, 9, 1, '#d2331a');
  });
}

// A table with a lamp and a game of chess that nobody has finished.
export function study() {
  return sheet(46, 34, (r) => {
    r(2, 18, 42, 3, '#a56a47');
    r(2, 18, 42, 1, '#cf9466');
    r(5, 21, 3, 13, '#6b3f2a');
    r(38, 21, 3, 13, '#6b3f2a');
    r(8, 16, 22, 2, '#3d251b');
    for (let k = 0; k < 11; k++) r(8 + k * 2, 16, 2, 1, k % 2 ? '#f3ead2' : '#6b3f2a');
    const piece = (x, h, col) => {
      r(x, 16 - h, 2, h, col);
      r(x - 1, 15, 4, 1, col);
    };
    piece(10, 7, '#f3ead2');
    r(10, 7, 2, 1, '#f3ead2');
    piece(15, 4, '#f3ead2');
    piece(21, 4, '#22242f');
    piece(26, 7, '#22242f');
    r(25, 8, 4, 1, '#22242f');
    r(35, 9, 2, 9, '#5c626d');
    r(33, 17, 6, 1, '#5c626d');
    r(32, 4, 8, 5, '#d2331a');
    r(33, 3, 6, 1, '#d2331a');
    r(33, 9, 6, 1, '#fff3c4');
  });
}

export function fish(c) {
  return pixels(['..aaa...b', '.aabaaabb', 'aaaaaaaab', '.acaaaabb', '..aaa...b'], { a: c[0], b: c[1], c: INK });
}

// ---------- the bar in the gym ----------

// Weight, height and thickness on screen, and the colour used in competitions.
const PLATES = [
  [25, 26, 4, '#d3301b'],
  [20, 26, 4, '#2c64ab'],
  [15, 23, 4, '#e0b02c'],
  [10, 19, 3, '#3a8f4d'],
  [5, 14, 3, '#e6e4dc'],
  [2.5, 11, 2, '#3a3d47'],
  [1.25, 9, 2, '#aab1bb'],
  [0.5, 7, 1, '#aab1bb'],
  [0.25, 6, 1, '#8b929d'],
];

// A 20 kg bar seen from the front, loaded to `kg`.
export function barbell(kg) {
  const w = 118;
  const h = 28;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  const r = (x, y, a, b, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, a, b);
    g.fillRect(w - x - a, y, a, b);
  };
  const mid = h / 2;
  r(26, mid - 1, 33, 2, '#9aa2ad'); // the part you hold
  r(26, mid - 1, 33, 1, '#c9d0d8');
  r(0, mid - 2, 26, 4, '#8b929d'); // the sleeves
  r(0, mid - 2, 26, 1, '#c9d0d8');
  r(26, mid - 4, 2, 8, '#5c626d');
  let left = (kg - 20) / 2;
  let x = 26;
  for (const [weight, tall, thick, col] of PLATES) {
    while (left >= weight - 1e-6) {
      left -= weight;
      x -= thick;
      r(x, mid - tall / 2, thick, tall, col);
      r(x, mid - tall / 2, thick, 1, 'rgba(255,255,255,.4)');
      r(x, mid + tall / 2 - 2, thick, 2, 'rgba(0,0,0,.25)');
      r(x, mid - tall / 2, 1, tall, 'rgba(0,0,0,.3)');
    }
  }
  r(x - 2, mid - 3, 2, 6, '#3a3d47'); // the collar
  return c;
}
