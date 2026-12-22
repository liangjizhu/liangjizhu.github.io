// The winter road at the head of the snow pole page.
//
// Three layers: the land and the sky, the poles, and the falling snow. A small
// copy of the picture is read back as pixels, and `findPoles` looks for the
// poles in it. The detector knows nothing about the scene: when the snow hides a
// pole from you, it hides it from the detector.

import { createPace, createStage, density, loadImage, runWhileVisible } from './gl';

const EYE = 2.05; // camera height, metres
const POLE = 3; // pole height
const SPACING = 24; // distance between pole pairs
const OFFSET = 4.7; // pole distance from the centre line
const CURVE = 0.0011; // how the road bends
const LANE = 1.5; // the camera drives right of the centre line
const COUNT = 9;
const SPEED = 6.5; // metres a second
const FLAKES = 6000; // at most
const PIXELS = 2.2e6; // at most, however large the window is
const AHEAD = 0.14; // the detector gets each picture this long before it is shown, in seconds
const EVERY = 0.066; // and a new one this often

const constants = (code) =>
  code
    .replace(/COUNT/g, COUNT.toFixed(1))
    .replace(/SPACING/g, SPACING.toFixed(1))
    .replace(/OFFSET/g, OFFSET.toFixed(2))
    .replace(/CURVE/g, CURVE.toFixed(5))
    .replace(/POLE/g, POLE.toFixed(2))
    .replace(/LANE/g, LANE.toFixed(2))
    .replace(/EYE/g, EYE.toFixed(2));

const COMMON = `
precision highp float;
uniform vec2 uRes; uniform float uW,uCx,uHy,uF,uTravel,uFog,uTime,uSnow;
vec3 fogColour(){return mix(vec3(.90,.915,.93),vec3(.925,.93,.94),uSnow);}
`;

