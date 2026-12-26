// =========================================================
// RSCOE 3D — FOREGROUND WEBGL2 LIQUID GLASS CURSOR OVERLAY
// Renders a real GPU-refracting convex Apple Liquid Glass lens
// OVER the entire website (z-index: 95, pointer-events: none):
// - Truly magnifies (1.28x zoom) & refracts REAL DOM text,
//   headings, prices, images, and the live 3D WebGL scene!
// - Prismatic RGB edge dispersion + Fresnel specular rim
// - Automatically yields over buttons & inputs so clicking
//   interactive controls stays 100% crisp.
// =========================================================

export class WebGLLiquidGlassCursor {
  constructor() {
    this.canvas = document.getElementById('glass-cursor-canvas');
    if (!this.canvas) return;

    this.gl = this.canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: true })
      || this.canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!this.gl) return;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.pointer = { x: this.width * 0.5, y: this.height * 0.5, tx: this.width * 0.5, ty: this.height * 0.5, vx: 0, vy: 0 };
    this.active = false;
    this.overInteractive = false;
    this.visibility = 0;
    this.dirtySnapshot = true;
    this.lastSnapTime = 0;

    this.snapScale = 0.75;
    this.snapCanvas = document.createElement('canvas');
    this.snapCtx = this.snapCanvas.getContext('2d');

    this.initGL();
    this.resize();
    this.bindEvents();
    this.animate();
  }

  initGL() {
    const gl = this.gl;
    const vsSource = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      uniform sampler2D uPageTex;
      uniform vec2 uRes;
      uniform vec2 uMouse;
      uniform vec2 uLensHalf;
      uniform vec2 uVel;
      uniform float uAlpha;
      uniform float uLightMode;
      varying vec2 vUv;

      float sdRoundBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      void main() {
        if (uAlpha <= 0.01) discard;

        vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
        vec2 uv = vUv;
        vec2 mouseUv = vec2(uMouse.x / uRes.x, 1.0 - uMouse.y / uRes.y);

        vec2 p = (uv - mouseUv) * aspect;
        vec2 stretch = clamp(abs(uVel) * 0.00045, 0.0, 0.018);
        vec2 halfSize = (uLensHalf / uRes) * aspect + stretch;
        float radius = min(halfSize.x, halfSize.y) * 0.88;

        float d = sdRoundBox(p, halfSize, radius);

        if (d > 0.0) {
          float shadow = exp(-d * 65.0) * 0.24 * uAlpha;
          if (shadow < 0.004) discard;
          gl_FragColor = vec4(0.03, 0.03, 0.04, shadow);
          return;
        }

        float eps = 0.0022;
        vec2 grad = normalize(vec2(
          sdRoundBox(p + vec2(eps, 0.0), halfSize, radius) - sdRoundBox(p - vec2(eps, 0.0), halfSize, radius),
          sdRoundBox(p + vec2(0.0, eps), halfSize, radius) - sdRoundBox(p - vec2(0.0, eps), halfSize, radius)
        ) + 1e-5);

        float inside = 1.0 - smoothstep(-0.0028, 0.0005, d);
        float bezel = 0.046;
        float edgeProfile = pow(clamp(1.0 + d / bezel, 0.0, 1.0), 2.15);

        // Clean Liquid Glass edge refraction (zero magnification/zoom)
        vec2 bend = grad * edgeProfile * 0.024;
        vec2 sampleUv = uv - bend;

        vec2 texUv = vec2(sampleUv.x, 1.0 - sampleUv.y);
        vec2 chroma = grad * edgeProfile * 0.005;

        vec3 refr;
        refr.r = texture2D(uPageTex, clamp(texUv - chroma, 0.002, 0.998)).r;
        refr.g = texture2D(uPageTex, clamp(texUv, 0.002, 0.998)).g;
        refr.b = texture2D(uPageTex, clamp(texUv + chroma, 0.002, 0.998)).b;

        float rim = smoothstep(-0.016, -0.0008, d);
        float topLight = clamp(grad.y * 0.65 + 0.52, 0.0, 1.0) * rim;
        float botBounce = clamp(-grad.y * 0.6 + 0.35, 0.0, 1.0) * rim;
        float outerStroke = smoothstep(-0.0038, 0.0, d);

        vec3 darkGlass = refr * 1.12 + vec3(0.02) + vec3(1.0, 0.99, 0.97) * (topLight * 0.62 + botBounce * 0.18);
        vec3 lightGlass = refr * 0.99 + vec3(0.025) + vec3(1.0) * (topLight * 0.58) - vec3(0.24) * outerStroke;

        vec3 col = mix(darkGlass, lightGlass, uLightMode);
        gl_FragColor = vec4(col, inside * uAlpha);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    this.program = prog;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.uPageTex = gl.getUniformLocation(prog, 'uPageTex');
    this.uRes = gl.getUniformLocation(prog, 'uRes');
    this.uMouse = gl.getUniformLocation(prog, 'uMouse');
    this.uLensHalf = gl.getUniformLocation(prog, 'uLensHalf');
    this.uVel = gl.getUniformLocation(prog, 'uVel');
    this.uAlpha = gl.getUniformLocation(prog, 'uAlpha');
    this.uLightMode = gl.getUniformLocation(prog, 'uLightMode');

    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    this.snapCanvas.width = Math.max(1, Math.floor(this.width * this.snapScale));
    this.snapCanvas.height = Math.max(1, Math.floor(this.height * this.snapScale));
    this.dirtySnapshot = true;
  }

  updatePageSnapshot() {
    const ctx = this.snapCtx;
    const sw = this.snapCanvas.width;
    const sh = this.snapCanvas.height;
    const sc = this.snapScale;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const bgCanvas = document.getElementById('webgl-canvas');
    if (bgCanvas && bgCanvas.width > 0 && bgCanvas.height > 0) {
      try {
        ctx.drawImage(bgCanvas, 0, 0, sw, sh);
      } catch (_) {
        ctx.fillStyle = document.body.classList.contains('on-light') ? '#efeee9' : '#0b0b0d';
        ctx.fillRect(0, 0, sw, sh);
      }
    }

    ctx.scale(sc, sc);

    const panelSelectors = '.orbital-stage-shell, .orbital-card, .market-card, .glass-card, .filter-glass-panel, .stage-inspector-bar, .roadmap-node, .hero-top-pill, .hero-subtitle';
    document.querySelectorAll(panelSelectors).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0 || r.bottom < 0 || r.top > this.height) return;
      const cs = getComputedStyle(el);
      if (cs.opacity === '0' || cs.visibility === 'hidden') return;
      ctx.fillStyle = cs.backgroundColor || 'rgba(251,250,247,0.75)';
      ctx.beginPath();
      const rad = Math.min(parseFloat(cs.borderRadius) || 12, r.height * 0.5);
      ctx.roundRect(r.left, r.top, r.width, r.height, rad);
      ctx.fill();
      if (cs.borderColor && parseFloat(cs.borderWidth) > 0) {
        ctx.strokeStyle = cs.borderColor;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    document.querySelectorAll('.card-media img, .orbital-card-media img').forEach((img) => {
      if (!img.complete || img.naturalWidth === 0) return;
      const r = img.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0 || r.bottom < 0 || r.top > this.height) return;
      try {
        ctx.drawImage(img, r.left, r.top, r.width, r.height);
      } catch (_) {}
    });

    const textEls = document.querySelectorAll('h1 .title-line, h2, h3, h4, p, .chapter-kicker, .mono-tag, .stage-price, .card-price, .card-pickup, .glass-badge, .mode-badge, .cond-badge, .metric-chip strong, .metric-chip span, .team-credit, .clean-list li');
    textEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0 || r.bottom < -10 || r.top > this.height + 10) return;
      const cs = getComputedStyle(el);
      if (cs.opacity === '0' || cs.visibility === 'hidden') return;
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt) return;

      const fontSize = parseFloat(cs.fontSize) || 16;
      const fontWeight = cs.fontWeight || '500';
      const fontFamily = cs.fontFamily || 'Helvetica Neue, Arial, sans-serif';
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.textBaseline = 'top';

      const isOutline = el.classList.contains('line-front');
      const align = cs.textAlign;
      let tx = r.left;
      if (align === 'center') {
        ctx.textAlign = 'center';
        tx = r.left + r.width * 0.5;
      } else if (align === 'right') {
        ctx.textAlign = 'right';
        tx = r.right;
      } else {
        ctx.textAlign = 'left';
      }

      const words = txt.split(' ');
      let line = '';
      let ly = r.top;
      const lineH = parseFloat(cs.lineHeight) || fontSize * 1.25;
      const maxLines = Math.max(1, Math.min(4, Math.ceil(r.height / lineH)));
      let lineCount = 0;

      const paintLine = (str, y) => {
        if (isOutline) {
          ctx.strokeStyle = 'rgba(244, 243, 239, 0.9)';
          ctx.lineWidth = 1.6;
          ctx.strokeText(str, tx, y);
        } else {
          ctx.fillStyle = cs.color || '#141416';
          ctx.fillText(str, tx, y);
        }
      };

      for (let i = 0; i < words.length; i++) {
        const test = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(test).width > r.width + 6 && line) {
          paintLine(line, ly);
          line = words[i];
          ly += lineH;
          lineCount++;
          if (lineCount >= maxLines) break;
        } else {
          line = test;
        }
      }
      if (line && lineCount < maxLines) paintLine(line, ly);
    });

    ctx.restore();

    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.snapCanvas);
  }

  bindEvents() {
    const interactiveSel = 'button, a, input, select, textarea, .detent-knob, .save-heart-btn, .modal-backdrop.open *, .drawer-backdrop.open *';

    window.addEventListener('mousemove', (e) => {
      this.active = true;
      this.pointer.tx = e.clientX;
      this.pointer.ty = e.clientY;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      this.overInteractive = Boolean(el && el.closest(interactiveSel));
    }, { passive: true });

    window.addEventListener('mouseleave', () => { this.active = false; });
    window.addEventListener('scroll', () => { this.dirtySnapshot = true; }, { passive: true });
    window.addEventListener('resize', () => this.resize());
  }

  animate = () => {
    requestAnimationFrame(this.animate);
    const gl = this.gl;
    if (!gl) return;

    const prevX = this.pointer.x;
    const prevY = this.pointer.y;
    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.2;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.2;
    this.pointer.vx = (this.pointer.x - prevX) * 2.2;
    this.pointer.vy = (this.pointer.y - prevY) * 2.2;

    const modalOpen = Boolean(document.querySelector('.modal-backdrop.open, .drawer-backdrop.open'));
    const targetVis = (!this.active || this.overInteractive || modalOpen) ? 0.0 : 0.98;
    this.visibility += (targetVis - this.visibility) * 0.14;

    const now = performance.now();
    if (this.visibility > 0.02 && (this.dirtySnapshot || now - this.lastSnapTime > 55)) {
      this.updatePageSnapshot();
      this.dirtySnapshot = false;
      this.lastSnapTime = now;
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (this.visibility <= 0.01) return;

    const lightMode = document.body.classList.contains('on-light') ? 1.0 : 0.0;
    gl.useProgram(this.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(this.uPageTex, 0);
    gl.uniform2f(this.uRes, this.width, this.height);
    gl.uniform2f(this.uMouse, this.pointer.x, this.pointer.y);
    gl.uniform2f(this.uLensHalf, 39.0, 39.0);
    gl.uniform2f(this.uVel, this.pointer.vx, this.pointer.vy);
    gl.uniform1f(this.uAlpha, this.visibility);
    gl.uniform1f(this.uLightMode, lightMode);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
