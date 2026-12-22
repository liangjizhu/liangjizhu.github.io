// The world: moving, looking, digging and drawing.
import { T, CHUNK, AIR, BRICK, PLANK, buildMap, isSolid, lightMap, paintChunk } from './terrain';
import { bayer, canvas, hash, noise, rgb } from './noise';
import { chest, fish, photoBoard, playerFrames, volunteers } from './art';
import { cities } from './cities';
import { SHOT } from './lens';
import { loadImage, runWhileVisible } from '../gl';

export { allThings } from './cities';

const RUN = 82;
const JUMP = 214;
const GRAVITY = 620;
const BOX = { w: 8, h: 21 };
const REACH = 5.5 * T;
const SUN = 13;
const NIGHT = [0.5, 0.57, 0.8]; // moonlight
const DUSK = 'rgba(9,16,42,.8)'; // over the hills, once the sun is down
const BY_NIGHT = { wenxi: 'fireflies', madrid: 'shooting stars', trondheim: 'northern lights' };

// ---------- pictures that depend on the size of the window ----------

function paintSky(look, w, h) {
  // The dither repeats every four pixels, so a strip that wide is enough.
  const strip = canvas(4, h);
  const s = strip.getContext('2d');
  const img = s.createImageData(4, h);
  const stops = look.sky.map(rgb);
  const levels = 22;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < 4; x++) {
      const t = Math.min(0.9999, (y / (h * 0.74)) * 1);
      const q = Math.min(1, Math.floor(t * levels + bayer(x, y)) / levels) * (stops.length - 1);
      const k = Math.min(stops.length - 2, Math.floor(q));
      const j = (y * 4 + x) * 4;
      for (let i = 0; i < 3; i++) img.data[j + i] = stops[k][i] + (stops[k + 1][i] - stops[k][i]) * (q - k);
      img.data[j + 3] = 255;
    }
  }
  s.putImageData(img, 0, 0);
  const c = canvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = g.createPattern(strip, 'repeat');
  g.fillRect(0, 0, w, h);
  const [sx, sy] = sunAt(look, w, h);
  g.fillStyle = look.sun[2];
  for (let y = -SUN; y <= SUN; y++) {
    for (let x = -SUN; x <= SUN; x++) {
      if (x * x + y * y <= SUN * SUN) g.fillRect(sx + x, sy + y, 1, 1);
    }
  }
  return c;
}

// The middle of the sun, and of the moon. Beside the title on a phone.
function sunAt(look, w, h) {
  return [Math.round(w * (w < 260 ? 0.87 : look.sun[0])), Math.round(h * look.sun[1])];
}

// The sky after a click on the sun. Everything drawn here is dimmed again by
// the moonlight, so the colours are lighter than they end up.
function paintNight(look, w, h) {
  const c = paintSky({ ...look, sky: ['#0b1330', '#121d45', '#22356a', '#3b5288'] }, w, h);
  const g = c.getContext('2d');
  for (let i = 0; i < (w * h) / 900; i++) {
    const big = hash(i, 5) > 0.9 ? 2 : 1;
    g.fillStyle = `rgba(255,255,255,${0.35 + hash(i, 4) * 0.65})`;
    g.fillRect(Math.round(hash(i, 1) * w), Math.round(hash(i, 2) ** 1.4 * h * 0.7), big, big);
  }
  const [sx, sy] = sunAt(look, w, h);
  for (let y = -SUN; y <= SUN; y++) {
    for (let x = -SUN; x <= SUN; x++) {
      if (x * x + y * y > SUN * SUN) continue;
      const sea = noise(x * 0.17 + 9, y * 0.17 + 4, 3) > 0.56;
      g.fillStyle = sea ? '#d5dbe6' : '#ffffff';
      g.fillRect(sx + x, sy + y, 1, 1);
    }
  }
  return c;
}

