// The seabed on the home page.
//
// The scene was rendered once, offline, into two images: its colours, and its
// geometry (surface normals, depth and ambient shade). The shader relights it
// every frame with the drone's lamp and then puts water in front of it: light
// fades with distance, and lit particles add a veil. The sonar uses the same
// geometry but no light at all, so murky water does not affect it.

import { createPace, createStage, density, loadImage, runWhileVisible } from './gl';

const TAN = Math.tan((37 * Math.PI) / 180); // half of the 74 degree field of view
const ASPECT = 16 / 9;
const PITCH = 0.075;
const EYE = 1.45;
const NEAR = 1 / 1.5;
const FAR = 1 / 34;
const TURNS = 35; // frames in the drone sheet, 6 degrees apart, each 1.4 by 1.05 metres
const FLOOR_DEPTH = 26.2; // metres below the surface

const RANGE = 8; // sonar range, metres
const SPREAD = (56 * Math.PI) / 180; // half of the sonar's field of view
const WIDE = Math.tan(SPREAD);
const BEAMS = 96;
const BINS = 120;

const PIXELS = 1.8e6; // at most, however large the window is
const GLOW = 3; // the light inside the water is soft, so it is worked out on every third pixel

const COMMON = `
precision highp float;
uniform vec2 uRes; uniform float uW,uTime,uTurn,uMurk; uniform vec4 uMap; uniform vec3 uPos,uAim,uUp; uniform sampler2D uColour,uGeo,uDrone,uGlow;
const float TAN=${TAN.toFixed(5)}; const float ASP=${ASPECT.toFixed(5)};
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float tile(vec2 uv,vec2 o){return texture2D(uGeo,(clamp(uv,.0015,.9985)+o)*.5).r;}
float lampAt(vec3 P,out float r,out vec3 L){ L=P-uPos; r=length(L); L/=max(r,1e-3); float c=dot(L,uAim); return smoothstep(.900,.975,c)*.95+smoothstep(.72,.94,c)*.09; }
`;

// Light of the lamp scattered back by the water inside the beam.
const HAZE = `${COMMON}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uW/uRes.x;
  vec2 uv=(px-uMap.xy)/uMap.zw;
  vec3 v=vec3((uv.x*2.-1.)*TAN,-(uv.y*2.-1.)*TAN/ASP,1.); float vl=length(v); vec3 V=v/vl;
  float dist=vl/(tile(uv,vec2(0.,1.))*${(NEAR - FAR).toFixed(6)}+${FAR.toFixed(6)}), k=pow(20.,uMurk);
  float tEnd=min(dist,9.), sc=0., jit=.5+.2*(h1(px*.7)-.5);
  for(int i=0;i<28;i++){ float t=(float(i)+jit)/28.*tEnd; vec3 Q=V*t; float rr; vec3 LL; float cc=lampAt(Q,rr,LL);
    if(cc>0.) sc+=cc/(1.+rr*rr*1.6)*exp(-(rr+t*.55)*.085*k)*smoothstep(.05,.35,rr)*(.75+.5*vn(Q.xy*2.2+uTime*.12)); }
  gl_FragColor=vec4(vec3(sqrt(sc*tEnd/28./3.2)),1.);
}`;

