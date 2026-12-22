// The tile grid of a city: building it from a profile, lighting it, and
// painting it as pixels.
import { hash, noise, bayer, rgb, canvas } from './noise';

export const T = 8; // pixels in a tile
export const CHUNK = 16; // tiles in a painted block

export const AIR = 0;
export const SOIL = 1;
export const ROCK = 2;
export const PAVING = 3;
export const BRICK = 4;
export const PLANK = 5; // one-way: you can jump up through it

export const isSolid = (t) => t > AIR && t !== PLANK;

export function buildMap(def) {
  const { W, H } = def;
  const tiles = new Uint8Array(W * H);
  const walls = new Uint8Array(W * H);
  const water = new Uint8Array(W * H);
  const fixed = new Uint8Array(W * H);
  const ground = new Int16Array(W);

  // Surface height: straight lines between control points, roughened a little
  // wherever nothing is built.
  for (let x = 0; x < W; x++) {
    let k = 0;
    while (k < def.profile.length - 2 && def.profile[k + 1][0] <= x) k++;
    const [x0, y0] = def.profile[k];
    const [x1, y1] = def.profile[k + 1];
    let t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
    t = t * t * (3 - 2 * t);
    let y = y0 + (y1 - y0) * t;
    if (!def.flat.some(([a, b]) => x >= a && x <= b)) y += (noise(x * 0.17, 0, def.seed) - 0.5) * 3;
    ground[x] = Math.round(y);
  }
  // A step of one tile can be walked, two cannot, so split those where there is room.
  for (let x = 1; x < W - 2; x++) {
    const rise = ground[x + 1] - ground[x];
    if (Math.abs(rise) !== 2) continue;
    if (Math.abs(ground[x + 2] - ground[x + 1]) === 0) ground[x + 1] -= rise / 2;
    else if (ground[x - 1] === ground[x]) ground[x] += rise / 2;
  }
  for (let x = 0; x < W; x++) {
    for (let y = ground[x]; y < H; y++) {
      const i = y * W + x;
      const deep = y - ground[x];
      tiles[i] = deep > 5 + noise(x * 0.2, 7, def.seed) * 9 ? ROCK : SOIL;
      if (noise(x * 0.11, y * 0.13, def.seed + 5) > 0.77 && deep > 2) tiles[i] = ROCK;
      if (deep > 0) walls[i] = 1;
      const cave = noise(x * 0.085, y * 0.13, def.seed + 9);
      const gap = Math.abs(cave - 0.5) < 0.035 + Math.min(0.03, deep * 0.001);
      if (def.caves !== false && deep > 9 && y < H - 5 && gap) tiles[i] = AIR;
    }
  }

  const map = { W, H, tiles, walls, water, fixed, ground, def };
  const set = (x, y, t) => {
    if (x >= 0 && y >= 0 && x < W && y < H) tiles[y * W + x] = t;
  };
  // Tools for the city files.
  map.fill = (x0, y0, x1, y1, t) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, t);
  };
  map.room = (x0, y0, x1, y1, lining = ROCK, open = {}) => {
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const edge = y < y0 || y > y1 || x < x0 || x > x1;
        if (edge && ((x < x0 && open.left) || (x > x1 && open.right))) continue;
        set(x, y, edge ? lining : AIR);
        if (x >= 0 && y >= 0 && x < W && y < H) walls[y * W + x] = lining === BRICK ? 2 : 1;
      }
    }
  };
  map.protect = (x0, y0, x1, y1) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) if (x >= 0 && y >= 0 && x < W && y < H) fixed[y * W + x] = 1;
    }
  };
  if (def.carve) def.carve(map);
  for (const { x0, x1, y } of def.water || []) {
    for (let x = x0; x <= x1; x++) {
      for (let r = y; r < H; r++) {
        const i = r * W + x;
        if (isSolid(tiles[i])) break;
        water[i] = 1;
      }
    }
  }
  return map;
}