const LAND = constants(`${COMMON}
uniform vec4 uPeak; uniform sampler2D uTex;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// smooth noise in x, and its slope along both axes in yz
vec3 vn(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  float a=h1(i),b=h1(i+vec2(1,0)),c=h1(i+vec2(0,1)),k=a-b-c+h1(i+vec2(1,1));
  return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,du*(vec2(b-a,c-a)+k*u.yx));
}
float bank(float x){float a=abs(x);return .42*smoothstep(3.1,3.9,a)*(1.-smoothstep(4.1,6.2,a));}
// Bumps smaller than a pixel in the distance fade out instead of flickering.
vec2 soft(vec2 t){return 1./(1.+1.8*t*t);}
// The slope of the ground at p, z metres away, over a step of q metres.
vec2 slope(vec2 p,float z,float q){
  float a=abs(p.x),far=exp(-z*.022);
  float off=smoothstep(3.2,4.6,a),edge=(smoothstep(3.2,4.6,abs(p.x+q))-smoothstep(3.2,4.6,abs(p.x-q)))/(2.*q);
  vec2 g=vec2(0.); vec3 v;
  if(a>2.6&&a<6.8){ v=vn(p*vec2(.3,.45)); float u=p.x+.5*(v.x-.5);
    g+=(bank(u+q)-bank(u-q))/(2.*q)*vec2(1.+.15*v.y,.225*v.z); }
  if(a>3.){ v=vn(p*vec2(.16,.10)); g+=.62*vec2(edge*(v.x-.5)+off*v.y*.16,off*v.z*.10);
    v=vn(p*vec2(.55,.34)+7.); g+=far*.16*vec2(edge*(v.x-.5)+off*v.y*.55,off*v.z*.34); }
  if(z<110.){ v=vn(p*vec2(2.6,1.5)); g+=mix(.012,.055,off)*far*far*v.yz*vec2(2.6,1.5)*soft(q*vec2(2.6,1.5)); }
  if(a<4.6&&z<160.){ v=vn(vec2(p.x*5.,p.y*.35)); g+=far*.05*((1.-off)*v.yz*vec2(5.,.35)*soft(q*vec2(5.,.35))-vec2(edge*(v.x-.5),0.)); }
  return g;
}
void main(){
  float s=uW/uRes.x; vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*s;
  vec2 d=(px-vec2(uCx,uHy))/uF;
  float e=max(0.,-d.y);
  // sky, warmer to the left where the sun is
  float side=smoothstep(1.2,-1.,d.x);
  vec3 low=mix(vec3(.93,.80,.76),vec3(1.,.77,.60),side);
  vec3 col=mix(low,vec3(.74,.82,.86),smoothstep(0.,.20,e));
  col=mix(col,vec3(.53,.69,.77),smoothstep(.12,.62,e));
  // mountain
  vec2 uv=(px-uPeak.xy)/uPeak.zw;
  vec4 m=texture2D(uTex,vec2(clamp(uv.x,.002,.998),clamp(uv.y,0.,1.)));
  col=mix(col,mix(m.rgb,m.rgb*vec3(1.06,.97,.92),.6),m.a*step(0.,uv.y)*step(uv.y,1.));
  vec3 fogc=fogColour();
  col=mix(col,fogc,(1.-exp(-uFog*70.))*(1.-.45*smoothstep(.0,.55,e)*(1.-uSnow)));
  // ground
  float z=EYE/max(d.y,1e-4);
  if(d.y>0.&&z<900.){
    float X=d.x*z+LANE, xr=X-CURVE*z*z; vec2 p=vec2(xr,z+uTravel);
    vec2 g=slope(p,z,.05+z*.004);
    float sun=clamp(dot(normalize(vec3(-g.x,1.,-g.y)),normalize(vec3(-.86,.30,.28)))*2.1,0.,1.35);
    float a=abs(xr);
    // The long shadows of the poles. A shadow is shorter than the distance
    // between two pairs, so only one pair can reach this spot.
    float gone=mod(uTravel,SPACING), nth=max(1.,ceil((z-.9+gone)/SPACING));
    if(nth<=COUNT){ vec2 v=vec2(xr,z-nth*SPACING+gone);
      vec2 along=vec2(v.x+OFFSET,v.x-OFFSET)*.951-v.y*.309, across=abs(vec2(v.x+OFFSET,v.x-OFFSET)*.309+v.y*.951);
      vec2 w=.075+along*.022+z*.0012;
      vec2 sh=(1.-smoothstep(w*.45,w,across))*step(0.,along)*(1.-smoothstep(9.,19.,along));
      sun*=1.-.85*max(sh.x,sh.y); }
    vec3 snow=mix(vec3(.55,.66,.85),vec3(1.,.905,.85),clamp(sun,0.,1.))+max(0.,sun-1.)*.25;
    if(a<3.7){
      float road=1.-smoothstep(3.0,3.5,a+.35*(vn(p*vec2(.8,.5)).x-.5));
      float track=smoothstep(.42,.12,abs(abs(a-1.6)-.75));
      vec3 ice=mix(vec3(.50,.58,.69),vec3(.80,.77,.77),clamp(sun,0.,1.)*.75);
      ice=mix(ice,vec3(.33,.37,.44),track*(.42+.35*vn(p*vec2(3.,.4)).x));
      ice=mix(ice,snow,smoothstep(.45,.75,vn(p*vec2(.7,.22)+3.).x)*.55);
      snow=mix(snow,ice,road);
    }
    col=mix(col,mix(fogc,snow,exp(-uFog*z)),smoothstep(.0,.030,d.y));
  }
  gl_FragColor=vec4(col,1.);
}`);

// Each corner says which pole it belongs to, on which side, and which corner it is.
const POLE_CORNERS = constants(`${COMMON}
attribute vec4 p;
varying vec4 vPole; varying vec2 vFar;
void main(){
  float z=p.x*SPACING-mod(uTravel,SPACING), s=uW/uRes.x;
  float X=p.y*OFFSET+CURVE*z*z-LANE, near=max(z,1.);
  vPole=vec4(uCx+uF*X/near,uF*.052/near,uHy+uF*(EYE-POLE)/near,uHy+uF*(EYE-.15)/near);
  vFar=vec2(exp(-uFog*z),smoothstep(1.,4.,z));
  vec2 at=vec2(vPole.x+p.z*(vPole.y+s),mix(vPole.z-s,vPole.w+s,p.w));
  gl_Position=z<1.?vec4(2.,2.,0.,1.):vec4(at.x/uW*2.-1.,1.-at.y/(uRes.y*s)*2.,0.,1.);
}`);
const POLES = `${COMMON}
varying vec4 vPole; varying vec2 vFar;
void main(){
  float s=uW/uRes.x, r=vPole.y; vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)*s;
  float cov=clamp((r-abs(px.x-vPole.x))/s+.5,0.,1.)*min(1.,2.*r/s);
  cov*=clamp((px.y-vPole.z)/s+.5,0.,1.)*clamp((vPole.w-px.y)/s+.5,0.,1.);
  float v=1.-(px.y-vPole.z)/(vPole.w-vPole.z), c=clamp((px.x-vPole.x)/r,-1.,1.);
  float band=step(.83,v)*step(v,.90)+step(.70,v)*step(v,.74);
  vec3 col=mix(vec3(.91,.22,.07),vec3(.97,.96,.93),band);
  col*=mix(1.16,.50,smoothstep(-.7,.9,c)); col=mix(col,vec3(.95,.90,.88),smoothstep(.06,.0,v)*.8);
  gl_FragColor=vec4(mix(fogColour(),col,vFar.x),cov*vFar.y);
}`;

