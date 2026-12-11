window.FarmStorage = (() => {
  const KEY_V3 = 'hanzi_farm_save_v3';
  const KEY_V2 = 'hanzi_farm_save_v2';
  const PROFILES_META_KEY = 'hanzi_farm_profiles_v1';

  const AVATAR_CATALOG = [
    { id: 'neutral-1', src: './images/avatars/avatar-neutral-1.png?v=72', isNeutral: true, alt: '星夜見習魔法師' },
    { id: 'neutral-2', src: './images/avatars/avatar-neutral-2.png?v=72', isNeutral: true, alt: '森靈草藥魔法師' },
    { id: 'boy-1', src: './images/avatars/avatar-boy-1.png?v=72', isNeutral: false, alt: '烈焰星星魔法師' },
    { id: 'boy-2', src: './images/avatars/avatar-boy-2.png?v=72', isNeutral: false, alt: '銀月學院魔法師' },
    { id: 'girl-1', src: './images/avatars/avatar-girl-1.png?v=72', isNeutral: false, alt: '櫻光星杖魔法師' },
    { id: 'girl-2', src: './images/avatars/avatar-girl-2.png?v=72', isNeutral: false, alt: '紫晶星月魔法師' }
  ];

  function pickRandomNeutralAvatarId() {
    const neutrals = AVATAR_CATALOG.filter((a) => a.isNeutral);
    if (neutrals.length === 0) return AVATAR_CATALOG[0].id;
    return neutrals[Math.floor(Math.random() * neutrals.length)].id;
  }

  function getAvatarMeta(avatarId) {
    return AVATAR_CATALOG.find((a) => a.id === avatarId) || AVATAR_CATALOG[0];
  }

  function createDefaultProfilesMeta() {
    const now = Date.now();
    return {
      activeId: 'p_default',
      profiles: [
        {
          id: 'p_default',
          name: '小冒險家',
          avatarId: pickRandomNeutralAvatarId(),
          storageKey: KEY_V3,
          createdAt: now,
          lastSavedAt: now
        }
      ]
    };
  }

  function loadProfilesMeta() {
    try {
      const raw = localStorage.getItem(PROFILES_META_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
          const validIds = new Set(AVATAR_CATALOG.map((a) => a.id));
          const list = parsed.profiles.map((p, idx) => ({
            id: String(p.id || (idx === 0 ? 'p_default' : `p_${idx}`)),
            name: String(p.name || '小冒險家').trim().slice(0, 16) || '小冒險家',
            avatarId: validIds.has(p.avatarId) ? p.avatarId : pickRandomNeutralAvatarId(),
            storageKey: String(p.storageKey || (idx === 0 ? KEY_V3 : `hanzi_farm_profile_${p.id}`)),
            createdAt: Number(p.createdAt) || Date.now(),
            lastSavedAt: Number(p.lastSavedAt) || Date.now()
          }));
          const activeId = list.some((p) => p.id === parsed.activeId) ? parsed.activeId : list[0].id;
          return { activeId, profiles: list };
        }
      }
    } catch (_) {}
    const fresh = createDefaultProfilesMeta();
    try {
      localStorage.setItem(PROFILES_META_KEY, JSON.stringify(fresh));
    } catch (_) {}
    return fresh;
  }

  function saveProfilesMeta(meta) {
    try {
      localStorage.setItem(PROFILES_META_KEY, JSON.stringify(meta));
    } catch (_) {}
  }

  function getActiveProfile() {
    const meta = loadProfilesMeta();
    return meta.profiles.find((p) => p.id === meta.activeId) || meta.profiles[0];
  }

  function getActiveStorageKey() {
    const prof = getActiveProfile();
    return (prof && prof.storageKey) ? prof.storageKey : KEY_V3;
  }

  const BALLOON_CATALOG = [
    { id: 'cake', kind: 'food', emoji: '🍰', name: '草莓蛋糕', bonusHearts: 2 },
    { id: 'watermelon', kind: 'food', emoji: '🍉', name: '冰涼西瓜', bonusHearts: 2 },
    { id: 'pudding', kind: 'food', emoji: '🍮', name: '焦糖布丁', bonusHearts: 2 },
    { id: 'donut', kind: 'food', emoji: '🍩', name: '草莓甜甜圈', bonusHearts: 2 },
    { id: 'teddy', kind: 'decor', emoji: '🧸', name: '泰迪小熊' },
    { id: 'rainbow', kind: 'decor', emoji: '🌈', name: '彩虹氣球' },
    { id: 'lamp', kind: 'decor', emoji: '🌟', name: '星星夜燈' },
    { id: 'ribbon', kind: 'decor', emoji: '🎀', name: '可愛蝴蝶結' },
    { id: 'guitar', kind: 'decor', emoji: '🎸', name: '迷你吉他' },
    { id: 'treasure', kind: 'decor', emoji: '🎁', name: '驚喜百寶箱' },
    { id: 'sunglasses', kind: 'decor', emoji: '🕶️', name: '星光墨鏡', talentOnly: true },
    { id: 'crown', kind: 'decor', emoji: '👑', name: '閃耀王冠', talentOnly: true }
  ];

  const TALENT_LEVEL_TO_DECOR = {
    1: 'ribbon',
    2: 'sunglasses',
    3: 'crown'
  };

  const BALLOON_MAP = {};
  BALLOON_CATALOG.forEach((item) => {
    BALLOON_MAP[item.id] = item;
  });

  function emptyLessonState() {
    return {
      adopted: [],       // { uid, char, animalId, pose, hearts, talentLevel, talentChars, equippedDecorId, equippedDecorEmoji, equippedDecorName }
      masteredChars: [], // ['未', ...]
      inventory: {},     // { carrot: 1, ... }
      pendingAdoptChars: [], // 3-char stroke batch queued for listening dictation adopt
      gachaCoins: 0,     // 1 coin awarded per adopted animal (kept for save compat)
      gachaSpins: 0,     // Free spins count on farm care gacha machine
      balloonFeeds: {},  // { cake: 1, watermelon: 2, ... }
      balloonDecors: {}, // { teddy: 1, ribbon: 1, ... }
      balloonMigrated: true,
      talentDecorMigrated: true,
      blindStats: {
        bestCombo: 0,
        totalDelivered: 0,
        talentTrainedCount: 0,
        deliveredGifts: []
      }
    };
  }

  function emptyBlindGrade() {
    return {
      gachaPrizes: {},
      gachaSpins: 0
    };
  }

  function resolveKey(gradeOrBookId) {
    if (window.CURRICULUM_CATALOG && typeof window.CURRICULUM_CATALOG.resolveStorageKey === 'function') {
      return window.CURRICULUM_CATALOG.resolveStorageKey(gradeOrBookId);
    }
    if (gradeOrBookId === 'g2' || gradeOrBookId === 'hanlin-g2-s1') return 'g2';
    if (gradeOrBookId === 'g4' || gradeOrBookId === 'kangxuan-g4-s1') return 'g4';
    return String(gradeOrBookId || 'g4');
  }

  function resolveBookId(gradeOrBookId) {
    if (window.CURRICULUM_CATALOG && typeof window.CURRICULUM_CATALOG.resolveBookId === 'function') {
      return window.CURRICULUM_CATALOG.resolveBookId(gradeOrBookId);
    }
    if (gradeOrBookId === 'g2') return 'hanlin-g2-s1';
    if (gradeOrBookId === 'g4') return 'kangxuan-g4-s1';
    return String(gradeOrBookId || 'kangxuan-g4-s1');
  }

  function normalizeBlindRoot(obj) {
    const raw = obj && typeof obj === 'object' ? obj : {};
    const norm = (b) => ({
      gachaPrizes: b && b.gachaPrizes && typeof b.gachaPrizes === 'object' ? b.gachaPrizes : {},
      gachaSpins: Number(b && b.gachaSpins) || 0
    });
    const out = {
      g2: norm(raw.g2),
      g4: norm(raw.g4)
    };
    Object.keys(raw).forEach((k) => {
      if (!out[k]) out[k] = norm(raw[k]);
    });
    return out;
  }

  function emptyBattleBook() {
    return {
      clearedStages: {}, // { stageId: { clears, bestStars, bestScore, total, lastClearedAt } }
      wrongQuestions: [], // up to 40 saved question snapshots
      stats: {
        totalWins: 0,
        totalCorrect: 0,
        totalAnswered: 0,
        bestCombo: 0,
        bossesDefeated: 0
      }
    };
  }

  function normalizeBattleBook(obj) {
    const raw = obj && typeof obj === 'object' ? obj : {};
    const stats = raw.stats && typeof raw.stats === 'object' ? raw.stats : {};
    return {
      clearedStages: raw.clearedStages && typeof raw.clearedStages === 'object' ? { ...raw.clearedStages } : {},
      wrongQuestions: Array.isArray(raw.wrongQuestions) ? raw.wrongQuestions.slice(-40) : [],
      stats: {
        totalWins: Number(stats.totalWins) || 0,
        totalCorrect: Number(stats.totalCorrect) || 0,
        totalAnswered: Number(stats.totalAnswered) || 0,
        bestCombo: Number(stats.bestCombo) || 0,
        bossesDefeated: Number(stats.bossesDefeated) || 0
      }
    };
  }

  function normalizeBattleRoot(obj) {
    const raw = obj && typeof obj === 'object' ? obj : {};
    const out = {};
    Object.keys(raw).forEach((k) => {
      out[k] = normalizeBattleBook(raw[k]);
    });
    return out;
  }

  const WIZARD_RANKS = [
    { level: 0, icon: '🌱', name: '見習魔法學徒', cost: 0,  desc: '剛踏入魔法國語世界的初心學徒，答題與打怪就能收集 💎 鑽石！' },
    { level: 1, icon: '✨', name: '初階魔導見習生', cost: 5,  desc: '學會基本魔力凝聚，開始穩定累積字詞與成語實力！' },
    { level: 2, icon: '🔮', name: '星光魔法使',   cost: 10, desc: '能熟練駕馭星光魔力，陪伴魔法寵物一起成長！' },
    { level: 3, icon: '📜', name: '博學詞彙導師', cost: 18, desc: '對生活詞語、多音字與成語典故都有紮實掌握！' },
    { level: 4, icon: '💎', name: '秘境寶石魔導師', cost: 28, desc: '能分辨形近同音字並鍛造閃耀寶石的高手！' },
    { level: 5, icon: '🌟', name: '聖殿大魔導師', cost: 40, desc: '掌握多重元素與進階語文知識的傑出魔導師！' },
    { level: 6, icon: '👑', name: '皇家星辰賢者', cost: 60, desc: '受全王國敬重的語文賢者，與高階進化寵物並肩作戰！' },
    { level: 7, icon: '🌈', name: '傳說國語魔法王', cost: 85, desc: '最高榮耀稱號！國語生字、詞語、成語與魔法全能王者！' }
  ];

  function emptyAlchemyGrade() {
    return {
      crystals: 0,
      rankLevel: 0,
      potions: [],
      ores: [],
      fusions: [],
      idioms: [],
      gems: {},
      usedGems: {},
      collectedPotions: {},
      usedPotions: {},
      collectedSpells: {},
      usedSpells: {},
      pets: {},
      activePetId: null,
      answerCounts: {},
      mistakeCounts: {},
      mistakeHistory: {},
      lastVariantIdx: {},
      earnedTitles: []
    };
  }

  function normalizeAlchemyGrade(obj) {
    if (!obj || typeof obj !== 'object') return emptyAlchemyGrade();
    const pets = {};
    if (obj.pets && typeof obj.pets === 'object') {
      Object.keys(obj.pets).forEach((pid) => {
        const p = obj.pets[pid] || {};
        const exp = typeof p.exp === 'number' ? p.exp : 0;
        pets[pid] = {
          level: getPetLevelInfo(exp).level,
          exp,
          equippedGem: typeof p.equippedGem === 'string' ? p.equippedGem : null,
          gemExpEarned: Array.isArray(p.gemExpEarned) ? p.gemExpEarned : [],
          absorbedSpells: Array.isArray(p.absorbedSpells) ? p.absorbedSpells : [],
          potionsDrunk: typeof p.potionsDrunk === 'number' ? p.potionsDrunk : 0,
          gemsEaten: Number(p.gemsEaten) || 0,
          spellsAbsorbedCount: Number(p.spellsAbsorbedCount) || 0
        };
      });
    }
    return {
      crystals: typeof obj.crystals === 'number' ? obj.crystals : 0,
      rankLevel: Math.min(WIZARD_RANKS.length - 1, Math.max(0, Number(obj.rankLevel) || 0)),
      potions: Array.isArray(obj.potions) ? obj.potions : [],
      ores: Array.isArray(obj.ores) ? obj.ores : [],
      fusions: Array.isArray(obj.fusions) ? obj.fusions : [],
      idioms: Array.isArray(obj.idioms) ? obj.idioms : [],
      gems: obj.gems && typeof obj.gems === 'object' ? obj.gems : {},
      usedGems: obj.usedGems && typeof obj.usedGems === 'object' ? obj.usedGems : {},
      collectedPotions: obj.collectedPotions && typeof obj.collectedPotions === 'object' ? obj.collectedPotions : {},
      usedPotions: obj.usedPotions && typeof obj.usedPotions === 'object' ? obj.usedPotions : {},
      collectedSpells: obj.collectedSpells && typeof obj.collectedSpells === 'object' ? obj.collectedSpells : {},
      usedSpells: obj.usedSpells && typeof obj.usedSpells === 'object' ? obj.usedSpells : {},
      pets,
      activePetId: typeof obj.activePetId === 'string' && pets[obj.activePetId] ? obj.activePetId : (Object.keys(pets)[0] || null),
      answerCounts: obj.answerCounts && typeof obj.answerCounts === 'object' ? obj.answerCounts : {},
      mistakeCounts: obj.mistakeCounts && typeof obj.mistakeCounts === 'object' ? obj.mistakeCounts : {},
      mistakeHistory: obj.mistakeHistory && typeof obj.mistakeHistory === 'object' ? obj.mistakeHistory : {},
      lastVariantIdx: obj.lastVariantIdx && typeof obj.lastVariantIdx === 'object' ? obj.lastVariantIdx : {},
      earnedTitles: Array.isArray(obj.earnedTitles) ? obj.earnedTitles : []
    };
  }

  const PET_EXP_PER_LEVEL = 60;
  const PET_MAX_LEVEL = 10;

  function getPetLevelInfo(exp = 0) {
    const safeExp = Math.max(0, Number(exp) || 0);
    const level = Math.min(PET_MAX_LEVEL, 1 + Math.floor(safeExp / PET_EXP_PER_LEVEL));
    const isMax = level >= PET_MAX_LEVEL;
    const expIntoLevel = isMax ? PET_EXP_PER_LEVEL : (safeExp % PET_EXP_PER_LEVEL);
    const stageTitle = level >= 9
      ? '👑 傳說聖獸'
      : (level >= 6 ? '🌟 魔導靈獸' : (level >= 3 ? '⭐ 覺醒夥伴' : '🌱 萌芽幼寵'));
    return { level, expIntoLevel, expForNext: PET_EXP_PER_LEVEL, isMax, stageTitle };
  }

  function normalizeAlchemyRoot(obj) {
    const raw = obj && typeof obj === 'object' ? obj : {};
    const out = {
      g2: normalizeAlchemyGrade(raw.g2),
      g4: normalizeAlchemyGrade(raw.g4)
    };
    Object.keys(raw).forEach((k) => {
      if (!out[k]) out[k] = normalizeAlchemyGrade(raw[k]);
    });
    return out;
  }

  function syncSharedPetsIntoRoot(root, priorityGradeKey = null) {
    if (!root || typeof root !== 'object') return {};
    root.alchemy = normalizeAlchemyRoot(root.alchemy);
    if (!root.sharedPets || typeof root.sharedPets !== 'object') root.sharedPets = {};
    const shared = root.sharedPets;
    const mergePet = (pid, src) => {
      if (!src || typeof src !== 'object') return;
      const cur = shared[pid];
      if (!cur) {
        shared[pid] = { ...src };
        shared[pid].level = getPetLevelInfo(shared[pid].exp).level;
        return;
      }
      const nextExp = Math.max(Number(cur.exp) || 0, Number(src.exp) || 0);
      const mergedSpells = Array.from(new Set([...(cur.absorbedSpells || []), ...(src.absorbedSpells || [])]));
      const mergedGems = Array.from(new Set([...(cur.gemExpEarned || []), ...(src.gemExpEarned || [])]));
      shared[pid] = {
        level: getPetLevelInfo(nextExp).level,
        exp: nextExp,
        equippedGem: src.equippedGem || cur.equippedGem || null,
        gemExpEarned: mergedGems,
        absorbedSpells: mergedSpells,
        potionsDrunk: Math.max(Number(cur.potionsDrunk) || 0, Number(src.potionsDrunk) || 0),
        gemsEaten: Math.max(Number(cur.gemsEaten) || 0, Number(src.gemsEaten) || 0),
        spellsAbsorbedCount: Math.max(Number(cur.spellsAbsorbedCount) || 0, Number(src.spellsAbsorbedCount) || 0)
      };
    };
    Object.keys(root.alchemy).forEach((k) => {
      if (k === priorityGradeKey) return;
      const bPets = (root.alchemy[k] && root.alchemy[k].pets) || {};
      Object.keys(bPets).forEach((pid) => mergePet(pid, bPets[pid]));
    });
    if (priorityGradeKey && root.alchemy[priorityGradeKey] && root.alchemy[priorityGradeKey].pets) {
      const pPets = root.alchemy[priorityGradeKey].pets;
      Object.keys(pPets).forEach((pid) => mergePet(pid, pPets[pid]));
    }
    const priAlch = priorityGradeKey ? root.alchemy[priorityGradeKey] : null;
    if (priAlch && priAlch.activePetId && shared[priAlch.activePetId]) {
      root.sharedActivePetId = priAlch.activePetId;
    } else if (!root.sharedActivePetId || !shared[root.sharedActivePetId]) {
      root.sharedActivePetId = Object.keys(shared)[0] || null;
    }
    Object.keys(root.alchemy).forEach((k) => {
      const bucket = root.alchemy[k];
      Object.keys(shared).forEach((pid) => {
        bucket.pets[pid] = { ...shared[pid] };
      });
      if (!bucket.activePetId || !bucket.pets[bucket.activePetId]) {
        bucket.activePetId = root.sharedActivePetId;
      }
    });
    return shared;
  }

  function getAllOwnedPets() {
    const root = loadRoot();
    const shared = syncSharedPetsIntoRoot(root);
    return {
      pets: shared,
      activePetId: root.sharedActivePetId || Object.keys(shared)[0] || null
    };
  }

  function ensureAlchemyBucket(root, gradeOrBookId) {
    const g = resolveKey(gradeOrBookId);
    root.alchemy = normalizeAlchemyRoot(root.alchemy);
    if (!root.alchemy[g]) root.alchemy[g] = emptyAlchemyGrade();
    syncSharedPetsIntoRoot(root, g);
    return { g, alch: root.alchemy[g] };
  }

  function ensureBlindBucket(root, gradeOrBookId) {
    const g = resolveKey(gradeOrBookId);
    root.blindByGrade = normalizeBlindRoot(root.blindByGrade);
    if (!root.blindByGrade[g]) root.blindByGrade[g] = emptyBlindGrade();
    return { g, blind: root.blindByGrade[g] };
  }

  function defaultRoot() {
    return {
      currentGradeId: 'g4',
      currentBookId: 'kangxuan-g4-s1',
      currentLessonId: 'l7',
      portalSelection: null,
      chosenLessonByBook: {},
      chosenLessonNumsByBook: {},
      lastLessonByGrade: { g2: 'g2-l7', g4: 'l7' },
      lessons: {},
      sharedPets: {},
      sharedActivePetId: null,
      alchemy: normalizeAlchemyRoot(null),
      blindByGrade: normalizeBlindRoot(null),
      battleByBook: normalizeBattleRoot(null),
      monsterDex: {}
    };
  }

  function normalizeMonsterDex(obj) {
    const raw = obj && typeof obj === 'object' ? obj : {};
    const out = {};
    Object.keys(raw).forEach((mid) => {
      const rec = raw[mid];
      if (!rec || typeof rec !== 'object') return;
      const count = Math.max(0, Number(rec.count) || 0);
      if (count > 0) {
        out[mid] = {
          count,
          firstDefeatedAt: Number(rec.firstDefeatedAt) || Date.now(),
          lastDefeatedAt: Number(rec.lastDefeatedAt) || Date.now()
        };
      }
    });
    return out;
  }

  function normalizeLesson(obj) {
    if (!obj || typeof obj !== 'object') return emptyLessonState();
    const adopted = Array.isArray(obj.adopted)
      ? obj.adopted.map((a) => ({
          uid: a.uid || `a_${Math.random().toString(36).slice(2, 8)}`,
          char: a.char || '',
          batchChars: Array.isArray(a.batchChars) ? a.batchChars : (a.char ? [a.char] : []),
          animalId: a.animalId || 'rabbit',
          pose: a.pose || 'standing',
          hearts: Number(a.hearts) || 1,
          talentLevel: Math.min(3, Math.max(0, Number(a.talentLevel) || 0)),
          talentChars: Array.isArray(a.talentChars) ? a.talentChars : [],
          equippedDecorId: typeof a.equippedDecorId === 'string' ? a.equippedDecorId : '',
          equippedDecorEmoji: typeof a.equippedDecorEmoji === 'string' ? a.equippedDecorEmoji : '',
          equippedDecorName: typeof a.equippedDecorName === 'string' ? a.equippedDecorName : '',
          lastGiftEmoji: a.lastGiftEmoji || '',
          lastGiftName: a.lastGiftName || ''
        }))
      : [];
    const bs = obj.blindStats && typeof obj.blindStats === 'object' ? obj.blindStats : {};
    const deliveredGifts = Array.isArray(bs.deliveredGifts) ? bs.deliveredGifts : [];
    const balloonFeeds = obj.balloonFeeds && typeof obj.balloonFeeds === 'object' ? { ...obj.balloonFeeds } : {};
    const balloonDecors = obj.balloonDecors && typeof obj.balloonDecors === 'object' ? { ...obj.balloonDecors } : {};
    let balloonMigrated = Boolean(obj.balloonMigrated);
    let talentDecorMigrated = Boolean(obj.talentDecorMigrated);

    if (!balloonMigrated) {
      deliveredGifts.forEach((g) => {
        const meta = g && g.id ? BALLOON_MAP[g.id] : null;
        if (!meta) return;
        if (meta.kind === 'food') {
          balloonFeeds[meta.id] = (Number(balloonFeeds[meta.id]) || 0) + 1;
        } else {
          balloonDecors[meta.id] = (Number(balloonDecors[meta.id]) || 0) + 1;
        }
      });
      adopted.forEach((a) => {
        if (!a.equippedDecorId && a.lastGiftEmoji) {
          const match = BALLOON_CATALOG.find((c) => c.kind === 'decor' && c.emoji === a.lastGiftEmoji);
          if (match) {
            a.equippedDecorId = match.id;
            a.equippedDecorEmoji = match.emoji;
            a.equippedDecorName = match.name;
            if ((Number(balloonDecors[match.id]) || 0) < 1) {
              balloonDecors[match.id] = 1;
            }
          }
        }
        a.lastGiftEmoji = '';
        a.lastGiftName = '';
      });
      balloonMigrated = true;
    }

    if (!talentDecorMigrated) {
      adopted.forEach((a) => {
        const lv = Math.min(3, Math.max(0, Number(a.talentLevel) || 0));
        if (lv >= 1) {
          for (let step = 1; step <= lv; step += 1) {
            const dId = TALENT_LEVEL_TO_DECOR[step];
            if (dId) {
              balloonDecors[dId] = (Number(balloonDecors[dId]) || 0) + 1;
            }
          }
          if (!a.equippedDecorId) {
            const topId = TALENT_LEVEL_TO_DECOR[lv];
            const topMeta = BALLOON_MAP[topId];
            if (topMeta) {
              a.equippedDecorId = topMeta.id;
              a.equippedDecorEmoji = topMeta.emoji;
              a.equippedDecorName = topMeta.name;
            }
          }
        }
      });
      talentDecorMigrated = true;
    }

    const equippedCountById = {};
    adopted.forEach((a) => {
      if (a.equippedDecorId) {
        equippedCountById[a.equippedDecorId] = (equippedCountById[a.equippedDecorId] || 0) + 1;
      }
    });
    Object.keys(equippedCountById).forEach((dId) => {
      if ((Number(balloonDecors[dId]) || 0) < equippedCountById[dId]) {
        balloonDecors[dId] = equippedCountById[dId];
      }
    });

    return {
      adopted,
      masteredChars: Array.isArray(obj.masteredChars) ? obj.masteredChars : [],
      inventory: obj.inventory && typeof obj.inventory === 'object' ? obj.inventory : {},
      pendingAdoptChars: Array.isArray(obj.pendingAdoptChars) ? obj.pendingAdoptChars.filter(Boolean) : [],
      gachaCoins: Math.max(0, Number(obj.gachaCoins) || 0),
      gachaSpins: Math.max(0, Number(obj.gachaSpins) || 0),
      balloonFeeds,
      balloonDecors,
      balloonMigrated,
      talentDecorMigrated,
      blindStats: {
        bestCombo: Number(bs.bestCombo) || 0,
        totalDelivered: Number(bs.totalDelivered) || 0,
        talentTrainedCount: Number(bs.talentTrainedCount) || 0,
        deliveredGifts
      }
    };
  }

  function loadRoot() {
    const activeKey = getActiveStorageKey();
    try {
      const rawV3 = localStorage.getItem(activeKey);
      if (rawV3) {
        const parsed = JSON.parse(rawV3);
        const lessons = {};
        if (parsed.lessons && typeof parsed.lessons === 'object') {
          Object.keys(parsed.lessons).forEach((lid) => {
            lessons[lid] = normalizeLesson(parsed.lessons[lid]);
          });
        }
        const legacyLesson = parsed.currentLessonId || 'l7';
        const inferredGrade = parsed.currentGradeId || (legacyLesson.startsWith('g2-') ? 'g2' : 'g4');
        const currentBookId = resolveBookId(parsed.currentBookId || inferredGrade);
        const lastLessonByGrade = Object.assign(
          {
            g2: legacyLesson.startsWith('g2-') ? legacyLesson : 'g2-l7',
            g4: legacyLesson.startsWith('g2-') ? 'l7' : legacyLesson
          },
          parsed.lastLessonByGrade && typeof parsed.lastLessonByGrade === 'object' ? parsed.lastLessonByGrade : {}
        );
        const chosenLessonByBook = parsed.chosenLessonByBook && typeof parsed.chosenLessonByBook === 'object'
          ? { ...parsed.chosenLessonByBook }
          : {};
        const chosenLessonNumsByBook = parsed.chosenLessonNumsByBook && typeof parsed.chosenLessonNumsByBook === 'object'
          ? { ...parsed.chosenLessonNumsByBook }
          : {};
        const parseLNum = (lid) => {
          const m = String(lid || '').match(/(\d+)$/);
          return m ? Number(m[1]) : null;
        };
        let portalSelection = null;
        if (parsed.portalSelection && typeof parsed.portalSelection === 'object' && parsed.portalSelection.bookId) {
          const pBookId = resolveBookId(parsed.portalSelection.bookId);
          const pLessonId = parsed.portalSelection.lessonId || null;
          let pNums = Array.isArray(parsed.portalSelection.lessonNums)
            ? parsed.portalSelection.lessonNums.map(Number).filter((n) => Number.isFinite(n) && n > 0)
            : (Array.isArray(chosenLessonNumsByBook[pBookId]) ? chosenLessonNumsByBook[pBookId] : []);
          if (pNums.length === 0 && pLessonId) {
            const n = parseLNum(pLessonId);
            if (n) pNums = [n];
          }
          portalSelection = { bookId: pBookId, lessonId: pLessonId, lessonNums: pNums };
          if (pLessonId && !chosenLessonByBook[pBookId]) {
            chosenLessonByBook[pBookId] = pLessonId;
          }
          if (pNums.length > 0 && !Array.isArray(chosenLessonNumsByBook[pBookId])) {
            chosenLessonNumsByBook[pBookId] = pNums;
          }
        } else if (parsed.currentBookId || parsed.currentLessonId) {
          const derivedLesson = lastLessonByGrade[currentBookId] || (parsed.currentLessonId ? legacyLesson : null);
          const dn = parseLNum(derivedLesson);
          const dNums = Array.isArray(chosenLessonNumsByBook[currentBookId])
            ? chosenLessonNumsByBook[currentBookId]
            : (dn ? [dn] : []);
          portalSelection = { bookId: currentBookId, lessonId: derivedLesson || null, lessonNums: dNums };
          if (derivedLesson && !chosenLessonByBook[currentBookId]) {
            chosenLessonByBook[currentBookId] = derivedLesson;
          }
          if (dNums.length > 0 && !Array.isArray(chosenLessonNumsByBook[currentBookId])) {
            chosenLessonNumsByBook[currentBookId] = dNums;
          }
        }
        return {
          currentGradeId: inferredGrade,
          currentBookId,
          currentLessonId: legacyLesson,
          portalSelection,
          chosenLessonByBook,
          chosenLessonNumsByBook,
          lastLessonByGrade,
          lessons,
          sharedPets: (parsed.sharedPets && typeof parsed.sharedPets === 'object') ? parsed.sharedPets : {},
          sharedActivePetId: parsed.sharedActivePetId || null,
          alchemy: normalizeAlchemyRoot(parsed.alchemy),
          blindByGrade: normalizeBlindRoot(parsed.blindByGrade),
          battleByBook: normalizeBattleRoot(parsed.battleByBook),
          monsterDex: normalizeMonsterDex(parsed.monsterDex)
        };
      }

      // Migrate v2 L7 save only for primary default key
      if (activeKey === KEY_V3) {
        const rawV2 = localStorage.getItem(KEY_V2);
        if (rawV2) {
          const v2 = normalizeLesson(JSON.parse(rawV2));
          const migrated = {
            currentGradeId: 'g4',
            currentBookId: 'kangxuan-g4-s1',
            currentLessonId: 'l7',
            lastLessonByGrade: { g2: 'g2-l7', g4: 'l7' },
            lessons: { l7: v2 },
            alchemy: normalizeAlchemyRoot(null),
            blindByGrade: normalizeBlindRoot(null),
            battleByBook: normalizeBattleRoot(null),
            monsterDex: {}
          };
          localStorage.setItem(KEY_V3, JSON.stringify(migrated));
          return migrated;
        }
      }

      return defaultRoot();
    } catch {
      return defaultRoot();
    }
  }

  function saveRoot(root) {
    const activeKey = getActiveStorageKey();
    localStorage.setItem(activeKey, JSON.stringify(root));
    const meta = loadProfilesMeta();
    const prof = meta.profiles.find((p) => p.id === meta.activeId);
    if (prof) {
      prof.lastSavedAt = Date.now();
      saveProfilesMeta(meta);
    }
  }

  function getCurrentBookId() {
    const r = loadRoot();
    return resolveBookId(r.currentBookId || r.currentGradeId);
  }

  function setCurrentBook(bookIdOrLegacy) {
    const bid = resolveBookId(bookIdOrLegacy);
    const key = resolveKey(bid);
    const root = loadRoot();
    root.currentBookId = bid;
    root.currentGradeId = key;
    if (root.lastLessonByGrade) {
      root.currentLessonId = root.lastLessonByGrade[bid] || root.lastLessonByGrade[key] || root.currentLessonId;
    }
    saveRoot(root);
    return root;
  }

  function getCurrentGradeId() {
    return getCurrentBookId();
  }

  function setCurrentGrade(gradeId) {
    return setCurrentBook(gradeId);
  }

  function getGradeLessonId(gradeId, fallbackId) {
    const root = loadRoot();
    const map = root.lastLessonByGrade || {};
    const bid = resolveBookId(gradeId);
    const key = resolveKey(bid);
    return map[bid] || map[key] || fallbackId;
  }

  function getPortalSelection() {
    return loadRoot().portalSelection || null;
  }

  function getChosenLessonForBook(bookId) {
    const root = loadRoot();
    const bid = resolveBookId(bookId);
    const map = root.chosenLessonByBook || {};
    return map[bid] || null;
  }

  function parseTrailingNum(lid) {
    const m = String(lid || '').match(/(\d+)$/);
    return m ? Number(m[1]) : null;
  }

  function getSelectedLessonNums(bookId) {
    const root = loadRoot();
    const bid = resolveBookId(bookId);
    const numsMap = root.chosenLessonNumsByBook || {};
    if (Array.isArray(numsMap[bid]) && numsMap[bid].length > 0) {
      return numsMap[bid].map(Number).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
    }
    const chosenId = (root.chosenLessonByBook || {})[bid];
    const n = parseTrailingNum(chosenId);
    return n ? [n] : null;
  }

  function setSelectedLessonNums(bookId, nums, primaryLessonId = null) {
    const bid = resolveBookId(bookId);
    const key = resolveKey(bid);
    const root = loadRoot();
    const cleanNums = Array.from(new Set((nums || []).map(Number).filter((n) => Number.isFinite(n) && n > 0))).sort((a, b) => a - b);
    root.currentBookId = bid;
    root.currentGradeId = key;
    if (!root.chosenLessonNumsByBook || typeof root.chosenLessonNumsByBook !== 'object') {
      root.chosenLessonNumsByBook = {};
    }
    if (!root.chosenLessonByBook || typeof root.chosenLessonByBook !== 'object') {
      root.chosenLessonByBook = {};
    }
    root.chosenLessonNumsByBook[bid] = cleanNums;
    root.portalSelection = {
      bookId: bid,
      lessonId: primaryLessonId || null,
      lessonNums: cleanNums
    };
    if (primaryLessonId) {
      root.currentLessonId = primaryLessonId;
      root.chosenLessonByBook[bid] = primaryLessonId;
      if (!root.lastLessonByGrade || typeof root.lastLessonByGrade !== 'object') {
        root.lastLessonByGrade = { g2: 'g2-l7', g4: 'l7' };
      }
      root.lastLessonByGrade[bid] = primaryLessonId;
      if (key !== bid) root.lastLessonByGrade[key] = primaryLessonId;
    }
    saveRoot(root);
    return root;
  }

  function setPortalSelection(bookId, lessonId) {
    const bid = resolveBookId(bookId);
    const key = resolveKey(bid);
    const root = loadRoot();
    root.currentBookId = bid;
    root.currentGradeId = key;
    const nums = lessonId ? getSelectedLessonNums(bid) || (parseTrailingNum(lessonId) ? [parseTrailingNum(lessonId)] : []) : [];
    root.portalSelection = {
      bookId: bid,
      lessonId: lessonId || null,
      lessonNums: nums
    };
    if (!root.chosenLessonByBook || typeof root.chosenLessonByBook !== 'object') {
      root.chosenLessonByBook = {};
    }
    if (lessonId) {
      root.currentLessonId = lessonId;
      if (!root.lastLessonByGrade || typeof root.lastLessonByGrade !== 'object') {
        root.lastLessonByGrade = { g2: 'g2-l7', g4: 'l7' };
      }
      root.lastLessonByGrade[bid] = lessonId;
      if (key !== bid) root.lastLessonByGrade[key] = lessonId;
      root.chosenLessonByBook[bid] = lessonId;
    }
    saveRoot(root);
    return root;
  }

  function setGradeLesson(gradeId, lessonId) {
    const root = loadRoot();
    const bid = resolveBookId(gradeId);
    const key = resolveKey(bid);
    root.currentBookId = bid;
    root.currentGradeId = key;
    root.currentLessonId = lessonId;
    const n = parseTrailingNum(lessonId);
    const prevNums = Array.isArray((root.chosenLessonNumsByBook || {})[bid]) ? root.chosenLessonNumsByBook[bid] : [];
    const nextNums = (n && !prevNums.includes(n)) ? [n] : (prevNums.length > 0 ? prevNums : (n ? [n] : []));
    root.portalSelection = { bookId: bid, lessonId: lessonId || null, lessonNums: nextNums };
    if (!root.chosenLessonByBook || typeof root.chosenLessonByBook !== 'object') {
      root.chosenLessonByBook = {};
    }
    if (!root.chosenLessonNumsByBook || typeof root.chosenLessonNumsByBook !== 'object') {
      root.chosenLessonNumsByBook = {};
    }
    if (lessonId) {
      root.chosenLessonByBook[bid] = lessonId;
      root.chosenLessonNumsByBook[bid] = nextNums;
    }
    if (!root.lastLessonByGrade || typeof root.lastLessonByGrade !== 'object') {
      root.lastLessonByGrade = { g2: 'g2-l7', g4: 'l7' };
    }
    root.lastLessonByGrade[bid] = lessonId;
    if (key !== bid) root.lastLessonByGrade[key] = lessonId;
    saveRoot(root);
    return root;
  }

  function getCurrentLessonId() {
    return loadRoot().currentLessonId || 'l7';
  }

  function setCurrentLesson(lessonId) {
    const root = loadRoot();
    const bid = lessonId && lessonId.startsWith('g2-') ? 'hanlin-g2-s1' : (root.currentBookId || 'kangxuan-g4-s1');
    return setGradeLesson(bid, lessonId);
  }

  function getGradeStats(lessonsList) {
    const root = loadRoot();
    let mastered = 0;
    let totalChars = 0;
    let adopted = 0;
    (lessonsList || []).forEach((lesson) => {
      const save = normalizeLesson(root.lessons[lesson.id]);
      mastered += save.masteredChars.length;
      totalChars += (lesson.characters || []).length;
      adopted += save.adopted.length;
    });
    return { mastered, totalChars, adopted };
  }

  function getGradeTownSummary(gradeNum) {
    const root = loadRoot();
    const g = Number(gradeNum) || 4;
    let totalMastered = 0;
    let totalAdopted = 0;
    const prefixRe = new RegExp(`-g${g}-s\\d+-l\\d+$`);
    Object.entries(root.lessons || {}).forEach(([lid, lData]) => {
      let matches = prefixRe.test(lid);
      if (!matches && g === 2 && /^g2-l\d+$/.test(lid)) matches = true;
      if (!matches && g === 4 && /^l\d+$/.test(lid)) matches = true;
      if (!matches) return;
      const norm = normalizeLesson(lData);
      totalMastered += (norm.masteredChars || []).length;
      totalAdopted += (norm.adopted || []).length;
    });
    const unlockedTiles = Math.min(12, Math.max(1, 1 + Math.floor((totalMastered + totalAdopted * 2) / 3)));
    return {
      gradeNum: g,
      totalMastered,
      totalAdopted,
      unlockedTiles
    };
  }

  function getLessonState(lessonId) {
    const root = loadRoot();
    return normalizeLesson(root.lessons[lessonId]);
  }

  function addAdoption(lessonId, entry) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    lesson.adopted.push({
      uid: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      char: entry.char,
      animalId: entry.animalId,
      pose: entry.pose || 'standing',
      hearts: 1
    });
    if (entry.char && !lesson.masteredChars.includes(entry.char)) {
      lesson.masteredChars.push(entry.char);
    }
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return lesson;
  }

  function addFeed(lessonId, feedId, amount = 1) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    lesson.inventory[feedId] = (lesson.inventory[feedId] || 0) + amount;
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return lesson;
  }

  function markCharMastered(lessonId, char) {
    if (!lessonId || !char) return null;
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    if (!lesson.masteredChars.includes(char)) {
      lesson.masteredChars.push(char);
      root.lessons[lessonId] = lesson;
      saveRoot(root);
    }
    return lesson;
  }

  function recordFeedPurchaseChar(lessonId, feedId, char) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    lesson.inventory[feedId] = (lesson.inventory[feedId] || 0) + 1;
    if (!Array.isArray(lesson.pendingAdoptChars)) lesson.pendingAdoptChars = [];
    if (char && !lesson.pendingAdoptChars.includes(char)) {
      lesson.pendingAdoptChars.push(char);
    }
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return {
      data: lesson,
      pendingChars: lesson.pendingAdoptChars,
      pendingCount: lesson.pendingAdoptChars.length
    };
  }

  function completeBatchAdoption(lessonId, { chars = [], animalId, pose = 'standing', consumeFeedId = null } = {}) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    const cleanChars = (Array.isArray(chars) ? chars : []).filter(Boolean);
    cleanChars.forEach((ch) => {
      if (!lesson.masteredChars.includes(ch)) {
        lesson.masteredChars.push(ch);
      }
    });
    lesson.adopted.push({
      uid: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      char: cleanChars[0] || '',
      batchChars: cleanChars,
      animalId: animalId || 'rabbit',
      pose: pose || 'standing',
      hearts: 1
    });
    if (consumeFeedId && (Number(lesson.inventory[consumeFeedId]) || 0) > 0) {
      lesson.inventory[consumeFeedId] -= 1;
      if (lesson.inventory[consumeFeedId] <= 0) delete lesson.inventory[consumeFeedId];
    }
    lesson.pendingAdoptChars = (lesson.pendingAdoptChars || []).filter((ch) => !cleanChars.includes(ch));
    lesson.gachaCoins = (Number(lesson.gachaCoins) || 0) + 1;
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { data: lesson, gachaCoins: lesson.gachaCoins };
  }

  function spinCareGacha(lessonId) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    const currentCoins = Math.max(0, Number(lesson.gachaCoins) || 0);
    if (currentCoins > 0) {
      lesson.gachaCoins = currentCoins - 1;
    }
    lesson.gachaSpins = (Number(lesson.gachaSpins) || 0) + 1;
    const pool = BALLOON_CATALOG.filter((item) => !item.talentOnly);
    const pick = pool[Math.floor(Math.random() * pool.length)] || BALLOON_CATALOG[0];
    if (pick.kind === 'food') {
      lesson.balloonFeeds[pick.id] = (Number(lesson.balloonFeeds[pick.id]) || 0) + 1;
    } else {
      lesson.balloonDecors[pick.id] = (Number(lesson.balloonDecors[pick.id]) || 0) + 1;
    }
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { ok: true, item: pick, coins: lesson.gachaCoins, spins: lesson.gachaSpins, data: lesson };
  }

  function consumeFeed(lessonId, feedId, amount = 1) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    const current = Number(lesson.inventory[feedId]) || 0;
    if (current < amount) {
      return { ok: false, remaining: current };
    }
    const remaining = current - amount;
    if (remaining <= 0) {
      delete lesson.inventory[feedId];
    } else {
      lesson.inventory[feedId] = remaining;
    }
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { ok: true, remaining, data: lesson };
  }

  function consumeOneAdoptedAnimal(lessonId) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    if (!Array.isArray(lesson.adopted) || lesson.adopted.length === 0) {
      return { ok: false, eaten: null, remainingCount: 0 };
    }
    const eaten = lesson.adopted.pop();
    const lostChars = Array.isArray(eaten && eaten.batchChars) && eaten.batchChars.length > 0
      ? eaten.batchChars
      : (eaten && eaten.char ? [eaten.char] : []);
    lostChars.forEach((lostCh) => {
      const stillHasChar = lesson.adopted.some((a) =>
        a.char === lostCh || (Array.isArray(a.batchChars) && a.batchChars.includes(lostCh))
      );
      if (!stillHasChar) {
        lesson.masteredChars = (lesson.masteredChars || []).filter((c) => c !== lostCh);
      }
    });
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { ok: true, eaten, remainingCount: lesson.adopted.length, data: lesson };
  }

  function getLessonWritingGate(lesson) {
    if (!lesson || !lesson.id) {
      return { lessonId: '', lessonNum: 0, lessonTitle: '', done: 0, total: 0, remaining: 0, unlocked: false, adoptedCount: 0 };
    }
    const save = getLessonState(lesson.id);
    const chars = Array.isArray(lesson.characters) ? lesson.characters : [];
    const charSet = new Set(chars.map((c) => c.char));
    const done = (save.masteredChars || []).filter((ch) => charSet.has(ch)).length;
    const total = chars.length;
    const remaining = Math.max(0, total - done);
    return {
      lessonId: lesson.id,
      lessonNum: Number(lesson.num) || 0,
      lessonTitle: lesson.title || '',
      done,
      total,
      remaining,
      unlocked: total > 0 && done >= total,
      adoptedCount: (save.adopted || []).length
    };
  }

  function grantWritingPetReward(bookIdOrGrade, expGain = 15, crystalGain = 1) {
    const ensured = ensureStarterPet(bookIdOrGrade, 'starfox');
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, bookIdOrGrade);
    const petId = ensured.petId || alch.activePetId || 'starfox';
    const pet = alch.pets[petId];
    if (pet) {
      pet.exp = (Number(pet.exp) || 0) + Number(expGain || 0);
      pet.level = getPetLevelInfo(pet.exp).level;
    }
    alch.crystals = (Number(alch.crystals) || 0) + Number(crystalGain || 0);
    saveRoot(root);
    return {
      petId,
      expGain: Number(expGain || 0),
      crystalGain: Number(crystalGain || 0),
      level: pet ? pet.level : 1,
      crystals: alch.crystals
    };
  }

  function feedAnimal(lessonId, uid, feedId, bonusHearts = 1) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    if (!lesson.inventory[feedId] || lesson.inventory[feedId] <= 0) return null;
    const target = lesson.adopted.find((a) => a.uid === uid);
    if (!target) return null;
    lesson.inventory[feedId] -= 1;
    if (lesson.inventory[feedId] <= 0) delete lesson.inventory[feedId];
    target.hearts = (target.hearts || 1) + bonusHearts;
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { data: lesson, target };
  }

  function clearLesson(lessonId) {
    const root = loadRoot();
    root.lessons[lessonId] = emptyLessonState();
    saveRoot(root);
    return root.lessons[lessonId];
  }

  function getAlchemyState(gradeId) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    return normalizeAlchemyGrade(alch);
  }

  function recordAlchemyMistake(gradeId, itemId) {
    if (!itemId) return { mistakeCount: 0, historyCount: 0 };
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    if (!alch.mistakeCounts || typeof alch.mistakeCounts !== 'object') alch.mistakeCounts = {};
    if (!alch.mistakeHistory || typeof alch.mistakeHistory !== 'object') alch.mistakeHistory = {};
    alch.mistakeCounts[itemId] = Math.min(8, (alch.mistakeCounts[itemId] || 0) + 1);
    alch.mistakeHistory[itemId] = (alch.mistakeHistory[itemId] || 0) + 1;
    saveRoot(root);
    return {
      mistakeCount: alch.mistakeCounts[itemId],
      historyCount: alch.mistakeHistory[itemId]
    };
  }

  function setAlchemyLastVariant(gradeId, itemId, variantIdx) {
    if (!itemId) return;
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    if (!alch.lastVariantIdx || typeof alch.lastVariantIdx !== 'object') alch.lastVariantIdx = {};
    alch.lastVariantIdx[itemId] = variantIdx;
    saveRoot(root);
  }

  function recordAlchemyWin(gradeId, category, itemId, crystalReward = 1, gemId = null, potionRewardId = null, spellRewardId = null, hadMistake = false) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    if (Array.isArray(alch[category]) && itemId && !alch[category].includes(itemId)) {
      alch[category].push(itemId);
    }
    if (itemId) {
      if (!alch.answerCounts || typeof alch.answerCounts !== 'object') alch.answerCounts = {};
      alch.answerCounts[itemId] = (alch.answerCounts[itemId] || 0) + 1;
      if (!alch.mistakeCounts || typeof alch.mistakeCounts !== 'object') alch.mistakeCounts = {};
      if (!hadMistake && (alch.mistakeCounts[itemId] || 0) > 0) {
        alch.mistakeCounts[itemId] = Math.max(0, alch.mistakeCounts[itemId] - 1);
      } else if (hadMistake) {
        alch.mistakeCounts[itemId] = Math.max(1, alch.mistakeCounts[itemId] || 0);
      }
    }
    alch.crystals = (alch.crystals || 0) + (crystalReward || 0);
    if (gemId) {
      if (!alch.gems || typeof alch.gems !== 'object') alch.gems = {};
      alch.gems[gemId] = (alch.gems[gemId] || 0) + 1;
    }
    if (potionRewardId) {
      if (!alch.collectedPotions || typeof alch.collectedPotions !== 'object') alch.collectedPotions = {};
      alch.collectedPotions[potionRewardId] = (alch.collectedPotions[potionRewardId] || 0) + 1;
    }
    if (spellRewardId) {
      if (!alch.collectedSpells || typeof alch.collectedSpells !== 'object') alch.collectedSpells = {};
      alch.collectedSpells[spellRewardId] = (alch.collectedSpells[spellRewardId] || 0) + 1;
    }
    saveRoot(root);
    return alch;
  }

  function awardAlchemyTitle(gradeId, titleId) {
    if (!titleId) return false;
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    if (!Array.isArray(alch.earnedTitles)) alch.earnedTitles = [];
    if (alch.earnedTitles.includes(titleId)) return false;
    alch.earnedTitles.push(titleId);
    saveRoot(root);
    return true;
  }

  function getWizardRankInfo(gradeId) {
    const alch = getAlchemyState(gradeId);
    const rankLevel = Math.min(WIZARD_RANKS.length - 1, Math.max(0, Number(alch.rankLevel) || 0));
    const current = WIZARD_RANKS[rankLevel] || WIZARD_RANKS[0];
    const next = WIZARD_RANKS[rankLevel + 1] || null;
    const crystals = Math.max(0, Number(alch.crystals) || 0);
    const isMax = !next;
    const needed = next ? next.cost : 0;
    const canUpgrade = Boolean(next && crystals >= next.cost);
    const progressPct = next ? Math.min(100, Math.round((crystals / Math.max(1, next.cost)) * 100)) : 100;
    return {
      rankLevel,
      current,
      next,
      isMax,
      crystals,
      needed,
      canUpgrade,
      progressPct,
      ranks: WIZARD_RANKS
    };
  }

  function upgradeWizardRank(gradeId) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    const rankLevel = Math.min(WIZARD_RANKS.length - 1, Math.max(0, Number(alch.rankLevel) || 0));
    const current = WIZARD_RANKS[rankLevel] || WIZARD_RANKS[0];
    const next = WIZARD_RANKS[rankLevel + 1] || null;
    const crystals = Math.max(0, Number(alch.crystals) || 0);
    if (!next) {
      return { ok: false, reason: 'max_rank', info: getWizardRankInfo(gradeId) };
    }
    if (crystals < next.cost) {
      return { ok: false, reason: 'not_enough_crystals', info: getWizardRankInfo(gradeId) };
    }
    alch.crystals = crystals - next.cost;
    alch.rankLevel = next.level;
    saveRoot(root);
    return {
      ok: true,
      prevRank: current,
      newRank: next,
      remainingCrystals: alch.crystals,
      info: getWizardRankInfo(gradeId)
    };
  }

  function unlockMagicPet(gradeId, petId) {
    if (!petId) return false;
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    if (alch.pets[petId]) return false;
    alch.pets[petId] = {
      level: 1,
      exp: 0,
      equippedGem: null,
      gemExpEarned: [],
      absorbedSpells: [],
      potionsDrunk: 0,
      gemsEaten: 0,
      spellsAbsorbedCount: 0
    };
    if (!alch.activePetId) {
      alch.activePetId = petId;
    }
    syncSharedPetsIntoRoot(root, resolveKey(gradeId));
    saveRoot(root);
    return true;
  }

  function setActiveMagicPet(gradeId, petId) {
    const root = loadRoot();
    const g = resolveKey(gradeId);
    const { alch } = ensureAlchemyBucket(root, gradeId);
    if (!alch.pets[petId]) return alch;
    alch.activePetId = petId;
    root.sharedActivePetId = petId;
    syncSharedPetsIntoRoot(root, g);
    saveRoot(root);
    return alch;
  }

  function drinkPotionForPet(gradeId, petId, potionId) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    const pet = alch.pets[petId];
    const avail = (alch.collectedPotions[potionId] || 0) - (alch.usedPotions[potionId] || 0);
    if (!pet || avail <= 0) return { ok: false };
    alch.usedPotions[potionId] = (alch.usedPotions[potionId] || 0) + 1;
    pet.potionsDrunk = (pet.potionsDrunk || 0) + 1;
    const oldLevel = getPetLevelInfo(pet.exp).level;
    pet.exp = (pet.exp || 0) + 35;
    const newLevel = getPetLevelInfo(pet.exp).level;
    pet.level = newLevel;
    syncSharedPetsIntoRoot(root, resolveKey(gradeId));
    saveRoot(root);
    return { ok: true, expGained: 35, oldLevel, newLevel, leveledUp: newLevel > oldLevel, pet };
  }

  function equipGemForPet(gradeId, petId, gemId) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    const pet = alch.pets[petId];
    if (!pet || (alch.gems[gemId] || 0) <= 0) return { ok: false };
    pet.equippedGem = gemId;
    const oldLevel = getPetLevelInfo(pet.exp).level;
    let expGained = 0;
    if (!pet.gemExpEarned.includes(gemId)) {
      pet.gemExpEarned.push(gemId);
      pet.exp = (pet.exp || 0) + 30;
      expGained = 30;
    }
    const newLevel = getPetLevelInfo(pet.exp).level;
    pet.level = newLevel;
    syncSharedPetsIntoRoot(root, resolveKey(gradeId));
    saveRoot(root);
    return { ok: true, expGained, oldLevel, newLevel, leveledUp: newLevel > oldLevel, pet };
  }

  function eatGemForPet(gradeId, petId, gemId) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    const pet = alch.pets[petId];
    const avail = (alch.gems[gemId] || 0) - (alch.usedGems[gemId] || 0);
    if (!pet || avail <= 0) return { ok: false };
    alch.usedGems[gemId] = (alch.usedGems[gemId] || 0) + 1;
    pet.gemsEaten = (pet.gemsEaten || 0) + 1;
    const oldLevel = getPetLevelInfo(pet.exp).level;
    pet.exp = (pet.exp || 0) + 30;
    const newLevel = getPetLevelInfo(pet.exp).level;
    pet.level = newLevel;
    syncSharedPetsIntoRoot(root, resolveKey(gradeId));
    saveRoot(root);
    return { ok: true, expGained: 30, oldLevel, newLevel, leveledUp: newLevel > oldLevel, pet };
  }

  function absorbSpellForPet(gradeId, petId, spellId) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, gradeId);
    const pet = alch.pets[petId];
    const avail = (alch.collectedSpells[spellId] || 0) - (alch.usedSpells[spellId] || 0);
    if (!pet || avail <= 0) return { ok: false };
    alch.usedSpells[spellId] = (alch.usedSpells[spellId] || 0) + 1;
    if (!pet.absorbedSpells.includes(spellId)) {
      pet.absorbedSpells.push(spellId);
    }
    pet.spellsAbsorbedCount = (pet.spellsAbsorbedCount || 0) + 1;
    const oldLevel = getPetLevelInfo(pet.exp).level;
    pet.exp = (pet.exp || 0) + 40;
    const newLevel = getPetLevelInfo(pet.exp).level;
    pet.level = newLevel;
    syncSharedPetsIntoRoot(root, resolveKey(gradeId));
    saveRoot(root);
    return { ok: true, alreadyAbsorbed: false, expGained: 40, oldLevel, newLevel, leveledUp: newLevel > oldLevel, pet };
  }

  function getBlindGradeState(gradeId) {
    const root = loadRoot();
    const { blind } = ensureBlindBucket(root, gradeId);
    return blind;
  }

  function upgradeAnimalTalent(lessonId, uid, char, fallbackAnimalId = 'rabbit') {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    let target = uid ? lesson.adopted.find((a) => a.uid === uid) : null;
    let autoAdopted = false;
    if (!target) {
      if (lesson.adopted.length > 0 && !uid) {
        target = lesson.adopted[0];
      } else {
        autoAdopted = true;
        target = {
          uid: `a_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          char: char || '',
          animalId: fallbackAnimalId || 'rabbit',
          pose: 'standing',
          hearts: 2,
          talentLevel: 0,
          talentChars: []
        };
        lesson.adopted.push(target);
      }
    }
    const oldLevel = Math.min(3, Math.max(0, Number(target.talentLevel) || 0));
    target.talentLevel = Math.min(3, oldLevel + 1);
    target.hearts = (Number(target.hearts) || 1) + 1;
    if (target.talentLevel > oldLevel) {
      const unlockId = TALENT_LEVEL_TO_DECOR[target.talentLevel];
      const unlockMeta = unlockId ? BALLOON_MAP[unlockId] : null;
      if (unlockMeta) {
        lesson.balloonDecors[unlockId] = (Number(lesson.balloonDecors[unlockId]) || 0) + 1;
        target.equippedDecorId = unlockMeta.id;
        target.equippedDecorEmoji = unlockMeta.emoji;
        target.equippedDecorName = unlockMeta.name;
      }
    }
    if (!Array.isArray(target.talentChars)) target.talentChars = [];
    if (char && !target.talentChars.includes(char)) {
      target.talentChars.push(char);
    }
    lesson.blindStats.talentTrainedCount = (lesson.blindStats.talentTrainedCount || 0) + 1;
    if (char && !lesson.masteredChars.includes(char)) {
      lesson.masteredChars.push(char);
    }
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { lesson, target, oldLevel, newLevel: target.talentLevel, autoAdopted };
  }

  function recordGachaWin(gradeId, lessonId, prizeId, bonusFeeds = []) {
    const root = loadRoot();
    const { blind: gradeBlind } = ensureBlindBucket(root, gradeId);
    if (prizeId) {
      gradeBlind.gachaPrizes[prizeId] = (gradeBlind.gachaPrizes[prizeId] || 0) + 1;
    }
    gradeBlind.gachaSpins = (gradeBlind.gachaSpins || 0) + 1;

    const lesson = normalizeLesson(root.lessons[lessonId]);
    (bonusFeeds || []).forEach((bf) => {
      if (bf && bf.feedId) {
        lesson.inventory[bf.feedId] = (lesson.inventory[bf.feedId] || 0) + (Number(bf.amount) || 1);
      }
    });
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { gradeBlind, lesson };
  }

  function recordBalloonDelivery(lessonId, char, currentCombo = 1, bonusFeedId = null, giftMeta = null) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    lesson.blindStats.totalDelivered = (lesson.blindStats.totalDelivered || 0) + 1;
    const prevBest = lesson.blindStats.bestCombo || 0;
    const isNewBest = currentCombo > prevBest;
    if (isNewBest) lesson.blindStats.bestCombo = currentCombo;
    if (bonusFeedId) {
      lesson.inventory[bonusFeedId] = (lesson.inventory[bonusFeedId] || 0) + 1;
    }
    if (char && !lesson.masteredChars.includes(char)) {
      lesson.masteredChars.push(char);
    }

    let catalogItem = null;
    if (giftMeta && giftMeta.id) {
      catalogItem = BALLOON_MAP[giftMeta.id] || {
        id: giftMeta.id,
        kind: giftMeta.kind === 'food' ? 'food' : 'decor',
        emoji: giftMeta.emoji || '🎁',
        name: giftMeta.name || '驚喜禮物',
        bonusHearts: Number(giftMeta.bonusHearts) || 2
      };
      if (catalogItem.kind === 'food') {
        lesson.balloonFeeds[catalogItem.id] = (Number(lesson.balloonFeeds[catalogItem.id]) || 0) + 1;
      } else {
        lesson.balloonDecors[catalogItem.id] = (Number(lesson.balloonDecors[catalogItem.id]) || 0) + 1;
      }
      const list = Array.isArray(lesson.blindStats.deliveredGifts) ? lesson.blindStats.deliveredGifts : [];
      list.push({
        id: catalogItem.id,
        kind: catalogItem.kind,
        emoji: catalogItem.emoji,
        name: catalogItem.name,
        animalId: giftMeta.animalId || '',
        animalName: giftMeta.animalName || '動物樂園',
        char: char || '',
        deliveredAt: Date.now()
      });
      lesson.blindStats.deliveredGifts = list.slice(-36);
    }

    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return {
      lesson,
      isNewBest,
      itemKind: catalogItem ? catalogItem.kind : 'decor',
      deliveredToAdopted: lesson.adopted.length > 0,
      targetEntry: null
    };
  }

  function feedBalloonTreat(lessonId, uid, treatId, bonusHearts = 2) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    if (!lesson.balloonFeeds[treatId] || lesson.balloonFeeds[treatId] <= 0) return null;
    const target = lesson.adopted.find((a) => a.uid === uid);
    if (!target) return null;
    lesson.balloonFeeds[treatId] -= 1;
    if (lesson.balloonFeeds[treatId] <= 0) delete lesson.balloonFeeds[treatId];
    const meta = BALLOON_MAP[treatId];
    const gain = Number(bonusHearts) || (meta && meta.bonusHearts) || 2;
    target.hearts = (target.hearts || 1) + gain;
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { data: lesson, target, item: meta || null, gain };
  }

  function equipAnimalDecor(lessonId, uid, decorId) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    const item = BALLOON_MAP[decorId];
    if (!item || item.kind !== 'decor') return { ok: false, reason: 'invalid' };
    const target = lesson.adopted.find((a) => a.uid === uid);
    if (!target) return { ok: false, reason: 'no-animal' };
    const owned = Number(lesson.balloonDecors[decorId]) || 0;
    const wornByOthers = lesson.adopted.filter((a) => a.uid !== uid && a.equippedDecorId === decorId).length;
    if (owned - wornByOthers <= 0) return { ok: false, reason: 'none-available' };
    target.equippedDecorId = item.id;
    target.equippedDecorEmoji = item.emoji;
    target.equippedDecorName = item.name;
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { ok: true, data: lesson, target, item };
  }

  function unequipAnimalDecor(lessonId, uid) {
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    const target = lesson.adopted.find((a) => a.uid === uid);
    if (!target || !target.equippedDecorId) return { ok: false };
    const removed = {
      id: target.equippedDecorId,
      emoji: target.equippedDecorEmoji,
      name: target.equippedDecorName
    };
    target.equippedDecorId = '';
    target.equippedDecorEmoji = '';
    target.equippedDecorName = '';
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return { ok: true, data: lesson, target, removed };
  }

  function recordBlindCharMastered(lessonId, char) {
    if (!lessonId || !char) return null;
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    if (!lesson.masteredChars.includes(char)) {
      lesson.masteredChars.push(char);
      root.lessons[lessonId] = lesson;
      saveRoot(root);
    }
    return lesson;
  }

  function clearAlchemy(gradeId) {
    const root = loadRoot();
    const g = resolveKey(gradeId);
    root.alchemy = normalizeAlchemyRoot(root.alchemy);
    root.alchemy[g] = emptyAlchemyGrade();
    root.sharedPets = {};
    syncSharedPetsIntoRoot(root);
    if (root.sharedActivePetId && !root.sharedPets[root.sharedActivePetId]) {
      root.sharedActivePetId = Object.keys(root.sharedPets)[0] || null;
    }
    saveRoot(root);
    return root.alchemy[g];
  }

  function ensureBattleBucket(root, bookOrGradeId) {
    const g = resolveKey(bookOrGradeId);
    root.battleByBook = normalizeBattleRoot(root.battleByBook);
    if (!root.battleByBook[g]) root.battleByBook[g] = emptyBattleBook();
    return { g, battle: root.battleByBook[g] };
  }

  function getBattleState(bookId) {
    const root = loadRoot();
    const g = resolveKey(bookId);
    return normalizeBattleBook(root.battleByBook && root.battleByBook[g]);
  }

  function ensureStarterPet(bookId, defaultPetId = 'starfox') {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, bookId);
    const existingIds = Object.keys(alch.pets || {});
    if (existingIds.length === 0) {
      alch.pets[defaultPetId] = {
        level: 1,
        exp: 0,
        equippedGem: null,
        gemExpEarned: [],
        absorbedSpells: [],
        potionsDrunk: 0,
        gemsEaten: 0,
        spellsAbsorbedCount: 0
      };
      alch.activePetId = defaultPetId;
      syncSharedPetsIntoRoot(root, resolveKey(bookId));
      saveRoot(root);
      return { unlocked: true, petId: defaultPetId, alch };
    }
    if (!alch.activePetId || !alch.pets[alch.activePetId]) {
      alch.activePetId = existingIds[0];
      syncSharedPetsIntoRoot(root, resolveKey(bookId));
      saveRoot(root);
    }
    return { unlocked: false, petId: alch.activePetId, alch };
  }

  function unlockStarterBattlePet(bookId, petId = 'starfox') {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, bookId);
    let newlyUnlocked = false;
    if (!alch.pets[petId]) {
      alch.pets[petId] = {
        level: 1,
        exp: 0,
        equippedGem: null,
        gemExpEarned: [],
        absorbedSpells: [],
        potionsDrunk: 0,
        gemsEaten: 0,
        spellsAbsorbedCount: 0
      };
      newlyUnlocked = true;
    }
    alch.activePetId = petId;
    root.sharedActivePetId = petId;
    syncSharedPetsIntoRoot(root, resolveKey(bookId));
    saveRoot(root);
    return { unlocked: newlyUnlocked, petId, alch };
  }

  function recordBattleResult(bookId, opts = {}) {
    const root = loadRoot();
    const { battle } = ensureBattleBucket(root, bookId);
    const { alch } = ensureAlchemyBucket(root, bookId);

    const correctCount = Number(opts.correctCount) || 0;
    const totalCount = Number(opts.totalCount) || 0;
    const maxCombo = Number(opts.maxCombo) || 0;
    battle.stats.totalCorrect += correctCount;
    battle.stats.totalAnswered += totalCount;
    if (maxCombo > battle.stats.bestCombo) battle.stats.bestCombo = maxCombo;

    let petLevelInfo = null;
    if (opts.won) {
      battle.stats.totalWins += 1;
      if (opts.isBoss) battle.stats.bossesDefeated += 1;
      if (opts.stageId) {
        const prev = battle.clearedStages[opts.stageId] || { clears: 0, bestStars: 0, bestScore: 0, total: totalCount };
        battle.clearedStages[opts.stageId] = {
          clears: (prev.clears || 0) + 1,
          bestStars: Math.max(prev.bestStars || 0, Number(opts.stars) || 1),
          bestScore: Math.max(prev.bestScore || 0, correctCount),
          total: totalCount,
          lastClearedAt: Date.now()
        };
      }
      if (opts.crystalReward) {
        alch.crystals = (alch.crystals || 0) + Number(opts.crystalReward);
      }
      const targetPetId = opts.petId || alch.activePetId;
      const pet = targetPetId && alch.pets ? alch.pets[targetPetId] : null;
      if (pet && opts.expReward) {
        const oldLevel = getPetLevelInfo(pet.exp).level;
        pet.exp = (pet.exp || 0) + Number(opts.expReward);
        const newLevel = getPetLevelInfo(pet.exp).level;
        pet.level = newLevel;
        petLevelInfo = { petId: targetPetId, expGained: Number(opts.expReward), oldLevel, newLevel, leveledUp: newLevel > oldLevel, pet };
      }
    }

    syncSharedPetsIntoRoot(root, resolveKey(bookId));
    saveRoot(root);
    return { battle, alch, petLevelInfo };
  }

  function addBattleWrongQuestion(bookId, qObj) {
    if (!qObj || !qObj.id) return;
    const root = loadRoot();
    const { battle } = ensureBattleBucket(root, bookId);
    if (!battle.wrongQuestions.some((w) => w.id === qObj.id)) {
      const snap = {
        id: qObj.id,
        category: qObj.category,
        subType: qObj.subType,
        term: qObj.term || 'all',
        prompt: qObj.prompt,
        options: Array.isArray(qObj.options) ? qObj.options.slice(0, 4) : [],
        answerIndex: Number(qObj.answerIndex) || 0,
        explanation: qObj.explanation || '',
        passageId: qObj.passageId || null,
        passage: qObj.passage || null
      };
      battle.wrongQuestions.push(snap);
      if (battle.wrongQuestions.length > 40) {
        battle.wrongQuestions = battle.wrongQuestions.slice(-40);
      }
      saveRoot(root);
    }
  }

  function resolveBattleWrongQuestion(bookId, qId) {
    if (!qId) return;
    const root = loadRoot();
    const { battle } = ensureBattleBucket(root, bookId);
    const before = battle.wrongQuestions.length;
    battle.wrongQuestions = battle.wrongQuestions.filter((w) => w.id !== qId);
    if (battle.wrongQuestions.length !== before) {
      saveRoot(root);
    }
  }

  function consumeBattlePotion(bookId, potionId) {
    const root = loadRoot();
    const { alch } = ensureAlchemyBucket(root, bookId);
    const avail = (alch.collectedPotions[potionId] || 0) - (alch.usedPotions[potionId] || 0);
    if (avail <= 0) return { ok: false };
    alch.usedPotions[potionId] = (alch.usedPotions[potionId] || 0) + 1;
    saveRoot(root);
    return { ok: true, alch };
  }

  function grantBossBonusGift(lessonId) {
    if (!lessonId) return null;
    const pool = BALLOON_CATALOG.filter((item) => !item.talentOnly);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return null;
    const root = loadRoot();
    const lesson = normalizeLesson(root.lessons[lessonId]);
    if (pick.kind === 'food') {
      lesson.balloonFeeds[pick.id] = (Number(lesson.balloonFeeds[pick.id]) || 0) + 1;
    } else {
      lesson.balloonDecors[pick.id] = (Number(lesson.balloonDecors[pick.id]) || 0) + 1;
    }
    root.lessons[lessonId] = lesson;
    saveRoot(root);
    return pick;
  }

  function getMonsterDex() {
    const root = loadRoot();
    return normalizeMonsterDex(root.monsterDex);
  }

  function recordMonsterDefeat(monsterId) {
    if (!monsterId) return { isNew: false, count: 0, totalCollected: 0, dex: {} };
    const root = loadRoot();
    const dex = normalizeMonsterDex(root.monsterDex);
    const prev = dex[monsterId];
    const now = Date.now();
    const isNew = !prev;
    dex[monsterId] = {
      count: (prev ? prev.count : 0) + 1,
      firstDefeatedAt: prev ? prev.firstDefeatedAt : now,
      lastDefeatedAt: now
    };
    root.monsterDex = dex;
    saveRoot(root);
    return {
      isNew,
      count: dex[monsterId].count,
      totalCollected: Object.keys(dex).length,
      dex
    };
  }

  function getProfiles() {
    return loadProfilesMeta();
  }

  function createProfile({ name, avatarId, autoSwitch = true } = {}) {
    const meta = loadProfilesMeta();
    const id = `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const storageKey = `hanzi_farm_profile_${id}`;
    const validIds = new Set(AVATAR_CATALOG.map((a) => a.id));
    const chosenAvatar = validIds.has(avatarId) ? avatarId : pickRandomNeutralAvatarId();
    const cleanName = String(name || '').trim().slice(0, 16) || `小冒險家 ${meta.profiles.length + 1}`;
    const now = Date.now();
    const prof = {
      id,
      name: cleanName,
      avatarId: chosenAvatar,
      storageKey,
      createdAt: now,
      lastSavedAt: now
    };
    meta.profiles.push(prof);
    if (autoSwitch) {
      meta.activeId = prof.id;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(defaultRoot()));
    } catch (_) {}
    saveProfilesMeta(meta);
    return prof;
  }

  function updateProfile(profileId, { name, avatarId } = {}) {
    const meta = loadProfilesMeta();
    const prof = meta.profiles.find((p) => p.id === profileId);
    if (!prof) return null;
    if (typeof name === 'string') {
      const cleanName = name.trim().slice(0, 16);
      if (cleanName) prof.name = cleanName;
    }
    if (avatarId && AVATAR_CATALOG.some((a) => a.id === avatarId)) {
      prof.avatarId = avatarId;
    }
    prof.lastSavedAt = Date.now();
    saveProfilesMeta(meta);
    return prof;
  }

  function switchProfile(profileId) {
    const meta = loadProfilesMeta();
    const target = meta.profiles.find((p) => p.id === profileId);
    if (!target) return null;
    meta.activeId = target.id;
    saveProfilesMeta(meta);
    return target;
  }

  function deleteProfile(profileId) {
    const meta = loadProfilesMeta();
    if (meta.profiles.length <= 1) {
      return { ok: false, reason: 'at_least_one' };
    }
    const idx = meta.profiles.findIndex((p) => p.id === profileId);
    if (idx === -1) return { ok: false, reason: 'not_found' };
    const [removed] = meta.profiles.splice(idx, 1);
    if (removed && removed.storageKey && removed.storageKey !== KEY_V3) {
      try { localStorage.removeItem(removed.storageKey); } catch (_) {}
    } else if (removed && removed.storageKey === KEY_V3) {
      try { localStorage.removeItem(KEY_V3); } catch (_) {}
    }
    if (meta.activeId === removed.id) {
      meta.activeId = meta.profiles[0].id;
    }
    saveProfilesMeta(meta);
    return { ok: true, activeProfile: meta.profiles.find((p) => p.id === meta.activeId) || meta.profiles[0] };
  }

  function manualSave() {
    const root = loadRoot();
    saveRoot(root);
    const prof = getActiveProfile();
    return {
      ok: true,
      profileId: prof.id,
      profileName: prof.name,
      savedAt: prof.lastSavedAt || Date.now()
    };
  }

  function exportBackupJson() {
    const meta = loadProfilesMeta();
    const savesByKey = {};
    meta.profiles.forEach((p) => {
      try {
        const raw = localStorage.getItem(p.storageKey);
        savesByKey[p.storageKey] = raw ? JSON.parse(raw) : defaultRoot();
      } catch (_) {
        savesByKey[p.storageKey] = defaultRoot();
      }
    });
    return JSON.stringify({
      version: 59,
      exportedAt: Date.now(),
      profilesMeta: meta,
      savesByKey
    }, null, 2);
  }

  function importBackupJson(rawJson) {
    try {
      const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
      if (!parsed || !parsed.profilesMeta || !Array.isArray(parsed.profilesMeta.profiles) || parsed.profilesMeta.profiles.length === 0) {
        return { ok: false, error: '無效的存檔備份格式' };
      }
      const saves = parsed.savesByKey && typeof parsed.savesByKey === 'object' ? parsed.savesByKey : {};
      parsed.profilesMeta.profiles.forEach((p) => {
        if (p && p.storageKey && saves[p.storageKey]) {
          localStorage.setItem(p.storageKey, JSON.stringify(saves[p.storageKey]));
        }
      });
      localStorage.setItem(PROFILES_META_KEY, JSON.stringify(parsed.profilesMeta));
      const cleanMeta = loadProfilesMeta();
      saveProfilesMeta(cleanMeta);
      return { ok: true, profileCount: cleanMeta.profiles.length, activeProfile: getActiveProfile() };
    } catch (_) {
      return { ok: false, error: '檔案解析失敗，請確認選擇的是正確的 .json 備份檔' };
    }
  }

  return {
    BALLOON_CATALOG,
    AVATAR_CATALOG,
    getAvatarMeta,
    pickRandomNeutralAvatarId,
    getProfiles,
    getActiveProfile,
    createProfile,
    updateProfile,
    switchProfile,
    deleteProfile,
    manualSave,
    exportBackupJson,
    importBackupJson,
    resolveKey,
    resolveBookId,
    getCurrentBookId,
    setCurrentBook,
    getPortalSelection,
    setPortalSelection,
    getChosenLessonForBook,
    getSelectedLessonNums,
    setSelectedLessonNums,
    getCurrentGradeId,
    setCurrentGrade,
    getGradeLessonId,
    setGradeLesson,
    getCurrentLessonId,
    setCurrentLesson,
    getLessonState,
    getGradeStats,
    addAdoption,
    addFeed,
    markCharMastered,
    recordFeedPurchaseChar,
    completeBatchAdoption,
    spinCareGacha,
    consumeFeed,
    consumeOneAdoptedAnimal,
    getLessonWritingGate,
    grantWritingPetReward,
    feedAnimal,
    clearLesson,
    getAlchemyState,
    recordAlchemyWin,
    recordAlchemyMistake,
    setAlchemyLastVariant,
    awardAlchemyTitle,
    WIZARD_RANKS,
    getWizardRankInfo,
    upgradeWizardRank,
    getPetLevelInfo,
    getAllOwnedPets,
    unlockMagicPet,
    setActiveMagicPet,
    drinkPotionForPet,
    equipGemForPet,
    eatGemForPet,
    absorbSpellForPet,
    getBlindGradeState,
    upgradeAnimalTalent,
    recordGachaWin,
    recordBalloonDelivery,
    feedBalloonTreat,
    equipAnimalDecor,
    unequipAnimalDecor,
    recordBlindCharMastered,
    clearAlchemy,
    getBattleState,
    ensureStarterPet,
    unlockStarterBattlePet,
    recordBattleResult,
    addBattleWrongQuestion,
    resolveBattleWrongQuestion,
    consumeBattlePotion,
    grantBossBonusGift,
    getMonsterDex,
    recordMonsterDefeat
  };
})();
