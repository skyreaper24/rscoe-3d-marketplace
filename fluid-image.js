// =========================================================
// FRAMER FLUID IMAGE PORT (FluidImage-sQ3Sdp.js)
// Real-time WebGL Navier-style fluid wake, ripple wave &
// RGB chromatic liquid distortion on ALL campus product photos
// (both 3D Orbital Stage cards AND Marketplace Directory cards).
// =========================================================

export function attachFluidImages(container = document) {
  const wraps = container.querySelectorAll('.card-media:not([data-fluid-init]), .orbital-card-media:not([data-fluid-init])');
  wraps.forEach((wrap) => {
    const img = wrap.querySelector('img');
    if (!img) return;
    wrap.setAttribute('data-fluid-init', '1');

    const canvas = document.createElement('canvas');
    canvas.className = 'fluid-img-canvas';
    wrap.appendChild(canvas);

    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) {
      canvas.remove();
      return;
    }

    const vs = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;
    const fs = `
      precision highp float;
      uniform sampler2D uTex;
      uniform vec2 uMouse;
      uniform vec2 uVel;
      uniform float uHover;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv;
        vec2 diff = uv - uMouse;
        float dist = length(diff);

        // Rich multi-ring liquid ripple + directional fluid wake
        float ring1 = sin(dist * 24.0 - uTime * 8.5) * exp(-dist * 3.8);
        float ring2 = cos(dist * 14.0 - uTime * 5.2) * exp(-dist * 2.6);
        float wave = (ring1 * 0.028 + ring2 * 0.016) * uHover;
        vec2 swirl = uVel * exp(-dist * 3.2) * 0.24 * uHover;
        vec2 disp = normalize(diff + 1e-4) * wave - swirl;

        // Visible prismatic liquid RGB split in the wake
        vec2 chroma = disp * 0.48;
        vec4 col;
        col.r = texture2D(uTex, clamp(uv + disp + chroma, 0.002, 0.998)).r;
        col.g = texture2D(uTex, clamp(uv + disp, 0.002, 0.998)).g;
        col.b = texture2D(uTex, clamp(uv + disp - chroma, 0.002, 0.998)).b;
        col.a = 1.0;

        // Specular liquid caustic sheen
        float caustic = pow(max(0.0, ring1), 2.0) * uHover * 0.22 + exp(-dist * 5.5) * uHover * 0.16;
        col.rgb += vec3(caustic);
        gl_FragColor = col;
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uVel = gl.getUniformLocation(prog, 'uVel');
    const uHover = gl.getUniformLocation(prog, 'uHover');
    const uTime = gl.getUniformLocation(prog, 'uTime');

    let ready = false;
    const uploadTex = () => {
      if (!img.complete || img.naturalWidth === 0) return;
      const r = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor((r.width || 340) * 1.5));
      canvas.height = Math.max(1, Math.floor((r.height || 210) * 1.5));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        ready = true;
      } catch (_) {}
    };
    if (img.complete) uploadTex();
    else img.addEventListener('load', uploadTex);

    const st = { mx: 0.5, my: 0.5, tx: 0.5, ty: 0.5, vx: 0, vy: 0, hover: 0, targetHover: 0, raf: null };

    const renderFrame = () => {
      st.mx += (st.tx - st.mx) * 0.18;
      st.my += (st.ty - st.my) * 0.18;
      st.vx *= 0.90;
      st.vy *= 0.90;
      st.hover += (st.targetHover - st.hover) * 0.11;

      if (ready && st.hover > 0.01) {
        canvas.style.opacity = String(Math.min(1, st.hover * 1.8));
        gl.useProgram(prog);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform2f(uMouse, st.mx, st.my);
        gl.uniform2f(uVel, st.vx, st.vy);
        gl.uniform1f(uHover, st.hover);
        gl.uniform1f(uTime, performance.now() * 0.001);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        st.raf = requestAnimationFrame(renderFrame);
      } else {
        canvas.style.opacity = '0';
        st.raf = null;
      }
    };

    wrap.addEventListener('mouseenter', () => {
      if (!ready) uploadTex();
      st.targetHover = 1;
      if (!st.raf) st.raf = requestAnimationFrame(renderFrame);
    });
    wrap.addEventListener('mousemove', (e) => {
      const r = wrap.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width);
      const ny = (e.clientY - r.top) / Math.max(1, r.height);
      st.vx = Math.max(-0.55, Math.min(0.55, (nx - st.tx) * 3.4));
      st.vy = Math.max(-0.55, Math.min(0.55, (ny - st.ty) * 3.4));
      st.tx = nx;
      st.ty = ny;
    });
    wrap.addEventListener('mouseleave', () => {
      st.targetHover = 0;
    });
  });
}