const SEA = `${COMMON}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*uW/uRes.x;
  vec2 uv=(px-uMap.xy)/uMap.zw;
  vec3 v=vec3((uv.x*2.-1.)*TAN,-(uv.y*2.-1.)*TAN/ASP,1.); float vl=length(v);
  float grain=(h1(px+fract(uTime))-.5)/255., g=tile(uv,vec2(0.,1.))+grain;
  float z=1./(g*${(NEAR - FAR).toFixed(6)}+${FAR.toFixed(6)}); vec3 P=v*z; float dist=vl*z; vec3 V=v/vl;
  vec3 n; n.x=tile(uv,vec2(0.,0.))*2.-1.; n.y=tile(uv,vec2(1.,0.))*2.-1.; n.z=-sqrt(max(0.,1.-dot(n.xy,n.xy)));
  float ao=tile(uv,vec2(1.,1.));
  vec3 alb=pow(texture2D(uColour,uv).rgb,vec3(2.2));
  float m=uMurk; float k=pow(20.,m);
  vec3 beta=vec3(.125,.055,.062)*k;
  float up=dot(n,uUp)*.5+.5;
  float ca=vn(P.xz*1.3+uTime*.22)*vn(P.xz*1.9-uTime*.17+4.); 
  vec3 amb=vec3(.045,.27,.31)*(.16+up*(.62+1.1*ca))*ao*mix(1.,.42,m);
  float r; vec3 L; float c=lampAt(P,r,L);
  vec3 lamp=vec3(1.,.90,.74)*30.*c/(1.+r*r*1.3)*max(0.,dot(n,-L))*exp(-beta*r*.75)*mix(.5,1.,ao);
  vec3 H=normalize(-L-V); lamp+=vec3(1.,.9,.74)*2.*c/(1.+r*r)*pow(max(0.,dot(n,H)),36.)*exp(-beta*r)*ao;
  vec3 col=alb*(amb+lamp)*exp(-beta*dist*.72);
  float hgt=clamp(dot(V,uUp)*1.5+.42,0.,1.);
  vec3 veil=mix(vec3(.002,.030,.037),vec3(.009,.125,.140),hgt*hgt)*mix(1.,1.12,m);
  float fade=1.-exp(-(.085+.05*k)*dist*.62);
  col+=veil*fade;
  float glow=texture2D(uGlow,gl_FragCoord.xy/uRes).r;
  col+=vec3(.62,.86,.80)*glow*glow*3.2*mix(.20,1.25,smoothstep(0.,.75,m));
  // drifting particles
  for(int i=0;i<7;i++){ float fi=float(i), pz=1.3+fi*.95; if(pz>dist) break; vec2 w=v.xy*pz*(2.6+fi*.12)+vec2(uTime*.06+fi*5.3,uTime*.045+fi*2.1);
    vec2 cell=floor(w), f=fract(w); float rn=h1(cell+fi*11.); if(rn<.22+.35*m){ vec2 o=.15+.7*vec2(h1(cell+2.3),h1(cell+6.1)); float rad=.020+.028*h1(cell+9.);
      float a=smoothstep(rad,rad*.2,length(f-o)); float rr; vec3 LL; float cc=lampAt(v*pz,rr,LL);
      col+=a*(vec3(.05,.13,.13)*.6+vec3(1.,.93,.8)*2.2*cc/(1.+rr*rr*.7))*exp(-beta*pz*.6); } }
  // the drone
  float ppm=uMap.z*.5/TAN/uPos.z; vec2 at=vec2(uMap.x+uMap.z*(.5+.5*uPos.x/uPos.z/TAN),uMap.y+uMap.w*(.5-.5*uPos.y/uPos.z/TAN*ASP));
  vec2 q=(px-at)/ppm/vec2(1.4,1.05)+.5;
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float fr=clamp(uTurn,0.,${(TURNS - 1).toFixed(1)}); vec2 cell=vec2(mod(fr,7.),floor(fr/7.+.001));
    vec4 d=texture2D(uDrone,(cell+clamp(q,.004,.996))/vec2(7.,5.)); vec3 dc=pow(d.rgb,vec3(2.2))*vec3(.46,.62,.64)*mix(1.,.72,m);
    dc=dc*exp(-beta*uPos.z*.34)+veil*(1.-exp(-(.085+.05*k)*uPos.z*.42)); col=mix(col,dc,d.a); }
  col=1.-exp(-col*2.1);
  gl_FragColor=vec4(pow(col,vec3(1./2.2))+grain*1.5,1.);
}`;

const toWorld = ([x, y, z]) => {
  const c = Math.cos(PITCH);
  const s = Math.sin(PITCH);
  return [x, c * y - s * z + EYE, s * y + c * z];
};
const toCamera = ([x, y, z], point = true) => {
  const c = Math.cos(PITCH);
  const s = Math.sin(PITCH);
  const yy = point ? y - EYE : y;
  return [x, c * yy + s * z, -s * yy + c * z];
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Reads the geometry image into a coarse cloud of points with normals.
function readCloud(img) {
  const w = 320;
  const h = 180;
  const c = document.createElement('canvas');
  c.width = w * 2;
  c.height = h * 2;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, w * 2, h * 2);
  const px = g.getImageData(0, 0, w * 2, h * 2).data;
  const read = (x, y) => px[(y * w * 2 + x) * 4] / 255;
  const pts = new Float32Array(w * h * 6);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const z = 1 / (read(x, y + h) * (NEAR - FAR) + FAR);
      const vx = (((x + 0.5) / w) * 2 - 1) * TAN;
      const vy = (-(((y + 0.5) / h) * 2 - 1) * TAN) / ASPECT;
      const nx = read(x, y) * 2 - 1;
      const ny = read(x + w, y) * 2 - 1;
      const nz = -Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const P = toWorld([vx * z, vy * z, z]);
      const N = toWorld([nx, ny, nz]);
      pts.set([P[0], P[1], P[2], N[0], N[1] - EYE, N[2]], (y * w + x) * 6);
    }
  }
  return { w, h, pts };
}

