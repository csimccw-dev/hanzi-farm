window.CurriculumLoader = (() => {
  const CACHE_VER = '118';
  const BOOK_CACHE = new Map();
  const BOOK_PROMISES = new Map();
  const BATTLE_CACHE = new Map();
  const BATTLE_PROMISES = new Map();

  // Grade-matched biome palettes matching ANIMAL_TOWNS (0:農場 1:海洋 2:草原 3:森林 4:極地 5:竹林)
  const GRADE_BIOME_WORLDS = {
    1: [0, 5, 3], // 陽光牧場村: rabbit/duck/sheep, panda/monkey/deer, fox/squirrel/owl
    2: [1, 4, 0], // 泡泡海岸鎮: clownfish/turtle/octopus, seal/penguin, meadow duck
    3: [3, 5],    // 翡翠森林谷: fox/squirrel/owl & panda/monkey/deer
    4: [4, 3, 5], // 星光雪山城: penguin/polarbear/seal, fox/owl, deer
    5: [0, 3, 5], // 雲端天空島: sky meadow, owl/squirrel, deer
    6: [2, 3, 5]  // 奇蹟星辰都: giraffe/elephant/lion, starlight forest/bamboo
  };

  // Tile-specific world alignment so fish/aquatic species stay on water-rich tiles and meadow animals on farm meadows
  const GRADE_TILE_WORLDS = {
    '1_10': { 0: 0, 1: 0, 2: 5, 3: 0, 4: 0, 5: 3, 6: 0, 7: 3, 8: 0, 9: 0 },
    1: { 0: 0, 1: 0, 2: 5, 3: 0, 4: 0, 5: 3, 6: 0, 7: 3, 8: 0, 9: 3, 10: 0, 11: 0 },
    2: { 0: 1, 1: 1, 2: 0, 3: 1, 4: 1, 5: 0, 6: 0, 7: 1, 8: 4, 9: 1, 10: 1, 11: 1 }
  };

  // Curated 4-5 scenery-matched species per lesson tile (zero water-only species on dry tiles, >=2 fresh species per consecutive lesson, 30 species total)
  const TILE_ANIMAL_ROSTERS = {
    '1_10': {
      0: ['cow', 'sheep', 'chick', 'duck', 'rabbit'],
      1: ['alpaca', 'pig', 'shiba', 'duck', 'deer'],
      2: ['panda', 'koala', 'otter', 'owl', 'deer'],
      3: ['duck', 'swan', 'otter', 'turtle', 'shiba'],
      4: ['cow', 'sheep', 'alpaca', 'pig', 'chick'],
      5: ['shiba', 'hedgehog', 'fox', 'rabbit', 'owl'],
      6: ['rabbit', 'chick', 'duck', 'pig', 'otter'],
      7: ['koala', 'squirrel', 'hedgehog', 'deer', 'monkey'],
      8: ['cow', 'pig', 'swan', 'shiba', 'sheep'],
      9: ['hedgehog', 'rabbit', 'alpaca', 'shiba', 'owl']
    },
    1: {
      0: ['cow', 'sheep', 'chick', 'duck', 'rabbit'],
      1: ['alpaca', 'pig', 'shiba', 'duck', 'deer'],
      2: ['panda', 'koala', 'otter', 'owl', 'deer'],
      3: ['duck', 'swan', 'otter', 'turtle', 'shiba'],
      4: ['cow', 'sheep', 'alpaca', 'pig', 'chick'],
      5: ['shiba', 'hedgehog', 'fox', 'rabbit', 'owl'],
      6: ['rabbit', 'chick', 'duck', 'pig', 'otter'],
      7: ['koala', 'squirrel', 'hedgehog', 'deer', 'monkey'],
      8: ['cow', 'pig', 'swan', 'shiba', 'sheep'],
      9: ['hedgehog', 'rabbit', 'alpaca', 'shiba', 'owl'],
      10: ['swan', 'shiba', 'deer', 'duck', 'rabbit'],
      11: ['cow', 'alpaca', 'lion', 'shiba', 'owl']
    },
    2: {
      0: ['dolphin', 'clownfish', 'crab', 'seal', 'turtle'],
      1: ['swan', 'penguin', 'crab', 'shiba', 'dolphin'],
      2: ['crab', 'otter', 'duck', 'monkey', 'alpaca'],
      3: ['clownfish', 'octopus', 'turtle', 'dolphin', 'crab'],
      4: ['dolphin', 'otter', 'seal', 'turtle', 'swan'],
      5: ['shiba', 'crab', 'chick', 'rabbit', 'seal'],
      6: ['swan', 'duck', 'pig', 'shiba', 'panda'],
      7: ['octopus', 'dolphin', 'crab', 'penguin', 'clownfish'],
      8: ['swan', 'alpaca', 'shiba', 'owl', 'duck'],
      9: ['dolphin', 'clownfish', 'turtle', 'seal', 'octopus'],
      10: ['crab', 'elephant', 'giraffe', 'turtle', 'otter'],
      11: ['dolphin', 'swan', 'seal', 'penguin', 'crab']
    },
    3: {
      0: ['fox', 'squirrel', 'hedgehog', 'koala', 'owl'],
      1: ['otter', 'swan', 'turtle', 'deer', 'monkey'],
      2: ['panda', 'koala', 'otter', 'fox', 'deer'],
      3: ['hedgehog', 'rabbit', 'shiba', 'squirrel', 'pig'],
      4: ['otter', 'owl', 'turtle', 'fox', 'swan'],
      5: ['swan', 'duck', 'otter', 'turtle', 'koala'],
      6: ['shiba', 'chick', 'pig', 'rabbit', 'hedgehog'],
      7: ['koala', 'owl', 'panda', 'deer', 'squirrel'],
      8: ['alpaca', 'sheep', 'hedgehog', 'duck', 'fox'],
      9: ['otter', 'swan', 'turtle', 'seal', 'monkey'],
      10: ['shiba', 'deer', 'reindeer', 'rabbit', 'owl'],
      11: ['panda', 'koala', 'swan', 'deer', 'elephant']
    },
    4: {
      0: ['reindeer', 'polarbear', 'penguin', 'owl', 'otter'],
      1: ['shiba', 'fox', 'hedgehog', 'reindeer', 'squirrel'],
      2: ['otter', 'seal', 'penguin', 'monkey', 'swan'],
      3: ['penguin', 'swan', 'reindeer', 'seal', 'owl'],
      4: ['polarbear', 'alpaca', 'shiba', 'fox', 'reindeer'],
      5: ['otter', 'seal', 'penguin', 'swan', 'fox'],
      6: ['swan', 'reindeer', 'polarbear', 'owl', 'penguin'],
      7: ['fox', 'reindeer', 'shiba', 'otter', 'rabbit'],
      8: ['shiba', 'alpaca', 'sheep', 'owl', 'polarbear'],
      9: ['reindeer', 'hedgehog', 'otter', 'fox', 'panda'],
      10: ['shiba', 'cow', 'pig', 'rabbit', 'owl'],
      11: ['reindeer', 'polarbear', 'lion', 'shiba', 'deer']
    },
    5: {
      0: ['swan', 'otter', 'alpaca', 'duck', 'rabbit'],
      1: ['cow', 'sheep', 'chick', 'shiba', 'otter'],
      2: ['owl', 'koala', 'squirrel', 'hedgehog', 'fox'],
      3: ['alpaca', 'deer', 'shiba', 'rabbit', 'panda'],
      4: ['swan', 'otter', 'turtle', 'duck', 'deer'],
      5: ['koala', 'hedgehog', 'panda', 'rabbit', 'owl'],
      6: ['shiba', 'chick', 'pig', 'fox', 'sheep'],
      7: ['lion', 'giraffe', 'alpaca', 'reindeer', 'owl'],
      8: ['squirrel', 'hedgehog', 'koala', 'shiba', 'monkey'],
      9: ['swan', 'duck', 'otter', 'turtle', 'penguin'],
      10: ['deer', 'alpaca', 'shiba', 'rabbit', 'owl'],
      11: ['elephant', 'lion', 'giraffe', 'reindeer', 'koala']
    },
    6: {
      0: ['owl', 'reindeer', 'shiba', 'giraffe', 'fox'],
      1: ['elephant', 'koala', 'panda', 'hedgehog', 'rabbit'],
      2: ['lion', 'alpaca', 'shiba', 'deer', 'owl'],
      3: ['koala', 'panda', 'hedgehog', 'rabbit', 'squirrel'],
      4: ['swan', 'otter', 'dolphin', 'turtle', 'deer'],
      5: ['giraffe', 'lion', 'reindeer', 'alpaca', 'owl'],
      6: ['elephant', 'shiba', 'hedgehog', 'deer', 'squirrel'],
      7: ['shiba', 'fox', 'chick', 'koala', 'panda'],
      8: ['alpaca', 'giraffe', 'reindeer', 'rabbit', 'koala'],
      9: ['swan', 'otter', 'dolphin', 'seal', 'owl'],
      10: ['giraffe', 'lion', 'shiba', 'reindeer', 'fox'],
      11: ['elephant', 'lion', 'alpaca', 'reindeer', 'owl']
    }
  };

  // Snapshot legacy hardcoded G4 (data.js) & G2 (data-grade2.js) & Alchemy/Idiom banks before any book loads
  const LEGACY_FARM_G4 = window.FARM_DATA && Array.isArray(window.FARM_DATA.lessons)
    ? [...window.FARM_DATA.lessons]
    : [];
  const LEGACY_FARM_G2 = window.FARM_DATA && window.FARM_DATA.grades && window.FARM_DATA.grades.g2
    ? [...window.FARM_DATA.grades.g2.lessons]
    : [];
  const LEGACY_ALCHEMY = {
    g2: window.ALCHEMY_DATA && window.ALCHEMY_DATA.g2 ? { ...window.ALCHEMY_DATA.g2 } : null,
    g4: window.ALCHEMY_DATA && window.ALCHEMY_DATA.g4 ? { ...window.ALCHEMY_DATA.g4 } : null
  };
  const LEGACY_IDIOM = {
    g2: window.IDIOM_DATA && Array.isArray(window.IDIOM_DATA.g2) ? [...window.IDIOM_DATA.g2] : [],
    g4: window.IDIOM_DATA && Array.isArray(window.IDIOM_DATA.g4) ? [...window.IDIOM_DATA.g4] : []
  };

  function getBaseWorlds() {
    if (LEGACY_FARM_G4.length > 0) return LEGACY_FARM_G4;
    if (window.FARM_DATA && Array.isArray(window.FARM_DATA.lessons)) return window.FARM_DATA.lessons;
    return [];
  }

  function normalizeSlotsForPanorama(zoneSlots) {
    if (!zoneSlots || typeof zoneSlots !== 'object') return zoneSlots;
    const normalized = {};
    Object.keys(zoneSlots).forEach((aid) => {
      normalized[aid] = (zoneSlots[aid] || []).map((pt) => {
        const rawY = Number(pt.y) || 68;
        const clampedY = Math.round(Math.min(84, Math.max(58, rawY < 58 ? rawY + 15 : rawY)));
        return { x: Number(pt.x) || 50, y: clampedY };
      });
    });
    return normalized;
  }

  function cloneWorldProps(worldIndex) {
    const worlds = getBaseWorlds();
    const src = worlds[Math.abs(Number(worldIndex) || 0) % Math.max(1, worlds.length)] || worlds[0];
    if (!src) return {};
    return {
      worldName: src.worldName,
      worldIcon: src.worldIcon,
      bgImage: src.bgImage,
      signPositions: src.signPositions,
      zoneSlots: normalizeSlotsForPanorama(src.zoneSlots),
      animals: src.animals,
      feeds: src.feeds
    };
  }

  function getAllSpeciesMap() {
    const map = {};
    const lists = [LEGACY_FARM_G4, LEGACY_FARM_G2];
    if (window.FARM_DATA && Array.isArray(window.FARM_DATA.lessons)) {
      lists.push(window.FARM_DATA.lessons);
    }
    lists.forEach((arr) => {
      (arr || []).forEach((w) => {
        (w && w.animals ? w.animals : []).forEach((a) => {
          if (a && a.id && !map[a.id]) {
            map[a.id] = a;
          }
        });
      });
    });
    if (window.FARM_DATA && Array.isArray(window.FARM_DATA.extraAnimals)) {
      window.FARM_DATA.extraAnimals.forEach((a) => {
        if (a && a.id && !map[a.id]) {
          map[a.id] = a;
        }
      });
    }
    return map;
  }

  function getAllFeedsMap() {
    const map = {};
    const lists = [LEGACY_FARM_G4, LEGACY_FARM_G2];
    if (window.FARM_DATA && Array.isArray(window.FARM_DATA.lessons)) {
      lists.push(window.FARM_DATA.lessons);
    }
    lists.forEach((arr) => {
      (arr || []).forEach((w) => {
        (w && w.feeds ? w.feeds : []).forEach((f) => {
          if (f && f.id && !map[f.id]) {
            map[f.id] = f;
          }
        });
      });
    });
    if (window.FARM_DATA && Array.isArray(window.FARM_DATA.extraFeeds)) {
      window.FARM_DATA.extraFeeds.forEach((f) => {
        if (f && f.id && !map[f.id]) {
          map[f.id] = f;
        }
      });
    }
    return map;
  }

  function getTileAnimalRoster(gradeNum, tileIdx, totalLessons) {
    const g = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    const n = Number(totalLessons) || 12;
    const i = Math.max(0, Number(tileIdx) || 0);
    if (g === 1 && n === 10 && TILE_ANIMAL_ROSTERS['1_10']) {
      return TILE_ANIMAL_ROSTERS['1_10'][i] || null;
    }
    const muralIdx = (n <= 9) ? (Math.floor(i / 3) * 4 + (i % 3)) : i;
    const gradeTable = TILE_ANIMAL_ROSTERS[g];
    return gradeTable ? (gradeTable[muralIdx] || null) : null;
  }

  function buildDefaultZoneSlots() {
    return [
      { x: 24, y: 66 },
      { x: 42, y: 74 },
      { x: 60, y: 72 },
      { x: 76, y: 68 },
      { x: 52, y: 80 }
    ];
  }

  function hydrateBookData(bookJson) {
    const bookId = bookJson.bookId;
    const cat = window.CURRICULUM_CATALOG;
    const meta = cat ? cat.getBookMeta(bookId) : null;
    const storageKey = cat ? cat.resolveStorageKey(bookId) : bookId;
    const gNum = Math.min(6, Math.max(1, Number(bookJson.gradeNum) || 4));
    const biomePalette = GRADE_BIOME_WORLDS[gNum] || [0, 1, 2, 3, 4, 5];
    const allSpeciesMap = getAllSpeciesMap();
    const allFeedsMap = getAllFeedsMap();

    // 1) Hydrate Farm Lessons directly from authentic per-lesson textbook JSON with biome-matched 4-5 species rosters
    const lessonCount = (bookJson.lessons || []).length;
    const tileOverrides = (gNum === 1 && lessonCount === 10 && GRADE_TILE_WORLDS['1_10'])
      ? GRADE_TILE_WORLDS['1_10']
      : (GRADE_TILE_WORLDS[gNum] || null);
    const hydratedLessons = [...(bookJson.lessons || [])]
      .sort((a, b) => Number(a.num) - Number(b.num))
      .map((les) => {
        const ln = Number(les.num);
        const tileIdx = Math.max(0, ln - 1);
        const biomeWorldIdx = (tileOverrides && tileOverrides[tileIdx] !== undefined)
          ? tileOverrides[tileIdx]
          : biomePalette[tileIdx % biomePalette.length];
        const worldProps = cloneWorldProps(biomeWorldIdx);

        const rosterIds = getTileAnimalRoster(gNum, tileIdx, lessonCount);
        const seenSpecies = new Set();
        const lessonAnimals = [];
        (rosterIds || []).forEach((aid) => {
          const sp = allSpeciesMap[aid];
          if (sp && !seenSpecies.has(sp.id)) {
            seenSpecies.add(sp.id);
            lessonAnimals.push(sp);
          }
        });
        const resolvedAnimals = lessonAnimals.length > 0
          ? lessonAnimals
          : (Array.isArray(worldProps.animals) ? worldProps.animals : []);

        const seenFeeds = new Set();
        const lessonFeeds = [];
        resolvedAnimals.forEach((sp) => {
          const fav = sp && sp.favFoodId ? allFeedsMap[sp.favFoodId] : null;
          if (fav && !seenFeeds.has(fav.id)) {
            seenFeeds.add(fav.id);
            lessonFeeds.push(fav);
          }
        });
        (worldProps.feeds || []).forEach((f) => {
          if (f && f.id && !seenFeeds.has(f.id)) {
            seenFeeds.add(f.id);
            lessonFeeds.push(f);
          }
        });

        const lessonZoneSlots = { ...(worldProps.zoneSlots || {}) };
        resolvedAnimals.forEach((sp) => {
          if (sp && sp.id && !Array.isArray(lessonZoneSlots[sp.id])) {
            lessonZoneSlots[sp.id] = buildDefaultZoneSlots();
          }
        });

        return {
          ...worldProps,
          ...les,
          animals: resolvedAnimals,
          feeds: lessonFeeds.length > 0 ? lessonFeeds : worldProps.feeds,
          zoneSlots: lessonZoneSlots,
          worldIndex: biomeWorldIdx,
          term: les.term || (ln <= 6 ? 'midterm' : 'final'),
          isZhuyinLesson: Boolean(les.isZhuyinLesson)
        };
      });

    const totalCharCount = hydratedLessons.reduce(
      (sum, l) => sum + ((l.characters && l.characters.length) || 0),
      0
    );

    const gradeObj = {
      id: bookId,
      bookId,
      storageKey,
      _hydratedFromJson: true,
      publisherId: bookJson.publisherId,
      publisherName: bookJson.publisherName,
      publisherShort: bookJson.publisherShort,
      gradeNum: bookJson.gradeNum,
      semester: bookJson.semester,
      stage: bookJson.stage,
      name: bookJson.fullTitle,
      shortPrefix: bookJson.shortPrefix,
      shortName: bookJson.shortPrefix,
      publisher: bookJson.shortPrefix,
      badge: `${bookJson.publisherName}・${bookJson.shortPrefix.slice(2)} 第 1～${hydratedLessons.length} 課`,
      hasZhuyinPrimer: Boolean(bookJson.hasZhuyinPrimer),
      defaultLessonId: meta ? meta.defaultLessonId : hydratedLessons[0].id,
      previewAnimals: hydratedLessons[0] && hydratedLessons[0].animals
        ? hydratedLessons[0].animals.map((a) => a.id)
        : ['rabbit', 'duck', 'sheep'],
      totalCharCount,
      lessons: hydratedLessons
    };

    window.FARM_DATA = window.FARM_DATA || { grades: {} };
    window.FARM_DATA.grades = window.FARM_DATA.grades || {};
    window.FARM_DATA.allAnimalsById = getAllSpeciesMap();
    window.FARM_DATA.grades[bookId] = gradeObj;
    if (storageKey && storageKey !== bookId) {
      window.FARM_DATA.grades[storageKey] = gradeObj;
    }

    // 2) Hydrate Alchemy & Idiom Data (keep L1-6 from JSON, merge L7-12 legacy for hanlin-g2-s1 & kangxuan-g4-s1)
    window.ALCHEMY_DATA = window.ALCHEMY_DATA || {};
    window.IDIOM_DATA = window.IDIOM_DATA || {};

    const jsonAlch = bookJson.alchemy || {};
    let potions = Array.isArray(jsonAlch.potions) ? [...jsonAlch.potions] : [];
    let ores = Array.isArray(jsonAlch.ores) ? [...jsonAlch.ores] : [];
    let fusion = Array.isArray(jsonAlch.fusion) ? [...jsonAlch.fusion] : [];
    let idioms = Array.isArray(jsonAlch.idioms) ? [...jsonAlch.idioms] : [];

    if (bookId === 'hanlin-g2-s1' && LEGACY_ALCHEMY.g2) {
      potions = [
        ...potions.filter((x) => Number(x.lessonNum) <= 6),
        ...(LEGACY_ALCHEMY.g2.potions || [])
      ];
      ores = [
        ...ores.filter((x) => Number(x.lessonNum) <= 6),
        ...(LEGACY_ALCHEMY.g2.ores || [])
      ];
      idioms = [
        ...idioms.filter((x) => Number(x.lessonNum) <= 6),
        ...LEGACY_IDIOM.g2
      ];
    } else if (bookId === 'kangxuan-g4-s1' && LEGACY_ALCHEMY.g4) {
      potions = [
        ...potions.filter((x) => Number(x.lessonNum) <= 6),
        ...(LEGACY_ALCHEMY.g4.potions || [])
      ];
      ores = [
        ...ores.filter((x) => Number(x.lessonNum) <= 6),
        ...(LEGACY_ALCHEMY.g4.ores || [])
      ];
      idioms = [
        ...idioms.filter((x) => Number(x.lessonNum) <= 6),
        ...LEGACY_IDIOM.g4
      ];
    }

    if (typeof window.buildLessonMatchedFusionCircles === 'function') {
      fusion = window.buildLessonMatchedFusionCircles(gradeObj);
    }

    const hydratedAlchemy = { potions, ores, fusion };
    window.ALCHEMY_DATA[bookId] = hydratedAlchemy;
    window.IDIOM_DATA[bookId] = idioms;
    if (storageKey && storageKey !== bookId) {
      window.ALCHEMY_DATA[storageKey] = hydratedAlchemy;
      window.IDIOM_DATA[storageKey] = idioms;
    }

    return gradeObj;
  }

  async function loadBook(bookIdOrLegacy) {
    const cat = window.CURRICULUM_CATALOG;
    const bookId = cat ? cat.resolveBookId(bookIdOrLegacy) : (bookIdOrLegacy || 'kangxuan-g4-s1');
    if (BOOK_CACHE.has(bookId)) {
      return BOOK_CACHE.get(bookId);
    }
    if (BOOK_PROMISES.has(bookId)) {
      return BOOK_PROMISES.get(bookId);
    }

    const promise = fetch(`./data/books/${encodeURIComponent(bookId)}.json?v=${CACHE_VER}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading book ${bookId}`);
        return res.json();
      })
      .then((json) => {
        const hydrated = hydrateBookData(json);
        BOOK_CACHE.set(bookId, hydrated);
        BOOK_PROMISES.delete(bookId);
        return hydrated;
      })
      .catch((err) => {
        BOOK_PROMISES.delete(bookId);
        throw err;
      });

    BOOK_PROMISES.set(bookId, promise);
    return promise;
  }

  async function loadBattleBank(gradeNum) {
    const g = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    if (BATTLE_CACHE.has(g)) return BATTLE_CACHE.get(g);
    if (BATTLE_PROMISES.has(g)) return BATTLE_PROMISES.get(g);

    const promise = fetch(`./data/battle/grade-${g}.json?v=${CACHE_VER}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading battle bank grade-${g}`);
        return res.json();
      })
      .then((json) => {
        const passageMap = {};
        (json.passages || []).forEach((p) => { passageMap[p.id] = p; });
        const bank = { ...json, passageMap };
        BATTLE_CACHE.set(g, bank);
        BATTLE_PROMISES.delete(g);
        return bank;
      })
      .catch((err) => {
        BATTLE_PROMISES.delete(g);
        throw err;
      });

    BATTLE_PROMISES.set(g, promise);
    return promise;
  }

  function shuffleArr(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function shuffleQuestionOptions(rawQ) {
    if (!rawQ || !Array.isArray(rawQ.options)) return rawQ;
    const ansText = rawQ.options[rawQ.answerIndex];
    const shuffledOpts = shuffleArr(rawQ.options);
    return {
      ...rawQ,
      options: shuffledOpts,
      answerIndex: Math.max(0, shuffledOpts.indexOf(ansText))
    };
  }

  function buildDynamicBookQuestions(book, lessonRange, selectedLessons = null) {
    const minL = Array.isArray(lessonRange) ? lessonRange[0] : 1;
    const maxL = Array.isArray(lessonRange) ? lessonRange[1] : 12;
    const selSet = Array.isArray(selectedLessons) && selectedLessons.length > 0
      ? new Set(selectedLessons.map((n) => Number(n)))
      : null;
    const bookPrefix = book.shortPrefix || book.shortName || book.publisher || '';
    const scopedLessons = (book.lessons || []).filter((l) => (
      selSet ? selSet.has(Number(l.num)) : (l.num >= minL && l.num <= maxL)
    ));
    const dynamicQs = [];

    scopedLessons.forEach((les) => {
      const chars = les.characters || [];
      if (chars.length === 0) return;
      // Pick up to 2 character phonetic/radical questions per lesson
      const pickedChars = shuffleArr(chars).slice(0, 2);
      pickedChars.forEach((chObj, idx) => {
        if (chObj.isZhuyin) {
          const zw = typeof window.getZhuyinWordQuiz === 'function'
            ? window.getZhuyinWordQuiz(chObj.char, chObj.word)
            : null;
          const cleanLabel = (zw && zw.correct && zw.correct.word)
            ? zw.correct.word
            : String(chObj.word || chObj.char).replace(/\s*\([^)]*\)\s*/g, '').trim();
          const emoji = (zw && zw.correct && zw.correct.emoji) || '🔤';

          if (idx % 2 === 1 && zw && zw.correct && Array.isArray(zw.distractors) && zw.distractors.length >= 2) {
            const pickedWords = [
              { ...zw.correct, label: `${zw.correct.emoji || '🌟'} ${zw.correct.word}` },
              { ...zw.distractors[0], label: `${zw.distractors[0].emoji || '⭐'} ${zw.distractors[0].word}` },
              { ...zw.distractors[1], label: `${zw.distractors[1].emoji || '✨'} ${zw.distractors[1].word}` }
            ];
            const bankObj = window.ZHUYIN_WORD_QUIZ_BANK || {};
            const usedWords = new Set(pickedWords.map((p) => p.word));
            const baseSym = String(chObj.char || '').replace(/^[˙]+|[ˇˋˊ˙]+$/g, '');
            let fourth = null;
            Object.keys(bankObj).some((k) => {
              const cand = bankObj[k] && bankObj[k].correct;
              if (!cand || usedWords.has(cand.word)) return false;
              const zy = String(cand.zhuyin || '');
              if (zy.includes(chObj.char) || (baseSym.length >= 2 && zy.includes(baseSym))) return false;
              fourth = { ...cand, label: `${cand.emoji || '🍀'} ${cand.word}` };
              return true;
            });
            if (fourth) pickedWords.push(fourth);
            if (pickedWords.length === 4) {
              const shuffledWordOpts = shuffleArr(pickedWords.map((p) => p.label));
              dynamicQs.push({
                id: `dyn_zyw_${book.bookId}_l${les.num}_${idx}`,
                category: 'phonetic',
                subType: '聽小喇叭找詞語',
                term: les.term,
                lessonTag: `${bookPrefix} 第${les.num}課《${les.title}》`,
                pictureEmoji: emoji,
                pictureLabel: `目標注音「${chObj.char}」`,
                prompt: `聽小喇叭找詞語：哪一個詞語裡面有「${chObj.char}」？`,
                spokenPrompt: `請點選項旁邊的小喇叭聽聲音，哪一個詞語裡面有「${chObj.char}」呢？`,
                optionAudio: true,
                options: shuffledWordOpts,
                answerText: pickedWords[0].label,
                explanation: `「${zw.correct.word}」（${zw.correct.zhuyin}）裡面有「${chObj.char}」喔！`
              });
              return;
            }
          }

          dynamicQs.push({
            id: `dyn_zy_${book.bookId}_l${les.num}_${idx}`,
            category: 'phonetic',
            subType: '看圖聽音選注音',
            term: les.term,
            lessonTag: `${bookPrefix} 第${les.num}課《${les.title}》`,
            pictureEmoji: emoji,
            pictureLabel: cleanLabel,
            prompt: `看圖聽聲音：「${cleanLabel}」裡面有哪一個注音？`,
            spokenPrompt: `請看圖片聽聲音，「${cleanLabel}」裡面有哪一個注音呢？`,
            optionAudio: false,
            options: shuffleArr(chObj.zhuyinOptions || [chObj.zhuyin, 'ㄅ', 'ㄆ', 'ㄇ']),
            answerText: chObj.zhuyin,
            explanation: `「${cleanLabel}」（${(zw && zw.correct && zw.correct.zhuyin) || chObj.zhuyin}）裡面使用的注音是「${chObj.zhuyin}」喔！`
          });
        } else {
          if (idx % 2 === 0 && Array.isArray(chObj.zhuyinOptions)) {
            dynamicQs.push({
              id: `dyn_ph_${book.bookId}_l${les.num}_${chObj.char}`,
              category: 'phonetic',
              subType: '課本字音考驗',
              term: les.term,
              lessonTag: `${bookPrefix} 第${les.num}課《${les.title}》`,
              prompt: `【課文生字】「${chObj.word}」裡面的「${chObj.char}」字，正確的國語讀音是？`,
              spokenPrompt: `課文生字「${chObj.word}」裡面的「${chObj.char}」，正確注音是哪一個呢？`,
              optionAudio: false,
              options: shuffleArr(chObj.zhuyinOptions),
              answerText: chObj.zhuyin,
              explanation: `在第 ${les.num} 課《${les.title}》中，「${chObj.word}」的「${chObj.char}」讀作 ${chObj.zhuyin}（${chObj.radical}）。`
            });
          } else if (book.gradeNum === 1) {
            const altWords = chars
              .filter((c) => !c.isZhuyin && c.word && c.char !== chObj.char && !String(c.word).includes(chObj.char))
              .map((c) => c.word);
            const uniqueAlts = Array.from(new Set(altWords)).filter((w) => w !== chObj.word);
            if (uniqueAlts.length >= 3 && chObj.word) {
              const wordOpts = shuffleArr([chObj.word, ...shuffleArr(uniqueAlts).slice(0, 3)]);
              dynamicQs.push({
                id: `dyn_g1w_${book.bookId}_l${les.num}_${chObj.char}`,
                category: 'vocab',
                subType: '課本詞語配對',
                term: les.term,
                lessonTag: `${bookPrefix} 第${les.num}課《${les.title}》`,
                prompt: `【生字造詞】第 ${les.num} 課生字「${chObj.char}（${chObj.zhuyin}）」可以組成哪一個詞語呢？`,
                spokenPrompt: `第 ${les.num} 課生字「${chObj.char}」，點小喇叭聽聽看，哪一個詞語裡面有「${chObj.char}」？`,
                optionAudio: true,
                options: wordOpts,
                answerText: chObj.word,
                explanation: `「${chObj.char}（${chObj.zhuyin}）」可以組成詞語「${chObj.word}」喔！`
              });
            }
          } else if (Array.isArray(chObj.radicalOptions)) {
            dynamicQs.push({
              id: `dyn_rad_${book.bookId}_l${les.num}_${chObj.char}`,
              category: 'vocab',
              subType: '課本部首辨識',
              term: les.term,
              lessonTag: `${bookPrefix} 第${les.num}課《${les.title}》`,
              prompt: `【部首小老師】第 ${les.num} 課生字「${chObj.char}」（${chObj.word}）屬於哪一個部首呢？`,
              options: shuffleArr(chObj.radicalOptions),
              answerText: chObj.radical,
              explanation: `「${chObj.char}（${chObj.word}）」共有 ${chObj.strokes} 畫，部首是「${chObj.radical}」喔！`
            });
          }
        }
      });
    });

    // Normalize answerIndex from answerText
    const normalizedCharQs = dynamicQs.map((dq) => {
      const idx = dq.options.indexOf(dq.answerText);
      const out = { ...dq, answerIndex: Math.max(0, idx) };
      delete out.answerText;
      return out;
    });

    // Also include matching-term Alchemy idioms for Sentence/Idiom category!
    const bookIdioms = (window.IDIOM_DATA && window.IDIOM_DATA[book.bookId]) || [];
    const scopedIdioms = bookIdioms.filter((it) => (
      selSet ? selSet.has(Number(it.lessonNum)) : (Number(it.lessonNum) >= minL && Number(it.lessonNum) <= maxL)
    ));
    shuffleArr(scopedIdioms).slice(0, 4).forEach((it) => {
      if (!Array.isArray(it.options) || it.options.length < 4) return;
      const opts = shuffleArr(it.options.slice(0, 4));
      const ansIdx = opts.indexOf(it.idiom);
      if (ansIdx < 0) return;
      const isWord = Boolean(it.isWordQuiz || book.gradeNum === 1 || (window.isNonIdiomWord && window.isNonIdiomWord(it.idiom)));
      normalizedCharQs.push({
        id: `dyn_id_${book.bookId}_${it.id}`,
        category: 'sentence',
        subType: isWord ? '本課詞語應用' : '本課成語典故',
        term: Number(it.lessonNum) <= 6 ? 'midterm' : 'final',
        lessonTag: it.lesson || `${bookPrefix} 第${it.lessonNum}課`,
        prompt: `【${isWord ? '詞語應用' : '成語應用'}】${it.question}`,
        options: opts,
        answerIndex: ansIdx,
        explanation: `${it.idiom}（${it.zhuyin}）：${it.meaning}`
      });
    });

    return normalizedCharQs;
  }

  async function buildStageQuestions(bookIdOrLegacy, stageSpec = {}) {
    const book = await loadBook(bookIdOrLegacy);
    const bank = await loadBattleBank(book.gradeNum);

    if (Array.isArray(stageSpec.customQuestions) && stageSpec.customQuestions.length > 0) {
      return stageSpec.customQuestions.slice(0, stageSpec.count || 8).map((item) => {
        const passage = item.passageId && bank.passageMap ? bank.passageMap[item.passageId] : null;
        return {
          ...shuffleQuestionOptions(item),
          passage: passage || item.passage || null
        };
      });
    }

    const selectedLessons = Array.isArray(stageSpec.selectedLessons) && stageSpec.selectedLessons.length > 0
      ? stageSpec.selectedLessons.map((n) => Number(n)).filter((n) => n > 0)
      : null;
    let term = stageSpec.term || 'all';
    if (selectedLessons && selectedLessons.length > 0) {
      const hasMid = selectedLessons.some((n) => n <= 6);
      const hasFin = selectedLessons.some((n) => n >= 7);
      if (hasMid && !hasFin) term = 'midterm';
      else if (hasFin && !hasMid) term = 'final';
      else term = 'all';
    }
    const category = stageSpec.category || 'mixed';
    const catSet = category === 'phonetic-vocab'
      ? new Set(['phonetic', 'vocab'])
      : (category === 'sentence-rhetoric'
        ? new Set(['sentence', 'rhetoric'])
        : (category === 'mixed' ? null : new Set([category])));
    const matchesCat = (qCat) => !catSet || catSet.has(qCat);
    const targetCount = stageSpec.count || 7;
    const lessonRange = stageSpec.lessonRange || (term === 'midterm' ? [1, 6] : (term === 'final' ? [7, 12] : [1, 12]));

    // Separate reading passage questions if boss or reading category
    const rawQuestions = bank.questions || [];
    const termFiltered = rawQuestions.filter((q) => {
      if (!matchesCat(q.category)) return false;
      if (term !== 'all' && q.term !== 'all' && q.term !== term) return false;
      return true;
    });

    const dynamicQs = (category === 'mixed' || matchesCat('phonetic') || matchesCat('vocab') || matchesCat('sentence'))
      ? buildDynamicBookQuestions(book, lessonRange, selectedLessons).filter((q) => matchesCat(q.category))
      : [];

    let selected = [];
    if (category === 'reading') {
      // Pick coherent passage(s) so child reads 1 full passage cleanly per fight
      const byPassage = {};
      termFiltered.forEach((q) => {
        if (!byPassage[q.passageId]) byPassage[q.passageId] = [];
        byPassage[q.passageId].push(q);
      });
      const passageIds = shuffleArr(Object.keys(byPassage));
      passageIds.forEach((pid) => {
        if (selected.length < targetCount) {
          byPassage[pid].forEach((pq) => {
            if (selected.length < targetCount) selected.push(pq);
          });
        }
      });
      if (selected.length < targetCount) {
        const fallbackReading = rawQuestions.filter((q) => q.category === 'reading' && !selected.includes(q));
        selected.push(...fallbackReading.slice(0, targetCount - selected.length));
      }
    } else if (stageSpec.isBoss) {
      // Boss battle mixes ALL 6 monster categories + book-specific questions + 1 cohesive passage
      const cats = ['typo', 'phonetic', 'vocab', 'sentence', 'rhetoric'];
      cats.forEach((cat) => {
        const pool = shuffleArr(termFiltered.filter((q) => q.category === cat));
        if (pool[0]) selected.push(pool[0]);
      });
      selected.push(...shuffleArr(dynamicQs).slice(0, 2));
      const readingPool = rawQuestions.filter((q) => q.category === 'reading' && (term === 'all' || q.term === term));
      if (readingPool.length > 0) {
        const pid = readingPool[Math.floor(Math.random() * readingPool.length)].passageId;
        selected.push(...readingPool.filter((q) => q.passageId === pid).slice(0, 3));
      }
      selected = selected.slice(0, targetCount);
    } else if (category === 'mixed') {
      const stdPool = shuffleArr(termFiltered.filter((q) => q.category !== 'reading'));
      const dynPick = shuffleArr(dynamicQs).slice(0, Math.min(2, Math.floor(targetCount / 3)));
      selected = [...dynPick, ...stdPool].slice(0, targetCount);
    } else {
      const combined = [...shuffleArr(dynamicQs).slice(0, 3), ...shuffleArr(termFiltered)];
      selected = combined.slice(0, targetCount);
    }

    // Backfill if short
    if (selected.length < targetCount) {
      const used = new Set(selected.map((s) => s.id));
      const rest = shuffleArr(rawQuestions.filter((q) =>
        (category === 'mixed' ? q.category !== 'reading' : matchesCat(q.category)) && !used.has(q.id)
      ));
      selected.push(...rest.slice(0, targetCount - selected.length));
    }

    return selected.map((item) => {
      const passage = item.passageId && bank.passageMap ? bank.passageMap[item.passageId] : null;
      return {
        ...shuffleQuestionOptions(item),
        passage: passage || null
      };
    });
  }

  function isBookLoaded(bookIdOrLegacy) {
    const cat = window.CURRICULUM_CATALOG;
    const bookId = cat ? cat.resolveBookId(bookIdOrLegacy) : (bookIdOrLegacy || 'kangxuan-g4-s1');
    return BOOK_CACHE.has(bookId);
  }

  return {
    loadBook,
    isBookLoaded,
    loadBattleBank,
    buildStageQuestions,
    getAllSpeciesMap,
    getAllFeedsMap,
    getTileAnimalRoster
  };
})();
