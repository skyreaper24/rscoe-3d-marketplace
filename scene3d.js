// =========================================================
// RSCOE COLLEGE MARKETPLACE 3D — DEEP WEBGL2 LIQUID GLASS ENGINE
// Zero AI-slop neon/purple. Zero CSS blur fakes.
// - Smooth Gaussian Bokeh Particle Field strictly behind Hero
// - Monumental 3D Brushed Titanium Sculpture choreographed across ALL 5 chapters
// - 10 Simultaneous WebGL2 Liquid Glass Surfaces (Navbar, HUD,
//   Stage Shell, Inspector, Filter Bar, Bento/Market Cards, Footer)
// - Elastic Symbiote CTA
// =========================================================

import * as THREE from './vendor/three.module.js';

const MAX_GLASS_PANELS = 10;

export class Rscoe3DEngine {
  constructor() {
    this.canvas = document.getElementById('webgl-canvas');
    this.hudCanvas = document.getElementById('hud-canvas');
    this.hudCtx = this.hudCanvas ? this.hudCanvas.getContext('2d') : null;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.pointer = { x: 0, y: 0, tx: 0, ty: 0, px: 0.5, py: 0.5, tpx: 0.5, tpy: 0.5 };
    this.scrollProgress = 0;
    this.targetScroll = 0;
    this.lightFactor = 0;
    this.targetLight = 0;

    this.hudModes = {
      track: true,
      links: true,
      scan: true,
      pulse: false,
    };

    this.clock = new THREE.Clock();

    this.darkBgColor = new THREE.Color(0x0b0b0d);
    this.lightBgColor = new THREE.Color(0xefeee9);
    this.currentBgColor = new THREE.Color(0x0b0b0d);

    this.initRenderer();
    this.initScene();
    this.initEditorialBackdropPlanes();
    this.initBokehParticles();
    this.initTitaniumCenterpiece();
    this.initHeroStrokeOverlay();
    this.initMultiPanelLiquidGlassPass();
    this.initElasticCta();
    this.bindEvents();
    this.animate();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height);
    this.renderer.setClearColor(0x0b0b0d, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.16;

    this.sceneRT = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(this.width * this.dpr)),
      Math.max(1, Math.floor(this.height * this.dpr)),
      { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat }
    );

    this.heroMaskRT = new THREE.WebGLRenderTarget(
      Math.max(1, Math.floor(this.width * this.dpr)),
      Math.max(1, Math.floor(this.height * this.dpr)),
      { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat }
    );

    if (this.hudCanvas) {
      this.hudCanvas.width = this.width * this.dpr;
      this.hudCanvas.height = this.height * this.dpr;
      this.hudCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = this.currentBgColor.clone();
    this.scene.fog = new THREE.FogExp2(0x0b0b0d, 0.028);

    this.camera = new THREE.PerspectiveCamera(46, this.width / this.height, 0.1, 120);
    this.camera.position.set(0, 0.0, 8.2);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.scene.add(new THREE.AmbientLight(0xd4d4d8, 0.9));

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.5);
    keyLight.position.set(6, 7, 6);
    this.scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xe4e4e7, 4.2, 28);
    rimLight.position.set(-6.0, -2.5, 4.0);
    this.scene.add(rimLight);

    const vermilionRim = new THREE.PointLight(0xe84a27, 3.0, 22);
    vermilionRim.position.set(4.2, -3.2, 2.8);
    this.scene.add(vermilionRim);
  }

  initEditorialBackdropPlanes() {
    const buildGridTex = (bg, lineCol, textCol) => {
      const c = document.createElement('canvas');
      c.width = 1600;
      c.height = 900;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1600, 900);

      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1;
      for (let x = 0; x <= 1600; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 900); ctx.stroke();
      }
      for (let y = 0; y <= 900; y += 80) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1600, y); ctx.stroke();
      }

      ctx.fillStyle = textCol;
      ctx.font = '800 86px "Helvetica Neue", Arial, sans-serif';
      const rows = [
        'RSCOE  +  MARKETPLACE  +  ES1311L',
        'BUY  •  SELL  •  EXCHANGE  •  CAMPUS',
        'LIQUID GLASS  +  WEBGL2  +  RSCOE',
        'VERIFIED STUDENTS  •  PUNE  •  2026',
      ];
      for (let r = 0; r < 7; r++) {
        ctx.fillText(rows[r % rows.length], r % 2 === 0 ? -40 : 40, 115 + r * 128);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      return tex;
    };

    const darkTex = buildGridTex('#0b0b0d', 'rgba(244, 243, 239, 0.055)', 'rgba(244, 243, 239, 0.07)');
    const lightTex = buildGridTex('#efeee9', 'rgba(20, 20, 22, 0.065)', 'rgba(20, 20, 22, 0.055)');

    this.darkPlaneMat = new THREE.MeshBasicMaterial({ map: darkTex, transparent: true, opacity: 1.0, depthWrite: false });
    this.lightPlaneMat = new THREE.MeshBasicMaterial({ map: lightTex, transparent: true, opacity: 0.0, depthWrite: false });

    const planeGeo = new THREE.PlaneGeometry(24, 14);
    this.darkBackdropPlane = new THREE.Mesh(planeGeo, this.darkPlaneMat);
    this.darkBackdropPlane.position.set(0, 0, -5.8);
    this.scene.add(this.darkBackdropPlane);

    this.lightBackdropPlane = new THREE.Mesh(planeGeo, this.lightPlaneMat);
    this.lightBackdropPlane.position.set(0, 0, -5.75);
    this.scene.add(this.lightBackdropPlane);
  }

  // FIXED PARTICLES: Smooth circular Gaussian bokeh dust field strictly BEHIND the Hero
  // (z from -2.6 to -10.5) — zero blocky squares, refined depth-of-field shimmer!
  initBokehParticles() {
    const count = 1400;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const accents = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spread smoothly in a wide cinematic backdrop behind the 3D centerpiece
      const angle = Math.random() * Math.PI * 2;
      const rad = 1.6 + Math.pow(Math.random(), 0.72) * 10.5;
      positions[i * 3] = Math.cos(angle) * rad * 1.25;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10.0;
      positions[i * 3 + 2] = -2.6 - Math.random() * 7.8;

      scales[i] = 0.6 + Math.pow(Math.random(), 2.2) * 2.8;
      phases[i] = Math.random() * Math.PI * 2;
      accents[i] = (i % 34 === 0) ? 1.0 : 0.0; // subtle 3% vermilion telemetry sparks
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aAccent', new THREE.BufferAttribute(accents, 1));

    this.particleUniforms = {
      uTime: { value: 0 },
      uDpr: { value: this.dpr },
      uLightMode: { value: 0 },
      uScroll: { value: 0 },
    };

    const pVert = /* glsl */ `
      attribute float aScale;
      attribute float aPhase;
      attribute float aAccent;
      uniform float uTime;
      uniform float uDpr;
      uniform float uScroll;
      varying float vAlpha;
      varying float vAccent;

      void main() {
        vec3 p = position;
        // Silky slow architectural drift
        p.x += sin(uTime * 0.28 + aPhase) * 0.26;
        p.y += cos(uTime * 0.22 + aPhase * 1.3) * 0.22 + uScroll * 1.8;
        vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPos;

        float dist = max(1.5, -mvPos.z);
        gl_PointSize = clamp((aScale * 18.0 * uDpr) / dist, 1.8, 12.0);
        // Smooth depth-of-field fade
        vAlpha = smoothstep(14.0, 4.0, dist) * (0.38 + 0.28 * sin(uTime * 0.9 + aPhase));
        vAccent = aAccent;
      }
    `;

    const pFrag = /* glsl */ `
      uniform float uLightMode;
      varying float vAlpha;
      varying float vAccent;

      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float r = length(c);
        if (r > 0.5) discard;
        // Soft circular Gaussian bokeh disc (zero square pixels!)
        float disc = exp(-r * r * 14.0);
        vec3 darkCol = vec3(0.95, 0.94, 0.91);
        vec3 lightCol = vec3(0.18, 0.18, 0.20);
        vec3 baseCol = mix(darkCol, lightCol, uLightMode);
        vec3 vermilion = vec3(0.91, 0.29, 0.15);
        vec3 col = mix(baseCol, vermilion, vAccent);
        float alpha = disc * vAlpha * mix(0.85, 0.42, uLightMode);
        gl_FragColor = vec4(col, alpha);
      }
    `;

    this.bokehPoints = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        vertexShader: pVert,
        fragmentShader: pFrag,
        uniforms: this.particleUniforms,
        transparent: true,
        depthWrite: false,
      })
    );
    this.scene.add(this.bokehPoints);
  }

  createSculptedRibbonGeometry(uSegs = 260, vSegs = 48) {
    // Parametric Twisted Architectural Möbius-Wave Ribbon
    // Sweeping 3D saddle-loop with beveled aerodynamic foil cross-section (zero default primitives!)
    const pointAt = (u) => {
      const R = 1.64;
      const x = R * Math.cos(u) + 0.34 * Math.cos(3.0 * u);
      const y = R * 0.78 * Math.sin(u) - 0.30 * Math.sin(3.0 * u);
      const z = 0.76 * Math.sin(2.0 * u);
      return new THREE.Vector3(x, y, z);
    };

    const positions = [];
    const uvs = [];
    const indices = [];

    // Build smooth parallel-transport frames around closed loop
    const centers = [];
    const tangents = [];
    const eps = 1e-4;
    for (let i = 0; i <= uSegs; i++) {
      const u = (i / uSegs) * Math.PI * 2.0;
      const p = pointAt(u);
      const t = pointAt(u + eps).sub(pointAt(u - eps)).normalize();
      centers.push(p);
      tangents.push(t);
    }

    const normals = [];
    const binormals = [];
    const up = new THREE.Vector3(0, 0, 1);
    let n0 = new THREE.Vector3().crossVectors(tangents[0], up);
    if (n0.lengthSq() < 1e-4) n0.set(1, 0, 0);
    n0.normalize();
    normals.push(n0.clone());
    binormals.push(new THREE.Vector3().crossVectors(tangents[0], n0).normalize());

    for (let i = 1; i <= uSegs; i++) {
      const prevN = normals[i - 1];
      const tPrev = tangents[i - 1];
      const tCurr = tangents[i];
      const axis = new THREE.Vector3().crossVectors(tPrev, tCurr);
      let nextN = prevN.clone();
      if (axis.lengthSq() > 1e-10) {
        axis.normalize();
        const angle = Math.acos(THREE.MathUtils.clamp(tPrev.dot(tCurr), -1, 1));
        nextN.applyAxisAngle(axis, angle);
      }
      // Re-orthogonalize
      nextN.addScaledVector(tCurr, -nextN.dot(tCurr)).normalize();
      normals.push(nextN);
      binormals.push(new THREE.Vector3().crossVectors(tCurr, nextN).normalize());
    }

    // Correct any holonomy twist so u=0 and u=2pi weld with 0.000 seam
    const endN = normals[uSegs];
    const dotEnd = THREE.MathUtils.clamp(endN.dot(normals[0]), -1, 1);
    let holonomy = Math.acos(dotEnd);
    if (new THREE.Vector3().crossVectors(endN, normals[0]).dot(tangents[0]) < 0) holonomy = -holonomy;

    const sgnPow = (val, p) => Math.sign(val) * Math.pow(Math.abs(val), p);

    for (let i = 0; i <= uSegs; i++) {
      const frac = i / uSegs;
      const u = frac * Math.PI * 2.0;
      const c = centers[i];
      const n = normals[i];
      const b = binormals[i];

      // 2 full sculpted architectural twists around the loop + holonomy weld
      const twist = u * 2.0 + holonomy * frac;
      const ct = Math.cos(twist);
      const st = Math.sin(twist);

      // Sweeping ribbon width & sleek razor-beveled thickness
      const width = 0.62 + 0.14 * Math.cos(2.0 * u);
      const thick = 0.15 + 0.035 * Math.sin(2.0 * u);

      for (let j = 0; j <= vSegs; j++) {
        const v = (j / vSegs) * Math.PI * 2.0;
        // Beveled superellipse foil cross-section with crisp spine edge
        const lx = sgnPow(Math.cos(v), 0.78) * width;
        const ly = sgnPow(Math.sin(v), 0.78) * thick;

        const rx = lx * ct - ly * st;
        const ry = lx * st + ly * ct;

        const px = c.x + n.x * rx + b.x * ry;
        const py = c.y + n.y * rx + b.y * ry;
        const pz = c.z + n.z * rx + b.z * ry;

        positions.push(px, py, pz);
        uvs.push(frac, j / vSegs);
      }
    }

    const row = vSegs + 1;
    for (let i = 0; i < uSegs; i++) {
      for (let j = 0; j < vSegs; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        const c = (i + 1) * row + (j + 1);
        const d = i * row + (j + 1);
        indices.push(a, b, d, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  initTitaniumCenterpiece() {
    const vertexShader = /* glsl */ `
      uniform float uTime;
      uniform float uPulse;
      uniform vec2 uPointer;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        // Sleek flowing liquid-mercury breath along the sculpted ribbon
        float flow = sin(uv.x * 12.56637 + uTime * 1.25) * cos(uv.y * 6.28318 - uTime * 0.7);
        float disp = flow * (0.018 + uPulse * 0.042) + dot(normalize(normal.xy + 0.001), uPointer) * 0.032;
        vec3 displaced = position + normal * disp;
        vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
        vWorldPos = worldPos.xyz;
        vNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `;

    const fragmentShader = /* glsl */ `
      uniform vec3 uCameraPos;
      uniform float uLightMode;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(uCameraPos - vWorldPos);
        vec3 R = reflect(-V, N);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

        // Razor-sharp studio softbox reflection strips (liquid obsidian-chrome aesthetic)
        float strip1 = smoothstep(0.58, 0.98, sin(R.y * 5.6 + R.x * 2.4) * 0.5 + 0.5);
        float strip2 = smoothstep(0.78, 0.995, cos(R.x * 6.4 - R.z * 3.1) * 0.5 + 0.5);
        // Subtle machined micro-brushed sheen along ribbon length
        float brush = 0.94 + 0.06 * sin(vUv.y * 180.0);

        vec3 L1 = normalize(vec3(5.2, 6.8, 5.4));
        vec3 L2 = normalize(vec3(-5.0, -2.2, 3.8));
        float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 96.0);
        float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 36.0);

        vec3 obsidian = mix(vec3(0.045, 0.047, 0.055), vec3(0.11, 0.115, 0.125), uLightMode);
        vec3 chrome = mix(vec3(0.84, 0.85, 0.88), vec3(0.64, 0.65, 0.68), uLightMode) * brush;
        vec3 studioWhite = vec3(0.99, 0.98, 0.95);
        vec3 vermilionEdge = vec3(0.91, 0.29, 0.15);

        vec3 col = mix(obsidian, chrome * 0.78, strip1 * 0.72);
        col = mix(col, studioWhite, strip2 * 0.56);
        col = mix(col, studioWhite, fresnel * (0.82 - uLightMode * 0.24));
        col += studioWhite * spec1 * 1.55;
        col += vermilionEdge * spec2 * 0.34;

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    this.orbUniforms = {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uLightMode: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uCameraPos: { value: this.camera.position.clone() },
    };

    // Custom Sculpted Twisted Architectural Möbius-Wave Ribbon
    const knotGeo = this.createSculptedRibbonGeometry(260, 48);
    const knotMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: this.orbUniforms,
    });

    this.orbMesh = new THREE.Mesh(knotGeo, knotMat);
    this.rootGroup.add(this.orbMesh);

    // Live silhouette mask scene sharing exact vertex displacement for pixel-accurate 3D depth stroke
    this.heroMaskScene = new THREE.Scene();
    this.heroMaskScene.background = new THREE.Color(0x000000);
    this.maskRootGroup = new THREE.Group();
    this.heroMaskScene.add(this.maskRootGroup);
    const maskMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: `void main() { gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0); }`,
      uniforms: this.orbUniforms,
    });
    this.orbMaskMesh = new THREE.Mesh(knotGeo, maskMat);
    this.maskRootGroup.add(this.orbMaskMesh);
  }

  initHeroStrokeOverlay() {
    this.titleEl = document.querySelector('.monolith-title');
    this.titleCanvas = document.createElement('canvas');
    this.titleCanvas.width = 4;
    this.titleCanvas.height = 4;
    this.titleTex = new THREE.CanvasTexture(this.titleCanvas);
    this.titleTex.minFilter = THREE.LinearFilter;
    this.titleTex.magFilter = THREE.LinearFilter;
    this.titleTex.generateMipmaps = false;
    this.titleRectVec = new THREE.Vector4(0, 0, 0.001, 0.001);

    this.rebuildHeroTitleTexture();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => this.rebuildHeroTitleTexture());
    }
  }

  rebuildHeroTitleTexture() {
    const titleEl = this.titleEl;
    if (!titleEl) return;
    const lines = Array.from(titleEl.querySelectorAll('.title-line'));
    if (!lines.length) return;

    const tRect = titleEl.getBoundingClientRect();
    if (tRect.width < 10 || tRect.height < 10) return;

    const pad = 14;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.ceil((tRect.width + pad * 2) * dpr);
    const h = Math.ceil((tRect.height + pad * 2) * dpr);
    this.titleCanvas.width = w;
    this.titleCanvas.height = h;
    this.titlePad = pad;

    const ctx = this.titleCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.scale(dpr, dpr);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const drawSpaced = (text, cx, cy, spacing, mode) => {
      const chars = Array.from(text);
      const widths = chars.map((ch) => ctx.measureText(ch).width);
      const totalW = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
      let x = cx - totalW * 0.5;
      for (let i = 0; i < chars.length; i++) {
        if (mode === 'fill') ctx.fillText(chars[i], x, cy);
        else ctx.strokeText(chars[i], x, cy);
        x += widths[i] + spacing;
      }
    };

    // Pack solid fill in Red channel and crisp hollow stroke in Green channel
    ctx.globalCompositeOperation = 'lighter';
    for (const line of lines) {
      const cs = getComputedStyle(line);
      const lr = line.getBoundingClientRect();
      const cx = (lr.left - tRect.left) + lr.width * 0.5 + pad;
      const cy = (lr.top - tRect.top) + lr.height * 0.5 + pad;
      const fontSize = parseFloat(cs.fontSize) || 64;
      const lsRaw = cs.letterSpacing;
      const spacing = lsRaw && lsRaw !== 'normal' ? parseFloat(lsRaw) : 0;
      const text = (line.textContent || '').trim();

      ctx.font = `${cs.fontWeight} ${fontSize}px ${cs.fontFamily}`;
      ctx.fillStyle = '#ff0000';
      drawSpaced(text, cx, cy, spacing, 'fill');

      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = Math.max(1.8, fontSize * 0.022);
      drawSpaced(text, cx, cy, spacing, 'stroke');
    }
    ctx.globalCompositeOperation = 'source-over';

    titleEl.classList.add('webgl-stroke-active');
    this.titleTex.needsUpdate = true;
  }

  // =========================================================
  // 10-SURFACE WEBGL2 LIQUID GLASS SHADER
  // Every translucent glass panel on screen gets genuine GPU
  // Snell refraction + prismatic RGB edge dispersion + Fresnel rim!
  // =========================================================
  initMultiPanelLiquidGlassPass() {
    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.glassRects = Array.from({ length: MAX_GLASS_PANELS }, () => new THREE.Vector4(-2, -2, 0.001, 0.001));
    this.glassRadii = new Array(MAX_GLASS_PANELS).fill(20.0);

    this.glassUniforms = {
      tScene: { value: this.sceneRT.texture },
      tHeroMask: { value: this.heroMaskRT.texture },
      tTitle: { value: this.titleTex },
      uTitleRect: { value: this.titleRectVec },
      uTitleActive: { value: 0.0 },
      uResolution: { value: new THREE.Vector2(this.width, this.height) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uGlassRects: { value: this.glassRects },
      uGlassRadii: { value: this.glassRadii },
      uLightMode: { value: 0.0 },
    };

    const postVert = /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `;

    const postFrag = /* glsl */ `
      uniform sampler2D tScene;
      uniform sampler2D tHeroMask;
      uniform sampler2D tTitle;
      uniform vec4 uTitleRect;
      uniform float uTitleActive;
      uniform vec2 uResolution;
      uniform vec2 uPointer;
      uniform vec4 uGlassRects[${MAX_GLASS_PANELS}];
      uniform float uGlassRadii[${MAX_GLASS_PANELS}];
      uniform float uLightMode;
      varying vec2 vUv;

      float sdRoundBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      vec3 applyLiquidGlass(vec2 uv, vec4 rect, float radiusPx, vec3 baseCol) {
        if (rect.x < -1.0) return baseCol;
        vec2 aspect = vec2(uResolution.x / uResolution.y, 1.0);
        vec2 p = (uv - rect.xy) * aspect;
        vec2 halfSize = rect.zw * aspect;
        float r = min(radiusPx / uResolution.y, min(halfSize.x, halfSize.y));
        float d = sdRoundBox(p, halfSize, r);

        if (d > 0.006) return baseCol;

        float eps = 0.0022;
        vec2 grad = normalize(vec2(
          sdRoundBox(p + vec2(eps, 0.0), halfSize, r) - sdRoundBox(p - vec2(eps, 0.0), halfSize, r),
          sdRoundBox(p + vec2(0.0, eps), halfSize, r) - sdRoundBox(p - vec2(0.0, eps), halfSize, r)
        ) + 1e-5);

        float inside = 1.0 - smoothstep(-0.0024, 0.0024, d);
        float bezelWidth = 0.044;
        float edgeProfile = pow(clamp(1.0 + d / bezelWidth, 0.0, 1.0), 2.3);

        // Convex center magnification + Snell edge refraction
        vec2 centerPull = (uv - rect.xy) * -0.045 * (1.0 - edgeProfile);
        vec2 refractUV = grad * edgeProfile * 0.032 + centerPull;

        // Prismatic RGB dispersion at curved glass rim
        vec2 chroma = grad * edgeProfile * 0.0085;
        vec3 refr;
        refr.r = texture2D(tScene, clamp(uv - refractUV - chroma, 0.002, 0.998)).r;
        refr.g = texture2D(tScene, clamp(uv - refractUV, 0.002, 0.998)).g;
        refr.b = texture2D(tScene, clamp(uv - refractUV + chroma, 0.002, 0.998)).b;

        vec2 lightDir = normalize((uPointer - uv) * aspect + 1e-4);
        float rimBand = smoothstep(-0.016, -0.001, d) * inside;
        float topRim = smoothstep(-0.009, 0.0, d) * inside * clamp(grad.y * 0.7 + 0.45, 0.0, 1.0);
        float spec = pow(max(dot(grad, lightDir), 0.0), 6.0) * rimBand;
        float outerStroke = smoothstep(-0.0045, 0.0, d) * inside;

        vec3 darkGlass = refr * 1.14 + vec3(0.024) + vec3(0.98, 0.97, 0.95) * (topRim * 0.54 + spec * 0.62);
        vec3 lightGlass = refr * 0.97 + vec3(0.025) + vec3(1.0) * (topRim * 0.48 + spec * 0.45) - vec3(0.16) * outerStroke;

        vec3 glassCol = mix(darkGlass, lightGlass, uLightMode);
        return mix(baseCol, glassCol, inside * 0.92);
      }

      void main() {
        vec3 col = texture2D(tScene, vUv).rgb;

        // Real-time 3D Depth-Occluded Dual-Layer Stroke Typography:
        // - Outside 3D hero sculpture: crisp SOLID FILL
        // - Wherever 3D hero sculpture is in front (text is behind): HOLLOW CONTRAST STROKE
        if (uTitleActive > 0.5) {
          vec2 tUv = (vUv - uTitleRect.xy) / max(uTitleRect.zw, vec2(0.0001));
          if (tUv.x >= 0.0 && tUv.x <= 1.0 && tUv.y >= 0.0 && tUv.y <= 1.0) {
            vec2 txt = texture2D(tTitle, tUv).rg;
            float mask = texture2D(tHeroMask, vUv).r;
            float behind = smoothstep(0.20, 0.72, mask);

            // Solid alabaster fill where text is clear of the 3D hero sculpture
            vec3 solidCol = vec3(0.957, 0.953, 0.937);
            col = mix(col, solidCol, txt.r * (1.0 - behind));

            // Contrasting hollow stroke where 3D sculpture passes in front of the text
            float luma = dot(col, vec3(0.299, 0.587, 0.114));
            vec3 strokeCol = mix(vec3(0.98, 0.96, 0.92), vec3(0.91, 0.29, 0.15), smoothstep(0.42, 0.80, luma));
            col = mix(col, strokeCol, txt.g * behind * 0.96);
          }
        }

        for (int i = 0; i < ${MAX_GLASS_PANELS}; i++) {
          col = applyLiquidGlass(vUv, uGlassRects[i], uGlassRadii[i], col);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    this.postScene.add(new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: postVert,
        fragmentShader: postFrag,
        uniforms: this.glassUniforms,
        depthTest: false,
        depthWrite: false,
      })
    ));
  }

  syncGlassRects() {
    const selectors = [
      { sel: '.glass-nav', r: 34 },
      { sel: '.hud-control-dock', r: 24 },
      { sel: '.hero-top-pill', r: 24 },
      { sel: '.hero-subtitle', r: 16 },
      { sel: '.orbital-stage-shell', r: 24 },
      { sel: '.stage-inspector-bar', r: 18 },
      { sel: '.filter-glass-panel', r: 18 },
      { sel: '.glass-card', r: 24 },
      { sel: '.market-card', r: 20 },
      { sel: '.site-footer', r: 24 },
    ];

    let slot = 0;
    for (const item of selectors) {
      if (slot >= MAX_GLASS_PANELS) break;
      const nodes = document.querySelectorAll(item.sel);
      for (const el of nodes) {
        if (slot >= MAX_GLASS_PANELS) break;
        const r = el.getBoundingClientRect();
        if (r.width > 30 && r.height > 20 && r.bottom > 10 && r.top < this.height - 10) {
          this.glassRects[slot].set(
            (r.left + r.width * 0.5) / this.width,
            1.0 - (r.top + r.height * 0.5) / this.height,
            (r.width * 0.5) / this.width,
            (r.height * 0.5) / this.height
          );
          this.glassRadii[slot] = item.r;
          slot++;
        }
      }
    }
    for (let i = slot; i < MAX_GLASS_PANELS; i++) {
      this.glassRects[i].set(-2, -2, 0.001, 0.001);
    }

    this.pointer.px += (this.pointer.tpx - this.pointer.px) * 0.16;
    this.pointer.py += (this.pointer.tpy - this.pointer.py) * 0.16;
  }

  initElasticCta() {
    const zone = document.getElementById('elasticCtaZone');
    const btn = document.getElementById('elasticPrimaryBtn');
    const canvas = document.getElementById('elasticCanvas');
    if (!zone || !btn || !canvas) return;

    const ctx = canvas.getContext('2d');
    const st = { active: false, mx: 0, my: 0, tx: 0, ty: 0, pull: 0 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, r.width * dpr);
      canvas.height = Math.max(1, r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    zone.addEventListener('mousemove', (e) => {
      const cr = canvas.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      st.mx = e.clientX - cr.left;
      st.my = e.clientY - cr.top;
      const cx = br.left - cr.left + br.width / 2;
      const cy = br.top - cr.top + br.height / 2;
      const dist = Math.hypot(st.mx - cx, st.my - cy);
      if (dist < 170) {
        st.active = true;
        const mag = Math.max(0, 1 - dist / 170);
        btn.style.transform = `translate(${(st.mx - cx) * 0.14 * mag}px, ${(st.my - cy) * 0.18 * mag}px)`;
      } else {
        st.active = false;
        btn.style.transform = '';
      }
    });
    zone.addEventListener('mouseleave', () => {
      st.active = false;
      btn.style.transform = '';
    });

    const draw = () => {
      const cr = canvas.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      ctx.clearRect(0, 0, cr.width, cr.height);
      st.pull += ((st.active ? 1 : 0) - st.pull) * 0.14;
      st.tx += (st.mx - st.tx) * 0.22;
      st.ty += (st.my - st.ty) * 0.22;

      if (st.pull > 0.02) {
        const bx = br.left - cr.left + br.width / 2;
        const by = br.top - cr.top + br.height / 2;
        for (let i = 0; i < 7; i++) {
          const frac = (i / 6) - 0.5;
          const sx = bx + frac * (br.width * 0.66);
          const sy = by + (i % 2 === 0 ? -5 : 5);
          const mx = (sx + st.tx) * 0.5 + Math.sin(performance.now() * 0.004 + i) * 7 * st.pull;
          const my = (sy + st.ty) * 0.5 + Math.cos(performance.now() * 0.004 + i) * 5 * st.pull;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(mx, my, st.tx, st.ty);
          ctx.strokeStyle = `rgba(244, 243, 239, ${(0.22 + (i % 3) * 0.12) * st.pull})`;
          ctx.lineWidth = (1.1 + (i % 2) * 1.1) * st.pull;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(st.tx, st.ty, 4 * st.pull, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232, 74, 39, ${0.9 * st.pull})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    draw();
  }

  setHudMode(mode, enabled) {
    if (mode in this.hudModes) this.hudModes[mode] = enabled;
  }

  bindEvents() {
    window.addEventListener('mousemove', (e) => {
      this.pointer.tx = (e.clientX / this.width) * 2 - 1;
      this.pointer.ty = -(e.clientY / this.height) * 2 + 1;
      this.pointer.tpx = e.clientX / this.width;
      this.pointer.tpy = 1.0 - e.clientY / this.height;
    });

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      this.targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      this.targetLight = Math.min(1, Math.max(0, (window.scrollY - this.height * 0.28) / (this.height * 0.42)));
      document.body.classList.toggle('on-light', window.scrollY > this.height * 0.55);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    window.addEventListener('resize', () => {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.width, this.height);
      this.sceneRT.setSize(
        Math.max(1, Math.floor(this.width * this.dpr)),
        Math.max(1, Math.floor(this.height * this.dpr))
      );
      this.heroMaskRT.setSize(
        Math.max(1, Math.floor(this.width * this.dpr)),
        Math.max(1, Math.floor(this.height * this.dpr))
      );
      this.glassUniforms.uResolution.value.set(this.width, this.height);
      this.particleUniforms.uDpr.value = this.dpr;
      this.rebuildHeroTitleTexture();

      if (this.hudCanvas) {
        this.hudCanvas.width = this.width * this.dpr;
        this.hudCanvas.height = this.height * this.dpr;
        this.hudCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    });
  }

  drawTelemetryHud() {
    if (!this.hudCtx) return;
    this.hudCtx.clearRect(0, 0, this.width, this.height);
  }

  animate = () => {
    requestAnimationFrame(this.animate);
    const elapsed = this.clock.getElapsedTime();

    this.pointer.x += (this.pointer.tx - this.pointer.x) * 0.065;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * 0.065;
    this.scrollProgress += (this.targetScroll - this.scrollProgress) * 0.065;
    this.lightFactor += (this.targetLight - this.lightFactor) * 0.08;

    this.currentBgColor.copy(this.darkBgColor).lerp(this.lightBgColor, this.lightFactor);
    this.scene.background.copy(this.currentBgColor);
    this.scene.fog.color.copy(this.currentBgColor);
    this.darkPlaneMat.opacity = 1.0 - this.lightFactor;
    this.lightPlaneMat.opacity = this.lightFactor;

    // Update clean bokeh particle backdrop uniforms
    this.particleUniforms.uTime.value = elapsed;
    this.particleUniforms.uLightMode.value = this.lightFactor;
    this.particleUniforms.uScroll.value = this.scrollProgress;

    // Dramatic 3D Scroll Choreography across ALL 5 chapters
    // Framed with full top/bottom clearance on the hero landing viewport (zero clipping)
    const s = this.scrollProgress;
    const aspectFit = Math.min(1.0, (this.width / Math.max(1, this.height)) / 1.18);
    const targetX = Math.sin(s * Math.PI * 3.0) * 2.15 * Math.min(1, s * 4.5);
    const targetY = -0.16 * (1.0 - Math.min(1, s * 3.0)) + Math.sin(s * Math.PI * 2.0) * 0.34;
    const targetZ = Math.sin(s * Math.PI * 2.0) * 0.65;
    const targetScale = (0.82 - 0.08 * Math.min(1, s * 2.2)) * aspectFit;
    this.rootGroup.position.set(targetX, targetY, targetZ);
    this.rootGroup.scale.setScalar(targetScale);

    const pulseTarget = this.hudModes.pulse ? 1.0 : 0.0;
    this.orbUniforms.uPulse.value += (pulseTarget - this.orbUniforms.uPulse.value) * 0.08;
    this.orbUniforms.uTime.value = elapsed;
    this.orbUniforms.uLightMode.value = this.lightFactor;
    this.orbUniforms.uPointer.value.set(this.pointer.x, this.pointer.y);
    this.orbUniforms.uCameraPos.value.copy(this.camera.position);

    // Deep 3D camera orbital arc + mouse parallax (pulled back so sculpture is 100% visible)
    this.camera.position.x = this.pointer.x * 0.62 + Math.sin(s * Math.PI * 2.0) * 0.55;
    this.camera.position.y = this.pointer.y * 0.36;
    this.camera.position.z = 8.2 + Math.sin(s * Math.PI) * 0.85;
    this.camera.lookAt(targetX * 0.18, targetY * 0.18, 0);

    this.orbMesh.rotation.y = elapsed * 0.24 + this.pointer.x * 0.45 + s * Math.PI * 2.8;
    this.orbMesh.rotation.x = Math.sin(elapsed * 0.3) * 0.22 - this.pointer.y * 0.3 + s * 1.1;

    // Sync silhouette mask transform to exact live 3D sculpture
    this.maskRootGroup.position.copy(this.rootGroup.position);
    this.maskRootGroup.scale.copy(this.rootGroup.scale);
    this.orbMaskMesh.rotation.copy(this.orbMesh.rotation);

    // Pass 0: Render live 3D Hero Silhouette Mask for pixel-accurate depth-occluded stroke
    this.renderer.setRenderTarget(this.heroMaskRT);
    this.renderer.render(this.heroMaskScene, this.camera);

    // Sync DOM bounding box of Hero Monolith Title
    if (this.titleEl) {
      const tr = this.titleEl.getBoundingClientRect();
      const pad = this.titlePad || 14;
      const visible = tr.width > 10 && tr.bottom > -20 && tr.top < this.height + 20;
      this.glassUniforms.uTitleActive.value = visible ? 1.0 : 0.0;
      if (visible) {
        const left = tr.left - pad;
        const bottom = tr.bottom + pad;
        const w = tr.width + pad * 2;
        const h = tr.height + pad * 2;
        this.titleRectVec.set(left / this.width, 1.0 - bottom / this.height, w / this.width, h / this.height);
      }
    }

    // Pass 1: Render deep 3D Scene into FBO
    this.renderer.setRenderTarget(this.sceneRT);
    this.renderer.render(this.scene, this.camera);

    // Pass 2: Composite 10-Panel WebGL2 Liquid Glass Refraction
    this.syncGlassRects();
    this.glassUniforms.uPointer.value.set(this.pointer.px, this.pointer.py);
    this.glassUniforms.uLightMode.value = this.lightFactor;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);

    this.drawTelemetryHud(elapsed);
  };
}