// Light spreads from the open sky and from lamps, and fades faster in rock.
export function lightMap(map) {
  const { W, H, tiles, walls, water, def } = map;
  const sky = new Float32Array(W * H);
  const lamp = new Float32Array(W * H);
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) {
      const i = y * W + x;
      if (isSolid(tiles[i]) || walls[i]) break;
      if (water[i]) break;
      sky[i] = 1;
    }
  }
  for (const [x, y, power = 1] of map.lamps || def.lamps || []) lamp[y * W + x] = power;
  const keep = new Float32Array(W * H);
  for (let i = 0; i < keep.length; i++) keep[i] = isSolid(tiles[i]) ? 0.74 : water[i] ? 0.955 : 0.93;
  // Light can come from the neighbour at `step`, one tile less bright.
  const spread = (L, from, to, step) => {
    for (let i = from; step < 0 ? i < to : i > to; i -= Math.sign(step)) {
      const l = L[i + step] * keep[i];
      if (l > L[i]) L[i] = l;
    }
  };
  for (const L of [sky, lamp]) {
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < H; y++) {
        spread(L, y * W + 1, (y + 1) * W, -1);
        spread(L, (y + 1) * W - 2, y * W - 1, 1);
      }
      spread(L, W, W * H, -W);
      spread(L, W * (H - 1) - 1, -1, W);
    }
  }
  return { sky, lamp };
}

const ramps = (list) => list.map(rgb);

