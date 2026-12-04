// v87 Autonomous Living Animal Roaming & Expressive Life-State Engine
// Drives adopted .scenic-animal-sprite elements smoothly across farm/town scenes.
window.AnimalRoam = (() => {
  const DEFAULT_FACE_RIGHT = new Set([
    'clownfish', 'turtle', 'polarbear', 'seal',
    'panda', 'monkey', 'deer', 'giraffe', 'elephant', 'lion', 'penguin'
  ]);
  const WATER_SPECIES = new Set(['clownfish', 'turtle', 'octopus']);
  const ALL_STATES = ['walking', 'sitting', 'sleeping', 'playing', 'standing'];

  const REDUCED_MOTION = typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const activeSprites = new Map(); // uid -> actor
  const savedPositions = new Map(); // uid -> { x, y, facingRight, state, stateTimer }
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
      ? { minX: 10, maxX: 90, minY: 46, maxY: 86 }
      : { minX: 10, maxX: 90, minY: 50, maxY: 86 };
  }

  function getStateMeta(animalId, state) {
    const isWater = WATER_SPECIES.has(animalId);
    switch (state) {
      case 'walking':
        return { icon: isWater ? '🌊' : '🐾', label: isWater ? '悠游中' : '散步中' };
      case 'sitting':
        return { icon: '😌', label: '坐著休息' };
      case 'sleeping':
        return { icon: '💤', label: '睡覺打盹' };
      case 'playing':
        return { icon: '🎵', label: '開心玩耍' };
      case 'standing':
      default:
        return { icon: '', label: isWater ? '靜靜漂浮' : '看看風景' };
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
    const { el, animalId, animalName, tileName, state, facingRight, hearts, talentLv, x, y, hovered } = actor;
    ALL_STATES.forEach((st) => el.classList.remove(`roam-state-${st}`));
    el.classList.remove('roam-state-swimming');

    const visualCls = (state === 'walking' && WATER_SPECIES.has(animalId))
      ? 'roam-state-swimming'
      : `roam-state-${state}`;
    el.classList.add(visualCls);
    el.dataset.roamState = state;

    const wrap = el.querySelector('.animal-art-wrap');
    if (wrap) {
      const defaultRight = DEFAULT_FACE_RIGHT.has(animalId);
      const shouldFlip = facingRight !== defaultRight;
      wrap.classList.toggle('is-flipped', shouldFlip);
      wrap.classList.remove('pose-sleeping', 'pose-walking', 'pose-swimming', 'pose-standing');
    }

    el.style.left = `${x.toFixed(2)}%`;
    el.style.top = `${y.toFixed(2)}%`;
    el.style.zIndex = hovered ? '90' : String(10 + Math.round(y));

    const meta = getStateMeta(animalId, state);
    el.title = `${tileName}・${animalName}（${meta.label}）`;

    const tag = el.querySelector('.sprite-tag');
    if (tag) {
      const talentTxt = talentLv > 0 ? ` ★${talentLv}` : '';
      const iconTxt = meta.icon ? ` ${meta.icon}` : '';
      tag.textContent = `❤️${hearts}${talentTxt}${iconTxt}`;
    }
  }

  function pickWalkTarget(actor) {
    const b = getBounds(actor.isCompact);
    let tx = actor.x;
    let ty = actor.y;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candX = randRange(b.minX, b.maxX);
      const candY = randRange(b.minY, b.maxY);
      const dx = Math.abs(candX - actor.x);
      const dy = Math.abs(candY - actor.y);
      const dist = Math.hypot(dx, dy);
      if (dx >= 18 || dist >= 22) {
        tx = candX;
        ty = candY;
        break;
      }
      if (attempt === 7) {
        tx = actor.x < 50 ? randRange(Math.max(b.minX, actor.x + 20), b.maxX) : randRange(b.minX, Math.min(b.maxX, actor.x - 20));
        ty = randRange(b.minY, b.maxY);
      }
    }
    actor.tx = clamp(tx, b.minX, b.maxX);
    actor.ty = clamp(ty, b.minY, b.maxY);
    if (Math.abs(actor.tx - actor.x) >= 1.5) {
      actor.facingRight = actor.tx > actor.x;
    }
    const dist = Math.hypot(actor.tx - actor.x, actor.ty - actor.y);
    const speed = actor.isCompact ? randRange(14, 21) : randRange(9.5, 14);
    actor.walkSpeed = speed;
    actor.stateTimer = clamp(dist / Math.max(4, speed) + 0.4, 1.8, 6.2);
  }

  function enterState(actor, nextState, customDuration = 0) {
    actor.state = nextState;
    if (nextState === 'walking') {
      pickWalkTarget(actor);
    } else if (nextState === 'sitting') {
      actor.stateTimer = customDuration || randRange(3.2, 5.4);
    } else if (nextState === 'sleeping') {
      actor.stateTimer = customDuration || randRange(4.5, 7.0);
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
      ? [['sitting', 30], ['sleeping', 22], ['standing', 24], ['playing', 16], ['walking', 8]]
      : prevState === 'sleeping'
        ? [['standing', 32], ['walking', 44], ['sitting', 14], ['playing', 10]]
        : [['walking', 48], ['sitting', 18], ['sleeping', 16], ['playing', 10], ['standing', 8]];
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
      if (dist <= 0.8 || actor.stateTimer <= 0) {
        actor.x = actor.tx;
        actor.y = actor.ty;
        const nextSt = pickNextOrganicState('walking');
        enterState(actor, nextSt);
      } else {
        const step = Math.min(dist, (actor.walkSpeed || 11) * dt);
        actor.x += (dx / dist) * step;
        actor.y += (dy / dist) * step;
        actor.stateTimer -= dt;
        actor.el.style.left = `${actor.x.toFixed(2)}%`;
        actor.el.style.top = `${actor.y.toFixed(2)}%`;
        actor.el.style.zIndex = String(10 + Math.round(actor.y));
      }
    } else {
      actor.stateTimer -= dt;
      if (actor.stateTimer <= 0) {
        enterState(actor, pickNextOrganicState(actor.state));
      }
    }

    saveActorSnapshot(actor);
  }

  function tick(now) {
    rafId = null;
    if (REDUCED_MOTION || isPageHidden) return;

    pruneDetached();
    if (activeSprites.size === 0) return;

    if (!lastFrameMs) lastFrameMs = now;
    const dt = Math.min(0.08, Math.max(0.001, (now - lastFrameMs) / 1000));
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
    const sprites = Array.from(animalsLayer.querySelectorAll('.scenic-animal-sprite'));
    const showcaseStates = ['walking', 'sleeping', 'sitting', 'walking', 'playing', 'standing'];

    sprites.forEach((sprite, idx) => {
      const uid = sprite.dataset.uid || `roam_${idx}_${Math.random().toString(36).slice(2, 6)}`;
      sprite.dataset.uid = uid;
      const animalId = sprite.dataset.animalId || 'rabbit';
      const animalName = sprite.dataset.animalName || '小夥伴';
      const tileName = sprite.dataset.tileName || '動物樂園';
      const baseX = parseFloat(sprite.dataset.baseX) || parseFloat(sprite.style.left) || 50;
      const baseY = parseFloat(sprite.dataset.baseY) || parseFloat(sprite.style.top) || 70;
      const hearts = Math.max(1, Number(sprite.dataset.hearts) || 1);
      const talentLv = Math.max(0, Number(sprite.dataset.talentLv) || 0);
      const bounds = getBounds(isCompact);

      ensureFxElements(sprite);

      const saved = savedPositions.get(uid);
      const actor = {
        uid,
        el: sprite,
        animalId,
        animalName,
        tileName,
        isCompact,
        hearts,
        talentLv,
        x: clamp(saved ? saved.x : baseX, bounds.minX, bounds.maxX),
        y: clamp(saved ? saved.y : baseY, bounds.minY, bounds.maxY),
        facingRight: saved ? Boolean(saved.facingRight) : DEFAULT_FACE_RIGHT.has(animalId),
        state: saved ? saved.state : showcaseStates[idx % showcaseStates.length],
        stateTimer: saved ? Math.max(0.6, saved.stateTimer) : 2.5,
        tx: saved && saved.tx !== undefined ? clamp(saved.tx, bounds.minX, bounds.maxX) : baseX,
        ty: saved && saved.ty !== undefined ? clamp(saved.ty, bounds.minY, bounds.maxY) : baseY,
        walkSpeed: saved && saved.walkSpeed ? saved.walkSpeed : (isCompact ? 16 : 11),
        hovered: false
      };

      if (!saved) {
        const initState = showcaseStates[idx % showcaseStates.length];
        if (initState === 'walking') {
          enterState(actor, 'walking');
          actor.stateTimer = randRange(2.4, 5.0);
        } else {
          enterState(actor, initState, randRange(2.4, 5.2));
        }
      } else if (actor.state === 'walking' && Math.hypot(actor.tx - actor.x, actor.ty - actor.y) < 2) {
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