// Each corner has the numbers of its flake: a place, a distance, and in the
// last one the size (the fraction) and the corner (the whole part).
const FLAKE_CORNERS = `${COMMON}
attribute vec4 p; uniform vec4 uBox;
varying vec3 vFlake;
void main(){
  // It falls, drifts, and comes towards the camera.
  float near=fract(p.z+uTime*.10), scale=mix(26.,2.2,near), rad=.030+.045*fract(p.w), n=floor(p.w);
  vec2 corner=vec2(n==0.||n==2.||n==3.?-1.:1.,n==0.||n==1.||n==4.?-1.:1.);
  vec2 at=mod(p.xy*uBox.zw+uTime*vec2(-.35,1.15),uBox.zw)+uBox.xy+corner*rad*vec2(1.,1./.72);
  vec2 px=vec2(uCx,uHy)+uF*at/scale;
  vFlake=vec3(corner,smoothstep(0.,.25,near)*smoothstep(1.,.8,near)*.9);
  gl_Position=vec4(px.x/uW*2.-1.,1.-px.y/(uRes.y*uW/uRes.x)*2.,0.,1.);
}`;
const FLAKE = `precision highp float;
varying vec3 vFlake;
void main(){gl_FragColor=vec4(1.,1.,1.,smoothstep(1.,.25,length(vFlake.xy))*vFlake.z);}`;

const poleCorners = () => {
  const list = [];
  for (let nth = COUNT; nth > 0; nth--) {
    for (const side of [-1, 1]) {
      for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [-1, 1], [1, 0], [1, 1]]) list.push(nth, side, x, y);
    }
  }
  return new Float32Array(list);
};
// Four numbers for each flake: a place, a distance and a size.
const makeFlakes = () => Float32Array.from({ length: FLAKES * 4 }, () => Math.random() * 0.98 + 0.01);
const flakeCorners = (flakes) => {
  const list = new Float32Array(FLAKES * 24);
  for (let i = 0; i < FLAKES; i++) {
    const [x, y, far, size] = flakes.subarray(i * 4, i * 4 + 4);
    for (let n = 0; n < 6; n++) list.set([x, y, far, n + size], i * 24 + n * 4);
  }
  return list;
};

let red = new Float32Array(0);
let mask = new Uint8Array(0);

// Finds thin, upright, reddish shapes in an RGBA frame (bottom row first).
// Returns boxes in pixels from the top left, with a score from 0 to 1.
export function findPoles(px, w, h) {
  const n = w * h;
  if (red.length !== n) {
    red = new Float32Array(n);
    mask = new Uint8Array(n);
  }
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    red[i] = (px[j] - px[j + 1]) / 255;
  }
  // Keep pixels that are redder than what lies a few pixels to either side.
  const reach = 6;
  mask.fill(0);
  for (let y = 0; y < h; y++) {
    for (let x = reach; x < w - reach; x++) {
      const i = y * w + x;
      const c = red[i] - Math.max(red[i - reach], red[i + reach]);
      if (c > 0.085) mask[i] = 1;
    }
  }
  // Group neighbouring pixels. Gaps of up to `skip` rows are allowed, because
  // the reflective bands on a pole are white.
  const boxes = [];
  const stack = [];
  const skip = Math.max(3, Math.round(h / 34));
  for (let start = 0; start < n; start++) {
    if (mask[start] !== 1) continue;
    let x0 = w, x1 = 0, y0 = h, y1 = 0, count = 0, sum = 0;
    mask[start] = 2;
    stack.push(start);
    while (stack.length) {
      const i = stack.pop();
      const x = i % w;
      const y = (i / w) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      count++;
      sum += red[i];
      for (let dy = -skip; dy <= skip; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const k = yy * w + xx;
          if (mask[k] === 1) {
            mask[k] = 2;
            stack.push(k);
          }
        }
      }
    }
    const bw = x1 - x0 + 1;
    const bh = y1 - y0 + 1;
    if (bh < 7 || bh / bw < 2.6 || count < 6) continue;
    const contrast = Math.min(1, sum / count / 0.5);
    const size = Math.min(1, bh / 26);
    boxes.push({
      x: x0,
      y: h - 1 - y1,
      w: bw,
      h: bh,
      score: Math.min(0.99, 0.3 + 0.45 * contrast + 0.25 * size),
    });
  }
  return boxes;
}

