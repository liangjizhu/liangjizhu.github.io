// The seabed for browsers without WebGL, which is most of them once graphics
// acceleration is turned off. It answers to the same calls as the stage in gl.js.
//
// The processor lights the scene with the same formulas as the shaders in
// seabedScene.js, on a coarser grid. Most of the picture is out of the lamp's reach
// and does not change, so only the lit part is worked out again for every frame.
// The drone and the drifting particles are drawn on top at full size.

const CELLS = 0.1; // points of the grid for each pixel of the picture
const HAZE = 5; // the light in the water is worked out at every fifth point
const STEPS = 14;
const TONES = 4096;
const BRIGHTEST = 3;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const fract = (v) => v - Math.floor(v);
const hash = (x, y) => {
  const a = fract(x * 123.34);
  const b = fract(y * 456.21);
  const d = a * (a + 45.32) + b * (b + 45.32);
  return fract((a + d) * (b + d));
};
const noise = (x, y) => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = smooth(0, 1, x - i);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), smooth(0, 1, y - j));
};
// How bright the lamp shines at an angle, from its cosine.
const beam = (c) => smooth(0.9, 0.975, c) * 0.95 + smooth(0.72, 0.94, c) * 0.09;

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
const TONE = Uint8ClampedArray.from({ length: TONES + 1 }, (_, i) => 255 * (1 - Math.exp((-i / TONES) * BRIGHTEST * 2.1)) ** (1 / 2.2));
const tone = (v) => TONE[v >= BRIGHTEST ? TONES : ((v / BRIGHTEST) * TONES) | 0];

const sheet = (w, h, options) => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d', options);
};

