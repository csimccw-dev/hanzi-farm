// v92 Autonomous Living Animal Roaming, Habitat-Polygon Constrained & Dual-Sprite Engine
// Drives adopted .scenic-animal-sprite elements smoothly within pixel-verified ground/water zones.
window.AnimalRoam = (() => {
  const DEFAULT_FACE_RIGHT = new Set([
    'clownfish', 'turtle', 'polarbear', 'seal',
    'panda', 'monkey', 'deer', 'giraffe', 'elephant', 'lion', 'penguin',
    'cow', 'pig', 'chick', 'hedgehog', 'otter', 'dolphin', 'crab', 'reindeer'
  ]);
  const WATER_SPECIES = new Set(['clownfish', 'turtle', 'octopus', 'dolphin']);
  const SWIM_CAPABLE = new Set([
    'clownfish', 'turtle', 'octopus', 'duck', 'seal', 'penguin',
    'dolphin', 'otter', 'swan'
  ]);
  const ALL_STATES = ['walking', 'sitting', 'sleeping', 'playing', 'standing'];
  const SPECIES_SIZE_SCALE = {
    chick: 0.66,
    clownfish: 0.68,
    crab: 0.70,
    hedgehog: 0.72,
    squirrel: 0.74,
    rabbit: 0.78,
    duck: 0.78,
    owl: 0.80,
    octopus: 0.80,
    turtle: 0.82,
    penguin: 0.84,
    otter: 0.84,
    koala: 0.86,
    shiba: 0.86,
    monkey: 0.88,
    fox: 0.90,
    pig: 0.90,
    seal: 0.94,
    sheep: 0.96,
    swan: 0.96,
    dolphin: 1.00,
    deer: 1.04,
    panda: 1.06,
    reindeer: 1.06,
    alpaca: 1.08,
    cow: 1.12,
    lion: 1.12,
    polarbear: 1.16,
    elephant: 1.22,
    giraffe: 1.28
  };

  const REDUCED_MOTION = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const activeSprites = new Map(); // uid -> actor
  const savedPositions = new Map(); // uid -> { gradeNum, tileIdx, x, y, facingRight, state, stateTimer, tx, ty, walkSpeed }
  let rafId = null;
  let lastFrameMs = 0;
  let isPageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function getBounds(isCompact) {
    return isCompact
      ? { minX: 8, maxX: 92, minY: 20, maxY: 95 }
      : { minX: 8, maxX: 92, minY: 20, maxY: 95 };
  }

  function isSwimmingState(actor) {
    if (!actor || actor.state !== 'walking') return false;
    if (WATER_SPECIES.has(actor.animalId)) return true;
    return Boolean(actor.zone && actor.zone.type === 'water' && SWIM_CAPABLE.has(actor.animalId));
  }

  function getStateMeta(actor) {
    const inWater = Boolean(actor.zone && actor.zone.type === 'water') || WATER_SPECIES.has(actor.animalId);
    const isSwimmer = SWIM_CAPABLE.has(actor.animalId) && inWater;
    switch (actor.state) {
      case 'walking':
        return { icon: isSwimmer ? '🌊' : '🐾', label: isSwimmer ? '悠游中' : '散步中' };
      case 'sitting':
        return { icon: '😌', label: isSwimmer ? '浮水休息' : '坐著休息' };
      case 'sleeping':
        return { icon: '💤', label: '趴睡打盹' };
      case 'playing':
        return { icon: '🎵', label: '開心玩耍' };
      case 'standing':
      default:
        return { icon: '', label: isSwimmer ? '靜靜漂浮' : '看看風景' };
    }
  }

  function ensureFxElements(sprite) {
    let zzz = sprite.querySelector('.roam-zzz-stack');
    if (!zzz) {
      zzz = document.createElement('span');
      zzz.className = 'roam-zzz-stack';
      zzz.setAttribute('aria-hidden', 'true');
      zzz.innerHTML = '<span class="zzz-b z1">z</span><span class="zzz-b z2">Z</span><span class="zzz-b z3">z</span>';
      sprite.appendChild(zzz);
    }
    let mood = sprite.querySelector('.roam-mood-fx');
    if (!mood) {
      mood = document.createElement('span');
      mood.className = 'roam-mood-fx';
      mood.setAttribute('aria-hidden', 'true');
      mood.innerHTML = '<span class="mood-n m1">♪</span><span class="mood-n m2">✨</span>';
      sprite.appendChild(mood);
    }
  }

  function applyActorDomState(actor) {
    const { el, animalId, animalName, tileName, state, facingRight, hearts, talentLv, x, y, hovered, zone } = actor;
    ALL_STATES.forEach((st) => el.classList.remove(`roam-state-${st}`));
    el.classList.remove('roam-state-swimming');

    const visualCls = isSwimmingState(actor)
      ? 'roam-state-swimming'
      : `roam-state-${state}`;
    el.classList.add(visualCls);
    el.dataset.roamState = state;
    if (zone && zone.type) {
      el.dataset.zoneType = zone.type;
    }

    const inWater = Boolean((zone && zone.type === 'water') || WATER_SPECIES.has(animalId));
    el.classList.toggle('is-in-water', inWater);

    const depthScale = clamp(0.84 + (y / 100) * 0.22, 0.88, 1.05);
    const speciesScale = SPECIES_SIZE_SCALE[animalId] || 0.94;
    el.style.setProperty('--roam-depth-scale', depthScale.toFixed(3));
    el.style.setProperty('--species-scale', speciesScale.toFixed(3));

    const wrap = el.querySelector('.animal-art-wrap');
    if (wrap) {
      const defaultRight = DEFAULT_FACE_RIGHT.has(animalId);
      const shouldFlip = facingRight !== defaultRight;
      wrap.classList.toggle('is-flipped', shouldFlip);
      wrap.classList.toggle('pose-sleeping', state === 'sleeping');
      wrap.classList.remove('pose-walking', 'pose-swimming', 'pose-standing');
    }

    el.style.left = `${x.toFixed(2)}%`;
    el.style.top = `${y.toFixed(2)}%`;
    el.style.zIndex = hovered ? '90' : String(10 + Math.round(y));

    const meta = getStateMeta(actor);
    const zoneDesc = zone && zone.label ? ` · ${zone.label}` : '';
    el.title = `${tileName}${zoneDesc}・${animalName}（${meta.label}）`;

    const tag = el.querySelector('.sprite-tag');
    if (tag) {
      const talentTxt = talentLv > 0 ? ` ★${talentLv}` : '';
      const iconTxt = meta.icon ? ` ${meta.icon}` : '';
      tag.textContent = `❤️${hearts}${talentTxt}${iconTxt}`;
    }
  }

  function resolveZoneForActor(gradeNum, tileIdx, animalId, idx = 0, totalLessons = 12) {
    const sh = window.SceneHabitats;
    if (sh && typeof sh.getZonesForAnimal === 'function') {
      const info = sh.getZonesForAnimal(gradeNum, tileIdx, animalId, totalLessons);
      const list = info && Array.isArray(info.matchingZones) && info.matchingZones.length > 0
        ? info.matchingZones
        : (info && info.primaryZone ? [info.primaryZone] : []);
      if (list.length > 0) {
        return list[idx % list.length];
      }
    }
    return null;
  }

  function pickWalkTarget(actor) {
    const sh = window.SceneHabitats;
    const poly = actor.zone && Array.isArray(actor.zone.poly) ? actor.zone.poly : null;
    let tx = actor.x;
    let ty = actor.y;

    if (sh && poly && poly.length >= 3) {
      if (!sh.pointInPoly(actor.x, actor.y, poly)) {
        const safe = sh.polyCentroid(poly);
        actor.x = safe.x;
        actor.y = safe.y;
      }
      let picked = null;
      for (let attempt = 0; attempt < 18; attempt += 1) {
        const cand = sh.samplePointInPoly(poly);
        const dist = Math.hypot(cand.x - actor.x, cand.y - actor.y);
        if (dist >= 8 && sh.segmentInsidePoly(actor.x, actor.y, cand.x, cand.y, poly, 8)) {
          picked = cand;
          break;
        }
        if (!picked && sh.segmentInsidePoly(actor.x, actor.y, cand.x, cand.y, poly, 8)) {
          picked = cand;
        }
      }
      if (!picked) {
        const center = sh.polyCentroid(poly);
        picked = center;
      }
      tx = picked.x;
      ty = picked.y;
    } else {
      const b = getBounds(actor.isCompact);
      tx = clamp(randRange(b.minX, b.maxX), b.minX, b.maxX);
      ty = clamp(randRange(Math.max(58, b.minY), b.maxY), 58, b.maxY);
    }

    actor.tx = tx;
    actor.ty = ty;
    if (Math.abs(actor.tx - actor.x) >= 1.2) {
      actor.facingRight = actor.tx > actor.x;
    }
    const dist = Math.hypot(actor.tx - actor.x, actor.ty - actor.y);
    const speed = actor.isCompact ? randRange(7.5, 11.5) : randRange(5.5, 9.0);
    actor.walkSpeed = speed;
    actor.stateTimer = clamp(dist / Math.max(3, speed) + 0.35, 1.8, 6.8);
  }

  function enterState(actor, nextState, customDuration = 0) {
    actor.state = nextState;
    if (nextState === 'walking') {
      pickWalkTarget(actor);
    } else if (nextState === 'sitting') {
      actor.stateTimer = customDuration || randRange(3.2, 5.4);
    } else if (nextState === 'sleeping') {
      actor.stateTimer = customDuration || randRange(5.0, 7.6);
    } else if (nextState === 'playing') {
      actor.stateTimer = customDuration || randRange(2.2, 3.2);
    } else {
      actor.state = 'standing';
      actor.stateTimer = customDuration || randRange(2.0, 3.8);
      if (Math.random() < 0.45) {
        actor.facingRight = !actor.facingRight;
      }
    }
    applyActorDomState(actor);
  }

  function pickNextOrganicState(prevState) {
    const weights = prevState === 'walking'
      ? [['sitting', 28], ['sleeping', 26], ['standing', 22], ['playing', 16], ['walking', 8]]
      : prevState === 'sleeping'
        ? [['standing', 32], ['walking', 44], ['sitting', 14], ['playing', 10]]
        : [['walking', 46], ['sitting', 18], ['sleeping', 20], ['playing', 10], ['standing', 6]];
    const total = weights.reduce((s, item) => s + item[1], 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i += 1) {
      r -= weights[i][1];
      if (r <= 0) return weights[i][0];
    }
    return 'walking';
  }

  function saveActorSnapshot(actor) {
    if (!actor || !actor.uid) return;
    savedPositions.set(actor.uid, {
      gradeNum: actor.gradeNum,
      tileIdx: actor.tileIdx,
      totalLessons: actor.totalLessons,
      x: actor.x,
      y: actor.y,
      facingRight: actor.facingRight,
      state: actor.state,
      stateTimer: actor.stateTimer,
      tx: actor.tx,
      ty: actor.ty,
      walkSpeed: actor.walkSpeed
    });
  }

  function stepActor(actor, dt) {
    if (actor.hovered) return;

    if (actor.state === 'walking') {
      const dx = actor.tx - actor.x;
      const dy = actor.ty - actor.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 0.7 || actor.stateTimer <= 0) {
        actor.x = actor.tx;
        actor.y = actor.ty;
        const nextSt = pickNextOrganicState('walking');
        enterState(actor, nextSt);
      } else {
        const step = Math.min(dist, (actor.walkSpeed || 7.5) * dt);
        const nx = actor.x + (dx / dist) * step;
        const ny = actor.y + (dy / dist) * step;
        const sh = window.SceneHabitats;
        const poly = actor.zone && actor.zone.poly;
        if (sh && poly && !sh.pointInPoly(nx, ny, poly)) {
          const safe = sh.polyCentroid(poly);
          actor.x = safe.x;
          actor.y = safe.y;
          enterState(actor, 'standing', 1.8);
        } else {
          actor.x = nx;
          actor.y = ny;
          actor.stateTimer -= dt;
          const leftStr = `${actor.x.toFixed(2)}%`;
          const topStr = `${actor.y.toFixed(2)}%`;
          const zStr = String(10 + Math.round(actor.y));
          const depthScale = clamp(0.84 + (actor.y / 100) * 0.22, 0.88, 1.05);
          const scaleStr = depthScale.toFixed(3);
          if (actor._lastLeft !== leftStr) { actor.el.style.left = leftStr; actor._lastLeft = leftStr; }
          if (actor._lastTop !== topStr) { actor.el.style.top = topStr; actor._lastTop = topStr; }
          if (actor._lastZ !== zStr) { actor.el.style.zIndex = zStr; actor._lastZ = zStr; }
          if (actor._lastScale !== scaleStr) { actor.el.style.setProperty('--roam-depth-scale', scaleStr); actor._lastScale = scaleStr; }
        }
      }
    } else {
      actor.stateTimer -= dt;
      if (actor.stateTimer <= 0) {
        enterState(actor, pickNextOrganicState(actor.state));
      }
    }

    saveActorSnapshot(actor);
  }

  let lazyWakeTimer = null;
  function tick(now) {
    rafId = null;
    if (REDUCED_MOTION || isPageHidden) return;

    pruneDetached();
    if (activeSprites.size === 0) return;

    // Pause DOM actor updates completely when Animal Farm screen is not visible
    const farmEl = document.getElementById('screen-farm');
    if (!farmEl || !farmEl.classList.contains('active')) {
      if (lazyWakeTimer === null) {
        lazyWakeTimer = setTimeout(() => {
          lazyWakeTimer = null;
          ensureRunning();
        }, 350);
      }
      return;
    }

    const isLightHost = document.documentElement.classList.contains('is-android-app') || window.innerWidth <= 1280;
    const minFrameMs = isLightHost ? 42 : 16;
    if (!lastFrameMs) lastFrameMs = now;
    const elapsed = now - lastFrameMs;
    if (elapsed < minFrameMs) {
      rafId = window.requestAnimationFrame(tick);
      return;
    }
    const dt = Math.min(0.08, Math.max(0.001, elapsed / 1000));
    lastFrameMs = now;

    activeSprites.forEach((actor) => stepActor(actor, dt));
    rafId = window.requestAnimationFrame(tick);
  }

  function ensureRunning() {
    if (REDUCED_MOTION || isPageHidden || activeSprites.size === 0 || rafId !== null) return;
    lastFrameMs = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  function pruneDetached() {
    for (const [uid, actor] of activeSprites.entries()) {
      if (!actor || !actor.el || !actor.el.isConnected) {
        saveActorSnapshot(actor);
        activeSprites.delete(uid);
      }
    }
    if (activeSprites.size === 0 && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function attachLayer(animalsLayer, opts = {}) {
    if (!animalsLayer) return;
    const isCompact = Boolean(opts && opts.isCompact);
    const layerGrade = Number((opts && opts.gradeNum !== undefined ? opts.gradeNum : animalsLayer.dataset.gradeNum) || 4);
    const layerTileIdx = Number((opts && opts.tileIdx !== undefined ? opts.tileIdx : animalsLayer.dataset.tileIdx) || 0);
    const layerTotalLessons = Number((opts && opts.totalLessons !== undefined ? opts.totalLessons : animalsLayer.dataset.totalLessons) || 12);
    const sprites = Array.from(animalsLayer.querySelectorAll('.scenic-animal-sprite'));
    const showcaseStates = ['walking', 'sleeping', 'sitting', 'walking', 'playing', 'standing'];
    const sh = window.SceneHabitats;

    sprites.forEach((sprite, idx) => {
      const uid = sprite.dataset.uid || `roam_${idx}_${Math.random().toString(36).slice(2, 6)}`;
      sprite.dataset.uid = uid;
      const animalId = sprite.dataset.animalId || 'rabbit';
      const animalName = sprite.dataset.animalName || '小夥伴';
      const tileName = sprite.dataset.tileName || '動物樂園';
      const gradeNum = Number(sprite.dataset.gradeNum || layerGrade) || 4;
      const tileIdx = Number(sprite.dataset.tileIdx !== undefined ? sprite.dataset.tileIdx : layerTileIdx) || 0;
      const totalLessons = Number(sprite.dataset.totalLessons || layerTotalLessons) || 12;
      const hearts = Math.max(1, Number(sprite.dataset.hearts) || 1);
      const talentLv = Math.max(0, Number(sprite.dataset.talentLv) || 0);
      const zone = resolveZoneForActor(gradeNum, tileIdx, animalId, idx, totalLessons);

      ensureFxElements(sprite);

      const saved = savedPositions.get(uid);
      const sameTileSaved = saved && saved.gradeNum === gradeNum && saved.tileIdx === tileIdx && saved.totalLessons === totalLessons ? saved : null;
      const spawnPt = sh && typeof sh.getSpawnPoint === 'function'
        ? sh.getSpawnPoint(gradeNum, tileIdx, animalId, idx, totalLessons)
        : { x: parseFloat(sprite.dataset.baseX) || 50, y: parseFloat(sprite.dataset.baseY) || 74 };

      let startX = parseFloat(sprite.dataset.baseX) || spawnPt.x;
      let startY = parseFloat(sprite.dataset.baseY) || spawnPt.y;
      if (sameTileSaved && (!sh || !zone || sh.pointInPoly(sameTileSaved.x, sameTileSaved.y, zone.poly))) {
        startX = sameTileSaved.x;
        startY = sameTileSaved.y;
      } else if (sh && zone && !sh.pointInPoly(startX, startY, zone.poly)) {
        startX = spawnPt.x;
        startY = spawnPt.y;
      }

      const actor = {
        uid,
        el: sprite,
        animalId,
        animalName,
        tileName,
        gradeNum,
        tileIdx,
        totalLessons,
        zone,
        isCompact,
        hearts,
        talentLv,
        x: startX,
        y: startY,
        facingRight: sameTileSaved ? Boolean(sameTileSaved.facingRight) : DEFAULT_FACE_RIGHT.has(animalId),
        state: sameTileSaved ? sameTileSaved.state : showcaseStates[idx % showcaseStates.length],
        stateTimer: sameTileSaved ? Math.max(0.6, sameTileSaved.stateTimer) : 2.5,
        tx: sameTileSaved && sameTileSaved.tx !== undefined ? sameTileSaved.tx : startX,
        ty: sameTileSaved && sameTileSaved.ty !== undefined ? sameTileSaved.ty : startY,
        walkSpeed: sameTileSaved && sameTileSaved.walkSpeed ? sameTileSaved.walkSpeed : (isCompact ? 9.5 : 7.2),
        hovered: false
      };

      if (sh && zone && !sh.pointInPoly(actor.tx, actor.ty, zone.poly)) {
        actor.tx = startX;
        actor.ty = startY;
      }

      if (!sameTileSaved) {
        const initState = showcaseStates[idx % showcaseStates.length];
        if (initState === 'walking') {
          enterState(actor, 'walking');
          actor.stateTimer = randRange(2.4, 5.0);
        } else {
          enterState(actor, initState, randRange(2.4, 5.2));
        }
      } else if (actor.state === 'walking' && (Math.hypot(actor.tx - actor.x, actor.ty - actor.y) < 2 || (sh && zone && !sh.segmentInsidePoly(actor.x, actor.y, actor.tx, actor.ty, zone.poly, 8)))) {
        pickWalkTarget(actor);
      }

      sprite.addEventListener('pointerenter', () => {
        actor.hovered = true;
        applyActorDomState(actor);
      });
      sprite.addEventListener('pointerleave', () => {
        actor.hovered = false;
        applyActorDomState(actor);
      });

      activeSprites.set(uid, actor);
      applyActorDomState(actor);
      saveActorSnapshot(actor);
    });

    ensureRunning();
  }

  function triggerHappy(uid) {
    if (!uid) return;
    const actor = activeSprites.get(uid);
    if (!actor || !actor.el || !actor.el.isConnected) {
      const saved = savedPositions.get(uid);
      if (saved) {
        saved.state = 'playing';
        saved.stateTimer = 2.4;
      }
      return;
    }
    enterState(actor, 'playing', 2.4);
    saveActorSnapshot(actor);
  }

  function getSnapshot() {
    const list = [];
    activeSprites.forEach((actor) => {
      if (actor.el && actor.el.isConnected) {
        list.push({
          uid: actor.uid,
          animalId: actor.animalId,
          gradeNum: actor.gradeNum,
          tileIdx: actor.tileIdx,
          totalLessons: actor.totalLessons,
          zoneType: actor.zone ? actor.zone.type : '',
          speciesScale: SPECIES_SIZE_SCALE[actor.animalId] || 0.94,
          x: Number(actor.x.toFixed(2)),
          y: Number(actor.y.toFixed(2)),
          state: actor.state,
          facingRight: actor.facingRight,
          hovered: actor.hovered
        });
      }
    });
    return list;
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      isPageHidden = Boolean(document.hidden);
      if (isPageHidden && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!isPageHidden) {
        ensureRunning();
      }
    });
  }

  return {
    attachLayer,
    triggerHappy,
    pruneDetached,
    getSnapshot
  };
})();
