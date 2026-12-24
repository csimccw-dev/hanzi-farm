// v109 Physics-Accurate Multi-Layer 2.5D Living Scenery Engine (All 9 Game Scenes)
// Physically anchored static objects (sky, hills, barns, castle, walls, bookshelves, stone arches, furnace, rocks, crystals)
// remain 100% stationary with ZERO drift or scale jitter.
// Physically dynamic elements (clouds passing behind hills & outside conservatory/observatory windows, flapping doves,
// rooted swaying flora & hanging vines, blinking + head-turning grounded animals, stars, and glowing particles) animate naturally.
window.LivingScene = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PANO_W = 3888;
  const PANO_H = 768;
  const HOME_W = 1920;
  const HOME_H = 1080;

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
  let wfIdSeq = 0;

  const imageCache = new Map();

  let homeLayersWrap = null;
  const sceneStages = new Map(); // sceneKey -> { el, planes, clouds, animals, spriteCount, lastKey }
  let activeStageKey = null;
  let birdFrames = [];
  let bgCanvasFX = null;
  let bgCtxFX = null;
  let currentBgSpec = null;
  let bgParticles = [];

  const activePanos = new Map(); // id -> entry

  // ==================== COVER-CROP COORDINATE MAPPING ====================
  function mapCoverPoint(nx, ny, imgW, imgH, vw, vh, alignX = 0.5, alignY = 0.5) {
    const iw = imgW || HOME_W;
    const ih = imgH || HOME_H;
    const scale = Math.max(vw / iw, vh / ih);
    const drawnW = iw * scale;
    const drawnH = ih * scale;
    const offsetX = (vw - drawnW) * alignX;
    const offsetY = (vh - drawnH) * alignY;
    return {
      x: offsetX + nx * drawnW,
      y: offsetY + ny * drawnH,
      scale
    };
  }

  function loadImage(url) {
    if (!url) return null;
    if (imageCache.has(url)) return imageCache.get(url);
    const entry = { url, img: new Image(), ready: false, failed: false, w: 1376, h: 768 };
    entry.img.decoding = 'async';
    entry.img.onload = () => {
      entry.ready = true;
      entry.w = entry.img.naturalWidth || 1376;
      entry.h = entry.img.naturalHeight || 768;
    };
    entry.img.onerror = () => { entry.failed = true; };
    entry.img.src = url;
    imageCache.set(url, entry);
    return entry;
  }

  // ==================== VIEWPORT SCENE SPECIFICATIONS ====================
  // Coordinates calibrated against reference grids (1376x768) so zero static objects wobble or get covered.
  const VIEWPORT_SCENES = {
    home: {
      url: './images/grade/v107/home-sky.jpg?v=108',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: true,
      sunbeams: true,
      shootingStars: true,
      clouds: 0,
      birds: 4,
      particles: 'home-v107',
      particleCount: 92,
      butterflies: [
        { x: 0.165, y: 0.80, c1: '#FDE047', c2: '#F59E0B', speed: 1.05 },
        { x: 0.355, y: 0.77, c1: '#FBCFE8', c2: '#F472B6', speed: 0.92 }
      ],
      castleSparkles: [
        // Pure optical specular flares locked onto stationary crystal spires & foreground crystal clusters
        { x: 0.788, y: 0.395, r: 17, phase: 0.0, core: '#FFFFFF', glow: '253, 224, 71' },
        { x: 0.756, y: 0.448, r: 14, phase: 1.1, core: '#E0F2FE', glow: '56, 189, 248' },
        { x: 0.806, y: 0.468, r: 13, phase: 2.0, core: '#FFFFFF', glow: '125, 211, 252' },
        { x: 0.853, y: 0.500, r: 14, phase: 0.7, core: '#FEF9C3', glow: '251, 191, 36' },
        { x: 0.700, y: 0.535, r: 12, phase: 2.8, core: '#E0F2FE', glow: '147, 197, 253' },
        { x: 0.768, y: 0.515, r: 13, phase: 1.8, core: '#FFFFFF', glow: '196, 181, 253' },
        { x: 0.857, y: 0.902, r: 14, phase: 0.5, core: '#FEF9C3', glow: '125, 211, 252' },
        { x: 0.955, y: 0.888, r: 15, phase: 2.2, core: '#FFFFFF', glow: '96, 165, 250' }
      ],
      potionGlows: [
        // Pure optical luminescence on stationary crystal shrine pedestals
        { x: 0.698, y: 0.655, r: 34, phase: 0.4, glow: '96, 165, 250', rim: '#E0F2FE' },
        { x: 0.822, y: 0.640, r: 38, phase: 1.7, glow: '45, 212, 191', rim: '#CCFBF1' },
        { x: 0.903, y: 0.678, r: 34, phase: 2.9, glow: '251, 191, 36', rim: '#FEF3C7' }
      ],
      stars: [
        // Upper-right twilight starry sky
        { x: 0.625, y: 0.085, r: 10, phase: 0.2 },
        { x: 0.735, y: 0.095, r: 11, phase: 1.4 },
        { x: 0.868, y: 0.082, r: 11, phase: 2.5 },
        { x: 0.935, y: 0.165, r: 10, phase: 3.3 },
        { x: 0.695, y: 0.195, r: 9,  phase: 4.0 },
        { x: 0.905, y: 0.258, r: 9,  phase: 1.9 },
        { x: 0.580, y: 0.145, r: 8,  phase: 0.8 }
      ],
      lamps: [
        { x: 0.2181, y: 0.6132, r: 34, strength: 0.55 },
        { x: 0.2861, y: 0.6142, r: 34, strength: 0.55 },
        { x: 0.7520, y: 0.5780, r: 44, strength: 0.48 }
      ]
    },
    'farm-page': {
      url: './images/scenes/v109/farm-sky.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      sunbeams: true,
      clouds: 0,
      birds: 4,
      particles: 'petals',
      particleCount: 72,
      lamps: [
        { x: 0.7612, y: 0.4962, r: 46, strength: 0.64 }
      ],
      butterflies: [
        { x: 0.24, y: 0.78, c1: '#FDE047', c2: '#FB923C', speed: 1.05 },
        { x: 0.78, y: 0.75, c1: '#BAE6FD', c2: '#38BDF8', speed: 1.15 }
      ]
    },
    'alchemy-hub': {
      url: './images/scenes/v109/sanctuary-sky.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      clouds: 0,
      birds: 0,
      particles: 'alchemy-lamps',
      particleCount: 74,
      lamps: [
        { x: 0.1463, y: 0.1787, r: 96 },
        { x: 0.4834, y: 0.2695, r: 76 },
        { x: 0.9046, y: 0.1184, r: 102 }
      ],
      candles: [
        { x: 0.3032, y: 0.5019, s: 7.5 },
        { x: 0.6010, y: 0.4374, s: 10.5 },
        { x: 0.8024, y: 0.4204, s: 11.5 },
        { x: 0.4069, y: 0.6082, s: 7.5 },
        { x: 0.5445, y: 0.6097, s: 7.5 },
        { x: 0.7981, y: 0.6806, s: 13.0 },
        { x: 0.8887, y: 0.6506, s: 9.5 }
      ],
      potionGlows: [
        { x: 0.128, y: 0.270, r: 22, phase: 0.2, glow: '52, 211, 153', rim: '#A7F3D0' },
        { x: 0.258, y: 0.365, r: 22, phase: 1.4, glow: '56, 189, 248', rim: '#E0F2FE' },
        { x: 0.756, y: 0.768, r: 24, phase: 2.3, glow: '52, 211, 153', rim: '#A7F3D0' },
        { x: 0.825, y: 0.782, r: 22, phase: 3.1, glow: '251, 191, 36', rim: '#FEF3C7' },
        { x: 0.945, y: 0.675, r: 22, phase: 0.9, glow: '52, 211, 153', rim: '#D1FAE5' }
      ],
      stars: [
        // Visible outside the Gothic window
        { x: 0.675, y: 0.295, r: 7, phase: 0.4 },
        { x: 0.710, y: 0.365, r: 8, phase: 1.8 },
        { x: 0.665, y: 0.455, r: 7, phase: 2.9 }
      ]
    },
    'alchemy-idiom': {
      url: './images/scenes/v109/sanctuary-sky.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      clouds: 0,
      birds: 0,
      particles: 'magic-sparks',
      particleCount: 78,
      lamps: [
        { x: 0.1454, y: 0.2116, r: 92 },
        { x: 0.4276, y: 0.2955, r: 78 },
        { x: 0.8824, y: 0.1755, r: 96 }
      ],
      candles: [
        { x: 0.0571, y: 0.6939, s: 13.0 },
        { x: 0.1008, y: 0.7376, s: 11.5 },
        { x: 0.5777, y: 0.3882, s: 10.5 },
        { x: 0.8821, y: 0.3530, s: 11.0 },
        { x: 0.9437, y: 0.7638, s: 12.5 }
      ],
      fireplaces: [
        { x1: 0.174, y1: 0.562, x2: 0.285, y2: 0.742, isMain: true, sparkCount: 15, lightR: 210 }
      ],
      potionGlows: [
        // Soft stationary luminescence on the 4 magical pet eggs in their warming nests
        { x: 0.496, y: 0.708, r: 44, phase: 0.3, glow: '56, 189, 248', rim: '#E0F2FE' },
        { x: 0.628, y: 0.680, r: 42, phase: 1.4, glow: '251, 146, 60', rim: '#FEF3C7' },
        { x: 0.731, y: 0.768, r: 44, phase: 2.5, glow: '52, 211, 153', rim: '#D1FAE5' },
        { x: 0.850, y: 0.720, r: 46, phase: 3.4, glow: '192, 132, 252', rim: '#F3E8FF' }
      ],
      stars: [
        { x: 0.720, y: 0.235, r: 8, phase: 0.3 },
        { x: 0.765, y: 0.320, r: 9, phase: 1.5 },
        { x: 0.705, y: 0.420, r: 7, phase: 2.8 },
        { x: 0.755, y: 0.505, r: 8, phase: 3.6 }
      ]
    },
    'alchemy-pets': {
      url: './images/scenes/v109/sanctuary-sky.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      shootingStars: true,
      clouds: 0,
      birds: 0,
      particles: 'magic-sparks',
      particleCount: 74,
      lamps: [
        { x: 0.0609, y: 0.4021, r: 84 },
        { x: 0.2012, y: 0.4523, r: 66 },
        { x: 0.2763, y: 0.3977, r: 74 },
        { x: 0.7235, y: 0.3981, r: 74 },
        { x: 0.7984, y: 0.4532, r: 66 },
        { x: 0.9405, y: 0.4023, r: 84 }
      ],
      castleSparkles: [
        { x: 0.068, y: 0.520, r: 12, phase: 0.5, core: '#E0F2FE', glow: '96, 165, 250' },
        { x: 0.934, y: 0.515, r: 12, phase: 1.7, core: '#FEF9C3', glow: '125, 211, 252' }
      ],
      stars: [
        // Twinkling stars seen outside the 3 arched conservatory windows
        { x: 0.345, y: 0.455, r: 7, phase: 0.3 },
        { x: 0.500, y: 0.425, r: 8, phase: 1.5 },
        { x: 0.655, y: 0.460, r: 7, phase: 2.7 },
        { x: 0.502, y: 0.215, r: 7, phase: 3.4 }
      ]
    },
    'alchemy-potion': {
      url: './images/scenes/v109/alchemy-potion-hd.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      sunbeams: true,
      clouds: 0,
      birds: 0,
      particles: 'potion-motes',
      particleCount: 82,
      windowClouds: [
        { x1: 0.273, y1: 0.270, x2: 0.354, y2: 0.568, speed: 0.016, seed: 0.4 },
        { x1: 0.650, y1: 0.272, x2: 0.731, y2: 0.568, speed: 0.016, seed: 2.1 }
      ],
      lamps: [],
      candles: [
        { x: 0.1391, y: 0.4070, s: 10.5 },
        { x: 0.1562, y: 0.4252, s: 8.5 },
        { x: 0.8342, y: 0.4200, s: 9.0 },
        { x: 0.8476, y: 0.4016, s: 10.5 },
        { x: 0.8285, y: 0.5327, s: 8.5 },
        { x: 0.8425, y: 0.5211, s: 10.0 },
        { x: 0.5848, y: 0.6164, s: 10.5, isBurner: true },
        { x: 0.6638, y: 0.6513, s: 11.5, isStove: true },
        { x: 0.7145, y: 0.6468, s: 11.5, isStove: true }
      ],
      potionGlows: [
        { x: 0.095, y: 0.415, r: 28, phase: 0.4, glow: '52, 211, 153', rim: '#A7F3D0' },
        { x: 0.605, y: 0.520, r: 30, phase: 1.6, glow: '251, 191, 36', rim: '#FEF3C7' },
        { x: 0.720, y: 0.575, r: 28, phase: 2.7, glow: '56, 189, 248', rim: '#E0F2FE' },
        { x: 0.895, y: 0.560, r: 28, phase: 3.5, glow: '244, 114, 182', rim: '#FCE7F3' }
      ]
    },
    'alchemy-ore': {
      url: './images/scenes/v109/alchemy-ore-hd.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      clouds: 0,
      birds: 0,
      particles: 'forge-embers',
      particleCount: 84,
      lamps: [
        { x: 0.1799, y: 0.4549, r: 72 },
        { x: 0.3080, y: 0.4598, r: 68 },
        { x: 0.4303, y: 0.5135, r: 72 },
        { x: 0.6852, y: 0.5036, r: 58 }
      ],
      fireplaces: [
        { x1: 0.203, y1: 0.514, x2: 0.266, y2: 0.598, isMain: true, sparkCount: 16, lightR: 215 },
        { x1: 0.218, y1: 0.648, x2: 0.262, y2: 0.688, isMain: false, sparkCount: 5, lightR: 92 }
      ],
      castleSparkles: [
        // Pure specular glints locked onto stationary cave & minecart crystals
        { x: 0.105, y: 0.855, r: 14, phase: 0.3, core: '#E0F2FE', glow: '96, 165, 250' },
        { x: 0.525, y: 0.175, r: 13, phase: 1.2, core: '#FFFFFF', glow: '125, 211, 252' },
        { x: 0.535, y: 0.720, r: 13, phase: 2.1, core: '#E0F2FE', glow: '56, 189, 248' },
        { x: 0.665, y: 0.705, r: 12, phase: 2.9, core: '#FEF9C3', glow: '52, 211, 153' },
        { x: 0.905, y: 0.745, r: 14, phase: 1.6, core: '#FEF3C7', glow: '251, 191, 36' },
        { x: 0.875, y: 0.155, r: 13, phase: 3.4, core: '#D1FAE5', glow: '52, 211, 153' }
      ]
    },
    'alchemy-fusion': {
      url: './images/scenes/v109/sanctuary-sky.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      shootingStars: true,
      clouds: 0,
      birds: 0,
      particles: 'magic-sparks',
      particleCount: 84,
      lamps: [
        { x: 0.1330, y: 0.2964, r: 84 },
        { x: 0.2570, y: 0.4134, r: 68 },
        { x: 0.7423, y: 0.4141, r: 68 },
        { x: 0.8670, y: 0.2954, r: 84 },
        { x: 0.1683, y: 0.8514, r: 64 },
        { x: 0.4344, y: 0.7468, r: 46 }
      ],
      candles: [
        { x: 0.1617, y: 0.5296, s: 9.5 },
        { x: 0.8378, y: 0.5305, s: 9.5 },
        { x: 0.0507, y: 0.7046, s: 12.0 },
        { x: 0.0683, y: 0.7275, s: 11.0 },
        { x: 0.0838, y: 0.7904, s: 9.5 },
        { x: 0.1191, y: 0.9031, s: 11.0 },
        { x: 0.1318, y: 0.9160, s: 9.5 },
        { x: 0.8699, y: 0.8818, s: 11.0 },
        { x: 0.8780, y: 0.9000, s: 8.5 },
        { x: 0.8848, y: 0.8825, s: 10.5 },
        { x: 0.9158, y: 0.7946, s: 10.5 }
      ],
      stars: [
        // Sparkling constellation stars through the glass dome & arches
        { x: 0.365, y: 0.165, r: 9,  phase: 0.4 },
        { x: 0.500, y: 0.135, r: 11, phase: 1.3 },
        { x: 0.635, y: 0.165, r: 9,  phase: 2.2 },
        { x: 0.375, y: 0.515, r: 8,  phase: 2.9 },
        { x: 0.500, y: 0.495, r: 9,  phase: 0.9 },
        { x: 0.625, y: 0.515, r: 8,  phase: 3.6 }
      ]
    },
    'battle-forest': {
      url: './images/scenes/v109/battle-forest-hd.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      sunbeams: true,
      clouds: 0,
      birds: 0,
      particles: 'forest-fireflies',
      particleCount: 80,
      butterflies: [
        { x: 0.26, y: 0.66, c1: '#A7F3D0', c2: '#34D399', speed: 0.95 },
        { x: 0.72, y: 0.62, c1: '#FEF08A', c2: '#F59E0B', speed: 1.08 }
      ]
    },
    'battle-meadow': {
      url: './images/scenes/v109/farm-sky.jpg?v=109',
      imgW: 1920,
      imgH: 1080,
      layeredHome: true,
      bgPosX: 0.5, bgPosY: 0.5,
      isSplitHome: false,
      sunbeams: true,
      clouds: 0,
      birds: 4,
      particles: 'meadow-seeds',
      particleCount: 74,
      butterflies: [
        { x: 0.22, y: 0.74, c1: '#FDE047', c2: '#F59E0B', speed: 1.1 },
        { x: 0.78, y: 0.72, c1: '#FBCFE8', c2: '#EC4899', speed: 0.92 }
      ]
    }
  };

  const GRADE_PANO_PROPS = {
    1: { clouds: 5, particles: 'meadow-petals', particleCount: 52, fxMode: 'day' },
    2: { clouds: 4, particles: 'sea-bubbles', particleCount: 48, fxMode: 'coast' },
    3: { clouds: 0, particles: 'forest-spores', particleCount: 54, fxMode: 'forest' },
    4: { clouds: 0, particles: 'snow-aurora', particleCount: 56, fxMode: 'winter' },
    5: { clouds: 5, particles: 'sky-petals', particleCount: 52, fxMode: 'sky' },
    6: { clouds: 0, particles: 'star-motes', particleCount: 56, fxMode: 'night' }
  };

  // ==================== PARTICLE SEEDING ====================
  function seedParticles(kind, count = 64) {
    const scale = isPhoneCompact() ? 0.38 : (isLightweightHost() ? 0.55 : 1);
    const effectiveCount = isPhoneCompact()
      ? Math.max(12, Math.round(count * scale))
      : (isLightweightHost() ? Math.max(16, Math.round(count * scale)) : count);
    const out = [];
    for (let i = 0; i < effectiveCount; i += 1) {
      out.push({
        x: Math.random(),
        y: Math.random(),
        size: 1.9 + Math.random() * 4.0,
        vx: (Math.random() * 0.022 + 0.006) * (kind === 'snow-aurora' ? (Math.random() > 0.5 ? 0.65 : -0.65) : (Math.random() > 0.25 ? 1 : -0.4)),
        vy: kind === 'snow-aurora'
          ? (0.018 + Math.random() * 0.028)
          : (kind === 'potion-motes' || kind === 'forge-embers' || kind === 'magic-sparks' || kind === 'alchemy-lamps' || kind === 'sea-bubbles'
            ? -(0.013 + Math.random() * 0.024)
            : (kind === 'forest-fireflies' || kind === 'home-mixed' || kind === 'home-v107'
              ? (Math.random() - 0.5) * 0.015
              : (0.004 + Math.random() * 0.014))),
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 1.6,
        hue: Math.random()
      });
    }
    return out;
  }

  // ==================== SOFT PAINTERLY CANVAS2D FX PRIMITIVES ====================
  // Multi-puff radial gradients produce watercolor clouds with zero hard geometric oval outlines.
  function drawSoftCloud(ctx, cx, cy, scale, alpha, tintRgb = '255, 253, 246') {
    const puffs = [
      { ox: 0, oy: 0, rx: 56, ry: 26, a: 1.0 },
      { ox: -38, oy: 7, rx: 40, ry: 20, a: 0.85 },
      { ox: 42, oy: 8, rx: 42, ry: 21, a: 0.85 },
      { ox: -16, oy: -10, rx: 38, ry: 20, a: 0.78 },
      { ox: 20, oy: -8, rx: 34, ry: 18, a: 0.75 },
      { ox: -66, oy: 13, rx: 28, ry: 14, a: 0.55 },
      { ox: 68, oy: 14, rx: 28, ry: 14, a: 0.55 }
    ];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    for (let i = 0; i < puffs.length; i += 1) {
      const p = puffs[i];
      const maxR = Math.max(p.rx, p.ry);
      ctx.save();
      ctx.translate(p.ox, p.oy);
      ctx.scale(1, p.ry / maxR);
      const grad = ctx.createRadialGradient(0, -maxR * 0.12, maxR * 0.08, 0, 0, maxR);
      grad.addColorStop(0, `rgba(${tintRgb}, ${(alpha * p.a).toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(${tintRgb}, ${(alpha * p.a * 0.52).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${tintRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, maxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSparkleStar(ctx, x, y, r, phase, t, coreColor = '#FFFFFF', glowRgb = '196, 181, 253') {
    const wave = 0.5 + 0.5 * Math.sin(t * 2.8 + phase);
    const burst = Math.pow(wave, 2.2);
    const radius = r * (0.55 + 0.65 * burst);
    const alpha = 0.28 + 0.72 * burst;
    const rot = Math.sin(t * 0.9 + phase) * 0.22;

    ctx.save();
    ctx.translate(x, y);

    // Outer soft halo
    const halo = ctx.createRadialGradient(0, 0, 0.5, 0, 0, radius * 2.1);
    halo.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(3)})`);
    halo.addColorStop(0.35, `rgba(${glowRgb}, ${(alpha * 0.48).toFixed(3)})`);
    halo.addColorStop(1, `rgba(${glowRgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Crisp 4-point star flare
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    const wMinor = Math.max(1.1, radius * 0.17);
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(wMinor * 0.6, -wMinor * 0.6, radius, 0);
    ctx.quadraticCurveTo(wMinor * 0.6, wMinor * 0.6, 0, radius);
    ctx.quadraticCurveTo(-wMinor * 0.6, wMinor * 0.6, -radius, 0);
    ctx.quadraticCurveTo(-wMinor * 0.6, -wMinor * 0.6, 0, -radius);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPotionBottleSparkle(ctx, x, y, baseR, phase, t, glowRgb, rimColor) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.3 + phase);
    const radius = baseR * (0.85 + 0.28 * pulse);
    ctx.save();
    const grad = ctx.createRadialGradient(x, y, 2, x, y, radius);
    grad.addColorStop(0, `rgba(255, 255, 255, ${(0.22 + 0.24 * pulse).toFixed(3)})`);
    grad.addColorStop(0.45, `rgba(${glowRgb}, ${(0.28 + 0.28 * pulse).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${glowRgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Specular twinkle glints on bottle shoulder and flask glow
    drawSparkleStar(ctx, x - baseR * 0.22, y - baseR * 0.25, 7.5, phase + 0.6, t * 1.15, rimColor, glowRgb);
    if (pulse > 0.6) {
      drawSparkleStar(ctx, x + baseR * 0.26, y + baseR * 0.14, 5.5, phase + 2.3, t * 1.25, '#FFFFFF', glowRgb);
    }
  }

  function drawGrassPatchTuft(ctx, bx, by, scale, color, t, seed) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    const blades = [
      { dx: -9, h: 17, lean: -6, w: 3.2, lag: 0.0 },
      { dx: -3, h: 24, lean: -1, w: 3.6, lag: 0.4 },
      { dx: 3, h: 21, lean: 4, w: 3.4, lag: 0.8 },
      { dx: 9, h: 15, lean: 8, w: 3.0, lag: 1.2 }
    ];
    for (let i = 0; i < blades.length; i += 1) {
      const b = blades[i];
      const sway = Math.sin(t * 2.3 + seed + b.lag + Math.sin(t * 0.85 + seed) * 0.6) * (4.2 + b.h * 0.14);
      ctx.globalAlpha = 0.72 - (i % 2) * 0.12;
      ctx.beginPath();
      ctx.moveTo(b.dx - b.w * 0.5, 2);
      ctx.quadraticCurveTo(b.dx + (b.lean + sway) * 0.45, -b.h * 0.55, b.dx + b.lean + sway, -b.h);
      ctx.quadraticCurveTo(b.dx + (b.lean + sway) * 0.45 + b.w * 0.65, -b.h * 0.5, b.dx + b.w * 0.5, 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCanopyLeafCluster(ctx, x, y, r, color, t, seed) {
    const dx = Math.sin(t * 1.45 + seed) * 5.5;
    const dy = Math.cos(t * 1.15 + seed * 1.3) * 3.0;
    const rot = Math.sin(t * 1.6 + seed) * 0.08;
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate(rot);
    const grad = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.1, 0, 0, r);
    grad.addColorStop(0, color);
    grad.addColorStop(0.75, color);
    grad.addColorStop(1, 'rgba(63, 125, 48, 0)');
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCanvasButterfly(ctx, bx, by, c1, c2, t, speed, phase) {
    const ox = Math.sin(t * 0.75 * speed + phase) * 26;
    const oy = Math.cos(t * 1.15 * speed + phase * 1.4) * 14 + Math.sin(t * 2.4 + phase) * 4;
    const flap = Math.abs(Math.sin(t * 8.5 * speed + phase));
    const wingW = 3.2 + 5.0 * flap;
    ctx.save();
    ctx.translate(bx + ox, by + oy);
    ctx.rotate(Math.sin(t * 0.8 + phase) * 0.35);
    ctx.fillStyle = c1;
    ctx.strokeStyle = c2;
    ctx.lineWidth = 0.9;
    ctx.globalAlpha = 0.88;
    // Left wing
    ctx.beginPath();
    ctx.ellipse(-wingW * 0.55, -1, wingW * 0.62, 4.2, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Right wing
    ctx.beginPath();
    ctx.ellipse(wingW * 0.55, -1, wingW * 0.62, 4.2, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Cached offscreen radial-glow sprites eliminate hundreds of per-frame createRadialGradient allocations
  const glowStampCache = new Map();
  function getGlowStamp(rgb, coreHex = '#FFFFFF', midStop = 0.35, midAlpha = 0.78) {
    const key = `${rgb}|${coreHex}|${midStop}|${midAlpha}`;
    if (glowStampCache.has(key)) return glowStampCache.get(key);
    const sz = 48;
    const c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    const gctx = c.getContext('2d');
    const half = sz * 0.5;
    const grad = gctx.createRadialGradient(half, half, 0.5, half, half, half);
    grad.addColorStop(0, coreHex);
    grad.addColorStop(midStop, `rgba(${rgb}, ${midAlpha})`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, sz, sz);
    glowStampCache.set(key, c);
    return c;
  }

  function drawParticles(ctx, w, h, t, dt, list, kind) {
    if (!list || list.length === 0) return;
    ctx.save();
    for (let idx = 0; idx < list.length; idx += 1) {
      const p = list[idx];
      p.x += p.vx * dt;
      p.y += p.vy * dt + Math.sin(t * 1.4 + p.phase) * 0.004 * dt;
      p.rot += p.vRot * dt;
      if (p.x > 1.04) p.x = -0.04;
      if (p.x < -0.04) p.x = 1.04;
      if (p.y > 1.04) p.y = -0.04;
      if (p.y < -0.04) p.y = 1.04;

      const px = p.x * w;
      const py = p.y * h;
      const pulse = 0.42 + 0.58 * Math.sin(t * 2.4 + p.phase);

      if (kind === 'snow-aurora') {
        ctx.globalAlpha = 0.48 + 0.42 * pulse;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.62, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'sea-bubbles') {
        ctx.globalAlpha = 0.42 + 0.34 * pulse;
        ctx.strokeStyle = 'rgba(255,255,255,0.88)';
        ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 1.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (kind === 'petals' || kind === 'meadow-petals' || kind === 'sky-petals') {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.65 * (0.6 + 0.4 * pulse);
        ctx.fillStyle = p.hue > 0.55 ? '#FBCFE8' : (p.hue > 0.25 ? '#FFFBEB' : '#FDE68A');
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.1, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (
        kind === 'forest-fireflies' || kind === 'forest-spores' || kind === 'star-motes'
        || kind === 'magic-sparks' || kind === 'alchemy-lamps' || kind === 'forge-embers' || kind === 'potion-motes'
      ) {
        const isWarm = kind === 'forest-fireflies' || kind === 'forge-embers' || kind === 'star-motes' || (kind === 'alchemy-lamps' && p.hue > 0.5);
        const glowColor = isWarm
          ? (p.hue > 0.38 ? '253, 224, 71' : '251, 146, 60')
          : (kind === 'potion-motes' || kind === 'alchemy-lamps'
            ? (p.hue > 0.25 ? '192, 132, 252' : '52, 211, 153')
            : '167, 243, 208');
        ctx.globalAlpha = 0.30 + 0.66 * pulse;
        const rGlow = p.size * 2.5;
        const stamp = getGlowStamp(glowColor, 'rgba(255,255,255,0.96)', 0.35, 0.74);
        ctx.drawImage(stamp, px - rGlow, py - rGlow, rGlow * 2, rGlow * 2);
      } else if (kind === 'home-v107') {
        // Bioluminescent multi-depth fireflies + drifting sunlit meadow petals
        const isPetal = p.x < 0.46 && p.hue < 0.28;
        if (isPetal) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.rot);
          ctx.globalAlpha = 0.72 * (0.55 + 0.45 * pulse);
          ctx.fillStyle = p.hue < 0.12 ? '#FFFBEB' : (p.hue < 0.20 ? '#FDE68A' : '#FBCFE8');
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.15, p.size * 0.54, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Real firefly glow curve with subtle afterglow trail
          const flashWave = Math.pow(0.5 + 0.5 * Math.sin(t * 2.1 + p.phase), 1.85);
          const alpha = 0.22 + 0.78 * flashWave;
          const isTwilight = p.x > 0.50;
          const rgb = isTwilight
            ? (idx % 3 === 0 ? '125, 211, 252' : (idx % 2 === 0 ? '167, 139, 250' : '253, 224, 71'))
            : (idx % 3 === 0 ? '253, 224, 71' : (idx % 2 === 0 ? '110, 231, 183' : '254, 240, 138'));
          // Soft trailing afterglow
          const tx = px - p.vx * w * 1.1;
          const ty = py - p.vy * h * 1.1;
          ctx.globalAlpha = alpha * 0.32;
          ctx.strokeStyle = `rgba(${rgb}, 0.75)`;
          ctx.lineWidth = Math.max(1.2, p.size * 0.45);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(px, py);
          ctx.stroke();

          ctx.globalAlpha = alpha;
          const rad = p.size * (2.6 + flashWave * 1.1);
          const fStamp = getGlowStamp(rgb, '#FFFFFF', 0.28, 0.92);
          ctx.drawImage(fStamp, px - rad, py - rad, rad * 2, rad * 2);
        }
      } else if (kind === 'home-mixed') {
        const isRight = p.x > 0.50;
        ctx.globalAlpha = 0.36 + 0.62 * pulse;
        if (isRight) {
          const rRgb = idx % 3 === 0 ? '250, 204, 21' : (idx % 2 === 0 ? '167, 139, 250' : '125, 211, 252');
          const rRad = p.size * 2.5;
          const rStamp = getGlowStamp(rRgb, '#FFFFFF', 0.38, 0.84);
          ctx.drawImage(rStamp, px - rRad, py - rRad, rRad * 2, rRad * 2);
        } else {
          // Warm glowing sunlight pollen motes over left meadow
          const lRad = p.size * 2.1;
          const lStamp = getGlowStamp('254, 240, 138', '#FFFDF0', 0.42, 0.72);
          ctx.drawImage(lStamp, px - lRad, py - lRad, lRad * 2, lRad * 2);
        }
      } else {
        // meadow-seeds / sunlit dust motes
        ctx.globalAlpha = 0.45 + 0.48 * pulse;
        const mRad = p.size * 2.1;
        const mStamp = getGlowStamp('254, 240, 138', '#FFFDF5', 0.45, 0.68);
        ctx.drawImage(mStamp, px - mRad, py - mRad, mRad * 2, mRad * 2);
      }
    }
    ctx.restore();
  }

  function sampleLampFlicker(t, seed) {
    const w1 = Math.sin(t * 2.3 + seed * 1.7);
    const w2 = Math.sin(t * 7.1 + seed * 3.1);
    const w3 = Math.sin(t * 15.7 + seed * 5.3) * Math.sin(t * 4.3 + seed);
    return 0.96 + 0.065 * w1 + 0.048 * w2 + 0.032 * w3;
  }

  function drawWindowStainedGlassClouds(ctx, win, pt, t) {
    const pTL = pt(win.x1, win.y1);
    const pBR = pt(win.x2, win.y2);
    const x1 = pTL.x;
    const y1 = pTL.y;
    const x2 = pBR.x;
    const y2 = pBR.y;
    const w = x2 - x1;
    const h = y2 - y1;
    if (w < 8 || h < 8) return;
    const cx = (x1 + x2) * 0.5;
    const springY = y1 + h * 0.37;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y2);
    ctx.lineTo(x1, springY);
    ctx.quadraticCurveTo(x1, y1 + h * 0.12, cx, y1);
    ctx.quadraticCurveTo(x2, y1 + h * 0.12, x2, springY);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.clip();

    // Subtle passing cloud-shadow veil between sunlit cloud banks
    const veilSpan = w * 2.1;
    const veilX = x1 - w * 0.55 + ((t * (win.speed || 0.016) * w * 6.5 + (win.seed || 0) * 47) % veilSpan);
    ctx.globalCompositeOperation = 'multiply';
    const sg = ctx.createRadialGradient(veilX, y1 + h * 0.48, w * 0.08, veilX, y1 + h * 0.48, w * 0.65);
    sg.addColorStop(0, 'rgba(148, 163, 184, 0.14)');
    sg.addColorStop(1, 'rgba(148, 163, 184, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x1 - 4, y1 - 4, w + 8, h + 8);

    // 3 staggered puffy drifting sunlit clouds clipped tightly inside the gothic panes
    ctx.globalCompositeOperation = 'screen';
    const travel = w * 2.1;
    for (let c = 0; c < 3; c += 1) {
      const spd = (win.speed || 0.016) * w * (4.8 + c * 1.15);
      const px = x1 - w * 0.55 + ((t * spd + c * (travel / 3) + (win.seed || 0) * 31) % travel);
      const py = y1 + h * (0.28 + c * 0.22) + Math.sin(t * 0.6 + c * 1.7 + (win.seed || 0)) * (h * 0.015);
      const puffs = [
        { dx: -w * 0.18, dy: h * 0.015, r: w * 0.24 },
        { dx: 0,         dy: -h * 0.02, r: w * 0.30 },
        { dx: w * 0.19,  dy: h * 0.015, r: w * 0.22 }
      ];
      for (let k = 0; k < puffs.length; k += 1) {
        const pf = puffs[k];
        const cg = ctx.createRadialGradient(px + pf.dx, py + pf.dy, 2, px + pf.dx, py + pf.dy, pf.r);
        cg.addColorStop(0, 'rgba(255, 253, 240, 0.34)');
        cg.addColorStop(0.55, 'rgba(241, 245, 249, 0.16)');
        cg.addColorStop(1, 'rgba(255, 253, 240, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(px + pf.dx, py + pf.dy, pf.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawFlickeringLamp(ctx, lp, pt, t, idx) {
    const p = pt(lp.x, lp.y);
    const flick = sampleLampFlicker(t, idx * 2.13 + lp.x * 11);
    const strength = lp.strength != null ? lp.strength : 1.0;
    const rad = lp.r * Math.min(1.25, p.scale) * (0.93 + 0.10 * (flick - 0.85));

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Outer warm ambient spill (cached glow stamp instead of per-frame radial gradient)
    ctx.globalAlpha = Math.min(0.85, 0.38 * strength * flick);
    const outerStamp = getGlowStamp('251, 191, 36', '#FFF1B2', 0.45, 0.46);
    ctx.drawImage(outerStamp, p.x - rad, p.y - rad, rad * 2, rad * 2);

    // Inner lantern filament/flame shimmer core
    const ix = p.x + Math.sin(t * 9.5 + idx) * 0.7;
    const iy = p.y + Math.cos(t * 11.3 + idx) * 0.6;
    const innerR = Math.max(4, rad * 0.25);
    ctx.globalAlpha = Math.min(0.95, 0.65 * strength * flick);
    const innerStamp = getGlowStamp('253, 224, 71', '#FFFCE8', 0.55, 0.44);
    ctx.drawImage(innerStamp, ix - innerR, iy - innerR, innerR * 2, innerR * 2);
    ctx.restore();
  }

  function drawCandleFlame(ctx, cd, pt, t, idx) {
    const p = pt(cd.x, cd.y);
    const scale = Math.min(1.3, p.scale);
    const sz = (cd.s || 10) * scale;
    const seed = idx * 3.17 + cd.x * 17;
    const flick = 0.88 + 0.11 * Math.sin(t * 8.4 + seed)
      + 0.08 * Math.sin(t * 17.9 + seed * 1.7)
      + 0.05 * Math.sin(t * 27.3 + seed * 2.9);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (cd.isStove) {
      // Glowing pulsing cauldron stove ember bed + compact upward licking tongues
      const haloR = sz * 4.4 * (0.92 + 0.10 * flick);
      const hg = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, haloR);
      hg.addColorStop(0, `rgba(255, 196, 86, ${(0.34 * flick).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(249, 115, 22, ${(0.14 * flick).toFixed(3)})`);
      hg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2);
      ctx.fill();

      const bedGrad = ctx.createRadialGradient(p.x, p.y + sz * 0.15, 1, p.x, p.y + sz * 0.15, sz * 1.45);
      bedGrad.addColorStop(0, `rgba(253, 224, 71, ${(0.85 * flick).toFixed(3)})`);
      bedGrad.addColorStop(0.55, `rgba(249, 115, 22, ${(0.72 * flick).toFixed(3)})`);
      bedGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = bedGrad;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + sz * 0.15, sz * 1.35, sz * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let k = -1; k <= 1; k += 1) {
        const lx = p.x + k * sz * 0.52;
        const by = p.y + sz * 0.20;
        const tf = 0.85 + 0.25 * Math.sin(t * (11.5 + k * 2.1) + seed + k);
        const fh = sz * 0.92 * tf;
        const fw = sz * 0.28;
        const sw = Math.sin(t * 9.8 + seed + k * 1.4) * sz * 0.22;
        const lg = ctx.createLinearGradient(lx, by, lx + sw, by - fh);
        lg.addColorStop(0, 'rgba(249, 115, 22, 0.86)');
        lg.addColorStop(0.55, 'rgba(251, 191, 36, 0.92)');
        lg.addColorStop(1, 'rgba(254, 240, 138, 0.96)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(lx, by);
        ctx.bezierCurveTo(lx - fw, by - fh * 0.35, lx - fw * 0.45 + sw * 0.5, by - fh * 0.78, lx + sw, by - fh);
        ctx.bezierCurveTo(lx + fw * 0.45 + sw * 0.5, by - fh * 0.78, lx + fw, by - fh * 0.35, lx, by);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Layer 1: Local dancing candlelight halo (cached glow stamp)
    const haloR = sz * 5.2 * (0.92 + 0.12 * (flick - 0.88));
    ctx.globalAlpha = Math.min(0.65, 0.34 * flick);
    const candleStamp = getGlowStamp('245, 158, 11', '#FFD666', 0.5, 0.42);
    ctx.drawImage(candleStamp, p.x - haloR, p.y - haloR, haloR * 2, haloR * 2);
    ctx.globalAlpha = 1;

    // Layer 2: Animated teardrop outer flame pinned at candle wick
    const by = p.y + sz * 0.42;
    const fh = sz * (1.28 + 0.28 * (flick - 0.88) + 0.14 * flick);
    const fw = sz * (0.36 + 0.05 * Math.sin(t * 11.2 + seed));
    const sway = (Math.sin(t * 7.6 + seed) * 0.6 + Math.sin(t * 16.4 + seed * 2.1) * 0.4) * sz * 0.24;
    const outerGrad = ctx.createLinearGradient(p.x, by, p.x + sway, by - fh);
    outerGrad.addColorStop(0, cd.isBurner ? 'rgba(249, 115, 22, 0.86)' : 'rgba(255, 115, 20, 0.82)');
    outerGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.90)');
    outerGrad.addColorStop(1, 'rgba(254, 240, 138, 0.95)');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.moveTo(p.x, by);
    ctx.bezierCurveTo(p.x - fw, by - fh * 0.34, p.x - fw * 0.55 + sway * 0.45, by - fh * 0.76, p.x + sway, by - fh);
    ctx.bezierCurveTo(p.x + fw * 0.55 + sway * 0.45, by - fh * 0.76, p.x + fw, by - fh * 0.34, p.x, by);
    ctx.fill();

    // Layer 3: Incandescent inner white-gold flame heart
    const ch = fh * 0.62;
    const cw = fw * 0.54;
    const cSway = sway * 0.65;
    const cBy = by - sz * 0.08;
    const coreGrad = ctx.createLinearGradient(p.x, cBy, p.x + cSway, cBy - ch);
    coreGrad.addColorStop(0, '#FFFBEB');
    coreGrad.addColorStop(1, 'rgba(254, 249, 195, 0.92)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(p.x, cBy);
    ctx.bezierCurveTo(p.x - cw, cBy - ch * 0.35, p.x - cw * 0.5 + cSway * 0.4, cBy - ch * 0.78, p.x + cSway, cBy - ch);
    ctx.bezierCurveTo(p.x + cw * 0.5 + cSway * 0.4, cBy - ch * 0.78, p.x + cw, cBy - ch * 0.35, p.x, cBy);
    ctx.fill();
    ctx.restore();
  }

  function drawFireplaceFire(ctx, fp, pt, t, idx) {
    const pTL = pt(fp.x1, fp.y1);
    const pBR = pt(fp.x2, fp.y2);
    const x1 = pTL.x;
    const y1 = pTL.y;
    const x2 = pBR.x;
    const y2 = pBR.y;
    const w = x2 - x1;
    const h = y2 - y1;
    if (w < 8 || h < 8) return;
    const cx = (x1 + x2) * 0.5;
    const scale = pTL.scale;

    const firePower = 0.88 + 0.11 * Math.sin(t * 5.8 + idx)
      + 0.08 * Math.sin(t * 13.7 + idx * 2.3)
      + 0.06 * Math.sin(t * 22.4 + idx * 3.1);

    // Pass 1: Unclipped ambient firelight spill onto masonry, anvil, and hearth floor
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const spillX = cx;
    const spillY = y2 - h * 0.28;
    const spillR = (fp.lightR || 200) * Math.min(1.25, scale) * (0.92 + 0.12 * (firePower - 0.88));
    const spillGrad = ctx.createRadialGradient(spillX, spillY, Math.max(4, w * 0.12), spillX, spillY, spillR);
    spillGrad.addColorStop(0, `rgba(255, 168, 52, ${(0.34 * firePower).toFixed(3)})`);
    spillGrad.addColorStop(0.45, `rgba(234, 88, 12, ${(0.16 * firePower).toFixed(3)})`);
    spillGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
    ctx.fillStyle = spillGrad;
    ctx.beginPath();
    ctx.arc(spillX, spillY, spillR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pass 2: Clipped semicircular firebox arch interior
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y2);
    ctx.lineTo(x1, y1 + h * 0.45);
    ctx.quadraticCurveTo(x1, y1, cx, y1);
    ctx.quadraticCurveTo(x2, y1, x2, y1 + h * 0.45);
    ctx.lineTo(x2, y2);
    ctx.closePath();
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';

    // Sub-layer 2a: Glowing burning firewood & charcoal ember bed
    const bedY = y2 - h * 0.10;
    const bedGrad = ctx.createRadialGradient(cx, bedY, w * 0.06, cx, bedY, w * 0.50);
    bedGrad.addColorStop(0, `rgba(253, 224, 71, ${(0.72 * firePower).toFixed(3)})`);
    bedGrad.addColorStop(0.45, `rgba(249, 115, 22, ${(0.64 * firePower).toFixed(3)})`);
    bedGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = bedGrad;
    ctx.beginPath();
    ctx.ellipse(cx, bedY, w * 0.48, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing incandescent log-coal hotspots
    const coalCount = fp.isMain ? 6 : 4;
    for (let c = 0; c < coalCount; c += 1) {
      const frac = (c / Math.max(1, coalCount - 1)) - 0.5;
      const hx = cx + frac * w * 0.66;
      const hy = y2 - h * (0.06 + (c % 2) * 0.06);
      const cPulse = 0.55 + 0.45 * Math.sin(t * (3.1 + c * 0.9) + c * 1.9 + idx);
      const hr = w * (fp.isMain ? 0.14 : 0.16) * (0.8 + 0.3 * cPulse);
      const hg = ctx.createRadialGradient(hx, hy, 1, hx, hy, hr);
      hg.addColorStop(0, `rgba(255, 245, 190, ${(0.65 * cPulse).toFixed(3)})`);
      hg.addColorStop(0.5, `rgba(249, 115, 22, ${(0.52 * cPulse).toFixed(3)})`);
      hg.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sub-layer 2b: Multi-tongue licking firewood flames
    const drawTongue = (tx, baseY, bw, th, spd, ph, colors) => {
      const surge = 0.84 + 0.26 * Math.sin(t * spd + ph) + 0.12 * Math.sin(t * (spd * 1.73) + ph * 2.1);
      const fh = th * surge;
      const midBend = Math.sin(t * (spd * 0.85) + ph) * w * 0.085;
      const tipSway = Math.sin(t * (spd * 1.25) + ph * 1.6) * w * 0.11;
      const fg = ctx.createLinearGradient(tx, baseY, tx + tipSway, baseY - fh);
      fg.addColorStop(0, colors[0]);
      fg.addColorStop(0.55, colors[1]);
      fg.addColorStop(1, colors[2]);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(tx - bw * 0.5, baseY);
      ctx.bezierCurveTo(
        tx - bw * 0.62 + midBend, baseY - fh * 0.34,
        tx - bw * 0.25 + tipSway * 0.55, baseY - fh * 0.72,
        tx + tipSway, baseY - fh
      );
      ctx.bezierCurveTo(
        tx + bw * 0.25 + tipSway * 0.55, baseY - fh * 0.72,
        tx + bw * 0.62 + midBend, baseY - fh * 0.34,
        tx + bw * 0.5, baseY
      );
      ctx.closePath();
      ctx.fill();
    };

    const flameBaseY = y2 - h * 0.06;
    if (fp.isMain) {
      // Back/outer orange-red tongues
      drawTongue(cx - w * 0.24, flameBaseY, w * 0.24, h * 0.60, 6.2, 0.3, ['rgba(234,88,12,0.72)', 'rgba(249,115,22,0.82)', 'rgba(251,191,36,0.92)']);
      drawTongue(cx + w * 0.23, flameBaseY, w * 0.24, h * 0.58, 6.8, 1.9, ['rgba(234,88,12,0.72)', 'rgba(249,115,22,0.82)', 'rgba(251,191,36,0.92)']);
      drawTongue(cx,            flameBaseY, w * 0.30, h * 0.74, 5.7, 3.1, ['rgba(234,88,12,0.78)', 'rgba(249,115,22,0.86)', 'rgba(251,191,36,0.95)']);
      // Mid nimble amber-gold tongues
      drawTongue(cx - w * 0.13, flameBaseY, w * 0.18, h * 0.56, 9.8, 0.9, ['rgba(245,158,11,0.82)', 'rgba(253,224,71,0.90)', 'rgba(254,249,195,0.95)']);
      drawTongue(cx + w * 0.12, flameBaseY, w * 0.18, h * 0.55, 11.4, 2.5, ['rgba(245,158,11,0.82)', 'rgba(253,224,71,0.90)', 'rgba(254,249,195,0.95)']);
      drawTongue(cx + w * 0.01, flameBaseY, w * 0.20, h * 0.64, 13.2, 4.2, ['rgba(245,158,11,0.86)', 'rgba(253,224,71,0.92)', 'rgba(255,251,235,0.96)']);
      // Hot incandescent white-yellow inner core flames
      drawTongue(cx - w * 0.05, flameBaseY + h * 0.02, w * 0.13, h * 0.42, 14.5, 1.4, ['rgba(254,240,138,0.88)', 'rgba(255,251,235,0.95)', 'rgba(255,255,255,0.98)']);
      drawTongue(cx + w * 0.06, flameBaseY + h * 0.02, w * 0.12, h * 0.40, 15.8, 3.7, ['rgba(254,240,138,0.88)', 'rgba(255,251,235,0.95)', 'rgba(255,255,255,0.98)']);

      // 3 detached rising flame wisps peeling upward from the main fire tips
      for (let k = 0; k < 3; k += 1) {
        const prog = (t * (1.1 + k * 0.25) + k * 0.37) % 1;
        const wx = cx + Math.sin(prog * 6.0 + k * 2.1) * (w * 0.16) + (k - 1) * (w * 0.10);
        const wy = y2 - h * (0.48 + prog * 0.46);
        const wr = w * 0.055 * (1 - prog * 0.72);
        const wa = (1 - prog) * 0.78;
        if (wa > 0.04 && wr > 1) {
          const wg = ctx.createRadialGradient(wx, wy, 0.5, wx, wy, wr * 1.9);
          wg.addColorStop(0, `rgba(254, 240, 138, ${wa.toFixed(3)})`);
          wg.addColorStop(0.55, `rgba(249, 115, 22, ${(wa * 0.7).toFixed(3)})`);
          wg.addColorStop(1, 'rgba(249, 115, 22, 0)');
          ctx.fillStyle = wg;
          ctx.beginPath();
          ctx.ellipse(wx, wy, wr, wr * 1.45, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // Compact ash-pit burning ember flames
      drawTongue(cx - w * 0.18, flameBaseY, w * 0.20, h * 0.56, 7.6, 0.7, ['rgba(234,88,12,0.78)', 'rgba(249,115,22,0.86)', 'rgba(251,191,36,0.92)']);
      drawTongue(cx + w * 0.17, flameBaseY, w * 0.20, h * 0.54, 8.9, 2.3, ['rgba(234,88,12,0.78)', 'rgba(249,115,22,0.86)', 'rgba(251,191,36,0.92)']);
      drawTongue(cx,            flameBaseY, w * 0.24, h * 0.66, 11.2, 1.5, ['rgba(245,158,11,0.86)', 'rgba(253,224,71,0.92)', 'rgba(255,251,235,0.96)']);
      drawTongue(cx + w * 0.03, flameBaseY + h * 0.02, w * 0.13, h * 0.44, 14.0, 3.8, ['rgba(254,240,138,0.88)', 'rgba(255,251,235,0.95)', 'rgba(255,255,255,0.98)']);
    }

    // Sub-layer 2c: Rising glowing firewood sparks inside firebox chamber
    const sparkCount = fp.sparkCount || 12;
    for (let s = 0; s < sparkCount; s += 1) {
      const spd = 0.52 + (s % 5) * 0.14;
      const ph = s * 0.371 + idx * 1.3;
      const prog = (t * spd + ph) % 1;
      const sx = cx + ((s % 7) - 3) * (w * 0.095) + Math.sin(prog * 7 + ph) * (w * 0.14);
      const sy = y2 - h * (0.14 + prog * 0.86);
      const sa = Math.sin(prog * Math.PI) * 0.92;
      const sr = (1.1 + (s % 3) * 0.6) * Math.max(0.7, scale);
      if (sa > 0.05) {
        const sg = ctx.createRadialGradient(sx, sy, 0.2, sx, sy, sr * 2.4);
        sg.addColorStop(0, `rgba(255, 251, 235, ${sa.toFixed(3)})`);
        sg.addColorStop(0.45, `rgba(251, 146, 60, ${(sa * 0.78).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Sub-layer 2d: Escaping chimney/hearth sparks rising gently above the arch lip (main firebox only)
    if (fp.isMain) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let e = 0; e < 7; e += 1) {
        const spd = 0.36 + (e % 3) * 0.11;
        const ph = e * 0.43 + idx * 0.7;
        const prog = (t * spd + ph) % 1;
        const ex = cx + ((e % 5) - 2) * (w * 0.13) + Math.sin(prog * 6.5 + ph) * (w * 0.18);
        const ey = (y1 + h * 0.32) - prog * (h * 0.78);
        const ea = (1 - prog) * Math.min(1, prog * 4) * 0.78;
        const er = (1.1 + (e % 2) * 0.5) * Math.max(0.7, scale);
        if (ea > 0.05) {
          const eg = ctx.createRadialGradient(ex, ey, 0.2, ex, ey, er * 2.3);
          eg.addColorStop(0, `rgba(254, 240, 138, ${ea.toFixed(3)})`);
          eg.addColorStop(0.5, `rgba(251, 146, 60, ${(ea * 0.7).toFixed(3)})`);
          eg.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = eg;
          ctx.beginPath();
          ctx.arc(ex, ey, er * 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  function renderViewportFx(w, h, t, dt, spec, imgEntry) {
    if (!bgCtxFX || !spec) return;
    const dpr = isPhoneCompact() ? 0.5 : (isLightweightHost() ? 0.75 : Math.min(window.devicePixelRatio || 1, 1.0));
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (bgCanvasFX.width !== bw || bgCanvasFX.height !== bh) {
      bgCanvasFX.width = bw;
      bgCanvasFX.height = bh;
    }
    const ctx = bgCtxFX;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const iw = spec.imgW || (imgEntry ? imgEntry.w : 1376);
    const ih = spec.imgH || (imgEntry ? imgEntry.h : 768);
    const layered = Boolean(spec.layeredHome);
    const pt = (nx, ny) => mapCoverPoint(nx, ny, iw, ih, w, h, spec.bgPosX ?? 0.5, spec.bgPosY ?? 0.5);

    // 1) Soft painterly radial-gradient clouds (home clamped to left sunny half)
    if (spec.clouds > 0) {
      for (let i = 0; i < spec.clouds; i += 1) {
        const span = w + 360;
        const rawX = ((t * (10 + (i % 3) * 4) + i * (span / spec.clouds)) % span) - 180;
        const splitClamp = spec.isSplitHome ? w * 0.56 : span;
        if (!spec.isSplitHome || rawX < splitClamp) {
          const cy = h * (0.07 + ((i * 0.055) % 0.20));
          const sc = 0.78 + (i % 3) * 0.22;
          const fadeOut = spec.isSplitHome ? Math.max(0, 1 - Math.max(0, (rawX - w * 0.36) / (w * 0.20))) : 1;
          const alpha = 0.24 * fadeOut;
          if (alpha > 0.025) drawSoftCloud(ctx, rawX, cy, sc, alpha);
        }
      }
    }

    // 1b) Clipped drifting clouds behind opaque stained-glass windows (skip on compact phones for speed)
    if (!isPhoneCompact() && spec.windowClouds && spec.windowClouds.length > 0) {
      spec.windowClouds.forEach((win) => {
        drawWindowStainedGlassClouds(ctx, win, pt, t);
      });
    }

    // 2) Diagonal soft forest/meadow sunbeams (skip on compact phones for speed)
    if (!isPhoneCompact() && spec.sunbeams) {
      ctx.save();
      for (let s = 0; s < 3; s += 1) {
        const bx = w * (0.14 + s * 0.26) + Math.sin(t * 0.45 + s * 1.9) * 28;
        const grad = ctx.createLinearGradient(bx, 0, bx + 140, h * 0.78);
        grad.addColorStop(0, 'rgba(254, 249, 195, 0.14)');
        grad.addColorStop(0.6, 'rgba(254, 249, 195, 0.05)');
        grad.addColorStop(1, 'rgba(254, 249, 195, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx - 45, 0);
        ctx.lineTo(bx + 55, 0);
        ctx.lineTo(bx + 210, h * 0.85);
        ctx.lineTo(bx + 35, h * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 3a) Realistic burning-firewood fireplaces & hearth embers
    if (spec.fireplaces && spec.fireplaces.length > 0) {
      spec.fireplaces.forEach((fp, i) => {
        drawFireplaceFire(ctx, fp, pt, t, i);
      });
    }

    // 3b) Warm flickering lanterns, sconces & lit barn/tower windows
    if (spec.lamps && spec.lamps.length > 0) {
      spec.lamps.forEach((lp, i) => {
        drawFlickeringLamp(ctx, lp, pt, t, i);
      });
    }

    // 3c) Flickering desk, shelf & wall candle flames
    if (spec.candles && spec.candles.length > 0) {
      spec.candles.forEach((cd, i) => {
        drawCandleFlame(ctx, cd, pt, t, i);
      });
    }

    // 4) Swaying tree canopy foliage clusters (left tree / forest corners only)
    if (spec.canopyClusters && spec.canopyClusters.length > 0) {
      spec.canopyClusters.forEach((cl, i) => {
        const p = pt(cl.x, cl.y);
        drawCanopyLeafCluster(ctx, p.x, p.y, cl.r * p.scale, cl.color, t, i * 1.7);
      });
    }

    // 5) Rooted grass tufts strictly on verified pure-grass spots (zero overlap on bunnies/fences/carrots)
    if (spec.grassTufts && spec.grassTufts.length > 0) {
      spec.grassTufts.forEach((gt, i) => {
        const p = pt(gt.x, gt.y);
        drawGrassPatchTuft(ctx, p.x, p.y, (gt.s || 1) * Math.max(0.85, p.scale), gt.color, t, i * 1.35);
      });
    }

    // 6) Twinkling sky stars + occasional shooting star on twilight side
    if (spec.stars && spec.stars.length > 0) {
      spec.stars.forEach((st) => {
        const p = pt(st.x, st.y, st.depth || 0);
        drawSparkleStar(ctx, p.x, p.y, st.r * Math.max(0.85, p.scale * 0.9), st.phase, t, '#FEF9C3', '191, 219, 254');
      });
    }

    if (spec.shootingStars) {
      const cycle = t % 9.5;
      if (cycle < 1.15) {
        const prog = cycle / 1.15;
        const alpha = prog < 0.25 ? prog / 0.25 : Math.max(0, 1 - (prog - 0.25) / 0.75);
        const sx = w * (0.58 + prog * 0.26);
        const sy = h * (0.06 + prog * 0.14);
        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        const grad = ctx.createLinearGradient(sx - 95, sy - 42, sx, sy);
        grad.addColorStop(0, 'rgba(224, 242, 254, 0)');
        grad.addColorStop(0.65, 'rgba(186, 230, 253, 0.72)');
        grad.addColorStop(1, '#FFFFFF');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx - 95, sy - 42);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 7) Crystal castle spires, turret gems & enchanted crystals
    if (spec.castleSparkles && spec.castleSparkles.length > 0) {
      spec.castleSparkles.forEach((cs) => {
        const p = pt(cs.x, cs.y, cs.depth || 0);
        drawSparkleStar(ctx, p.x, p.y, cs.r * Math.max(0.9, p.scale * 0.95), cs.phase, t, cs.core, cs.glow);
      });
    }

    // 8) Glowing & sparkling potion bottles / crystal pedestals
    if (spec.potionGlows && spec.potionGlows.length > 0) {
      spec.potionGlows.forEach((pg) => {
        const p = pt(pg.x, pg.y, pg.depth || 0);
        drawPotionBottleSparkle(ctx, p.x, p.y, pg.r * Math.max(0.9, p.scale), pg.phase, t, pg.glow, pg.rim);
      });
    }

    // 9) Butterflies fluttering over flower patches
    if (spec.butterflies && spec.butterflies.length > 0) {
      spec.butterflies.forEach((bf, i) => {
        const p = pt(bf.x, bf.y, bf.depth || 0);
        drawCanvasButterfly(ctx, p.x, p.y, bf.c1, bf.c2, t, bf.speed, i * 2.1);
      });
    }

    // 10) Illustrated soaring & flapping storybook doves (fallback to crisp strokes on other screens)
    if (spec.birds > 0) {
      if (layered && birdFrames.length === 4 && birdFrames.every((f) => f.ready)) {
        const cycleSeq = [0, 1, 2, 1, 0, 1, 3, 3, 3, 3];
        for (let b = 0; b < spec.birds; b += 1) {
          const speed = 28 + b * 8;
          const span = w + 260;
          const bx = ((t * speed + b * 310) % span) - 130;
          const by = h * (0.09 + (b % 3) * 0.055) + Math.sin(t * 1.15 + b * 1.9) * 14;
          const fadeOut = spec.isSplitHome ? Math.max(0.15, 1 - Math.max(0, (bx - w * 0.56) / (w * 0.26))) : 1;
          const frameIdx = cycleSeq[Math.floor((t * 6.5 + b * 2.4) % cycleSeq.length)];
          const img = birdFrames[frameIdx].img;
          const bScale = (0.34 + (b % 2) * 0.14) * Math.max(0.75, Math.min(1.15, w / 1400));
          const dw = 144 * bScale;
          const dh = 120 * bScale;
          ctx.save();
          ctx.globalAlpha = 0.92 * fadeOut;
          ctx.translate(bx, by);
          ctx.rotate(Math.sin(t * 1.15 + b * 1.9) * 0.06);
          ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
          ctx.restore();
        }
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        const maxSpan = spec.isSplitHome ? w * 0.56 : w;
        for (let b = 0; b < spec.birds; b += 1) {
          const bx = ((t * (17 + b * 7) + b * 210) % maxSpan);
          const by = h * (0.12 + b * 0.055) + Math.sin(t * 1.3 + b) * 9;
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

    // 11) 2x Floating air light motes / sparkles
    drawParticles(ctx, w, h, t, dt, bgParticles, spec.particles);
  }

  // ==================== PANORAMA WORLD-SPACE CANVAS FX ====================
  function renderPanoramaFx(entry, w, h, t, dt) {
    const ctx = entry.ctxFX;
    if (!ctx) return;
    if (entry.canvasFX.width !== w || entry.canvasFX.height !== h) {
      entry.canvasFX.width = w;
      entry.canvasFX.height = h;
    }
    ctx.clearRect(0, 0, w, h);

    const cropX = entry.cropX;
    const cropY = entry.cropY || 0;
    const cropW = entry.cropW || PANO_W;
    const cropH = entry.cropH || PANO_H;

    // 1) Soft radial-gradient drifting sky clouds mapped in panorama world space (side-view panoramas only)
    if (!entry.isIsometricMural && entry.preset.clouds > 0 && cropY < 160) {
      const nClouds = entry.preset.clouds;
      for (let i = 0; i < nClouds; i += 1) {
        const wx = ((t * (16 + (i % 3) * 5) + i * (PANO_W / nClouds)) % (PANO_W + 400)) - 200;
        const wy = 56 + ((i * 31) % 68);
        if (wx >= cropX - 220 && wx <= cropX + cropW + 220 && wy >= cropY - 80 && wy <= cropY + cropH) {
          const sx = ((wx - cropX) / cropW) * w;
          const sy = ((wy - cropY) / cropH) * h;
          const sc = (0.65 + (i % 3) * 0.16) * (h / 360);
          drawSoftCloud(ctx, sx, sy, Math.max(0.42, sc), 0.26);
        }
      }
    }

    // 2) Sky-ONLY aurora shimmer for Grade 4 Winter Panorama (side-view panoramas only)
    if (!entry.isIsometricMural && entry.preset.fxMode === 'winter' && cropY < 140) {
      ctx.save();
      const skyBottom = h * 0.19;
      ctx.beginPath();
      ctx.rect(0, 0, w, skyBottom);
      ctx.clip();
      for (let band = 0; band < 3; band += 1) {
        const cx = w * (0.22 + band * 0.28) + Math.sin(t * 0.45 + band * 1.8) * w * 0.08;
        const cy = h * 0.06;
        const rx = w * 0.24;
        const ry = skyBottom * 0.85;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        const grad = ctx.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
        const tint = band % 2 === 0 ? '110, 231, 183' : '167, 139, 250';
        const alpha = 0.14 + 0.08 * Math.sin(t * 1.1 + band * 2.0);
        grad.addColorStop(0, `rgba(${tint}, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.6, `rgba(${tint}, ${(alpha * 0.4).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${tint}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 3) Warm sunbeams in Grade 3 Enchanted Forest (side-view panoramas only)
    if (!entry.isIsometricMural && entry.preset.fxMode === 'forest') {
      ctx.save();
      [420, 1340, 2240, 3160].forEach((wx, i) => {
        if (wx >= cropX - 360 && wx <= cropX + cropW + 360) {
          const sx = ((wx - cropX) / cropW) * w;
          const drift = Math.sin(t * 0.5 + i * 1.7) * 18;
          const beamW = (180 / cropW) * w;
          const grad = ctx.createLinearGradient(sx + drift, 0, sx + drift + beamW, h);
          grad.addColorStop(0, 'rgba(254, 249, 195, 0.14)');
          grad.addColorStop(0.65, 'rgba(254, 249, 195, 0.05)');
          grad.addColorStop(1, 'rgba(254, 249, 195, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(sx + drift - beamW * 0.35, 0);
          ctx.lineTo(sx + drift + beamW * 0.45, 0);
          ctx.lineTo(sx + drift + beamW * 1.35, h);
          ctx.lineTo(sx + drift + beamW * 0.15, h);
          ctx.closePath();
          ctx.fill();
        }
      });
      ctx.restore();
    }

    // 4) 2x Atmospheric floating air motes per panorama
    drawParticles(ctx, w, h, t, dt, entry.particles, entry.preset.particles);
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
      arm.appendChild(createSvgEl('line', {
        x1: 0, y1: 0, x2: radius, y2: 0,
        stroke: '#5C3A21', 'stroke-width': Math.max(2.6, radius * 0.045), 'stroke-linecap': 'round'
      }));
      const sStart = Math.max(11, radius * 0.18);
      const sLen = radius - sStart;
      const wHalf = bladeWidth * 0.5;
      arm.appendChild(createSvgEl('rect', {
        x: sStart, y: -wHalf, width: sLen, height: bladeWidth, rx: 2,
        fill: sailFill, stroke: '#4A3525', 'stroke-width': 1.5, 'fill-opacity': 0.94
      }));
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

  // Strictly clip-masked downward-flowing waterfall (zero sideways background distortion)
  function addWaterfall(parent, defs, x, y, w, h, durSec = 1.35, colorTint = 'rgba(186, 230, 253, 0.22)') {
    wfIdSeq += 1;
    const clipId = `ghibli-wf-clip-${wfIdSeq}`;
    const clip = createSvgEl('clipPath', { id: clipId });
    clip.appendChild(createSvgEl('rect', {
      x, y, width: w, height: h,
      rx: Math.round(Math.min(w * 0.26, 8))
    }));
    defs.appendChild(clip);

    const wfWrap = createSvgEl('g', { class: 'ghibli-waterfall' });
    const clipped = createSvgEl('g', { 'clip-path': `url(#${clipId})` });

    // Subtle cool water veil preserving painted watercolor cliff depth
    clipped.appendChild(createSvgEl('rect', {
      x, y, width: w, height: h,
      fill: colorTint
    }));

    // Tile downward-flowing water streaks every 48px so @keyframes ghibliWaterfallFlow loops seamlessly
    const scrollGroup = createSvgEl('g', {
      class: 'ghibli-waterfall-scroll',
      style: `--wf-dur: ${durSec}s;`
    });
    const cols = Math.max(3, Math.round(w / 10));
    const stepY = 48;
    const rows = Math.ceil((h + 64) / stepY) + 1;
    for (let r = -1; r < rows; r += 1) {
      const baseY = y + r * stepY;
      for (let c = 0; c < cols; c += 1) {
        const lx = x + ((c + 0.5) / cols) * w;
        const yOff = (c % 3) * 14;
        const segLen = 14 + (c % 2) * 8;
        scrollGroup.appendChild(createSvgEl('line', {
          x1: lx.toFixed(1),
          y1: (baseY + yOff).toFixed(1),
          x2: lx.toFixed(1),
          y2: (baseY + yOff + segLen).toFixed(1),
          stroke: c % 2 === 0 ? 'rgba(255, 255, 255, 0.78)' : 'rgba(224, 242, 254, 0.62)',
          'stroke-width': Math.max(1.8, w * 0.055).toFixed(1),
          'stroke-linecap': 'round'
        }));
      }
    }
    clipped.appendChild(scrollGroup);
    wfWrap.appendChild(clipped);

    // Top crest foam rim
    wfWrap.appendChild(createSvgEl('ellipse', {
      cx: x + w * 0.5, cy: y + 3, rx: w * 0.46, ry: 3.5,
      fill: 'rgba(255, 255, 255, 0.66)'
    }));

    // Bottom plunge splash mist
    for (let k = 0; k < 2; k += 1) {
      wfWrap.appendChild(createSvgEl('ellipse', {
        cx: x + w * (0.35 + k * 0.3),
        cy: y + h - 4,
        rx: w * 0.42,
        ry: Math.max(6, Math.min(13, w * 0.2)),
        fill: 'rgba(255, 255, 255, 0.52)',
        class: 'ghibli-steam-wisp',
        style: `--steam-dur: ${(3.2 + k * 0.9).toFixed(1)}s; animation-delay: -${(k * 1.4).toFixed(1)}s;`
      }));
    }

    parent.appendChild(wfWrap);
  }

  function addFlowingStream(parent, pathD, width = 2.6, durSec = 1.9) {
    parent.appendChild(createSvgEl('path', {
      d: pathD,
      fill: 'none',
      stroke: 'rgba(240, 249, 255, 0.65)',
      'stroke-width': width,
      'stroke-linecap': 'round',
      class: 'ghibli-stream-flow',
      style: `--stream-dur: ${durSec}s;`
    }));
  }

  function addSvgCrystalSparkle(parent, cx, cy, r = 9, color = '#FFFFFF', delay = 0, durSec = 2.6) {
    const g = createSvgEl('g', {
      transform: `translate(${cx}, ${cy})`,
      class: 'ghibli-crystal-sparkle',
      style: `--twinkle-dur: ${durSec}s; animation-delay: -${delay}s;`
    });
    const w = Math.max(1.2, r * 0.18);
    g.appendChild(createSvgEl('circle', {
      cx: 0, cy: 0, r: r * 1.1,
      fill: 'rgba(224, 242, 254, 0.32)'
    }));
    g.appendChild(createSvgEl('path', {
      d: `M0,${-r} Q${w},${-w} ${r},0 Q${w},${w} 0,${r} Q${-w},${w} ${-r},0 Q${-w},${-w} 0,${-r} Z`,
      fill: color
    }));
    parent.appendChild(g);
  }

  function addSvgButterfly(parent, x, y, fill, delay = 0, durSec = 7.5) {
    const g = createSvgEl('g', { transform: `translate(${x}, ${y})` });
    const inner = createSvgEl('g', {
      class: 'ghibli-butterfly',
      style: `--fly-dur: ${durSec}s; animation-delay: -${delay}s;`
    });
    inner.appendChild(createSvgEl('ellipse', { cx: -4, cy: 0, rx: 4.5, ry: 3.2, fill, opacity: 0.9 }));
    inner.appendChild(createSvgEl('ellipse', { cx: 4, cy: 0, rx: 4.5, ry: 3.2, fill, opacity: 0.9 }));
    g.appendChild(inner);
    parent.appendChild(g);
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

  function addGrassTufts(parent, xs, baseY, color = '#4E9F3D') {
    xs.forEach((x, idx) => {
      const tg = createSvgEl('g', {
        transform: `translate(${x}, ${baseY})`
      });
      const sway = createSvgEl('g', {
        class: 'ghibli-grass-tuft',
        style: `--sway-dur: ${(3.0 + (idx % 4) * 0.5).toFixed(2)}s; animation-delay: -${(idx * 0.6).toFixed(2)}s; transform-origin: 0px 0px;`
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
    const defs = createSvgEl('defs');
    root.appendChild(defs);

    if (gNum === 1) {
      // Grade 1: Spinning wooden windmill + chimney smoke + flowing creek glint + soaring birds + butterflies + swaying meadow grass tufts
      root.appendChild(makeWindmillRotor(426, 216, 74, 15, '#784A24', 'rgba(255, 247, 232, 0.92)', 15.5, false, 22));
      addChimneySmoke(root, 782, 168, 3);
      addChimneySmoke(root, 1122, 186, 3);
      addChimneySmoke(root, 1300, 212, 3);
      addChimneySmoke(root, 3782, 222, 3);
      addFlowingStream(root, 'M1720,645 Q1940,635 2160,660 T2540,680', 3.0, 2.0);
      addSvgButterfly(root, 580, 560, '#FDE047', 0.4, 7.2);
      addSvgButterfly(root, 1620, 520, '#FBCFE8', 2.1, 8.0);
      addSvgButterfly(root, 2860, 540, '#FDE047', 3.7, 6.8);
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
      // Grade 2: Lighthouse rotating beam + sea gulls + coastal horizontal wave glints
      const beamWrap = createSvgEl('g', { transform: 'translate(265, 114)' });
      beamWrap.appendChild(createSvgEl('polygon', {
        points: '0,0 440,-95 440,115',
        fill: 'rgba(254, 240, 138, 0.26)',
        class: 'ghibli-lighthouse-beam',
        style: 'transform-origin: 0px 0px;'
      }));
      beamWrap.appendChild(createSvgEl('circle', {
        cx: 0, cy: 0, r: 16, fill: 'rgba(254, 240, 138, 0.55)', class: 'ghibli-lamp-halo'
      }));
      root.appendChild(beamWrap);
      [[180, 390], [640, 440], [1160, 415], [1760, 460], [2340, 420], [2960, 450], [3480, 410]].forEach(([wx, wy], i) => {
        root.appendChild(createSvgEl('path', {
          d: `M${wx},${wy} Q${wx + 24},${wy - 5} ${wx + 48},${wy}`,
          fill: 'none',
          stroke: 'rgba(255, 255, 255, 0.72)',
          'stroke-width': 2.2,
          'stroke-linecap': 'round',
          class: 'ghibli-wave-shimmer',
          style: `--wave-dur: ${(3.6 + (i % 3) * 0.7).toFixed(1)}s; animation-delay: -${(i * 0.8).toFixed(1)}s;`
        }));
      });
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
      // Grade 3: 5 downward clip-masked waterfalls + mushroom lanterns + butterflies + ferns (measured from grid-pano-g3.png)
      addWaterfall(root, defs, 846, 200, 38, 110, 1.55);
      addWaterfall(root, defs, 2432, 300, 68, 115, 1.30);
      addWaterfall(root, defs, 2392, 435, 90, 115, 1.15);
      addWaterfall(root, defs, 2708, 300, 68, 115, 1.32);
      addWaterfall(root, defs, 2732, 435, 90, 115, 1.18);
      addFlowingStream(root, 'M2472,418 Q2585,432 2738,420', 2.8, 1.8);
      addSvgButterfly(root, 980, 480, '#A7F3D0', 0.8, 7.6);
      addSvgButterfly(root, 1980, 440, '#FDE68A', 2.4, 8.2);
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
      // Grade 4: Hot-spring steam wisps + streetlamps + twinkling sky stars + sparkling crystal spires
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
      addSvgCrystalSparkle(root, 495, 72, 10, '#E0F2FE', 0.2, 2.4);
      addSvgCrystalSparkle(root, 1680, 92, 11, '#FFFFFF', 1.3, 2.8);
      addSvgCrystalSparkle(root, 2820, 84, 10, '#E0F2FE', 2.2, 2.5);
    } else if (gNum === 5) {
      // Grade 5: ALL 5 Sky-Island Windmills + 4 downward clip-masked waterfalls + flowing streams + chimney smoke + birds + butterflies
      root.appendChild(makeWindmillRotor(858, 197, 82, 20, '#2F6E5D', 'rgba(187, 247, 208, 0.94)', 14.5, false, 15));
      root.appendChild(makeWindmillRotor(993, 153, 94, 22, '#7C3E4D', 'rgba(253, 213, 229, 0.95)', 17.5, false, 35));
      root.appendChild(makeWindmillRotor(1089, 225, 76, 18, '#5B3E7A', 'rgba(233, 213, 255, 0.94)', 13.0, true, 12));
      root.appendChild(makeWindmillRotor(1184, 263, 75, 18, '#7A5A1E', 'rgba(254, 240, 138, 0.94)', 16.0, false, 28));
      root.appendChild(makeWindmillRotor(1264, 143, 52, 13, '#5C3E7A', 'rgba(243, 232, 255, 0.94)', 11.2, false, 8));
      // Measured waterfalls from grid-pano-g5.png
      addWaterfall(root, defs, 468, 310, 24, 128, 1.40);
      addWaterfall(root, defs, 652, 515, 72, 245, 1.15);
      addWaterfall(root, defs, 1120, 535, 40, 190, 1.30);
      addWaterfall(root, defs, 2430, 510, 78, 245, 1.18);
      addFlowingStream(root, 'M720,468 Q758,480 692,515', 2.6, 1.7);
      addChimneySmoke(root, 774, 286, 3);
      addChimneySmoke(root, 1236, 315, 2);
      addSvgButterfly(root, 690, 445, '#FDE047', 0.6, 7.0);
      addSvgButterfly(root, 2040, 420, '#FBCFE8', 2.0, 7.8);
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
      // Grade 6: Armillary rings + 6 downward waterfalls + shooting star + twinkling constellations + crystal spire sparkles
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

      // Measured waterfalls from grid-pano-g6.png
      addWaterfall(root, defs, 205, 360, 32, 110, 1.38);
      addWaterfall(root, defs, 325, 480, 32, 115, 1.35);
      addWaterfall(root, defs, 1178, 650, 38, 118, 1.25);
      addWaterfall(root, defs, 1516, 440, 44, 175, 1.22);
      addWaterfall(root, defs, 2424, 655, 34, 110, 1.30);
      addWaterfall(root, defs, 2718, 655, 34, 110, 1.30);

      // Crystal castle peaks & star-fountain sparkles
      addSvgCrystalSparkle(root, 495, 58, 13, '#FFFFFF', 0.1, 2.3);
      addSvgCrystalSparkle(root, 940, 120, 12, '#E0F2FE', 1.1, 2.6);
      addSvgCrystalSparkle(root, 3755, 110, 13, '#FEF9C3', 1.9, 2.4);
      addSvgCrystalSparkle(root, 3380, 495, 11, '#E0F2FE', 0.7, 2.2);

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

  // ==================== V107 ULTRA-HD 7-PLANE 2.5D HOME DIORAMA ====================
  const HOME_CLOUDS_SPEC = [
    // Far sky clouds BEHIND distant floating crystal castle (Plane 1)
    { plane: 'far', file: 'cloud-1.png', x: 90,   y: 58,  w: 410, speed: 12.5, op: 0.90, bobAmp: 5, phase: 0.2 },
    { plane: 'far', file: 'cloud-2.png', x: 640,  y: 120, w: 450, speed: 15.0, op: 0.84, bobAmp: 6, phase: 1.8 },
    { plane: 'far', file: 'cloud-1.png', x: 1180, y: 74,  w: 360, speed: 10.5, op: 0.72, bobAmp: 4, phase: 3.1 },
    { plane: 'far', file: 'cloud-3.png', x: 1480, y: 112, w: 430, speed: 13.5, op: 0.86, bobAmp: 5, phase: 4.5 },
    { plane: 'far', file: 'cloud-3.png', x: 340,  y: 196, w: 340, speed: 9.5,  op: 0.65, bobAmp: 4, phase: 2.6 },
    // Mid sky wisps passing IN FRONT OF distant mountains & castle flanks (Plane 3)
    { plane: 'mid', file: 'cloud-2.png', x: 260,  y: 260, w: 390, speed: 21.0, op: 0.46, bobAmp: 7, phase: 1.1 },
    { plane: 'mid', file: 'cloud-3.png', x: 1290, y: 285, w: 420, speed: 18.5, op: 0.50, bobAmp: 6, phase: 3.7 }
  ];

  // Midground flora tufts nestled smoothly onto Plane 4 (mid-meadow hills & shrine stones)
  const HOME_MID_FLORA = [
    { file: 'fg-grass-1.png',      x: 245,  y: 890,  w: 165, dur: 4.1, amp: 5.5, skew: 2.2, delay: 0.2, cls: 'home-grass-sprite' },
    { file: 'fg-flower-1.png',     x: 420,  y: 865,  w: 155, dur: 4.3, amp: 5.8, skew: 1.8, delay: 1.1, cls: 'home-flower-sprite' },
    { file: 'fg-grass-1.png',      x: 590,  y: 880,  w: 155, dur: 3.9, amp: 6.2, skew: 2.4, delay: 1.9, cls: 'home-grass-sprite' },
    { file: 'fg-flower-2.png',     x: 825,  y: 895,  w: 165, dur: 4.5, amp: 5.6, skew: 1.9, delay: 0.6, cls: 'home-flower-sprite' },
    { file: 'fg-grass-twilight.png', x: 1120, y: 895, w: 175, dur: 4.4, amp: 5.4, skew: 2.0, delay: 2.1, cls: 'home-grass-sprite home-grass-twilight' },
    { file: 'fg-moonflower.png',   x: 1320, y: 855,  w: 130, dur: 4.7, amp: 5.8, skew: 1.8, delay: 1.4, cls: 'home-flower-sprite home-moonflower-sprite' },
    { file: 'fg-grass-twilight.png', x: 1475, y: 900, w: 180, dur: 4.2, amp: 5.8, skew: 2.2, delay: 2.8, cls: 'home-grass-sprite home-grass-twilight' }
  ];

  // Foreground framing flora, oak canopy & luminous crystals on Plane 6 (fastest parallax!)
  const HOME_FG_ELEMENTS = [
    // Upper-left sun-dappled oak canopy bough
    { file: 'fg-canopy-left.png',    x: -24,  y: 48,   w: 440, dur: 4.9, amp: 4.2, skew: 0,   delay: 0.0, topLeft: true, cls: 'home-canopy-sprite' },
    // Lower-left & bottom meadow lush swaying wildflowers & tall grass
    { file: 'fg-flower-2.png',       x: 92,   y: 1098, w: 280, dur: 3.4, amp: 7.4, skew: 2.6, delay: 0.4, cls: 'home-flower-sprite' },
    { file: 'fg-grass-1.png',        x: 270,  y: 1102, w: 255, dur: 3.2, amp: 8.2, skew: 3.0, delay: 1.3, cls: 'home-grass-sprite' },
    { file: 'fg-flower-1.png',       x: 410,  y: 1096, w: 245, dur: 3.7, amp: 6.8, skew: 2.3, delay: 2.1, cls: 'home-flower-sprite' },
    { file: 'fg-grass-1.png',        x: 685,  y: 1104, w: 240, dur: 3.5, amp: 7.8, skew: 2.8, delay: 0.9, cls: 'home-grass-sprite' },
    { file: 'fg-flower-1.png',       x: 945,  y: 1100, w: 220, dur: 3.9, amp: 6.5, skew: 2.2, delay: 1.7, cls: 'home-flower-sprite' },
    // Lower-right & right-flank glowing crystals, moonflowers & twilight fern tufts
    { file: 'fg-grass-twilight.png', x: 1245, y: 1090, w: 235, dur: 3.6, amp: 7.2, skew: 2.6, delay: 2.5, cls: 'home-grass-sprite home-grass-twilight' },
    { file: 'fg-moonflower.png',     x: 1495, y: 1084, w: 190, dur: 3.8, amp: 6.8, skew: 2.2, delay: 1.2, cls: 'home-flower-sprite home-moonflower-sprite' },
    { file: 'fg-crystal-2.png',      x: 1645, y: 1086, w: 195, dur: 3.5, amp: 0,   skew: 0,   delay: 0.8, cls: 'home-crystal-sprite', isCrystal: true },
    { file: 'fg-grass-twilight.png', x: 1795, y: 1090, w: 270, dur: 3.3, amp: 7.8, skew: 2.9, delay: 0.3, cls: 'home-grass-sprite home-grass-twilight' },
    { file: 'fg-crystal-1.png',      x: 1835, y: 1082, w: 225, dur: 3.1, amp: 0,   skew: 0,   delay: 1.9, cls: 'home-crystal-sprite', isCrystal: true }
  ];

  // Living animated storybook animals placed in unobstructed scenic pockets (Plane 5 anchored statically)
  const HOME_ANIMALS_SPEC = [
    { key: 'bunny', x: 225,  y: 1034, w: 192, h: 178, breatheDur: 3.4, blinkIn: 1.4, turnIn: 2.8, aura: false },
    { key: 'lamb',  x: 1125, y: 1054, w: 184, h: 170, breatheDur: 4.1, blinkIn: 2.5, turnIn: 4.2, aura: false },
    { key: 'fox',   x: 1365, y: 1058, w: 194, h: 180, breatheDur: 3.7, blinkIn: 1.9, turnIn: 3.1, aura: true }
  ];

  function assetUrl(file) {
    if (file.startsWith('./')) return file;
    if (file.startsWith('v107/')) return `./images/grade/${file}?v=108`;
    if (file.startsWith('v122/')) return `./images/scenes/${file}?v=122`;
    if (file.startsWith('v109/')) return `./images/scenes/${file}?v=109`;
    return `./images/grade/v107/${file}?v=108`;
  }

  function animalAssetUrl(key, frameIdx) {
    const folder = (key === 'duck' || key === 'owl') ? 'scenes/v109' : 'grade/v107';
    const ver = folder === 'scenes/v109' ? '109' : '108';
    return `./images/${folder}/animal-${key}-${frameIdx}.png?v=${ver}`;
  }

  function createLayerSprite(item) {
    const img = document.createElement('img');
    img.className = `home-sprite ${item.cls || ''}`;
    img.src = assetUrl(item.file);
    img.alt = '';
    img.decoding = 'async';
    const estH = item.w * 0.82;
    const topAnchor = Boolean(item.topLeft || item.topAnchor);
    const left = item.flip ? 0 : (topAnchor ? item.x : Math.round(item.x - item.w * 0.5));
    const top = item.flip ? 0 : (topAnchor ? item.y : Math.round(item.y - estH));
    img.style.left = `${left}px`;
    img.style.top = `${top}px`;
    img.style.width = `${item.w}px`;
    img.style.height = 'auto';
    if (!item.flip) {
      img.onload = () => {
        if (!topAnchor && img.naturalWidth > 0) {
          const renderedH = Math.round(item.w * (img.naturalHeight / img.naturalWidth));
          img.style.top = `${Math.round(item.y - renderedH)}px`;
        }
      };
    }
    if (item.isCrystal) {
      img.style.setProperty('--pulse-dur', `${item.dur}s`);
    } else {
      img.style.setProperty('--sway-dur', `${item.dur}s`);
      img.style.setProperty('--amp', `${item.amp}deg`);
      if (typeof item.skew === 'number') img.style.setProperty('--skew', `${item.skew}deg`);
    }
    img.style.animationDelay = `-${item.delay}s`;
    if (item.flip) {
      const wrap = document.createElement('div');
      wrap.className = 'home-sprite-flip-wrap';
      wrap.style.left = `${item.x}px`;
      wrap.style.top = `${item.y}px`;
      wrap.style.width = `${item.w}px`;
      wrap.style.height = `${Math.round(estH)}px`;
      wrap.appendChild(img);
      return wrap;
    }
    return img;
  }

  function preloadBirdFrames() {
    if (birdFrames.length > 0) return;
    for (let i = 0; i < 4; i += 1) {
      birdFrames.push(loadImage(`./images/grade/v107/bird-${i}.png?v=108`));
    }
  }

  const SCENE_STAGE_SPECS = {
    home: {
      sky: 'v107/home-sky.jpg',
      far: 'v107/home-far-kingdom.png',
      main: 'v107/home-mid-meadow.png',
      clouds: HOME_CLOUDS_SPEC,
      midFlora: HOME_MID_FLORA,
      animals: HOME_ANIMALS_SPEC,
      fg: HOME_FG_ELEMENTS
    },
    'farm-page': {
      sky: 'v109/farm-sky.jpg',
      main: 'v109/farm-midground.png',
      clouds: [
        { plane: 'far', file: 'cloud-1.png', x: 110,  y: 52,  w: 390, speed: 12.0, op: 0.90, bobAmp: 5, phase: 0.3 },
        { plane: 'far', file: 'cloud-2.png', x: 640,  y: 118, w: 430, speed: 14.5, op: 0.84, bobAmp: 6, phase: 2.0 },
        { plane: 'far', file: 'cloud-1.png', x: 1160, y: 68,  w: 360, speed: 10.5, op: 0.82, bobAmp: 4, phase: 3.6 },
        { plane: 'far', file: 'cloud-2.png', x: 1620, y: 96,  w: 380, speed: 13.0, op: 0.80, bobAmp: 5, phase: 1.1 }
      ],
      midFlora: [
        { file: 'fg-grass-1.png',  x: 1160, y: 840, w: 165, dur: 4.0, amp: 5.8, skew: 2.2, delay: 0.5, cls: 'home-grass-sprite' },
        { file: 'fg-flower-1.png', x: 1420, y: 880, w: 155, dur: 4.3, amp: 5.5, skew: 1.9, delay: 1.4, cls: 'home-flower-sprite' }
      ],
      animals: [
        { key: 'bunny', x: 135,  y: 980,  w: 165, h: 152, breatheDur: 3.5, blinkIn: 1.2, turnIn: 2.6, aura: false },
        { key: 'duck',  x: 1755, y: 985,  w: 148, h: 138, breatheDur: 3.2, blinkIn: 2.0, turnIn: 3.4, aura: false },
        { key: 'lamb',  x: 1815, y: 845,  w: 165, h: 152, breatheDur: 4.0, blinkIn: 2.7, turnIn: 4.3, aura: false }
      ],
      fg: [
        { file: 'fg-canopy-left.png', x: -24,  y: 28,   w: 420, dur: 4.9, amp: 4.2, skew: 0, delay: 0.0, topLeft: true, cls: 'home-canopy-sprite' },
        { file: 'fg-canopy-left.png', x: 1510, y: 18,   w: 420, dur: 5.3, amp: 4.0, skew: 0, delay: 1.7, topLeft: true, flip: true, cls: 'home-canopy-sprite' },
        { file: 'fg-flower-2.png',    x: 90,   y: 1088, w: 265, dur: 3.5, amp: 7.2, skew: 2.5, delay: 0.3, cls: 'home-flower-sprite' },
        { file: 'fg-grass-1.png',     x: 420,  y: 1092, w: 245, dur: 3.4, amp: 7.8, skew: 2.8, delay: 1.2, cls: 'home-grass-sprite' },
        { file: 'fg-flower-1.png',    x: 1510, y: 1088, w: 250, dur: 3.7, amp: 6.8, skew: 2.3, delay: 2.1, cls: 'home-flower-sprite' },
        { file: 'fg-grass-1.png',     x: 1790, y: 1092, w: 260, dur: 3.2, amp: 8.0, skew: 3.0, delay: 0.8, cls: 'home-grass-sprite' }
      ]
    },
    'alchemy-pets': {
      sky: 'v109/sanctuary-sky.jpg',
      main: 'v109/sanctuary-interior.png',
      clouds: [
        { plane: 'far', file: 'cloud-3.png', x: 540,  y: 156, w: 255, speed: 12.5, op: 0.62, bobAmp: 3, phase: 0.3, minX: 280, maxX: 1410 },
        { plane: 'far', file: 'cloud-3.png', x: 1010, y: 182, w: 245, speed: 15.0, op: 0.58, bobAmp: 3, phase: 2.1, minX: 280, maxX: 1410 },
        { plane: 'far', file: 'cloud-3.png', x: 430,  y: 382, w: 310, speed: 13.5, op: 0.66, bobAmp: 4, phase: 0.9, minX: 280, maxX: 1410 },
        { plane: 'far', file: 'cloud-3.png', x: 860,  y: 455, w: 325, speed: 16.5, op: 0.64, bobAmp: 4, phase: 2.6, minX: 280, maxX: 1410 },
        { plane: 'far', file: 'cloud-3.png', x: 1230, y: 525, w: 280, speed: 11.5, op: 0.58, bobAmp: 4, phase: 4.0, minX: 280, maxX: 1410 }
      ],
      midFlora: [],
      animals: [
        { key: 'owl', x: 1080, y: 1052, w: 152, h: 142, breatheDur: 4.2, blinkIn: 1.5, turnIn: 3.0, aura: false }
      ],
      fg: [
        { file: 'v109/sanctuary-vine-1.png', x: 470,  y: -14, w: 235, dur: 4.8, amp: 3.8, skew: 1.4, delay: 0.2, topAnchor: true, cls: 'home-vine-sprite' },
        { file: 'v109/sanctuary-vine-2.png', x: 1450, y: -14, w: 235, dur: 5.2, amp: 3.6, skew: 1.3, delay: 1.9, topAnchor: true, cls: 'home-vine-sprite' }
      ]
    },
    'alchemy-hub': {
      sky: 'v109/sanctuary-sky.jpg',
      main: 'v109/alchemy-hub-interior.png',
      clouds: [
        { plane: 'far', file: 'cloud-3.png', x: 1100, y: 245, w: 255, speed: 14.0, op: 0.64, bobAmp: 4, phase: 0.4, minX: 960, maxX: 1520 },
        { plane: 'far', file: 'cloud-3.png', x: 1280, y: 375, w: 280, speed: 18.5, op: 0.70, bobAmp: 4, phase: 1.9, minX: 960, maxX: 1520 },
        { plane: 'far', file: 'cloud-3.png', x: 1410, y: 505, w: 245, speed: 12.5, op: 0.58, bobAmp: 3, phase: 3.4, minX: 960, maxX: 1520 }
      ],
      midFlora: [],
      animals: [
        { key: 'fox', x: 1755, y: 1055, w: 190, h: 176, breatheDur: 3.8, blinkIn: 1.7, turnIn: 3.2, aura: true }
      ],
      fg: []
    },
    'alchemy-idiom': {
      sky: 'v109/sanctuary-sky.jpg',
      main: 'v122/alchemy-idiom-interior.png',
      clouds: [
        { plane: 'far', file: 'cloud-3.png', x: 1140, y: 190, w: 260, speed: 14.0, op: 0.64, bobAmp: 4, phase: 0.3, minX: 960, maxX: 1600 },
        { plane: 'far', file: 'cloud-3.png', x: 1320, y: 320, w: 295, speed: 18.0, op: 0.70, bobAmp: 4, phase: 1.8, minX: 960, maxX: 1600 },
        { plane: 'far', file: 'cloud-3.png', x: 1450, y: 445, w: 255, speed: 12.5, op: 0.60, bobAmp: 3, phase: 3.2, minX: 960, maxX: 1600 }
      ],
      midFlora: [],
      animals: [],
      fg: []
    },
    'alchemy-potion': {
      main: 'v109/alchemy-potion-hd.jpg',
      clouds: [],
      midFlora: [],
      animals: [
        { key: 'fox', x: 195, y: 1045, w: 185, h: 172, breatheDur: 3.7, blinkIn: 1.6, turnIn: 3.0, aura: true }
      ],
      fg: [
        { file: 'v109/sanctuary-vine-1.png', x: 420,  y: -20, w: 200, dur: 5.0, amp: 3.4, skew: 1.2, delay: 0.4, topAnchor: true, cls: 'home-vine-sprite' },
        { file: 'v109/sanctuary-vine-2.png', x: 1500, y: -20, w: 200, dur: 5.4, amp: 3.2, skew: 1.2, delay: 2.1, topAnchor: true, cls: 'home-vine-sprite' }
      ]
    },
    'alchemy-ore': {
      main: 'v109/alchemy-ore-hd.jpg',
      clouds: [],
      midFlora: [],
      animals: [],
      fg: [
        // Anchored stationary cavern crystals (optical glow pulse ONLY, zero movement or scale)
        { file: 'fg-crystal-1.png', x: 175,  y: 1085, w: 185, dur: 3.3, amp: 0, skew: 0, delay: 0.5, cls: 'home-crystal-sprite', isCrystal: true },
        { file: 'fg-crystal-2.png', x: 1765, y: 1085, w: 180, dur: 3.6, amp: 0, skew: 0, delay: 1.8, cls: 'home-crystal-sprite', isCrystal: true }
      ]
    },
    'alchemy-fusion': {
      sky: 'v109/sanctuary-sky.jpg',
      main: 'v109/alchemy-fusion-interior.png',
      clouds: [
        { plane: 'far', file: 'cloud-3.png', x: 240,  y: 56,  w: 340, speed: 13.0, op: 0.60, bobAmp: 4, phase: 0.4, minX: -40, maxX: 1680 },
        { plane: 'far', file: 'cloud-3.png', x: 820,  y: 128, w: 360, speed: 16.0, op: 0.64, bobAmp: 4, phase: 1.7, minX: -40, maxX: 1680 },
        { plane: 'far', file: 'cloud-3.png', x: 1340, y: 192, w: 310, speed: 11.5, op: 0.56, bobAmp: 4, phase: 3.1, minX: -40, maxX: 1680 },
        { plane: 'far', file: 'cloud-3.png', x: 560,  y: 445, w: 320, speed: 14.5, op: 0.64, bobAmp: 4, phase: 2.2, minX: -40, maxX: 1680 },
        { plane: 'far', file: 'cloud-3.png', x: 1160, y: 518, w: 300, speed: 18.0, op: 0.60, bobAmp: 5, phase: 3.8, minX: -40, maxX: 1680 }
      ],
      midFlora: [],
      animals: [
        { key: 'owl', x: 425, y: 925, w: 150, h: 140, breatheDur: 4.1, blinkIn: 1.8, turnIn: 3.4, aura: false }
      ],
      fg: []
    },
    'battle-forest': {
      main: 'v109/battle-forest-hd.jpg',
      clouds: [],
      midFlora: [],
      animals: [
        { key: 'bunny', x: 145, y: 1022, w: 168, h: 156, breatheDur: 3.5, blinkIn: 1.4, turnIn: 2.8, aura: false }
      ],
      fg: [
        { file: 'fg-canopy-left.png',    x: -24,  y: 12,   w: 440, dur: 4.8, amp: 4.2, skew: 0, delay: 0.0, topLeft: true, cls: 'home-canopy-sprite' },
        { file: 'fg-canopy-left.png',    x: 1500, y: 12,   w: 440, dur: 5.2, amp: 4.0, skew: 0, delay: 1.6, topLeft: true, flip: true, cls: 'home-canopy-sprite' },
        { file: 'fg-grass-twilight.png', x: 310,  y: 1090, w: 225, dur: 3.6, amp: 7.0, skew: 2.4, delay: 0.5, cls: 'home-grass-sprite' },
        { file: 'fg-flower-1.png',       x: 1620, y: 1088, w: 220, dur: 3.8, amp: 6.8, skew: 2.2, delay: 1.3, cls: 'home-flower-sprite' },
        { file: 'fg-grass-twilight.png', x: 1815, y: 1090, w: 255, dur: 3.4, amp: 7.5, skew: 2.8, delay: 2.2, cls: 'home-grass-sprite' }
      ]
    },
    'battle-meadow': {
      sky: 'v109/farm-sky.jpg',
      main: 'v109/battle-meadow-hd.png',
      clouds: [
        { plane: 'far', file: 'cloud-1.png', x: 120,  y: 54,  w: 390, speed: 12.0, op: 0.88, bobAmp: 5, phase: 0.2 },
        { plane: 'far', file: 'cloud-2.png', x: 620,  y: 112, w: 430, speed: 15.0, op: 0.84, bobAmp: 6, phase: 1.7 },
        { plane: 'far', file: 'cloud-1.png', x: 1140, y: 66,  w: 370, speed: 11.0, op: 0.80, bobAmp: 4, phase: 3.2 },
        { plane: 'far', file: 'cloud-2.png', x: 1580, y: 98,  w: 380, speed: 13.5, op: 0.82, bobAmp: 5, phase: 4.1 }
      ],
      midFlora: [],
      animals: [],
      fg: [
        { file: 'fg-flower-2.png', x: 115,  y: 1090, w: 265, dur: 3.5, amp: 7.4, skew: 2.6, delay: 0.4, cls: 'home-flower-sprite' },
        { file: 'fg-grass-1.png',  x: 345,  y: 1092, w: 255, dur: 3.3, amp: 8.0, skew: 2.9, delay: 1.3, cls: 'home-grass-sprite' },
        { file: 'fg-flower-1.png', x: 1560, y: 1090, w: 250, dur: 3.7, amp: 6.8, skew: 2.3, delay: 2.1, cls: 'home-flower-sprite' },
        { file: 'fg-grass-1.png',  x: 1805, y: 1092, w: 265, dur: 3.2, amp: 8.2, skew: 3.0, delay: 0.8, cls: 'home-grass-sprite' }
      ]
    }
  };

  function getOrMountSceneStage(sceneKey) {
    homeLayersWrap = document.getElementById('living-home-layers');
    if (!homeLayersWrap) return null;
    if (sceneStages.has(sceneKey)) return sceneStages.get(sceneKey);

    const def = SCENE_STAGE_SPECS[sceneKey] || SCENE_STAGE_SPECS.home;
    preloadBirdFrames();

    const stage = document.createElement('div');
    stage.className = 'home-world-stage hidden';
    stage.dataset.scene = sceneKey;

    const planes = [];
    const clouds = [];
    const animals = [];

    function makePlane(cls) {
      const el = document.createElement('div');
      el.className = `home-plane ${cls}`;
      stage.appendChild(el);
      planes.push({ el });
      return el;
    }

    if (def.sky) {
      const planeSky = makePlane('home-plane-sky');
      const skyImg = document.createElement('img');
      skyImg.className = 'home-layer-full';
      skyImg.src = assetUrl(def.sky);
      skyImg.alt = '';
      planeSky.appendChild(skyImg);
    }

    const farClouds = (def.clouds || []).filter((c) => c.plane !== 'mid');
    const midClouds = (def.clouds || []).filter((c) => c.plane === 'mid');

    let planeCloudsFar = null;
    if (farClouds.length > 0) {
      planeCloudsFar = makePlane('home-plane-clouds-far');
    }

    if (def.far) {
      const planeFarKingdom = makePlane('home-plane-far-kingdom');
      const farImg = document.createElement('img');
      farImg.className = 'home-layer-full';
      farImg.src = assetUrl(def.far);
      farImg.alt = '';
      planeFarKingdom.appendChild(farImg);
    }

    let planeCloudsMid = null;
    if (midClouds.length > 0) {
      planeCloudsMid = makePlane('home-plane-clouds-mid');
    }

    (def.clouds || []).forEach((c) => {
      const cImg = document.createElement('img');
      cImg.className = 'home-cloud-sprite';
      cImg.src = assetUrl(c.file);
      cImg.alt = '';
      cImg.style.width = `${c.w}px`;
      cImg.style.height = 'auto';
      cImg.style.opacity = String(c.op);
      (c.plane === 'mid' ? planeCloudsMid : planeCloudsFar).appendChild(cImg);
      clouds.push({
        el: cImg, x: c.x, baseY: c.y, w: c.w, speed: c.speed, bobAmp: c.bobAmp, phase: c.phase,
        minX: c.minX, maxX: c.maxX
      });
    });

    const planeMain = makePlane('home-plane-mid-meadow');
    const mainImg = document.createElement('img');
    mainImg.className = 'home-layer-full';
    mainImg.src = assetUrl(def.main);
    mainImg.alt = '';
    planeMain.appendChild(mainImg);
    (def.midFlora || []).forEach((f) => {
      planeMain.appendChild(createLayerSprite(f));
    });

    if (def.animals && def.animals.length > 0) {
      const planeAnimals = makePlane('home-plane-animals');
      def.animals.forEach((aSpec) => {
        const wrap = document.createElement('div');
        wrap.className = 'home-animal-actor';
        wrap.dataset.animal = aSpec.key;
        wrap.style.left = `${Math.round(aSpec.x - aSpec.w * 0.5)}px`;
        wrap.style.top = `${Math.round(aSpec.y - aSpec.h)}px`;
        wrap.style.width = `${aSpec.w}px`;
        wrap.style.height = `${aSpec.h}px`;

        const shadow = document.createElement('div');
        shadow.className = 'home-animal-shadow';
        wrap.appendChild(shadow);

        if (aSpec.aura) {
          const aura = document.createElement('div');
          aura.className = 'home-animal-aura';
          wrap.appendChild(aura);
        }

        const body = document.createElement('div');
        body.className = 'home-animal-body';
        body.style.setProperty('--breathe-dur', `${aSpec.breatheDur}s`);

        const frames = [];
        for (let f = 0; f < 4; f += 1) {
          const fImg = document.createElement('img');
          fImg.className = f === 0 ? 'home-animal-frame active' : 'home-animal-frame';
          fImg.src = animalAssetUrl(aSpec.key, f);
          fImg.alt = '';
          fImg.decoding = 'async';
          body.appendChild(fImg);
          frames.push(fImg);
        }

        wrap.appendChild(body);
        planeAnimals.appendChild(wrap);
        animals.push({
          el: wrap,
          frames,
          activeFrame: 0,
          nextBlinkAt: performance.now() + aSpec.blinkIn * 1000,
          blinkEndAt: 0,
          nextDoubleBlink: false,
          nextTurnAt: performance.now() + aSpec.turnIn * 1000,
          turnEndAt: 0,
          turnPose: 0
        });
      });
    }

    if (def.fg && def.fg.length > 0) {
      const planeFg = makePlane('home-plane-fg');
      def.fg.forEach((fgItem) => {
        planeFg.appendChild(createLayerSprite(fgItem));
      });
    }

    homeLayersWrap.appendChild(stage);
    const entry = {
      el: stage,
      planes,
      clouds,
      animals,
      spriteCount: (def.midFlora ? def.midFlora.length : 0) + (def.fg ? def.fg.length : 0),
      lastKey: ''
    };
    sceneStages.set(sceneKey, entry);
    layoutActiveStage(entry, window.innerWidth || HOME_W, window.innerHeight || HOME_H);
    return entry;
  }

  function activateSceneStage(sceneKey) {
    homeLayersWrap = document.getElementById('living-home-layers');
    if (!homeLayersWrap) return null;
    if (activeStageKey === sceneKey && sceneStages.has(sceneKey)) {
      const cur = sceneStages.get(sceneKey);
      cur.el.classList.remove('hidden');
      return cur;
    }
    // Release offscreen 2.5D multi-layer PNG stages to free WebView/GPU memory dramatically on phones & tablets
    for (const [k, oldEntry] of Array.from(sceneStages.entries())) {
      if (k !== sceneKey) {
        if (oldEntry && oldEntry.el) {
          oldEntry.el.querySelectorAll('img').forEach((im) => { im.src = ''; });
          oldEntry.el.remove();
        }
        sceneStages.delete(k);
      }
    }
    const entry = getOrMountSceneStage(sceneKey);
    if (entry) {
      entry.el.classList.remove('hidden');
      activeStageKey = sceneKey;
      layoutActiveStage(entry, window.innerWidth || HOME_W, window.innerHeight || HOME_H);
    }
    return entry;
  }

  function updateActiveScene25D(entry, t, dt, now) {
    if (!entry) return;

    // 1) Volumetric drifting clouds ONLY (all static planes remain 100% locked static)
    for (let i = 0; i < entry.clouds.length; i += 1) {
      const c = entry.clouds[i];
      c.x += c.speed * dt;
      const wrapMax = (c.maxX != null) ? c.maxX : (HOME_W + 90);
      const wrapMin = (c.minX != null) ? c.minX : (-c.w - 90);
      if (c.x > wrapMax) {
        c.x = wrapMin;
      }
      const cy = c.baseY + Math.sin(t * 0.55 + c.phase) * c.bobAmp;
      c.el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    }

    // 2) Living grounded animal blink + head-turn state machines
    for (let i = 0; i < entry.animals.length; i += 1) {
      const a = entry.animals[i];
      if (now >= a.nextTurnAt) {
        a.turnPose = Math.random() > 0.5 ? 2 : 3;
        a.turnEndAt = now + 1850 + Math.random() * 1100;
        a.nextTurnAt = a.turnEndAt + 3400 + Math.random() * 3400;
      } else if (now >= a.turnEndAt && a.turnPose !== 0) {
        a.turnPose = 0;
      }

      if (now >= a.nextBlinkAt) {
        a.blinkEndAt = now + 165;
        if (!a.nextDoubleBlink && Math.random() < 0.28) {
          a.nextDoubleBlink = true;
          a.nextBlinkAt = a.blinkEndAt + 120;
        } else {
          a.nextDoubleBlink = false;
          a.nextBlinkAt = a.blinkEndAt + 2200 + Math.random() * 2400;
        }
      }

      const targetFrame = now < a.blinkEndAt ? 1 : a.turnPose;
      if (targetFrame !== a.activeFrame) {
        if (a.frames[a.activeFrame]) a.frames[a.activeFrame].classList.remove('active');
        if (a.frames[targetFrame]) a.frames[targetFrame].classList.add('active');
        a.activeFrame = targetFrame;
      }
    }
  }

  function layoutActiveStage(entry, vw, vh) {
    if (!entry) return;
    const key = `${vw}x${vh}`;
    if (key === entry.lastKey) return;
    entry.lastKey = key;
    const scale = Math.max(vw / HOME_W, vh / HOME_H);
    const offsetX = (vw - HOME_W * scale) * 0.5;
    const offsetY = (vh - HOME_H * scale) * 0.5;
    entry.el.style.transform = `translate(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px) scale(${scale.toFixed(6)})`;
  }

  function setHomeLayersVisible(active) {
    if (!homeLayersWrap) return;
    const shouldHide = !active;
    if (homeLayersWrap.classList.contains('hidden') !== shouldHide) {
      homeLayersWrap.classList.toggle('hidden', shouldHide);
    }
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
      if (sc === 'idiom') return 'alchemy-idiom';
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
    if (!currentBgSpec || currentBgSpec.key !== key) {
      currentBgSpec = { key, ...spec };
      loadImage(spec.url);
      bgParticles = seedParticles(spec.particles, spec.particleCount || 64);
    }
    setHomeLayersVisible(Boolean(spec.layeredHome));
    if (spec.layeredHome) {
      activateSceneStage(key);
    }
    pruneDetached();
  }

  function attachPanorama(cardEl, opts = {}) {
    if (!cardEl || !enabled) return;
    const id = `pano-${activePanos.size + 1}-${Math.random().toString(36).slice(2, 7)}`;
    const gradeNum = Math.min(6, Math.max(1, Number(opts.gradeNum) || 4));
    const gradePreset = GRADE_PANO_PROPS[gradeNum] || GRADE_PANO_PROPS[1];

    const canvasFX = document.createElement('canvas');
    canvasFX.className = 'pano-fx-canvas';
    const svg = cardEl.querySelector('svg');
    if (svg && svg.parentNode === cardEl && svg.nextSibling) {
      cardEl.insertBefore(canvasFX, svg.nextSibling);
    } else {
      cardEl.appendChild(canvasFX);
    }

    activePanos.set(id, {
      cardEl,
      canvasFX,
      ctxFX: canvasFX.getContext('2d'),
      gradeNum,
      isIsometricMural: Boolean(opts.isIsometricMural),
      cropX: Number(opts.cropX) || 0,
      cropY: Number(opts.cropY) || 0,
      cropW: Number(opts.cropW) || PANO_W,
      cropH: Number(opts.cropH) || PANO_H,
      preset: gradePreset,
      particles: seedParticles(gradePreset.particles, gradePreset.particleCount || 52)
    });
  }

  function pruneDetached() {
    for (const [id, entry] of activePanos.entries()) {
      if (!entry.cardEl || !entry.cardEl.isConnected) {
        activePanos.delete(id);
      }
    }
  }

  let syncDebounceTimer = null;
  function scheduleSync() {
    if (syncDebounceTimer !== null) return;
    syncDebounceTimer = setTimeout(() => {
      syncDebounceTimer = null;
      sync();
    }, 70);
  }

  let touchYieldUntil = 0;

  function isPhoneCompact() {
    return Math.min(window.innerWidth || 1280, window.innerHeight || 720) <= 560;
  }

  function isLightweightHost() {
    if (document.documentElement.classList.contains('is-android-app')) return true;
    if (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) return true;
    return window.innerWidth <= 1280;
  }

  function isBusyInteractiveOverlay() {
    const w = document.getElementById('screen-write');
    if (w && w.classList.contains('active')) return true;
    return Boolean(document.querySelector('.modal-backdrop:not(.hidden), .fusion-gift-overlay:not(.hidden), .moe-dict-modal-overlay:not(.hidden)'));
  }

  function tick(now) {
    rafId = null;
    if (!enabled || isPageHidden) return;

    // Immediately yield main-thread CPU to touch/tap events so clicks feel instant on phones
    if (now < touchYieldUntil) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    const minFrameMs = isPhoneCompact() ? 80 : (isLightweightHost() ? 42 : 16);
    const elapsed = now - lastFrameMs;
    if (elapsed < minFrameMs) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    const dt = Math.min(0.06, Math.max(0.001, elapsed / 1000));
    lastFrameMs = now;
    if (dt > 0) {
      fpsAvg = fpsAvg * 0.9 + (1 / dt) * 0.1;
    }
    const t = (now - startMs) / 1000;

    if (isBusyInteractiveOverlay()) {
      rafId = requestAnimationFrame(tick);
      return;
    }

    if (currentBgSpec) {
      const vw = Math.max(320, window.innerWidth || 1280);
      const vh = Math.max(240, window.innerHeight || 720);
      const imgEntry = loadImage(currentBgSpec.url);

      if (currentBgSpec.layeredHome && activeStageKey) {
        const activeEntry = sceneStages.get(activeStageKey);
        if (activeEntry) {
          layoutActiveStage(activeEntry, vw, vh);
          updateActiveScene25D(activeEntry, t, dt, now);
        }
      }

      if (bgCtxFX) {
        renderViewportFx(vw, vh, t, dt, currentBgSpec, imgEntry);
      }
    }

    pruneDetached();
    if (activePanos.size > 0) {
      for (const entry of activePanos.values()) {
        if (!entry._cachedRect || !entry._rectTs || (now - entry._rectTs > 400)) {
          entry._cachedRect = entry.cardEl.getBoundingClientRect();
          entry._rectTs = now;
        }
        const rect = entry._cachedRect;
        if (rect.width < 20 || rect.height < 20 || rect.bottom < -40 || rect.top > (window.innerHeight || 900) + 40) {
          continue;
        }
        const maxPanoW = isLightweightHost() ? 720 : 1024;
        const maxPanoH = isLightweightHost() ? 360 : 512;
        const cw = Math.min(maxPanoW, Math.max(320, Math.round(rect.width)));
        const ch = Math.min(maxPanoH, Math.max(120, Math.round(rect.height)));
        renderPanoramaFx(entry, cw, ch, t, dt);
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
    bgCanvasFX = document.getElementById('living-bg-fx');
    if (bgCanvasFX) bgCtxFX = bgCanvasFX.getContext('2d');

    window.addEventListener('pointerdown', () => {
      touchYieldUntil = performance.now() + 280;
    }, { passive: true, capture: true });

    window.addEventListener('resize', () => {
      for (const entry of activePanos.values()) {
        entry._cachedRect = null;
        entry._rectTs = 0;
      }
      if (activeStageKey && sceneStages.has(activeStageKey)) {
        layoutActiveStage(sceneStages.get(activeStageKey), window.innerWidth || HOME_W, window.innerHeight || HOME_H);
      }
    }, { passive: true });

    const observer = new MutationObserver(() => scheduleSync());
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'data-battle-biome', 'data-alchemy-scene']
    });
    const screenNodes = document.querySelectorAll('#app > .screen');
    screenNodes.forEach((scEl) => {
      observer.observe(scEl, { attributes: true, attributeFilter: ['class'] });
    });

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

    // Idle pre-decode primary inner backgrounds so first screen switches have zero decode stutter
    const preDecodeScenes = () => {
      ['farm-page', 'alchemy-hub', 'battle-forest'].forEach((k) => {
        const sp = VIEWPORT_SCENES[k];
        if (!sp || !sp.url) return;
        const e = loadImage(sp.url);
        if (e && e.img && typeof e.img.decode === 'function') {
          e.img.decode().catch(() => {});
        }
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(preDecodeScenes, { timeout: 2200 });
    } else {
      setTimeout(preDecodeScenes, 1200);
    }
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
        setHomeLayersVisible(false);
      }
    },
    getDiagnostics() {
      const activeEntry = activeStageKey ? sceneStages.get(activeStageKey) : null;
      return {
        homeEngine: 'v120-2.5d-living-flames-clouds',
        staticPlanesLocked: true,
        enabled,
        layeredHomeReady: Boolean(homeLayersWrap && !homeLayersWrap.classList.contains('hidden')),
        sceneKey: currentBgSpec ? currentBgSpec.key : null,
        activeSceneKey: activeStageKey,
        particleCount: bgParticles.length,
        lampCount: currentBgSpec && currentBgSpec.lamps ? currentBgSpec.lamps.length : 0,
        candleCount: currentBgSpec && currentBgSpec.candles ? currentBgSpec.candles.length : 0,
        fireplaceCount: currentBgSpec && currentBgSpec.fireplaces ? currentBgSpec.fireplaces.length : 0,
        windowCloudCount: currentBgSpec && currentBgSpec.windowClouds ? currentBgSpec.windowClouds.length : 0,
        homePlaneCount: activeEntry ? activeEntry.planes.length : 0,
        homeCloudCount: activeEntry ? activeEntry.clouds.length : 0,
        homeAnimalCount: activeEntry ? activeEntry.animals.length : 0,
        homeSpriteCount: activeEntry ? activeEntry.spriteCount : 0,
        mountedSceneCount: sceneStages.size,
        activePanoramas: activePanos.size,
        fps: Math.round(fpsAvg)
      };
    }
  };
})();