// The boxes at a moment between two sightings. A box moves on to the one that
// it became: the closest, of about the same size.
function between(a, b, t) {
  const left = b.slice();
  return a.map((p) => {
    let best = -1;
    let bestD = Math.max(5, p.h * 0.4);
    left.forEach((q, i) => {
      const d = Math.hypot(q.x + q.w / 2 - p.x - p.w / 2, q.y - p.y);
      if (q.h < p.h * 2 && q.h > p.h * 0.5 && d < bestD) {
        best = i;
        bestD = d;
      }
    });
    if (best < 0) return p;
    const [q] = left.splice(best, 1);
    const mix = (k) => p[k] + (q[k] - p[k]) * t;
    return { x: mix('x'), y: mix('y'), w: mix('w'), h: mix('h'), score: mix('score') };
  });
}

const paint = async (canvas, peak, flakes) => {
  const { createPainter } = await import('./roadPaint');
  return createPainter(canvas, {
    peak, flakes, eye: EYE, pole: POLE, spacing: SPACING, offset: OFFSET, curve: CURVE, lane: LANE, count: COUNT,
  });
};

// With `plain` it draws without WebGL. `onLost` is called when WebGL stops working or
// is too slow: start again on a new canvas, with `plain`.
export async function startRoad({ canvas, overlay, plain, label, onCount, onLost, getWeather }) {
  const flakes = makeFlakes();
  const [peak, gl] = await Promise.all([
    loadImage('/scene/peak.webp'),
    !plain && createStage(canvas, {
      land: { frag: LAND },
      poles: { frag: POLES, vert: POLE_CORNERS, corners: poleCorners(), size: 4 },
      snow: { frag: FLAKE, vert: FLAKE_CORNERS, corners: flakeCorners(flakes), size: 4 },
    }),
  ]);
  if (gl) gl.texture(0, 'uTex', peak);
  const stage = gl || (await paint(canvas, peak, flakes));
  if (!stage) return null;

  const ctx = overlay.getContext('2d');
  let W = 0, H = 0, fine = 1, cam = null, small = null, stale = true;
  let travel = 9, time = 0, fog = -1;
  let sights = [], asked = null, nth = 0; // what the detector saw, and when
  let boxes = [], dirty = [], lastCount = '';

  const size = () => {
    const dpr = density(W, H, W > 900 ? 1.5 : 2, PIXELS) * fine;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };
  const resize = () => {
    stale = false;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    if (w === W && h === H) return;
    W = w;
    H = h;
    pace.again();
    const odpr = Math.min(window.devicePixelRatio || 1, 2);
    overlay.width = Math.round(W * odpr);
    overlay.height = Math.round(H * odpr);
    ctx.setTransform(odpr, 0, 0, odpr, 0, 0);
    ctx.font = '600 12px "Schibsted Grotesk Variable", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const wide = W > 820;
    const f = Math.max(W * 0.78, H * 0.86);
    cam = { f, cx: W * (wide ? 0.66 : 0.56), hy: H * (wide ? 0.62 : 0.6) };
    const pw = Math.max(W * 1.12, H * 1.5);
    const ph = (pw * peak.height) / peak.width;
    if (small) small.free();
    const sw = Math.round(Math.min(480, W / 1.4));
    small = stage.target(sw, Math.round((sw * H) / W));
    sights = [];
    asked = null;
    stage.set('uW', W);
    stage.set('uCx', cam.cx);
    stage.set('uHy', cam.hy);
    stage.set('uF', cam.f);
    stage.set('uPeak', cam.cx - pw * 0.555, cam.hy - ph * 0.6, pw, ph);
    // the space the flakes fall through, 26 times as far as the camera's focus
    cam.air = [(-cam.cx / f) * 26 - 1, (-cam.hy / f) * 26 - 1, (W / f) * 26 + 2, (H / f) * 26 + 2];
    stage.set('uBox', ...cam.air);
  };
  // Draws the picture as it is `ahead` seconds from now.
  const picture = (target, ahead) => {
    stage.set('uTravel', (travel + ahead * SPEED) % (SPACING * 200));
    stage.set('uTime', time + ahead + 20);
    const flakes = Math.round(12 * (0.035 + 0.62 * fog) * cam.air[2] * cam.air[3]);
    stage.draw(target, ['land', 'poles', 'snow'], { snow: Math.min(FLAKES, flakes) * 6 });
  };

  const visiblePoles = (from) => {
    const seen = [];
    for (let i = 1; i <= COUNT; i++) {
      const z = i * SPACING - (from % SPACING);
      if (z < 4 || z > 100) continue;
      for (const s of [-OFFSET, OFFSET]) {
        const x = cam.cx + (cam.f * (s + CURVE * z * z - LANE)) / z;
        const top = cam.hy + (cam.f * (EYE - POLE)) / z;
        const bottom = cam.hy + (cam.f * EYE) / z;
        if (x > 8 && x < W - 8 && top < H * 0.98) seen.push({ x, top, bottom });
      }
    }
    return seen;
  };

  // A pole counts as found when a box sits on it.
  const countFound = (poles, seen) => {
    const k = W / small.w;
    return poles.filter((p) =>
      seen.some((b) => {
        const slack = 4 + k * 2;
        return (
          p.x > b.x * k - slack &&
          p.x < (b.x + b.w) * k + slack &&
          b.y * k < p.bottom &&
          (b.y + b.h) * k > p.top
        );
      })
    ).length;
  };

  // Looks for poles in the small picture, which shows the road at the time `at`.
  const detect = (at, sigma) => {
    // Poles stand on the ground: whatever ends well above the horizon is a speck in the sky.
    const sky = ((cam.hy - H * 0.12) * small.w) / W;
    const seen = findPoles(small.px, small.w, small.h).filter((b) => b.y + b.h > sky);
    sights.push({ at, boxes: seen });
    if (nth++ % 3 && sights.length > 1) return;
    const poles = visiblePoles(travel + (at - time) * SPEED);
    const found = countFound(poles, seen);
    const sight = Math.round(3.912 / sigma);
    const count = `${found}/${poles.length}/${sight}`;
    if (count === lastCount) return;
    lastCount = count;
    onCount(found, poles.length, sight);
  };

  const drawBoxes = () => {
    for (const r of dirty) ctx.clearRect(...r);
    dirty = [];
    const k = W / small.w;
    for (const b of boxes) {
      const pad = 3;
      const x = b.x * k - pad;
      const y = b.y * k - pad;
      const w = b.w * k + pad * 2;
      const h = b.h * k + pad * 2;
      ctx.strokeStyle = '#13212c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);
      dirty.push([x - 2, y - 2, w + 4, h + 4]);
      if (h < 34) continue;
      const text = `${label()} ${b.score.toFixed(2)}`;
      const tw = ctx.measureText(text).width + 10;
      const tx = Math.min(Math.max(2, x - 0.75), W - tw - 2);
      ctx.fillStyle = '#13212c';
      ctx.fillRect(tx, y - 18, tw, 18);
      ctx.fillStyle = '#fff';
      ctx.fillText(text, tx + 5, y - 8.5);
      dirty.push([tx - 2, y - 20, tw + 4, 22]);
    }
  };

  const pace = createPace((scale) => {
    fine = scale || 1;
    size();
    if (scale) return;
    if (gl) lost();
    else loop.halt(); // too slow for a moving picture: show a still one, and draw only when asked
  });

  const step = (dt, now) => {
    if (stale) resize();
    if (dt) pace.frame(now);
    const target = getWeather();
    fog = fog < 0 || dt === 0 ? target : fog + (target - fog) * Math.min(1, dt * 5);
    // Slider position to extinction coefficient: about 2 km of sight down to 30 m.
    const sigma = 0.0019 * Math.pow(68, fog);
    travel += dt * SPEED;
    time += dt;
    stage.set('uFog', sigma);
    stage.set('uSnow', fog);
    if (dt === 0) {
      picture(small, 0);
      stage.read(small);
      sights = [];
      asked = null;
      detect(time, sigma);
    } else {
      // Each picture goes to the detector a moment before it is shown, so that
      // nobody has to wait for the graphics card and the boxes are still on time.
      if (asked && stage.came(small)) {
        detect(asked.at, sigma);
        asked = null;
      }
      if (!asked && (!sights.length || time + AHEAD >= sights[sights.length - 1].at + EVERY)) {
        picture(small, AHEAD);
        stage.ask(small);
        asked = { at: time + AHEAD };
      }
    }
    while (sights.length > 1 && sights[1].at <= time) sights.shift();
    const [a, b] = sights;
    boxes = !a ? [] : b && b.at > a.at ? between(a.boxes, b.boxes, Math.max(0, (time - a.at) / (b.at - a.at))) : a.boxes;
    picture(null, 0);
    drawBoxes();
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
  return {
    plain: !gl,
    poke: loop.poke,
    debugStep: step,
    stop() {
      loop.stop();
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      stage.destroy();
    },
  };
}
