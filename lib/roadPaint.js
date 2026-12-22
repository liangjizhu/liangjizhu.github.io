// The winter road for browsers without WebGL, which is most of them once graphics
// acceleration is turned off. It draws the same picture as the shaders in roadScene.js
// on a plain 2D canvas, and answers to the same calls as the stage in gl.js.
//
// The ground was drawn from above beforehand, by those same shaders, into ground.webp.
// Each row of the picture shows one line across the ground, so a row is a thin strip of
// ground.webp, stretched. The land further away does not visibly move, and is drawn once.

import { loadImage } from './gl';

const LOOP = 60; // the ground repeats after this many metres
// Four views of the ground, for greater and greater distances: how far each one reaches,
// its left edge, and the size of a pixel across and along the road. In metres.
const LEVELS = [
  { reach: 14, left: -11, across: 0.025, along: 0.05 },
  { reach: 40, left: -35, across: 0.07, along: 0.15 },
  { reach: 100, left: -95, across: 0.18, along: 0.5 },
  { reach: 900, left: -780, across: 1.5, along: 2 },
];
const PAD = 12; // rows that repeat below each view
const WIDTH = 864;
let top = 0;
for (const level of LEVELS) {
  level.top = top;
  top += Math.round(LOOP / level.along) + PAD;
}
const FAR = LEVELS[2].reach;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const css = (r, g, b, a = 1) => `rgba(${r * 255},${g * 255},${b * 255},${a})`;

const sheet = (w, h, options) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d', options);
};