export function createPainter(canvas, { geo, colour, drone, tan, aspect, near, far, turns }) {
  const screen = canvas.getContext('2d', { alpha: false });
  if (!screen) return null;
  const u = {}; // the values that the shaders would get
  let grid = null;
  let water = null;

  // What the camera sees at each point of the grid: where it is, which way it faces, its colour.
  const survey = (w, h) => {
    const step = Math.sqrt(1 / CELLS);
    const gw = Math.max(8, Math.round(w / step));
    const gh = Math.max(8, Math.round(h / step));
    const s = u.uW / gw;
    const [mx, my, mw, mh] = u.uMap;
    const ctx = sheet(gw, gh, { willReadFrequently: true });
    const look = (img, sx, sy, sw, sh) => {
      ctx.drawImage(img, sx, sy, sw, sh, mx / s, my / s, mw / s, mh / s);
      return ctx.getImageData(0, 0, gw, gh).data;
    };
    const tw = geo.width / 2;
    const th = geo.height / 2;
    const depth = look(geo, 0, th, tw, th);
    const faceX = look(geo, 0, 0, tw, th);
    const faceY = look(geo, tw, 0, tw, th);
    const shade = look(geo, tw, th, tw, th);
    const paint = look(colour, 0, 0, colour.width, colour.height);
    const n = gw * gh;
    const g = {
      key: [w, h, ...u.uMap].join(), gw, gh, s,
      at: new Float32Array(n * 3), face: new Float32Array(n * 3), paint: new Float32Array(n * 3),
      dist: new Float32Array(n), ao: new Float32Array(n), day: new Float32Array(n), high: new Float32Array(n),
      still: new Float32Array(n * 3), lit: new Float32Array(n * 3),
      img: ctx.createImageData(gw, gh), ctx,
      hw: Math.ceil(gw / HAZE) + 1, hh: Math.ceil(gh / HAZE) + 1,
    };
    g.out = new Uint32Array(g.img.data.buffer);
    g.rest = new Uint32Array(n);
    g.haze = new Float32Array(g.hw * g.hh);
    const [ux, uy, uz] = u.uUp;
    for (let y = 0, i = 0; y < gh; y++) {
      const vy = (-((((y + 0.5) * s - my) / mh) * 2 - 1) * tan) / aspect;
      for (let x = 0; x < gw; x++, i++) {
        const vx = ((((x + 0.5) * s - mx) / mw) * 2 - 1) * tan;
        const vl = Math.hypot(vx, vy, 1);
        const z = 1 / ((depth[i * 4] / 255) * (near - far) + far);
        const nx = (faceX[i * 4] / 255) * 2 - 1;
        const ny = (faceY[i * 4] / 255) * 2 - 1;
        const nz = -Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const px = vx * z;
        g.at.set([px, vy * z, z], i * 3);
        g.face.set([nx, ny, nz], i * 3);
        for (let c = 0; c < 3; c++) g.paint[i * 3 + c] = LINEAR[paint[i * 4 + c]];
        g.dist[i] = vl * z;
        g.ao[i] = shade[i * 4] / 255;
        const ripples = noise(px * 1.3, z * 1.3) * noise(px * 1.9 + 4, z * 1.9 + 4);
        g.day[i] = 0.16 + ((nx * ux + ny * uy + nz * uz) * 0.5 + 0.5) * (0.62 + 1.1 * ripples);
        g.high[i] = clamp(((vx * ux + vy * uy + uz) / vl) * 1.5 + 0.42, 0, 1) ** 2;
      }
    }
    return g;
  };

  const veil = (high, c, m) => mix([0.002, 0.03, 0.037][c], [0.009, 0.125, 0.14][c], high) * mix(1, 1.12, m);

  // Everything that depends on how murky the water is, but not on the lamp.
  const muddy = (g, m) => {
    const k = 20 ** m;
    const beta = [0.125 * k, 0.055 * k, 0.062 * k];
    const day = [0.045, 0.27, 0.31].map((v) => v * mix(1, 0.42, m));
    const n = g.gw * g.gh;
    const left = [0, 1, 2].map((c) => Float32Array.from({ length: 641 }, (_, i) => Math.exp((-beta[c] * i) / 16)));
    for (let i = 0; i < n; i++) {
      const fade = 1 - Math.exp(-(0.085 + 0.05 * k) * g.dist[i] * 0.62);
      const reach = Math.min(640, (g.dist[i] * 0.72 * 16) | 0);
      const light = g.day[i] * g.ao[i];
      for (let c = 0; c < 3; c++) {
        const j = i * 3 + c;
        g.lit[j] = g.paint[j] * left[c][reach];
        g.still[j] = g.lit[j] * day[c] * light + veil(g.high[i], c, m) * fade;
      }
      const j = i * 3;
      const grain = Math.random() * 0.004;
      g.rest[i] = 0xff000000 | (tone(g.still[j + 2] + grain) << 16) | (tone(g.still[j + 1] + grain) << 8) | tone(g.still[j]);
    }
    return { grid: g, m, k, beta, left };
  };

  // Light of the lamp scattered back by the water inside the beam.
  const drawHaze = (g) => {
    const [lx, ly, lz] = u.uPos;
    const [ax, ay, az] = u.uAim;
    const drift = u.uTime * 0.12;
    for (let hy = 0, o = 0; hy < g.hh; hy++) {
      for (let hx = 0; hx < g.hw; hx++, o++) {
        const i = Math.min(g.gh - 1, hy * HAZE) * g.gw + Math.min(g.gw - 1, hx * HAZE);
        const dist = g.dist[i];
        const end = Math.min(dist, 9);
        const vx = g.at[i * 3] / dist;
        const vy = g.at[i * 3 + 1] / dist;
        const vz = g.at[i * 3 + 2] / dist;
        let sum = 0;
        for (let n = 0; n < STEPS; n++) {
          const t = ((n + 0.5) / STEPS) * end;
          const x = vx * t - lx;
          const y = vy * t - ly;
          const z = vz * t - lz;
          const along = x * ax + y * ay + z * az;
          if (along <= 0) continue;
          const r2 = x * x + y * y + z * z;
          if (along * along < 0.5184 * r2) continue;
          const r = Math.sqrt(r2);
          sum += (beam(along / r) / (1 + r2 * 1.6)) * Math.exp(-(r + t * 0.55) * 0.085 * water.k) * smooth(0.05, 0.35, r)
            * (0.75 + 0.5 * noise(vx * t * 2.2 + drift, vy * t * 2.2 + drift));
        }
        g.haze[o] = (sum * end) / STEPS;
      }
    }
  };

  const drawBed = (g) => {
    const { at, face, still, lit, haze, out, rest, gw, gh, hw } = g;
    const { m, left } = water;
    const [lx, ly, lz] = u.uPos;
    const [ax, ay, az] = u.uAim;
    const [r0, r1, r2] = left;
    const murky = mix(0.2, 1.25, smooth(0, 0.75, m));
    out.set(rest);
    for (let y = 0; y < gh; y++) {
      const fy = y / HAZE;
      const iy = fy | 0;
      const ty = fy - iy;
      for (let x = 0; x < gw; x++) {
        const i = y * gw + x;
        const j = i * 3;
        const ix = (x / HAZE) | 0;
        const tx = x / HAZE - ix;
        const h = iy * hw + ix;
        const glow = (haze[h] * (1 - tx) + haze[h + 1] * tx) * (1 - ty) + (haze[h + hw] * (1 - tx) + haze[h + hw + 1] * tx) * ty;
        const dx = at[j] - lx;
        const dy = at[j + 1] - ly;
        const dz = at[j + 2] - lz;
        const along = dx * ax + dy * ay + dz * az;
        const d2 = dx * dx + dy * dy + dz * dz;
        const inside = along > 0 && along * along > 0.5184 * d2;
        if (!inside && glow < 0.0008) continue;
        let red = still[j] + 0.62 * glow * murky;
        let green = still[j + 1] + 0.86 * glow * murky;
        let blue = still[j + 2] + 0.8 * glow * murky;
        if (inside) {
          const r = Math.sqrt(d2);
          const c = beam(along / r);
          const nx = face[j];
          const ny = face[j + 1];
          const nz = face[j + 2];
          const facing = -(nx * dx + ny * dy + nz * dz) / r;
          if (facing > 0 && c > 0) {
            const ao = g.ao[i];
            const steps = Math.min(640, (r * 12) | 0);
            const soft = ((30 * c) / (1 + d2 * 1.3)) * facing * (0.5 + 0.5 * ao);
            // the shine of a wet surface, halfway between the lamp and the eye
            const vl = g.dist[i];
            const hx = -dx / r - at[j] / vl;
            const hy = -dy / r - at[j + 1] / vl;
            const hz = -dz / r - at[j + 2] / vl;
            let shine = Math.max(0, (nx * hx + ny * hy + nz * hz) / Math.sqrt(hx * hx + hy * hy + hz * hz));
            shine *= shine; // to the power of 36
            const p4 = shine * shine;
            shine = p4 * p4;
            shine *= shine;
            const total = soft + ((2 * c) / (1 + d2)) * shine * shine * p4 * ao;
            red += lit[j] * total * r0[steps];
            green += lit[j + 1] * total * 0.9 * r1[steps];
            blue += lit[j + 2] * total * 0.74 * r2[steps];
          }
        }
        out[i] = 0xff000000 | (tone(blue) << 16) | (tone(green) << 8) | tone(red);
      }
    }
    g.ctx.putImageData(g.img, 0, 0);
  };

  // Particles drift past in seven sheets, one behind the other.
  const drawParticles = (ctx, g, scale) => {
    const [mx, my, mw, mh] = u.uMap;
    const [lx, ly, lz] = u.uPos;
    const [ax, ay, az] = u.uAim;
    const { m, beta } = water;
    const { height } = ctx.canvas;
    const x0 = (((0 - mx) / mw) * 2 - 1) * tan;
    const x1 = (((u.uW - mx) / mw) * 2 - 1) * tan;
    const y1 = (-(((0 - my) / mh) * 2 - 1) * tan) / aspect;
    const y0 = (-(((height / scale - my) / mh) * 2 - 1) * tan) / aspect;
    for (let n = 6; n >= 0; n--) {
      const pz = 1.3 + n * 0.95;
      const fine = pz * (2.6 + n * 0.12);
      const ox = u.uTime * 0.06 + n * 5.3;
      const oy = u.uTime * 0.045 + n * 2.1;
      for (let cy = Math.floor(y0 * fine + oy); cy <= y1 * fine + oy; cy++) {
        for (let cx = Math.floor(x0 * fine + ox); cx <= x1 * fine + ox; cx++) {
          if (hash(cx + n * 11, cy + n * 11) >= 0.22 + 0.35 * m) continue;
          const vx = (cx + 0.15 + 0.7 * hash(cx + 2.3, cy + 2.3) - ox) / fine;
          const vy = (cy + 0.15 + 0.7 * hash(cx + 6.1, cy + 6.1) - oy) / fine;
          const x = mx + mw * (0.5 + (0.5 * vx) / tan);
          const y = my + mh * (0.5 - ((0.5 * vy) / tan) * aspect);
          const gx = (x / g.s) | 0;
          const gy = (y / g.s) | 0;
          if (gx < 0 || gy < 0 || gx >= g.gw || gy >= g.gh) continue;
          const i = gy * g.gw + gx;
          if (g.dist[i] < pz) continue;
          const dx = vx * pz - lx;
          const dy = vy * pz - ly;
          const dz = pz - lz;
          const r = Math.hypot(dx, dy, dz);
          const lamp = (2.2 * beam((dx * ax + dy * ay + dz * az) / r)) / (1 + r * r * 0.7);
          const rgb = [0.03 + lamp, 0.078 + lamp * 0.93, 0.078 + lamp * 0.8].map((v, c) => tone(g.still[i * 3 + c] + v * Math.exp(-beta[c] * pz * 0.6)));
          const radius = (((0.02 + 0.028 * hash(cx + 9, cy + 9)) / fine / tan) * 0.5 * mw) * scale;
          ctx.fillStyle = `rgb(${rgb})`;
          for (const [part, alpha] of [[0.85, 0.35], [0.55, 0.6]]) {
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(x * scale, y * scale, Math.max(0.6, radius * part), 0, 7);
            ctx.fill();
          }
        }
      }
    }
    ctx.globalAlpha = 1;
  };

  const cw = drone.width / 7;
  const ch = drone.height / 5;
  const pictures = new Map(); // the drone as it was drawn, one for each way it can face
  const body = sheet(cw, ch);
  let worn = '';
  const drawDrone = (ctx, scale) => {
    const [mx, my, mw, mh] = u.uMap;
    const [x, y, z] = u.uPos;
    const turn = clamp(u.uTurn, 0, turns - 1);
    const { m, k, beta } = water;
    const key = [turn, m.toFixed(3), z.toFixed(2)].join();
    if (key !== worn) {
      worn = key;
      if (!pictures.has(turn)) {
        const one = sheet(cw, ch);
        one.drawImage(drone, (turn % 7) * cw, Math.floor(turn / 7) * ch, cw, ch, 0, 0, cw, ch);
        pictures.set(turn, one.getImageData(0, 0, cw, ch).data);
      }
      const [ux, uy, uz] = u.uUp;
      const high = clamp(((x * ux + y * uy + z * uz) / Math.hypot(x, y, z)) * 1.5 + 0.42, 0, 1) ** 2;
      const mist = 1 - Math.exp(-(0.085 + 0.05 * k) * z * 0.42);
      const look = [0.46, 0.62, 0.64].map((v, c) => {
        const kept = v * mix(1, 0.72, m) * Math.exp(-beta[c] * z * 0.34);
        return LINEAR.map((l) => tone(l * kept + veil(high, c, m) * mist));
      });
      const from = pictures.get(turn);
      const img = body.createImageData(cw, ch);
      for (let i = 0; i < from.length; i += 4) {
        for (let c = 0; c < 3; c++) img.data[i + c] = look[c][from[i + c]];
        img.data[i + 3] = from[i + 3];
      }
      body.putImageData(img, 0, 0);
    }
    const metre = ((mw * 0.5) / tan / z) * scale;
    const cx = (mx + mw * (0.5 + (0.5 * x) / z / tan)) * scale;
    const cy = (my + mh * (0.5 - ((0.5 * y) / z / tan) * aspect)) * scale;
    ctx.drawImage(body.canvas, cx - metre * 0.7, cy - metre * 0.525, metre * 1.4, metre * 1.05);
  };

  return {
    set(name, ...v) {
      u[name] = v.length > 1 ? v : v[0];
    },
    // The shaders work out the light in the water in a picture of its own.
    target: () => ({ free() {} }),
    draw(target) {
      if (target) return;
      const { width: w, height: h } = canvas;
      if (!grid || grid.key !== [w, h, ...u.uMap].join()) grid = survey(w, h);
      if (!water || water.grid !== grid || Math.abs(water.m - u.uMurk) > 0.004) water = muddy(grid, u.uMurk);
      drawHaze(grid);
      drawBed(grid);
      screen.drawImage(grid.ctx.canvas, 0, 0, w, h);
      drawParticles(screen, grid, w / u.uW);
      drawDrone(screen, w / u.uW);
    },
    destroy() {
      grid = null;
      water = null;
    },
  };
}
