// Minimal WebGL helper: one full-screen triangle, one fragment shader.

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function createProgram(canvas, frag) {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const compile = (type, src) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) || 'Shader failed to compile');
    }
    return shader;
  };

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Shader failed to link');
  }
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);

  const locations = {};
  const at = (name) => {
    if (!(name in locations)) locations[name] = gl.getUniformLocation(program, name);
    return locations[name];
  };

  return {
    gl,
    set(name, ...v) {
      gl[`uniform${v.length}f`](at(name), ...v);
    },
    texture(unit, name, img) {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.uniform1i(at(name), unit);
    },
    // An off-screen target whose pixels can be read back.
    target(w, h) {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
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
        },
      };
    },
    draw(target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
      const w = target ? target.w : gl.drawingBufferWidth;
      const h = target ? target.h : gl.drawingBufferHeight;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(at('uRes'), w, h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (target) gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, target.px);
    },
    destroy() {
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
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

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const more = step(still.matches ? 0 : dt, now / 1000, dt);
    if (visible && !raf && (more || !still.matches)) raf = requestAnimationFrame(frame);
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
    stop() {
      visible = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      still.removeEventListener('change', poke);
    },
  };
}
