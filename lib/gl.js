// Small WebGL helpers for the live scenes. A scene is a stack of layers, each
// with its own small shader: most fill the frame, some draw a list of corners.

const FULL = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// How many device pixels to draw for each CSS pixel of a picture of w by h:
// what the screen has, up to `most`, but never more than `pixels` in all.
export function density(w, h, most, pixels) {
  return Math.min(window.devicePixelRatio || 1, most, Math.sqrt(pixels / (w * h)));
}

const nextFrame = () => new Promise((done) => setTimeout(done, 16));

// `layers` maps a name to { frag, vert, corners, size }. Without `corners` the
// layer fills the frame. With them, `vert` places `size` numbers per corner.
// The shaders are compiled in the background, so that the page keeps moving:
// on some computers that takes seconds. Without a graphics card to draw on there is
// no stage: the scenes have a faster way of their own for that.
export async function createStage(canvas, layers) {
  const options = {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: true,
  };
  const gl2 = canvas.getContext('webgl2', options);
  const gl = gl2 || canvas.getContext('webgl', options);
  if (!gl) return null;

  const background = gl.getExtension('KHR_parallel_shader_compile');
  const parts = Object.entries(layers).map(([name, { frag, vert = FULL, corners, size = 2 }]) => {
    const program = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].map(([type, src]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const data = corners || new Float32Array([-1, -1, 3, -1, -1, 3]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return { name, program, shaders, buffer, size, count: data.length / size, blend: Boolean(corners), at: {} };
  });
  for (const { program, shaders } of parts) {
    // Asking for the result too early would make the page wait for it.
    while (background && !gl.isContextLost() && !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR)) await nextFrame();
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(shaders.map((s) => gl.getShaderInfoLog(s)).join('') || gl.getProgramInfoLog(program) || 'Shader failed to link');
    }
  }
  const byName = Object.fromEntries(parts.map((p) => [p.name, p]));
  gl.enableVertexAttribArray(0);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const use = (part) => gl.useProgram(part.program);
  const place = (part, name) => {
    if (!(name in part.at)) part.at[name] = gl.getUniformLocation(part.program, name);
    return part.at[name];
  };
  const eachWith = (name, f) => {
    for (const part of parts) {
      const at = place(part, name);
      if (!at) continue;
      use(part);
      f(at);
    }
  };
  const newTexture = (unit, filter) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    return tex;
  };

  const forget = (target) => {
    if (target.pack) gl.deleteBuffer(target.pack);
    if (target.fence) gl.deleteSync(target.fence);
    target.pack = target.fence = null;
  };

  const stage = {
    // Sets a value in every layer that uses it.
    set(name, ...v) {
      eachWith(name, (at) => gl[`uniform${v.length}f`](at, ...v));
    },
    texture(unit, name, img) {
      newTexture(unit, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      eachWith(name, (at) => gl.uniform1i(at, unit));
    },
    // An off-screen picture. With a `name`, the layers can look things up in it.
    target(w, h, unit = 7, name = null) {
      const tex = newTexture(unit, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      if (name) eachWith(name, (at) => gl.uniform1i(at, unit));
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return {
        w,
        h,
        fbo,
        px: new Uint8Array(w * h * 4),
        free() {
          gl.deleteFramebuffer(fbo);
          gl.deleteTexture(tex);
          forget(this);
        },
      };
    },
    // Draws layers over each other, on the page or in an off-screen picture.
    draw(target, names, counts = {}) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
      const w = target ? target.w : gl.drawingBufferWidth;
      const h = target ? target.h : gl.drawingBufferHeight;
      gl.viewport(0, 0, w, h);
      for (const name of names) {
        const part = byName[name];
        use(part);
        gl.uniform2f(place(part, 'uRes'), w, h);
        gl.bindBuffer(gl.ARRAY_BUFFER, part.buffer);
        gl.vertexAttribPointer(0, part.size, gl.FLOAT, false, 0, 0);
        if (part.blend) gl.enable(gl.BLEND);
        else gl.disable(gl.BLEND);
        gl.drawArrays(gl.TRIANGLES, 0, Math.min(part.count, counts[name] ?? part.count));
      }
    },
    // Reads an off-screen picture into its `px`, and waits for it.
    read(target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.readPixels(0, 0, target.w, target.h, gl.RGBA, gl.UNSIGNED_BYTE, target.px);
    },
    // The same without waiting: `ask`, then look with `came` whether it is there.
    ask(target) {
      if (!gl2) {
        stage.read(target);
        return;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      forget(target); // a new buffer each time: Chrome is slow to read one that is used again
      target.pack = gl.createBuffer();
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, target.pack);
      gl.bufferData(gl.PIXEL_PACK_BUFFER, target.px.length, gl.STREAM_READ);
      gl.readPixels(0, 0, target.w, target.h, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      target.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
    },
    came(target) {
      if (!target.fence) return true;
      if (gl.getSyncParameter(target.fence, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, target.pack);
      gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, target.px);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      forget(target);
      return true;
    },
    destroy() {
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    },
  };
  return stage;
}

// Finds how finely a scene can be drawn on this computer without stuttering.
// Tell it the time, in seconds, at every frame. `apply(scale)` sets the size of the
// drawing, 1 at first. `apply(0)` means that even the coarsest one is too slow.
export function createPace(apply) {
  const steps = [1, 0.7, 0.5, 0.35];
  const SLOW = 1 / 47; // anything longer is felt
  let at = 0, times = [], spent = 0, before = 0, coarse = null, settled = false, skip = 12, last = 0;
  const go = (k) => {
    at = k;
    times = [];
    spent = 0;
    skip = 4;
    apply(steps[k]);
  };
  return {
    frame(now) {
      const seconds = now - last;
      last = now;
      if (settled || seconds > 1.5 || skip-- > 0) return; // after a pause, or just after a change
      times.push(seconds);
      spent += seconds;
      if (times.length < 6 || spent < 0.6) return;
      const typical = times.sort((a, b) => a - b)[times.length >> 1];
      times = [];
      spent = 0;
      if (coarse) {
        // Back at full size. If that is slower after all, the coarser drawing stays.
        settled = true;
        if (coarse.typical > 0.06) apply(0);
        else if (typical > coarse.typical * 1.15) go(coarse.at);
        return;
      }
      if (typical <= SLOW) {
        before = 0;
        return;
      }
      if (!before) before = typical;
      else if (at >= 2 && typical > before * 0.85) {
        // Fewer pixels don't help: the browser itself may show fewer frames, to save power for instance.
        coarse = { at, typical };
        go(0);
        return;
      }
      if (at < steps.length - 1) go(typical > 0.05 ? Math.min(steps.length - 1, at + 2) : at + 1);
      else {
        settled = true;
        if (typical > 0.06) apply(0);
      }
    },
    // The window has another size: look again.
    again() {
      settled = false;
      coarse = null;
      before = 0;
      go(0);
    },
  };
}

// Runs `step(dt, now)` once per frame while the element is on screen and the
// tab is visible. With reduced motion `dt` is 0, and it runs only when `poke()`
// is called and for as long as `step` returns true. The time that has really
// passed is the third argument.
export function runWhileVisible(el, step) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let raf = 0;
  let last = 0;
  let halted = false;

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const calm = still.matches || halted;
    const more = step(calm ? 0 : dt, now / 1000, dt);
    if (visible && !raf && (more || !calm)) raf = requestAnimationFrame(frame);
  };
  const poke = () => {
    if (!raf && visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) poke();
    else {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  });
  observer.observe(el);
  still.addEventListener('change', poke);
  return {
    poke,
    // From now on it behaves as with reduced motion.
    halt() {
      halted = true;
    },
    stop() {
      visible = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      still.removeEventListener('change', poke);
    },
  };
}