function createSonar(canvas) {
  const w = (canvas.width = 420);
  const h = (canvas.height = 260);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const now = new Float32Array(BEAMS * BINS);
  const shown = new Float32Array(BEAMS * BINS);
  const cx = w / 2;
  const cy = h - 6;
  const R = h - 14;
  const lut = new Int32Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - cx;
      const dy = cy - y;
      const r = Math.hypot(dx, dy) / R;
      const a = Math.atan2(dx, dy);
      if (r < 1 && r > 0.03 && Math.abs(a) < SPREAD) {
        const beam = Math.min(BEAMS - 1, Math.floor(((a / SPREAD) * 0.5 + 0.5) * BEAMS));
        lut[y * w + x] = beam * BINS + Math.floor(r * BINS);
      }
    }
  }
  const ramp = [
    [3, 26, 31],
    [12, 78, 84],
    [92, 178, 172],
    [244, 252, 248],
  ];
  const palette = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = (i / 255) * 3;
    const k = Math.min(2, Math.floor(t));
    for (let c = 0; c < 3; c++) {
      palette[i * 3 + c] = ramp[k][c] + (ramp[k + 1][c] - ramp[k][c]) * (t - k);
    }
  }

  return (cloud, pos, yaw, still) => {
    now.fill(0);
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const { pts } = cloud;
    for (let i = 0; i < pts.length; i += 6) {
      const dx = pts[i] - pos[0];
      const dy = pts[i + 1] - pos[1];
      const dz = pts[i + 2] - pos[2];
      const fwd = dx * fx + dz * fz;
      if (fwd < 0.15) continue;
      const side = dx * fz - dz * fx;
      if (Math.abs(side) >= fwd * WIDE) continue;
      const flat2 = fwd * fwd + side * side;
      const r2 = flat2 + dy * dy;
      if (r2 > RANGE * RANGE) continue;
      const towards = -(pts[i + 3] * dx + pts[i + 4] * dy + pts[i + 5] * dz);
      if (towards <= 0) continue;
      const el = dy / Math.sqrt(flat2);
      if (el < -0.62 || el > 0.34) continue;
      const r = Math.sqrt(r2);
      const facing = towards / r;
      const az = Math.atan2(side, fwd);
      const beam = Math.floor(((az / SPREAD) * 0.5 + 0.5) * BEAMS);
      const bin = Math.floor(((r + (Math.random() - 0.5) * 0.05) / RANGE) * BINS);
      if (bin < 1 || bin >= BINS - 1) continue;
      const echo = facing * facing * (0.12 + r * r * 0.02);
      const at = beam * BINS + bin;
      now[at] += echo;
      now[at + 1] += echo * 0.5;
      now[at - 1] += echo * 0.5;
      // A beam has width, so neighbours hear part of the echo.
      if (beam > 0) now[at - BINS] += echo * 0.6;
      if (beam < BEAMS - 1) now[at + BINS] += echo * 0.6;
    }
    const keep = still ? 0 : 0.62;
    for (let i = 0; i < now.length; i++) {
      const speckle = 0.45 + Math.random() * 1.1;
      const v = (1 - Math.exp(-now[i] * 0.95)) * speckle + Math.random() * 0.07;
      shown[i] = shown[i] * keep + v * (1 - keep);
    }
    const out = img.data;
    for (let i = 0; i < lut.length; i++) {
      const j = i * 4;
      if (lut[i] < 0) {
        out[j + 3] = 0;
        continue;
      }
      const c = Math.min(255, Math.max(0, shown[lut[i]] * 262)) | 0;
      out[j] = palette[c * 3];
      out[j + 1] = palette[c * 3 + 1];
      out[j + 2] = palette[c * 3 + 2];
      out[j + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = 'rgba(200,235,232,.28)';
    ctx.lineWidth = 1.5;
    for (let m = 2; m <= RANGE; m += 2) {
      ctx.beginPath();
      ctx.arc(cx, cy, (m / RANGE) * R, -Math.PI / 2 - SPREAD, -Math.PI / 2 + SPREAD);
      ctx.stroke();
    }
  };
}

// Places the drone visits on its own until someone steers it.
const TOUR = [
  [0.75, 1.55, 6.3],
  [1.9, 1.0, 6.0],
  [3.0, 1.1, 6.6],
  [1.2, 0.75, 6.1],
  [-1.6, 0.0, 5.4],
  [0.2, 1.2, 6.4],
];

const paint = async (canvas, images) => {
  const { createPainter } = await import('./seabedPaint');
  return createPainter(canvas, { ...images, tan: TAN, aspect: ASPECT, near: NEAR, far: FAR, turns: TURNS });
};

// With `plain` it draws without WebGL. `onLost` is called when WebGL stops working or
// is too slow: start again on a new canvas, with `plain`.
export async function startSeabed({ canvas, sonar, plain, onReading, onLost, getMurk }) {
  const [gl, colour, geo, drone] = await Promise.all([
    !plain && createStage(canvas, { haze: { frag: HAZE }, sea: { frag: SEA } }),
    ...['bed-colour', 'bed-geometry', 'drone-turns'].map((n) => loadImage(`/scene/${n}.webp`)),
  ]);
  if (gl) {
    gl.texture(0, 'uColour', colour);
    gl.texture(1, 'uGeo', geo);
    gl.texture(2, 'uDrone', drone);
  }
  const view = gl || (await paint(canvas, { colour, geo, drone }));
  if (!view) return null;
  const cloud = readCloud(geo);
  const drawSonar = createSonar(sonar);

  let W = 0, H = 0, map = [0, 0, 1, 1], fine = 1, glow = null, stale = true;
  const pos = [-1.0, 1.35, 3.9];
  const vel = [0, 0, 0];
  let yaw = 0.5, pitch = 0, murk = -1, time = 0, tick = 0;
  let look = TOUR[0].slice();
  let steeredAt = -1e9, clock = 0;

  const size = () => {
    const dpr = density(W, H, W > 900 ? 1.25 : 1.6, PIXELS) * fine;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (glow) glow.free();
    glow = view.target(Math.ceil(canvas.width / GLOW), Math.ceil(canvas.height / GLOW), 3, 'uGlow');
  };
  const resize = () => {
    stale = false;
    const rect = canvas.getBoundingClientRect();
    const nw = Math.max(1, rect.width);
    const nh = Math.max(1, rect.height);
    if (nw === W && nh === H) return;
    W = nw;
    H = nh;
    pace.again();
    const w = Math.max(W, H * ASPECT);
    const h = w / ASPECT;
    // Keep both the drone and the structure in view when the frame is cropped.
    const focus = 0.53;
    map = [clamp(W / 2 - w * focus, W - w, 0), (H - h) * 0.6, w, h];
  };
  const pace = createPace((scale) => {
    fine = scale || 1;
    size();
    if (scale) return;
    if (gl) lost();
    else loop.halt(); // too slow for a moving picture: draw only when something changes
  });

  // The scene point under a position on the canvas.
  const pick = (x, y) => {
    const u = clamp((x - map[0]) / map[2], 0, 0.999);
    const v = clamp((y - map[1]) / map[3], 0, 0.999);
    const i = (Math.floor(v * cloud.h) * cloud.w + Math.floor(u * cloud.w)) * 6;
    return [cloud.pts[i], cloud.pts[i + 1], Math.min(cloud.pts[i + 2], 9)];
  };

  const altitude = () => {
    let best = 1e9;
    let y = 0;
    const { pts } = cloud;
    for (let i = 0; i < pts.length; i += 18) {
      const d = (pts[i] - pos[0]) ** 2 + (pts[i + 2] - pos[2]) ** 2;
      if (d < best) {
        best = d;
        y = pts[i + 1];
      }
    }
    return Math.max(0.1, pos[1] - y);
  };

  const step = (dt, now) => {
    if (stale) resize();
    if (dt) pace.frame(now);
    const target = getMurk();
    murk = murk < 0 || dt === 0 ? target : murk + (target - murk) * Math.min(1, dt * 5);
    clock += dt;
    time += dt;
    if (clock - steeredAt > 7) look = TOUR[Math.floor(clock / 5.5) % TOUR.length];

    // Hover a little in front of whatever the drone looks at.
    const back = [-look[0], EYE - look[1], -look[2]];
    const bl = Math.hypot(...back) || 1;
    const goal = [
      clamp(look[0] + (back[0] / bl) * 2.5 - 0.35, -3.1, 2.7),
      clamp(look[1] + (back[1] / bl) * 2.5 + 0.12, 0.75, 2.35),
      clamp(look[2] + (back[2] / bl) * 2.5, 3.3, 4.5),
    ];
    const n = dt === 0 ? 0 : 2;
    for (let s = 0; s < n; s++) {
      const h = dt / n;
      for (let a = 0; a < 3; a++) {
        const thrust = clamp((goal[a] - pos[a]) * 2.1, -1.9, 1.9);
        const drag = 1.5 * vel[a] + 1.1 * vel[a] * Math.abs(vel[a]);
        vel[a] += (thrust - drag) * h;
        pos[a] += vel[a] * h;
      }
    }
    const bob = Math.sin(time * 1.1) * 0.025;
    const here = [pos[0], pos[1] + bob, pos[2]];
    const wantYaw = clamp(Math.atan2(look[0] - here[0], look[2] - here[2]), -1.7, 1.7);
    const flat = Math.hypot(look[0] - here[0], look[2] - here[2]);
    const wantPitch = clamp(Math.atan2(look[1] - here[1] + 0.13, flat), -0.8, 0.6);
    const ease = dt === 0 ? 1 : 1 - Math.exp(-dt * 3.2);
    yaw += (wantYaw - yaw) * ease;
    pitch += (wantPitch - pitch) * ease;

    const aim = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
    const lamp = [here[0] + aim[0] * 0.38, here[1] + 0.04, here[2] + aim[2] * 0.38];
    const centre = toCamera(here);
    const up = toCamera([0, 1, 0], false);
    view.set('uW', W);
    view.set('uMap', ...map);
    view.set('uTime', time);
    view.set('uMurk', murk);
    view.set('uPos', centre[0], centre[1], centre[2]);
    view.set('uAim', ...toCamera(aim, false));
    view.set('uUp', ...up);
    view.set('uTurn', Math.round((TURNS - 1) / 2 - (yaw * 180) / Math.PI / 6));
    view.draw(glow, ['haze']);
    view.draw(null, ['sea']);

    if (tick % 3 === 0 || dt === 0) drawSonar(cloud, lamp, yaw, dt === 0);
    if (tick % 10 === 0 || dt === 0) {
      onReading({
        depth: FLOOR_DEPTH - here[1],
        altitude: altitude(),
        sight: 3.912 / (0.055 * Math.pow(20, murk) * 1.6),
        range: RANGE,
      });
    }
    tick++;
  };

  const loop = runWhileVisible(canvas, step);
  const ro = new ResizeObserver(() => {
    stale = true;
    loop.poke();
  });
  ro.observe(canvas);
  const lost = () => {
    loop.stop();
    onLost();
  };
  canvas.addEventListener('webglcontextlost', lost);

  const steer = (point) => {
    look = [clamp(point[0], -5, 5), clamp(point[1], -0.3, 2.6), clamp(point[2], 4.6, 9)];
    steeredAt = clock;
    loop.poke();
  };
  const onPointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    steer(pick(e.clientX - rect.left, e.clientY - rect.top));
  };
  const onKey = (e) => {
    const move = {
      ArrowLeft: [-0.45, 0],
      ArrowRight: [0.45, 0],
      ArrowUp: [0, 0.3],
      ArrowDown: [0, -0.3],
    }[e.key];
    if (!move) return;
    e.preventDefault();
    steer([look[0] + move[0], look[1] + move[1], look[2]]);
  };
  canvas.addEventListener('pointermove', onPointer);
  canvas.addEventListener('pointerdown', onPointer);
  canvas.addEventListener('keydown', onKey);

  return {
    plain: !gl,
    poke: loop.poke,
    debugStep: step,
    stop() {
      loop.stop();
      ro.disconnect();
      canvas.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('pointerdown', onPointer);
      canvas.removeEventListener('keydown', onKey);
      canvas.removeEventListener('webglcontextlost', lost);
      view.destroy();
    },
  };
}