// A pole, seen from up close: rounded, and red with two white bands.
function drawPole() {
  const w = 16;
  const h = 256;
  const ctx = sheet(w, h);
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const v = 1 - (y + 0.5) / h;
    const white = (v > 0.83 && v < 0.9) || (v > 0.7 && v < 0.74);
    const foot = smooth(0.06, 0, v) * 0.8;
    for (let x = 0; x < w; x++) {
      const light = mix(1.16, 0.5, smooth(-0.7, 0.9, ((x + 0.5) / w) * 2 - 1));
      const colour = white ? [0.97, 0.96, 0.93] : [0.91, 0.22, 0.07];
      [0.95, 0.9, 0.88].forEach((snow, c) => {
        img.data[(y * w + x) * 4 + c] = 255 * mix(colour[c] * light, snow, foot);
      });
      img.data[(y * w + x) * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return ctx.canvas;
}

// The mountain in the light of a low sun.
function warm(img) {
  const ctx = sheet(img.width, img.height);
  ctx.drawImage(img, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = css(1, 0.67, 0.4, 0.1);
  ctx.fillRect(0, 0, img.width, img.height);
  return ctx.canvas;
}

function drawFlake(size) {
  const ctx = sheet(size, size);
  const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (let r = 0; r <= 1; r += 0.125) glow.addColorStop(r, css(1, 1, 1, smooth(1, 0.25, r)));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  return ctx.canvas;
}

export async function createPainter(canvas, { peak, flakes, eye, pole, spacing, offset, curve, lane, count }) {
  const ground = await loadImage('/scene/ground.webp');
  const screen = canvas.getContext('2d', { alpha: false });
  if (!screen) return null;
  const mountain = warm(peak);
  const poleArt = drawPole();
  const flakeArt = drawFlake(64);
  const u = {}; // the values that the shaders would get
  const lands = new Map(); // the part that stands still, for each picture size

  // One strip of ground, `z` metres away and `deep` metres deep, across row `y`.
  const strip = (ctx, level, w, y, z, deep, travel) => {
    const across = z / u.uF / level.across; // pixels of the ground for each pixel of the page
    const from = ((-u.uCx / u.uF) * z + lane - curve * z * z - level.left) / level.across;
    const wide = Math.min(u.uW * across, WIDTH - 1);
    const start = Math.min(WIDTH - 1 - wide, Math.max(0, from));
    const along = Math.min(PAD - 1, Math.max(1, deep / level.along));
    const row = ((z - deep / 2 + travel) / level.along) % (LOOP / level.along);
    ctx.drawImage(ground, start, level.top + row, wide, along, 0, y, w, 1);
  };

  const drawLand = (w, h) => {
    const key = [w, h, u.uW, u.uCx, u.uHy, u.uF, u.uFog].join();
    let land = lands.get(`${w},${h}`);
    if (land && land.key === key) return land.canvas;
    const ctx = land ? land.canvas.getContext('2d', { alpha: false }) : sheet(w, h, { alpha: false });
    lands.set(`${w},${h}`, { key, canvas: ctx.canvas });
    const s = u.uW / w;
    const line = u.uHy / s; // the horizon
    const fog = [mix(0.9, 0.925, u.uSnow), mix(0.915, 0.93, u.uSnow), mix(0.93, 0.94, u.uSnow)];
    const up = (e) => 1 - (e * u.uF) / u.uHy; // a height above the horizon, as a place in the gradients
    const rise = [0, 0.03, 0.07, 0.12, 0.16, 0.2, 0.28, 0.36, 0.45, 0.54, 0.62, 0.8].filter((e) => up(e) >= 0);
    if (up(rise[rise.length - 1]) > 0) rise.push(u.uHy / u.uF);

    // sky, warmer to the left where the sun is
    const paint = (stops, x1 = 0) => {
      const g = x1 ? ctx.createLinearGradient(0, 0, x1, 0) : ctx.createLinearGradient(0, 0, 0, line);
      for (const [at, colour] of stops) g.addColorStop(Math.min(1, Math.max(0, at)), colour);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    ctx.globalAlpha = 1;
    paint([0, 0.25, 0.5, 0.75, 1].map((x) => {
      const side = smooth(1.2, -1, (x * u.uW - u.uCx) / u.uF);
      return [x, css(mix(0.93, 1, side), mix(0.8, 0.77, side), mix(0.76, 0.6, side))];
    }), w);
    // what covers the low colours: first the pale blue, then the deeper one over it
    paint(rise.map((e) => [up(e), css(0.74, 0.82, 0.86, smooth(0, 0.2, e))]));
    paint(rise.map((e) => [up(e), css(0.53, 0.69, 0.77, smooth(0.12, 0.62, e))]));
    const [px, py, pw, ph] = u.uPeak;
    // its first and last column go on to the edges of the page
    const last = mountain.width - 5;
    if (px > 0) ctx.drawImage(mountain, 4, 0, 1, mountain.height, 0, py / s, px / s + 1, ph / s);
    if (px + pw < u.uW) ctx.drawImage(mountain, last, 0, 1, mountain.height, (px + pw) / s - 1, py / s, w, ph / s);
    ctx.drawImage(mountain, 4, 0, last - 4, mountain.height, px / s, py / s, pw / s, ph / s);
    paint(rise.map((e) => [up(e), css(...fog, (1 - Math.exp(-u.uFog * 70)) * (1 - 0.45 * smooth(0, 0.55, e) * (1 - u.uSnow)))]));

    // the ground: under it lies the fog, and what cannot be seen to move is drawn right away
    const first = Math.floor(line);
    for (let y = first; y < h; y++) {
      const d = ((y + 0.5) * s - u.uHy) / u.uF;
      if (d <= 0) continue;
      const z = eye / d;
      const shown = smooth(0, 0.03, d);
      const clear = Math.exp(-u.uFog * z);
      ctx.globalAlpha = Math.min(1, (shown * (1 - clear)) / Math.max(1e-4, 1 - shown * clear));
      ctx.fillStyle = css(...fog);
      ctx.fillRect(0, y, w, 1);
      if (z < FAR || z > LEVELS[3].reach) continue;
      ctx.globalAlpha = shown * clear;
      strip(ctx, LEVELS[3], w, y, z, ((z * z) / (u.uF * eye)) * s, 0);
    }
    return ctx.canvas;
  };

  const drawGround = (ctx, w, h) => {
    const s = u.uW / w;
    const travel = u.uTravel % LOOP;
    for (let y = Math.ceil(u.uHy / s); y < h; y++) {
      const d = ((y + 0.5) * s - u.uHy) / u.uF;
      const z = eye / Math.max(d, 1e-4);
      if (z >= FAR) continue;
      const seen = smooth(0, 0.03, d) * Math.exp(-u.uFog * z);
      if (seen < 0.012) continue;
      const deep = ((z * z) / (u.uF * eye)) * s;
      const nth = z < LEVELS[0].reach ? 0 : z < LEVELS[1].reach ? 1 : 2;
      // The last metres of a view fade into the next one. Together the two cover `seen`.
      const over = nth < 2 ? Math.max(0, seen * (z / LEVELS[nth].reach - 0.82)) / 0.18 : 0;
      ctx.globalAlpha = 1 - (1 - seen) / (1 - over);
      strip(ctx, LEVELS[nth], w, y, z, deep, travel);
      if (!over) continue;
      ctx.globalAlpha = over;
      strip(ctx, LEVELS[nth + 1], w, y, z, deep, travel);
    }
  };

  // The long shadows of the poles, towards the camera and to the right.
  const drawShadows = (ctx, s) => {
    ctx.globalCompositeOperation = 'multiply';
    for (let nth = 1; nth <= count; nth++) {
      const z = nth * spacing - (u.uTravel % spacing);
      const clear = Math.exp(-u.uFog * z);
      if (z > 75 || clear < 0.03) continue;
      for (const side of [-offset, offset]) {
        const spot = (t, wide) => {
          const xr = side + t * 0.951 + wide * 0.309;
          const far = Math.max(1.5, z - t * 0.309 + wide * 0.951);
          return [(u.uCx + (u.uF * (xr + curve * far * far - lane)) / far) / s, (u.uHy + (u.uF * eye) / far) / s];
        };
        const [x0] = spot(0, 0);
        const [x1] = spot(19, 0);
        const g = ctx.createLinearGradient(x0, 0, Math.max(x1, x0 + 1), 0);
        for (let t = 0; t <= 1; t += 0.125) {
          const dark = 0.5 * (1 - smooth(9, 19, t * 19)) * clear;
          g.addColorStop(t, css(1 - 0.25 * dark, 1 - 0.14 * dark, 1 - 0.01 * dark));
        }
        ctx.fillStyle = g;
        // twice, the second time narrower, for a soft edge
        for (const part of [0.92, 0.52]) {
          ctx.beginPath();
          for (const t of [0, 6, 12, 19]) ctx.lineTo(...spot(t, part * (0.075 + t * 0.022 + z * 0.0012)));
          for (const t of [19, 12, 6, 0]) ctx.lineTo(...spot(t, -part * (0.075 + t * 0.022 + z * 0.0012)));
          ctx.fill();
        }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  const drawPoles = (ctx, s) => {
    const fog = css(mix(0.9, 0.925, u.uSnow), mix(0.915, 0.93, u.uSnow), mix(0.93, 0.94, u.uSnow));
    for (let nth = count; nth > 0; nth--) {
      const z = nth * spacing - (u.uTravel % spacing);
      if (z < 1) continue;
      const clear = Math.exp(-u.uFog * z);
      const wide = (u.uF * 0.104) / z / s;
      const y0 = (u.uHy + (u.uF * (eye - pole)) / z) / s;
      const y1 = (u.uHy + (u.uF * (eye - 0.15)) / z) / s;
      const cover = Math.min(1, wide) * Math.min(1, 0.5 + wide / 2) * smooth(1, 4, z);
      const w = Math.max(1, wide);
      for (const side of [-1, 1]) {
        const x = (u.uCx + (u.uF * (side * offset + curve * z * z - lane)) / z) / s - w / 2;
        if (clear < 0.98) {
          ctx.globalAlpha = cover;
          ctx.fillStyle = fog;
          ctx.fillRect(x, y0, w, y1 - y0);
        }
        ctx.globalAlpha = cover * clear;
        ctx.drawImage(poleArt, x, y0, w, y1 - y0);
      }
    }
  };

  const drawSnow = (ctx, w, h, howMany) => {
    const s = u.uW / w;
    const [bx, by, bw, bh] = u.uBox;
    const wind = u.uTime * -0.35;
    const fall = u.uTime * 1.15;
    ctx.fillStyle = '#fff';
    for (let i = 0; i < howMany; i++) {
      const at = i * 4;
      const near = (flakes[at + 2] + u.uTime * 0.1) % 1;
      const scale = u.uF / mix(26, 2.2, near) / s;
      const x = u.uCx / s + ((((flakes[at] * bw + wind) % bw) + bw) % bw + bx) * scale;
      const y = u.uHy / s + (((flakes[at + 1] * bh + fall) % bh) + by) * scale;
      const rx = (0.03 + 0.045 * flakes[at + 3]) * scale;
      const ry = rx / 0.72;
      if (x < -rx || y < -ry || x > w + rx || y > h + ry) continue;
      const seen = smooth(0, 0.25, near) * smooth(1, 0.8, near) * 0.9;
      if (seen < 0.03) continue;
      if (rx > 4.5) {
        ctx.globalAlpha = seen;
        ctx.drawImage(flakeArt, x - rx, y - ry, rx * 2, ry * 2);
      } else {
        // a small one is a soft cross: far cheaper to draw, and it looks the same
        const a = rx * 0.78;
        const b = ry * 0.78;
        ctx.globalAlpha = seen * Math.min(1, rx) * 0.62;
        ctx.fillRect(x - a, y - b * 0.55, a * 2, b * 1.1);
        ctx.fillRect(x - a * 0.55, y - b, a * 1.1, b * 2);
      }
    }
    ctx.globalAlpha = 1;
  };

  return {
    set(name, ...v) {
      u[name] = v.length > 1 ? v : v[0];
    },
    target(w, h) {
      const ctx = sheet(w, h, { alpha: false, willReadFrequently: true });
      return { w, h, ctx, px: new Uint8ClampedArray(0), free: () => lands.delete(`${w},${h}`) };
    },
    draw(target, names, counts) {
      const ctx = target ? target.ctx : screen;
      const { width: w, height: h } = ctx.canvas;
      if (!target) for (const size of lands.keys()) if (lands.size > 2) lands.delete(size);
      ctx.globalAlpha = 1;
      ctx.drawImage(drawLand(w, h), 0, 0);
      drawGround(ctx, w, h);
      drawShadows(ctx, u.uW / w);
      drawPoles(ctx, u.uW / w);
      drawSnow(ctx, w, h, counts.snow / 6);
    },
    // Nothing to wait for here. The detector expects the bottom row first.
    read(target) {
      const { data } = target.ctx.getImageData(0, 0, target.w, target.h);
      const row = target.w * 4;
      if (target.px.length !== data.length) target.px = new Uint8ClampedArray(data.length);
      for (let y = 0; y < target.h; y++) target.px.set(data.subarray(y * row, y * row + row), (target.h - 1 - y) * row);
    },
    ask(target) {
      this.read(target);
    },
    came: () => true,
    destroy() {
      lands.clear();
    },
  };
}
