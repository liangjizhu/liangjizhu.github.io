// The winter road on the home page.
//
// A fragment shader draws the road, the poles, the weather and the mountain.
// A second, small copy of the same frame is read back as pixels, and
// `findPoles` looks for the poles in it. The detector knows nothing about the
// scene: when the snow hides a pole from you, it hides it from the detector.

import { createProgram, loadImage, runWhileVisible } from './gl';

const EYE = 2.05; // camera height, metres
const POLE = 3; // pole height
const SPACING = 24; // distance between pole pairs
const OFFSET = 4.7; // pole distance from the centre line
const CURVE = 0.0011; // how the road bends
const LANE = 1.5; // the camera drives right of the centre line
const COUNT = 9;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uW,uCx,uHy,uF,uTravel,uFog,uTime,uSnow; uniform vec4 uPeak; uniform sampler2D uTex;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float bank(float x){float a=abs(x);return .42*smoothstep(3.1,3.9,a)*(1.-smoothstep(4.1,6.2,a));}
float ground(vec2 p,float z){
  float a=abs(p.x),far=exp(-z*.022);
  float h=bank(p.x+.5*(vn(p*vec2(.3,.45))-.5));
  float off=smoothstep(3.2,4.6,a);
  h+=off*.62*(vn(p*vec2(.16,.10))-.5);
  h+=off*far*.16*(vn(p*vec2(.55,.34)+7.)-.5);
  h+=mix(.012,.055,off)*far*far*(vn(p*vec2(2.6,1.5))-.5);
  h+=(1.-off)*far*.05*(vn(vec2(p.x*5.,p.y*.35))-.5);
  return h;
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
  vec2 uv=vec2((px.x-uPeak.x)/uPeak.z,(px.y-uPeak.y)/uPeak.w);
  if(uv.y>0.&&uv.y<1.){ vec4 m=texture2D(uTex,vec2(clamp(uv.x,.002,.998),uv.y));
    m.rgb=mix(m.rgb,m.rgb*vec3(1.06,.97,.92),.6); col=mix(col,m.rgb,m.a); }
  vec3 fogc=mix(vec3(.90,.915,.93),vec3(.925,.93,.94),uSnow);
  col=mix(col,fogc,(1.-exp(-uFog*70.))*(1.-.45*smoothstep(.0,.55,e)*(1.-uSnow)));
  // ground
  if(d.y>0.){
    float z=EYE/d.y; if(z<900.){
    float X=d.x*z+LANE, xr=X-CURVE*z*z; vec2 p=vec2(xr,z+uTravel);
    float q=.05+z*.004;
    float hx=ground(p+vec2(q,0.),z)-ground(p-vec2(q,0.),z), hz=ground(p+vec2(0.,q),z)-ground(p-vec2(0.,q),z);
    vec3 n=normalize(vec3(-hx,2.*q,-hz));
    float sun=clamp(dot(n,normalize(vec3(-.86,.30,.28)))*2.1,0.,1.35);
    float a=abs(xr), road=1.-smoothstep(3.0,3.5,a+.35*(vn(p*vec2(.8,.5))-.5));
    // long shadows of the poles
    float sh=1.;
    for(int i=0;i<COUNT;i++){ float zi=(float(i)+1.)*SPACING-mod(uTravel,SPACING);
      for(int k=0;k<2;k++){ vec2 b=vec2((k==0?-OFFSET:OFFSET),zi); vec2 v=vec2(xr,z)-b; const vec2 dir=vec2(.951,-.309);
        float along=dot(v,dir), across=abs(dot(v,vec2(-dir.y,dir.x))); float w=.075+along*.022+z*.0012;
        sh=min(sh,1.-.85*(1.-smoothstep(w*.45,w,across))*step(0.,along)*(1.-smoothstep(9.,19.,along))); } }
    sun*=sh;
    vec3 snow=mix(vec3(.55,.66,.85),vec3(1.,.905,.85),clamp(sun,0.,1.))+max(0.,sun-1.)*.25;
    float track=smoothstep(.42,.12,abs(abs(abs(xr)-1.6)-.75));
    vec3 ice=mix(vec3(.50,.58,.69),vec3(.80,.77,.77),clamp(sun,0.,1.)*.75);
    ice=mix(ice,vec3(.33,.37,.44),track*(.42+.35*vn(p*vec2(3.,.4))));
    ice=mix(ice,snow,smoothstep(.45,.75,vn(p*vec2(.7,.22)+3.))*.55);
    vec3 g=mix(snow,ice,road);
    float T=exp(-uFog*z); g=mix(fogc,g,T);
    col=mix(col,g,smoothstep(.0,.030,d.y)); }
  }
  // poles, far to near
  for(int j=0;j<COUNT;j++){ float zi=(float(COUNT-j))*SPACING-mod(uTravel,SPACING); if(zi<1.) continue;
    float T=exp(-uFog*zi), near=smoothstep(1.,4.,zi);
    for(int k=0;k<2;k++){ float X=(k==0?-OFFSET:OFFSET)+CURVE*zi*zi-LANE;
      float x=uCx+uF*X/zi, r=uF*.052/zi, y0=uHy+uF*(EYE-POLE)/zi, y1=uHy+uF*(EYE-.15)/zi;
      float pw=max(s,1e-3), cov=clamp((r-abs(px.x-x))/pw+.5,0.,1.)*min(1.,2.*r/pw+.0);
      cov*=clamp((px.y-y0)/pw+.5,0.,1.)*clamp((y1-px.y)/pw+.5,0.,1.);
      if(cov>0.){ float v=1.-(px.y-y0)/(y1-y0), c=clamp((px.x-x)/r,-1.,1.);
        vec3 pc=vec3(.91,.22,.07); float band=step(.83,v)*step(v,.90)+step(.70,v)*step(v,.74); pc=mix(pc,vec3(.97,.96,.93),band);
        pc*=mix(1.16,.50,smoothstep(-.7,.9,c)); pc=mix(pc,vec3(.95,.90,.88),smoothstep(.06,.0,v)*.8);
        col=mix(col,mix(fogc,pc,T),cov*near); } } }
  // falling snow, moving towards the camera
  for(int i=0;i<12;i++){ float fi=float(i), zz=fract(fi/12.+uTime*.10), sc=mix(26.,2.2,zz);
    vec2 w=d*sc+vec2(uTime*.35+fi*7.1,-uTime*1.15+fi*3.7); vec2 c=floor(w), f=fract(w);
    float r=h1(c+fi*17.); if(r<uSnow*.62+.035){ vec2 o=.2+.6*vec2(h1(c+3.1),h1(c+8.7)); float rad=.030+.045*h1(c+1.3);
      float m=smoothstep(rad,rad*.25,length((f-o)*vec2(1.,.72)));
      col=mix(col,vec3(1.),m*smoothstep(0.,.25,zz)*smoothstep(1.,.8,zz)*.9); } }
  gl_FragColor=vec4(col,1.);
}`
  .replace(/COUNT/g, String(COUNT))
  .replace(/SPACING/g, SPACING.toFixed(1))
  .replace(/OFFSET/g, OFFSET.toFixed(2))
  .replace(/CURVE/g, CURVE.toFixed(5))
  .replace(/POLE/g, POLE.toFixed(2))
  .replace(/LANE/g, LANE.toFixed(2))
  .replace(/EYE/g, EYE.toFixed(2));

// Finds thin, upright, reddish shapes in an RGBA frame (bottom row first).
// Returns boxes in pixels from the top left, with a score from 0 to 1.
export function findPoles(px, w, h) {
  const n = w * h;
  const red = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    red[i] = (px[j] - px[j + 1]) / 255;
  }
  // Keep pixels that are redder than what lies a few pixels to either side.
  const reach = 6;
  const mask = new Uint8Array(n);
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

export async function startRoad({ canvas, overlay, label, onCount, getWeather }) {
  const view = createProgram(canvas, FRAG);
  if (!view) return null;
  const peak = await loadImage('/scene/peak.webp');
  view.texture(0, 'uTex', peak);

  const ctx = overlay.getContext('2d');
  let W = 0, H = 0, dpr = 1, cam = null, small = null;
  let travel = 9, time = 0, fog = -1, tick = 0, boxes = [], lastCount = '';

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, W > 900 ? 1.5 : 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const odpr = Math.min(window.devicePixelRatio || 1, 2);
    overlay.width = Math.round(W * odpr);
    overlay.height = Math.round(H * odpr);
    ctx.setTransform(odpr, 0, 0, odpr, 0, 0);
    const wide = W > 820;
    const f = Math.max(W * 0.78, H * 0.86);
    cam = { f, cx: W * (wide ? 0.66 : 0.56), hy: H * (wide ? 0.62 : 0.6) };
    const pw = Math.max(W * 1.12, H * 1.5);
    const ph = (pw * peak.height) / peak.width;
    cam.peak = [cam.cx - pw * 0.555, cam.hy - ph * 0.6, pw, ph];
    if (small) small.free();
    const sw = Math.round(Math.min(480, W / 1.4));
    small = view.target(sw, Math.round((sw * H) / W));
  };

  const visiblePoles = () => {
    const seen = [];
    for (let i = 1; i <= COUNT; i++) {
      const z = i * SPACING - (travel % SPACING);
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
  const countFound = (poles) => {
    const k = W / small.w;
    return poles.filter((p) =>
      boxes.some((b) => {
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

  const drawBoxes = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.font = '600 12px "Schibsted Grotesk Variable", system-ui, sans-serif';
    ctx.textBaseline = 'middle';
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
      if (h < 34) continue;
      const text = `${label()} ${b.score.toFixed(2)}`;
      const tw = ctx.measureText(text).width + 10;
      const tx = Math.min(Math.max(2, x - 0.75), W - tw - 2);
      ctx.fillStyle = '#13212c';
      ctx.fillRect(tx, y - 18, tw, 18);
      ctx.fillStyle = '#fff';
      ctx.fillText(text, tx + 5, y - 8.5);
    }
  };

  const step = (dt) => {
    const target = getWeather();
    fog = fog < 0 || dt === 0 ? target : fog + (target - fog) * Math.min(1, dt * 5);
    // Slider position to extinction coefficient: about 2 km of sight down to 30 m.
    const sigma = 0.0019 * Math.pow(68, fog);
    travel += dt * 6.5;
    time += dt;
    view.set('uW', W);
    view.set('uCx', cam.cx);
    view.set('uHy', cam.hy);
    view.set('uF', cam.f);
    view.set('uTravel', travel % (SPACING * 200));
    view.set('uTime', time + 20);
    view.set('uFog', sigma);
    view.set('uSnow', fog);
    view.set('uPeak', ...cam.peak);
    if (tick++ % 2 === 0) {
      view.draw(small);
      // Poles stand on the ground: whatever ends well above the horizon is a speck in the sky.
      const sky = ((cam.hy - H * 0.12) * small.w) / W;
      boxes = findPoles(small.px, small.w, small.h).filter((b) => b.y + b.h > sky);
      if (tick % 12 === 1 || dt === 0) {
        const poles = visiblePoles();
        const found = countFound(poles);
        const sight = Math.round(3.912 / sigma);
        const count = `${found}/${poles.length}/${sight}`;
        if (count !== lastCount) {
          lastCount = count;
          onCount(found, poles.length, sight);
        }
      }
    }
    view.draw(null);
    drawBoxes();
  };

  resize();
  const loop = runWhileVisible(canvas, step);
  const ro = new ResizeObserver(() => {
    resize();
    loop.poke();
  });
  ro.observe(canvas);
  return {
    poke: loop.poke,
    debugStep: step,
    stop() {
      loop.stop();
      ro.disconnect();
      view.destroy();
    },
  };
}