// Paints one block of tiles. Returns what lies behind the player (cave walls,
// deep water) and what lies in front (the ground itself), or null for a side
// with nothing on it.
export function paintChunk(map, cx, cy) {
  const { W, H, tiles, walls, water, def } = map;
  const size = CHUNK * T;
  const make = () => {
    const img = new ImageData(size, size);
    return { img, d: img.data };
  };
  const front = make();
  const back = make();
  const look = def.look;
  const soil = ramps(look.soil);
  const cap = ramps(look.cap);
  const bed = ramps(look.bed || look.cap); // what covers the ground under water
  const rock = ramps(look.rock);
  const paving = ramps(look.paving || look.rock);
  const brick = ramps(look.brick || look.rock);
  const sea = ramps(look.sea);
  const at = (x, y) => (x < 0 || x >= W ? ROCK : y < 0 ? AIR : y >= H ? ROCK : tiles[y * W + x]);
  const put = (d, x, y, c, k = 1) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const j = (y * size + x) * 4;
    d[j] = c[0] * k;
    d[j + 1] = c[1] * k;
    d[j + 2] = c[2] * k;
    d[j + 3] = 255;
  };

  for (let ty = 0; ty < CHUNK; ty++) {
    for (let tx = 0; tx < CHUNK; tx++) {
      const gx = cx * CHUNK + tx;
      const gy = cy * CHUNK + ty;
      if (gx >= W || gy >= H) continue;
      const i = gy * W + gx;
      const type = tiles[i];
      const X0 = gx * T;
      const Y0 = gy * T;
      const nb = [];
      let exposed = false;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const s = isSolid(at(gx + dx, gy + dy));
          nb.push(s);
          if (!s) exposed = true;
        }
      }

      // cave wall or deep water behind, unless this tile hides it
      for (let py = 0; py < T && !(isSolid(type) && !exposed); py++) {
        for (let px = 0; px < T; px++) {
          const X = X0 + px;
          const Y = Y0 + py;
          if (walls[i]) {
            if (walls[i] === 2) {
              const row = Y >> 2;
              const mortar = (Y & 3) === 0 || ((X + (row & 1) * 4) & 7) === 0;
              put(back.d, tx * T + px, ty * T + py, brick[mortar ? 0 : 1], 0.62);
            } else {
              const n = noise(X * 0.16, Y * 0.2, 3) + (noise(X * 0.5, Y * 0.5, 4) - 0.5) * 0.4;
              const deep = gy - map.ground[gx] > 9 + noise(gx * 0.3, 1, 2) * 4;
              const r = deep ? rock : soil;
              put(back.d, tx * T + px, ty * T + py, r[n > 0.62 ? 2 : n > 0.4 ? 1 : 0], 0.56);
            }
          } else if (water[i]) {
            const depth = (gy - look.level) / look.depth + py / T / look.depth;
            const ridge = noise(X * 0.018, 1, 12) * 0.35 + noise(X * 0.06, 2, 12) * 0.12;
            const far = depth > 0.42 + ridge * 0.8 ? 1 : 0;
            const t = Math.min(0.999, Math.max(0, depth * 0.9 + far * 0.14)) * (sea.length - 1);
            const k = Math.min(sea.length - 1, Math.floor(t + bayer(X, Y)));
            put(back.d, tx * T + px, ty * T + py, sea[k]);
          }
        }
      }
      if (type === AIR) {
        // blades and icicles that stick out of the neighbours
        const below = at(gx, gy + 1);
        if (below === SOIL && look.blades && !walls[i]) {
          for (let px = 0; px < T; px++) {
            const h = hash(X0 + px, gy, 21);
            const tall = h > 0.86 ? 3 : h > 0.62 ? 2 : h > 0.35 ? 1 : 0;
            for (let k = 0; k < tall; k++) put(front.d, tx * T + px, ty * T + T - 1 - k, cap[k === tall - 1 ? 3 : 2]);
          }
        }
        continue;
      }
      if (type === PLANK) {
        const wood = ramps(look.wood);
        for (let px = 0; px < T; px++) {
          put(front.d, tx * T + px, ty * T, wood[3]);
          put(front.d, tx * T + px, ty * T + 1, wood[2]);
          put(front.d, tx * T + px, ty * T + 2, wood[(px + gx) % 8 === 0 ? 0 : 1]);
          put(front.d, tx * T + px, ty * T + 3, wood[0]);
        }
        continue;
      }

      const solid = (px, py) => nb[(py < 0 ? 0 : py >= T ? 2 : 1) * 3 + (px < 0 ? 0 : px >= T ? 2 : 1)];
      const airAbove = !nb[1];
      const openCorner = (ax, ay) => !nb[(ay + 1) * 3 + 1] && !nb[3 + ax + 1];

      for (let py = 0; py < T; py++) {
        for (let px = 0; px < T; px++) {
          const X = X0 + px;
          const Y = Y0 + py;
          // round the outer corners
          if (exposed) {
            const l = px < 2;
            const r = px > 5;
            const u = py < 2;
            const b = py > 5;
            const ex = l ? px : 7 - px;
            const ey = u ? py : 7 - py;
            if ((l || r) && (u || b) && ex + ey < 2 && openCorner(l ? -1 : 1, u ? -1 : 1)) continue;
          }
          let edge = 9;
          if (exposed) {
            for (let k = 1; k <= 3 && edge === 9; k++) {
              if (!solid(px - k, py) || !solid(px + k, py) || !solid(px, py - k) || !solid(px, py + k)) edge = k;
            }
          }
          let c;
          if (type === PAVING || type === BRICK) {
            const p = type === PAVING ? paving : brick;
            const bw = type === PAVING ? 16 : 8;
            const bh = type === PAVING ? 8 : 4;
            const row = Math.floor(Y / bh);
            const mortar = Y % bh === 0 || (X + (row & 1) * (bw / 2)) % bw === 0;
            const tone = hash(Math.floor((X + (row & 1) * (bw / 2)) / bw), row, 5);
            c = p[mortar ? 0 : tone > 0.7 ? 3 : tone > 0.25 ? 2 : 1];
            if (airAbove && py === 0) c = p[3];
          } else {
            const p = type === ROCK ? rock : soil;
            const n = noise(X * 0.28, Y * 0.34, type) + (noise(X * 0.8, Y * 0.8, type + 2) - 0.5) * 0.5;
            c = p[n > 0.68 ? 3 : n > 0.42 ? 2 : 1];
            if (type === ROCK) {
              const crack = Math.abs(noise(X * 0.11, Y * 0.17, 31) - 0.5);
              if (crack < 0.018) c = p[0];
            }
            if (edge === 1) c = p[0];
            else if (edge === 2 && n < 0.5) c = p[1];
          }
          if (type === SOIL && airAbove && !(gy > 0 && walls[i - W])) {
            const thick = 3 + Math.floor(hash(X >> 1, 3, 8) * 3);
            const cover = gy > 0 && water[i - W] ? bed : cap;
            if (py < thick) c = cover[py === 0 ? 3 : py < thick - 1 ? 2 : 1];
            if (py === thick) c = soil[0];
          }
          put(front.d, tx * T + px, ty * T + py, c);
        }
      }
    }
  }
  const finish = ({ img, d }) => {
    let k = 3;
    while (k < d.length && !d[k]) k += 4;
    if (k >= d.length) return null;
    const c = canvas(size, size);
    c.getContext('2d').putImageData(img, 0, 0);
    return c;
  };
  return { front: finish(front), back: finish(back) };
}
