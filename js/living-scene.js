// v80 Studio Ghibli Living Animated Backgrounds Engine
// Combines real-time WebGL foliage/water/light shader + 2D atmospheric canvas FX + world-anchored SVG props
window.LivingScene = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PANO_W = 3888;
  const PANO_H = 768;

  const REDUCED_MOTION = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let enabled = !REDUCED_MOTION;
  let started = false;
  let rafId = null;
  let isPageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
  let startMs = performance.now();
  let lastFrameMs = startMs;
  let fpsAvg = 60;

  // Texture cache keyed by resolved image URL
  const imageCache = new Map();

  // Viewport stage references
  let bgCanvasGL = null;
  let bgCanvasFX = null;
  let bgCtxFX = null;
  let bgPainter = null;
  let currentBgSpec = null;
  let bgParticles = [];

  // Shared offscreen WebGL painter for all mounted Panorama cards (avoids WebGL context limit)
  let sharedPanoCanvasGL = null;
  let sharedPanoPainter = null;
  const activePanos = new Map(); // id -> entry

  const VIEWPORT_SCENES = {
    home: {
      url: './images/grade/game-home-bg.jpg?v=55',
      bgPosX: 0.5, bgPosY: 0.5,
      wind: 1.05, water: 0.0, sun: 1.0, aurora: 0.0, lantern: 0.35, isSplitHome: 1.0,
      clouds: 5, birds: 2, sunbeams: 1, grassEdge: 'left', particles: 'home-mixed'
    },
    'farm-page': {
      url: './images/farm/farm-page-bg.jpg?v=58',
      bgPosX: 0.5, bgPosY: 0.5,
      wind: 0.9, water: 0.3, sun: 0.85, aurora: 0.0, lantern: 0.15, isSplitHome: 0.0,
      clouds: 4, birds: 2, sunbeams: 1, grassEdge: 'corners', particles: 'petals'
    },
    'alchemy-hub': {
      url: './images/alchemy-hub-bg.png?v=40',
      bgPosX: 1.0, bgPosY: 0.5,
      wind: 0.15, water: 0.0, sun: 0.0, aurora: 0.0, lantern: 1.0, isSplitHome: 0.0,
      clouds: 0, birds: 0, sunbeams: 0, grassEdge: 'none', particles: 'alchemy-lamps',
      lamps: [{ x: 0.52, y: 0.19, r: 120 }, { x: 0.30, y: 0.21, r: 78 }, { x: 0.73, y: 0.18, r: 58 }, { x: 0.78, y: 0.25, r: 64 }]
    },
    'alchemy-pets': {
      url: './images/pet-sanctuary-bg.jpg?v=40',
      bgPosX: 0.5, bgPosY: 0.5,
      wind: 0.45, water: 0.2, sun: 0.25, aurora: 0.35, lantern: 0.7, isSplitHome: 0.0,
      clouds: 0, birds: 0, sunbeams: 0, grassEdge: 'none', particles: 'magic-sparks'
    },
    'alchemy-potion': {
      url: './images/alchemy-potion-bg.png?v=40',
      bgPosX: 0.0, bgPosY: 0.5,
      wind: 0.12, water: 0.2, sun: 0.0, aurora: 0.0, lantern: 1.0, isSplitHome: 0.0,
      clouds: 0, birds: 0, sunbeams: 0, grassEdge: 'none', particles: 'potion-motes'
    },
    'alchemy-ore': {
      url: './images/alchemy-ore-bg.png?v=40',
      bgPosX: 0.5, bgPosY: 0.5,
      wind: 0.12, water: 0.0, sun: 0.0, aurora: 0.0, lantern: 0.95, isSplitHome: 0.0,
      clouds: 0, birds: 0, sunbeams: 0, grassEdge: 'none', particles: 'forge-embers'
    },
    'alchemy-fusion': {
      url: './images/alchemy-fusion-bg.png?v=40',
      bgPosX: 0.5, bgPosY: 0.5,
      wind: 0.15, water: 0.0, sun: 0.0, aurora: 0.45, lantern: 0.7, isSplitHome: 0.0,
      clouds: 0, birds: 0, sunbeams: 0, grassEdge: 'none', particles: 'magic-sparks'
    },
    'battle-forest': {
      url: './images/battle/battle-rpg-forest.jpg?v=50',
      bgPosX: 0.5, bgPosY: 0.5,
      wind: 1.15, water: 0.0, sun: 1.0, aurora: 0.0, lantern: 0.15, isSplitHome: 0.0,
      clouds: 0, birds: 0, sunbeams: 1, grassEdge: 'corners', particles: 'forest-fireflies'
    },
    'battle-meadow': {
      url: './images/battle/battle-rpg-meadow.jpg?v=50',
      bgPosX: 0.5, bgPosY: 0.5,
      wind: 1.2, water: 0.0, sun: 1.05, aurora: 0.0, lantern: 0.35, isSplitHome: 0.0,
      clouds: 2, birds: 0, sunbeams: 1, grassEdge: 'corners', particles: 'meadow-seeds'
    }
  };

  const GRADE_PANO_PROPS = {
    1: { wind: 1.25, water: 1.0, sun: 0.95, aurora: 0.0, lantern: 0.15, particles: 'meadow-petals', fxMode: 'day' },
    2: { wind: 1.05, water: 1.25, sun: 1.0, aurora: 0.0, lantern: 0.25, particles: 'sea-bubbles', fxMode: 'coast' },
    3: { wind: 1.15, water: 1.1, sun: 0.9, aurora: 0.0, lantern: 0.75, particles: 'forest-spores', fxMode: 'forest' },
    4: { wind: 0.75, water: 0.85, sun: 0.0, aurora: 1.15, lantern: 0.95, particles: 'snow-aurora', fxMode: 'winter' },
    5: { wind: 1.25, water: 1.0, sun: 1.05, aurora: 0.0, lantern: 0.2, particles: 'sky-petals', fxMode: 'sky' },
    6: { wind: 0.7, water: 0.95, sun: 0.0, aurora: 0.45, lantern: 1.0, particles: 'star-motes', fxMode: 'night' }
  };

  // ==================== WEBGL GHIBLI LIVING SHADER ====================
  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_ndc;
    void main() {
      v_ndc = a_pos;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision mediump float;
    uniform sampler2D u_tex;
    uniform vec2 u_res;
    uniform vec2 u_texSize;
    uniform vec2 u_bgAlign;
    uniform vec4 u_uvRect;
    uniform float u_time;
    uniform float u_wind;
    uniform float u_water;
    uniform float u_sun;
    uniform float u_aurora;
    uniform float u_lantern;
    uniform float u_isSplitHome;
    uniform float u_darken;
    varying vec2 v_ndc;

    vec2 computeCoverUv(vec2 ndc) {
      // Standard screen UV: (0,0) top-left -> (1,1) bottom-right
      vec2 screenUv = vec2(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5);
      float viewAspect = max(0.01, u_res.x / max(1.0, u_res.y));
      float subAspect = max(0.01, (u_texSize.x * u_uvRect.z) / max(1.0, (u_texSize.y * u_uvRect.w)));
      vec2 cropUv = screenUv;
      if (viewAspect > subAspect) {
        float scale = subAspect / viewAspect;
        cropUv.y = (screenUv.y - u_bgAlign.y) * scale + u_bgAlign.y;
      } else {
        float scale = viewAspect / subAspect;
        cropUv.x = (screenUv.x - u_bgAlign.x) * scale + u_bgAlign.x;
      }
      return u_uvRect.xy + clamp(cropUv, 0.001, 0.999) * u_uvRect.zw;
    }

    void main() {
      vec2 uv = computeCoverUv(v_ndc);
      vec2 sUv = vec2(v_ndc.x * 0.5 + 0.5, 0.5 - v_ndc.y * 0.5);
      vec4 base = texture2D(u_tex, uv);

      // 1) Detect vegetation (green trees, bushes, grass, golden sunlit meadow) - reject red/brown houses
      float greenDominance = clamp((base.g - max(base.r * 0.92, base.b * 0.98)) * 7.5, 0.0, 1.0);
      float oliveGold = clamp(((base.r * 0.45 + base.g * 0.65) - base.b * 1.25) * 3.2, 0.0, 1.0)
                        * step(base.r, base.g * 1.15)
                        * smoothstep(0.28, 0.72, uv.y);
      float skySuppress = smoothstep(0.06, 0.24, uv.y);
      float vegMask = clamp(max(greenDominance, oliveGold * 0.85) * skySuppress, 0.0, 1.0);
      // Foreground grass sways even more noticeably than distant ridges
      float fgBoost = mix(0.65, 1.55, smoothstep(0.45, 0.96, uv.y));

      // 2) Detect water (streams, coastlines, waterfalls, hot springs) below sky horizon
      float blueWater = clamp((base.b - base.r * 1.05) * 4.8, 0.0, 1.0)
                      * clamp((base.g + base.b) * 0.5 - base.r * 0.92, 0.0, 1.0) * 3.5;
      float waterMask = clamp(blueWater * smoothstep(0.28, 0.52, uv.y), 0.0, 1.0);

      // Rolling Ghibli wind wave
      float gust = 0.52 + 0.48 * sin(uv.x * 5.2 - u_time * 0.72 + sin(u_time * 0.29) * 1.3);
      float waveX = sin(uv.y * 28.0 + uv.x * 18.0 - u_time * 2.1) * 0.68
                  + sin(uv.y * 52.0 - u_time * 3.3 + uv.x * 7.0) * 0.32;
      float waveY = cos(uv.x * 24.0 + u_time * 1.75) * 0.35;
      vec2 vegDisp = vec2(waveX, waveY) * vegMask * fgBoost * u_wind * vec2(0.0028, 0.0014);

      vec2 waterDisp = vec2(
        sin(uv.y * 85.0 + u_time * 3.2 + uv.x * 20.0) * 0.0018,
        cos(uv.x * 50.0 - u_time * 2.4) * 0.0009
      ) * waterMask * u_water;

      vec2 finalUv = clamp(uv + vegDisp + waterDisp, vec2(0.001), vec2(0.999));
      vec4 col = texture2D(u_tex, finalUv);

      // Slight sunlit highlight shimmer on swaying grass tips
      float grassHighlight = max(0.0, waveX) * vegMask * u_wind * u_sun * 0.045;
      col.rgb += vec3(0.95, 0.98, 0.65) * grassHighlight;

      // Water surface sunlight sparkles
      if (u_water > 0.01) {
        float sp1 = sin(uv.x * 165.0 + u_time * 2.6) * sin(uv.y * 120.0 - u_time * 1.9);
        float sp2 = sin(uv.x * 95.0 - u_time * 2.1) * cos(uv.y * 145.0 + u_time * 2.3);
        float glint = pow(clamp((sp1 + sp2) * 0.5, 0.0, 1.0), 8.0) * waterMask * u_water;
        col.rgb += vec3(0.88, 0.97, 1.0) * glint * 0.34;
      }

      // 3) Dynamic Sunlight, Cloud Shadows & Split Home Magic
      float sunRegion = u_isSplitHome > 0.5 ? (1.0 - smoothstep(0.42, 0.72, sUv.x)) : 1.0;
      if (u_sun > 0.01) {
        // Slowly drifting dappled cloud shadow across terrain
        float cloudShadow = sin(sUv.x * 4.4 - u_time * 0.22 + sUv.y * 1.6 + sin(sUv.y * 3.0) * 0.5);
        float terrainMask = smoothstep(0.24, 0.65, sUv.y);
        col.rgb *= (1.0 + cloudShadow * 0.055 * terrainMask * u_sun * sunRegion);

        // Breathing diagonal golden sunbeams from upper-left
        float diag = sUv.x * 1.15 - sUv.y * 0.68;
        float ray1 = pow(0.5 + 0.5 * sin(diag * 7.5 - u_time * 0.25), 3.0);
        float ray2 = pow(0.5 + 0.5 * sin(diag * 12.5 + u_time * 0.18 + 1.4), 4.0);
        float rayBreath = 0.65 + 0.35 * sin(u_time * 0.55);
        float beamMask = (1.0 - smoothstep(0.15, 0.95, sUv.y)) * sunRegion;
        col.rgb += vec3(1.0, 0.93, 0.72) * (ray1 * 0.065 + ray2 * 0.045) * rayBreath * beamMask * u_sun;
      }

      // 4) Flowing Aurora Borealis (Grade 4 & night sky magic)
      if (u_aurora > 0.01) {
        float nightSide = u_isSplitHome > 0.5 ? smoothstep(0.48, 0.78, sUv.x) : 1.0;
        float skyMask = (1.0 - smoothstep(0.08, 0.46, uv.y)) * nightSide;
        float ribbonA = 0.5 + 0.5 * sin(uv.x * 9.0 + u_time * 0.55 + sin(uv.y * 8.0 + u_time * 0.35));
        float ribbonB = 0.5 + 0.5 * sin(uv.x * 14.0 - u_time * 0.42 + cos(uv.y * 6.0));
        vec3 aurCol = mix(vec3(0.25, 0.95, 0.72), vec3(0.68, 0.45, 1.0), ribbonB);
        col.rgb += aurCol * pow(ribbonA, 2.5) * skyMask * 0.16 * u_aurora;
      }

      // 5) Warm flickering lantern / crystal glow
      if (u_lantern > 0.01) {
        float warmGlow = clamp((col.r - col.b) * 2.2 * smoothstep(0.50, 0.85, col.r), 0.0, 1.0);
        float flicker = 0.5 + 0.5 * (sin(u_time * 2.9 + sUv.x * 9.0) * 0.6 + sin(u_time * 5.1) * 0.4);
        col.rgb += vec3(1.0, 0.76, 0.35) * warmGlow * flicker * 0.14 * u_lantern;
      }

      if (u_darken > 0.0) {
        col.rgb *= (1.0 - u_darken);
      }

      gl_FragColor = vec4(clamp(col.rgb, 0.0, 1.0), 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createWebGLPainter(canvas) {
    if (!canvas) return null;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'default', preserveDrawingBuffer: false })
      || canvas.getContext('experimental-webgl');
    if (!gl) return null;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return null;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    const u = {
      tex: gl.getUniformLocation(prog, 'u_tex'),
      res: gl.getUniformLocation(prog, 'u_res'),
      texSize: gl.getUniformLocation(prog, 'u_texSize'),
      bgAlign: gl.getUniformLocation(prog, 'u_bgAlign'),
      uvRect: gl.getUniformLocation(prog, 'u_uvRect'),
      time: gl.getUniformLocation(prog, 'u_time'),
      wind: gl.getUniformLocation(prog, 'u_wind'),
      water: gl.getUniformLocation(prog, 'u_water'),
      sun: gl.getUniformLocation(prog, 'u_sun'),
      aurora: gl.getUniformLocation(prog, 'u_aurora'),
      lantern: gl.getUniformLocation(prog, 'u_lantern'),
      isSplitHome: gl.getUniformLocation(prog, 'u_isSplitHome'),
      darken: gl.getUniformLocation(prog, 'u_darken')
    };

    const texMap = new Map();

    function getTexture(imgEntry) {
      if (!imgEntry || !imgEntry.ready || !imgEntry.img) return null;
      if (texMap.has(imgEntry.url)) return texMap.get(imgEntry.url);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgEntry.img);
      texMap.set(imgEntry.url, tex);
      return tex;
    }

    function draw(width, height, imgEntry, params) {
      const tex = getTexture(imgEntry);
      if (!tex) return false;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(u.tex, 0);
      gl.uniform2f(u.res, width, height);
      gl.uniform2f(u.texSize, imgEntry.img.naturalWidth || width, imgEntry.img.naturalHeight || height);
      gl.uniform2f(u.bgAlign, params.bgPosX ?? 0.5, params.bgPosY ?? 0.5);
      const r = params.uvRect || [0, 0, 1, 1];
      gl.uniform4f(u.uvRect, r[0], r[1], r[2], r[3]);
      gl.uniform1f(u.time, params.time || 0);
      gl.uniform1f(u.wind, params.wind ?? 1.0);
      gl.uniform1f(u.water, params.water ?? 0.0);
      gl.uniform1f(u.sun, params.sun ?? 0.8);
      gl.uniform1f(u.aurora, params.aurora ?? 0.0);
      gl.uniform1f(u.lantern, params.lantern ?? 0.0);
      gl.uniform1f(u.isSplitHome, params.isSplitHome ?? 0.0);
      gl.uniform1f(u.darken, params.darken ?? 0.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    }

    return { draw, canvas };
  }

  function loadImage(url) {
    if (!url) return null;
    if (imageCache.has(url)) return imageCache.get(url);
    const entry = { url, img: new Image(), ready: false, failed: false };
    entry.img.decoding = 'async';
    entry.img.onload = () => { entry.ready = true; };
    entry.img.onerror = () => { entry.failed = true; };
    entry.img.src = url;
    imageCache.set(url, entry);
    return entry;
  }

  // ==================== 2D GHIBLI ATMOSPHERIC FX ====================
  function seedParticles(kind, count = 34) {
    const out = [];
    for (let i = 0; i < count; i += 1) {
      out.push({
        x: Math.random(),
        y: Math.random(),
        size: 1.8 + Math.random() * 4.2,
        vx: (Math.random() * 0.025 + 0.008) * (kind === 'snow-aurora' ? (Math.random() > 0.5 ? 0.6 : -0.6) : 1),
        vy: kind === 'snow-aurora'
          ? (0.02 + Math.random() * 0.03)
          : (kind === 'potion-motes' || kind === 'forge-embers' || kind === 'magic-sparks' || kind === 'alchemy-lamps' || kind === 'sea-bubbles'
            ? -(0.015 + Math.random() * 0.025)
            : (0.005 + Math.random() * 0.015)),
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 1.8,
        hue: Math.random()
      });
    }
    return out;
  }

  function drawPaintedCloud(ctx, cx, cy, scale, alpha, tint = '#FFFDF5') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.arc(-32, 8, 25, 0, Math.PI * 2);
    ctx.arc(34, 9, 27, 0, Math.PI * 2);
    ctx.arc(-56, 15, 17, 0, Math.PI * 2);
    ctx.arc(58, 16, 18, 0, Math.PI * 2);
    ctx.fill();
    // Subtle sunlit top rim
    ctx.globalAlpha = alpha * 0.45;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-2, -6, 28, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGrassSilhouetteEdge(ctx, w, h, t, edgeMode, warmTint) {
    if (!edgeMode || edgeMode === 'none') return;
    ctx.save();
    const clusters = edgeMode === 'left'
      ? [{ x0: 0, x1: w * 0.46, color: '#2F6F28', hMax: 44 }, { x0: 0, x1: w * 0.36, color: '#58A83A', hMax: 30 }]
      : [
          { x0: 0, x1: w * 0.24, color: warmTint ? '#6A5B1F' : '#255823', hMax: 46 },
          { x0: w * 0.76, x1: w, color: warmTint ? '#7A6822' : '#2E6B2B', hMax: 48 }
        ];
    clusters.forEach((cl, ci) => {
      ctx.fillStyle = cl.color;
      ctx.globalAlpha = 0.55 - ci * 0.12;
      const step = 18;
      for (let bx = cl.x0; bx <= cl.x1; bx += step) {
        const bh = cl.hMax * (0.55 + 0.45 * Math.sin(bx * 0.13 + ci));
        const sway = Math.sin(t * 2.1 + bx * 0.025 + Math.sin(t * 0.7 + bx * 0.01)) * (6 + bh * 0.16);
        ctx.beginPath();
        ctx.moveTo(bx - 5, h + 4);
        ctx.quadraticCurveTo(bx + sway * 0.45, h - bh * 0.55, bx + sway, h - bh);
        ctx.quadraticCurveTo(bx + sway * 0.55 + 6, h - bh * 0.5, bx + 6, h + 4);
        ctx.closePath();
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function drawParticles(ctx, w, h, t, dt, list, kind, opts = {}) {
    if (!list || list.length === 0) return;
    ctx.save();
    list.forEach((p, idx) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt + Math.sin(t * 1.4 + p.phase) * 0.004 * dt;
      p.rot += p.vRot * dt;
      if (p.x > 1.04) p.x = -0.04;
      if (p.x < -0.04) p.x = 1.04;
      if (p.y > 1.04) p.y = -0.04;
      if (p.y < -0.04) p.y = 1.04;

      const px = p.x * w;
      const py = p.y * h;
      const pulse = 0.45 + 0.55 * Math.sin(t * 2.4 + p.phase);

      if (kind === 'snow-aurora') {
        ctx.globalAlpha = 0.45 + 0.4 * pulse;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'sea-bubbles') {
        ctx.globalAlpha = 0.38 + 0.3 * pulse;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (kind === 'petals' || kind === 'meadow-petals' || kind === 'sky-petals') {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.62 * (0.6 + 0.4 * pulse);
        ctx.fillStyle = p.hue > 0.55 ? '#FBCFE8' : (p.hue > 0.25 ? '#FFFBEB' : '#FDE68A');
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (kind === 'forest-fireflies' || kind === 'forest-spores' || kind === 'star-motes' || kind === 'magic-sparks' || kind === 'alchemy-lamps' || kind === 'forge-embers' || kind === 'potion-motes') {
        const isWarm = kind === 'forest-fireflies' || kind === 'forge-embers' || kind === 'star-motes';
        const glowColor = isWarm
          ? (p.hue > 0.4 ? '253, 224, 71' : '251, 146, 60')
          : (kind === 'potion-motes' ? (p.hue > 0.5 ? '192, 132, 252' : '52, 211, 153') : '167, 243, 208');
        ctx.globalAlpha = 0.25 + 0.65 * pulse;
        const rGlow = p.size * 2.4;
        const grad = ctx.createRadialGradient(px, py, 0.5, px, py, rGlow);
        grad.addColorStop(0, `rgba(255,255,255,0.95)`);
        grad.addColorStop(0.35, `rgba(${glowColor}, 0.72)`);
        grad.addColorStop(1, `rgba(${glowColor}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rGlow, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'home-mixed') {
        // Left side: drifting sunlit seeds; Right side: castle sparkles
        const isRight = p.x > 0.52;
        ctx.globalAlpha = 0.32 + 0.6 * pulse;
        if (isRight) {
          const rg = ctx.createRadialGradient(px, py, 0.5, px, py, p.size * 2.3);
          rg.addColorStop(0, '#FFFFFF');
          rg.addColorStop(0.4, idx % 2 === 0 ? 'rgba(250, 204, 21, 0.8)' : 'rgba(167, 139, 250, 0.75)');
          rg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(px, py, p.size * 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#FFFDF0';
          ctx.beginPath();
          ctx.arc(px, py, p.size * 0.62, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // meadow-seeds
        ctx.globalAlpha = 0.45 + 0.45 * pulse;
        ctx.fillStyle = '#FEF9C3';
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

  function renderViewportFx(w, h, t, dt, spec) {
    if (!bgCtxFX || !spec) return;
    if (bgCanvasFX.width !== w || bgCanvasFX.height !== h) {
      bgCanvasFX.width = w;
      bgCanvasFX.height = h;
    }
    const ctx = bgCtxFX;
    ctx.clearRect(0, 0, w, h);

    // 1) Drifting Ghibli Clouds
    if (spec.clouds > 0) {
      for (let i = 0; i < spec.clouds; i += 1) {
        const span = w + 320;
        const rawX = ((t * (11 + (i % 3) * 4) + i * (span / spec.clouds)) % span) - 160;
        const maxX = spec.isSplitHome ? w * 0.64 : span;
        if (!spec.isSplitHome || rawX < maxX) {
          const cy = h * (0.08 + ((i * 0.065) % 0.24));
          const sc = 0.72 + (i % 3) * 0.22;
          const alpha = spec.isSplitHome ? 0.28 * (1 - Math.max(0, (rawX - w * 0.42) / (w * 0.22))) : 0.26;
          if (alpha > 0.03) drawPaintedCloud(ctx, rawX, cy, sc, alpha);
        }
      }
    }

    // 2) Flickering warm lantern halos (Alchemy / lamps)
    if (spec.lamps && spec.lamps.length > 0) {
      ctx.save();
      spec.lamps.forEach((lp, i) => {
        const pulse = 0.7 + 0.3 * Math.sin(t * 2.5 + i * 1.7);
        const cx = lp.x * w;
        const cy = lp.y * h;
        const rad = lp.r * pulse;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        grad.addColorStop(0, 'rgba(255, 243, 185, 0.34)');
        grad.addColorStop(0.45, 'rgba(251, 191, 36, 0.14)');
        grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 3) Foreground wind-swaying grass
    drawGrassSilhouetteEdge(ctx, w, h, t, spec.grassEdge, spec === VIEWPORT_SCENES['battle-meadow']);

    // 4) Particles (fireflies, dandelion seeds, castle stars, petals)
    drawParticles(ctx, w, h, t, dt, bgParticles, spec.particles);

    // 5) Distant soaring birds
    if (spec.birds > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (let b = 0; b < spec.birds; b += 1) {
        const bx = ((t * (18 + b * 7) + b * 240) % (w * 0.72));
        const by = h * (0.14 + b * 0.06) + Math.sin(t * 1.3 + b) * 10;
        const flap = Math.sin(t * 7.2 + b * 2.1) * 4.2;
        ctx.beginPath();
        ctx.moveTo(bx - 8, by - flap);
        ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 3, by - 4, bx + 8, by - flap);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ==================== WORLD-ANCHORED SVG PROPS FOR TOWN PANORAMAS ====================
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    return el;
  }

  function makeWindmillRotor(cx, cy, radius, bladeWidth, woodFill, sailFill, durSec, ccw = false, startDeg = 18) {
    const outer = createSvgEl('g', { transform: `translate(${cx}, ${cy})` });
    const spinner = createSvgEl('g', {
      class: `ghibli-windmill-rotor${ccw ? ' ccw' : ''}`,
      style: `--spin-dur: ${durSec}s; transform-origin: 0px 0px;`
    });

    for (let i = 0; i < 4; i += 1) {
      const deg = startDeg + i * 90;
      const arm = createSvgEl('g', { transform: `rotate(${deg})` });
      // Main wooden spine spar
      arm.appendChild(createSvgEl('line', {
        x1: 0, y1: 0, x2: radius, y2: 0,
        stroke: '#5C3A21', 'stroke-width': Math.max(2.6, radius * 0.045), 'stroke-linecap': 'round'
      }));
      // Sailed canvas lattice rectangle slightly offset from hub
      const sStart = Math.max(11, radius * 0.18);
      const sLen = radius - sStart;
      const wHalf = bladeWidth * 0.5;
      arm.appendChild(createSvgEl('rect', {
        x: sStart, y: -wHalf, width: sLen, height: bladeWidth, rx: 2,
        fill: sailFill, stroke: '#4A3525', 'stroke-width': 1.5, 'fill-opacity': 0.94
      }));
      // Cross lattice bars for hand-painted Ghibli windmill craft
      const rungs = 4;
      for (let r = 1; r < rungs; r += 1) {
        const rx = sStart + (sLen * r) / rungs;
        arm.appendChild(createSvgEl('line', {
          x1: rx, y1: -wHalf + 1, x2: rx, y2: wHalf - 1,
          stroke: woodFill, 'stroke-width': 1.25, opacity: 0.72
        }));
      }
      arm.appendChild(createSvgEl('line', {
        x1: sStart + 1, y1: 0, x2: radius - 1, y2: 0,
        stroke: woodFill, 'stroke-width': 1.25, opacity: 0.72
      }));
      spinner.appendChild(arm);
    }

    // Center hub cap covering blade center join
    spinner.appendChild(createSvgEl('circle', {
      cx: 0, cy: 0, r: Math.max(5.5, radius * 0.095),
      fill: '#A1622E', stroke: '#4A3525', 'stroke-width': 1.8
    }));
    spinner.appendChild(createSvgEl('circle', {
      cx: -1, cy: -1, r: Math.max(2.2, radius * 0.038),
      fill: '#FDE68A', opacity: 0.85
    }));

    outer.appendChild(spinner);
    return outer;
  }

  function addChimneySmoke(parent, cx, cy, count = 3) {
    for (let i = 0; i < count; i += 1) {
      const puff = createSvgEl('circle', {
        cx: cx + (i % 2) * 4,
        cy: cy - i * 4,
        r: 7 + i * 2.5,
        fill: '#F8FAFC',
        'fill-opacity': 0.72,
        class: 'ghibli-smoke-puff',
        style: `--smoke-dur: ${(4.6 + i * 0.9).toFixed(1)}s; animation-delay: -${(i * 1.65).toFixed(2)}s;`
      });
      parent.appendChild(puff);
    }
  }

  function addDriftingClouds(parent, coords) {
    coords.forEach((c, idx) => {
      const g = createSvgEl('g', {
        class: 'ghibli-cloud-prop',
        style: `--cloud-dur: ${22 + (idx % 3) * 6}s; animation-delay: -${idx * 5}s;`
      });
      const fill = c.fill || 'rgba(255, 253, 245, 0.56)';
      g.appendChild(createSvgEl('ellipse', { cx: c.x, cy: c.y, rx: c.w * 0.5, ry: c.h * 0.48, fill }));
      g.appendChild(createSvgEl('ellipse', { cx: c.x - c.w * 0.28, cy: c.y + c.h * 0.1, rx: c.w * 0.34, ry: c.h * 0.38, fill }));
      g.appendChild(createSvgEl('ellipse', { cx: c.x + c.w * 0.3, cy: c.y + c.h * 0.12, rx: c.w * 0.32, ry: c.h * 0.36, fill }));
      parent.appendChild(g);
    });
  }

  function addGrassTufts(parent, xs, baseY, color = '#4E9F3D') {
    xs.forEach((x, idx) => {
      const tg = createSvgEl('g', {
        transform: `translate(${x}, ${baseY})`
      });
      const sway = createSvgEl('g', {
        class: 'ghibli-grass-tuft',
        style: `--sway-dur: ${(3.1 + (idx % 4) * 0.55).toFixed(2)}s; animation-delay: -${(idx * 0.6).toFixed(2)}s; transform-origin: 0px 0px;`
      });
      sway.appendChild(createSvgEl('path', {
        d: 'M-8,2 Q-11,-14 -14,-24 Q-7,-12 -3,2 Z M-2,2 Q0,-18 3,-29 Q5,-14 4,2 Z M5,2 Q11,-13 15,-22 Q10,-9 8,2 Z',
        fill: color,
        opacity: 0.72
      }));
      tg.appendChild(sway);
      parent.appendChild(tg);
    });
  }

  function buildPanoramaPropsSvg(gradeNum) {
    const gNum = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    const root = createSvgEl('g', { class: 'pano-live-props', 'data-grade': String(gNum) });

    if (gNum === 1) {
      // Grade 1: Iconic spinning wooden windmill + chimney smoke + drifting clouds + soaring birds + swaying grass tufts
      root.appendChild(makeWindmillRotor(426, 216, 74, 15, '#784A24', 'rgba(255, 247, 232, 0.92)', 15.5, false, 22));
      addChimneySmoke(root, 782, 168, 3);
      addChimneySmoke(root, 1122, 186, 3);
      addChimneySmoke(root, 1300, 212, 3);
      addChimneySmoke(root, 3782, 222, 3);
      addDriftingClouds(root, [
        { x: 260, y: 72, w: 120, h: 36 },
        { x: 1020, y: 66, w: 135, h: 38 },
        { x: 1940, y: 82, w: 140, h: 42 },
        { x: 2740, y: 64, w: 130, h: 38 },
        { x: 3480, y: 78, w: 125, h: 36 }
      ]);
      // Gentle birds flying over sunlit hills
      [620, 1780, 2980].forEach((bx, i) => {
        const bg = createSvgEl('g', {
          class: 'ghibli-bird-glide',
          style: `--bird-dur: ${19 + i * 4}s; animation-delay: -${i * 6}s;`
        });
        bg.appendChild(createSvgEl('path', {
          d: `M${bx},${95 + i * 16} q8,-7 14,0 q7,-7 14,0`,
          fill: 'none', stroke: '#475569', 'stroke-width': 2.2, 'stroke-linecap': 'round'
        }));
        root.appendChild(bg);
      });
      addGrassTufts(root, [140, 560, 920, 1480, 1860, 2240, 2660, 3120, 3580], 766, '#438F33');
    } else if (gNum === 2) {
      // Grade 2: Lighthouse rotating beam + sea clouds + coastal gulls + swaying palm tufts
      const beamWrap = createSvgEl('g', { transform: 'translate(265, 114)' });
      const beam = createSvgEl('polygon', {
        points: '0,0 440,-95 440,115',
        fill: 'rgba(254, 240, 138, 0.28)',
        class: 'ghibli-lighthouse-beam',
        style: 'transform-origin: 0px 0px;'
      });
      beamWrap.appendChild(beam);
      beamWrap.appendChild(createSvgEl('circle', { cx: 0, cy: 0, r: 16, fill: 'rgba(254, 240, 138, 0.55)', class: 'ghibli-lamp-halo' }));
      root.appendChild(beamWrap);
      addDriftingClouds(root, [
        { x: 640, y: 74, w: 145, h: 42 },
        { x: 1680, y: 68, w: 155, h: 44 },
        { x: 2680, y: 78, w: 140, h: 40 },
        { x: 3520, y: 66, w: 135, h: 38 }
      ]);
      [540, 1460, 2420, 3260].forEach((bx, i) => {
        const bg = createSvgEl('g', {
          class: 'ghibli-bird-glide',
          style: `--bird-dur: ${21 + i * 3}s; animation-delay: -${i * 4.5}s;`
        });
        bg.appendChild(createSvgEl('path', {
          d: `M${bx},${112 + (i % 2) * 28} q10,-9 16,0 q8,-9 16,0`,
          fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.5, 'stroke-linecap': 'round'
        }));
        root.appendChild(bg);
      });
    } else if (gNum === 3) {
      // Grade 3: Forest diagonal sunbeams + glowing mushroom village lanterns + swaying ferns
      [380, 1280, 2140, 3040].forEach((sx, i) => {
        root.appendChild(createSvgEl('polygon', {
          points: `${sx},0 ${sx + 160},0 ${sx + 380},768 ${sx + 180},768`,
          fill: 'rgba(254, 249, 195, 0.16)',
          class: 'ghibli-sunbeam-band',
          style: `--beam-dur: ${9 + i * 2}s; animation-delay: -${i * 2.5}s;`
        }));
      });
      [[410, 480], [820, 520], [1690, 470], [2180, 430], [3200, 470], [3620, 415]].forEach(([lx, ly], i) => {
        root.appendChild(createSvgEl('circle', {
          cx: lx, cy: ly, r: 34,
          fill: 'rgba(253, 224, 71, 0.30)',
          class: 'ghibli-lamp-halo',
          style: `--lamp-dur: ${(2.8 + (i % 3) * 0.6).toFixed(1)}s; animation-delay: -${i * 0.9}s;`
        }));
      });
      addGrassTufts(root, [240, 740, 1460, 1980, 2760, 3420], 766, '#3B7A2C');
    } else if (gNum === 4) {
      // Grade 4: Rising hot-spring steam + glowing streetlamps + twinkling aurora sky stars
      [[580, 560], [660, 580], [960, 595], [1030, 565]].forEach(([sx, sy], i) => {
        for (let k = 0; k < 2; k += 1) {
          root.appendChild(createSvgEl('ellipse', {
            cx: sx + k * 14, cy: sy, rx: 22, ry: 12,
            fill: 'rgba(255, 255, 255, 0.42)',
            class: 'ghibli-steam-wisp',
            style: `--steam-dur: ${(4.0 + k * 1.1 + i * 0.3).toFixed(1)}s; animation-delay: -${(i + k * 2).toFixed(1)}s;`
          }));
        }
      });
      [[485, 510], [895, 535], [1545, 505], [2150, 515], [2790, 525], [3350, 495], [3720, 495]].forEach(([lx, ly], i) => {
        root.appendChild(createSvgEl('circle', {
          cx: lx, cy: ly, r: 32,
          fill: 'rgba(253, 186, 116, 0.34)',
          class: 'ghibli-lamp-halo',
          style: `--lamp-dur: ${(2.6 + (i % 3) * 0.5).toFixed(1)}s; animation-delay: -${i * 0.7}s;`
        }));
      });
      [[220, 46], [760, 38], [1340, 52], [1980, 34], [2540, 48], [3180, 42], [3640, 56]].forEach(([sx, sy], i) => {
        root.appendChild(createSvgEl('circle', {
          cx: sx, cy: sy, r: 2.8, fill: '#FEF9C3',
          class: 'ghibli-twinkle-star',
          style: `--star-dur: ${(2.2 + (i % 3) * 0.8).toFixed(1)}s; animation-delay: -${i * 0.5}s;`
        }));
      });
    } else if (gNum === 5) {
      // Grade 5: ALL 5 Sky-Island Windmills spinning + chimney smoke + drifting clouds + birds
      root.appendChild(makeWindmillRotor(858, 197, 82, 20, '#2F6E5D', 'rgba(187, 247, 208, 0.94)', 14.5, false, 15));
      root.appendChild(makeWindmillRotor(993, 153, 94, 22, '#7C3E4D', 'rgba(253, 213, 229, 0.95)', 17.5, false, 35));
      root.appendChild(makeWindmillRotor(1089, 225, 76, 18, '#5B3E7A', 'rgba(233, 213, 255, 0.94)', 13.0, true, 12));
      root.appendChild(makeWindmillRotor(1184, 263, 75, 18, '#7A5A1E', 'rgba(254, 240, 138, 0.94)', 16.0, false, 28));
      root.appendChild(makeWindmillRotor(1264, 143, 52, 13, '#5C3E7A', 'rgba(243, 232, 255, 0.94)', 11.2, false, 8));
      addChimneySmoke(root, 774, 286, 3);
      addChimneySmoke(root, 1236, 315, 2);
      addDriftingClouds(root, [
        { x: 520, y: 88, w: 145, h: 42 },
        { x: 1740, y: 120, w: 165, h: 48 },
        { x: 2880, y: 95, w: 150, h: 44 },
        { x: 3440, y: 112, w: 135, h: 40 }
      ]);
      [420, 1880, 2620].forEach((bx, i) => {
        const bg = createSvgEl('g', {
          class: 'ghibli-bird-glide',
          style: `--bird-dur: ${18 + i * 3.5}s; animation-delay: -${i * 5}s;`
        });
        bg.appendChild(createSvgEl('path', {
          d: `M${bx},${110 + i * 24} q9,-8 15,0 q8,-8 15,0`,
          fill: 'none', stroke: '#475569', 'stroke-width': 2.2, 'stroke-linecap': 'round'
        }));
        root.appendChild(bg);
      });
    } else if (gNum === 6) {
      // Grade 6: Rotating Observatory Armillary Rings + Twinkling Constellations + Shooting Star + Star Fountain Halos
      const armWrap = createSvgEl('g', { transform: 'translate(224, 154)' });
      armWrap.appendChild(createSvgEl('circle', {
        cx: 0, cy: 0, r: 58, fill: 'none', stroke: 'rgba(253, 224, 71, 0.55)', 'stroke-width': 2.4,
        'stroke-dasharray': '12 6', class: 'ghibli-armillary-ring', style: 'transform-origin: 0px 0px;'
      }));
      armWrap.appendChild(createSvgEl('ellipse', {
        cx: 0, cy: 0, rx: 44, ry: 20, fill: 'none', stroke: 'rgba(186, 230, 253, 0.65)', 'stroke-width': 2.0,
        class: 'ghibli-armillary-ring-inner', style: 'transform-origin: 0px 0px;'
      }));
      root.appendChild(armWrap);

      // Periodic shooting star across starry sky
      const ss = createSvgEl('g', { class: 'ghibli-shooting-star' });
      ss.appendChild(createSvgEl('line', {
        x1: 1120, y1: 68, x2: 1185, y2: 94,
        stroke: '#FEF9C3', 'stroke-width': 3, 'stroke-linecap': 'round'
      }));
      root.appendChild(ss);

      [[460, 58], [880, 44], [1560, 72], [2340, 48], [2980, 62], [3440, 52]].forEach(([sx, sy], i) => {
        root.appendChild(createSvgEl('circle', {
          cx: sx, cy: sy, r: 3.2, fill: '#E0F2FE',
          class: 'ghibli-twinkle-star',
          style: `--star-dur: ${(2.0 + (i % 3) * 0.7).toFixed(1)}s; animation-delay: -${i * 0.6}s;`
        }));
      });
      [[3380, 520], [1890, 440], [1080, 540]].forEach(([lx, ly], i) => {
        root.appendChild(createSvgEl('circle', {
          cx: lx, cy: ly, r: 42,
          fill: 'rgba(167, 139, 250, 0.28)',
          class: 'ghibli-lamp-halo',
          style: `--lamp-dur: ${(3.0 + i * 0.5).toFixed(1)}s;`
        }));
      });
    }

    return root;
  }

  // ==================== SCENE RESOLUTION & LIFECYCLE ====================
  function detectViewportSceneKey() {
    const body = document.body;
    const activeScreen = document.querySelector('.screen.active');
    const screenId = activeScreen ? activeScreen.id : 'screen-grade';

    if (screenId === 'screen-battle' || body.classList.contains('battle-fullscreen')) {
      return body.dataset.battleBiome === 'meadow' ? 'battle-meadow' : 'battle-forest';
    }
    if (screenId === 'screen-alchemy' || body.classList.contains('alchemy-fullscreen')) {
      const sc = body.dataset.alchemyScene || 'hub';
      if (sc === 'pets') return 'alchemy-pets';
      if (sc === 'potion') return 'alchemy-potion';
      if (sc === 'ore') return 'alchemy-ore';
      if (sc === 'fusion') return 'alchemy-fusion';
      return 'alchemy-hub';
    }
    if (screenId === 'screen-grade' || screenId === 'screen-grade-select' || body.classList.contains('grade-themed')) return 'home';
    return 'farm-page';
  }

  function sync() {
    if (!started) return;
    const key = detectViewportSceneKey();
    const spec = VIEWPORT_SCENES[key] || VIEWPORT_SCENES.home;
    if (!currentBgSpec || currentBgSpec.url !== spec.url || currentBgSpec.particles !== spec.particles) {
      currentBgSpec = { key, ...spec };
      loadImage(spec.url);
      bgParticles = seedParticles(spec.particles, key === 'home' ? 38 : 30);
    }
    pruneDetached();
  }

  function attachPanorama(cardEl, opts = {}) {
    if (!cardEl || !enabled) return;
    const id = `pano-${activePanos.size + 1}-${Math.random().toString(36).slice(2, 7)}`;
    const gradeNum = Math.min(6, Math.max(1, Number(opts.gradeNum) || 4));
    const url = opts.imageUrl || `./images/town/pano-g${gradeNum}.jpg?v=80`;
    const cropX = Number(opts.cropX) || 0;
    const cropW = Number(opts.cropW) || PANO_W;
    const cropH = Number(opts.cropH) || PANO_H;

    const canvasGL = document.createElement('canvas');
    canvasGL.className = 'pano-living-canvas';
    const canvasFX = document.createElement('canvas');
    canvasFX.className = 'pano-fx-canvas';

    cardEl.insertBefore(canvasGL, cardEl.firstChild);
    const svg = cardEl.querySelector('svg');
    if (svg && svg.nextSibling) {
      cardEl.insertBefore(canvasFX, svg.nextSibling);
    } else {
      cardEl.appendChild(canvasFX);
    }

    const gradePreset = GRADE_PANO_PROPS[gradeNum] || GRADE_PANO_PROPS[1];
    loadImage(url);
    activePanos.set(id, {
      cardEl,
      canvasGL,
      ctxGL2d: canvasGL.getContext('2d'),
      canvasFX,
      ctxFX: canvasFX.getContext('2d'),
      url,
      gradeNum,
      uvRect: [cropX / PANO_W, 0, cropW / PANO_W, cropH / PANO_H],
      preset: gradePreset,
      particles: seedParticles(gradePreset.particles, 24),
      readyMarked: false
    });
  }

  function pruneDetached() {
    for (const [id, entry] of activePanos.entries()) {
      if (!entry.cardEl || !entry.cardEl.isConnected) {
        activePanos.delete(id);
      }
    }
  }

  function tick(now) {
    rafId = null;
    if (!enabled || isPageHidden) return;

    const dt = Math.min(0.06, Math.max(0.001, (now - lastFrameMs) / 1000));
    lastFrameMs = now;
    if (dt > 0) {
      fpsAvg = fpsAvg * 0.9 + (1 / dt) * 0.1;
    }
    const t = (now - startMs) / 1000;

    // 1) Draw full-viewport living backdrop
    if (currentBgSpec && bgCanvasGL) {
      const vw = Math.max(320, window.innerWidth || 1280);
      const vh = Math.max(240, window.innerHeight || 720);
      // Scale canvas reasonably for buttery 60fps on HiDPI displays
      const dpr = Math.min(1.35, window.devicePixelRatio || 1);
      const rw = Math.round(vw * dpr);
      const rh = Math.round(vh * dpr);
      const imgEntry = loadImage(currentBgSpec.url);
      if (bgPainter && imgEntry && imgEntry.ready) {
        const ok = bgPainter.draw(rw, rh, imgEntry, {
          time: t,
          bgPosX: currentBgSpec.bgPosX,
          bgPosY: currentBgSpec.bgPosY,
          wind: currentBgSpec.wind,
          water: currentBgSpec.water,
          sun: currentBgSpec.sun,
          aurora: currentBgSpec.aurora,
          lantern: currentBgSpec.lantern,
          isSplitHome: currentBgSpec.isSplitHome,
          darken: currentBgSpec.key === 'farm-page' ? 0.08 : 0.14
        });
        if (ok && !document.body.classList.contains('living-webgl-ready')) {
          document.body.classList.add('living-webgl-ready');
        }
      }
      renderViewportFx(vw, vh, t, dt, currentBgSpec);
    }

    // 2) Draw all visible Town Panorama live canvases via shared offscreen WebGL context
    pruneDetached();
    if (activePanos.size > 0 && sharedPanoPainter) {
      for (const entry of activePanos.values()) {
        const rect = entry.cardEl.getBoundingClientRect();
        if (rect.width < 20 || rect.height < 20 || rect.bottom < -40 || rect.top > (window.innerHeight || 900) + 40) {
          continue;
        }
        const cw = Math.min(1280, Math.max(320, Math.round(rect.width)));
        const ch = Math.min(640, Math.max(120, Math.round(rect.height)));
        const imgEntry = loadImage(entry.url);
        if (imgEntry && imgEntry.ready && entry.ctxGL2d) {
          const drawn = sharedPanoPainter.draw(cw, ch, imgEntry, {
            time: t,
            uvRect: entry.uvRect,
            bgPosX: 0.5,
            bgPosY: 0.5,
            wind: entry.preset.wind,
            water: entry.preset.water,
            sun: entry.preset.sun,
            aurora: entry.preset.aurora,
            lantern: entry.preset.lantern,
            isSplitHome: 0.0,
            darken: 0.0
          });
          if (drawn) {
            if (entry.canvasGL.width !== cw || entry.canvasGL.height !== ch) {
              entry.canvasGL.width = cw;
              entry.canvasGL.height = ch;
            }
            entry.ctxGL2d.drawImage(sharedPanoCanvasGL, 0, 0, cw, ch);
            if (!entry.readyMarked) {
              entry.readyMarked = true;
              entry.cardEl.classList.add('has-living-canvas');
            }
          }
        }
        if (entry.ctxFX) {
          if (entry.canvasFX.width !== cw || entry.canvasFX.height !== ch) {
            entry.canvasFX.width = cw;
            entry.canvasFX.height = ch;
          }
          entry.ctxFX.clearRect(0, 0, cw, ch);
          drawParticles(entry.ctxFX, cw, ch, t, dt, entry.particles, entry.preset.particles);
        }
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!enabled || isPageHidden || rafId !== null) return;
    lastFrameMs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function init() {
    if (started || REDUCED_MOTION || typeof document === 'undefined') return;
    started = true;
    bgCanvasGL = document.getElementById('living-bg-webgl');
    bgCanvasFX = document.getElementById('living-bg-fx');
    if (bgCanvasFX) bgCtxFX = bgCanvasFX.getContext('2d');
    if (bgCanvasGL) bgPainter = createWebGLPainter(bgCanvasGL);

    sharedPanoCanvasGL = document.createElement('canvas');
    sharedPanoPainter = createWebGLPainter(sharedPanoCanvasGL);

    const observer = new MutationObserver(() => sync());
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'data-battle-biome', 'data-alchemy-scene']
    });
    const appEl = document.getElementById('app');
    if (appEl) {
      observer.observe(appEl, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }

    document.addEventListener('visibilitychange', () => {
      isPageHidden = Boolean(document.hidden);
      if (isPageHidden) {
        stopLoop();
      } else {
        startLoop();
      }
    });

    sync();
    startLoop();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  return {
    init,
    sync,
    attachPanorama,
    pruneDetached,
    buildPanoramaPropsSvg,
    setEnabled(flag) {
      enabled = Boolean(flag) && !REDUCED_MOTION;
      if (enabled) {
        sync();
        startLoop();
      } else {
        stopLoop();
        document.body.classList.remove('living-webgl-ready');
      }
    },
    getDiagnostics() {
      return {
        enabled,
        webglBackdropReady: Boolean(bgPainter && document.body.classList.contains('living-webgl-ready')),
        webglPanoramaReady: Boolean(sharedPanoPainter),
        sceneKey: currentBgSpec ? currentBgSpec.key : null,
        activePanoramas: activePanos.size,
        fps: Math.round(fpsAvg)
      };
    }
  };
})();