function paintCloud(colours, seed) {
  const w = 70 + Math.round(hash(seed, 1) * 70);
  const h = 26;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  const top = (x) => {
    let y = h;
    for (let k = 0; k < 6; k++) {
      const r = 7 + hash(seed, k + 9) * 11;
      const cx = r + 1 + hash(seed, k + 2) * (w - r * 2 - 2);
      const d = r * r - (x - cx) * (x - cx);
      if (d > 0) y = Math.min(y, h - 4 - Math.sqrt(d));
    }
    return y;
  };
  for (let x = 0; x < w; x++) {
    const t = Math.round(top(x));
    for (let y = t; y < h - 2; y++) {
      const d = y - t;
      g.fillStyle = colours[d < 5 + hash(x >> 2, seed) * 3 ? 0 : d < 13 ? 1 : 2];
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

// The row of shapes between the mountains and the street.
function paintNear(look, seed) {
  const w = 900;
  const h = 150;
  const c = canvas(w, h);
  const g = c.getContext('2d');
  look.near.forEach((colour, layer) => {
    g.fillStyle = colour;
    if (look.forest) {
      for (let i = 0; i < 120; i++) {
        const x = hash(i, layer, seed) * w;
        const th = 26 + hash(i, layer + 4, seed) * 34 - layer * 8;
        const base = h - 46 + layer * 26 + Math.sin(x / 70 + layer) * 8;
        for (let y = 0; y < th; y++) {
          const half = Math.max(0.5, ((y % 9) / 9) * 5 + (y / th) * 6);
          g.fillRect(Math.round(x - half), Math.round(base - th + y), Math.round(half * 2), 1);
        }
      }
      for (let x = 0; x < w; x++) g.fillRect(x, Math.round(h - 48 + layer * 26 + Math.sin(x / 70 + layer) * 8), 1, h);
    } else if (look.skyline) {
      let x = 0;
      let i = 0;
      while (x < w) {
        const bw = 14 + hash(i, layer, seed) * 26;
        const four = layer === 0 && i % 17 > 11;
        const bh = four ? 96 + (i % 4) * 9 : 28 + hash(i, layer + 3, seed) * 30 - layer * 8;
        const base = h - 24 + layer * 14;
        g.fillStyle = colour;
        g.fillRect(Math.round(x), Math.round(base - bh), Math.round(four ? 13 : bw), Math.round(bh + 60));
        if (!four && hash(i, 9, seed) > 0.6) {
          g.fillRect(Math.round(x + bw / 2 - 3), Math.round(base - bh - 9), 6, 9);
          g.fillRect(Math.round(x + bw / 2 - 1), Math.round(base - bh - 15), 2, 6);
        }
        g.fillStyle = 'rgba(255,236,196,.5)';
        for (let k = 0; k < bh / 7 - 1; k++) {
          for (let q = 3; q < (four ? 11 : bw - 3); q += 5) {
            if (hash(i * 31 + q, k, seed + layer) > 0.72) g.fillRect(Math.round(x + q), Math.round(base - bh + 4 + k * 7), 2, 3);
          }
        }
        x += four ? 22 : bw + (hash(i, 5, seed) > 0.8 ? 5 : 0);
        i++;
      }
    } else {
      for (let x = 0; x < w; x++) {
        const t = (x / w) * Math.PI * 2;
        const y = h - 62 + layer * 26 + Math.sin(t * 2 + layer * 2) * 16 + Math.sin(t * 5 + layer) * 7 + noise(x * 0.18, layer, seed) * 6;
        g.fillRect(x, Math.round(y), 1, h);
      }
      for (let i = 0; i < 46; i++) {
        const x = hash(i, layer + 20, seed) * w;
        const base = h - 50 + layer * 26 + Math.sin(((x / w) * Math.PI * 2) * 2 + layer * 2) * 16;
        const r = 5 + hash(i, layer + 21, seed) * 8;
        for (let y = -r; y <= r; y++) {
          const half = Math.sqrt(r * r - y * y) * (0.9 + noise(y * 0.7, i, seed) * 0.4);
          g.fillRect(Math.round(x - half), Math.round(base - r * 0.7 + y), Math.round(half * 2), 1);
        }
      }
    }
  });
  return c;
}

// ---------- a city, ready to be shown ----------

// The part of a picture that touches the ground, as first and last column.
function footprint(img) {
  const row = img.getContext('2d').getImageData(0, img.height - 1, img.width, 1).data;
  let a = 0;
  let b = img.width - 1;
  while (a < b && !row[a * 4 + 3]) a++;
  while (b > a && !row[b * 4 + 3]) b--;
  return a < b ? [a, b] : [0, img.width - 1];
}

// Builds a city in small pieces, so that it can be done between two frames.
function* building(id, found, boards) {
  const def = cities[id];
  const map = buildMap(def);
  yield;
  const city = { id, def, map, light: lightMap(map), chunks: new Map() };
  yield;
  city.near = paintNear(def.look, def.seed);
  yield;
  const place = (o) => {
    const img = o.chest ? chest(found.has(o.id)) : o.art();
    const row = o.y != null ? o.y : map.ground[Math.round(o.x)];
    const px = Math.round(o.x * T + T / 2 - img.width / 2);
    const [a, b] = footprint(img);
    return { ...o, img, px, py: Math.round(row * T - img.height + (o.sink || 0)), foot: [px + a, px + b] };
  };
  city.decor = [];
  for (const o of def.decor) {
    city.decor.push(place(o));
    yield;
  }
  // A board with photos, for a city that has any.
  const board = boards.includes(id) ? [{ id: `photos:${id}`, x: def.board, art: photoBoard }] : [];
  city.things = [];
  for (const o of [...def.things, ...board]) {
    city.things.push(place(o));
    yield;
  }
  city.gates = def.gates.map((g) => ({ ...place(g), gate: true }));
  yield;
  city.clouds = Array.from({ length: 7 }, (_, i) => ({
    img: paintCloud(def.look.cloud, def.seed + i * 7),
    x: hash(i, 1, def.seed),
    y: hash(i, 2, def.seed),
    v: 1.5 + hash(i, 3, def.seed) * 3,
  }));
  city.fish = Array.from({ length: def.fish || (def.flows ? 5 : 3) }, (_, i) => {
    const pool = def.water[def.water.length - 1];
    const colours = [['#e88a4a', '#c25a2a'], ['#8fb4c4', '#5a8090'], ['#d8c05a', '#a08530']][i % 3];
    return {
      img: fish(colours),
      x: (pool.x0 + 6 + hash(i, 1, 4) * (pool.x1 - pool.x0 - 12)) * T,
      d: 0.25 + hash(i, 2, 4) * 0.6,
      v: (hash(i, 3, 4) > 0.5 ? 1 : -1) * (7 + hash(i, 4, 4) * 9),
      pool,
    };
  });
  city.columns = () => {
    // top and bottom of the water in each column
    const { W, H, water } = map;
    city.water = [];
    for (let x = 0; x < W; x++) {
      let a = -1;
      let b = -1;
      for (let y = 0; y < H; y++) {
        if (!water[y * W + x]) continue;
        if (a < 0) a = y;
        b = y;
      }
      city.water.push(a < 0 ? null : [a, b + 1]);
    }
  };
  city.columns();
  // The first row of each column with nothing but ground, cave or water from there on down.
  city.cover = Array.from({ length: map.W }, (_, x) => {
    let y = map.H - 1;
    while (y >= 0 && (map.tiles[y * map.W + x] || map.walls[y * map.W + x] || map.water[y * map.W + x])) y--;
    return y + 1;
  });
  // The room behind the brick. Returns whether this dig has opened it.
  city.breach = (tx, ty) => {
    const v = def.vault;
    if (!v || map.lamps) return false;
    const [x0, y0, x1, y1] = v.room;
    const inside = tx >= x0 - 1 && tx <= x1 + 1 && ty >= y0 - 1 && ty <= y1 + 1;
    if (!inside && (tx !== v.brick[0] || ty !== v.brick[1])) return false;
    map.room(x0, y0, x1, y1, BRICK);
    if (inside) map.tiles[ty * map.W + tx] = AIR;
    map.lamps = [...def.lamps, v.lamp];
    city.things.push(place(v.thing));
    return true;
  };
  return city;
}

// ---------- the engine ----------

export async function startWorld({ canvas: view, startCity, found, boards, escort, onNear, onOpen, onCity, onNight, onTick, onReady }) {
  const g = view.getContext('2d', { alpha: false });
  const [farWenxi, farMadrid, farTrondheim, droneImg] = await Promise.all(
    ['wenxi-far', 'madrid-far', 'trondheim-far', 'drone'].map((n) => loadImage(`/world/${n}.webp`))
  );
  const far = { wenxi: farWenxi, madrid: farMadrid, trondheim: farTrondheim };
  const frames = playerFrames();
  const crew = volunteers();
  const flipped = new Map();
  const flip = (img) => {
    if (!flipped.has(img)) {
      const c = canvas(img.width, img.height);
      const k = c.getContext('2d');
      k.translate(img.width, 0);
      k.scale(-1, 1);
      k.drawImage(img, 0, 0);
      flipped.set(img, c);
    }
    return flipped.get(img);
  };

  // The same picture after sunset.
  const dimmed = new Map();
  const dim = (img) => {
    if (!dimmed.has(img)) {
      const c = canvas(img.width, img.height);
      const k = c.getContext('2d');
      k.drawImage(img, 0, 0);
      k.globalCompositeOperation = 'source-atop';
      k.fillStyle = DUSK;
      k.fillRect(0, 0, c.width, c.height);
      dimmed.set(img, c);
    }
    return dimmed.get(img);
  };

  const opened = {};
  const sites = {};
  // One more piece of a city. Returns whether it is ready.
  const build = (id) => {
    if (opened[id]) return true;
    const { done, value } = (sites[id] ||= building(id, found, boards)).next();
    if (done) opened[id] = value;
    return done;
  };
  const visit = (id) => {
    while (!build(id));
    return opened[id];
  };
  let city = visit(startCity);
  let W = 1, H = 1, scale = 3, sky = {}, light = null, lctx = null, limg = null;
  let time = 0, tick = 0, near = null, swap = null, calm = false, paused = false;
  let hover = null;
  let night = false, dusk = 0; // `dusk` runs from 0, day, to 1, night
  let curtain = null;
  let fold = null;
  const bits = [];
  const keys = { left: false, right: false, jump: false, down: false };
  const me = { x: 0, y: 0, vx: 0, vy: 0, face: 1, ground: false, air: 0, step: 0, wet: false, climb: false, lift: 0 };
  const cam = { x: 0, y: 0 };
  const drone = { x: 0, y: 0, face: 1 };

  const at = (tx, ty) => {
    const { W: w, H: h, tiles } = city.map;
    if (tx < 0 || tx >= w || ty >= h) return 2;
    return ty < 0 ? AIR : tiles[ty * w + tx];
  };
  const wetAt = (px, py) => {
    const { W: w, H: h, water } = city.map;
    const tx = Math.floor(px / T);
    const ty = Math.floor(py / T);
    return tx >= 0 && ty >= 0 && tx < w && ty < h && water[ty * w + tx] === 1;
  };

  // How far down the window the ground is. A phone needs room for the buttons.
  const level = () => (W < 260 ? 0.62 : 0.74);
  // Where the visitor entered this city. The title of the city hangs there.
  const entry = { x: 0, y: 0, face: 1 };
  const inside = (c, gate) => gate.x + (gate.x < c.map.W / 2 ? 6 : -6);
  const standing = (c, tx) => ({ x: tx * T + T / 2, y: c.map.ground[Math.round(tx)] * T, face: tx < c.map.W / 2 ? 1 : -1 });
  const put = (tx) => {
    const { x, y } = standing(city, tx);
    me.x = x;
    me.y = y;
    me.vx = me.vy = me.lift = 0;
    Object.assign(entry, { x: me.x, y: me.y, face: me.face });
    aim(1);
  };
  const lookAt = (who = me, c = city) => {
    const lead = who.face * Math.min(26, W * 0.08);
    const x = who.x + lead - W / 2;
    const y = who.y - H * level();
    return [
      Math.max(0, Math.min(c.map.W * T - W, x)),
      Math.max(0, Math.min(c.map.H * T - H, y)),
    ];
  };
  function aim(k) {
    const [x, y] = lookAt();
    cam.x += (x - cam.x) * k;
    cam.y += (y - cam.y) * k;
  }

  const resize = () => {
    const rect = view.getBoundingClientRect();
    if (!rect.width || !rect.height) return; // hidden, or on its way out
    const dpr = window.devicePixelRatio || 1;
    // Whole device pixels only, so that every pixel of the art has the same size.
    const want = Math.max(Math.min(rect.height / 270, rect.width / 172), Math.min(rect.width / 430, 2));
    scale = Math.max(1, Math.ceil(want * dpr - 0.35)) / dpr;
    size(Math.ceil(rect.width / scale), Math.ceil(rect.height / scale));
  };
  const size = (w, h) => {
    W = w;
    H = h;
    view.width = W;
    view.height = H;
    g.imageSmoothingEnabled = false;
    sky = {};
    light = canvas(Math.ceil(W / T) + 3, Math.ceil(H / T) + 3);
    lctx = light.getContext('2d');
    limg = lctx.createImageData(light.width, light.height);
    aim(1);
  };

  // ---------- movement ----------

  const blocked = (x, y, falling, feet) => {
    const x0 = Math.floor((x - BOX.w / 2) / T);
    const x1 = Math.floor((x + BOX.w / 2 - 0.01) / T);
    const y0 = Math.floor((y - BOX.h) / T);
    const y1 = Math.floor((y - 0.01) / T);
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = at(tx, ty);
        if (isSolid(t)) return true;
        if (t === PLANK && falling && ty === y1 && feet <= ty * T + 0.01 && !keys.down) return true;
      }
    }
    return false;
  };

  const move = (dt) => {
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const wasWet = me.wet;
    me.wet = wetAt(me.x, me.y - 9);
    const zone = (city.def.climb || []).find(
      (z) => me.x > z.x0 * T && me.x < (z.x1 + 1) * T && me.y > z.y0 * T && me.y - 14 < (z.y1 + 1) * T
    );
    if (zone && (keys.jump || (me.climb && !me.ground))) me.climb = true;
    else me.climb = false;

    const speed = me.climb ? 34 : me.wet ? 58 : RUN;
    me.vx += (dir * speed - me.vx) * Math.min(1, dt * (me.ground ? 14 : 8));
    if (Math.abs(me.vx) < 1 && !dir) me.vx = 0;
    if (dir) me.face = dir;

    if (me.climb) me.vy = keys.jump ? -52 : keys.down ? 60 : 0;
    else if (me.wet) {
      const push = keys.jump ? -360 : keys.down ? 260 : 70;
      me.vy += (push - me.vy * 3.4) * dt;
    } else {
      me.vy = Math.min(330, me.vy + GRAVITY * dt * (me.vy < 0 && !keys.jump ? 1.9 : 1));
      // leaping out of the water onto a bank
      if (wasWet && keys.jump && me.vy < 0) me.vy = Math.min(me.vy, -150);
      if (keys.jump && me.air < 0.1 && !me.held) {
        me.vy = -JUMP;
        me.air = 1;
      }
    }
    me.held = keys.jump;

    // sideways, with a free step up of one tile
    const nx = me.x + me.vx * dt;
    if (!blocked(nx, me.y)) me.x = nx;
    else if ((me.ground || me.wet || me.climb) && !blocked(nx, me.y - T) && !blocked(me.x, me.y - T)) {
      me.x = nx;
      me.y -= T;
      me.lift += T;
    } else {
      me.vx = 0;
      if (me.wet && dir) me.vy = Math.min(me.vy, -70); // swim up along a bank
    }

    // and a free step down, so that stairs are walked and not leapt
    if (me.ground && me.vy >= 0 && !blocked(me.x, me.y + 0.05, true, me.y) && blocked(me.x, me.y + T + 0.05, true, me.y + T) && !blocked(me.x, me.y + T)) {
      me.y += T;
      me.lift -= T;
    }
    me.lift *= Math.exp(-dt * 30); // the picture follows a step a moment later

    const ny = me.y + me.vy * dt;
    const foot = me.vy >= 0 ? ny + 0.05 : ny; // feel for the ground just below
    me.ground = false;
    if (!blocked(me.x, foot, me.vy >= 0, me.y)) me.y = ny;
    else {
      if (me.vy >= 0) {
        me.ground = true;
        let y = Math.floor((foot - 0.01) / T) * T;
        if (blocked(me.x, y)) y = me.y;
        me.y = y;
      }
      me.vy = 0;
    }
    me.air = me.ground ? 0 : me.air + dt;
    me.x = Math.max(BOX.w, Math.min(city.map.W * T - BOX.w, me.x));
    me.step += Math.abs(me.vx) * dt + (me.climb ? Math.abs(me.vy) * dt : 0);
  };

  // ---------- digging ----------

  const dig = (px, py) => {
    const { map } = city;
    const tx = Math.floor(px / T);
    const ty = Math.floor(py / T);
    const i = ty * map.W + tx;
    const far2 = Math.hypot(px - me.x, py - (me.y - 11)) > REACH;
    if (far2 || tx < 2 || tx > map.W - 3 || ty > map.H - 4 || !isSolid(at(tx, ty)) || map.fixed[i]) return false;
    // nothing with a building or a tree on it may be dug away
    const under = [...city.things, ...city.gates, ...city.decor].some(
      (o) => (tx + 1) * T > o.foot[0] && tx * T <= o.foot[1] && py > o.py + o.img.height - 1 && py < o.py + o.img.height + T * 2
    );
    if (under) return false;
    const shades = map.tiles[i] === 1 ? city.def.look.soil : city.def.look.rock;
    map.tiles[i] = AIR;
    map.walls[i] = 1;
    if (map.water[i - 1] || map.water[i + 1] || map.water[i - map.W]) {
      map.water[i] = 1;
      city.columns();
    }
    for (let k = 0; k < 9; k++) {
      bits.push({
        x: tx * T + Math.random() * T,
        y: ty * T + Math.random() * T,
        vx: (Math.random() - 0.5) * 90,
        vy: -Math.random() * 110,
        life: 0.6,
        c: shades[1 + (k % 3)],
      });
    }
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) city.chunks.delete(`${Math.floor((tx + dx) / CHUNK)},${Math.floor((ty + dy) / CHUNK)}`);
    if (city.breach(tx, ty)) city.chunks.clear();
    city.light = lightMap(map);
    return true;
  };

  // ---------- drawing ----------

  const S = CHUNK * T;
  const chunk = (c, cx, cy) => {
    const key = `${cx},${cy}`;
    if (!c.chunks.has(key)) c.chunks.set(key, paintChunk(c.map, cx, cy));
    return c.chunks.get(key);
  };
  // The blocks that a window of W by H shows from ox, oy, `more` blocks further out.
  function* blocks(c, ox, oy, more = 0) {
    const across = Math.ceil((c.map.W * T) / S);
    const down = Math.ceil((c.map.H * T) / S);
    const y1 = Math.min(down - 1, Math.floor((oy + H - 1) / S) + more);
    const x1 = Math.min(across - 1, Math.floor((ox + W - 1) / S) + more);
    for (let cy = Math.max(0, Math.floor(oy / S) - more); cy <= y1; cy++) {
      for (let cx = Math.max(0, Math.floor(ox / S) - more); cx <= x1; cx++) yield [cx, cy];
    }
  }
  const drawTiles = (list, ox, oy) => {
    for (const [cx, cy] of blocks(city, ox, oy)) {
      const img = chunk(city, cx, cy)[list];
      if (img) g.drawImage(img, cx * S - ox, cy * S - oy);
    }
  };

  // ---------- work done ahead, in the gaps between frames ----------

  // Paints the first missing block of a view. Returns whether there was one.
  const paintOne = (c, ox, oy, more) => {
    for (const [cx, cy] of blocks(c, ox, oy, more)) {
      if (c.chunks.has(`${cx},${cy}`)) continue;
      chunk(c, cx, cy);
      return true;
    }
    return false;
  };
  const skyOf = (c) => (sky[c.id] ||= paintSky(c.def.look, W, H));
  const nightOf = (c) => (sky[`${c.id} by night`] ||= paintNight(c.def.look, W, H));
  // The pictures that a sunset needs, one at a time.
  const dusky = (c) => {
    const img = [far[c.id], c.near, ...c.clouds.map((o) => o.img)].find((i) => !dimmed.has(i));
    if (img) dim(img);
    else if (!sky[`${c.id} by night`]) nightOf(c);
    else return false;
    return true;
  };
  // Where a visitor who comes from another city, or picks this one, will stand.
  const doorway = (c, from) => {
    const gate = c.gates.find((o) => o.to === from);
    return gate ? inside(c, gate) : c.def.start;
  };
  // One small piece of the view that waits there. Returns whether it is complete.
  const furnish = (id, from) => {
    if (!build(id)) return false;
    const c = opened[id];
    if (paintOne(c, ...lookAt(standing(c, doorway(c, from)), c), 0)) return false;
    skyOf(c);
    if (night) nightOf(c);
    return true;
  };
  // One small piece of what will be needed soon. Returns false when all is ready.
  const prepare = () => {
    if (paintOne(city, cam.x, cam.y, 1)) return true;
    for (const id of [city.id, ...Object.keys(cities)]) {
      if ([null, ...cities[id].gates.map((o) => o.to)].some((from) => !furnish(id, from))) return true;
    }
    return paintOne(city, cam.x, cam.y, 3) || dusky(city);
  };
  let gap = 0;
  const later = window.requestIdleCallback ? (f) => window.requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(f, 40);
  const never = window.requestIdleCallback ? window.cancelIdleCallback : clearTimeout;
  const plan = () => {
    if (gap) return;
    gap = later((idle) => {
      gap = 0;
      // Several pieces when the browser has time to spare, one when it doesn't say.
      let more = prepare();
      while (more && idle && idle.timeRemaining() > 8) more = prepare();
      if (more) plan();
    });
  };

  const drawLight = (ox, oy) => {
    const { sky: S, lamp: L } = city.light;
    const { W: w, H: h } = city.map;
    const [r, gr, b] = city.def.look.light.map((v, i) => v + (NIGHT[i] - v) * dusk);
    const [sunX, sunY] = sunAt(city.def.look, W, H);
    const x0 = Math.floor(ox / T) - 1;
    const y0 = Math.floor(oy / T) - 1;
    const mx = me.x / T;
    const my = (me.y - 12) / T;
    const mi = Math.max(0, Math.min(h - 1, Math.floor(my))) * w + Math.max(0, Math.min(w - 1, Math.floor(mx)));
    const dark = 1 - Math.min(1, S[mi]) * (1 - 0.5 * dusk);
    const d = limg.data;
    for (let y = 0; y < light.height; y++) {
      for (let x = 0; x < light.width; x++) {
        const tx = Math.max(0, Math.min(w - 1, x0 + x));
        const ty = Math.max(0, Math.min(h - 1, y0 + y));
        const i = ty * w + tx;
        const s = S[i];
        const wet = city.map.water[i] ? 1 : 0;
        let l = L[i] * 0.95;
        // a head torch, for caves and deep water
        const cx = x0 + x + 0.5;
        const cy = y0 + y + 0.5;
        const m = (cx - mx) ** 2 + (cy - my) ** 2;
        if (m < 121) l = Math.max(l, (1 - Math.sqrt(m) / 11) * 1.05 * dark);
        if (drone.on) {
          const q = (cx - drone.lx / T) ** 2 + (cy - drone.ly / T) ** 2;
          if (q < 81) l = Math.max(l, 1 - Math.sqrt(q) / 9);
        }
        if (dusk && !wet) {
          const q = Math.sqrt((cx * T - ox - sunX) ** 2 + (cy * T - oy - sunY) ** 2);
          if (q < SUN * 3) l = Math.max(l, (1.5 - q / SUN / 2) * dusk * s); // the moon and its halo
        }
        const amb = 0.115;
        const j = (y * light.width + x) * 4;
        d[j] = Math.min(1, amb + s * r * (wet ? 0.86 : 1) + l * 1.0) * 255;
        d[j + 1] = Math.min(1, amb + s * gr + l * 0.88) * 255;
        d[j + 2] = Math.min(1, amb * 1.35 + s * b + l * 0.7) * 255;
        d[j + 3] = 255;
      }
    }
    lctx.putImageData(limg, 0, 0);
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.imageSmoothingEnabled = true;
    g.drawImage(light, x0 * T - ox, y0 * T - oy, light.width * T, light.height * T);
    g.restore();
  };

  const drawGate = (o, ox, oy) => {
    const [hx, hy, hw, hh] = o.hole;
    const x0 = o.px + hx - ox;
    const y0 = o.py + hy - oy;
    if (x0 > W || x0 + hw < 0) return;
    const c = cities[o.to].look.portal;
    for (let y = 0; y < hh; y += 2) {
      for (let x = 0; x < hw; x += 2) {
        const u = (x - hw / 2) / (hw / 2);
        const v = (y - hh * 0.5) / (hh / 2);
        if (y < hw / 2 && (x + 1 - hw / 2) ** 2 + (y - hw / 2) ** 2 > (hw / 2) ** 2) continue;
        const r = Math.hypot(u, v);
        const a = Math.atan2(v, u);
        const n = Math.sin(a * 2 + r * 7 - time * 2.6) * 0.5 + noise(u * 3 + time * 0.5, v * 4 - time * 0.9, 5);
        g.fillStyle = n > 1.02 || r < 0.16 ? c[2] : n > 0.5 ? c[1] : c[0];
        g.fillRect(x0 + x, y0 + y, 2, 2);
      }
    }
    if (calm) return;
    for (let k = 0; k < 5; k++) {
      const t = (time * 0.32 + k / 5) % 1;
      g.fillStyle = c[2];
      g.fillRect(Math.round(x0 + hw * hash(k, 3) + Math.sin(time * 2 + k) * 4), Math.round(y0 + hh * (1 - t * 1.25)), 1, 2);
    }
  };

  const drawWater = (ox, oy) => {
    const { look, flows } = city.def;
    const [r, gr, b, a] = look.water;
    const x0 = Math.max(0, Math.floor(ox / T));
    const x1 = Math.min(city.map.W - 1, Math.ceil((ox + W) / T));
    const crests = []; // x, top and height of each strip of water
    for (let x = x0; x <= x1; x++) {
      const col = city.water[x];
      if (!col) continue;
      const top = col[0] * T;
      const bottom = col[1] * T;
      if (top - oy > H || bottom < oy) continue;
      for (let p = 0; p < T; p += 2) {
        const X = x * T + p;
        const wave = Math.round(Math.sin(X * 0.11 + time * 1.7) * 0.8 + Math.sin(X * 0.047 - time * 1.1) * 0.8) + 1;
        crests.push([X, top + wave - oy, bottom - top - wave]);
      }
    }
    g.fillStyle = `rgba(${r},${gr},${b},${a})`;
    for (const [X, y, tall] of crests) g.fillRect(X - ox, y, 2, tall);
    g.fillStyle = look.wave;
    for (const [X, y] of crests) g.fillRect(X - ox, y, 2, 1);
    g.fillStyle = look.foam;
    for (const [X, y] of crests) if (hash(X >> 1, Math.floor(time * 1.5)) > 0.93) g.fillRect(X - ox, y, 3, 1);
    if (flows) {
      // the current: light streaks that drift downstream
      for (const pool of city.def.water) {
        const w = (pool.x1 - pool.x0) * T;
        for (let k = 0; k < 34; k++) {
          const X = pool.x0 * T + ((hash(k, 1, 7) * w + time * (16 + hash(k, 2, 7) * 22)) % w);
          const col = city.water[Math.floor(X / T)];
          if (!col) continue;
          const y = col[0] * T + 5 + Math.floor(hash(k, 3, 7) * Math.max(6, (col[1] - col[0]) * T * 0.6));
          if (y > col[1] * T - 3) continue;
          g.fillStyle = 'rgba(214,250,238,.42)';
          g.fillRect(Math.round(X - ox), Math.round(y - oy), 5 + Math.floor(hash(k, 4, 7) * 9), 1);
        }
      }
    }
    for (const f of city.def.falls || []) {
      const X = f.x * T;
      const w = f.w * T;
      if (X - ox > W || X + w < ox) continue;
      for (let p = 0; p < w; p++) {
        const edge = p < 2 || p > w - 3;
        g.fillStyle = edge ? 'rgba(206,240,236,.55)' : 'rgba(126,204,206,.86)';
        const y0 = f.y0 * T + (edge ? 3 : 0) - oy;
        g.fillRect(X + p - ox, y0, 1, f.y1 * T + 4 - oy - y0);
        const speed = 105 + hash(p, 1, 3) * 70;
        for (let k = 0; k < 4; k++) {
          const span = (f.y1 - f.y0) * T;
          const y = (hash(p, k, 4) * span + time * speed) % span;
          const len = Math.min(8 + hash(p, k, 5) * 24, span - y);
          g.fillStyle = hash(p, k, 6) > 0.4 ? '#eafcf6' : '#a8e2df';
          g.fillRect(X + p - ox, Math.round(f.y0 * T + y - oy), 1, Math.round(len));
        }
      }
      for (let k = 0; k < 26; k++) {
        const t = (time * (0.7 + hash(k, 8)) + hash(k, 9)) % 1;
        const s = 2 + Math.floor((1 - t) * 4);
        g.fillStyle = `rgba(240,255,250,${0.85 - t * 0.8})`;
        g.fillRect(
          Math.round(X + w / 2 + (hash(k, 10) - 0.35) * (w + 26 * t + 10) - ox),
          Math.round(f.y1 * T + 2 - Math.sin(t * Math.PI) * (6 + 15 * hash(k, 11)) - oy),
          s,
          s
        );
      }
    }
  };

  // ---------- the night ----------

  // Curtains of light over the fjord, painted small and only now and then.
  const drawNorthernLights = () => {
    const w = Math.ceil(W / 2);
    const h = Math.ceil(H * 0.36);
    if (!fold) {
      // One fold of the curtain, from the violet top down to the green foot.
      fold = canvas(1, 7);
      const f = fold.getContext('2d');
      for (let n = 0; n < 7; n++) {
        const t = n / 7;
        const a = (1 - t) * (n ? 0.95 : 0.6);
        f.fillStyle = t > 0.6 ? `rgba(196,120,255,${a})` : `rgba(${60 + t * 90},255,${170 + t * 60},${a})`;
        f.fillRect(0, 6 - n, 1, 1);
      }
    }
    if (!curtain || curtain.width !== w || tick % 6 === 0) {
      curtain = curtain && curtain.width === w ? curtain : canvas(w, h);
      const k = curtain.getContext('2d');
      k.imageSmoothingEnabled = false;
      k.clearRect(0, 0, w, h);
      for (let q = 0; q < 3; q++) {
        for (let x = 0; x < w; x += 2) {
          const u = x * 0.012 + q * 2.1;
          const foot = h * (0.62 + q * 0.13) + Math.sin(u * 2.2 + time * 0.16) * h * 0.13 + Math.sin(u * 5.1 - time * 0.23) * h * 0.06;
          const glow = noise(x * 0.055 + time * 0.35, q * 7 + time * 0.12, 6) * (0.5 + 0.5 * noise(x * 0.4, q, 2));
          const tall = Math.round(h * (0.3 + noise(x * 0.09 - time * 0.2, q, 8) * 0.34));
          k.globalAlpha = Math.min(1, glow);
          k.drawImage(fold, x, Math.round(foot) - tall, 2, tall);
        }
      }
      k.globalAlpha = 1;
    }
    g.globalAlpha = dusk;
    g.drawImage(curtain, 0, 0, w * 2, h * 2);
    g.globalAlpha = 1;
  };
  const drawShootingStar = () => {
    const nth = Math.floor(time / 3.4);
    const t = (time / 3.4 - nth) * 4;
    if (t > 1) return;
    const x = W * (0.15 + hash(nth, 1) * 0.7) + t * 90;
    const y = H * (0.06 + hash(nth, 2) * 0.2) + t * 34;
    for (let k = 0; k < 20; k++) {
      g.fillStyle = `rgba(255,255,255,${dusk * (1 - k / 20) * (1 - t * t)})`;
      g.fillRect(Math.round(x - k * 2), Math.round(y - k * 0.76), 2, 1);
    }
  };
  const drawFireflies = (ox, oy) => {
    const span = W + 60;
    for (let k = 0; k < Math.min(46, W / 9); k++) {
      const x = ((hash(k, 1) * span + Math.sin(time * 0.5 + k * 2) * 14 - ox) % span + span) % span - 30;
      const col = Math.max(0, Math.min(city.map.W - 1, Math.floor((x + ox) / T)));
      const y = city.map.ground[col] * T - 5 - hash(k, 2) * 46 + Math.sin(time * 0.9 + k) * 6 - oy;
      const a = dusk * Math.max(0, Math.sin(time * (0.8 + hash(k, 3)) + k * 3));
      g.fillStyle = `rgba(214,255,120,${a * 0.22})`;
      g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 5, 3);
      g.fillRect(Math.round(x) - 1, Math.round(y) - 2, 3, 5);
      g.fillStyle = `rgba(240,255,176,${a})`;
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
  };

  const draw = () => {
    const { look } = city.def;
    const ox = Math.round(cam.x);
    const oy = Math.round(cam.y);
    const key = city.id;
    // Between day and night, both pictures: the night over the day.
    const picture = (img, ...where) => {
      if (dusk < 1) g.drawImage(img, ...where);
      if (!dusk) return;
      g.globalAlpha = dusk;
      g.drawImage(dim(img), ...where);
      g.globalAlpha = 1;
    };
    const ground = (colour, y) => {
      g.fillStyle = colour;
      g.fillRect(0, y, W, H);
      g.globalAlpha = dusk;
      g.fillStyle = DUSK;
      g.fillRect(0, y, W, H);
      g.globalAlpha = 1;
    };
    const backdrop = () => {
      if (dusk < 1) g.drawImage(skyOf(city), 0, 0);
      if (dusk) {
        g.globalAlpha = dusk;
        g.drawImage(nightOf(city), 0, 0);
        g.globalAlpha = 1;
        if (BY_NIGHT[key] === 'northern lights') drawNorthernLights();
        if (BY_NIGHT[key] === 'shooting stars' && !calm) drawShootingStar();
      }
      const home = city.map.ground[Math.min(city.map.W - 1, Math.round(city.def.start))] * T - H * level();
      const rise = cam.y - home;
      for (const c of city.clouds) {
        const span = W + 260;
        const x = ((c.x * span + time * c.v - ox * 0.06) % span + span) % span - 150;
        picture(c.img, Math.round(x), Math.round(H * (0.05 + c.y * 0.3) - rise * 0.08));
      }
      const img = far[key];
      const fy = Math.round(H * level() - img.height * 0.82 - rise * 0.16);
      const range = Math.max(1, city.map.W * T - W);
      const slack = Math.max(0, img.width - W);
      const fx = -Math.round(Math.min(slack, slack * 0.12 + (ox / range) * Math.min(slack, 420)));
      picture(img, fx, fy, Math.max(img.width, W), img.height);
      ground(look.near[0], fy + img.height - 1);
      const ny = Math.round(H * level() - 96 - rise * 0.42);
      const nx = -(((ox * 0.34) % 900) + 900) % 900;
      for (let x = Math.round(nx); x < W; x += 900) picture(city.near, x, ny);
      ground(look.near[look.near.length - 1], ny + 149);
    };
    // Deep in a cave or under water nothing of this shows.
    if (city.cover.slice(Math.floor(ox / T), Math.ceil((ox + W) / T)).some((y) => (y + 1) * T > oy)) backdrop();

    drawTiles('back', ox, oy);
    const seen = (o) => o.px - ox < W && o.px + o.img.width > ox && o.py - oy < H && o.py + o.img.height > oy;
    const sprite = (o) => {
      if (!seen(o)) return;
      const bob = o.float ? Math.round(Math.sin(time * 1.3 + o.x) * 1.2) : 0;
      g.drawImage(o.img, o.px - ox, o.py + bob - oy);
    };
    city.decor.filter((o) => o.back).forEach(sprite);
    for (const o of city.gates) {
      sprite(o);
      if (seen(o)) drawGate(o, ox, oy);
    }
    city.things.forEach(sprite);
    city.decor.filter((o) => !o.back).forEach(sprite);
    if (key === 'trondheim') {
      // what the camera on the car marks
      g.strokeStyle = '#13212c';
      for (const o of city.decor) {
        if (o.tag !== 'pole' || !seen(o)) continue;
        const d = o.px - 52 * T;
        if (d < 24 || d > 175) continue;
        g.strokeRect(o.px - ox - 2.5, o.py - oy - 2.5, 9, 38);
        g.fillStyle = '#13212c';
        g.fillRect(o.px - ox - 3, o.py - oy - 7, 13, 5);
        g.fillStyle = '#fff';
        g.fillRect(o.px - ox - 1, o.py - oy - 5, 9 - Math.floor(d / 40), 1);
      }
    }
    if (city.def.patrol) {
      // Two volunteers walk the fence, stop for a moment at each end and turn.
      const { x0, x1 } = city.def.patrol;
      crew.forEach((who, i) => {
        const beat = ((time / 13 + i * 0.63) % 2 + 2) % 2;
        const way = Math.min(1, Math.max(0, ((beat % 1) - 0.12) / 0.76));
        const x = (x0 + (x1 - x0) * (beat < 1 ? way : 1 - way)) * T;
        const walking = way > 0 && way < 1 && !calm;
        const pose = walking ? who.walk[Math.floor(x / 5 + 400) % 4] : who.stand[0];
        const y = city.map.ground[Math.round(x / T)] * T;
        g.drawImage(beat < 1 ? pose : flip(pose), Math.round(x - 7 - ox), y - 24 - oy);
      });
    }
    for (const f of city.fish) {
      const col = city.water[Math.floor(f.x / T)];
      if (!col) continue;
      const y = (col[0] + (col[1] - col[0]) * f.d) * T + Math.sin(time * 2 + f.d * 9) * 2;
      g.drawImage(f.v > 0 ? flip(f.img) : f.img, Math.round(f.x - ox), Math.round(y - oy));
    }
    if (drone.on) {
      g.drawImage(droneImg, drone.face > 0 ? 0 : 64, 0, 64, 48, Math.round(drone.x - 32 - ox), Math.round(drone.y - 24 - oy), 64, 48);
    }

    const pose = me.climb
      ? frames.climb[Math.floor(me.step / 9) % 2]
      : me.wet && !me.ground
        ? frames.swim[Math.floor(time * 4) % 2]
        : !me.ground && me.air > 0.06
          ? frames.jump[0]
          : Math.abs(me.vx) > 8
            ? frames.walk[Math.floor(me.step / 9) % 4]
            : frames.stand[0];
    g.drawImage(me.face > 0 ? pose : flip(pose), Math.round(me.x - 7 - ox), Math.round(me.y + me.lift - 24 - oy));

    drawTiles('front', ox, oy);
    drawWater(ox, oy);
    for (const b of bits) {
      g.fillStyle = b.c;
      g.fillRect(Math.round(b.x - ox), Math.round(b.y - oy), 2, 2);
    }
    if (look.snow) {
      for (let k = 0; k < Math.min(130, W * 0.28); k++) {
        const v = 14 + hash(k, 1) * 20;
        const x = ((hash(k, 2) * (W + 40) + time * v * 0.4 + Math.sin(time + k) * 5 - ox * 0.7) % (W + 40) + W + 40) % (W + 40) - 20;
        const y = ((hash(k, 3) * H + time * v - oy * 0.7) % H + H) % H;
        const i = Math.floor((y + oy) / T) * city.map.W + Math.floor((x + ox) / T);
        if (city.map.walls[i] || city.map.water[i] || city.map.tiles[i]) continue;
        g.fillStyle = '#fff';
        g.fillRect(Math.round(x), Math.round(y), k % 4 ? 1 : 2, k % 4 ? 1 : 2);
      }
    }
    drawLight(ox, oy);
    if (dusk && BY_NIGHT[key] === 'fireflies') drawFireflies(ox, oy);

    if (drone.on && (dusk > 0.5 || wetAt(drone.x, drone.y))) {
      // the lamp of the drone
      g.save();
      g.globalCompositeOperation = 'lighter';
      const x = drone.x + drone.face * 23 - ox;
      const y = drone.y - 2 - oy;
      const beam = g.createLinearGradient(x, y, x + drone.face * 92, y + 14);
      beam.addColorStop(0, 'rgba(255,236,190,.42)');
      beam.addColorStop(1, 'rgba(255,236,190,0)');
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(x, y - 3);
      g.lineTo(x + drone.face * 92, y - 22);
      g.lineTo(x + drone.face * 92, y + 46);
      g.lineTo(x, y + 4);
      g.fill();
      g.restore();
    }
    if (hover) {
      g.strokeStyle = '#fff';
      g.strokeRect(hover[0] * T - ox + 0.5, hover[1] * T - oy + 0.5, T - 1, T - 1);
    }
    if (swap) {
      const t = swap.t < 1 ? swap.t : 2 - swap.t;
      g.fillStyle = swap.colour;
      for (let y = 0; y < H; y += 12) {
        for (let x = 0; x < W; x += 12) {
          const d = Math.hypot(x - W / 2, y - H * level()) / Math.hypot(W / 2, H * level());
          if (hash(x, y, 3) * 0.45 + (1 - d) * 0.55 < t * 1.08) g.fillRect(x, y, 12, 12);
        }
      }
    }
  };

  // ---------- every frame ----------

  const findNear = () => {
    let best = null;
    let bestD = 1e9;
    for (const o of [...city.things, ...city.gates]) {
      const cx = o.gate ? o.px + o.hole[0] + o.hole[2] / 2 : o.px + o.img.width / 2;
      const base = o.py + o.img.height;
      const reach = Math.max(20, Math.min(46, o.img.width / 2));
      const d = Math.abs(me.x - cx);
      const tall = o.id === 'climbing' ? 130 : 40;
      if (d < reach && me.y > base - tall && me.y < base + 14 && d < bestD) {
        best = o;
        bestD = d;
      }
    }
    return best;
  };

  const travel = (to) => {
    const colour = cities[to].look.portal[1];
    const from = city.id;
    // a second choice while the first is still on its way
    if (swap) {
      if (swap.t < 1) Object.assign(swap, { to, colour });
      else swap.next = to;
      return;
    }
    swap = { t: 0, to, from, colour };
    if (calm) swap.t = 0.99;
    release();
  };
  // The drone waits in the fjord, or stays with a visitor who has earned it.
  const launch = () => {
    drone.on = escort || Boolean(city.def.drone);
    if (escort) Object.assign(drone, { x: me.x - me.face * 90, y: me.y - 70, face: me.face });
    else if (drone.on) Object.assign(drone, { x: city.def.drone.x0 * T, y: city.def.drone.y * T });
  };
  const arrive = () => {
    city = visit(swap.to);
    const x = doorway(city, swap.from);
    me.face = x < city.map.W / 2 ? 1 : -1;
    put(x);
    near = null;
    onNear(null);
    launch();
    onCity(city.id);
  };

  const update = (dt) => {
    time += dt;
    if (swap) {
      const before = swap.t;
      swap.t += dt * 2.3;
      if (before < 1) {
        // The curtain stays shut until the other city is ready, instead of a frozen picture.
        const end = performance.now() + 8;
        let ready = furnish(swap.to, swap.from);
        while (!ready && performance.now() < end) ready = furnish(swap.to, swap.from);
        if (swap.t >= 1) ready ? arrive() : (swap.t = 0.999);
      }
      if (swap.t >= 2) {
        const { next } = swap;
        swap = null;
        if (next) travel(next);
      }
    } else if (!paused) {
      const n = Math.max(1, Math.round(dt * 120));
      for (let k = 0; k < n; k++) move(dt / n);
      const gate = city.gates.find((o) => {
        const cx = o.px + o.hole[0] + o.hole[2] / 2;
        return Math.abs(me.x - cx) < 5 && me.y > o.py && me.y <= o.py + o.img.height + 2;
      });
      if (gate) travel(gate.to);
    }
    aim(1 - Math.exp(-dt * 6));
    dusk = calm ? Number(night) : Math.max(0, Math.min(1, dusk + (night ? dt : -dt) / 1.6));

    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.vy += 420 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life < 0) bits.splice(i, 1);
    }
    for (const f of city.fish) {
      f.x += f.v * dt;
      if (f.x < (f.pool.x0 + 5) * T || f.x > (f.pool.x1 - 7) * T) f.v *= -1;
    }
    if (drone.on && escort) {
      const goalX = me.x - me.face * 44;
      const goalY = me.y - 46 + Math.sin(time * 1.3) * 4;
      const k = 1 - Math.exp(-dt * 2.2);
      drone.x += (goalX - drone.x) * k;
      drone.y += (goalY - drone.y) * k;
      if (Math.abs(me.x - drone.x) > 6) drone.face = me.x > drone.x ? 1 : -1;
      drone.lx = drone.x + drone.face * 40;
      drone.ly = drone.y + 8;
    } else if (drone.on) {
      const d = city.def.drone;
      const close = me.wet && Math.hypot(me.x - drone.x, me.y - drone.y) < 150;
      const goalX = close ? me.x - me.face * 46 : (d.x0 + ((d.x1 - d.x0) * (1 - Math.cos(time * 0.22))) / 2) * T;
      const goalY = close ? me.y - 26 : d.y * T + Math.sin(time * 0.8) * 5;
      const dx = Math.max(-34, Math.min(34, (goalX - drone.x) * 1.3));
      drone.x += dx * dt;
      let y = drone.y + Math.max(-26, Math.min(26, (goalY - drone.y) * 1.1)) * dt;
      const floor = city.map.ground[Math.max(0, Math.min(city.map.W - 1, Math.round(drone.x / T)))] * T - 34;
      y = Math.max((city.def.look.level + 4) * T, Math.min(floor, y));
      drone.y = y;
      if (close ? Math.abs(me.x - drone.x) > 6 : Math.abs(dx) > 3) drone.face = (close ? me.x - drone.x : dx) > 0 ? 1 : -1;
      drone.lx = drone.x + drone.face * 40;
      drone.ly = drone.y + 8;
    }
  };

  const report = () => {
    const o = swap ? null : findNear();
    if (o !== near) {
      near = o;
      onNear(o && (o.gate ? { gate: o.to } : { id: o.id }));
    }
    const { bottom, look } = city.def;
    const depth = bottom && me.wet ? Math.max(0, Math.round(((me.y / T - look.level) / (bottom.row + 1 - look.level)) * bottom.metres)) : null;
    onTick({
      // where the label for the nearest thing goes, in CSS pixels
      label: near && [
        (near.gate ? near.px + near.hole[0] + near.hole[2] / 2 : near.px + near.img.width / 2) - cam.x,
        Math.max(Math.min(near.py, me.y - 32), me.y - 78) - cam.y,
      ].map((v) => v * scale),
      // how far the view has moved from where the visitor came in
      away: lookAt(entry).map((v, i) => (v - (i ? cam.y : cam.x)) * scale),
      // where the open sky starts, so that the title keeps off the hillside
      sky: (city.def.sky * T - lookAt(entry)[0]) * scale,
      depth,
      plank: me.ground && at(Math.floor(me.x / T), Math.floor((me.y + 1) / T)) === PLANK,
    });
  };

  // With reduced motion only the visitor's own moves are animated: `calm` is
  // set, and the return value asks for another frame while there is a move.
  const step = (dt, now, passed) => {
    calm = dt === 0;
    const busy = keys.left || keys.right || keys.jump || keys.down || !me.ground || Math.abs(me.vx) > 1 || swap;
    update(calm && busy ? passed : dt);
    draw();
    report();
    tick++;
    if (tick % 20 === 0 || swap) plan();
    return Boolean(busy);
  };

  resize();
  put(city.def.start);
  launch();
  const loop = runWhileVisible(view, step);
  const ro = new ResizeObserver(() => {
    resize();
    loop.poke();
  });
  ro.observe(view);

  function release() {
    keys.left = keys.right = keys.jump = keys.down = false;
  }

  // ---------- pointer: dig, or open what you point at ----------

  const toWorld = (e) => {
    const rect = view.getBoundingClientRect();
    return [(e.clientX - rect.left) / scale + cam.x, (e.clientY - rect.top) / scale + cam.y];
  };
  let press = null;
  const onDown = (e) => {
    press = [e.clientX, e.clientY];
  };
  const onUp = (e) => {
    if (!press || paused || Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 12) return;
    press = null;
    const [x, y] = toWorld(e);
    if (dig(x, y)) {
      loop.poke();
      return;
    }
    const o = near && !near.gate ? near : null;
    if (o && x > o.px && x < o.px + o.img.width && y > o.py && y < o.py + o.img.height) onOpen(o.id);
    else if (onSun(x, y)) setNight(!night);
  };
  // Whether a point is on the sun or the moon, with nothing solid in front.
  const onSun = (x, y) => {
    const [sx, sy] = sunAt(city.def.look, W, H);
    return Math.hypot(x - cam.x - sx, y - cam.y - sy) < SUN + 5 && at(Math.floor(x / T), Math.floor(y / T)) === AIR;
  };
  function setNight(on) {
    night = on;
    onNight(on);
    loop.poke();
  }
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const [x, y] = toWorld(e);
    const tx = Math.floor(x / T);
    const ty = Math.floor(y / T);
    const ok = isSolid(at(tx, ty)) && !city.map.fixed[ty * city.map.W + tx] && Math.hypot(x - me.x, y - me.y + 11) <= REACH;
    hover = ok ? [tx, ty] : null;
    view.style.cursor = onSun(x, y) ? 'pointer' : '';
  };
  view.addEventListener('pointerdown', onDown);
  view.addEventListener('pointerup', onUp);
  view.addEventListener('pointermove', onMove);

  onCity(city.id);
  onReady();
  plan();
  return {
    press(name, on) {
      if (paused && on) return;
      keys[name] = on;
      loop.poke();
    },
    release,
    use() {
      if (!near || paused) return;
      if (near.gate) travel(near.to);
      else onOpen(near.id);
      loop.poke();
    },
    // To the start of a city. Also the way out of a hole that is too deep.
    go(id) {
      travel(id);
      loop.poke();
    },
    markFound(id) {
      const o = city.things.find((q) => q.id === id);
      if (o && o.chest) o.img = chest(true);
      loop.poke();
    },
    // Day and night. The sun and the moon do the same when clicked.
    toggleNight() {
      if (!paused) setNight(!night);
    },
    // The drone comes along from now on, in and out of the water.
    follow() {
      if (escort) return;
      escort = true;
      if (city.def.drone && Math.hypot(me.x - drone.x, me.y - drone.y) < W) drone.on = true;
      else launch();
      loop.poke();
    },
    pause(on) {
      paused = on;
      release();
    },
    // A picture of the current view, without the page around it.
    // What the camera sees through its widest lens: always the same size,
    // however big the window is. `x` and `y` are the middle of the character.
    shot() {
      const was = { ...cam };
      hover = null;
      size(SHOT[0], SHOT[1]);
      draw();
      const image = canvas(W, H);
      image.getContext('2d').drawImage(view, 0, 0);
      const seen = { image, x: me.x - cam.x, y: me.y - BOX.h / 2 - cam.y };
      resize();
      Object.assign(cam, was);
      draw();
      return seen;
    },
    // For trying things out: stand somewhere, let time pass.
    debug: {
      me,
      cam,
      city: () => city,
      put(tx, ty) {
        me.x = tx * T + T / 2;
        me.y = (ty || city.map.ground[tx]) * T;
        me.vx = me.vy = 0;
        aim(1);
      },
      step(dt) {
        for (let left = dt; left > 0; left -= 0.02) update(Math.min(0.02, left));
        aim(1);
        draw();
        report();
      },
    },
    stop() {
      loop.stop();
      never(gap);
      ro.disconnect();
      view.removeEventListener('pointerdown', onDown);
      view.removeEventListener('pointerup', onUp);
      view.removeEventListener('pointermove', onMove);
    },
  };
}
