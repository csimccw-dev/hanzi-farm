(() => {
  const { grades } = window.FARM_DATA;
  const catalog = window.CURRICULUM_CATALOG || null;
  const renderAnimalSVG = window.FarmAnimalsSVG ? window.FarmAnimalsSVG.render : () => '';
  const POSES = ['standing', 'walking', 'sleeping'];

  const savedPortal = window.FarmStorage.getPortalSelection
    ? window.FarmStorage.getPortalSelection()
    : null;
  const fallbackBookId = window.FarmStorage.getCurrentBookId
    ? window.FarmStorage.getCurrentBookId()
    : (catalog ? catalog.resolveBookId(window.FarmStorage.getCurrentGradeId()) : 'kangxuan-g4-s1');
  const initialBookId = (savedPortal && savedPortal.bookId) || fallbackBookId;
  const initialBookMeta = catalog ? catalog.getBookMeta(initialBookId) : { publisherId: 'kangxuan', gradeNum: 4, semester: 1, bookId: 'kangxuan-g4-s1' };

  const state = {
    currentGradeId: initialBookId,
    portalPub: initialBookMeta.publisherId || 'kangxuan',
    portalGradeNum: Number(initialBookMeta.gradeNum) || 4,
    portalSem: Number(initialBookMeta.semester) || 1,
    portalLessonChosen: Boolean(savedPortal && savedPortal.lessonId),
    portalLessonId: (savedPortal && savedPortal.lessonId) || null,
    portalLessonNums: (savedPortal && Array.isArray(savedPortal.lessonNums) && savedPortal.lessonNums.length > 0)
      ? savedPortal.lessonNums.slice()
      : (window.FarmStorage.getSelectedLessonNums && savedPortal && savedPortal.lessonId
        ? (window.FarmStorage.getSelectedLessonNums(initialBookId) || [])
        : []),
    currentLessonId: null,
    selectedAnimal: null,
    selectedChar: null,
    selectedFeedId: null,
    selectedBalloonFeedId: null,
    selectedDecorId: null,
    decorUnequipMode: false,
    buyingFeed: null,
    activeQuizChar: null,
    writer: null,
    demoWriter: null,
    writeSymbolQueue: [],
    writeSymbolIdx: 0,
    writeMode: 'adopt', // 'feed' | 'adopt' | 'adopt-dictation'
    writingFeed: null,
    adoptDictationQueue: [],
    adoptDictationIdx: 0,
    portalLockToken: 0,
    parentBypass: false,
    flowGateOnPrimary: null,
    flowGateOnBypass: null,
    quizFailed: false,
    consecutiveWriteMistakes: 0,
    freehandPassActive: false,
    writeSessionId: 0,
    quizSessionId: 0,
    guideSessionId: 0,
    lastTestedChar: null,
    farmSubView: 'hub', // 'hub' | 'care' | 'town'
    farmSingleFocus: false,
    townPreviewFull: false,
    reviewQueues: {},
    strokeRandomDeck: { key: '', queue: [] },
    dictationRandomDeck: { key: '', queue: [] },
    writeAutoSpokenForVisit: false
  };

  const legacyInitKey = catalog ? catalog.resolveStorageKey(state.currentGradeId) : 'g4';
  const initGradeObj = grades[state.currentGradeId] || grades[legacyInitKey] || grades.g4;
  state.currentLessonId = window.FarmStorage.getGradeLessonId(
    state.currentGradeId,
    initGradeObj ? initGradeObj.defaultLessonId : 'l7'
  );

  function isHydratedBook(bookObj) {
    return Boolean(
      bookObj
      && bookObj._hydratedFromJson === true
      && Array.isArray(bookObj.lessons)
      && bookObj.lessons.length > 0
    );
  }

  const els = {
    topBar: document.getElementById('top-bar'),
    screens: {
      grade: document.getElementById('screen-grade'),
      farm: document.getElementById('screen-farm'),
      write: document.getElementById('screen-write'),
      shop: document.getElementById('screen-shop'),
      blind: document.getElementById('screen-blind'),
      alchemy: document.getElementById('screen-alchemy'),
      battle: document.getElementById('screen-battle')
    },
    pubButtons: document.querySelectorAll('.portal-pub-btn'),
    semButtons: document.querySelectorAll('.portal-sem-btn'),
    gradeNumButtons: document.querySelectorAll('.portal-grade-btn'),
    bookBadgeMain: document.getElementById('book-badge-main'),
    bookBadgeZhuyin: document.getElementById('book-badge-zhuyin'),
    bookCardTitle: document.getElementById('book-card-title'),
    bookCardStageDesc: document.getElementById('book-card-stage-desc'),
    bookCardAnimals: document.getElementById('book-card-animals'),
    bookTocMidterm: document.getElementById('book-toc-midterm'),
    bookTocFinal: document.getElementById('book-toc-final'),
    bookProgressFarm: document.getElementById('book-progress-farm'),
    bookProgressBattle: document.getElementById('book-progress-battle'),
    portalLessonPicker: document.getElementById('portal-lesson-picker'),
    portalLessonPresets: document.getElementById('portal-lesson-presets'),
    portalRangeFrom: document.getElementById('portal-range-from'),
    portalRangeTo: document.getElementById('portal-range-to'),
    portalLessonChecks: document.getElementById('portal-lesson-checks'),
    portalLessonSelect: document.getElementById('portal-lesson-select'),
    portalLessonProgressPill: document.getElementById('portal-lesson-progress-pill'),
    portalLockedHint: document.getElementById('portal-locked-hint'),
    portalLockedHintText: document.getElementById('portal-locked-hint-text'),
    btnPortalParentBypass: document.getElementById('btn-portal-parent-bypass'),
    portalAlchemyLock: document.getElementById('portal-alchemy-lock'),
    portalBattleLock: document.getElementById('portal-battle-lock'),
    btnLaunchAlchemy: document.getElementById('btn-launch-alchemy'),
    btnLaunchBattle: document.getElementById('btn-launch-battle'),
    launchButtons: document.querySelectorAll('[data-launch-mode]'),
    navIconHome: document.getElementById('nav-icon-home'),
    navIconFarm: document.getElementById('nav-icon-farm'),
    navIconAlchemy: document.getElementById('nav-icon-alchemy'),
    navIconBattle: document.getElementById('nav-icon-battle'),
    navStepFarm: document.getElementById('nav-icon-farm'),
    navStepAlchemy: document.getElementById('nav-icon-alchemy'),
    navStepBattle: document.getElementById('nav-icon-battle'),
    navFarmBadge: document.getElementById('nav-farm-badge'),
    navAlchemyBadge: document.getElementById('nav-alchemy-badge'),
    navBattleBadge: document.getElementById('nav-battle-badge'),
    topLessonPill: document.getElementById('top-lesson-pill'),
    btnToggleBattle: document.getElementById('btn-toggle-battle'),
    btnToggleAlchemy: document.getElementById('btn-toggle-alchemy'),
    btnFarmHubTop: document.getElementById('btn-farm-hub-top'),
    btnSwitchGrade: document.getElementById('btn-switch-grade'),
    brandIcon: document.getElementById('brand-icon'),
    brandTitle: document.getElementById('brand-title'),
    brandPrefix: document.getElementById('brand-prefix'),
    topLessonPopover: document.getElementById('top-lesson-popover'),
    lessonSelect: document.getElementById('lesson-select'),
    statAnimalCount: document.getElementById('stat-animal-count'),
    statCharCount: document.getElementById('stat-char-count'),
    btnVoiceGuide: document.getElementById('btn-voice-guide'),
    btnBannerVoice: document.getElementById('btn-banner-voice'),
    btnToggleBgm: document.getElementById('btn-toggle-bgm'),
    btnGradeBgm: document.getElementById('btn-grade-bgm'),
    btnGradeVoice: document.getElementById('btn-grade-voice'),
    btnToggleVoice: document.getElementById('btn-toggle-voice'),
    btnToggleSound: document.getElementById('btn-toggle-sound'),
    btnGoBalloonFood: document.getElementById('btn-go-balloon-food'),
    btnGoBalloonDecor: document.getElementById('btn-go-balloon-decor'),
    btnResetFarm: document.getElementById('btn-reset-farm'),
    btnWriteSpeak: document.getElementById('btn-write-speak'),
    btnShopSpeak: document.getElementById('btn-shop-speak'),
    farmViewHub: document.getElementById('farm-view-hub'),
    farmViewCare: document.getElementById('farm-view-care'),
    farmViewTown: document.getElementById('farm-view-town'),
    farmViewGames: document.getElementById('farm-view-games'),
    farmScene: document.getElementById('farm-scene'),
    farmMultiPuzzleStage: document.getElementById('farm-multi-puzzle-stage'),
    btnFarmPuzzleToggle: document.getElementById('btn-farm-puzzle-toggle'),
    btnEnterZoneCare: document.getElementById('btn-enter-zone-care'),
    btnEnterZoneGames: document.getElementById('btn-enter-zone-games'),
    btnCareBackHub: document.getElementById('btn-care-back-hub'),
    btnCareToGames: document.getElementById('btn-care-to-games'),
    btnGamesBackHub: document.getElementById('btn-games-back-hub'),
    btnGamesToCare: document.getElementById('btn-games-to-care'),
    hubWorldIcon: document.getElementById('hub-world-icon'),
    hubLessonHeading: document.getElementById('hub-lesson-heading'),
    hubStatAdopted: document.getElementById('hub-stat-adopted'),
    hubStatMastered: document.getElementById('hub-stat-mastered'),
    hubStatGacha: document.getElementById('hub-stat-gacha'),
    hubCareAnimalsPreview: document.getElementById('hub-care-animals-preview'),
    hubCareAdopted: document.getElementById('hub-care-adopted'),
    hubCareMastered: document.getElementById('hub-care-mastered'),
    hubCareFeeds: document.getElementById('hub-care-feeds'),
    hubBlindKings: document.getElementById('hub-blind-kings'),
    hubBlindGacha: document.getElementById('hub-blind-gacha'),
    hubBlindCombo: document.getElementById('hub-blind-combo'),
    gamesGachaCount: document.getElementById('games-gacha-count'),
    gamesGachaShelf: document.getElementById('games-gacha-shelf'),
    farmBgImg: document.getElementById('farm-bg-img'),
    farmBanner: document.getElementById('farm-banner'),
    voiceCaption: document.getElementById('voice-caption'),
    farmScenicLayer: document.getElementById('farm-scenic-layer'),
    animalDockCard: document.getElementById('animal-dock-card'),
    animalGuideArrow: document.getElementById('animal-guide-arrow'),
    animalDockHeading: document.getElementById('animal-dock-heading'),
    animalDockList: document.getElementById('animal-dock-list'),
    feedDockCard: document.getElementById('feed-dock-card'),
    feedGuideArrow: document.getElementById('feed-guide-arrow'),
    feedBatchProgress: document.getElementById('feed-batch-progress'),
    feedBatchChars: document.getElementById('feed-batch-chars'),
    feedDockList: document.getElementById('feed-dock-list'),
    feedTrayHint: document.getElementById('feed-tray-hint'),
    gachaStationCard: document.getElementById('gacha-station-card'),
    gachaCoinBadge: document.getElementById('gacha-coin-badge'),
    gachaMachineStage: document.getElementById('gacha-machine-stage'),
    btnCareGachaSpin: document.getElementById('btn-care-gacha-spin'),
    gachaResultBanner: document.getElementById('gacha-result-banner'),
    balloonFeedList: document.getElementById('balloon-feed-list'),
    balloonFeedHint: document.getElementById('balloon-feed-hint'),
    balloonDecorList: document.getElementById('balloon-decor-list'),
    balloonDecorHint: document.getElementById('balloon-decor-hint'),
    balloonDecorWornList: document.getElementById('balloon-decor-worn-list'),
    btnDecorUnequipMode: document.getElementById('btn-decor-unequip-mode'),
    writePhaseBadge: document.getElementById('write-phase-badge'),
    btnWritePeekDemo: document.getElementById('btn-write-peek-demo'),
    btnDictationShowAnswer: document.getElementById('btn-dictation-show-answer'),
    btnDictationSkip: document.getElementById('btn-dictation-skip'),
    dictationAnswerCard: document.getElementById('dictation-answer-card'),
    dictationAnswerGlyph: document.getElementById('dictation-answer-glyph'),
    dictationAnswerMeta: document.getElementById('dictation-answer-meta'),
    btnDictationAnswerNext: document.getElementById('btn-dictation-answer-next'),
    writeDictationClue: document.getElementById('write-dictation-clue'),
    writeAnimalAvatar: document.getElementById('write-animal-avatar'),
    writeAnimalName: document.getElementById('write-animal-name'),
    writeCharWord: document.getElementById('write-char-word'),
    writeInstructionBox: document.getElementById('write-instruction-box'),
    strokeProgressText: document.getElementById('stroke-progress-text'),
    strokeProgressBar: document.getElementById('stroke-progress-bar'),
    writeLayout: document.querySelector('#screen-write .write-layout'),
    writeBoardWrap: document.getElementById('write-board-wrap'),
    strokeCharPickerBar: document.getElementById('stroke-char-picker-bar'),
    strokePickerScope: document.getElementById('stroke-picker-scope'),
    strokeCharChips: document.getElementById('stroke-char-chips'),
    btnStrokeRandomNext: document.getElementById('btn-stroke-random-next'),
    btnStrokePickerToggle: document.getElementById('btn-stroke-picker-toggle'),
    writeDemoPanel: document.getElementById('write-demo-panel'),
    hanziDemoTarget: document.getElementById('hanzi-demo-target'),
    btnReplayDemoBox: document.getElementById('btn-replay-demo-box'),
    writePracticeTag: document.getElementById('write-practice-tag'),
    hanziTarget: document.getElementById('hanzi-target'),
    boardTip: document.getElementById('board-tip'),
    btnFreehandPass: document.getElementById('btn-freehand-pass'),
    shopCatalogView: document.getElementById('shop-catalog-view'),
    shopGrid: document.getElementById('shop-grid'),
    shopStepBadge: document.getElementById('shop-step-badge'),
    shopCatalogDesc: document.getElementById('shop-catalog-desc'),
    shopQuizView: document.getElementById('shop-quiz-view'),
    shopQuizFoodEmoji: document.getElementById('shop-quiz-food-emoji'),
    shopQuizTitle: document.getElementById('shop-quiz-title'),
    shopQuizSubtitle: document.getElementById('shop-quiz-subtitle'),
    stageRadical: document.getElementById('quiz-stage-radical'),
    stageZhuyin: document.getElementById('quiz-stage-zhuyin'),
    stageZhuyinWords: document.getElementById('quiz-stage-zhuyin-words'),
    stageBought: document.getElementById('quiz-stage-bought'),
    qRadicalBigChar: document.getElementById('q-radical-big-char'),
    qRadicalText: document.getElementById('q-radical-text'),
    radicalOptions: document.getElementById('radical-options'),
    radicalFeedback: document.getElementById('radical-feedback'),
    qZhuyinBigChar: document.getElementById('q-zhuyin-big-char'),
    qZhuyinWordBadge: document.getElementById('q-zhuyin-word-badge'),
    qZhuyinText: document.getElementById('q-zhuyin-text'),
    zhuyinOptions: document.getElementById('zhuyin-options'),
    zhuyinFeedback: document.getElementById('zhuyin-feedback'),
    qZwBigSymbol: document.getElementById('q-zw-big-symbol'),
    btnZwSpeakSymbol: document.getElementById('btn-zw-speak-symbol'),
    qZwText: document.getElementById('q-zw-text'),
    zwOptions: document.getElementById('zw-options'),
    zwFeedback: document.getElementById('zw-feedback'),
    rewardFoodEmoji: document.getElementById('reward-food-emoji'),
    rewardFoodTitle: document.getElementById('reward-food-title'),
    btnBackToFarmFeed: document.getElementById('btn-back-to-farm-feed'),
    btnBuyMore: document.getElementById('btn-buy-more'),
    modalFail: document.getElementById('modal-fail'),
    failMessage: document.getElementById('fail-message'),
    btnRetryWrite: document.getElementById('btn-retry-write'),
    btnChangeChar: document.getElementById('btn-change-char'),
    modalAdopted: document.getElementById('modal-adopted'),
    adoptedAvatar: document.getElementById('adopted-avatar'),
    adoptedTitle: document.getElementById('adopted-title'),
    adoptedDesc: document.getElementById('adopted-desc'),
    btnWriteNextFeed: document.getElementById('btn-write-next-feed'),
    btnGoFarmAfterAdopt: document.getElementById('btn-go-farm-after-adopt'),
    modalFlowGate: document.getElementById('modal-flow-gate'),
    flowGateEmoji: document.getElementById('flow-gate-emoji'),
    flowGateTitle: document.getElementById('flow-gate-title'),
    flowGateDesc: document.getElementById('flow-gate-desc'),
    flowGateProgress: document.getElementById('flow-gate-progress'),
    flowGateProgressText: document.getElementById('flow-gate-progress-text'),
    flowGateProgressFill: document.getElementById('flow-gate-progress-fill'),
    btnFlowGatePrimary: document.getElementById('btn-flow-gate-primary'),
    btnFlowGateClose: document.getElementById('btn-flow-gate-close'),
    btnFlowGateParent: document.getElementById('btn-flow-gate-parent')
  };

  function getGrade() {
    const key = window.FarmStorage && window.FarmStorage.resolveKey ? window.FarmStorage.resolveKey(state.currentGradeId) : state.currentGradeId;
    return grades[state.currentGradeId] || grades[key] || grades.g4;
  }

  function getLessons() {
    return getGrade().lessons;
  }

  function getLesson() {
    const list = getLessons();
    return list.find((l) => l.id === state.currentLessonId) || list[0];
  }

  function getPoseLabel(animal, pose) {
    if (animal && animal.poseLabels && animal.poseLabels[pose]) {
      return animal.poseLabels[pose];
    }
    return { standing: '站著', walking: '散步中', sleeping: '睡覺中' }[pose] || '站著';
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getSelectedLessons() {
    const list = getLessons();
    if (!Array.isArray(list) || list.length === 0) return [];
    const byNum = new Map(list.map((l) => [Number(l.num), l]));
    let nums = [];
    if (Array.isArray(state.portalLessonNums) && state.portalLessonNums.length > 0) {
      nums = state.portalLessonNums.map(Number).filter((n) => byNum.has(n));
    } else if (window.FarmStorage && typeof window.FarmStorage.getSelectedLessonNums === 'function') {
      const saved = window.FarmStorage.getSelectedLessonNums(state.currentGradeId);
      if (Array.isArray(saved) && saved.length > 0) {
        nums = saved.map(Number).filter((n) => byNum.has(n));
      }
    }
    const clean = Array.from(new Set(nums)).sort((a, b) => a - b);
    if (clean.length > 0) {
      return clean.map((n) => byNum.get(n)).filter(Boolean);
    }
    const fallback = getLesson();
    return fallback ? [fallback] : [];
  }

  function formatLessonRangeChip(selectedLessons = getSelectedLessons()) {
    const nums = (selectedLessons || []).map((l) => Number(l.num)).filter(Boolean).sort((a, b) => a - b);
    if (nums.length === 0) return `第 ${getLesson().num} 課`;
    if (nums.length === 1) return `第 ${nums[0]} 課`;
    let contiguous = true;
    for (let i = 1; i < nums.length; i += 1) {
      if (nums[i] !== nums[i - 1] + 1) { contiguous = false; break; }
    }
    if (contiguous) return `第 ${nums[0]}～${nums[nums.length - 1]} 課`;
    return nums.length <= 4 ? `第 ${nums.join('、')} 課` : `第 ${nums.slice(0, 3).join('、')} 等 ${nums.length} 課`;
  }

  function getSelectedCharsPool() {
    const selectedLessons = getSelectedLessons();
    const pool = [];
    selectedLessons.forEach((les) => {
      (Array.isArray(les.characters) ? les.characters : []).forEach((cObj) => {
        pool.push({
          ...cObj,
          _lessonId: les.id,
          _lessonNum: les.num,
          _lessonTitle: les.title
        });
      });
    });
    return pool;
  }

  function pickNextCharacter(lesson = getLesson()) {
    const selectedLessons = getSelectedLessons();
    if (selectedLessons.length <= 1) {
      const save = window.FarmStorage.getLessonState(lesson.id);
      const unmastered = lesson.characters.filter((c) => !save.masteredChars.includes(c.char));
      if (unmastered.length > 0) {
        let pool = unmastered;
        if (pool.length > 1 && state.lastTestedChar) {
          pool = pool.filter((c) => c.char !== state.lastTestedChar);
        }
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        state.lastTestedChar = chosen.char;
        return { ...chosen, _lessonId: lesson.id, _lessonNum: lesson.num, _lessonTitle: lesson.title };
      }

      // All characters mastered: draw from non-repeating shuffled review queue
      let queue = state.reviewQueues[lesson.id];
      if (!Array.isArray(queue) || queue.length === 0) {
        queue = shuffle(lesson.characters.map((c) => c.char));
        if (queue.length > 1 && queue[0] === state.lastTestedChar) {
          const swapIdx = 1 + Math.floor(Math.random() * (queue.length - 1));
          [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
        }
        state.reviewQueues[lesson.id] = queue;
      }

      const nextCharStr = queue.shift();
      state.lastTestedChar = nextCharStr;
      const found = lesson.characters.find((c) => c.char === nextCharStr) || lesson.characters[0];
      return { ...found, _lessonId: lesson.id, _lessonNum: lesson.num, _lessonTitle: lesson.title };
    }

    const poolAll = getSelectedCharsPool();
    const unmastered = poolAll.filter((c) => {
      const s = window.FarmStorage.getLessonState(c._lessonId);
      return !s.masteredChars.includes(c.char);
    });
    if (unmastered.length > 0) {
      let pool = unmastered;
      if (pool.length > 1 && state.lastTestedChar) {
        pool = pool.filter((c) => c.char !== state.lastTestedChar);
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      state.lastTestedChar = chosen.char;
      return chosen;
    }
    let pool = poolAll;
    if (pool.length > 1 && state.lastTestedChar) {
      pool = pool.filter((c) => c.char !== state.lastTestedChar);
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)] || poolAll[0];
    if (chosen) state.lastTestedChar = chosen.char;
    return chosen;
  }

  function getAdoptBatchInfo(lesson = getLesson()) {
    const selectedLessons = getSelectedLessons();
    if (selectedLessons.length <= 1) {
      if (!lesson || !Array.isArray(lesson.characters)) {
        return { pending: [], count: 0, target: 1, readyToAdopt: false };
      }
      const save = window.FarmStorage.getLessonState(lesson.id);
      const validSet = new Set(lesson.characters.map((c) => c.char));
      const pending = Array.isArray(save.pendingAdoptChars)
        ? save.pendingAdoptChars.filter((ch) => validSet.has(ch))
        : [];
      return {
        pending,
        count: pending.length,
        target: 1,
        readyToAdopt: pending.length >= 1
      };
    }
    const pending = [];
    const seen = new Set();
    selectedLessons.forEach((les) => {
      const s = window.FarmStorage.getLessonState(les.id);
      const validSet = new Set((les.characters || []).map((c) => c.char));
      (s.pendingAdoptChars || []).forEach((ch) => {
        if (validSet.has(ch) && !seen.has(ch)) {
          seen.add(ch);
          pending.push(ch);
        }
      });
    });
    return {
      pending,
      count: pending.length,
      target: 1,
      readyToAdopt: pending.length >= 1
    };
  }

  function areAllSelectedZhuyin() {
    const sel = getSelectedLessons();
    return sel.length > 0 && sel.every((les) => isLessonZhuyin(les));
  }

  function getSelectedPracticePool() {
    const selectedLessons = getSelectedLessons();
    const raw = [];
    selectedLessons.forEach((les) => {
      (Array.isArray(les.characters) ? les.characters : []).forEach((cObj) => {
        raw.push({
          ...cObj,
          _lessonId: les.id,
          _lessonNum: les.num,
          _lessonTitle: les.title
        });
      });
    });
    const hasHanzi = raw.some((c) => !c.isZhuyin);
    return hasHanzi ? raw.filter((c) => !c.isZhuyin) : raw;
  }

  function drawRandomFromDeck(mode = 'feed', excludeChar = '') {
    const selectedLessons = getSelectedLessons();
    const poolAll = getSelectedPracticePool();
    if (poolAll.length === 0) return null;

    const deckKey = selectedLessons.map((l) => l.id).join(',') + '|' + mode;
    const deck = mode === 'dictation' ? state.dictationRandomDeck : state.strokeRandomDeck;
    const validLookup = new Set(poolAll.map((c) => `${c._lessonId}|${c.char}`));

    if (deck.key !== deckKey || !Array.isArray(deck.queue) || deck.queue.length === 0) {
      const unmastered = [];
      const mastered = [];
      poolAll.forEach((cObj) => {
        const s = window.FarmStorage.getLessonState(cObj._lessonId);
        if (Array.isArray(s.masteredChars) && s.masteredChars.includes(cObj.char)) {
          mastered.push(cObj);
        } else {
          unmastered.push(cObj);
        }
      });
      deck.key = deckKey;
      deck.queue = [...shuffle(unmastered), ...shuffle(mastered)];
    } else {
      deck.queue = deck.queue.filter((item) => validLookup.has(`${item._lessonId}|${item.char}`));
      if (deck.queue.length === 0) {
        deck.queue = shuffle(poolAll);
      }
    }

    if (deck.queue.length > 1 && excludeChar && deck.queue[0].char === excludeChar) {
      const swapIdx = 1 + Math.floor(Math.random() * (deck.queue.length - 1));
      [deck.queue[0], deck.queue[swapIdx]] = [deck.queue[swapIdx], deck.queue[0]];
    }

    const chosen = deck.queue.shift() || poolAll[0];
    if (chosen) state.lastTestedChar = chosen.char;
    return chosen;
  }

  function pickNextFeedChar() {
    return drawRandomFromDeck('feed', state.lastTestedChar);
  }

  function escapeHtmlText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function maskWordForDictation(char, word) {
    const cleanWord = String(word || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (!cleanWord || !char) return '（？）';
    const escaped = char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const replaced = cleanWord.replace(new RegExp(escaped, 'g'), '？');
    return replaced.includes('？') ? `詞語：${replaced}` : `詞語：${cleanWord}`;
  }

  function renderDictationWordHtml(char, word) {
    const cleanWord = String(word || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (!cleanWord || !char) {
      return '<span class="dictation-word-prefix">詞語：</span><span class="dictation-blank-slot" aria-label="空白字">？</span>';
    }
    const chars = Array.from(cleanWord);
    const hasMatch = chars.includes(char);
    const inner = hasMatch
      ? chars.map((ch) => (
        ch === char
          ? '<span class="dictation-blank-slot" aria-label="空白字">？</span>'
          : `<span class="dictation-word-char">${escapeHtmlText(ch)}</span>`
      )).join('')
      : `<span class="dictation-word-char">${escapeHtmlText(cleanWord)}</span>`;
    return `<span class="dictation-word-prefix">詞語：</span>${inner}`;
  }

  function showCaption(text) {
    if (!els.voiceCaption) return;
    els.voiceCaption.textContent = `🗣️ ${text}`;
    els.voiceCaption.classList.remove('hidden');
  }

  function hideCaption() {
    if (!els.voiceCaption) return;
    els.voiceCaption.classList.add('hidden');
  }

  function clearVoiceGuide() {
    state.guideSessionId += 1;
    if (els.animalDockCard) els.animalDockCard.classList.remove('guide-highlight');
    if (els.animalGuideArrow) els.animalGuideArrow.classList.add('hidden');
    if (els.feedDockCard) els.feedDockCard.classList.remove('guide-highlight');
    if (els.feedGuideArrow) els.feedGuideArrow.classList.add('hidden');
    hideCaption();
    hideGlobalVoiceCaption();
  }

  function showAnimalGuideHighlight() {
    if (els.animalDockCard) els.animalDockCard.classList.add('guide-highlight');
    if (els.animalGuideArrow) els.animalGuideArrow.classList.remove('hidden');
  }

  function showFeedGuideHighlight() {
    if (els.feedDockCard) els.feedDockCard.classList.add('guide-highlight');
    if (els.feedGuideArrow) els.feedGuideArrow.classList.remove('hidden');
  }

  function runEntryVoiceGuide() {
    window.FarmSound.unlockVoice();
    clearVoiceGuide();
    const gid = state.guideSessionId;
    const lesson = getLesson();
    const isZy = isLessonZhuyin(lesson);

    if (isZy) {
      const msg = '現在打造自己的動物樂園！請點選下方框起來的可愛動物，寫對注音就能領養牠喔！';
      showAnimalGuideHighlight();
      showCaption(msg);
      window.FarmSound.speak(msg, () => {
        if (gid !== state.guideSessionId || !els.screens.farm.classList.contains('active')) return;
        hideCaption();
      });
      return;
    }

    const msg = '歡迎來到打造動物樂園！寫筆順拿飼料，或直接聽考生字領養動物，兩邊都依勾選課次隨機出題喔！';
    showFeedGuideHighlight();
    showCaption(msg);
    window.FarmSound.playVoiceClip('guide-farm', msg, () => {
      if (gid !== state.guideSessionId || !els.screens.farm.classList.contains('active')) return;
      hideCaption();
    });
  }

  function runFeedVoiceGuide() {
    window.FarmSound.unlockVoice();
    clearVoiceGuide();
    const gid = state.guideSessionId;

    const msg = '寫筆順拿飼料或直接聽考領養動物，還能轉扭蛋拿點心和裝飾喔！';
    showFeedGuideHighlight();
    showCaption(msg);
    if (els.feedDockCard) {
      els.feedDockCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    window.FarmSound.playVoiceClip('guide-feed', msg, () => {
      if (gid !== state.guideSessionId) return;
      hideCaption();
    });
  }

  function hideGlobalVoiceCaption() {
    const box = document.getElementById('global-voice-caption');
    if (box) box.classList.add('hidden');
  }

  function showGlobalVoiceCaption(msg) {
    const box = document.getElementById('global-voice-caption');
    const txt = document.getElementById('global-voice-caption-text');
    if (txt) txt.textContent = msg;
    if (box) box.classList.remove('hidden');
  }

  function runGlobalVoiceGuide(userInitiated = true) {
    const captionBox = document.getElementById('global-voice-caption');
    const isCaptionVisible = Boolean(captionBox && !captionBox.classList.contains('hidden'));
    if (userInitiated && isCaptionVisible) {
      clearVoiceGuide();
      window.FarmSound.stopSpeak();
      return;
    }
    window.FarmSound.unlockVoice();
    clearVoiceGuide();
    const gid = state.guideSessionId;
    const screen = getActiveScreenName();
    let clipKey = 'guide-home';
    let msg = '歡迎來到魔法寵物養成動物保衛戰！請先在左邊選擇課本版本、學期和年級，再到下方勾選要練習的課次範圍，接著進入各個關卡冒險喔！';

    if (screen === 'farm') {
      runEntryVoiceGuide();
      return;
    }
    if (screen === 'write') {
      if (state.writeMode === 'adopt-dictation') {
        clipKey = 'guide-dictation';
        msg = '這裡是聽考領養區！看注音和詞語提示，在空白格寫對一個生字，就能領養可愛動物喔！點朗讀題目可以重聽。';
      } else {
        clipKey = 'guide-write';
        msg = '這裡是筆順學習區！先看左邊的筆順動畫示範，再照著右邊的淺色底字一筆一畫寫出國字，寫完立刻就能獲得一份飼料喔！點上方唸生字可以再聽一次讀音。';
      }
    } else if (screen === 'alchemy') {
      clipKey = 'guide-alchemy';
      msg = '歡迎來到魔法寵物養成大廳！會直接帶入首頁選好的課次，下方有變形魔藥、真假幻影礦石、魔法元素和生字成語冒險四種關卡，通關可以收服魔法寵物、餵魔藥和穿寶石升等喔！';
    } else if (screen === 'battle') {
      const arenaEl = document.getElementById('battle-view-arena');
      const inArena = Boolean(arenaEl && !arenaEl.classList.contains('hidden'));
      if (inArena) {
        clipKey = 'guide-arena';
        msg = '戰鬥開始囉！仔細看題目或點擊朗讀題目按鈕，選出正確答案就能攻擊怪獸、保護你的樂園動物！答對越多連擊威力越強喔！';
      } else {
        clipKey = 'guide-battle';
        msg = '歡迎來到保衛樂園打怪！先在上方點選三隻魔法寵物其中一隻出戰，系統已帶入首頁選好的課次，點冒險地圖的四個關卡打敗怪獸、收集一百種怪獸圖鑑！';
      }
    }

    showGlobalVoiceCaption(msg);
    window.FarmSound.playVoiceClip(clipKey, msg, () => {
      if (gid !== state.guideSessionId) return;
      hideGlobalVoiceCaption();
    }, { userInitiated });
  }

  function runVoiceGuide() {
    runGlobalVoiceGuide(true);
  }

  function isAlchemyActive() {
    return Boolean(els.screens.alchemy && els.screens.alchemy.classList.contains('active'));
  }

  function closeTopLessonPopover() {
    if (els.topLessonPopover) els.topLessonPopover.classList.add('hidden');
    if (els.brandIcon) els.brandIcon.setAttribute('aria-expanded', 'false');
  }

  function getActiveScreenName() {
    const found = Object.entries(els.screens).find(([, el]) => el && el.classList.contains('active'));
    return found ? found[0] : 'grade';
  }

  function syncFarmHubTopBtn(activeScreen = getActiveScreenName()) {
    if (!els.btnFarmHubTop) return;
    const show = activeScreen === 'write'
      || activeScreen === 'shop'
      || activeScreen === 'blind'
      || (activeScreen === 'farm' && state.farmSubView !== 'hub');
    els.btnFarmHubTop.classList.toggle('hidden', !show);
  }

  function setFarmSubView(view = 'care') {
    state.farmSubView = view === 'town' ? 'town' : 'care';
    if (els.farmViewCare) els.farmViewCare.classList.toggle('hidden', state.farmSubView === 'town');
    if (els.farmViewTown) els.farmViewTown.classList.toggle('hidden', state.farmSubView !== 'town');
    if (state.farmSubView === 'town') {
      renderAnimalTownPage();
    } else if (window.__PENDING_BALLOON_FLYOVER) {
      const flyData = window.__PENDING_BALLOON_FLYOVER;
      window.__PENDING_BALLOON_FLYOVER = false;
      triggerScenicBalloonFlyover(flyData);
    }
    syncFarmHubTopBtn(getActiveScreenName());
  }

  function getCurrentLessonGate() {
    const selected = getSelectedLessons();
    const lesson = selected[0] || getLesson();
    if (selected.length <= 1) {
      if (window.FarmStorage && typeof window.FarmStorage.getLessonWritingGate === 'function') {
        const g = window.FarmStorage.getLessonWritingGate(lesson);
        return { ...g, scopeLabel: `第 ${lesson.num} 課` };
      }
      const save = window.FarmStorage.getLessonState(lesson.id);
      const total = Array.isArray(lesson.characters) ? lesson.characters.length : 0;
      const done = Array.isArray(save.masteredChars) ? save.masteredChars.length : 0;
      return {
        lessonId: lesson.id,
        lessonNum: lesson.num,
        lessonTitle: lesson.title,
        scopeLabel: `第 ${lesson.num} 課`,
        done,
        total,
        remaining: Math.max(0, total - done),
        unlocked: total > 0 && done >= total,
        adoptedCount: Array.isArray(save.adopted) ? save.adopted.length : 0
      };
    }
    let done = 0;
    let total = 0;
    let adoptedCount = 0;
    selected.forEach((les) => {
      const save = window.FarmStorage.getLessonState(les.id);
      const chs = Array.isArray(les.characters) ? les.characters : [];
      total += chs.length;
      const valid = new Set(chs.map((c) => c.char));
      done += (save.masteredChars || []).filter((ch) => valid.has(ch)).length;
      adoptedCount += Array.isArray(save.adopted) ? save.adopted.length : 0;
    });
    return {
      lessonId: lesson.id,
      lessonNum: lesson.num,
      lessonTitle: lesson.title,
      scopeLabel: formatLessonRangeChip(selected),
      done,
      total,
      remaining: Math.max(0, total - done),
      unlocked: total > 0 && done >= total,
      adoptedCount
    };
  }

  function syncAdventureStepper(activeScreen = getActiveScreenName()) {
    const lesson = getLesson();
    const gate = getCurrentLessonGate();
    const alchSave = window.FarmStorage.getAlchemyState ? window.FarmStorage.getAlchemyState(state.currentGradeId) : null;
    const petObj = alchSave && alchSave.activePetId && alchSave.pets ? alchSave.pets[alchSave.activePetId] : null;
    const petLv = petObj && window.FarmStorage.getPetLevelInfo
      ? window.FarmStorage.getPetLevelInfo(petObj.exp).level
      : 1;
    const crystals = alchSave && typeof alchSave.crystals === 'number' ? alchSave.crystals : 0;
    const curBucket = activeScreen === 'alchemy'
      ? 'alchemy'
      : (activeScreen === 'battle'
        ? 'battle'
        : (activeScreen === 'grade' ? 'grade' : 'farm'));

    const setNavLabel = (btn, baseLabel, isCurrent) => {
      if (!btn) return;
      btn.classList.toggle('is-current', isCurrent);
      const strongEl = btn.querySelector('.nav-icon-text strong');
      if (strongEl) {
        strongEl.textContent = baseLabel;
      }
      const curTag = btn.querySelector('.nav-current-tag');
      if (curTag) {
        curTag.classList.toggle('hidden', !isCurrent);
      }
    };

    if (els.navIconHome) {
      els.navIconHome.classList.toggle('hidden', activeScreen === 'grade');
      els.navIconHome.classList.remove('is-current');
    }
    if (els.navIconFarm) {
      els.navIconFarm.classList.toggle('hidden', activeScreen === 'grade');
      setNavLabel(els.navIconFarm, '動物樂園', curBucket === 'farm');
    }
    if (els.navIconAlchemy) {
      els.navIconAlchemy.classList.toggle('hidden', activeScreen === 'grade');
      els.navIconAlchemy.classList.remove('is-locked');
      setNavLabel(els.navIconAlchemy, '魔法寵物養成', curBucket === 'alchemy');
    }
    if (els.navIconBattle) {
      els.navIconBattle.classList.toggle('hidden', activeScreen === 'grade');
      els.navIconBattle.classList.remove('is-locked');
      setNavLabel(els.navIconBattle, '保衛樂園打怪', curBucket === 'battle');
    }

    if (els.navFarmBadge) {
      els.navFarmBadge.textContent = `${gate.done}/${gate.total} 字`;
    }
    if (els.navAlchemyBadge) {
      els.navAlchemyBadge.textContent = `Lv.${petLv}・💎${crystals}`;
    }
    if (els.navBattleBadge) {
      if (gate.adoptedCount > 0) {
        els.navBattleBadge.textContent = `⚔️ 護 ${gate.adoptedCount} 隻`;
      } else {
        els.navBattleBadge.textContent = '⚔️ 可出戰';
      }
    }
    if (els.topLessonPill) {
      els.topLessonPill.classList.toggle('hidden', activeScreen === 'grade');
      const scopeText = gate.scopeLabel || `第 ${gate.lessonNum} 課`;
      els.topLessonPill.innerHTML = `${scopeText}・${gate.done}/${gate.total} 字 <span class="lesson-view-tag">(教學)</span>`;
    }
    if (els.brandPrefix && lesson) {
      els.brandPrefix.dataset.lessonId = lesson.id;
    }
    renderProfilePills();
  }

  function closeFlowGateModal() {
    if (els.modalFlowGate) els.modalFlowGate.classList.add('hidden');
    state.flowGateOnPrimary = null;
    state.flowGateOnBypass = null;
  }

  function openFarmCareToWrite() {
    closeFlowGateModal();
    window.FarmSound.stopSpeak();
    state.writeSessionId += 1;
    state.quizSessionId += 1;
    if (state.writer) {
      try { state.writer.cancelQuiz(); } catch (_) {}
    }
    setFarmSubView('care');
    renderFarm();
    showScreen('farm');
    if (els.feedDockCard) {
      els.feedDockCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function showFlowGateModal(options = {}) {
    if (!els.modalFlowGate) return;
    const gate = getCurrentLessonGate();
    const pct = gate.total > 0 ? Math.min(100, Math.round((gate.done / gate.total) * 100)) : 0;

    if (els.flowGateEmoji) els.flowGateEmoji.textContent = options.emoji || '🔒';
    if (els.flowGateTitle) els.flowGateTitle.textContent = options.title || `先寫完第 ${gate.lessonNum} 課生字再出發喔！`;
    if (els.flowGateDesc) {
      els.flowGateDesc.textContent = options.desc || `完成「第 ${gate.lessonNum} 課〈${gate.lessonTitle}〉」全部 ${gate.total} 個生字，就能解鎖本關卡！`;
    }
    if (els.flowGateProgress) {
      const showProg = options.showProgress !== false;
      els.flowGateProgress.classList.toggle('hidden', !showProg);
      if (showProg) {
        if (els.flowGateProgressText) {
          els.flowGateProgressText.textContent = `本課進度：${gate.done} / ${gate.total} 字（還差 ${gate.remaining} 字・樂園動物 ${gate.adoptedCount} 隻）`;
        }
        if (els.flowGateProgressFill) {
          els.flowGateProgressFill.style.width = `${pct}%`;
        }
      }
    }
    if (els.btnFlowGatePrimary) {
      els.btnFlowGatePrimary.textContent = options.primaryText || '🏡 馬上回動物樂園寫生字';
    }
    if (els.btnFlowGateParent) {
      els.btnFlowGateParent.classList.toggle('hidden', !options.onBypass);
    }

    state.flowGateOnPrimary = typeof options.onPrimary === 'function' ? options.onPrimary : openFarmCareToWrite;
    state.flowGateOnBypass = typeof options.onBypass === 'function' ? options.onBypass : null;
    els.modalFlowGate.classList.remove('hidden');
  }

  function showScreen(name) {
    document.body.classList.toggle('alchemy-fullscreen', name === 'alchemy');
    document.body.classList.toggle('battle-fullscreen', name === 'battle');
    document.body.classList.toggle('grade-themed', name === 'grade');
    document.body.classList.toggle('farm-themed', name === 'farm' || name === 'write' || name === 'shop' || name === 'blind');
    document.body.classList.toggle('writing-focus-mode', name === 'write' || name === 'blind');
    if (name !== 'alchemy') {
      delete document.body.dataset.alchemyScene;
    }
    if (name !== 'write') {
      state.writeAutoSpokenForVisit = false;
      cleanupDemoWriter();
    }
    if (typeof closeGlobalMenu === 'function') {
      closeGlobalMenu();
    }
    if (typeof hideGlobalVoiceCaption === 'function') {
      hideGlobalVoiceCaption();
    }
    if (name === 'write' || name === 'farm' || name === 'alchemy' || name === 'battle' || name === 'grade') {
      try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { window.scrollTo(0, 0); }
    }
    if (els.topBar) {
      els.topBar.classList.toggle('hidden', name === 'grade');
    }
    if (els.topLessonPill) {
      els.topLessonPill.classList.toggle('hidden', name === 'grade');
    }

    if (els.btnToggleAlchemy) {
      const inAlchemy = name === 'alchemy';
      els.btnToggleAlchemy.classList.toggle('in-alchemy', inAlchemy);
      els.btnToggleAlchemy.textContent = inAlchemy ? '🏡 回動物樂園' : '🐾 魔法寵物';
    }
    if (els.btnToggleBattle) {
      const inBattle = name === 'battle';
      els.btnToggleBattle.classList.toggle('in-battle', inBattle);
      els.btnToggleBattle.textContent = inBattle ? '🏡 回動物樂園' : '⚔️ 出門打怪';
    }
    const petsTopBtn = document.getElementById('btn-alchemy-pets-top');
    if (petsTopBtn && name !== 'alchemy') {
      petsTopBtn.classList.add('hidden');
      petsTopBtn.classList.remove('active');
    }
    if (name !== 'farm') {
      clearVoiceGuide();
    }
    if (name !== 'alchemy' && window.AlchemyGame && typeof window.AlchemyGame.stop === 'function') {
      window.AlchemyGame.stop();
    }
    if (name !== 'blind' && window.BlindGames && typeof window.BlindGames.stop === 'function') {
      window.BlindGames.stop();
    }
    if (name !== 'battle' && window.PetBattle && typeof window.PetBattle.stop === 'function') {
      window.PetBattle.stop();
    }
    Object.entries(els.screens).forEach(([key, el]) => {
      if (el) el.classList.toggle('active', key === name);
    });
    if (window.LivingScene && typeof window.LivingScene.sync === 'function') {
      window.LivingScene.sync();
    }
    closeTopLessonPopover();
    if (name !== 'grade') {
      const inAlchemy = name === 'alchemy';
      renderLessonSelect(inAlchemy);
      renderHeaderAndBg(inAlchemy);
    }
    if (name !== 'alchemy' && window.FarmSound && typeof window.FarmSound.playBgm === 'function') {
      const farmTrackMap = { grade: 'grade', farm: 'farm', write: 'write', shop: 'shop', blind: 'write', battle: 'write' };
      window.FarmSound.playBgm(farmTrackMap[name] || 'grade');
    }
    syncFarmHubTopBtn(name);
    syncAdventureStepper(name);
  }

  function renderGradePreviewAnimals(container, animalIds) {
    if (!container) return;
    container.innerHTML = '';
    (animalIds || []).forEach((id) => {
      const slot = document.createElement('div');
      slot.className = 'grade-animal-slot';
      slot.innerHTML = renderAnimalSVG(id, 'standing');
      container.appendChild(slot);
    });
  }

  function renderGradeSelect() {
    if (!catalog) return;
    const bookId = catalog.makeBookId(state.portalPub, state.portalGradeNum, state.portalSem);
    const bookMeta = catalog.getBookMeta(bookId);
    const gradeMeta = catalog.getGradeMeta(state.portalGradeNum);

    if (els.pubButtons) {
      els.pubButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.pub === state.portalPub);
      });
    }
    if (els.semButtons) {
      els.semButtons.forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.sem) === Number(state.portalSem));
      });
    }
    if (els.gradeNumButtons) {
      els.gradeNumButtons.forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.gnum) === Number(state.portalGradeNum));
      });
    }

    const portalTitles = bookMeta.lessonTitles || [];
    const portalLesCnt = portalTitles.length || 12;
    const portalMidEnd = portalLesCnt === 12 ? 6 : Math.ceil(portalLesCnt / 2);

    if (els.bookBadgeMain) {
      const semText = state.portalSem === 1 ? '上學期' : '下學期';
      els.bookBadgeMain.textContent = `${bookMeta.publisherName}・${gradeMeta.shortName}${semText} 第 1～${portalLesCnt} 課`;
    }
    if (els.bookBadgeZhuyin) {
      els.bookBadgeZhuyin.classList.toggle('hidden', !bookMeta.hasZhuyinPrimer);
    }
    if (els.bookCardTitle) {
      els.bookCardTitle.textContent = bookMeta.fullTitle;
    }
    if (els.bookCardStageDesc) {
      els.bookCardStageDesc.textContent = gradeMeta.desc;
    }

    const animalPreviewCycle = {
      1: ['rabbit', 'duck', 'sheep'],
      2: ['rabbit', 'panda', 'duck'],
      3: ['otter', 'squirrel', 'deer'],
      4: ['giraffe', 'fox', 'penguin'],
      5: ['owl', 'dolphin', 'koala'],
      6: ['fox', 'owl', 'unicorn']
    };
    renderGradePreviewAnimals(els.bookCardAnimals, animalPreviewCycle[state.portalGradeNum] || ['rabbit', 'fox', 'owl']);

    if (els.bookTocMidterm) {
      els.bookTocMidterm.innerHTML = '';
      portalTitles.slice(0, portalMidEnd).forEach((t, idx) => {
        const chip = document.createElement('span');
        chip.className = 'toc-lesson-chip';
        chip.textContent = `${idx + 1}. ${t}`;
        els.bookTocMidterm.appendChild(chip);
      });
    }
    if (els.bookTocFinal) {
      els.bookTocFinal.innerHTML = '';
      portalTitles.slice(portalMidEnd).forEach((t, idx) => {
        const chip = document.createElement('span');
        chip.className = 'toc-lesson-chip';
        chip.textContent = `${portalMidEnd + idx + 1}. ${t}`;
        els.bookTocFinal.appendChild(chip);
      });
    }

    // Progress Summary (works even before async JSON loads by checking saved lesson keys!)
    const updatePortalFarmProgress = (bookObj) => {
      if (!els.bookProgressFarm || !bookObj || !Array.isArray(bookObj.lessons)) return;
      const s = window.FarmStorage.getGradeStats(bookObj.lessons);
      const tc = s.totalChars || 120;
      els.bookProgressFarm.textContent = `⭐ 樂園已學 ${s.mastered} / ${tc} 字・🐾 領養 ${s.adopted} 隻`;
    };

    const cachedBook = grades[bookId];
    let mastered = 0;
    let totalChars = 120;
    let adopted = 0;
    if (isHydratedBook(cachedBook)) {
      const s = window.FarmStorage.getGradeStats(cachedBook.lessons);
      mastered = s.mastered;
      totalChars = s.totalChars || 120;
      adopted = s.adopted;
    } else {
      for (let ln = 1; ln <= portalLesCnt; ln += 1) {
        let lid = `${bookId}-l${ln}`;
        if (bookId === 'hanlin-g2-s1' && ln >= 7) lid = `g2-l${ln}`;
        else if (bookId === 'kangxuan-g4-s1' && ln >= 7) lid = `l${ln}`;
        const lSave = window.FarmStorage.getLessonState(lid);
        mastered += (lSave.masteredChars || []).length;
        adopted += (lSave.adopted || []).length;
      }
    }
    if (els.bookProgressFarm) {
      els.bookProgressFarm.textContent = `⭐ 樂園已學 ${mastered} / ${totalChars} 字・🐾 領養 ${adopted} 隻`;
    }

    const alchSave = window.FarmStorage.getAlchemyState(bookId);
    const petEntries = Object.values((alchSave && alchSave.pets) || {});
    const petCount = petEntries.length;
    const maxPetLv = petEntries.reduce((maxLv, p) => {
      const lv = window.FarmStorage.getPetLevelInfo(p && p.exp).level;
      return Math.max(maxLv, lv);
    }, 0);
    if (els.bookProgressBattle) {
      if (petCount === 0) {
        els.bookProgressBattle.textContent = '🐾 魔法寵物 0 隻（待收服）';
      } else if (petCount === 1) {
        els.bookProgressBattle.textContent = `🐾 魔法寵物 1 隻（Lv.${maxPetLv}）`;
      } else {
        els.bookProgressBattle.textContent = `🐾 魔法寵物 ${petCount} 隻（最高 Lv.${maxPetLv}）`;
      }
    }
    const petDexBadge = document.getElementById('portal-petdex-badge');
    const sharedPetsInfo = (window.FarmStorage && typeof window.FarmStorage.getAllOwnedPets === 'function')
      ? window.FarmStorage.getAllOwnedPets()
      : { pets: (alchSave && alchSave.pets) || {} };
    const totalOwnedPets = Object.keys((sharedPetsInfo && sharedPetsInfo.pets) || {}).length;
    const totalCatalogPets = (window.AlchemySVG && Array.isArray(window.AlchemySVG.PETS)) ? window.AlchemySVG.PETS.length : 10;
    if (petDexBadge) {
      petDexBadge.textContent = `📖 ${totalOwnedPets}/${totalCatalogPets} 隻`;
      petDexBadge.className = 'portal-mode-badge unlocked lobby-card-badge';
    }
    syncHomeCurriculumPill(bookMeta, gradeMeta, mastered, totalChars, adopted, totalOwnedPets, totalCatalogPets);
    renderProfilePills();

    const applyPortalLockUi = (gate) => {
      const lessonDone = Boolean(gate && gate.unlocked);
      if (els.portalLessonProgressPill && gate && gate.total > 0) {
        els.portalLessonProgressPill.textContent = lessonDone
          ? `第 ${gate.lessonNum} 課・✅ ${gate.done} / ${gate.total} 字完成`
          : `第 ${gate.lessonNum} 課・生字 ${gate.done}/${gate.total}`;
        els.portalLessonProgressPill.classList.toggle('unlocked', lessonDone);
      }
      if (els.btnLaunchAlchemy) {
        els.btnLaunchAlchemy.classList.remove('hidden');
        els.btnLaunchAlchemy.classList.remove('is-locked');
      }
      if (els.btnLaunchBattle) {
        els.btnLaunchBattle.classList.remove('hidden');
        els.btnLaunchBattle.classList.remove('is-locked');
      }
      if (els.portalLockedHint) {
        els.portalLockedHint.classList.add('hidden');
      }
      if (els.portalAlchemyLock) {
        els.portalAlchemyLock.textContent = '✅ 開始';
        els.portalAlchemyLock.className = 'portal-mode-badge unlocked lobby-card-badge';
      }
      if (els.portalBattleLock) {
        els.portalBattleLock.textContent = '✅ 開始';
        els.portalBattleLock.className = 'portal-mode-badge unlocked lobby-card-badge';
      }
    };

    const formatLessonScopeLabel = (nums) => {
      const clean = (nums || []).slice().sort((a, b) => a - b);
      if (clean.length === 0) return '尚未選擇';
      if (clean.length === 1) return `第 ${clean[0]} 課`;
      let contiguous = true;
      for (let i = 1; i < clean.length; i += 1) {
        if (clean[i] !== clean[i - 1] + 1) { contiguous = false; break; }
      }
      if (contiguous) return `第 ${clean[0]}～${clean[clean.length - 1]} 課 (${clean.length} 課)`;
      return clean.length <= 4
        ? `第 ${clean.join('、')} 課`
        : `第 ${clean.slice(0, 3).join('、')} 等 ${clean.length} 課`;
    };

    const getActivePortalBookLessons = () => {
      const target = grades[bookId];
      return (isHydratedBook(target) && Array.isArray(target.lessons))
        ? [...target.lessons].sort((a, b) => Number(a.num) - Number(b.num))
        : [];
    };

    const applyPortalLessonNums = (nums, preferredPrimaryNum = null) => {
      const sorted = getActivePortalBookLessons();
      if (sorted.length === 0) return;
      const validMap = new Map(sorted.map((l) => [Number(l.num), l]));
      const cleanNums = Array.from(new Set((nums || []).map(Number).filter((n) => validMap.has(n)))).sort((a, b) => a - b);
      if (cleanNums.length === 0) {
        state.portalLessonChosen = false;
        state.portalLessonNums = [];
        state.portalLessonId = null;
        if (window.FarmStorage.setSelectedLessonNums) {
          window.FarmStorage.setSelectedLessonNums(bookId, [], null);
        }
        renderGradeSelect();
        return;
      }
      const primaryNum = (preferredPrimaryNum && cleanNums.includes(Number(preferredPrimaryNum)))
        ? Number(preferredPrimaryNum)
        : cleanNums[0];
      const primaryLesson = validMap.get(primaryNum) || sorted[0];
      state.portalLessonChosen = true;
      state.portalLessonNums = cleanNums;
      state.portalLessonId = primaryLesson.id;
      state.currentLessonId = primaryLesson.id;
      if (window.FarmStorage.setSelectedLessonNums) {
        window.FarmStorage.setSelectedLessonNums(bookId, cleanNums, primaryLesson.id);
      } else {
        window.FarmStorage.setGradeLesson(bookId, primaryLesson.id);
      }
      renderGradeSelect();
    };

    const syncPortalBookLessons = (bookObj) => {
      if (!bookObj || !Array.isArray(bookObj.lessons) || bookObj.lessons.length === 0) return;
      const sortedLessons = [...bookObj.lessons].sort((a, b) => Number(a.num) - Number(b.num));
      updatePortalFarmProgress(bookObj);
      const numToLesson = new Map(sortedLessons.map((l) => [Number(l.num), l]));
      const idToLesson = new Map(sortedLessons.map((l) => [l.id, l]));

      let cleanNums = state.portalLessonChosen
        ? (state.portalLessonNums || []).map(Number).filter((n) => numToLesson.has(n)).sort((a, b) => a - b)
        : [];
      if (state.portalLessonChosen && cleanNums.length === 0 && state.portalLessonId && idToLesson.has(state.portalLessonId)) {
        cleanNums = [Number(idToLesson.get(state.portalLessonId).num)];
      }
      if (cleanNums.length === 0 && sortedLessons.length > 0) {
        const firstLes = sortedLessons[0];
        cleanNums = [Number(firstLes.num)];
        state.portalLessonChosen = true;
        state.portalLessonNums = cleanNums.slice();
        state.portalLessonId = firstLes.id;
        state.currentLessonId = firstLes.id;
        if (window.FarmStorage.setSelectedLessonNums) {
          window.FarmStorage.setSelectedLessonNums(bookId, cleanNums, firstLes.id);
        } else {
          window.FarmStorage.setGradeLesson(bookId, firstLes.id);
        }
      }
      const hasChosenLesson = cleanNums.length > 0;
      let activeLesson = null;
      if (hasChosenLesson) {
        const curById = state.portalLessonId ? idToLesson.get(state.portalLessonId) : null;
        activeLesson = (curById && cleanNums.includes(Number(curById.num)))
          ? curById
          : numToLesson.get(cleanNums[0]);
        state.portalLessonNums = cleanNums;
        state.portalLessonId = activeLesson ? activeLesson.id : null;
      } else {
        state.portalLessonNums = [];
        state.portalLessonId = null;
      }

      if (els.portalLessonSelect) {
        els.portalLessonSelect.innerHTML = '';
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = '-- 請先選擇要練習的課次 --';
        els.portalLessonSelect.appendChild(placeholder);
        sortedLessons.forEach((l) => {
          const opt = document.createElement('option');
          opt.value = l.id;
          opt.textContent = `第 ${l.num} 課〈${l.title}〉`;
          els.portalLessonSelect.appendChild(opt);
        });
        els.portalLessonSelect.value = hasChosenLesson && activeLesson ? activeLesson.id : '';
      }

      if (els.portalRangeFrom && els.portalRangeTo) {
        els.portalRangeFrom.innerHTML = '';
        els.portalRangeTo.innerHTML = '';
        if (!hasChosenLesson) {
          const ph1 = document.createElement('option');
          ph1.value = '';
          ph1.textContent = '-- 請選擇 --';
          els.portalRangeFrom.appendChild(ph1);
          els.portalRangeTo.appendChild(ph1.cloneNode(true));
        }
        sortedLessons.forEach((l) => {
          const o1 = document.createElement('option');
          o1.value = String(l.num);
          o1.textContent = `第 ${l.num} 課〈${l.title}〉`;
          els.portalRangeFrom.appendChild(o1);
          els.portalRangeTo.appendChild(o1.cloneNode(true));
        });
        els.portalRangeFrom.value = hasChosenLesson ? String(cleanNums[0]) : '';
        els.portalRangeTo.value = hasChosenLesson ? String(cleanNums[cleanNums.length - 1]) : '';
        els.portalRangeFrom.onchange = () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          let a = Number(els.portalRangeFrom.value);
          if (!a) return;
          let b = Number(els.portalRangeTo.value) || a;
          if (a > b) b = a;
          const list = sortedLessons.map((l) => Number(l.num)).filter((n) => n >= a && n <= b);
          applyPortalLessonNums(list, a);
        };
        els.portalRangeTo.onchange = () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          let b = Number(els.portalRangeTo.value);
          if (!b) return;
          let a = Number(els.portalRangeFrom.value) || b;
          if (b < a) a = b;
          const list = sortedLessons.map((l) => Number(l.num)).filter((n) => n >= a && n <= b);
          applyPortalLessonNums(list, a);
        };
      }

      const allNums = sortedLessons.map((l) => Number(l.num));
      const midCut = Math.ceil(allNums.length / 2);
      const midNums = allNums.slice(0, midCut);
      const finNums = allNums.slice(midCut);
      const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
      if (els.portalLessonPresets) {
        els.portalLessonPresets.querySelectorAll('.portal-preset-btn').forEach((btn) => {
          const mode = btn.dataset.portalPreset;
          let targetNums = allNums;
          if (mode === 'midterm') {
            targetNums = midNums;
            btn.textContent = `📘 期中 (1～${midCut} 課)`;
          } else if (mode === 'final') {
            targetNums = finNums;
            btn.textContent = finNums.length > 0 ? `📕 期末 (${finNums[0]}～${finNums[finNums.length - 1]} 課)` : '📕 期末';
            btn.classList.toggle('hidden', finNums.length === 0);
          } else {
            btn.textContent = `✨ 全部 ${allNums.length} 課`;
          }
          btn.classList.toggle('active', hasChosenLesson && sameSet(cleanNums, targetNums));
          btn.onclick = () => {
            window.FarmSound.unlockVoice();
            window.FarmSound.strokeOk();
            applyPortalLessonNums(targetNums, targetNums[0]);
          };
        });
      }

      if (els.portalLessonChecks) {
        const chosenSet = new Set(cleanNums);
        els.portalLessonChecks.innerHTML = '';
        sortedLessons.forEach((l) => {
          const n = Number(l.num);
          const lGate = window.FarmStorage.getLessonWritingGate
            ? window.FarmStorage.getLessonWritingGate(l)
            : { done: 0, total: (l.characters || []).length, unlocked: false };
          const isChecked = chosenSet.has(n);
          const chkBtn = document.createElement('button');
          chkBtn.type = 'button';
          chkBtn.className = `portal-lesson-check-btn ${isChecked ? 'checked' : ''} ${lGate.unlocked ? 'done' : ''}`.trim();
          chkBtn.dataset.lessonNum = String(n);
          chkBtn.setAttribute('aria-pressed', String(isChecked));
          chkBtn.title = `第 ${n} 課〈${l.title}〉(${lGate.done}/${lGate.total} 字)`;
          chkBtn.innerHTML = `<span>${isChecked ? '☑' : '☐'}</span><span>第 ${n} 課${lGate.unlocked ? ' ✓' : ''}</span>`;
          chkBtn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            window.FarmSound.strokeOk();
            if (isChecked) {
              if (cleanNums.length > 1) {
                applyPortalLessonNums(cleanNums.filter((x) => x !== n));
              }
            } else {
              applyPortalLessonNums([...cleanNums, n], n);
            }
          });
          els.portalLessonChecks.appendChild(chkBtn);
        });
      }

      const portalFarmStatus = document.getElementById('portal-farm-status');
      if (portalFarmStatus) {
        portalFarmStatus.textContent = '✅ 開始';
        portalFarmStatus.className = 'portal-mode-badge unlocked lobby-card-badge';
      }
      if (els.btnPortalParentBypass) els.btnPortalParentBypass.classList.add('hidden');
      if (!activeLesson) return;

      const gate = window.FarmStorage.getLessonWritingGate
        ? window.FarmStorage.getLessonWritingGate(activeLesson)
        : { lessonNum: activeLesson.num, lessonTitle: activeLesson.title, unlocked: false, done: 0, remaining: (activeLesson.characters || []).length, total: (activeLesson.characters || []).length };
      applyPortalLockUi(gate);
      if (cleanNums.length > 1 && els.portalLessonProgressPill) {
        els.portalLessonProgressPill.textContent = `已選：${formatLessonScopeLabel(cleanNums)}`;
      }
      syncHomeCurriculumPill(bookMeta, gradeMeta, null, null, null, null, null, cleanNums);
    };

    const targetBook = grades[bookId];
    if (isHydratedBook(targetBook)) {
      syncPortalBookLessons(targetBook);
    } else {
      if (els.portalLessonSelect) {
        els.portalLessonSelect.innerHTML = '<option value="">載入課次中…</option>';
      }
      if (window.CurriculumLoader && typeof window.CurriculumLoader.loadBook === 'function') {
        const myToken = ++state.portalLockToken;
        window.CurriculumLoader.loadBook(bookId).then((loadedBook) => {
          if (myToken !== state.portalLockToken || !loadedBook || !Array.isArray(loadedBook.lessons)) return;
          syncPortalBookLessons(loadedBook);
        }).catch(() => {});
      }
    }
  }

  function renderLessonSelect(inAlchemy = isAlchemyActive()) {
    if (!els.lessonSelect) return;
    const list = getLessons();
    if (!list.some((l) => l.id === state.currentLessonId)) {
      state.currentLessonId = list[0].id;
    }
    els.lessonSelect.innerHTML = '';

    const groups = [
      { label: '📘 期中考範圍（第 1～6 課）', items: list.filter((l) => Number(l.num) <= 6) },
      { label: '📕 期末考範圍（第 7～12 課）', items: list.filter((l) => Number(l.num) >= 7) }
    ].filter((g) => g.items.length > 0);

    groups.forEach((grp) => {
      const container = groups.length > 1 ? document.createElement('optgroup') : els.lessonSelect;
      if (groups.length > 1) container.label = grp.label;
      grp.items.forEach((lesson) => {
        const opt = document.createElement('option');
        opt.value = lesson.id;
        if (inAlchemy && window.AlchemyGame && typeof window.AlchemyGame.getLessonSummary === 'function') {
          const sum = window.AlchemyGame.getLessonSummary(lesson.num);
          opt.textContent = `第 ${lesson.num} 課〈${lesson.title}〉・🐾 ${sum.done}/${sum.total} 題`;
        } else {
          const save = window.FarmStorage.getLessonState(lesson.id);
          opt.textContent = `第 ${lesson.num} 課〈${lesson.title}〉・${lesson.worldIcon} (${save.masteredChars.length}/${lesson.characters.length})`;
        }
        container.appendChild(opt);
      });
      if (groups.length > 1) els.lessonSelect.appendChild(container);
    });
    els.lessonSelect.value = state.currentLessonId;
  }

  function renderTopLessonPopover(inAlchemy = isAlchemyActive()) {
    if (!els.topLessonPopover) return;
    const list = getLessons();
    els.topLessonPopover.innerHTML = `<div class="top-pop-header">${inAlchemy ? '🐾 選擇魔法寵物養成課次' : '🏡 選擇動物樂園課次'}</div>`;
    list.forEach((lesson, idx) => {
      if (idx === 0 && list.length > 6) {
        const d1 = document.createElement('div');
        d1.className = 'top-pop-term-divider';
        d1.textContent = '📘 期中考範圍（第 1～6 課）';
        els.topLessonPopover.appendChild(d1);
      } else if (Number(lesson.num) === 7 && idx > 0) {
        const d2 = document.createElement('div');
        d2.className = 'top-pop-term-divider';
        d2.textContent = '📕 期末考範圍（第 7～12 課）';
        els.topLessonPopover.appendChild(d2);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `top-pop-item ${lesson.id === state.currentLessonId ? 'active' : ''}`.trim();
      btn.setAttribute('role', 'menuitem');
      let progTxt = '';
      if (inAlchemy && window.AlchemyGame && typeof window.AlchemyGame.getLessonSummary === 'function') {
        const sum = window.AlchemyGame.getLessonSummary(lesson.num);
        progTxt = `${sum.done}/${sum.total} 題`;
      } else {
        const save = window.FarmStorage.getLessonState(lesson.id);
        progTxt = `${save.masteredChars.length}/${lesson.characters.length} 字`;
      }
      btn.innerHTML = `
        <span>第 ${lesson.num} 課・${lesson.title}</span>
        <span class="top-pop-prog">${progTxt}</span>
      `;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeTopLessonPopover();
        applyLessonSelection(lesson.id);
      });
      els.topLessonPopover.appendChild(btn);
    });
  }

  const ANIMAL_TOWNS = {
    1: { name: '陽光牧場村', icon: '🌾', tiles: ['紅瓦穀倉', '轉動風車', '雛菊花田', '小溪木橋', '牧草草原', '棉羊小屋', '晨曦雞舍', '蘋果果園', '甜玉米田', '兔寶寶窩', '迎賓牌樓', '夕陽鐘塔'] },
    2: { name: '泡泡海岸鎮', icon: '🐚', tiles: ['貝殼燈塔', '彩虹木棧橋', '浪花沙灘', '潮間帶池', '珊瑚礁灣', '海星市集', '彩色海濱屋', '海風咖啡座', '貝殼廣場', '帆船碼頭', '椰林步道', '月亮潮汐亭'] },
    3: { name: '翡翠森林谷', icon: '🎋', tiles: ['樹屋聚落', '吊橋秘境', '竹林溫泉亭', '蘑菇市集', '石燈籠小徑', '螢火蟲溪畔', '松果烘焙屋', '貓頭鷹書房', '藥草溫室', '瀑布觀景台', '青苔古井', '森靈聖壇'] },
    4: { name: '星光雪山城', icon: '❄️', tiles: ['極光觀景台', '木屋旅店', '露天溫泉池', '星晶噴泉', '雪橇車站', '暖爐可可屋', '冰雕廣場', '滑雪松林道', '鈴鐺鐘樓', '星夜露營地', '松露麵包坊', '雪山燈會門'] },
    5: { name: '雲端天空島', icon: '🎈', tiles: ['彩虹拱橋', '空中風車島', '熱氣球港口', '棉花糖雲海', '飛瀑天池', '星砂植物園', '雲雀郵局', '浮空圖書館', '陽光鐘塔', '天鵝船塢', '許願風鈴亭', '黃金雲端殿'] },
    6: { name: '奇蹟星辰都', icon: '🏰', tiles: ['水晶天文台', '魔法大圖書館', '鐘樓廣場', '空中懸浮花園', '星辰飛瀑', '賢者議事堂', '黃金星盤', '魔導工坊街', '聖光長廊', '彩虹噴泉池', '銀河觀星台', '榮耀凱旋門'] }
  };

  function getGradeTownSummarySafe(gradeNum) {
    if (window.FarmStorage && typeof window.FarmStorage.getGradeTownSummary === 'function') {
      return window.FarmStorage.getGradeTownSummary(gradeNum);
    }
    return { gradeNum: Number(gradeNum) || 4, totalMastered: 0, totalAdopted: 0, unlockedTiles: 1 };
  }

  function getLitTownLessonsSummary(grade) {
    const lessons = (grade && Array.isArray(grade.lessons)) ? grade.lessons : [];
    let litCount = 0;
    let totalAdopted = 0;
    let totalMastered = 0;
    lessons.forEach((les) => {
      const save = window.FarmStorage.getLessonState(les.id);
      const adoptedCnt = (save.adopted || []).length;
      const masteredCnt = (save.masteredChars || []).length;
      totalAdopted += adoptedCnt;
      totalMastered += masteredCnt;
      if (adoptedCnt > 0 || masteredCnt > 0) litCount += 1;
    });
    return { litCount, totalLessons: lessons.length, totalAdopted, totalMastered };
  }

  function renderHeaderAndBg(inAlchemy = isAlchemyActive()) {
    const grade = getGrade();
    const lesson = getLesson();
    const gate = getCurrentLessonGate();
    const townStats = getLitTownLessonsSummary(grade);
    const inBattle = Boolean(els.screens.battle && els.screens.battle.classList.contains('active'));
    if (els.brandIcon) {
      els.brandIcon.textContent = inBattle ? '⚔️' : (inAlchemy ? '🐾' : (lesson.worldIcon || '🏡'));
    }
    if (els.brandTitle) {
      els.brandTitle.textContent = '魔法寵物養成動物保衛戰';
    }
    if (els.brandPrefix) els.brandPrefix.textContent = grade.publisher;
    if (els.statAnimalCount) els.statAnimalCount.textContent = String(gate.adoptedCount);
    if (els.statCharCount) els.statCharCount.textContent = `${gate.done} / ${gate.total}`;
    if (els.farmBgImg) {
      const targetSrc = window.TownJigsaw
        ? window.TownJigsaw.getTownImageUrl(grade.gradeNum || state.portalGradeNum, Array.isArray(grade && grade.lessons) ? grade.lessons.length : (townStats.totalLessons || 12))
        : `./images/${lesson.bgImage}?v=14`;
      if (!els.farmBgImg.getAttribute('src') || !els.farmBgImg.getAttribute('src').includes(targetSrc)) {
        els.farmBgImg.src = targetSrc;
      }
      els.farmBgImg.classList.add('is-jigsaw-ambient');
      els.farmBgImg.alt = `${lesson.worldName || '動物樂園'}背景`;
    }
    const townPill = document.getElementById('farm-town-puzzle-pill');
    if (townPill) {
      townPill.textContent = `${townStats.litCount}/${Math.max(1, townStats.totalLessons)}`;
    }
    syncAdventureStepper();
  }

  function pickSurpriseFeed(lesson) {
    const feeds = (lesson && Array.isArray(lesson.feeds) && lesson.feeds.length > 0) ? lesson.feeds : [];
    if (feeds.length === 0) return null;
    const prevId = state.writingFeed && state.writingFeed.id;
    let pool = feeds.length > 1 && prevId ? feeds.filter((f) => f.id !== prevId) : feeds;
    if (pool.length === 0) pool = feeds;
    const save = window.FarmStorage.getLessonState(lesson.id);
    if (save && Array.isArray(save.adopted) && save.adopted.length > 0 && Math.random() < 0.55) {
      const allMap = (window.FARM_DATA && window.FARM_DATA.allAnimalsById)
        || (window.CurriculumLoader && window.CurriculumLoader.getAllSpeciesMap ? window.CurriculumLoader.getAllSpeciesMap() : {});
      const favIds = new Set(
        save.adopted
          .map((e) => (lesson.animals || []).find((a) => a.id === e.animalId) || allMap[e.animalId])
          .filter(Boolean)
          .map((a) => a.favFoodId)
          .filter(Boolean)
      );
      const favPool = pool.filter((f) => favIds.has(f.id));
      if (favPool.length > 0) pool = favPool;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getGradeOwnedSpeciesSet() {
    const owned = new Set();
    const grade = getGrade();
    ((grade && grade.lessons) || []).forEach((l) => {
      const s = window.FarmStorage.getLessonState(l.id);
      ((s && s.adopted) || []).forEach((e) => {
        if (e && e.animalId) owned.add(e.animalId);
      });
    });
    return owned;
  }

  function pickSurpriseAnimal(lesson) {
    const animals = (lesson && Array.isArray(lesson.animals) && lesson.animals.length > 0) ? lesson.animals : [];
    if (animals.length === 0) return null;
    const save = window.FarmStorage.getLessonState(lesson.id);
    const counts = {};
    animals.forEach((a) => { counts[a.id] = 0; });
    ((save && save.adopted) || []).forEach((e) => {
      if (counts[e.animalId] !== undefined) counts[e.animalId] += 1;
    });
    const gradeOwned = getGradeOwnedSpeciesSet();
    let pool = animals.filter((a) => counts[a.id] === 0 && !gradeOwned.has(a.id));
    if (pool.length === 0) {
      pool = animals.filter((a) => counts[a.id] === 0);
    }
    if (pool.length === 0) {
      const minCnt = Math.min(...animals.map((a) => counts[a.id]));
      pool = animals.filter((a) => counts[a.id] === minCnt);
    }
    const prevId = state.selectedAnimal && state.selectedAnimal.id;
    if (pool.length > 1 && prevId) {
      const noRepeat = pool.filter((a) => a.id !== prevId);
      if (noRepeat.length > 0) pool = noRepeat;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function renderAnimalDock() {
    const selected = getSelectedLessons();
    const lesson = selected[0] || getLesson();
    const allZy = areAllSelectedZhuyin();
    const scopeLabel = selected.length > 1 ? formatLessonRangeChip(selected) : `第 ${lesson.num} 課`;
    const adoptedInSelected = new Set();
    let totalAdopted = 0;
    const uniqueMap = new Map();
    selected.forEach((l) => {
      const adopted = (window.FarmStorage.getLessonState(l.id).adopted) || [];
      totalAdopted += adopted.length;
      adopted.forEach((e) => {
        if (e && e.animalId) adoptedInSelected.add(e.animalId);
      });
      ((l && l.animals) || []).forEach((a) => {
        if (a && a.id && !uniqueMap.has(a.id)) {
          uniqueMap.set(a.id, a);
        }
      });
    });

    const gradeOwned = getGradeOwnedSpeciesSet();
    let uniqueAnimals = Array.from(uniqueMap.values());
    if (selected.length > 1) {
      uniqueAnimals = [
        ...uniqueAnimals.filter((a) => !gradeOwned.has(a.id)),
        ...uniqueAnimals.filter((a) => gradeOwned.has(a.id))
      ];
    }

    const tagEl = document.getElementById('animal-quest-tag');
    const progEl = document.getElementById('farm-prog-adopt');
    const subEl = document.getElementById('animal-dock-sub');
    const rosterStripEl = document.getElementById('animal-roster-strip');

    if (tagEl) {
      tagEl.textContent = allZy ? '🎧 玩法二・注音寫字' : '🎧 玩法二・聽考生字（隨機出題）';
    }
    if (els.animalDockHeading) {
      els.animalDockHeading.textContent = '聽考生字領養動物';
    }
    if (progEl) {
      progEl.textContent = `${scopeLabel}・已養 ${totalAdopted} 隻`;
    }
    if (subEl) {
      const spCount = uniqueAnimals.length;
      if (allZy) {
        subEl.textContent = spCount > 0
          ? `本課可遇見 ${spCount} 種場景動物，寫對注音就送 1 隻進樂園`
          : '寫對注音符號，答對由系統隨機送出可愛動物進樂園';
      } else {
        subEl.textContent = spCount > 0
          ? `${selected.length > 1 ? '已選課次' : '本課'}共 ${spCount} 種場景動物等你遇見，寫對 1 字就送 1 隻進樂園`
          : '依勾選課次隨機聽考 1 字，寫對就送動物進樂園';
      }
    }
    if (rosterStripEl) {
      rosterStripEl.innerHTML = '';
      const maxShow = selected.length > 1 ? 6 : 5;
      uniqueAnimals.slice(0, maxShow).forEach((a) => {
        const chip = document.createElement('div');
        const isOwnedHere = adoptedInSelected.has(a.id);
        chip.className = `dock-roster-chip ${isOwnedHere ? 'is-owned' : ''}`.trim();
        chip.title = `${a.name}${isOwnedHere ? '（本區已領養）' : ''}`;
        const badgeHtml = isOwnedHere
          ? '<span class="dock-roster-badge is-owned">✓</span>'
          : '';
        chip.innerHTML = `<span class="dock-roster-avatar">${renderAnimalSVG(a.id, 'standing')}</span><span class="dock-roster-name">${a.name}</span>${badgeHtml}`;
        rosterStripEl.appendChild(chip);
      });
      if (uniqueAnimals.length > maxShow) {
        const more = document.createElement('span');
        more.className = 'dock-roster-more';
        more.textContent = `+${uniqueAnimals.length - maxShow} 種`;
        rosterStripEl.appendChild(more);
      }
    }
    if (!els.animalDockList) return;
    els.animalDockList.innerHTML = '';
  }

  function startWriteForFeed(feed, explicitCharObj = null) {
    if (!(els.screens.write && els.screens.write.classList.contains('active'))) {
      state.writeAutoSpokenForVisit = false;
    }
    const selected = getSelectedLessons();
    const fallbackLesson = selected[0] || getLesson();
    if (areAllSelectedZhuyin() && !explicitCharObj) {
      if (feed) openDirectBuyFeed(feed);
      return;
    }
    const chosen = explicitCharObj || drawRandomFromDeck('feed', state.lastTestedChar);
    if (!chosen) return;
    const grade = getGrade();
    const targetLesson = (grade && grade.lessons || []).find((l) => l.id === chosen._lessonId) || fallbackLesson;
    const resolvedFeed = feed || pickSurpriseFeed(targetLesson) || (targetLesson.feeds && targetLesson.feeds[0]);
    if (!resolvedFeed) return;

    state.lastTestedChar = chosen.char;
    state.writeMode = 'feed';
    state.writingFeed = resolvedFeed;
    state.selectedAnimal = null;
    state.adoptDictationQueue = [];
    state.adoptDictationIdx = 0;
    state.selectedChar = chosen;
    startDemoThenWrite();
  }

  function startAdoptDictation(animal, feed) {
    state.writeAutoSpokenForVisit = false;
    const selectedLessons = getSelectedLessons();
    const fallbackLesson = selectedLessons[0] || getLesson();
    const chosen = drawRandomFromDeck('dictation', state.lastTestedChar);
    if (!chosen) return;

    const grade = getGrade();
    const targetLesson = (grade && grade.lessons || []).find((l) => l.id === chosen._lessonId) || fallbackLesson;
    const chosenAnimal = pickSurpriseAnimal(targetLesson) || animal || (targetLesson.animals && targetLesson.animals[0]) || null;
    const chosenFeed = feed || pickSurpriseFeed(targetLesson) || (targetLesson.feeds && targetLesson.feeds[0]) || null;

    state.lastTestedChar = chosen.char;
    state.writeMode = 'adopt-dictation';
    state.writingFeed = chosenFeed;
    state.selectedAnimal = chosenAnimal;
    state.adoptDictationQueue = [chosen];
    state.adoptDictationIdx = 0;
    state.selectedChar = chosen;
    startDemoThenWrite();
  }

  function renderFeedDock() {
    const selected = getSelectedLessons();
    const lesson = selected[0] || getLesson();
    const allZy = areAllSelectedZhuyin();
    const scopeLabel = selected.length > 1 ? formatLessonRangeChip(selected) : `第 ${lesson.num} 課`;

    let totalChars = 0;
    let doneChars = 0;
    let totalFeedStock = 0;
    selected.forEach((l) => {
      const gateL = window.FarmStorage.getLessonWritingGate
        ? window.FarmStorage.getLessonWritingGate(l)
        : { done: 0, total: (l.characters || []).length };
      totalChars += gateL.total || 0;
      doneChars += gateL.done || 0;
      const inv = (window.FarmStorage.getLessonState(l.id).inventory) || {};
      Object.values(inv).forEach((cnt) => {
        totalFeedStock += Math.max(0, Number(cnt) || 0);
      });
    });

    const tagEl = document.querySelector('#feed-dock-card .farm-quest-tag');
    const progEl = document.getElementById('farm-prog-feed');
    const stockEl = document.getElementById('farm-feed-stock-pill');
    const headingEl = document.getElementById('feed-dock-heading');

    if (tagEl) {
      tagEl.textContent = allZy ? '✏️ 玩法一・注音練習' : '✏️ 玩法一・筆順練習（可選字／隨機）';
    }
    if (headingEl) {
      headingEl.textContent = allZy ? '練習注音領取飼料' : '學習筆順領取飼料';
    }
    if (progEl) {
      progEl.textContent = `${scopeLabel}・已寫 ${doneChars} / ${totalChars} 字`;
    }
    if (els.feedTrayHint) {
      els.feedTrayHint.textContent = allZy
        ? '答對注音題，由系統隨機送出驚喜飼料'
        : '依勾選課次隨機練習，也能自選不會的生字練習筆順';
    }
    const gachaSubEl = document.querySelector('#gacha-station-card .gacha-station-sub');
    if (gachaSubEl) {
      gachaSubEl.textContent = allZy ? '答對注音轉扭蛋，收集點心與動物裝飾' : '答對部首轉扭蛋，收集點心與動物裝飾';
    }
    const animalDockSubEl = document.getElementById('animal-dock-sub');
    if (animalDockSubEl) {
      animalDockSubEl.textContent = allZy ? '聽讀音寫對注音符號，答對由系統隨機送出動物進樂園' : '聽聲音寫對生字，答對由系統隨機送出動物進樂園';
    }
    const feedGoEl = document.querySelector('#feed-dock-card .farm-quest-go');
    if (feedGoEl) {
      feedGoEl.textContent = allZy ? '🎯 注音闖關拿飼料 →' : '開始寫筆順 →';
    }
    if (stockEl) {
      stockEl.classList.toggle('hidden', totalFeedStock <= 0);
      if (totalFeedStock > 0) {
        stockEl.textContent = `🎒 已有 ${totalFeedStock} 份飼料（點上方動物直接餵）`;
      }
    }

    if (!els.feedDockList) return;
    els.feedDockList.innerHTML = '';
  }

  function renderCareGacha(save) {
    const spins = Math.max(0, Number(save && save.gachaSpins) || 0);
    if (els.gachaCoinBadge) {
      els.gachaCoinBadge.classList.toggle('hidden', spins === 0);
      els.gachaCoinBadge.textContent = spins > 0 ? `已轉 ${spins} 次` : '';
      els.gachaCoinBadge.classList.add('has-coins');
    }
    if (els.btnCareGachaSpin) {
      els.btnCareGachaSpin.textContent = areAllSelectedZhuyin() ? '🎰 答注音轉扭蛋' : '🎰 答部首轉扭蛋';
      els.btnCareGachaSpin.classList.remove('no-coins');
    }
  }

  function clearCareSelections() {
    state.selectedFeedId = null;
    state.selectedBalloonFeedId = null;
    state.selectedDecorId = null;
    state.decorUnequipMode = false;
  }

  function getBalloonCatalog() {
    return (window.FarmStorage && Array.isArray(window.FarmStorage.BALLOON_CATALOG))
      ? window.FarmStorage.BALLOON_CATALOG
      : [];
  }

  function launchBalloonModeFromCare(rewardMode = 'any') {
    window.FarmSound.unlockVoice();
    clearVoiceGuide();
    window.FarmSound.strokeOk();
    if (window.BlindGames) {
      showScreen('blind');
      window.BlindGames.open('balloon', {
        gradeId: state.currentGradeId,
        lesson: getLesson(),
        balloonRewardMode: rewardMode,
        onReturnFarm: (targetView = 'care') => {
          setFarmSubView(targetView === 'games' ? 'games' : 'care');
          renderFarm();
          showScreen('farm');
        }
      });
    }
  }

  function renderBalloonFeedDock() {
    if (!els.balloonFeedList) return;
    const lesson = getLesson();
    const save = window.FarmStorage.getLessonState(lesson.id);
    const catalog = getBalloonCatalog();
    const foodItems = catalog.filter((item) => item.kind === 'food');
    const feedsMap = save.balloonFeeds || {};

    if (state.selectedBalloonFeedId && (!feedsMap[state.selectedBalloonFeedId] || feedsMap[state.selectedBalloonFeedId] <= 0)) {
      state.selectedBalloonFeedId = null;
    }

    const ownedFoods = foodItems.filter((item) => (Number(feedsMap[item.id]) || 0) > 0);
    if (els.balloonFeedHint) {
      els.balloonFeedHint.classList.toggle('hidden', ownedFoods.length === 0);
      if (state.selectedBalloonFeedId) {
        const picked = foodItems.find((x) => x.id === state.selectedBalloonFeedId);
        els.balloonFeedHint.textContent = picked
          ? `已拿 ${picked.emoji} ${picked.name}，點動物餵食`
          : '點動物餵食';
      } else if (ownedFoods.length > 0) {
        els.balloonFeedHint.textContent = '點點心再點動物餵食';
      } else {
        els.balloonFeedHint.textContent = '';
      }
    }

    els.balloonFeedList.innerHTML = '';
    if (ownedFoods.length === 0) {
      const emptyNote = document.createElement('div');
      emptyNote.className = 'gacha-tray-empty';
      emptyNote.textContent = '尚無點心';
      els.balloonFeedList.appendChild(emptyNote);
      return;
    }

    ownedFoods.forEach((item) => {
      const count = Number(feedsMap[item.id]) || 0;
      const isSelected = state.selectedBalloonFeedId === item.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `balloon-item-btn ${isSelected ? 'active' : ''}`.trim();
      btn.innerHTML = `
        <span class="balloon-item-emoji">${item.emoji}</span>
        <span class="balloon-item-name">${item.name}</span>
        <span class="balloon-item-meta">×${count}・❤️+2</span>
      `;
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        clearVoiceGuide();
        window.FarmSound.strokeOk();
        const nextId = state.selectedBalloonFeedId === item.id ? null : item.id;
        clearCareSelections();
        state.selectedBalloonFeedId = nextId;
        renderFarm();
      });
      els.balloonFeedList.appendChild(btn);
    });
  }

  function renderBalloonDecorDock() {
    if (!els.balloonDecorList) return;
    const lesson = getLesson();
    const save = window.FarmStorage.getLessonState(lesson.id);
    const catalog = getBalloonCatalog();
    const decorItems = catalog.filter((item) => item.kind === 'decor');
    const decorsMap = save.balloonDecors || {};
    const adopted = save.adopted || [];

    const wornEntries = adopted.filter((a) => Boolean(a.equippedDecorId));
    const wornCountById = {};
    wornEntries.forEach((a) => {
      wornCountById[a.equippedDecorId] = (wornCountById[a.equippedDecorId] || 0) + 1;
    });

    if (state.selectedDecorId) {
      const total = Number(decorsMap[state.selectedDecorId]) || 0;
      const avail = total - (wornCountById[state.selectedDecorId] || 0);
      if (avail <= 0) state.selectedDecorId = null;
    }
    if (state.decorUnequipMode && wornEntries.length === 0) {
      state.decorUnequipMode = false;
    }

    const ownedDecors = decorItems.filter((item) => (Number(decorsMap[item.id]) || 0) > 0);
    if (els.btnDecorUnequipMode) {
      els.btnDecorUnequipMode.classList.toggle('hidden', wornEntries.length === 0);
      els.btnDecorUnequipMode.classList.toggle('active', state.decorUnequipMode);
      els.btnDecorUnequipMode.textContent = state.decorUnequipMode ? '✅ 完成取下' : '✋ 取下裝飾';
    }

    if (els.balloonDecorHint) {
      els.balloonDecorHint.classList.toggle('hidden', ownedDecors.length === 0 && !state.decorUnequipMode);
      if (state.decorUnequipMode) {
        els.balloonDecorHint.textContent = '點戴裝飾的動物取下';
      } else if (state.selectedDecorId) {
        const picked = decorItems.find((x) => x.id === state.selectedDecorId);
        els.balloonDecorHint.textContent = picked
          ? `已選 ${picked.emoji} ${picked.name}，點動物戴上`
          : '點動物戴上裝飾';
      } else if (ownedDecors.length > 0) {
        els.balloonDecorHint.textContent = '點裝飾再點動物戴上';
      } else {
        els.balloonDecorHint.textContent = '';
      }
    }

    els.balloonDecorList.innerHTML = '';
    if (ownedDecors.length === 0) {
      const emptyNote = document.createElement('div');
      emptyNote.className = 'gacha-tray-empty';
      emptyNote.textContent = '尚無裝飾';
      els.balloonDecorList.appendChild(emptyNote);
    } else {
      ownedDecors.forEach((item) => {
        const total = Number(decorsMap[item.id]) || 0;
        const avail = Math.max(0, total - (wornCountById[item.id] || 0));
        const isSelected = state.selectedDecorId === item.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `balloon-item-btn decor ${isSelected ? 'active' : ''} ${avail === 0 ? 'all-worn' : ''}`.trim();
        btn.disabled = avail === 0;
        btn.innerHTML = `
          <span class="balloon-item-emoji">${item.emoji}</span>
          <span class="balloon-item-name">${item.name}</span>
          <span class="balloon-item-meta">${avail > 0 ? `可用 ${avail}/${total}` : `全部配戴中 (${total})`}</span>
        `;
        btn.addEventListener('click', () => {
          if (avail <= 0) return;
          window.FarmSound.unlockVoice();
          clearVoiceGuide();
          window.FarmSound.strokeOk();
          const nextId = state.selectedDecorId === item.id ? null : item.id;
          clearCareSelections();
          state.selectedDecorId = nextId;
          renderFarm();
        });
        els.balloonDecorList.appendChild(btn);
      });
    }

    if (els.balloonDecorWornList) {
      els.balloonDecorWornList.innerHTML = '';
      if (wornEntries.length > 0) {
        const allMap = (window.FARM_DATA && window.FARM_DATA.allAnimalsById)
          || (window.CurriculumLoader && window.CurriculumLoader.getAllSpeciesMap ? window.CurriculumLoader.getAllSpeciesMap() : {});
        wornEntries.forEach((entry) => {
          const am = lesson.animals.find((a) => a.id === entry.animalId) || allMap[entry.animalId];
          const chip = document.createElement('div');
          chip.className = 'decor-worn-chip';
          chip.innerHTML = `
            <span class="decor-worn-label">${am ? am.emoji : '🐾'} ${am ? am.name : '動物'} 戴著 ${entry.equippedDecorEmoji} ${entry.equippedDecorName}</span>
            <button type="button" class="decor-unequip-btn">取下</button>
          `;
          const unequipBtn = chip.querySelector('.decor-unequip-btn');
          unequipBtn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            clearVoiceGuide();
            const res = window.FarmStorage.unequipAnimalDecor(lesson.id, entry.uid);
            if (!res || !res.ok) return;
            window.FarmSound.strokeOk();
            if (res.removed && res.removed.id) {
              clearCareSelections();
              state.selectedDecorId = res.removed.id;
            }
            renderFarm();
            showSpriteBubble(entry.uid, `已取下 ${res.removed ? res.removed.emoji : '🎀'}！點別隻動物就能幫牠戴上囉！`);
          });
          els.balloonDecorWornList.appendChild(chip);
        });
      }
    }
  }

  function updateFarmBanner() {
    const lesson = getLesson();
    const save = window.FarmStorage.getLessonState(lesson.id);
    if (state.selectedFeedId) {
      const feed = lesson.feeds.find((f) => f.id === state.selectedFeedId);
      if (save.adopted.length > 0) {
        els.farmBanner.innerHTML = `🍽️ 拿著 <strong>${feed.emoji} ${feed.name}</strong>：點動物餵食`;
      } else {
        els.farmBanner.innerHTML = `🍽️ 拿著 <strong>${feed.emoji} ${feed.name}</strong>：先領養動物就能餵食`;
      }
    } else if (state.selectedBalloonFeedId) {
      const treat = getBalloonCatalog().find((x) => x.id === state.selectedBalloonFeedId);
      els.farmBanner.innerHTML = treat
        ? `🍰 拿著 <strong>${treat.emoji} ${treat.name}</strong>：點動物餵食（❤️+2）`
        : '🍰 點動物餵食';
    } else if (state.selectedDecorId) {
      const decor = getBalloonCatalog().find((x) => x.id === state.selectedDecorId);
      els.farmBanner.innerHTML = decor
        ? `🎀 <strong>${decor.emoji} ${decor.name}</strong>：點動物戴上`
        : '🎀 點動物戴上裝飾';
    } else if (state.decorUnequipMode) {
      els.farmBanner.innerHTML = '✋ 點戴裝飾的動物即可取下';
    } else {
      const grade = getGrade();
      const gradeNum = (grade && Number(grade.gradeNum)) || Number(state.portalGradeNum) || 4;
      const town = ANIMAL_TOWNS[gradeNum] || ANIMAL_TOWNS[4];
      const allSorted = [...((grade && grade.lessons) || [])].sort((a, b) => Number(a.num) - Number(b.num));
      const lesIdx = allSorted.findIndex((l) => l.id === lesson.id);
      const tileName = (lesIdx >= 0 && town.tiles[lesIdx]) || lesson.worldName || '動物樂園';
      const selected = getSelectedLessons();
      if (selected.length > 1 && !state.farmSingleFocus) {
        els.farmBanner.innerHTML = `${town.icon} <strong>${town.name}拼圖</strong>（${formatLessonRangeChip(selected)}・共 ${selected.length} 片）`;
      } else {
        els.farmBanner.innerHTML = `${town.icon} <strong>${town.name}・${tileName}</strong>（第 ${lesson.num} 課）`;
      }
    }
  }

  function handleScenicAnimalClick(lessonObj, animal, entry, sprite) {
    window.FarmSound.unlockVoice();
    if (window.AnimalRoam && typeof window.AnimalRoam.triggerHappy === 'function' && entry && entry.uid) {
      window.AnimalRoam.triggerHappy(entry.uid);
    }
    const favFeed = lessonObj.feeds.find((f) => f.id === animal.favFoodId);
    if (state.selectedFeedId) {
      const usedFeed = lessonObj.feeds.find((f) => f.id === state.selectedFeedId);
      const isFav = state.selectedFeedId === animal.favFoodId;
      const bonus = isFav ? 2 : 1;
      const res = window.FarmStorage.feedAnimal(lessonObj.id, entry.uid, state.selectedFeedId, bonus);
      if (!res) return;
      if (isFav) window.FarmSound.success();
      else window.FarmSound.ding();
      window.FarmSound.playVoiceClip('feed-happy', '好好吃喔，謝謝你！');
      const bubbleMsg = isFav ? `${animal.happyText} ❤️+2` : '謝謝你！好好吃！ ❤️+1';
      renderFarm();
      triggerEatingAnimation(entry.uid, usedFeed ? usedFeed.emoji : '🍎', bubbleMsg);
    } else if (state.selectedBalloonFeedId) {
      const treatId = state.selectedBalloonFeedId;
      const res = window.FarmStorage.feedBalloonTreat(lessonObj.id, entry.uid, treatId, 2);
      if (!res) return;
      window.FarmSound.success();
      window.FarmSound.playVoiceClip('feed-happy', '好好吃喔，謝謝你！');
      const emoji = res.item ? res.item.emoji : '🍰';
      const name = res.item ? res.item.name : '美味點心';
      renderFarm();
      triggerEatingAnimation(entry.uid, emoji, `${emoji} ${name} 超好吃！ ❤️+2`);
    } else if (state.selectedDecorId) {
      const decorId = state.selectedDecorId;
      const res = window.FarmStorage.equipAnimalDecor(lessonObj.id, entry.uid, decorId);
      if (!res || !res.ok) return;
      window.FarmSound.ding();
      renderFarm();
      showSpriteBubble(entry.uid, `✨ 戴上 ${res.item.emoji} ${res.item.name} 囉！`);
    } else if (state.decorUnequipMode) {
      if (entry.equippedDecorId) {
        const res = window.FarmStorage.unequipAnimalDecor(lessonObj.id, entry.uid);
        if (!res || !res.ok) return;
        window.FarmSound.strokeOk();
        renderFarm();
        showSpriteBubble(entry.uid, `已取下 ${res.removed.emoji}，可以戴給別隻動物囉！`);
      } else {
        window.FarmSound.strokeOk();
        showSpriteBubble(entry.uid, '我身上現在沒有戴裝飾喔！');
      }
    } else {
      const inv = (window.FarmStorage.getLessonState(lessonObj.id).inventory) || {};
      const autoFeed = (favFeed && (inv[favFeed.id] || 0) > 0)
        ? favFeed
        : ((lessonObj.feeds || []).find((f) => (inv[f.id] || 0) > 0) || null);
      if (autoFeed) {
        const isFav = Boolean(favFeed && autoFeed.id === favFeed.id);
        const bonus = isFav ? 2 : 1;
        const res = window.FarmStorage.feedAnimal(lessonObj.id, entry.uid, autoFeed.id, bonus);
        if (res) {
          if (isFav) window.FarmSound.success();
          else window.FarmSound.ding();
          window.FarmSound.playVoiceClip('feed-happy', '好好吃喔，謝謝你！');
          const bubbleMsg = isFav ? `${animal.happyText} ❤️+2` : `謝謝你餵我 ${autoFeed.name}！ ❤️+1`;
          renderFarm();
          triggerEatingAnimation(entry.uid, autoFeed.emoji, bubbleMsg);
          return;
        }
      }
      const talentLv = Math.min(3, Math.max(0, Number(entry.talentLevel) || 0));
      if (talentLv > 0) {
        window.FarmSound.ding();
        sprite.classList.remove('talent-spin-anim');
        void sprite.offsetWidth;
        sprite.classList.add('talent-spin-anim');
      } else {
        window.FarmSound.strokeOk();
      }
      const talentLine = talentLv >= 3
        ? '👑 王者閃耀登場！'
        : (talentLv === 2 ? '🕶️ 墨鏡絕技！' : (talentLv === 1 ? '🎀 可愛蝴蝶結！' : ''));
      const decorLine = entry.equippedDecorEmoji
        ? `戴著 ${entry.equippedDecorEmoji}${entry.equippedDecorName}好開心！ `
        : '';
      const hintMsg = favFeed
        ? `${talentLine ? `${talentLine} ` : ''}${decorLine}我肚子餓了！點「玩法一」寫筆順拿飼料吧！`
        : `${decorLine}點「玩法一」寫筆順拿飼料來餵我喔！`;
      showSpriteBubble(entry.uid, hintMsg);
    }
  }

  function handlePuzzlePieceAnimalClick(les, animal, entry, sprite) {
    if (state.currentLessonId !== les.id) {
      state.currentLessonId = les.id;
    }
    handleScenicAnimalClick(les, animal, entry, sprite);
  }

  function renderMultiLessonPuzzleStage(selectedLessons, singleFocusLesson = null) {
    if (!els.farmMultiPuzzleStage || !window.TownJigsaw) return;
    els.farmMultiPuzzleStage.innerHTML = '';

    const grade = getGrade();
    const allLessons = [...((grade && grade.lessons) || [])].sort((a, b) => Number(a.num) - Number(b.num));
    const gradeNum = (grade && Number(grade.gradeNum)) || Number(state.portalGradeNum) || 4;
    const town = ANIMAL_TOWNS[gradeNum] || ANIMAL_TOWNS[4];
    const isSingle = Boolean(singleFocusLesson);

    const rawIndices = isSingle
      ? [Math.max(0, allLessons.findIndex((l) => l.id === singleFocusLesson.id))]
      : selectedLessons
        .map((les) => allLessons.findIndex((l) => l.id === les.id))
        .filter((i) => i >= 0);
    const targetIndices = Array.from(new Set(rawIndices)).sort((a, b) => a - b);

    const activeId = isSingle ? singleFocusLesson.id : state.currentLessonId;
    const tray = document.createElement('div');
    els.farmMultiPuzzleStage.dataset.puzzleCount = String(isSingle ? 1 : targetIndices.length);
    els.farmMultiPuzzleStage.dataset.clusterCount = '1';
    els.farmMultiPuzzleStage.className = `farm-multi-puzzle-stage ${isSingle ? 'is-single-pano' : 'is-multi-pano'} is-grid-mural`;
    tray.className = `pano-runs-tray ${isSingle ? 'is-single' : ''} is-grid-mural`.trim();

    const muralEl = window.TownJigsaw.createGridMuralElement({
      indices: targetIndices,
      allLessons,
      gradeNum,
      townTiles: town.tiles,
      activeLessonId: activeId,
      isSingleFocus: isSingle,
      getLessonSave: (lid) => window.FarmStorage.getLessonState(lid),
      renderAnimalHtml: (aid, pose) => renderAnimalSVG(aid, pose || 'standing'),
      onSelectLesson: (les) => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        if (state.currentLessonId !== les.id) {
          state.currentLessonId = les.id;
          renderFarm();
        }
      },
      onZoomLesson: (les) => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.currentLessonId = les.id;
        state.farmSingleFocus = true;
        renderFarm();
      },
      onClickAnimal: handlePuzzlePieceAnimalClick
    });
    tray.appendChild(muralEl);
    els.farmMultiPuzzleStage.appendChild(tray);
  }

  function renderFarmZones() {
    const lesson = getLesson();
    const selected = getSelectedLessons();
    const isSingleView = selected.length <= 1 || state.farmSingleFocus;

    if (els.btnFarmPuzzleToggle) {
      if (selected.length > 1) {
        els.btnFarmPuzzleToggle.classList.remove('hidden');
        els.btnFarmPuzzleToggle.textContent = state.farmSingleFocus
          ? `🖼️ 並聯看 ${selected.length} 課風景`
          : `🔍 放大第 ${lesson.num} 課`;
      } else {
        els.btnFarmPuzzleToggle.classList.add('hidden');
      }
    }

    if (els.farmScene) {
      els.farmScene.classList.remove('is-multi-puzzle', 'is-single-puzzle', 'is-pano-single', 'is-pano-multi');
      els.farmScene.classList.add(isSingleView ? 'is-pano-single' : 'is-pano-multi');
    }

    if (els.farmBgImg) els.farmBgImg.classList.add('hidden');
    if (els.farmScenicLayer) {
      els.farmScenicLayer.classList.add('hidden');
      els.farmScenicLayer.innerHTML = '';
    }
    if (els.farmMultiPuzzleStage) els.farmMultiPuzzleStage.classList.remove('hidden');

    renderMultiLessonPuzzleStage(selected, isSingleView ? lesson : null);
  }

  function renderBlindDockStats(lesson, save) {
    const tEl = document.getElementById('farm-blind-talent-stat');
    const gEl = document.getElementById('farm-blind-gacha-stat');
    const bEl = document.getElementById('farm-blind-balloon-stat');
    if (tEl) {
      const kings = (save.adopted || []).filter((a) => (a.talentLevel || 0) >= 3).length;
      const trained = (save.adopted || []).filter((a) => (a.talentLevel || 0) >= 1).length;
      tEl.textContent = kings > 0 ? `👑 ${kings} 隻王者` : `✨ ${trained} 隻已變身`;
    }
    if (gEl) {
      const bg = window.FarmStorage.getBlindGradeState(state.currentGradeId);
      const owned = Object.values(bg.gachaPrizes || {}).filter((n) => n > 0).length;
      const total = window.BlindGames && window.BlindGames.GACHA_PRIZES ? window.BlindGames.GACHA_PRIZES.length : 8;
      gEl.textContent = `🎰 ${owned}/${total} 扭蛋`;
    }
    if (bEl) {
      const bs = save.blindStats || { bestCombo: 0, deliveredGifts: [] };
      const giftCnt = Array.isArray(bs.deliveredGifts) ? bs.deliveredGifts.length : 0;
      bEl.textContent = giftCnt > 0
        ? `🎁 ${giftCnt} 份・最高 ${bs.bestCombo || 0} 連勝`
        : `🔥 最高 ${bs.bestCombo || 0} 連勝`;
    }
  }

  function triggerScenicBalloonFlyover(meta) {
    const scene = document.getElementById('farm-scene');
    if (!scene) return;
    const old = scene.querySelector('.farm-balloon-flyover');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'farm-balloon-flyover';
    const giftEmoji = meta && typeof meta === 'object' && meta.emoji ? meta.emoji : '✨';
    el.textContent = `🎈📦${giftEmoji}`;
    scene.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, 4400);
  }

  function renderFarmHub(lesson, save) {
    const adoptedList = save.adopted || [];
    const masteredList = save.masteredChars || [];
    const totalChars = (lesson.characters || []).length;
    const totalFeeds = Object.values(save.inventory || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
    const kings = adoptedList.filter((a) => (a.talentLevel || 0) >= 3).length;
    const trained = adoptedList.filter((a) => (a.talentLevel || 0) >= 1).length;
    const bg = window.FarmStorage.getBlindGradeState(state.currentGradeId);
    const gachaPrizes = bg.gachaPrizes || {};
    const gachaOwned = Object.values(gachaPrizes).filter((n) => n > 0).length;
    const gachaTotal = window.BlindGames && window.BlindGames.GACHA_PRIZES ? window.BlindGames.GACHA_PRIZES.length : 8;
    const bestCombo = (save.blindStats && save.blindStats.bestCombo) || 0;

    if (els.hubWorldIcon) els.hubWorldIcon.textContent = lesson.worldIcon || '🏡';
    if (els.hubLessonHeading) {
      els.hubLessonHeading.textContent = `第 ${lesson.num} 課〈${lesson.title}〉・${lesson.worldName}`;
    }
    if (els.hubStatAdopted) els.hubStatAdopted.textContent = `🐾 已領養 ${adoptedList.length} 隻`;
    if (els.hubStatMastered) els.hubStatMastered.textContent = `⭐ 熟練 ${masteredList.length} / ${totalChars} 字`;
    if (els.hubStatGacha) els.hubStatGacha.textContent = `🎁 扭蛋 ${gachaOwned} / ${gachaTotal}`;

    if (els.hubCareAdopted) els.hubCareAdopted.textContent = `🐾 ${adoptedList.length} 隻住戶`;
    if (els.hubCareMastered) els.hubCareMastered.textContent = `✍️ ${masteredList.length} / ${totalChars} 筆順`;
    if (els.hubCareFeeds) els.hubCareFeeds.textContent = `🥕 ${totalFeeds} 份飼料`;

    if (els.hubCareAnimalsPreview) {
      els.hubCareAnimalsPreview.innerHTML = '';
      (lesson.animals || []).slice(0, 5).forEach((animal) => {
        const badge = document.createElement('div');
        badge.className = 'hub-preview-avatar';
        badge.title = animal.name;
        badge.innerHTML = renderAnimalSVG(animal.id, 'standing');
        els.hubCareAnimalsPreview.appendChild(badge);
      });
    }

    if (els.hubBlindKings) {
      els.hubBlindKings.textContent = kings > 0 ? `👑 ${kings} 隻王者` : `✨ ${trained} 隻已變身`;
    }
    if (els.hubBlindGacha) els.hubBlindGacha.textContent = `🎰 ${gachaOwned} / ${gachaTotal} 扭蛋`;
    if (els.hubBlindCombo) els.hubBlindCombo.textContent = `🔥 最高 ${bestCombo} 連勝`;
  }

  function renderGamesTrophyShelf() {
    if (!els.gamesGachaShelf || !window.BlindGames || !window.BlindGames.GACHA_PRIZES) return;
    const bg = window.FarmStorage.getBlindGradeState(state.currentGradeId);
    const prizesMap = bg.gachaPrizes || {};
    const allPrizes = window.BlindGames.GACHA_PRIZES;
    let ownedCount = 0;
    els.gamesGachaShelf.innerHTML = '';
    allPrizes.forEach((p) => {
      const cnt = Number(prizesMap[p.id]) || 0;
      if (cnt > 0) ownedCount += 1;
      const slot = document.createElement('div');
      slot.className = `games-gacha-slot ${cnt > 0 ? 'owned' : ''}`.trim();
      slot.innerHTML = `
        <span class="games-gacha-slot-emoji">${p.emoji}</span>
        <span class="games-gacha-slot-name">${p.name}</span>
        <span>${cnt > 0 ? `×${cnt}` : '🔒'}</span>
      `;
      els.gamesGachaShelf.appendChild(slot);
    });
    if (els.gamesGachaCount) {
      els.gamesGachaCount.textContent = `已收集 ${ownedCount} / ${allPrizes.length} 款`;
    }
  }

  function renderFarm() {
    const lesson = getLesson();
    const save = window.FarmStorage.getLessonState(lesson.id);
    const isZy = isLessonZhuyin(lesson);
    const batch = getAdoptBatchInfo(lesson);
    renderLessonSelect();
    renderHeaderAndBg();
    renderFarmZones();
    renderAnimalDock();
    renderFeedDock();
    renderCareGacha(save);
    renderBalloonFeedDock();
    renderBalloonDecorDock();
    updateFarmBanner();

    renderFarmHub(lesson, save);
    renderBlindDockStats(lesson, save);
    renderGamesTrophyShelf();
    if (window.__PENDING_BALLOON_FLYOVER && state.farmSubView === 'care') {
      const flyData = window.__PENDING_BALLOON_FLYOVER;
      window.__PENDING_BALLOON_FLYOVER = false;
      triggerScenicBalloonFlyover(flyData);
    }
    if (els.feedDockCard) els.feedDockCard.classList.remove('guide-highlight');
    if (els.feedGuideArrow) els.feedGuideArrow.classList.add('hidden');
    if (els.animalDockCard) els.animalDockCard.classList.remove('guide-highlight');
    if (els.animalGuideArrow) els.animalGuideArrow.classList.add('hidden');
  }

  function triggerEatingAnimation(uid, foodEmoji, bubbleText) {
    if (window.AnimalRoam && typeof window.AnimalRoam.triggerHappy === 'function') {
      window.AnimalRoam.triggerHappy(uid);
    }
    const target = (els.farmScene || document).querySelector(`[data-uid="${uid}"]`);
    if (!target) return;

    target.classList.remove('eating-happy');
    void target.offsetWidth;
    target.classList.add('eating-happy');

    const foodEl = document.createElement('div');
    foodEl.className = 'eating-food-pop';
    foodEl.textContent = foodEmoji;
    target.appendChild(foodEl);

    ['❤️', '✨', '💕'].forEach((sym, i) => {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = sym;
      heart.style.left = `${18 + i * 24}%`;
      heart.style.animationDelay = `${i * 0.14}s`;
      target.appendChild(heart);
      setTimeout(() => {
        if (heart.parentNode) heart.remove();
      }, 1500);
    });

    setTimeout(() => {
      if (foodEl.parentNode) foodEl.remove();
    }, 900);

    showSpriteBubble(uid, bubbleText);
  }

  function showSpriteBubble(uid, text) {
    const target = (els.farmScene || document).querySelector(`[data-uid="${uid}"]`);
    if (!target) return;
    const old = target.querySelector('.sprite-bubble');
    if (old) old.remove();

    const bubble = document.createElement('div');
    bubble.className = 'sprite-bubble';
    bubble.textContent = text;
    target.appendChild(bubble);

    setTimeout(() => {
      if (bubble.parentNode) bubble.remove();
    }, 2400);
  }

  function updateStrokeProgress(done, total) {
    els.strokeProgressText.textContent = `${done} / ${total} 筆`;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    els.strokeProgressBar.style.width = `${pct}%`;
  }

  function getPathLength(points) {
    if (!Array.isArray(points) || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i += 1) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      total += Math.hypot(dx, dy);
    }
    return total;
  }

  function renderWriteOfflineError(charText) {
    els.writePhaseBadge.textContent = '📡 沒有網路連線，無法載入筆順';
    els.writeInstructionBox.className = 'strict-warning write-notice-bar';
    els.writeInstructionBox.textContent = '⚠️ 目前沒有網路連線，無法載入國字筆順資料！請連上網路後點下方「重新嘗試」。';
    els.boardTip.className = 'board-tip';
    els.boardTip.textContent = '⚠️ 筆順資料庫需連線載入，請檢查網路狀態';
    els.hanziTarget.innerHTML = `
      <div class="write-offline-error">
        <div class="write-offline-icon">📡</div>
        <h3 class="write-offline-title">目前沒有網路連線</h3>
        <p class="write-offline-desc">無法載入「${charText}」的筆順示範資料。<br>請確認 Wi-Fi 或行動網路已連線後再試一次！</p>
        <div class="write-offline-actions">
          <button type="button" id="btn-write-offline-retry" class="primary-cta">🔄 重新嘗試</button>
          <button type="button" id="btn-write-offline-back" class="ghost-btn">← 回動物樂園</button>
        </div>
      </div>
    `;
    const retryBtn = document.getElementById('btn-write-offline-retry');
    const backBtn = document.getElementById('btn-write-offline-back');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        if (window.NetworkGuard && window.NetworkGuard.isOffline()) {
          window.NetworkGuard.showOfflineError('目前還是沒有網路連線喔！請先連上網路再按重試。', { force: true });
          return;
        }
        startDemoThenWrite();
      });
    }
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        renderFarm();
        showScreen('farm');
      });
    }
    if (window.NetworkGuard) {
      window.NetworkGuard.showOfflineError('目前沒有網路連線，無法載入筆順示範！請連上網路後再試。', { force: true });
    }
  }

  function extractWriteSymbols(target) {
    if (!target || !target.char) return [];
    if (target.isZhuyin) {
      const syms = Array.from(target.char).filter((c) => /[\u3105-\u3129]/.test(c));
      return syms.length > 0 ? syms : [Array.from(target.char)[0]];
    }
    return [target.char];
  }

  function cleanupDemoWriter() {
    if (state.demoWriter) {
      try {
        if (typeof state.demoWriter.pauseAnimation === 'function') state.demoWriter.pauseAnimation();
        if (typeof state.demoWriter.cancelQuiz === 'function') state.demoWriter.cancelQuiz();
      } catch (_) {}
      state.demoWriter = null;
    }
    if (els.hanziDemoTarget) {
      els.hanziDemoTarget.innerHTML = '';
    }
    cleanupFreehandOverlay();
  }

  function startDemoThenWrite(options = {}) {
    const isFeedMode = state.writeMode === 'feed';
    const isDictationMode = state.writeMode === 'adopt-dictation';
    const target = state.selectedChar;
    const animal = state.selectedAnimal;
    const feed = state.writingFeed;
    if (!target || (!isFeedMode && !animal) || (isFeedMode && !feed)) return;

    state.writeSessionId += 1;
    const sessionId = state.writeSessionId;
    state.quizFailed = false;

    const queue = extractWriteSymbols(target);
    state.writeSymbolQueue = queue;
    if (options && options.keepSymbolIndex) {
      const maxIdx = Math.max(0, queue.length - 1);
      state.writeSymbolIdx = Math.min(Math.max(0, state.writeSymbolIdx || 0), maxIdx);
    } else {
      state.writeSymbolIdx = 0;
    }

    const writeHudChar = document.getElementById('write-hud-char');
    if (writeHudChar) {
      writeHudChar.classList.toggle('is-dictation-mode', isDictationMode);
    }
    if (els.writeLayout) {
      els.writeLayout.classList.toggle('dictation-write-mode', isDictationMode);
    }
    const clueTitle = document.querySelector('.write-hud-char .clue-title');
    if (clueTitle) {
      if (isDictationMode) {
        clueTitle.textContent = '🎧 聽考題目';
      } else {
        clueTitle.textContent = target.isZhuyin
          ? '要寫的注音：'
          : (isFeedMode ? '生字：' : '盲寫領養字：');
      }
    }
    const animalLabel = document.querySelector('#screen-write .write-hud-animal .preview-label');
    if (animalLabel) {
      animalLabel.textContent = isFeedMode ? '玩法一・筆順' : '玩法二・領養';
    }
    if (isFeedMode) {
      els.writeAnimalAvatar.innerHTML = '<div class="write-feed-icon">🎁</div>';
      els.writeAnimalName.textContent = '驚喜飼料';
    } else {
      els.writeAnimalAvatar.innerHTML = '<div class="write-feed-icon">🎁</div>';
      els.writeAnimalName.textContent = '神秘動物夥伴';
    }
    const cleanWord = String(target.word || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (isDictationMode) {
      els.writeCharWord.innerHTML = renderDictationWordHtml(target.char, target.word);
      if (els.writeDictationClue) {
        els.writeDictationClue.classList.remove('hidden');
        els.writeDictationClue.innerHTML = target.isZhuyin
          ? `<span class="dictation-zy-label">聽音寫注音</span><strong class="dictation-zy-val">？</strong>`
          : `<span class="dictation-zy-label">注音</span><strong class="dictation-zy-val">${escapeHtmlText(target.zhuyin || '—')}</strong>`;
      }
    } else {
      els.writeCharWord.textContent = target.isZhuyin
        ? `${target.char}${cleanWord ? `（${cleanWord}）` : ''}`
        : `${target.char}（${target.word}）`;
      if (els.writeDictationClue) {
        els.writeDictationClue.classList.add('hidden');
        els.writeDictationClue.innerHTML = '';
      }
    }

    runWriteSymbolStep(sessionId, options);
  }

  function cleanupFreehandOverlay() {
    state.freehandPassActive = false;
    if (els.hanziTarget && window.HanziTaiwanLoader && window.HanziTaiwanLoader.removeFreehandOverlay) {
      window.HanziTaiwanLoader.removeFreehandOverlay(els.hanziTarget);
    }
    if (els.btnFreehandPass) {
      els.btnFreehandPass.classList.add('hidden');
      els.btnFreehandPass.onclick = null;
    }
  }

  function mountFreehandOverlay(containerEl, color = '#2E8B74') {
    if (window.HanziTaiwanLoader && window.HanziTaiwanLoader.mountFreehandOverlay) {
      return window.HanziTaiwanLoader.mountFreehandOverlay(containerEl, color);
    }
    return null;
  }

  function renderStrokeCharPicker() {
    if (!els.strokeCharPickerBar || !els.strokeCharChips) return;
    const isFeedMode = state.writeMode === 'feed';
    els.strokeCharPickerBar.classList.toggle('hidden', !isFeedMode);
    if (!isFeedMode) {
      els.strokeCharPickerBar.classList.remove('is-expanded');
      if (els.btnStrokePickerToggle) {
        els.btnStrokePickerToggle.textContent = '📂 展開全部生字';
      }
      return;
    }

    const selectedLessons = getSelectedLessons();
    const lessonsToShow = selectedLessons.length > 0 ? selectedLessons : [getLesson()];
    const hasAnyHanzi = lessonsToShow.some((l) => (l.characters || []).some((c) => !c.isZhuyin));
    const scopeText = lessonsToShow.length > 1
      ? formatLessonRangeChip(lessonsToShow)
      : `第 ${lessonsToShow[0].num} 課`;

    let totalChars = 0;
    const frag = document.createDocumentFragment();
    let activeBtn = null;

    lessonsToShow.forEach((les) => {
      const chars = (les.characters || []).filter((c) => (hasAnyHanzi ? !c.isZhuyin : true));
      if (chars.length === 0) return;
      totalChars += chars.length;

      if (lessonsToShow.length > 1) {
        const div = document.createElement('span');
        div.className = 'stroke-lesson-divider';
        div.textContent = `第 ${les.num} 課`;
        frag.appendChild(div);
      }

      const save = window.FarmStorage.getLessonState(les.id);
      const masteredSet = new Set(save.masteredChars || []);

      chars.forEach((cObj) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isMastered = masteredSet.has(cObj.char);
        const curLesId = (state.selectedChar && state.selectedChar._lessonId) || les.id;
        const isActive = Boolean(
          state.selectedChar
          && state.selectedChar.char === cObj.char
          && curLesId === les.id
        );
        btn.className = `stroke-char-chip ${isMastered ? 'is-mastered' : ''} ${isActive ? 'is-active' : ''}`.trim();
        btn.dataset.char = cObj.char;
        btn.dataset.lessonId = les.id;
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.title = `${cObj.char}（${cObj.word || ''}）${cObj.zhuyin ? ` ${cObj.zhuyin}` : ''}${isMastered ? '・已練過' : ''}`;
        btn.innerHTML = `<span class="stroke-chip-glyph">${cObj.char}</span>${isMastered ? '<span class="stroke-chip-check" aria-hidden="true">✓</span>' : ''}`;
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          const chosenObj = {
            ...cObj,
            _lessonId: les.id,
            _lessonNum: les.num,
            _lessonTitle: les.title
          };
          const chosenFeed = pickSurpriseFeed(les) || state.writingFeed || (les.feeds && les.feeds[0]);
          if (els.strokeCharPickerBar) {
            els.strokeCharPickerBar.classList.remove('is-expanded');
          }
          if (els.btnStrokePickerToggle) {
            els.btnStrokePickerToggle.textContent = '📂 展開全部生字';
          }
          startWriteForFeed(chosenFeed, chosenObj);
        });
        if (isActive) activeBtn = btn;
        frag.appendChild(btn);
      });
    });

    els.strokeCharChips.innerHTML = '';
    els.strokeCharChips.appendChild(frag);
    if (els.strokePickerScope) {
      els.strokePickerScope.textContent = `📋 選不會的字來寫（${scopeText}・共 ${totalChars} 字）`;
    }
    if (activeBtn) {
      requestAnimationFrame(() => {
        try {
          els.strokeCharChips.scrollLeft = Math.max(
            0,
            activeBtn.offsetLeft - (els.strokeCharChips.clientWidth / 2) + (activeBtn.offsetWidth / 2)
          );
        } catch (_) {}
      });
    }
  }

  function runWriteSymbolStep(sessionId, options = {}) {
    if (sessionId !== state.writeSessionId) return;
    const isFeedMode = state.writeMode === 'feed';
    const isDictationMode = state.writeMode === 'adopt-dictation';
    const target = state.selectedChar;
    const animal = state.selectedAnimal;
    const feed = state.writingFeed;
    if (!target || (!isFeedMode && !animal) || (isFeedMode && !feed)) return;

    const isDualFeedWrite = isFeedMode && !target.isZhuyin;
    const isBlindAdopt = !isFeedMode && !target.isZhuyin;
    const forceDemo = Boolean(options && options.forceDemo);
    const isSilentResize = Boolean(options && options.silent);

    state.quizFailed = false;
    state.consecutiveWriteMistakes = 0;
    cleanupFreehandOverlay();
    els.modalFail.classList.add('hidden');
    els.modalAdopted.classList.add('hidden');
    if (els.btnWriteNextFeed) els.btnWriteNextFeed.classList.add('hidden');
    if (els.btnChangeChar) {
      els.btnChangeChar.classList.toggle('hidden', isDictationMode);
    }
    if (els.btnRetryWrite) {
      els.btnRetryWrite.textContent = isDualFeedWrite ? '✍️ 馬上重寫一次' : '👀 再看示範並重寫';
    }
    if (els.writeLayout) els.writeLayout.classList.toggle('dual-write-mode', isDualFeedWrite);
    if (els.writeBoardWrap) els.writeBoardWrap.classList.toggle('dual-write-mode', isDualFeedWrite);
    if (els.writeDemoPanel) els.writeDemoPanel.classList.toggle('hidden', !isDualFeedWrite);
    if (els.writePracticeTag) els.writePracticeTag.classList.toggle('hidden', !isDualFeedWrite);
    renderStrokeCharPicker();
    showScreen('write');

    if (els.btnWritePeekDemo) {
      els.btnWritePeekDemo.classList.toggle('hidden', !isBlindAdopt || isDictationMode);
      els.btnWritePeekDemo.disabled = false;
      els.btnWritePeekDemo.textContent = '👀 偷看筆順示範 1 次';
    }
    if (els.dictationAnswerCard) {
      els.dictationAnswerCard.classList.add('hidden');
    }
    const allowDictationAssist = isDictationMode || isBlindAdopt;
    if (els.btnDictationShowAnswer) {
      els.btnDictationShowAnswer.classList.toggle('hidden', !allowDictationAssist);
      els.btnDictationShowAnswer.disabled = false;
    }
    if (els.btnDictationSkip) {
      els.btnDictationSkip.classList.toggle('hidden', !allowDictationAssist);
    }

    if (state.writer) {
      try {
        state.writer.cancelQuiz();
      } catch (_) {}
      state.writer = null;
    }
    cleanupDemoWriter();
    els.hanziTarget.innerHTML = '';

    const queue = state.writeSymbolQueue.length > 0 ? state.writeSymbolQueue : extractWriteSymbols(target);
    const stepIdx = Math.min(Math.max(0, state.writeSymbolIdx || 0), Math.max(0, queue.length - 1));
    const currentSym = queue[stepIdx] || target.char;
    const isMulti = queue.length > 1;
    const stepSuffix = isMulti ? `（第 ${stepIdx + 1} / ${queue.length} 個符號：${currentSym}）` : '';
    const cleanWord = String(target.word || '').replace(/\s*\([^)]*\)\s*/g, '').trim();

    updateStrokeProgress(0, target.strokes || 2);
    if (window.HanziTaiwanLoader && typeof window.HanziTaiwanLoader.getCharData === 'function') {
      window.HanziTaiwanLoader.getCharData(currentSym)
        .then((d) => {
          if (sessionId === state.writeSessionId && d && Array.isArray(d.strokes)) {
            updateStrokeProgress(0, d.strokes.length);
          }
        })
        .catch(() => {});
    }

    if ((window.NetworkGuard && window.NetworkGuard.isOffline()) || typeof window.HanziWriter === 'undefined' || window.__HANZI_CDN_FAILED) {
      renderWriteOfflineError(currentSym);
      return;
    }

    if (isDualFeedWrite) {
      els.writePhaseBadge.textContent = `✍️ 筆順學習：${currentSym}（得 ${feed.name}）`;
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      els.writeInstructionBox.textContent = `左看動畫，右寫「${target.char}（${target.word}）」拿 ${feed.name}`;
      els.hanziTarget.classList.remove('demo-watching');
    } else if (isDictationMode && !forceDemo) {
      els.writePhaseBadge.textContent = `🎧 聽考領養：${animal.name}`;
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      els.writeInstructionBox.textContent = target.isZhuyin
        ? `請聽語音或看詞語「${cleanWord || target.word || target.char}」，寫出對應的注音，寫對領養 ${animal.name}`
        : `寫出 ${maskWordForDictation(target.char, target.word)}（${target.zhuyin || ''}），寫對領養 ${animal.name}`;
      els.hanziTarget.classList.remove('demo-watching');
    } else if (isBlindAdopt && !forceDemo) {
      els.writePhaseBadge.textContent = `🧠 盲寫考驗：${currentSym}`;
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      els.writeInstructionBox.textContent = `✍️ 直接寫出「${target.char}（${target.word}）」，寫對領養 ${animal.name}`;
      els.hanziTarget.classList.remove('demo-watching');
    } else {
      els.writePhaseBadge.textContent = isMulti
        ? `👀 階段一：先看示範筆順${stepSuffix}`
        : '👀 階段一：先看示範筆順（先不要寫）';
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      els.writeInstructionBox.textContent = target.isZhuyin
        ? `👀 請先看「${currentSym}」的筆順示範`
        : '👀 請先看正確筆順，示範完再照著寫';
      els.hanziTarget.classList.add('demo-watching');
    }
    els.boardTip.textContent = '';
    els.boardTip.className = 'board-tip hidden';

    const getDictationClipKey = (ch, word) => {
      const toHex = (s) => Array.from(String(s || '')).map((c) => c.codePointAt(0).toString(16)).join('_');
      const wHex = toHex(word);
      const cHex = toHex(ch);
      if (!cHex || !wHex) return '';
      return `dictation/d_${cHex}_${wHex}`;
    };

    if (els.btnWriteSpeak) {
      els.btnWriteSpeak.textContent = (isDictationMode && !forceDemo) ? '🔊 朗讀題目' : '🔊 唸生字';
    }

    const shouldAutoSpeak = !isSilentResize && !state.writeAutoSpokenForVisit;
    if (isSilentResize) {
      // Skip replaying speech audio when auto-refitting canvas after tablet rotation
    } else if (!shouldAutoSpeak) {
      window.FarmSound.stopSpeak();
    } else if (isDictationMode && !forceDemo) {
      state.writeAutoSpokenForVisit = true;
      const clipKey = getDictationClipKey(target.char, cleanWord);
      const dictSpeech = target.isZhuyin
        ? `聽考領養，請寫出，${cleanWord || target.char}，對應的注音符號，${currentSym}！`
        : `聽考領養，請寫出，${cleanWord || target.char}，的，${target.char}！`;
      if (clipKey && window.STUDIO_VOICE_CLIPS && window.STUDIO_VOICE_CLIPS.has(clipKey)) {
        window.FarmSound.playVoiceClip(clipKey, dictSpeech);
      } else {
        window.FarmSound.speak(dictSpeech);
      }
    } else if (target.isZhuyin) {
      state.writeAutoSpokenForVisit = true;
      const zhuyinSpeech = stepIdx === 0
        ? `${target.char}，${cleanWord || target.char}，先看一次筆順示範！`
        : `下一個注音符號，${currentSym}，先看筆順示範！`;
      window.FarmSound.speak(zhuyinSpeech);
    } else if (isDualFeedWrite) {
      state.writeAutoSpokenForVisit = true;
      const clipKey = getDictationClipKey(target.char, cleanWord);
      const speech = `${target.char}，${cleanWord || target.char}，照著底字寫一次就能拿到${feed.name}喔！`;
      if (clipKey && window.STUDIO_VOICE_CLIPS && window.STUDIO_VOICE_CLIPS.has(clipKey)) {
        window.FarmSound.playVoiceClip(clipKey, speech);
      } else {
        window.FarmSound.speak(speech);
      }
    } else if (!isBlindAdopt || forceDemo) {
      state.writeAutoSpokenForVisit = true;
      window.FarmSound.playVoiceClip('demo-start', '先看一次筆順示範，等一下再換你寫喔！');
    }

    const wrapRect = els.writeBoardWrap ? els.writeBoardWrap.getBoundingClientRect() : null;
    const wrapTop = (wrapRect && wrapRect.top > 40 && wrapRect.top < window.innerHeight - 140)
      ? Math.round(wrapRect.top)
      : 205;
    let boardSize;
    let demoSize = 180;
    const isPhoneLandscape = window.innerWidth >= 560 && window.innerHeight <= 520;
    if (isDualFeedWrite) {
      if (isPhoneLandscape) {
        boardSize = Math.max(138, Math.min(184, window.innerHeight - 204));
        demoSize = Math.max(82, Math.min(110, Math.floor(boardSize * 0.62)));
      } else if (window.innerWidth >= 720) {
        const availH = Math.max(168, window.innerHeight - wrapTop - 124);
        const availW = Math.floor(Math.min(window.innerWidth - 40, 1080) * 0.46);
        boardSize = Math.max(168, Math.min(380, availH, availW));
        demoSize = Math.max(104, Math.min(188, Math.floor(boardSize * 0.56)));
      } else {
        demoSize = Math.max(100, Math.min(128, Math.floor(window.innerWidth * 0.28)));
        boardSize = Math.max(210, Math.min(window.innerWidth - 52, 290));
      }
    } else if (isPhoneLandscape) {
      boardSize = Math.max(176, Math.min(238, window.innerHeight - 142, Math.floor(window.innerWidth * 0.42)));
    } else if (window.innerWidth >= 720) {
      const availW = Math.floor(Math.min(window.innerWidth - 48, 1120) * 0.54) - 36;
      const availH = Math.max(176, window.innerHeight - wrapTop - 96);
      boardSize = Math.max(176, Math.min(availW, availH, 480));
    } else {
      boardSize = Math.max(220, Math.min(window.innerWidth - 52, 310));
    }
    const drawWidth = Math.max(24, Math.round(boardSize * 0.068));
    const boardPad = Math.round(boardSize * 0.05);

    if (isDualFeedWrite && els.hanziDemoTarget) {
      state.demoWriter = HanziWriter.create('hanzi-demo-target', currentSym, {
        width: demoSize,
        height: demoSize,
        padding: Math.round(demoSize * 0.06),
        charDataLoader: window.HanziTaiwanLoader ? window.HanziTaiwanLoader.load : undefined,
        showCharacter: false,
        showOutline: true,
        outlineColor: '#E5DAC8',
        strokeColor: '#E67E22',
        strokeAnimationSpeed: 0.95,
        delayBetweenStrokes: 260,
        delayBetweenLoops: 1200,
        onLoadCharDataError: () => {}
      });
      state.demoWriter.loopCharacterAnimation();
    }

    state.writer = HanziWriter.create('hanzi-target', currentSym, {
      width: boardSize,
      height: boardSize,
      padding: boardPad,
      charDataLoader: window.HanziTaiwanLoader ? window.HanziTaiwanLoader.load : undefined,
      showCharacter: false,
      showOutline: isDualFeedWrite ? true : (!(isBlindAdopt || isDictationMode) || forceDemo),
      outlineColor: isDualFeedWrite ? '#CFC2AE' : '#E4DACB',
      strokeColor: '#256D5B',
      drawingColor: '#2E8B74',
      drawingWidth: drawWidth,
      strokeAnimationSpeed: 0.78,
      delayBetweenStrokes: 400,
      showHintAfterMisses: isDualFeedWrite ? 2 : 3,
      highlightOnComplete: true,
      highlightColor: '#F59E0B',
      leniency: target.isZhuyin ? 1.8 : 2.8,
      onLoadCharDataError: () => {
        if (sessionId !== state.writeSessionId) return;
        renderWriteOfflineError(currentSym);
      }
    });

    if (isDualFeedWrite || ((isBlindAdopt || isDictationMode) && !forceDemo)) {
      setTimeout(() => {
        if (sessionId !== state.writeSessionId || !state.writer) return;
        startBlindQuiz(sessionId);
      }, 180);
      return;
    }

    setTimeout(() => {
      if (sessionId !== state.writeSessionId || !state.writer) return;
      state.writer.animateCharacter({
        onComplete: () => {
          if (sessionId !== state.writeSessionId) return;
          if ((isBlindAdopt || isDictationMode) && typeof state.writer.hideOutline === 'function') {
            try { state.writer.hideOutline(); } catch (_) {}
          }
          setTimeout(() => {
            if (sessionId !== state.writeSessionId) return;
            startBlindQuiz(sessionId);
          }, 650);
        }
      });
    }, 450);
  }

  function peekWriteDemo() {
    if (!state.writer || state.quizFailed) return;
    const sessionId = state.writeSessionId;
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    if (els.btnWritePeekDemo) {
      els.btnWritePeekDemo.disabled = true;
      els.btnWritePeekDemo.textContent = '👀 正在播放筆順示範…';
    }
    try { state.writer.cancelQuiz(); } catch (_) {}
    if (typeof state.writer.showOutline === 'function') {
      try { state.writer.showOutline(); } catch (_) {}
    }
    els.hanziTarget.classList.add('demo-watching');
    els.writePhaseBadge.textContent = '👀 偷看筆順示範中…看完再盲寫一次！';
    state.writer.animateCharacter({
      onComplete: () => {
        if (sessionId !== state.writeSessionId || !state.writer) return;
        if (typeof state.writer.hideOutline === 'function') {
          try { state.writer.hideOutline(); } catch (_) {}
        }
        if (els.btnWritePeekDemo) {
          els.btnWritePeekDemo.disabled = false;
          els.btnWritePeekDemo.textContent = '👀 再偷看一次筆順';
        }
        setTimeout(() => {
          if (sessionId !== state.writeSessionId) return;
          startBlindQuiz(sessionId);
        }, 450);
      }
    });
  }

  function revealDictationAnswer() {
    if (state.writeMode === 'feed' || !state.selectedChar) return;
    const target = state.selectedChar;
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    // Stop active quiz / freehand overlay so the revealed static char is study-only (no stroke animation, no unearned pass)
    if (state.writer && typeof state.writer.cancelQuiz === 'function') {
      try { state.writer.cancelQuiz(); } catch (_) {}
    }
    cleanupFreehandOverlay();
    if (els.btnWritePeekDemo) {
      els.btnWritePeekDemo.disabled = true;
    }
    if (els.btnDictationShowAnswer) {
      els.btnDictationShowAnswer.disabled = true;
    }
    if (els.dictationAnswerGlyph) {
      els.dictationAnswerGlyph.textContent = target.char;
    }
    const cleanWord = String(target.word || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
    if (els.dictationAnswerMeta) {
      els.dictationAnswerMeta.textContent = `詞語：${cleanWord || target.char}${target.zhuyin ? `（${target.zhuyin}）` : ''}`;
    }
    if (els.dictationAnswerCard) {
      els.dictationAnswerCard.classList.remove('hidden');
    }
    if (els.writeInstructionBox) {
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      els.writeInstructionBox.textContent = `👀 正確答案是「${target.char}」，看一看記起來再點「跳過這題」！`;
    }
  }

  function skipDictationChar() {
    if (state.writeMode === 'feed') return;
    window.FarmSound.unlockVoice();
    window.FarmSound.stopSpeak();
    window.FarmSound.strokeOk();
    if (els.dictationAnswerCard) {
      els.dictationAnswerCard.classList.add('hidden');
    }
    if (els.btnDictationShowAnswer) {
      els.btnDictationShowAnswer.disabled = false;
    }
    const prevChar = state.selectedChar ? state.selectedChar.char : '';
    const lesson = getLesson();
    state.lastTestedChar = prevChar;
    const nextObj = state.writeMode === 'adopt-dictation'
      ? drawRandomFromDeck('dictation', prevChar)
      : pickNextCharacter(lesson);
    if (!nextObj) return;
    state.selectedChar = nextObj;
    if (state.writeMode === 'adopt-dictation') {
      const grade = getGrade();
      const targetLesson = (grade && grade.lessons || []).find((l) => l.id === nextObj._lessonId) || lesson;
      state.selectedAnimal = pickSurpriseAnimal(targetLesson) || state.selectedAnimal;
      state.writingFeed = pickSurpriseFeed(targetLesson) || state.writingFeed;
      state.adoptDictationQueue = [nextObj];
      state.adoptDictationIdx = 0;
      state.writeAutoSpokenForVisit = false;
      startDemoThenWrite({ keepDictationQueue: true });
    } else {
      startDemoThenWrite();
    }
  }

  function startBlindQuiz(sessionId) {
    if (sessionId !== state.writeSessionId || !state.writer) return;
    const isFeedMode = state.writeMode === 'feed';
    const animal = state.selectedAnimal;
    const feed = state.writingFeed;
    const lesson = getLesson();
    const target = state.selectedChar;
    const isDualFeedWrite = isFeedMode && target && !target.isZhuyin;
    const isBlindAdopt = !isFeedMode && target && !target.isZhuyin;
    const queue = state.writeSymbolQueue.length > 0 ? state.writeSymbolQueue : extractWriteSymbols(target);
    const stepIdx = Math.min(Math.max(0, state.writeSymbolIdx || 0), Math.max(0, queue.length - 1));
    const currentSym = queue[stepIdx] || (target && target.char) || '';
    const isMulti = queue.length > 1;
    const stepSuffix = isMulti ? `（第 ${stepIdx + 1} / ${queue.length} 個符號：${currentSym}）` : '';

    state.writer.hideCharacter();
    const isDictationMode = state.writeMode === 'adopt-dictation';
    if ((isBlindAdopt || isDictationMode) && typeof state.writer.hideOutline === 'function') {
      try { state.writer.hideOutline(); } catch (_) {}
    }
    els.hanziTarget.classList.remove('demo-watching');
    if (isDictationMode) {
      els.writePhaseBadge.textContent = '🎧 玩法二・聽考生字領養動物';
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      const cleanQuizWord = String((target && target.word) || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
      els.writeInstructionBox.textContent = target && target.isZhuyin
        ? `請聽語音或看詞語「${cleanQuizWord || target.char}」，寫出對應的注音，寫對由系統送出驚喜動物！`
        : `寫出 ${maskWordForDictation(target.char, target.word)}（${target.zhuyin || ''}），寫對由系統送出驚喜動物！`;
    } else if (isDualFeedWrite) {
      els.writePhaseBadge.textContent = `✍️ 玩法一・筆順練習：${currentSym}`;
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      els.writeInstructionBox.textContent = `左看動畫，右寫「${target.char}（${target.word}）」，寫對由系統送出驚喜飼料！`;
    } else if (isBlindAdopt) {
      els.writePhaseBadge.textContent = `🧠 盲寫領養「${currentSym}」`;
      els.writeInstructionBox.className = 'demo-notice write-notice-bar';
      els.writeInstructionBox.textContent = `✍️ 請直接寫「${target.char}（${target.word}）」，寫對由系統送出驚喜動物！`;
    } else {
      els.writePhaseBadge.textContent = isMulti
        ? `✍️ 階段二：換你寫「${currentSym}」囉！${stepSuffix}`
        : (isFeedMode ? `✍️ 描寫「${currentSym}」，寫對系統送飼料！` : '✍️ 換你寫對注音，系統送出可愛動物！');
      els.writeInstructionBox.className = 'strict-warning write-notice-bar hidden';
      els.writeInstructionBox.textContent = '';
    }
    els.boardTip.textContent = '';
    els.boardTip.className = 'board-tip hidden';
    window.FarmSound.ding();

    state.consecutiveWriteMistakes = 0;
    cleanupFreehandOverlay();

    let completedOnce = false;
    const handleWriteCharComplete = () => {
      if (completedOnce || state.quizFailed || sessionId !== state.writeSessionId) return;
      completedOnce = true;
      cleanupFreehandOverlay();
      if (stepIdx + 1 < queue.length) {
        state.writeSymbolIdx = stepIdx + 1;
        const nextSym = queue[state.writeSymbolIdx];
        window.FarmSound.ding();
        els.writeInstructionBox.className = 'demo-notice write-notice-bar';
        els.writeInstructionBox.textContent = `🌟 「${currentSym}」筆順正確！接著寫「${nextSym}」！`;
        setTimeout(() => {
          if (sessionId !== state.writeSessionId) return;
          runWriteSymbolStep(sessionId);
        }, 550);
        return;
      }

      window.FarmSound.success();
      const targetLessonId = (target && target._lessonId) || lesson.id;
      if (isFeedMode) {
        if (typeof window.FarmStorage.addFeed === 'function') {
          window.FarmStorage.addFeed(targetLessonId, feed.id, 1);
        }
        if (typeof window.FarmStorage.markCharMastered === 'function') {
          window.FarmStorage.markCharMastered(targetLessonId, target.char);
        }
        clearCareSelections();
        const feedTotal = (window.FarmStorage.getLessonState(targetLessonId).inventory[feed.id]) || 1;
        setTimeout(() => {
          if (sessionId !== state.writeSessionId) return;
          els.adoptedAvatar.innerHTML = `<div class="adopted-feed-emoji">${feed.emoji}</div>`;
          els.adoptedTitle.textContent = `🎉 系統送出「${feed.name} ×1」！`;
          els.adoptedDesc.textContent = `「${target.char}」寫對了！共有 ${feedTotal} 份 ${feed.emoji} ${feed.name}，回樂園點動物就能直接餵牠吃！`;
          if (els.btnWriteNextFeed) {
            els.btnWriteNextFeed.textContent = '✍️ 繼續隨機寫下一字';
            els.btnWriteNextFeed.classList.remove('hidden');
          }
          if (els.btnGoFarmAfterAdopt) els.btnGoFarmAfterAdopt.textContent = '🥕 回樂園餵動物';
          els.modalAdopted.classList.remove('hidden');
          syncAdventureStepper();
          renderHeaderAndBg();
        }, 360);
        return;
      }

      if (isDictationMode) {
        const nextIdx = (state.adoptDictationIdx || 0) + 1;
        const qTotal = state.adoptDictationQueue.length;
        if (nextIdx < qTotal) {
          state.adoptDictationIdx = nextIdx;
          state.selectedChar = state.adoptDictationQueue[nextIdx];
          els.writeInstructionBox.className = 'demo-notice write-notice-bar';
          els.writeInstructionBox.textContent = `🌟 「${target.char}」寫對了！進入下一題`;
          setTimeout(() => {
            if (sessionId !== state.writeSessionId) return;
            state.writeAutoSpokenForVisit = false;
            startDemoThenWrite({ keepDictationQueue: true });
          }, 650);
          return;
        }

        const batchChars = state.adoptDictationQueue.map((c) => c.char);
        const saveTarget = window.FarmStorage.getLessonState(targetLessonId);
        const existingCount = saveTarget.adopted.filter((a) => a.animalId === animal.id).length;
        const pose = POSES[existingCount % POSES.length];

        if (typeof window.FarmStorage.completeBatchAdoption === 'function') {
          window.FarmStorage.completeBatchAdoption(targetLessonId, {
            chars: batchChars,
            animalId: animal.id,
            pose,
            consumeFeedId: null
          });
        } else {
          window.FarmStorage.addAdoption(targetLessonId, { char: batchChars[0], animalId: animal.id, pose });
        }

        let petRewardMsg = '';
        if (typeof window.FarmStorage.grantWritingPetReward === 'function') {
          const petRes = window.FarmStorage.grantWritingPetReward(state.currentGradeId, 20, 2);
          if (petRes) {
            petRewardMsg = ` 戰寵 +${petRes.expGain} EXP、💎+2`;
          }
        }
        const gateNow = getCurrentLessonGate();
        const unlockMsg = gateNow.unlocked ? ' 🎊 本課生字全部完成！' : '';

        setTimeout(() => {
          if (sessionId !== state.writeSessionId) return;
          els.adoptedAvatar.innerHTML = renderAnimalSVG(animal.id, pose);
          els.adoptedTitle.textContent = `🎉 系統送出新夥伴「${animal.name}」！`;
          els.adoptedDesc.textContent = `「${batchChars.join('、')}」寫對了！系統送出可愛的${animal.name}住進第 ${target._lessonNum || lesson.num} 課城鎮囉！${petRewardMsg}${unlockMsg}`;
          if (els.btnWriteNextFeed) {
            els.btnWriteNextFeed.textContent = '🎧 繼續隨機聽考下一字';
            els.btnWriteNextFeed.classList.remove('hidden');
          }
          if (els.btnGoFarmAfterAdopt) els.btnGoFarmAfterAdopt.textContent = '🐾 回樂園看牠';
          els.modalAdopted.classList.remove('hidden');
          syncAdventureStepper();
          renderHeaderAndBg();
        }, 450);
        return;
      }

      if (state.lastPracticedCharForFeed === target.char) {
        state.lastPracticedCharForFeed = null;
      }

      const save = window.FarmStorage.getLessonState(lesson.id);
      const existingCount = save.adopted.filter((a) => a.animalId === animal.id).length;
      const pose = POSES[existingCount % POSES.length];
      const poseLabel = getPoseLabel(animal, pose);

      window.FarmStorage.addAdoption(lesson.id, {
        char: target.char,
        animalId: animal.id,
        pose
      });

      let petRewardMsg = '';
      if (typeof window.FarmStorage.grantWritingPetReward === 'function') {
        const petRes = window.FarmStorage.grantWritingPetReward(state.currentGradeId, 15, 1);
        if (petRes) {
          petRewardMsg = ` ✨ 戰寵同步獲得 +${petRes.expGain} EXP、💎+1（Lv.${petRes.level}）！`;
        }
      }

      setTimeout(() => {
        if (sessionId !== state.writeSessionId) return;
        els.adoptedAvatar.innerHTML = renderAnimalSVG(animal.id, pose);
        els.adoptedTitle.textContent = `🎉 系統送出新夥伴「${animal.name}」！`;
        els.adoptedDesc.textContent = `「${target.char}」寫對了！系統送出這隻${poseLabel}的${animal.name}住進動物城鎮囉！${petRewardMsg}`;
        if (els.btnWriteNextFeed) els.btnWriteNextFeed.classList.add('hidden');
        if (els.btnGoFarmAfterAdopt) els.btnGoFarmAfterAdopt.textContent = '🌾 回樂園看牠！';
        els.modalAdopted.classList.remove('hidden');
        syncAdventureStepper();
        renderHeaderAndBg();
      }, 450);
    };

    state.writer.quiz({
      onCorrectStroke: (strokeData) => {
        if (state.quizFailed || state.freehandPassActive || sessionId !== state.writeSessionId) return;
        state.consecutiveWriteMistakes = 0;
        window.FarmSound.strokeOk();
        if (els.boardTip) {
          els.boardTip.textContent = '';
          els.boardTip.className = 'board-tip hidden';
        }
        const total = strokeData.strokeNum + 1 + strokeData.strokesRemaining;
        updateStrokeProgress(strokeData.strokeNum + 1, total);
      },
      onMistake: (strokeData) => {
        if (state.quizFailed || state.freehandPassActive || sessionId !== state.writeSessionId) return;
        // Ignore tiny accidental palm/finger taps (< 45 svg units)
        const pts = strokeData && strokeData.drawnPath && strokeData.drawnPath.points;
        if (getPathLength(pts) < 45) return;

        state.consecutiveWriteMistakes += 1;
        if (state.consecutiveWriteMistakes < 10) {
          window.FarmSound.fail();
          if (els.boardTip) {
            els.boardTip.className = 'board-tip err';
            els.boardTip.textContent = state.consecutiveWriteMistakes >= 3
              ? `💡 看閃爍提示再寫第 ${strokeData.strokeNum + 1} 筆（連錯 ${state.consecutiveWriteMistakes}/10 次將改為自由寫完通過）`
              : `⚠️ 第 ${strokeData.strokeNum + 1} 筆不太對，再寫一次這筆！`;
          }
          return;
        }

        // System recognition safeguard: after 10 consecutive mistakes, disable stroke enforcement and let the child finish freely
        state.freehandPassActive = true;
        if (state.writer) {
          try { state.writer.cancelQuiz(); } catch (_) {}
        }
        mountFreehandOverlay(els.hanziTarget, '#2E8B74');
        window.FarmSound.ding();
        if (els.boardTip) {
          els.boardTip.className = 'board-tip freehand';
          els.boardTip.textContent = '✨ 系統筆順可能辨識異常，已取消筆順糾正！自由寫完後點下方「我寫好了・直接通過」即可過關！';
        }
        if (els.btnFreehandPass) {
          els.btnFreehandPass.classList.remove('hidden');
          els.btnFreehandPass.onclick = () => {
            if (sessionId !== state.writeSessionId) return;
            window.FarmSound.unlockVoice();
            handleWriteCharComplete();
          };
        }
      },
      onComplete: handleWriteCharComplete
    });
  }

  function openDirectBuyFeed(feed) {
    showScreen('shop');
    startBuyFeedQuiz(feed);
  }

  function isLessonZhuyin(lesson) {
    return Boolean(lesson && Array.isArray(lesson.characters) && lesson.characters.some((c) => c.isZhuyin));
  }

  function syncShopHeaderLabels(lesson) {
    const isZy = isLessonZhuyin(lesson);
    if (els.shopStepBadge) {
      els.shopStepBadge.textContent = isZy
        ? '🛒 買飼料考驗：聽小喇叭找對注音詞語，就能免費獲得！'
        : '🛒 買飼料考驗：答對「部首」和「注音」就能免費獲得！';
    }
    if (els.shopCatalogDesc) {
      els.shopCatalogDesc.innerHTML = isZy
        ? '每種飼料都對應不同的小動物！點選想買的飼料，聽詞語聲音找出含指定<strong>注音</strong>的圖片詞卡即可帶回背包。'
        : '每種飼料都對應不同的小動物！點選想買的飼料，答對生字的<strong>部首</strong>與<strong>注音</strong>即可帶回背包。';
    }
  }

  function openShopCatalog() {
    syncShopHeaderLabels(getLesson());
    els.shopCatalogView.classList.remove('hidden');
    els.shopQuizView.classList.add('hidden');
    renderShopGrid();
    showScreen('shop');
  }

  function renderShopGrid() {
    const lesson = getLesson();
    const save = window.FarmStorage.getLessonState(lesson.id);
    els.shopGrid.innerHTML = '';

    lesson.feeds.forEach((feed) => {
      const owned = save.inventory[feed.id] || 0;
      const card = document.createElement('div');
      card.className = 'shop-item-card';
      card.innerHTML = `
        <div class="shop-item-emoji">${feed.emoji}</div>
        <div class="shop-item-name">${feed.name}</div>
        <div class="shop-item-desc">${feed.desc}</div>
        <div class="shop-item-owned">背包現有：${owned} 份</div>
        <button type="button" class="primary-cta btn-sm">答題購買</button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        window.FarmSound.strokeOk();
        startBuyFeedQuiz(feed);
      });
      els.shopGrid.appendChild(card);
    });
  }

  function toHex(ch) {
    return ch.charCodeAt(0).toString(16).toLowerCase();
  }

  function getRadicalClipKey(char) {
    return `quiz/r_${toHex(char)}.mp3`;
  }

  function getZhuyinClipKey(char, word) {
    const wordHex = Array.from(word).map(toHex).join('_');
    return `quiz/z_${toHex(char)}_${wordHex}.mp3`;
  }

  function startBuyFeedQuiz(feed, forcedChar) {
    const lesson = getLesson();
    syncShopHeaderLabels(lesson);
    state.buyingFeed = feed;
    state.quizSessionId += 1;
    const qid = state.quizSessionId;
    const quizChar = (forcedChar && lesson.characters.find((c) => c.char === forcedChar))
      || lesson.characters[Math.floor(Math.random() * lesson.characters.length)];
    state.activeQuizChar = quizChar;
    state.activeZwOptionWords = [];

    els.shopCatalogView.classList.add('hidden');
    els.shopQuizView.classList.remove('hidden');

    els.shopQuizFoodEmoji.textContent = '🎁';
    els.shopQuizTitle.textContent = '驚喜飼料考驗：答對系統隨機送出飼料！';

    els.stageRadical.classList.remove('active');
    els.stageZhuyin.classList.remove('active');
    if (els.stageZhuyinWords) els.stageZhuyinWords.classList.remove('active');
    els.stageBought.classList.remove('active');

    if (quizChar.isZhuyin && els.stageZhuyinWords) {
      const bank = typeof window.getZhuyinWordQuiz === 'function'
        ? window.getZhuyinWordQuiz(quizChar.char, quizChar.word)
        : null;
      const rawOptions = bank
        ? [
            { ...bank.correct, isCorrect: true },
            { ...bank.distractors[0], isCorrect: false },
            { ...bank.distractors[1], isCorrect: false }
          ]
        : [{ word: quizChar.char, emoji: '🌟', bg: '#FEF3C7', zhuyin: quizChar.char, isCorrect: true }];
      const options = shuffle(rawOptions);
      state.activeZwOptionWords = options.map((o) => o.word);

      els.shopQuizSubtitle.textContent = `第 ${lesson.num} 課注音練習：聽一聽三個詞語，找出哪一個含有「${quizChar.char}」，答對由系統送出驚喜飼料！`;
      els.stageZhuyinWords.classList.add('active');
      if (els.qZwBigSymbol) els.qZwBigSymbol.textContent = quizChar.char;
      if (els.btnZwSpeakSymbol) {
        els.btnZwSpeakSymbol.textContent = `🔊 聽「${quizChar.char}」`;
        els.btnZwSpeakSymbol.onclick = () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.speak(quizChar.char, null, { userInitiated: true });
        };
      }
      if (els.qZwText) {
        els.qZwText.textContent = `${state.activeZwOptionWords.join('、')}，這三個詞哪一個是「${quizChar.char}」？`;
      }
      if (els.zwFeedback) {
        els.zwFeedback.textContent = '';
        els.zwFeedback.className = 'quiz-feedback';
      }
      if (els.zwOptions) {
        els.zwOptions.innerHTML = '';
        options.forEach((opt) => {
          const card = document.createElement('div');
          card.className = 'zw-option-card';
          card.dataset.word = opt.word;
          card.innerHTML = `
            <div class="zw-pic-box" style="background:${opt.bg || '#F8FAFC'}">
              <span class="zw-pic-emoji" role="img" aria-label="${opt.word}">${opt.emoji || '🌟'}</span>
            </div>
            <div class="zw-word-row">
              <span class="zw-word-label">${opt.word}</span>
              <button type="button" class="zw-speak-btn" aria-label="聽「${opt.word}」發音" title="點我聽「${opt.word}」">🔊</button>
            </div>
            <button type="button" class="zw-pick-btn">👆 選這個</button>
          `;

          const speakBtn = card.querySelector('.zw-speak-btn');
          const pickBtn = card.querySelector('.zw-pick-btn');

          if (speakBtn) {
            speakBtn.addEventListener('click', (ev) => {
              ev.stopPropagation();
              window.FarmSound.unlockVoice();
              speakBtn.classList.add('speaking');
              setTimeout(() => speakBtn.classList.remove('speaking'), 700);
              window.FarmSound.speak(opt.word, null, { userInitiated: true });
            });
          }

          const submitPick = () => {
            if (qid !== state.quizSessionId || card.dataset.locked === '1') return;
            window.FarmSound.unlockVoice();
            if (opt.isCorrect) {
              card.classList.add('correct');
              els.zwOptions.querySelectorAll('.zw-option-card').forEach((c) => {
                c.dataset.locked = '1';
                const p = c.querySelector('.zw-pick-btn');
                if (p) p.disabled = true;
              });
              window.FarmSound.success();
              if (els.zwFeedback) {
                els.zwFeedback.textContent = `答對了！「${opt.word}」（${opt.zhuyin}）裡面就是「${quizChar.char}」喔！`;
                els.zwFeedback.className = 'quiz-feedback ok';
              }
              window.FarmStorage.addFeed(lesson.id, feed.id, 1);
              state.selectedFeedId = feed.id;
              let transitioned = false;
              const goBought = () => {
                if (transitioned) return;
                transitioned = true;
                if (qid !== state.quizSessionId || !els.screens.shop.classList.contains('active')) return;
                setTimeout(() => {
                  if (qid !== state.quizSessionId || !els.screens.shop.classList.contains('active')) return;
                  els.stageZhuyinWords.classList.remove('active');
                  els.stageBought.classList.add('active');
                  els.rewardFoodEmoji.textContent = feed.emoji;
                  els.rewardFoodTitle.textContent = `購買成功！獲得「${feed.name} ×1」`;
                  window.FarmSound.playVoiceClip('buy-ok', '購買成功！回場景點選動物，就能餵牠吃喔！');
                }, 250);
              };
              window.FarmSound.speak(`答對了！${opt.word}裡面就是${quizChar.char}！`, goBought);
              setTimeout(goBought, 1800);
            } else {
              card.classList.add('wrong');
              card.dataset.locked = '1';
              if (pickBtn) pickBtn.disabled = true;
              window.FarmSound.wrong();
              if (els.zwFeedback) {
                els.zwFeedback.textContent = `「${opt.word}」裡面沒有「${quizChar.char}」喔！點詞語旁邊的小喇叭 🔊 再聽聽看！`;
                els.zwFeedback.className = 'quiz-feedback err';
              }
            }
          };

          card.addEventListener('click', (ev) => {
            if (ev.target && ev.target.closest('.zw-speak-btn')) return;
            submitPick();
          });
          if (pickBtn) {
            pickBtn.addEventListener('click', (ev) => {
              ev.stopPropagation();
              submitPick();
            });
          }

          els.zwOptions.appendChild(card);
        });
      }

      window.FarmSound.speak(`${state.activeZwOptionWords.join('、')}，這三個詞哪一個有${quizChar.char}？點旁邊小喇叭可以聽喔！`);
      return;
    }

    els.shopQuizSubtitle.textContent = `第 ${lesson.num} 課復習：答對「${quizChar.char}（${quizChar.word}）」的部首與注音，就能免費獲得 1 份${feed.name}！`;
    els.stageRadical.classList.add('active');

    if (els.qRadicalBigChar) els.qRadicalBigChar.textContent = quizChar.char;
    els.qRadicalText.textContent = '這個字的部首是哪一個？';
    els.radicalFeedback.textContent = '';
    els.radicalFeedback.className = 'quiz-feedback';
    els.radicalOptions.innerHTML = '';

    window.FarmSound.playVoiceClip('quiz-radical', '請問這個國字是什麼部首呢？');

    shuffle(quizChar.radicalOptions).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (opt === quizChar.radical) {
          window.FarmSound.unlockVoice();
          window.FarmSound.ding();
          btn.classList.add('correct');
          els.radicalFeedback.textContent = `答對了！「${quizChar.char}」是${quizChar.radical}！`;
          els.radicalFeedback.className = 'quiz-feedback ok';
          els.radicalOptions.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          window.FarmSound.playVoiceClip(
            'quiz-radical-ok',
            '答對了，找對部首囉！接下來考考你這個字的注音！',
            () => {
              if (qid !== state.quizSessionId || !els.screens.shop.classList.contains('active')) return;
              setTimeout(() => {
                if (qid !== state.quizSessionId || !els.screens.shop.classList.contains('active')) return;
                els.stageRadical.classList.remove('active');
                els.stageZhuyin.classList.add('active');
                window.FarmSound.playVoiceClip('quiz-zhuyin', '下一題，請問這個字的正確注音是哪一個呢？');
              }, 250);
            }
          );
        } else {
          window.FarmSound.wrong();
          btn.classList.add('wrong');
          btn.disabled = true;
          els.radicalFeedback.textContent = '不太對喔，再仔細看看字形屬於哪個部首？';
          els.radicalFeedback.className = 'quiz-feedback err';
        }
      });
      els.radicalOptions.appendChild(btn);
    });

    if (els.qZhuyinBigChar) els.qZhuyinBigChar.textContent = quizChar.char;
    if (els.qZhuyinWordBadge) els.qZhuyinWordBadge.textContent = `詞語：${quizChar.word}`;
    els.qZhuyinText.textContent = '這個字的正確注音是哪一個？';
    els.zhuyinFeedback.textContent = '';
    els.zhuyinFeedback.className = 'quiz-feedback';
    els.zhuyinOptions.innerHTML = '';

    shuffle(quizChar.zhuyinOptions).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (opt === quizChar.zhuyin) {
          window.FarmSound.unlockVoice();
          window.FarmSound.success();
          btn.classList.add('correct');
          els.zhuyinFeedback.textContent = `答對了！是「${quizChar.word}」的「${quizChar.char}」（${quizChar.zhuyin}）！`;
          els.zhuyinFeedback.className = 'quiz-feedback ok';
          els.zhuyinOptions.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          window.FarmStorage.addFeed(lesson.id, feed.id, 1);
          state.selectedFeedId = feed.id;
          window.FarmSound.playVoiceClip(
            getZhuyinClipKey(quizChar.char, quizChar.word),
            `答對了，是${quizChar.word}的${quizChar.char}！`,
            () => {
              if (qid !== state.quizSessionId || !els.screens.shop.classList.contains('active')) return;
              setTimeout(() => {
                if (qid !== state.quizSessionId || !els.screens.shop.classList.contains('active')) return;
                els.stageZhuyin.classList.remove('active');
                els.stageBought.classList.add('active');
                els.rewardFoodEmoji.textContent = feed.emoji;
                els.rewardFoodTitle.textContent = `購買成功！獲得「${feed.name} ×1」`;
                window.FarmSound.playVoiceClip('buy-ok', '購買成功！回場景點選動物，就能餵牠吃喔！');
              }, 250);
            }
          );
        } else {
          window.FarmSound.wrong();
          btn.classList.add('wrong');
          btn.disabled = true;
          els.zhuyinFeedback.textContent = `念念看「${quizChar.word}」，再選一次正確注音喔！`;
          els.zhuyinFeedback.className = 'quiz-feedback err';
        }
      });
      els.zhuyinOptions.appendChild(btn);
    });
  }

  async function enterGrade(bookIdOrLegacy, mode = 'farm') {
    const resolvedBookId = catalog ? catalog.resolveBookId(bookIdOrLegacy) : bookIdOrLegacy;
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();

    if (els.launchButtons) {
      els.launchButtons.forEach((b) => { b.disabled = true; });
    }
    try {
      let grade = grades[resolvedBookId];
      if (window.CurriculumLoader && typeof window.CurriculumLoader.loadBook === 'function') {
        grade = await window.CurriculumLoader.loadBook(resolvedBookId);
      }
      if (!grade) grade = grades.g4;
      state.currentGradeId = grade.bookId || grade.id;
      const meta = catalog ? catalog.getBookMeta(state.currentGradeId) : null;
      if (meta) {
        state.portalPub = meta.publisherId;
        state.portalGradeNum = Number(meta.gradeNum);
        state.portalSem = Number(meta.semester);
      }
      state.currentLessonId = window.FarmStorage.getGradeLessonId(state.currentGradeId, grade.defaultLessonId);
      const savedNumsForBook = (window.FarmStorage && typeof window.FarmStorage.getSelectedLessonNums === 'function')
        ? window.FarmStorage.getSelectedLessonNums(state.currentGradeId)
        : null;
      if (Array.isArray(savedNumsForBook) && savedNumsForBook.length > 0) {
        state.portalLessonNums = savedNumsForBook.slice();
      } else if (Array.isArray(grade.lessons) && grade.lessons.length > 0) {
        const firstLes = [...grade.lessons].sort((a, b) => Number(a.num) - Number(b.num))[0];
        state.portalLessonNums = [Number(firstLes.num)];
        state.currentLessonId = firstLes.id;
      }
      state.portalLessonChosen = true;
      state.portalLessonId = state.currentLessonId;
      clearCareSelections();
      state.lastTestedChar = null;
      if (window.FarmStorage.setCurrentBook) {
        window.FarmStorage.setCurrentBook(state.currentGradeId);
      } else {
        window.FarmStorage.setCurrentGrade(state.currentGradeId);
      }

      if (mode === 'battle' && window.PetBattle) {
        renderFarm();
        showScreen('battle');
        await window.PetBattle.open(state.currentGradeId);
        return;
      }
      if (mode === 'alchemy' && window.AlchemyGame) {
        renderFarm();
        const chosenNums = state.portalLessonNums && state.portalLessonNums.length > 0
          ? state.portalLessonNums.slice()
          : (window.FarmStorage.getSelectedLessonNums ? (window.FarmStorage.getSelectedLessonNums(state.currentGradeId) || [getLesson().num]) : [getLesson().num]);
        const alchOpts = (window.__pendingAlchemyOpts && typeof window.__pendingAlchemyOpts === 'object')
          ? window.__pendingAlchemyOpts
          : { playWelcome: true, lessonNum: getLesson().num, lessonNums: chosenNums };
        window.__pendingAlchemyOpts = null;
        window.AlchemyGame.open(state.currentGradeId, alchOpts);
        showScreen('alchemy');
        return;
      }
      state.farmSingleFocus = false;
      setFarmSubView('care');
      renderFarm();
      showScreen('farm');
      setTimeout(() => {
        if (getActiveScreenName() === 'farm' && state.farmSubView === 'care') {
          runEntryVoiceGuide();
        }
      }, 150);
    } catch (err) {
      console.error('Failed to load curriculum book:', err);
      if (window.NetworkGuard) {
        window.NetworkGuard.showOfflineError('載入本冊課程資料時發生問題，請確認連線後再試一次！', { force: true });
      }
    } finally {
      if (els.launchButtons) {
        els.launchButtons.forEach((b) => { b.disabled = false; });
      }
    }
  }

  function applyLessonSelection(newId) {
    if (!newId) return;
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    window.FarmSound.stopSpeak();
    state.writeSessionId += 1;
    state.quizSessionId += 1;
    if (state.writer) {
      try { state.writer.cancelQuiz(); } catch (_) {}
    }
    cleanupDemoWriter();
    state.currentLessonId = newId;
    state.portalLessonChosen = true;
    state.portalLessonId = newId;
    const pickedLesson = getLessons().find((l) => l.id === newId);
    if (pickedLesson && (!state.portalLessonNums || !state.portalLessonNums.includes(Number(pickedLesson.num)))) {
      state.portalLessonNums = [Number(pickedLesson.num)];
    }
    clearCareSelections();
    state.lastTestedChar = null;
    window.FarmStorage.setGradeLesson(state.currentGradeId, newId);
    if (els.lessonSelect) els.lessonSelect.value = newId;
    clearVoiceGuide();
    if (isAlchemyActive() && window.AlchemyGame) {
      renderLessonSelect(true);
      renderHeaderAndBg(true);
      window.AlchemyGame.setLesson(getLesson().num);
      return;
    }
    if (els.screens.blind && els.screens.blind.classList.contains('active') && window.BlindGames) {
      renderLessonSelect(false);
      renderHeaderAndBg(false);
      window.BlindGames.setLesson(state.currentGradeId, getLesson());
      return;
    }
    renderFarm();
    showScreen('farm');
  }

  function bindEvents() {
    document.addEventListener('pointerdown', () => {
      window.FarmSound.unlockVoice();
    }, { once: true });

    if (els.brandIcon) {
      els.brandIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        if (!els.topLessonPopover) return;
        const willOpen = els.topLessonPopover.classList.contains('hidden');
        if (willOpen) {
          renderTopLessonPopover(isAlchemyActive());
          els.topLessonPopover.classList.remove('hidden');
          els.brandIcon.setAttribute('aria-expanded', 'true');
        } else {
          closeTopLessonPopover();
        }
      });
    }

    document.addEventListener('click', (e) => {
      if (!els.topLessonPopover || els.topLessonPopover.classList.contains('hidden')) return;
      if (e.target !== els.brandIcon && !els.topLessonPopover.contains(e.target)) {
        closeTopLessonPopover();
      }
    });

    const syncPortalMetaChange = () => {
      const nextBookId = catalog
        ? catalog.makeBookId(state.portalPub, state.portalGradeNum, state.portalSem)
        : state.currentGradeId;
      const remembered = window.FarmStorage.getChosenLessonForBook
        ? window.FarmStorage.getChosenLessonForBook(nextBookId)
        : null;
      const rememberedNums = window.FarmStorage.getSelectedLessonNums
        ? window.FarmStorage.getSelectedLessonNums(nextBookId)
        : null;
      state.portalLessonNums = Array.isArray(rememberedNums) ? rememberedNums.slice() : [];
      state.portalLessonChosen = Boolean(remembered || state.portalLessonNums.length > 0);
      state.portalLessonId = remembered || null;
      if (window.FarmStorage.setSelectedLessonNums) {
        window.FarmStorage.setSelectedLessonNums(nextBookId, state.portalLessonNums, state.portalLessonId);
      } else if (window.FarmStorage.setPortalSelection) {
        window.FarmStorage.setPortalSelection(nextBookId, state.portalLessonId);
      }
      renderGradeSelect();
    };

    if (els.pubButtons) {
      els.pubButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          state.portalPub = btn.dataset.pub;
          syncPortalMetaChange();
        });
      });
    }
    if (els.semButtons) {
      els.semButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          state.portalSem = Number(btn.dataset.sem) || 1;
          syncPortalMetaChange();
        });
      });
    }
    if (els.gradeNumButtons) {
      els.gradeNumButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          state.portalGradeNum = Number(btn.dataset.gnum) || 4;
          syncPortalMetaChange();
        });
      });
    }
    if (els.launchButtons) {
      els.launchButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!state.portalLessonChosen || !state.portalLessonId) {
            window.FarmSound.unlockVoice();
            window.FarmSound.fail();
            const alertModal = document.getElementById('modal-select-lesson-alert');
            if (alertModal) alertModal.classList.remove('hidden');
            return;
          }
          const mode = btn.getAttribute('data-launch-mode') || 'farm';
          const bookId = catalog
            ? catalog.makeBookId(state.portalPub, state.portalGradeNum, state.portalSem)
            : state.currentGradeId;
          enterGrade(bookId, mode);
        });
      });
    }

    function navigateFarmSubView(subView) {
      window.FarmSound.unlockVoice();
      window.FarmSound.strokeOk();
      window.FarmSound.stopSpeak();
      state.writeSessionId += 1;
      state.quizSessionId += 1;
      if (state.writer) state.writer.cancelQuiz();
      if (window.BlindGames && typeof window.BlindGames.stop === 'function') {
        window.BlindGames.stop();
      }
      setFarmSubView(subView);
      renderFarm();
      showScreen('farm');
    }

    const bindZoneTrigger = (el, subView) => {
      if (!el) return;
      el.addEventListener('click', () => navigateFarmSubView(subView));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigateFarmSubView(subView);
        }
      });
    };

    bindZoneTrigger(els.btnEnterZoneCare, 'care');
    bindZoneTrigger(els.btnEnterZoneGames, 'games');
    if (els.btnFarmHubTop) els.btnFarmHubTop.addEventListener('click', () => navigateFarmSubView('hub'));
    if (els.btnCareBackHub) els.btnCareBackHub.addEventListener('click', () => navigateFarmSubView('hub'));
    if (els.btnGamesBackHub) els.btnGamesBackHub.addEventListener('click', () => navigateFarmSubView('hub'));
    if (els.btnCareToGames) els.btnCareToGames.addEventListener('click', () => navigateFarmSubView('games'));
    if (els.btnGamesToCare) els.btnGamesToCare.addEventListener('click', () => navigateFarmSubView('care'));

    document.querySelectorAll('[data-blind-mode]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.FarmSound.unlockVoice();
        clearVoiceGuide();
        window.FarmSound.strokeOk();
        const mode = btn.getAttribute('data-blind-mode');
        if (window.BlindGames) {
          showScreen('blind');
          window.BlindGames.open(mode, {
            gradeId: state.currentGradeId,
            lesson: getLesson(),
            onReturnFarm: (targetView = 'games') => {
              const destView = targetView === 'care' ? 'care' : 'games';
              setFarmSubView(destView);
              renderFarm();
              showScreen('farm');
            }
          });
        }
      });
    });

    const openBattleDirect = async () => {
      if (!window.PetBattle) return;
      if (!isHydratedBook(grades[state.currentGradeId]) && window.CurriculumLoader && typeof window.CurriculumLoader.loadBook === 'function') {
        await window.CurriculumLoader.loadBook(state.currentGradeId).catch(() => {});
      }
      showScreen('battle');
      await window.PetBattle.open(state.currentGradeId);
    };

    const openAlchemyDirect = async () => {
      if (!window.AlchemyGame) return;
      if (!isHydratedBook(grades[state.currentGradeId]) && window.CurriculumLoader && typeof window.CurriculumLoader.loadBook === 'function') {
        await window.CurriculumLoader.loadBook(state.currentGradeId).catch(() => {});
      }
      renderHeaderAndBg();
      const chosenNums = (state.portalLessonNums && state.portalLessonNums.length > 0)
        ? state.portalLessonNums.slice()
        : (window.FarmStorage.getSelectedLessonNums ? (window.FarmStorage.getSelectedLessonNums(state.currentGradeId) || [getLesson().num]) : [getLesson().num]);
      window.AlchemyGame.open(state.currentGradeId, { playWelcome: true, lessonNum: getLesson().num, lessonNums: chosenNums });
      showScreen('alchemy');
    };

    if (els.portalLessonSelect) {
      els.portalLessonSelect.addEventListener('change', (e) => {
        const chosenId = e.target.value;
        const bookId = catalog
          ? catalog.makeBookId(state.portalPub, state.portalGradeNum, state.portalSem)
          : state.currentGradeId;
        if (!chosenId) {
          state.portalLessonChosen = false;
          state.portalLessonNums = [];
          state.portalLessonId = null;
          if (window.FarmStorage.setSelectedLessonNums) {
            window.FarmStorage.setSelectedLessonNums(bookId, [], null);
          } else if (window.FarmStorage.setPortalSelection) {
            window.FarmStorage.setPortalSelection(bookId, null);
          }
          renderGradeSelect();
          return;
        }
        const m = String(chosenId).match(/(\d+)$/);
        const n = m ? Number(m[1]) : null;
        state.portalLessonChosen = true;
        state.portalLessonId = chosenId;
        state.portalLessonNums = n ? [n] : [];
        if (window.FarmStorage.setSelectedLessonNums) {
          window.FarmStorage.setSelectedLessonNums(bookId, state.portalLessonNums, chosenId);
        } else {
          window.FarmStorage.setGradeLesson(bookId, chosenId);
        }
        renderGradeSelect();
      });
    }
    if (els.btnPortalParentBypass) {
      els.btnPortalParentBypass.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.parentBypass = true;
        renderGradeSelect();
      });
    }

    const goHomeScreen = () => {
      state.writeSessionId += 1;
      state.quizSessionId += 1;
      const bMeta = catalog ? catalog.getBookMeta(state.currentGradeId) : null;
      if (bMeta) {
        state.portalPub = bMeta.publisherId || state.portalPub;
        state.portalGradeNum = Number(bMeta.gradeNum) || state.portalGradeNum;
        state.portalSem = Number(bMeta.semester) || state.portalSem;
      }
      const savedNums = window.FarmStorage.getSelectedLessonNums
        ? window.FarmStorage.getSelectedLessonNums(state.currentGradeId)
        : null;
      const remembered = state.currentLessonId || (window.FarmStorage.getChosenLessonForBook
        ? window.FarmStorage.getChosenLessonForBook(state.currentGradeId)
        : null);
      state.portalLessonNums = Array.isArray(savedNums) ? savedNums.slice() : [];
      state.portalLessonChosen = Boolean(remembered || state.portalLessonNums.length > 0);
      state.portalLessonId = remembered || null;
      window.FarmSound.stopSpeak();
      if (window.AlchemyGame) window.AlchemyGame.stop();
      if (window.PetBattle && typeof window.PetBattle.stop === 'function') window.PetBattle.stop();
      if (state.writer) {
        try { state.writer.cancelQuiz(); } catch (_) {}
      }
      cleanupDemoWriter();
      if (els.modalFail) els.modalFail.classList.add('hidden');
      if (els.modalAdopted) els.modalAdopted.classList.add('hidden');
      if (window.VocabStudy && typeof window.VocabStudy.close === 'function') window.VocabStudy.close();
      closeFlowGateModal();
      clearVoiceGuide();
      renderGradeSelect();
      showScreen('grade');
    };

    if (els.navIconHome) {
      els.navIconHome.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        goHomeScreen();
      });
    }

    if (els.topLessonPill) {
      els.topLessonPill.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        const selectedLessons = getSelectedLessons();
        const lesson = selectedLessons[0] || getLesson();
        const grade = getGrade();
        const save = window.FarmStorage.getLessonState(lesson.id);
        const masteredByLesson = {};
        selectedLessons.forEach((les) => {
          const s = window.FarmStorage.getLessonState(les.id);
          masteredByLesson[les.id] = Array.isArray(s.masteredChars) ? s.masteredChars.slice() : [];
        });
        if (window.VocabStudy && typeof window.VocabStudy.open === 'function') {
          window.VocabStudy.open({
            lesson,
            lessons: selectedLessons,
            grade,
            masteredChars: save.masteredChars || [],
            masteredByLesson
          });
        }
      });
    }

    if (els.navStepFarm) {
      els.navStepFarm.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        openFarmCareToWrite();
      });
    }

    if (els.navStepAlchemy) {
      els.navStepAlchemy.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        state.writeSessionId += 1;
        state.quizSessionId += 1;
        if (state.writer) state.writer.cancelQuiz();
        openAlchemyDirect();
      });
    }

    if (els.navStepBattle) {
      els.navStepBattle.addEventListener('click', async () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        state.writeSessionId += 1;
        state.quizSessionId += 1;
        if (state.writer) state.writer.cancelQuiz();
        await openBattleDirect();
      });
    }

    if (els.btnWritePeekDemo) {
      els.btnWritePeekDemo.addEventListener('click', peekWriteDemo);
    }
    if (els.btnDictationShowAnswer) {
      els.btnDictationShowAnswer.addEventListener('click', revealDictationAnswer);
    }
    if (els.btnDictationSkip) {
      els.btnDictationSkip.addEventListener('click', skipDictationChar);
    }
    if (els.btnDictationAnswerNext) {
      els.btnDictationAnswerNext.addEventListener('click', skipDictationChar);
    }

    if (els.btnFlowGatePrimary) {
      els.btnFlowGatePrimary.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const fn = state.flowGateOnPrimary || openFarmCareToWrite;
        closeFlowGateModal();
        fn();
      });
    }

    if (els.btnFlowGateClose) {
      els.btnFlowGateClose.addEventListener('click', () => {
        window.FarmSound.strokeOk();
        closeFlowGateModal();
      });
    }

    if (els.btnFlowGateParent) {
      els.btnFlowGateParent.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const fn = state.flowGateOnBypass;
        closeFlowGateModal();
        state.parentBypass = true;
        syncAdventureStepper();
        if (typeof fn === 'function') fn();
      });
    }

    if (els.btnToggleBattle) {
      els.btnToggleBattle.addEventListener('click', async () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        state.writeSessionId += 1;
        state.quizSessionId += 1;
        if (state.writer) state.writer.cancelQuiz();
        const inBattle = els.screens.battle && els.screens.battle.classList.contains('active');
        if (inBattle) {
          state.farmSingleFocus = false;
      setFarmSubView('care');
          renderFarm();
          showScreen('farm');
        } else {
          await openBattleDirect();
        }
      });
    }

    if (els.btnToggleAlchemy) {
      els.btnToggleAlchemy.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        state.writeSessionId += 1;
        state.quizSessionId += 1;
        if (state.writer) {
          state.writer.cancelQuiz();
        }
        const isAlchemy = els.screens.alchemy && els.screens.alchemy.classList.contains('active');
        if (isAlchemy) {
          state.farmSingleFocus = false;
      setFarmSubView('care');
          renderFarm();
          showScreen('farm');
        } else {
          openAlchemyDirect();
        }
      });
    }

    if (els.btnSwitchGrade) {
      els.btnSwitchGrade.addEventListener('click', () => {
        state.writeSessionId += 1;
        state.quizSessionId += 1;
        window.FarmSound.stopSpeak();
        if (window.AlchemyGame) window.AlchemyGame.stop();
        if (window.PetBattle && typeof window.PetBattle.stop === 'function') window.PetBattle.stop();
        if (state.writer) {
          state.writer.cancelQuiz();
        }
        els.modalFail.classList.add('hidden');
        els.modalAdopted.classList.add('hidden');
        clearVoiceGuide();
        renderGradeSelect();
        showScreen('grade');
      });
    }

    if (els.hanziTarget) {
      els.hanziTarget.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    if (els.lessonSelect) {
      els.lessonSelect.addEventListener('change', (e) => {
        const newId = e.target.value;
        if (!newId || newId === state.currentLessonId) return;
        applyLessonSelection(newId);
      });
    }

    if (els.btnVoiceGuide) {
      els.btnVoiceGuide.addEventListener('click', runVoiceGuide);
    }

    if (els.btnBannerVoice) {
      els.btnBannerVoice.addEventListener('click', runVoiceGuide);
    }

    const syncBgmButtons = (on) => {
      if (els.btnToggleBgm) {
        els.btnToggleBgm.textContent = on ? '🎵 背景音樂：開' : '🔇 背景音樂：關';
        els.btnToggleBgm.title = on ? '關閉背景音樂' : '開啟背景音樂';
        els.btnToggleBgm.classList.toggle('is-muted', !on);
      }
      if (els.btnGradeBgm) {
        els.btnGradeBgm.textContent = on ? '🎵 背景音樂：開' : '🔇 背景音樂：關';
        els.btnGradeBgm.classList.toggle('bgm-off', !on);
      }
    };
    syncBgmButtons(window.FarmSound.isBgmEnabled());

    const handleToggleBgm = () => {
      const on = window.FarmSound.toggleBgm();
      syncBgmButtons(on);
      if (on && window.NetworkGuard && window.NetworkGuard.isOffline()) {
        window.NetworkGuard.showOfflineError('目前沒有網路連線，背景音樂可能無法載入！請檢查網路後再試。', { force: true });
      }
    };
    if (els.btnToggleBgm) els.btnToggleBgm.addEventListener('click', handleToggleBgm);
    if (els.btnGradeBgm) els.btnGradeBgm.addEventListener('click', handleToggleBgm);

    const syncVoiceButtons = (on) => {
      const text = on ? '🔊 朗讀：開' : '🔇 朗讀：關';
      let label = 'Sulafat 溫暖自然語音';
      if (window.FarmSound && typeof window.FarmSound.getVoiceInfo === 'function') {
        const info = window.FarmSound.getVoiceInfo();
        if (info.engine === 'studio-sulafat') {
          label = `Sulafat 真人感語音（${info.studioCount || 0} 句）`;
        } else if (info.engine === 'natural-neural') {
          label = `自然台灣語音：${info.voiceName}`;
        }
      }
      const titleText = on ? `關閉語音朗讀（目前：${label}）` : '語音朗讀已關閉（點此開啟）';
      if (els.btnToggleVoice) {
        els.btnToggleVoice.textContent = text;
        els.btnToggleVoice.title = titleText;
        els.btnToggleVoice.classList.toggle('voice-off', !on);
      }
      if (els.btnGradeVoice) {
        els.btnGradeVoice.textContent = text;
        els.btnGradeVoice.title = titleText;
        els.btnGradeVoice.classList.toggle('voice-off', !on);
      }
    };
    syncVoiceButtons(window.FarmSound.isVoiceEnabled());
    setTimeout(() => syncVoiceButtons(window.FarmSound.isVoiceEnabled()), 900);

    const handleToggleVoice = () => {
      const on = window.FarmSound.toggleVoice();
      syncVoiceButtons(on);
      if (on) {
        window.FarmSound.unlockVoice();
        window.FarmSound.speak('語音朗讀已開啟', null, { userInitiated: true });
      }
    };
    if (els.btnToggleVoice) els.btnToggleVoice.addEventListener('click', handleToggleVoice);
    if (els.btnGradeVoice) els.btnGradeVoice.addEventListener('click', handleToggleVoice);
    if (els.btnGoBalloonFood) els.btnGoBalloonFood.addEventListener('click', () => launchBalloonModeFromCare('food'));
    if (els.btnGoBalloonDecor) els.btnGoBalloonDecor.addEventListener('click', () => launchBalloonModeFromCare('decor'));

    const spinCareGachaAction = () => {
      const lesson = getLesson();
      window.FarmSound.unlockVoice();
      clearVoiceGuide();
      if (!window.FarmStorage || typeof window.FarmStorage.spinCareGacha !== 'function') return null;
      const res = window.FarmStorage.spinCareGacha(lesson.id);
      if (!res || !res.ok || !res.item) return res;
      window.FarmSound.success();
      if (els.gachaMachineStage) {
        els.gachaMachineStage.classList.remove('gacha-spinning');
        void els.gachaMachineStage.offsetWidth;
        els.gachaMachineStage.classList.add('gacha-spinning');
        setTimeout(() => {
          if (els.gachaMachineStage) els.gachaMachineStage.classList.remove('gacha-spinning');
        }, 720);
      }
      clearCareSelections();
      renderFarm();
      if (els.gachaResultBanner) {
        els.gachaResultBanner.className = 'gacha-result-banner won';
        els.gachaResultBanner.innerHTML = `🎉 獲得 <strong>${res.item.emoji} ${res.item.name}</strong>`;
      }
      return res;
    };

    const COMMON_RADICALS = [
      '人部','水部','手部','木部','口部','心部','言部','糸部','女部','日部',
      '月部','火部','土部','石部','山部','金部','禾部','米部','竹部','艸部',
      '虫部','魚部','鳥部','馬部','貝部','頁部','走部','足部','辵部','雨部',
      '門部','刀部','力部','广部','穴部','玉部','衣部','食部','肉部','車部'
    ];
    let lastGachaChar = null;
    let currentGachaTarget = null;
    let gachaQuizSolved = false;

    const ZHUYIN_QUIZ_POOL = [
      'ㄅ','ㄆ','ㄇ','ㄈ','ㄉ','ㄊ','ㄋ','ㄌ','ㄍ','ㄎ','ㄏ',
      'ㄐ','ㄑ','ㄒ','ㄓ','ㄔ','ㄕ','ㄖ','ㄗ','ㄘ','ㄙ',
      'ㄧ','ㄨ','ㄩ','ㄚ','ㄛ','ㄜ','ㄝ','ㄞ','ㄟ','ㄠ','ㄡ',
      'ㄢ','ㄣ','ㄤ','ㄥ','ㄦ'
    ];

    const pickGachaRadicalChar = () => {
      const pool = getSelectedCharsPool().filter((c) => c && c.char && c.radical && !c.isZhuyin && /^[\u4e00-\u9fff]$/.test(c.char));
      if (pool.length === 0) return null;
      let candidates = pool;
      if (candidates.length > 1 && lastGachaChar) {
        candidates = candidates.filter((c) => c.char !== lastGachaChar);
      }
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      lastGachaChar = chosen.char;
      return chosen;
    };

    const pickGachaZhuyinChar = () => {
      const pool = getSelectedCharsPool().filter((c) => c && c.char && (c.isZhuyin || !/^[\u4e00-\u9fff]$/.test(c.char)));
      if (pool.length === 0) return null;
      let candidates = pool;
      if (candidates.length > 1 && lastGachaChar) {
        candidates = candidates.filter((c) => c.char !== lastGachaChar);
      }
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      lastGachaChar = chosen.char;
      return chosen;
    };

    const renderGachaRadicalModal = () => {
      const modal = document.getElementById('modal-gacha-radical');
      const radicalTarget = pickGachaRadicalChar();
      const target = radicalTarget || pickGachaZhuyinChar();
      if (!modal || !target) {
        spinCareGachaAction();
        return;
      }
      const isZhuyinQuiz = !radicalTarget || Boolean(target.isZhuyin);
      currentGachaTarget = target;
      gachaQuizSolved = false;
      const titleEl = document.getElementById('gacha-radical-title');
      const promptEl = modal.querySelector('.gacha-radical-prompt');
      const charTile = document.getElementById('gacha-radical-char-tile');
      const wordEl = document.getElementById('gacha-radical-word');
      const zyEl = document.getElementById('gacha-radical-zy');
      const lTag = document.getElementById('gacha-radical-lesson-tag');
      const optsEl = document.getElementById('gacha-radical-options');
      const fbEl = document.getElementById('gacha-radical-feedback');
      const nextBtn = document.getElementById('btn-gacha-radical-next');

      if (isZhuyinQuiz) {
        const answerSym = target.zhuyin || target.char;
        const cleanGachaWord = String(target.word || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
        if (titleEl) titleEl.textContent = '🎰 扭蛋機・注音聽選大挑戰';
        if (promptEl) promptEl.innerHTML = '請選出這個提示詞語對應的「<strong>注音符號</strong>」，答對馬上轉出扭蛋好禮！';
        if (charTile) charTile.textContent = '？';
        if (wordEl) wordEl.textContent = `詞語：${cleanGachaWord || '注音練習'}`;
        if (zyEl) zyEl.textContent = `提示：${target.radical || '注音符號'}`;
        if (nextBtn) nextBtn.textContent = '🔄 換一個注音';
        if (lTag) lTag.textContent = target._lessonNum ? `第 ${target._lessonNum} 課` : `第 ${getLesson().num} 課`;
        if (fbEl) { fbEl.className = 'quiz-feedback hidden'; fbEl.textContent = ''; }

        const optSet = new Set([answerSym]);
        if (Array.isArray(target.zhuyinOptions)) {
          target.zhuyinOptions.forEach((z) => {
            if (optSet.size < 4 && z) optSet.add(z);
          });
        }
        while (optSet.size < 4) {
          const pick = ZHUYIN_QUIZ_POOL[Math.floor(Math.random() * ZHUYIN_QUIZ_POOL.length)];
          optSet.add(pick);
        }
        const shuffledOpts = shuffle(Array.from(optSet));
        if (optsEl) {
          optsEl.innerHTML = '';
          shuffledOpts.forEach((symText) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'gacha-radical-opt-btn';
            btn.dataset.zhuyin = symText;
            btn.textContent = symText;
            btn.addEventListener('click', () => {
              if (gachaQuizSolved) return;
              window.FarmSound.unlockVoice();
              if (symText === answerSym) {
                gachaQuizSolved = true;
                window.FarmSound.success();
                optsEl.querySelectorAll('.gacha-radical-opt-btn').forEach((b) => {
                  b.disabled = true;
                  if (b.dataset.zhuyin === answerSym) b.classList.add('correct');
                });
                if (charTile) charTile.textContent = answerSym;
                if (fbEl) {
                  fbEl.className = 'quiz-feedback ok';
                  fbEl.textContent = `🎉 答對了！「${cleanGachaWord || answerSym}」的注音是「${answerSym}」，馬上轉出扭蛋好禮！`;
                }
                setTimeout(() => {
                  modal.classList.add('hidden');
                  spinCareGachaAction();
                }, 520);
              } else {
                window.FarmSound.fail();
                btn.disabled = true;
                btn.classList.add('wrong');
                if (fbEl) {
                  fbEl.className = 'quiz-feedback err';
                  fbEl.textContent = `💡 「${symText}」不是喔，再聽一次選選看！`;
                }
              }
            });
            optsEl.appendChild(btn);
          });
        }
        modal.classList.remove('hidden');
        window.FarmSound.speak(`請選出，${cleanGachaWord || answerSym}，對應的注音符號是什麼？`);
        return;
      }

      if (titleEl) titleEl.textContent = '🎰 扭蛋機・生字部首大挑戰';
      if (promptEl) promptEl.innerHTML = '請問這個生字的「<strong>部首</strong>」是什麼？答對馬上轉出扭蛋好禮！';
      if (nextBtn) nextBtn.textContent = '🔄 換一個生字';
      if (charTile) charTile.textContent = target.char;
      if (wordEl) wordEl.textContent = `詞語：${target.word || target.char}`;
      if (zyEl) zyEl.textContent = `注音：${target.zhuyin || '—'}`;
      if (lTag) lTag.textContent = target._lessonNum ? `第 ${target._lessonNum} 課` : `第 ${getLesson().num} 課`;
      if (fbEl) { fbEl.className = 'quiz-feedback hidden'; fbEl.textContent = ''; }

      const optSet = new Set([target.radical]);
      if (Array.isArray(target.radicalOptions)) {
        target.radicalOptions.forEach((r) => {
          if (optSet.size < 4 && r) optSet.add(r);
        });
      }
      while (optSet.size < 4) {
        const pick = COMMON_RADICALS[Math.floor(Math.random() * COMMON_RADICALS.length)];
        optSet.add(pick);
      }
      const shuffledOpts = shuffle(Array.from(optSet));
      if (optsEl) {
        optsEl.innerHTML = '';
        shuffledOpts.forEach((radText) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'gacha-radical-opt-btn';
          btn.dataset.radical = radText;
          btn.textContent = radText;
          btn.addEventListener('click', () => {
            if (gachaQuizSolved) return;
            window.FarmSound.unlockVoice();
            if (radText === target.radical) {
              gachaQuizSolved = true;
              window.FarmSound.success();
              optsEl.querySelectorAll('.gacha-radical-opt-btn').forEach((b) => {
                b.disabled = true;
                if (b.dataset.radical === target.radical) b.classList.add('correct');
              });
              if (fbEl) {
                fbEl.className = 'quiz-feedback ok';
                fbEl.textContent = `🎉 答對了！「${target.char}」是 ${target.radical}，馬上轉出扭蛋好禮！`;
              }
              setTimeout(() => {
                modal.classList.add('hidden');
                spinCareGachaAction();
              }, 520);
            } else {
              window.FarmSound.fail();
              btn.disabled = true;
              btn.classList.add('wrong');
              if (fbEl) {
                fbEl.className = 'quiz-feedback err';
                fbEl.textContent = `💡 「${target.char}」不是 ${radText} 喔，再找找看！`;
              }
            }
          });
          optsEl.appendChild(btn);
        });
      }
      modal.classList.remove('hidden');
      window.FarmSound.speak(`請找出生字，${target.char}，${target.word || ''}，的部首是什麼？`);
    };

    const gachaModal = document.getElementById('modal-gacha-radical');
    const gachaClose = document.getElementById('btn-gacha-radical-close');
    const gachaNext = document.getElementById('btn-gacha-radical-next');
    const gachaSpeak = document.getElementById('btn-gacha-radical-speak');
    if (gachaClose && gachaModal) {
      gachaClose.addEventListener('click', () => {
        window.FarmSound.stopSpeak();
        gachaModal.classList.add('hidden');
      });
      gachaModal.addEventListener('click', (e) => {
        if (e.target === gachaModal) {
          window.FarmSound.stopSpeak();
          gachaModal.classList.add('hidden');
        }
      });
    }
    if (gachaNext) {
      gachaNext.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        renderGachaRadicalModal();
      });
    }
    if (gachaSpeak) {
      gachaSpeak.addEventListener('click', () => {
        if (!currentGachaTarget) return;
        window.FarmSound.unlockVoice();
        const isZy = Boolean(currentGachaTarget.isZhuyin || !/^[\u4e00-\u9fff]$/.test(currentGachaTarget.char || ''));
        const speakText = isZy
          ? `${currentGachaTarget.word || currentGachaTarget.char}，對應的注音符號是什麼？`
          : `${currentGachaTarget.char}，${currentGachaTarget.word || ''}`;
        window.FarmSound.speak(speakText, null, { userInitiated: true });
      });
    }

    if (els.btnCareGachaSpin) {
      els.btnCareGachaSpin.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        clearVoiceGuide();
        window.FarmSound.strokeOk();
        renderGachaRadicalModal();
      });
    }

    if (els.btnWriteSpeak) {
      els.btnWriteSpeak.addEventListener('click', () => {
        const target = state.selectedChar;
        if (!target) return;
        window.FarmSound.unlockVoice();
        const cleanWord = String(target.word || '').replace(/\s*\([^)]*\)\s*/g, '').trim();
        const toHex = (s) => Array.from(String(s || '')).map((c) => c.codePointAt(0).toString(16)).join('_');
        const clipKey = cleanWord ? `dictation/d_${toHex(target.char)}_${toHex(cleanWord)}` : '';
        if (target.isZhuyin) {
          window.FarmSound.speak(`${target.char}，${cleanWord || target.char}`, null, { userInitiated: true });
        } else if (state.writeMode === 'adopt-dictation') {
          const dictSpeech = `請寫出，${cleanWord}，的，${target.char}`;
          if (clipKey && window.STUDIO_VOICE_CLIPS && window.STUDIO_VOICE_CLIPS.has(clipKey)) {
            window.FarmSound.playVoiceClip(clipKey, dictSpeech, null, { userInitiated: true });
          } else {
            window.FarmSound.speak(dictSpeech, null, { userInitiated: true });
          }
        } else {
          const strokeSpeech = `${target.char}，${target.word}，${target.word}的${target.char}`;
          if (clipKey && window.STUDIO_VOICE_CLIPS && window.STUDIO_VOICE_CLIPS.has(clipKey)) {
            window.FarmSound.playVoiceClip(clipKey, strokeSpeech, null, { userInitiated: true });
          } else {
            window.FarmSound.speak(strokeSpeech, null, { userInitiated: true });
          }
        }
      });
    }

    if (els.btnShopSpeak) {
      els.btnShopSpeak.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        const qc = state.activeQuizChar;
        if (els.stageZhuyinWords && els.stageZhuyinWords.classList.contains('active') && qc) {
          const wordsStr = (state.activeZwOptionWords || []).join('、');
          window.FarmSound.speak(`${wordsStr}，這三個詞哪一個有${qc.char}？點詞語旁邊的小喇叭可以聽喔！`, null, { userInitiated: true });
        } else if (els.stageZhuyin && els.stageZhuyin.classList.contains('active')) {
          window.FarmSound.playVoiceClip('quiz-zhuyin', '請看畫面上的國字和詞語，選出正確的注音喔！', null, { userInitiated: true });
        } else {
          const wordHint = qc && qc.word ? `詞語是${qc.word}。` : '';
          window.FarmSound.playVoiceClip('quiz-radical', `請問這個國字是什麼部首呢？${wordHint}`, null, { userInitiated: true });
        }
      });
    }

    if (els.btnDecorUnequipMode) {
      els.btnDecorUnequipMode.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        clearVoiceGuide();
        window.FarmSound.strokeOk();
        const nextVal = !state.decorUnequipMode;
        clearCareSelections();
        state.decorUnequipMode = nextVal;
        renderFarm();
      });
    }

    const syncSoundButton = (on) => {
      if (!els.btnToggleSound) return;
      els.btnToggleSound.textContent = on ? '🔔 互動音效：開' : '🔕 互動音效：關';
      els.btnToggleSound.classList.toggle('is-muted', !on);
    };
    syncSoundButton(window.FarmSound.isEnabled());

    if (els.btnToggleSound) {
      els.btnToggleSound.addEventListener('click', () => {
        const on = window.FarmSound.toggle();
        syncSoundButton(on);
      });
    }

    if (els.btnResetFarm) {
      els.btnResetFarm.addEventListener('click', () => {
        closeGlobalMenu();
        const lesson = getLesson();
        if (confirm(`確定要清空「第 ${lesson.num} 課・${lesson.worldName}」的動物與飼料紀錄嗎？`)) {
          window.FarmStorage.clearLesson(lesson.id);
          clearCareSelections();
          state.lastTestedChar = null;
          delete state.reviewQueues[lesson.id];
          clearVoiceGuide();
          renderFarm();
        }
      });
    }

    if (els.btnReplayDemoBox) {
      els.btnReplayDemoBox.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        if (state.demoWriter && typeof state.demoWriter.loopCharacterAnimation === 'function') {
          try {
            if (typeof state.demoWriter.pauseAnimation === 'function') state.demoWriter.pauseAnimation();
            state.demoWriter.loopCharacterAnimation();
          } catch (_) {}
        }
      });
    }

    document.querySelectorAll('[data-back]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.writeSessionId += 1;
        state.quizSessionId += 1;
        window.FarmSound.stopSpeak();
        if (state.writer) {
          try { state.writer.cancelQuiz(); } catch (_) {}
        }
        cleanupDemoWriter();
        const dest = btn.getAttribute('data-back');
        if (dest === 'farm') {
          state.farmSingleFocus = false;
      setFarmSubView('care');
          renderFarm();
        }
        showScreen(dest);
      });
    });

    els.btnRetryWrite.addEventListener('click', () => {
      startDemoThenWrite({ keepSymbolIndex: true, forceDemo: state.writeMode !== 'feed' });
    });

    els.btnChangeChar.addEventListener('click', () => {
      els.modalFail.classList.add('hidden');
      const lesson = getLesson();
      state.selectedChar = state.writeMode === 'feed'
        ? pickNextFeedChar(lesson)
        : (state.writeMode === 'adopt-dictation'
          ? drawRandomFromDeck('dictation', state.lastTestedChar)
          : pickNextCharacter(lesson));
      startDemoThenWrite();
    });

    if (els.btnStrokeRandomNext) {
      els.btnStrokeRandomNext.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const nextChar = drawRandomFromDeck('feed', state.selectedChar ? state.selectedChar.char : state.lastTestedChar);
        if (!nextChar) return;
        const grade = getGrade();
        const targetLesson = (grade && grade.lessons || []).find((l) => l.id === nextChar._lessonId) || getLesson();
        const nextFeed = pickSurpriseFeed(targetLesson) || state.writingFeed || (targetLesson.feeds && targetLesson.feeds[0]);
        startWriteForFeed(nextFeed, nextChar);
      });
    }

    if (els.btnStrokePickerToggle && els.strokeCharPickerBar) {
      els.btnStrokePickerToggle.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const expanded = els.strokeCharPickerBar.classList.toggle('is-expanded');
        els.btnStrokePickerToggle.textContent = expanded ? '🔼 收合選單' : '📂 展開全部生字';
      });
    }

    if (els.feedDockCard) {
      els.feedDockCard.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        clearVoiceGuide();
        window.FarmSound.strokeOk();
        const lesson = getLesson();
        const surpriseFeed = pickSurpriseFeed(lesson);
        startWriteForFeed(surpriseFeed);
      });
    }

    if (els.animalDockCard) {
      els.animalDockCard.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        clearVoiceGuide();
        window.FarmSound.strokeOk();
        const lesson = getLesson();
        const surpriseAnimal = pickSurpriseAnimal(lesson);
        if (!surpriseAnimal) return;
        startAdoptDictation(surpriseAnimal, pickSurpriseFeed(lesson));
      });
    }

    if (els.btnWriteNextFeed) {
      els.btnWriteNextFeed.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        els.modalAdopted.classList.add('hidden');
        const lesson = getLesson();
        if (state.writeMode === 'adopt-dictation') {
          startAdoptDictation(pickSurpriseAnimal(lesson), pickSurpriseFeed(lesson));
          return;
        }
        const nextFeed = pickSurpriseFeed(lesson) || state.writingFeed || (lesson.feeds && lesson.feeds[0]);
        startWriteForFeed(nextFeed);
      });
    }

    els.btnGoFarmAfterAdopt.addEventListener('click', () => {
      window.FarmSound.unlockVoice();
      els.modalAdopted.classList.add('hidden');
      cleanupDemoWriter();
      setFarmSubView('care');
      renderFarm();
      showScreen('farm');
    });

    const btnAdoptedCloseX = document.getElementById('btn-adopted-close-x');
    if (btnAdoptedCloseX && els.modalAdopted) {
      btnAdoptedCloseX.addEventListener('click', () => {
        if (els.btnGoFarmAfterAdopt) els.btnGoFarmAfterAdopt.click();
        else els.modalAdopted.classList.add('hidden');
      });
    }
    if (els.modalAdopted) {
      els.modalAdopted.addEventListener('click', (e) => {
        if (e.target === els.modalAdopted) {
          if (els.btnGoFarmAfterAdopt) els.btnGoFarmAfterAdopt.click();
          else els.modalAdopted.classList.add('hidden');
        }
      });
    }

    const btnFailCloseX = document.getElementById('btn-fail-close-x');
    if (btnFailCloseX && els.modalFail) {
      btnFailCloseX.addEventListener('click', () => {
        if (els.btnRetryWrite) els.btnRetryWrite.click();
        else els.modalFail.classList.add('hidden');
      });
    }
    if (els.modalFail) {
      els.modalFail.addEventListener('click', (e) => {
        if (e.target === els.modalFail) {
          if (els.btnRetryWrite) els.btnRetryWrite.click();
          else els.modalFail.classList.add('hidden');
        }
      });
    }

    const btnFlowGateCloseX = document.getElementById('btn-flow-gate-close-x');
    if (btnFlowGateCloseX && els.modalFlowGate) {
      btnFlowGateCloseX.addEventListener('click', () => {
        if (els.btnFlowGateClose) els.btnFlowGateClose.click();
        else els.modalFlowGate.classList.add('hidden');
      });
    }
    if (els.modalFlowGate) {
      els.modalFlowGate.addEventListener('click', (e) => {
        if (e.target === els.modalFlowGate) {
          if (els.btnFlowGateClose) els.btnFlowGateClose.click();
          else els.modalFlowGate.classList.add('hidden');
        }
      });
    }

    els.btnBackToFarmFeed.addEventListener('click', () => {
      setFarmSubView('care');
      renderFarm();
      showScreen('farm');
    });

    els.btnBuyMore.addEventListener('click', () => {
      openShopCatalog();
    });
  }

  window.FarmAppSync = {
    selectLessonByNum(num) {
      const grade = getGrade();
      const target = (grade.lessons || []).find((l) => l.num === Number(num));
      if (!target) return;
      state.currentLessonId = target.id;
      state.portalLessonChosen = true;
      state.portalLessonId = target.id;
      state.portalLessonNums = [Number(target.num)];
      clearCareSelections();
      state.lastTestedChar = null;
      window.FarmStorage.setGradeLesson(state.currentGradeId, target.id);
      const inAlch = isAlchemyActive();
      renderLessonSelect(inAlch);
      renderHeaderAndBg(inAlch);
    },
    refreshHeader() {
      const inAlch = isAlchemyActive();
      renderLessonSelect(inAlch);
      renderHeaderAndBg(inAlch);
    },
    refreshTopStepper() {
      syncAdventureStepper();
    },
    openBookMode(bookId, mode = 'farm') {
      return enterGrade(bookId, mode);
    },
    openBattle() {
      return enterGrade(state.currentGradeId, 'battle');
    },
    openAlchemy(arg) {
      const opts = (arg && typeof arg === 'object')
        ? { lessonNum: getLesson().num, ...arg }
        : (typeof arg === 'number' ? { lessonNum: arg } : { playWelcome: true, lessonNum: getLesson().num });
      window.__pendingAlchemyOpts = opts;
      return enterGrade(state.currentGradeId, 'alchemy').then(() => {
        if (arg && typeof arg === 'number' && window.AlchemyGame) {
          window.AlchemyGame.setLesson(arg);
        }
      });
    },
    openFarm(subView = 'care') {
      setFarmSubView(subView);
      renderFarm();
      showScreen('farm');
    },
    openFarmCareToWrite() {
      openFarmCareToWrite();
    },
    getAdoptBatchInfo() {
      return getAdoptBatchInfo(getLesson());
    },
    spinCareGacha() {
      const lesson = getLesson();
      const res = window.FarmStorage.spinCareGacha(lesson.id);
      renderFarm();
      return res;
    },
    getCurrentBookId() {
      return state.currentGradeId;
    },
    getCurrentLessonId() {
      return state.currentLessonId;
    },
    getCurrentLesson() {
      return getLesson();
    },
    getCurrentLessonGate() {
      return getCurrentLessonGate();
    },
    isParentBypass() {
      return Boolean(state.parentBypass);
    },
    setParentBypass(val) {
      state.parentBypass = Boolean(val);
      syncAdventureStepper();
    },
    showFlowGateModal(options) {
      showFlowGateModal(options);
    },
    closeFlowGateModal() {
      closeFlowGateModal();
    },
    startWriteForFeed(feedIdOrObj) {
      const lesson = getLesson();
      const feed = typeof feedIdOrObj === 'string'
        ? (lesson.feeds || []).find((f) => f.id === feedIdOrObj) || (lesson.feeds && lesson.feeds[0])
        : feedIdOrObj;
      if (feed) startWriteForFeed(feed);
    },
    openFeedQuiz(feedId, forcedChar) {
      const lesson = getLesson();
      const feed = (lesson.feeds || []).find((f) => f.id === feedId) || (lesson.feeds && lesson.feeds[0]);
      if (!feed) return;
      showScreen('shop');
      startBuyFeedQuiz(feed, forcedChar);
    },
    openLessonVocab() {
      const lesson = getLesson();
      const grade = getGrade();
      const save = window.FarmStorage.getLessonState(lesson.id);
      if (window.VocabStudy && typeof window.VocabStudy.open === 'function') {
        window.VocabStudy.open({
          lesson,
          grade,
          masteredChars: save.masteredChars || []
        });
      }
    }
  };

  function renderProfilePills() {
    if (!window.FarmStorage || typeof window.FarmStorage.getActiveProfile !== 'function') return;
    const prof = window.FarmStorage.getActiveProfile();
    const av = window.FarmStorage.getAvatarMeta ? window.FarmStorage.getAvatarMeta(prof.avatarId) : { src: './images/avatars/avatar-neutral-1.png?v=59', alt: '角色頭像' };
    const homeMenuAv = document.getElementById('home-menu-avatar');
    const topMenuAv = document.getElementById('top-menu-avatar');
    const homeAv = document.getElementById('home-profile-avatar');
    const homeName = document.getElementById('home-profile-name');
    const topAv = document.getElementById('top-profile-avatar');
    const topName = document.getElementById('top-profile-name');
    if (homeMenuAv) { homeMenuAv.src = av.src; homeMenuAv.alt = av.alt; }
    if (topMenuAv) { topMenuAv.src = av.src; topMenuAv.alt = av.alt; }
    if (homeAv) { homeAv.src = av.src; homeAv.alt = av.alt; }
    if (homeName) homeName.textContent = prof.name || '小冒險家';
    if (topAv) { topAv.src = av.src; topAv.alt = av.alt; }
    if (topName) topName.textContent = prof.name || '小冒險家';
    if (window.AlchemyGame && typeof window.AlchemyGame.refreshProfileAvatar === 'function') {
      window.AlchemyGame.refreshProfileAvatar();
    }
  }

  let activeMenuTrigger = null;
  function closeGlobalMenu() {
    const pop = document.getElementById('global-menu-popover');
    if (pop) pop.classList.add('hidden');
    ['btn-home-menu', 'btn-top-menu'].forEach((id) => {
      const b = document.getElementById(id);
      if (b) b.setAttribute('aria-expanded', 'false');
    });
    activeMenuTrigger = null;
  }

  function openGlobalMenu(anchorBtn) {
    const pop = document.getElementById('global-menu-popover');
    if (!pop || !anchorBtn) return;
    const rect = anchorBtn.getBoundingClientRect();
    const topPos = Math.min(Math.max(8, Math.round(rect.bottom + 8)), Math.max(8, window.innerHeight - 360));
    const rightPos = Math.max(10, Math.round(window.innerWidth - rect.right));
    pop.style.top = `${topPos}px`;
    pop.style.right = `${rightPos}px`;
    pop.classList.remove('hidden');
    anchorBtn.setAttribute('aria-expanded', 'true');
    activeMenuTrigger = anchorBtn;
  }

  function toggleGlobalMenu(anchorBtn) {
    const pop = document.getElementById('global-menu-popover');
    if (!pop || !anchorBtn) return;
    const isOpen = !pop.classList.contains('hidden');
    if (isOpen && activeMenuTrigger === anchorBtn) {
      closeGlobalMenu();
    } else {
      closeGlobalMenu();
      openGlobalMenu(anchorBtn);
    }
  }

  let profileDraft = { editAvatarId: 'neutral-1', newAvatarId: 'neutral-1' };

  function renderAvatarChoicesGrid(containerEl, selectedId, onPick) {
    if (!containerEl || !window.FarmStorage || !Array.isArray(window.FarmStorage.AVATAR_CATALOG)) return;
    containerEl.innerHTML = '';
    window.FarmStorage.AVATAR_CATALOG.forEach((av) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `profile-avatar-choice ${av.id === selectedId ? 'selected' : ''}`.trim();
      btn.dataset.avatarId = av.id;
      btn.title = av.alt;
      btn.setAttribute('aria-pressed', String(av.id === selectedId));
      btn.innerHTML = `<img src="${av.src}" alt="${av.alt}">`;
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        onPick(av.id);
      });
      containerEl.appendChild(btn);
    });
  }

  function renderProfileModalContents() {
    if (!window.FarmStorage || typeof window.FarmStorage.getProfiles !== 'function') return;
    const meta = window.FarmStorage.getProfiles();
    const active = window.FarmStorage.getActiveProfile();
    const editNameInput = document.getElementById('profile-edit-name');
    const editAvatarsEl = document.getElementById('profile-edit-avatars');
    const listGridEl = document.getElementById('profile-list-grid');
    const newAvatarsEl = document.getElementById('profile-new-avatars');

    if (editNameInput && document.activeElement !== editNameInput) {
      editNameInput.value = active.name || '小冒險家';
    }
    if (!profileDraft.editAvatarId) profileDraft.editAvatarId = active.avatarId;
    const renderEditGrid = (aid) => {
      profileDraft.editAvatarId = aid;
      renderAvatarChoicesGrid(editAvatarsEl, profileDraft.editAvatarId, renderEditGrid);
    };
    renderEditGrid(profileDraft.editAvatarId);

    if (newAvatarsEl) {
      const renderNewGrid = (aid) => {
        profileDraft.newAvatarId = aid;
        renderAvatarChoicesGrid(newAvatarsEl, profileDraft.newAvatarId, renderNewGrid);
      };
      renderNewGrid(profileDraft.newAvatarId);
    }

    if (listGridEl) {
      listGridEl.innerHTML = '';
      meta.profiles.forEach((p) => {
        const av = window.FarmStorage.getAvatarMeta(p.avatarId);
        const isAct = p.id === meta.activeId;
        const row = document.createElement('div');
        row.className = `profile-roster-card ${isAct ? 'is-active' : ''}`.trim();
        row.dataset.profileId = p.id;
        row.innerHTML = `
          <img class="profile-roster-avatar" src="${av.src}" alt="${av.alt}">
          <div class="profile-roster-info">
            <div class="profile-roster-name">${p.name}${isAct ? ' <span class="profile-active-tag">目前使用中</span>' : ''}</div>
            <div class="profile-roster-time">上次存檔：${new Date(p.lastSavedAt || p.createdAt).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
          <div class="profile-roster-actions">
            ${isAct ? '' : '<button type="button" class="profile-switch-btn">切換</button>'}
            ${meta.profiles.length > 1 ? '<button type="button" class="profile-delete-btn" title="刪除此角色">🗑️</button>' : ''}
          </div>
        `;
        const switchBtn = row.querySelector('.profile-switch-btn');
        if (switchBtn) {
          switchBtn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            window.FarmSound.success();
            window.FarmStorage.switchProfile(p.id);
            applyProfileSwitch();
            const m = document.getElementById('modal-profiles');
            if (m) m.classList.add('hidden');
          });
        }
        const delBtn = row.querySelector('.profile-delete-btn');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            if (!confirm(`確定要刪除角色「${p.name}」的存檔嗎？`)) return;
            window.FarmStorage.deleteProfile(p.id);
            profileDraft.editAvatarId = window.FarmStorage.getActiveProfile().avatarId;
            applyProfileSwitch();
            renderProfileModalContents();
          });
        }
        listGridEl.appendChild(row);
      });
    }
  }

  function openProfileModal() {
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    const active = window.FarmStorage.getActiveProfile();
    profileDraft.editAvatarId = active.avatarId;
    profileDraft.newAvatarId = window.FarmStorage.pickRandomNeutralAvatarId();
    const newNameInput = document.getElementById('profile-new-name');
    if (newNameInput) newNameInput.value = '';
    const editNameInput = document.getElementById('profile-edit-name');
    if (editNameInput) editNameInput.value = active.name || '小冒險家';
    renderProfileModalContents();
    const modal = document.getElementById('modal-profiles');
    if (modal) modal.classList.remove('hidden');
  }

  function applyProfileSwitch() {
    window.FarmSound.stopSpeak();
    if (window.AlchemyGame && typeof window.AlchemyGame.stop === 'function') window.AlchemyGame.stop();
    if (window.PetBattle && typeof window.PetBattle.stop === 'function') window.PetBattle.stop();
    if (window.VocabStudy && typeof window.VocabStudy.close === 'function') window.VocabStudy.close();
    state.parentBypass = false;
    clearCareSelections();
    const savedProfPortal = window.FarmStorage.getPortalSelection ? window.FarmStorage.getPortalSelection() : null;
    const bid = (savedProfPortal && savedProfPortal.bookId) || (window.FarmStorage.getCurrentBookId ? window.FarmStorage.getCurrentBookId() : 'kangxuan-g4-s1');
    const bMeta = catalog ? catalog.getBookMeta(bid) : { publisherId: 'kangxuan', gradeNum: 4, semester: 1 };
    state.currentGradeId = bid;
    state.portalPub = (bMeta && bMeta.publisherId) || 'kangxuan';
    state.portalGradeNum = (bMeta && Number(bMeta.gradeNum)) || 4;
    state.portalSem = (bMeta && Number(bMeta.semester)) || 1;
    state.portalLessonChosen = Boolean(savedProfPortal && (savedProfPortal.lessonId || (Array.isArray(savedProfPortal.lessonNums) && savedProfPortal.lessonNums.length > 0)));
    state.portalLessonId = (savedProfPortal && savedProfPortal.lessonId) || null;
    state.portalLessonNums = (savedProfPortal && Array.isArray(savedProfPortal.lessonNums) && savedProfPortal.lessonNums.length > 0)
      ? savedProfPortal.lessonNums.slice()
      : (window.FarmStorage.getSelectedLessonNums ? (window.FarmStorage.getSelectedLessonNums(bid) || []) : []);
    const gObj = grades[state.currentGradeId] || grades.g4;
    state.currentLessonId = window.FarmStorage.getGradeLessonId(state.currentGradeId, gObj ? gObj.defaultLessonId : 'l7');
    renderProfilePills();
    renderGradeSelect();
    showScreen('grade');
  }

  function handleManualSave() {
    window.FarmSound.unlockVoice();
    window.FarmSound.success();
    const res = window.FarmStorage.manualSave();
    renderProfilePills();
    const modal = document.getElementById('modal-save-game');
    const statusEl = document.getElementById('save-modal-status');
    const timeEl = document.getElementById('save-modal-time');
    const sumEl = document.getElementById('save-modal-summary');
    const alch = window.FarmStorage.getAlchemyState(state.currentGradeId);
    const dex = window.FarmStorage.getMonsterDex ? window.FarmStorage.getMonsterDex() : {};
    if (statusEl) statusEl.textContent = `✅ 已為「${res.profileName}」安全儲存所有冒險進度！`;
    if (timeEl) timeEl.textContent = `存檔時間：${new Date(res.savedAt).toLocaleString('zh-TW')}`;
    if (sumEl) {
      const petCount = Object.keys((alch && alch.pets) || {}).length;
      const dexCount = Object.keys(dex || {}).length;
      sumEl.textContent = `🐾 目前擁有魔法寵物 ${petCount} 隻 ・ 📖 怪獸圖鑑 ${dexCount}/100`;
    }
    if (modal) modal.classList.remove('hidden');
  }

  function handleExportBackup() {
    const json = window.FarmStorage.exportBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `魔法寵物樂園備份_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openExitModal() {
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    const res = window.FarmStorage.manualSave();
    const descEl = document.getElementById('exit-modal-desc');
    if (descEl) {
      descEl.textContent = `系統已自動將「${res.profileName}」的生字、動物樂園、魔法寵物與怪獸圖鑑全部存好，可以安心休息喔！`;
    }
    const modal = document.getElementById('modal-exit-game');
    if (modal) modal.classList.remove('hidden');
  }

  function confirmExitGame() {
    const res = window.FarmStorage.manualSave();
    const prof = window.FarmStorage.getActiveProfile();
    const av = window.FarmStorage.getAvatarMeta(prof.avatarId);
    window.FarmSound.stopSpeak();
    if (window.AlchemyGame && typeof window.AlchemyGame.stop === 'function') window.AlchemyGame.stop();
    if (window.PetBattle && typeof window.PetBattle.stop === 'function') window.PetBattle.stop();
    const exitModal = document.getElementById('modal-exit-game');
    if (exitModal) exitModal.classList.add('hidden');
    const cover = document.getElementById('exit-goodbye-screen');
    const avEl = document.getElementById('exit-goodbye-avatar');
    const titleEl = document.getElementById('exit-goodbye-title');
    if (avEl) { avEl.src = av.src; avEl.alt = av.alt; }
    if (titleEl) titleEl.textContent = `🌙 晚安！已為「${res.profileName}」安全存好所有冒險進度`;
    if (cover) cover.classList.remove('hidden');
  }

  if (window.AlchemyGame && typeof window.AlchemyGame.init === 'function') {
    window.AlchemyGame.init();
  }
  if (window.PetBattle && typeof window.PetBattle.init === 'function') {
    window.PetBattle.init();
  }
  bindEvents();

  // Bind Multi-Child Profile Switcher, Manual Save/Backup, and Exit Game buttons
  const bindById = (id, ev, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(ev, fn);
  };
  bindById('btn-home-voice-guide', 'click', () => runGlobalVoiceGuide(true));
  bindById('btn-arena-voice-guide', 'click', () => runGlobalVoiceGuide(true));
  bindById('btn-close-voice-caption', 'click', () => {
    window.FarmSound.stopSpeak();
    hideGlobalVoiceCaption();
  });

  bindById('btn-home-menu', 'click', (e) => {
    e.stopPropagation();
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    toggleGlobalMenu(e.currentTarget);
  });
  bindById('btn-top-menu', 'click', (e) => {
    e.stopPropagation();
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    toggleGlobalMenu(e.currentTarget);
  });
  bindById('btn-global-menu-close', 'click', closeGlobalMenu);
  document.addEventListener('click', (e) => {
    const pop = document.getElementById('global-menu-popover');
    if (!pop || pop.classList.contains('hidden')) return;
    if (pop.contains(e.target)) return;
    const hBtn = document.getElementById('btn-home-menu');
    const tBtn = document.getElementById('btn-top-menu');
    if ((hBtn && hBtn.contains(e.target)) || (tBtn && tBtn.contains(e.target))) return;
    closeGlobalMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeGlobalMenu();
  });

  bindById('btn-home-profile', 'click', () => { closeGlobalMenu(); openProfileModal(); });
  bindById('btn-top-profile', 'click', () => { closeGlobalMenu(); openProfileModal(); });
  const closeProfileModal = () => {
    const m = document.getElementById('modal-profiles');
    if (m) m.classList.add('hidden');
  };
  bindById('btn-profile-close', 'click', closeProfileModal);
  const profileModalEl = document.getElementById('modal-profiles');
  if (profileModalEl) {
    profileModalEl.addEventListener('click', (e) => {
      if (e.target === profileModalEl) closeProfileModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && profileModalEl && !profileModalEl.classList.contains('hidden')) {
      closeProfileModal();
    }
  });
  bindById('btn-profile-save-edit', 'click', () => {
    const active = window.FarmStorage.getActiveProfile();
    const nameInput = document.getElementById('profile-edit-name');
    const updated = window.FarmStorage.updateProfile(active.id, {
      name: nameInput ? nameInput.value : active.name,
      avatarId: profileDraft.editAvatarId
    });
    if (updated) {
      window.FarmSound.success();
      renderProfilePills();
      renderProfileModalContents();
    }
  });
  bindById('btn-profile-create', 'click', () => {
    const newNameInput = document.getElementById('profile-new-name');
    window.FarmStorage.createProfile({
      name: newNameInput ? newNameInput.value : '',
      avatarId: profileDraft.newAvatarId,
      autoSwitch: true
    });
    window.FarmSound.success();
    applyProfileSwitch();
    const m = document.getElementById('modal-profiles');
    if (m) m.classList.add('hidden');
  });

  bindById('btn-home-save', 'click', () => { closeGlobalMenu(); handleManualSave(); });
  bindById('btn-top-save', 'click', () => { closeGlobalMenu(); handleManualSave(); });
  const closeSaveModal = () => {
    window.FarmSound.stopSpeak();
    const m = document.getElementById('modal-save-game');
    if (m) m.classList.add('hidden');
  };
  bindById('btn-save-close', 'click', closeSaveModal);
  bindById('btn-save-close-x', 'click', closeSaveModal);
  bindById('modal-save-game', 'click', (e) => {
    if (e.target && e.target.id === 'modal-save-game') closeSaveModal();
  });
  bindById('btn-save-export', 'click', handleExportBackup);
  bindById('btn-save-import', 'click', () => {
    const inp = document.getElementById('input-save-import');
    if (inp) inp.click();
  });
  bindById('input-save-import', 'change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = window.FarmStorage.importBackupJson(String(reader.result || ''));
      if (res.ok) {
        window.FarmSound.success();
        applyProfileSwitch();
        const m = document.getElementById('modal-save-game');
        if (m) m.classList.add('hidden');
        alert(`✅ 成功還原 ${res.profileCount} 位角色的冒險存檔！`);
      } else {
        alert(res.error || '還原失敗');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  bindById('btn-select-lesson-alert-ok', 'click', () => {
    const m = document.getElementById('modal-select-lesson-alert');
    if (m) m.classList.add('hidden');
    const pickerEl = els.portalLessonPicker || els.portalRangeFrom;
    if (pickerEl) {
      pickerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      pickerEl.classList.remove('pulse-remind');
      void pickerEl.offsetWidth;
      pickerEl.classList.add('pulse-remind');
      setTimeout(() => pickerEl && pickerEl.classList.remove('pulse-remind'), 1200);
    }
  });
  bindById('btn-home-exit', 'click', () => { closeGlobalMenu(); openExitModal(); });
  bindById('btn-top-exit', 'click', () => { closeGlobalMenu(); openExitModal(); });
  bindById('btn-exit-confirm', 'click', confirmExitGame);
  bindById('btn-exit-home', 'click', () => {
    const m = document.getElementById('modal-exit-game');
    if (m) m.classList.add('hidden');
    window.FarmStorage.manualSave();
    const bMeta = catalog ? catalog.getBookMeta(state.currentGradeId) : null;
    if (bMeta) {
      state.portalPub = bMeta.publisherId || state.portalPub;
      state.portalGradeNum = Number(bMeta.gradeNum) || state.portalGradeNum;
      state.portalSem = Number(bMeta.semester) || state.portalSem;
    }
    const savedNums = window.FarmStorage.getSelectedLessonNums
      ? window.FarmStorage.getSelectedLessonNums(state.currentGradeId)
      : null;
    const remembered = state.currentLessonId || (window.FarmStorage.getChosenLessonForBook
      ? window.FarmStorage.getChosenLessonForBook(state.currentGradeId)
      : null);
    state.portalLessonNums = Array.isArray(savedNums) ? savedNums.slice() : [];
    state.portalLessonChosen = Boolean(remembered || state.portalLessonNums.length > 0);
    state.portalLessonId = remembered || null;
    renderGradeSelect();
    showScreen('grade');
  });
  bindById('btn-exit-cancel', 'click', () => {
    const m = document.getElementById('modal-exit-game');
    if (m) m.classList.add('hidden');
  });
  bindById('btn-exit-resume', 'click', () => {
    const c = document.getElementById('exit-goodbye-screen');
    if (c) c.classList.add('hidden');
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    renderProfilePills();
    renderGradeSelect();
  });

  // ================= MAGIC PET COLLECTION DEX MODAL (1-6 GRADES & EVOLUTIONS) =================
  let petDexGradeFilter = 'all';

  function renderPetDexModal() {
    const modal = document.getElementById('modal-pet-dex');
    const grid = document.getElementById('pet-dex-grid');
    const progPill = document.getElementById('pet-dex-progress-pill');
    const tabsWrap = document.getElementById('pet-dex-grade-tabs');
    if (!modal || !grid) return;
    const SVG = window.AlchemySVG;
    const allPets = (SVG && Array.isArray(SVG.PETS)) ? SVG.PETS : [];
    const ownedInfo = (window.FarmStorage && typeof window.FarmStorage.getAllOwnedPets === 'function')
      ? window.FarmStorage.getAllOwnedPets()
      : { pets: {}, activePetId: null };
    const alchNow = (window.FarmStorage && typeof window.FarmStorage.getAlchemyState === 'function')
      ? window.FarmStorage.getAlchemyState(state.currentGradeId)
      : null;
    const ownedMap = ownedInfo.pets || {};
    const activeId = (alchNow && alchNow.activePetId) || ownedInfo.activePetId || null;
    const ownedCnt = allPets.filter((p) => Boolean(ownedMap[p.id])).length;

    if (progPill) {
      progPill.textContent = `✨ 已收集 ${ownedCnt} / ${allPets.length} 隻（跨年級通用）`;
    }
    if (tabsWrap) {
      tabsWrap.querySelectorAll('.pet-dex-grade-tab').forEach((btn) => {
        const gVal = btn.dataset.petGrade || 'all';
        btn.classList.toggle('active', gVal === String(petDexGradeFilter));
      });
    }

    const currentGrade = (SVG && typeof SVG.getGradeNumFromBookId === 'function')
      ? SVG.getGradeNumFromBookId(state.currentGradeId)
      : 2;
    const previewGrade = petDexGradeFilter === 'all'
      ? currentGrade
      : Math.max(1, Math.min(6, Number(petDexGradeFilter) || currentGrade));
    const visiblePets = allPets;

    grid.innerHTML = '';
    visiblePets.forEach((p) => {
      const owned = ownedMap[p.id] || null;
      const lvInfo = window.FarmStorage && window.FarmStorage.getPetLevelInfo
        ? window.FarmStorage.getPetLevelInfo((owned && owned.exp) || 0)
        : { level: (owned && owned.level) || 1 };
      const curLv = owned ? lvInfo.level : 1;
      const evo = (SVG && typeof SVG.getPetEvolutionByGrade === 'function')
        ? SVG.getPetEvolutionByGrade(p.id, previewGrade)
        : { current: { name: p.name, title: '幼年', img: `./images/pets/${p.id}.png?v=40` }, allStages: [{ stage: 1, minLv: 1, name: p.name }] };
      const isFuturePreview = previewGrade > currentGrade;
      const theme = (SVG && SVG.GRADE_PET_THEMES) ? SVG.GRADE_PET_THEMES[previewGrade] : null;
      const card = document.createElement('div');
      card.className = `pet-dex-card ${owned ? 'is-owned' : ''}`.trim();
      const evoHtml = (evo.allStages || []).map((st) => {
        const unlockedStage = st.stage <= currentGrade;
        const isCurrentStage = st.stage === previewGrade;
        const stepCls = `${unlockedStage ? 'reached' : 'is-future-stage'} ${isCurrentStage ? 'is-current' : ''}`.trim();
        return `
          <div class="pet-evo-step ${stepCls}" title="${st.stage}年級：${unlockedStage ? st.name : '未解鎖進化'}">
            <img class="pet-evo-step-img" src="${st.img}" loading="lazy" alt="${unlockedStage ? st.name : '未進化'}">
            <span class="pet-evo-lv">${st.stage}年級</span>
            <span class="pet-evo-name">${unlockedStage ? st.name : '???'}</span>
          </div>
        `;
      }).join('');

      const isActive = Boolean(owned && p.id === activeId);
      const displayName = isFuturePreview ? `${previewGrade}年級・未知進化` : evo.current.name;
      const lessonTag = p.unlockLesson ? `第 ${p.unlockLesson} 課專屬` : '里程碑夥伴';
      card.innerHTML = `
        <div class="pet-dex-card-head">
          <span class="pet-dex-grade-pill">${lessonTag}・${previewGrade}年級型態</span>
          <span class="pet-dex-owned-pill ${owned ? 'owned' : ''}">${isFuturePreview ? `🔒 升上 ${previewGrade} 年級進化` : (owned ? `✅ Lv.${curLv}${isActive ? ' 出戰中' : ''}` : '🌟 可前往收集')}</span>
        </div>
        <div class="pet-dex-card-body">
          <div class="pet-dex-art-box ${isFuturePreview ? 'is-future-stage' : ''}" style="background:${theme ? theme.bg : '#F8FAFC'}">
            <img src="${evo.current.img}" loading="lazy" alt="${displayName}">
          </div>
          <div class="pet-dex-info">
            <h3 class="pet-dex-name">${displayName} <small style="font-size:0.96rem;color:#475569;">(${p.element}系)</small></h3>
            <p class="pet-dex-desc">${p.desc || ''}</p>
            <div class="pet-dex-rule">🎯 獲得方式：${p.unlockRule || '參加魔法寵物養成試煉'}</div>
          </div>
        </div>
        <div class="pet-evo-track">${evoHtml}</div>
        <div class="pet-dex-card-actions">
          ${owned ? `<button type="button" class="pet-dex-action-btn ${isActive ? 'active-pet' : ''}" data-dex-equip="${p.id}">${isActive ? '⭐ 目前出戰夥伴' : '⭐ 設為出戰夥伴'}</button>` : ''}
          <button type="button" class="pet-dex-action-btn primary" data-dex-go-grade="${previewGrade}">🚀 去 ${previewGrade} 年級養成</button>
        </div>
      `;

      const equipBtn = card.querySelector('[data-dex-equip]');
      if (equipBtn) {
        equipBtn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          window.FarmStorage.setActiveMagicPet(state.currentGradeId, p.id);
          renderPetDexModal();
          syncAdventureStepper();
        });
      }
      const goBtn = card.querySelector('[data-dex-go-grade]');
      if (goBtn) {
        goBtn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          const gNum = Number(goBtn.dataset.dexGoGrade) || 4;
          modal.classList.add('hidden');
          state.portalGradeNum = gNum;
          const bookId = catalog
            ? catalog.makeBookId(state.portalPub, gNum, state.portalSem)
            : state.currentGradeId;
          enterGrade(bookId, 'alchemy');
        });
      }
      grid.appendChild(card);
    });
  }

  function openPetDexModal(defaultGrade = 'all') {
    const modal = document.getElementById('modal-pet-dex');
    if (!modal) return;
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    petDexGradeFilter = defaultGrade || 'all';
    renderPetDexModal();
    modal.classList.remove('hidden');
  }

  window.openPetDexModal = openPetDexModal;

  bindById('btn-open-pet-dex', 'click', () => openPetDexModal('all'));
  bindById('btn-alchemy-open-pet-dex', 'click', () => openPetDexModal('all'));
  bindById('btn-battle-open-pet-dex', 'click', () => openPetDexModal('all'));
  bindById('btn-pet-dex-close', 'click', () => {
    const modal = document.getElementById('modal-pet-dex');
    if (modal) modal.classList.add('hidden');
  });
  const petDexModalEl = document.getElementById('modal-pet-dex');
  if (petDexModalEl) {
    petDexModalEl.addEventListener('click', (e) => {
      if (e.target === petDexModalEl) petDexModalEl.classList.add('hidden');
    });
  }
  const petDexTabs = document.getElementById('pet-dex-grade-tabs');
  if (petDexTabs) {
    petDexTabs.querySelectorAll('.pet-dex-grade-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        petDexGradeFilter = btn.dataset.petGrade || 'all';
        renderPetDexModal();
      });
    });
  }

  // ================= FULL-PAGE SEAMLESS PANORAMIC ANIMAL TOWN MAP SUBVIEW =================
  function renderAnimalTownPage() {
    const mapEl = document.getElementById('town-giant-jigsaw-map');
    const titleEl = document.getElementById('town-page-title');
    const subEl = document.getElementById('town-page-subtitle');
    const statsEl = document.getElementById('town-page-stats');
    const previewBtn = document.getElementById('btn-town-preview-full');
    if (!mapEl || !window.TownJigsaw) return;

    const grade = getGrade();
    const lessons = [...((grade && grade.lessons) || [])].sort((a, b) => Number(a.num) - Number(b.num));
    const totalLessons = lessons.length || 12;
    const gradeNum = (grade && Number(grade.gradeNum)) || Number(state.portalGradeNum) || 4;
    const town = ANIMAL_TOWNS[gradeNum] || ANIMAL_TOWNS[4];
    const summary = getLitTownLessonsSummary(grade);

    if (titleEl) {
      titleEl.textContent = `${town.icon} ${grade.name || `${gradeNum}年級`}・${town.name}（連續全景長卷）`;
    }
    if (subEl) {
      subEl.textContent = `整座「${town.name}」畫卷切為連續 ${totalLessons} 課矩形風景！已點亮 ${summary.litCount} / ${summary.totalLessons} 課，點任一區即可前往該課照顧動物。`;
    }
    if (previewBtn) {
      previewBtn.textContent = state.townPreviewFull ? '🖼️ 回到點亮進度' : '👁️ 預覽完整大圖';
      previewBtn.classList.toggle('is-active', Boolean(state.townPreviewFull));
    }
    if (statsEl) {
      statsEl.innerHTML = `
        <span class="town-stat-pill">🖼️ 已點亮風景 <strong>${summary.litCount} / ${summary.totalLessons}</strong> 課</span>
        <span class="town-stat-pill">🐾 城鎮動物居民 <strong>${summary.totalAdopted}</strong> 隻</span>
        <span class="town-stat-pill">✍️ 本冊累計練寫 <strong>${summary.totalMastered}</strong> 字</span>
      `;
    }

    mapEl.innerHTML = '';
    const selectedSet = new Set(getSelectedLessons().map((l) => l.id));

    const boardEl = window.TownJigsaw.createFullTownMapElement({
      allLessons: lessons,
      gradeNum,
      townTiles: town.tiles,
      activeLessonId: state.currentLessonId,
      selectedSet,
      previewFull: Boolean(state.townPreviewFull),
      getLessonSave: (lid) => window.FarmStorage.getLessonState(lid),
      renderAnimalHtml: (aid, pose) => renderAnimalSVG(aid, pose || 'standing'),
      onSelectLesson: (les) => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.currentLessonId = les.id;
        state.farmSingleFocus = true;
        setFarmSubView('care');
        renderFarm();
      }
    });

    mapEl.appendChild(boardEl);
  }

  bindById('btn-farm-puzzle-toggle', 'click', () => {
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    state.farmSingleFocus = !state.farmSingleFocus;
    renderFarm();
  });
  bindById('btn-open-animal-town', 'click', () => {
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    setFarmSubView('town');
  });
  bindById('btn-town-back-farm', 'click', () => {
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    setFarmSubView('care');
  });
  function openTownFullPreviewModal() {
    const grade = getGrade();
    const lessons = [...((grade && grade.lessons) || [])].sort((a, b) => Number(a.num) - Number(b.num));
    const totalLessons = lessons.length || 12;
    const gradeNum = (grade && Number(grade.gradeNum)) || Number(state.portalGradeNum) || 4;
    const town = ANIMAL_TOWNS[gradeNum] || ANIMAL_TOWNS[4];
    const imgUrl = window.TownJigsaw && typeof window.TownJigsaw.getTownImageUrl === 'function'
      ? window.TownJigsaw.getTownImageUrl(gradeNum, totalLessons)
      : `./images/town/iso-mural-g${gradeNum}.jpg?v=97`;

    let modal = document.getElementById('town-full-preview-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'town-full-preview-modal';
      modal.className = 'modal-backdrop hidden town-full-preview-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'town-full-preview-title');
      modal.innerHTML = `
        <div class="modal-card town-full-preview-card">
          <div class="town-full-preview-head">
            <h2 id="town-full-preview-title" class="town-full-preview-title"></h2>
            <button type="button" id="btn-town-preview-modal-close" class="profile-close-x-btn" aria-label="關閉完整大圖預覽" title="關閉">✕</button>
          </div>
          <div class="town-full-preview-body">
            <img id="town-full-preview-img" class="town-full-preview-img" src="" alt="城鎮完整全景大圖">
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      const closeBtn = modal.querySelector('#btn-town-preview-modal-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          window.FarmSound.stopSpeak();
          modal.classList.add('hidden');
        });
      }
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          window.FarmSound.stopSpeak();
          modal.classList.add('hidden');
        }
      });
    }
    const titleEl = modal.querySelector('#town-full-preview-title');
    const imgEl = modal.querySelector('#town-full-preview-img');
    if (titleEl) {
      titleEl.textContent = `${town.icon} ${(grade && grade.name) || `${gradeNum}年級`}・${town.name}（完整全景大圖）`;
    }
    if (imgEl) {
      imgEl.src = imgUrl;
      imgEl.alt = `${town.name}完整全景大圖`;
    }
    modal.classList.remove('hidden');
  }

  bindById('btn-town-preview-full', 'click', () => {
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    openTownFullPreviewModal();
  });

  let lastTabletW = window.innerWidth;
  let lastTabletH = window.innerHeight;
  let tabletResizeTimer = null;
  function onTabletViewportChange() {
    clearTimeout(tabletResizeTimer);
    tabletResizeTimer = setTimeout(() => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      if (Math.abs(nw - lastTabletW) <= 60 && Math.abs(nh - lastTabletH) <= 60) return;
      lastTabletW = nw;
      lastTabletH = nh;
      if (els.screens.write && els.screens.write.classList.contains('active') && state.selectedChar) {
        state.writeSessionId += 1;
        runWriteSymbolStep(state.writeSessionId, { silent: true });
      }
    }, 250);
  }
  window.addEventListener('resize', onTabletViewportChange);
  window.addEventListener('orientationchange', onTabletViewportChange);

  function syncHomeCurriculumPill(bookMeta, gradeMeta, mastered, totalChars, adopted, ownedPets, catalogPets, explicitNums) {
    const pillText = document.getElementById('home-curriculum-pill-text');
    const statusText = document.getElementById('home-lobby-status-text');
    const petImg = document.getElementById('home-lobby-pet-img');
    const pubName = (bookMeta && bookMeta.publisherName) ? bookMeta.publisherName.replace(/版$/, '') : '康軒';
    const gShort = (gradeMeta && gradeMeta.shortName) ? gradeMeta.shortName : `${state.portalGradeNum}年級`;
    const semShort = state.portalSem === 1 ? '上' : '下';
    const nums = Array.isArray(explicitNums) && explicitNums.length > 0
      ? explicitNums.slice().sort((a, b) => a - b)
      : (Array.isArray(state.portalLessonNums) ? state.portalLessonNums.slice().sort((a, b) => a - b) : [1]);
    let scopeLabel = '第 1 課';
    if (nums.length >= 12) scopeLabel = `全部 ${nums.length} 課`;
    else if (nums.length === 1) scopeLabel = `第 ${nums[0]} 課`;
    else if (nums.length === 6 && nums[0] === 1 && nums[5] === 6) scopeLabel = '期中 1~6 課';
    else if (nums.length === 6 && nums[0] === 7 && nums[5] === 12) scopeLabel = '期末 7~12 課';
    else scopeLabel = `已選 ${nums.length} 課`;
    if (pillText) {
      pillText.textContent = `${pubName}・${gShort.replace('年級', '')}${semShort}・${scopeLabel}`;
    }
    if (statusText && mastered !== null && totalChars !== null) {
      statusText.textContent = `已學 ${mastered}/${totalChars} 字・動物 ${adopted || 0} 隻・寵物 ${ownedPets || 0}/${catalogPets || 12} 隻`;
    }
    if (petImg) {
      const g = Math.min(6, Math.max(1, Number(state.portalGradeNum) || 1));
      petImg.src = `./images/pets/cloudcat_g${g}.png?v=105`;
    }
  }

  function openCurriculumDrawer() {
    const backdrop = document.getElementById('portal-curriculum-backdrop');
    const trigger = document.getElementById('btn-home-curriculum-pill');
    if (backdrop) backdrop.classList.remove('hidden');
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
  }

  function closeCurriculumDrawer() {
    const backdrop = document.getElementById('portal-curriculum-backdrop');
    const trigger = document.getElementById('btn-home-curriculum-pill');
    if (backdrop) backdrop.classList.add('hidden');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  bindById('btn-home-curriculum-pill', 'click', () => {
    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    openCurriculumDrawer();
  });
  bindById('btn-curriculum-drawer-close', 'click', () => {
    window.FarmSound.strokeOk();
    closeCurriculumDrawer();
  });
  bindById('btn-curriculum-drawer-apply', 'click', () => {
    window.FarmSound.strokeOk();
    closeCurriculumDrawer();
  });
  bindById('portal-curriculum-backdrop', 'click', (e) => {
    if (e.target && e.target.id === 'portal-curriculum-backdrop') closeCurriculumDrawer();
  });

  bindById('btn-top-privacy', 'click', () => {
    if (typeof closeGlobalMenu === 'function') closeGlobalMenu();
    const m = document.getElementById('modal-privacy-info');
    if (m) m.classList.remove('hidden');
  });
  const closePrivacyModal = () => {
    const m = document.getElementById('modal-privacy-info');
    if (m) m.classList.add('hidden');
  };
  bindById('btn-privacy-close-x', 'click', closePrivacyModal);
  bindById('btn-privacy-close-ok', 'click', closePrivacyModal);
  bindById('modal-privacy-info', 'click', (e) => {
    if (e.target && e.target.id === 'modal-privacy-info') closePrivacyModal();
  });

  function handleAndroidBack() {
    const gm = document.getElementById('global-menu-popover');
    if (gm && !gm.classList.contains('hidden')) {
      if (typeof closeGlobalMenu === 'function') closeGlobalMenu();
      else gm.classList.add('hidden');
      return true;
    }

    const dexDetail = document.querySelector('.dex-detail-overlay');
    if (dexDetail && !dexDetail.classList.contains('hidden')) {
      const btn = dexDetail.querySelector('.dex-detail-close-x');
      if (btn) btn.click();
      else dexDetail.remove();
      return true;
    }

    const modalChecks = [
      ['portal-curriculum-backdrop', 'btn-curriculum-drawer-close'],
      ['town-full-preview-modal', 'btn-town-preview-modal-close'],
      ['moe-dict-modal-overlay', 'btn-moe-dict-close'],
      ['wizard-rank-overlay', 'btn-wizard-rank-close'],
      ['alchemy-complete-overlay', 'btn-complete-close'],
      ['fusion-gift-overlay', 'btn-fusion-gift-x'],
      ['modal-privacy-info', 'btn-privacy-close-x'],
      ['modal-pet-dex', 'btn-pet-dex-close'],
      ['modal-lesson-vocab', 'btn-vocab-close'],
      ['modal-gacha-radical', 'btn-gacha-radical-close'],
      ['modal-profiles', 'btn-profile-close'],
      ['modal-save-game', 'btn-save-close-x'],
      ['modal-exit-game', 'btn-exit-cancel'],
      ['modal-flow-gate', 'btn-flow-gate-close'],
      ['modal-select-lesson-alert', 'btn-select-lesson-alert-ok'],
      ['modal-fail', 'btn-retry-write'],
      ['modal-adopted', 'btn-go-farm-after-adopt']
    ];
    for (let i = 0; i < modalChecks.length; i += 1) {
      const [mid, bid] = modalChecks[i];
      const el = document.getElementById(mid);
      if (el && !el.classList.contains('hidden')) {
        const b = bid ? document.getElementById(bid) : null;
        if (b) b.click();
        else el.classList.add('hidden');
        return true;
      }
    }

    const active = typeof getActiveScreenName === 'function' ? getActiveScreenName() : 'grade';
    if (active === 'write' || active === 'shop' || active === 'blind') {
      window.FarmSound.stopSpeak();
      showScreen('farm');
      renderFarm();
      return true;
    }
    if (active === 'farm') {
      if (state.farmSubView === 'town') {
        setFarmSubView('care');
        return true;
      }
      window.FarmSound.stopSpeak();
      showScreen('grade');
      renderGradeSelect();
      return true;
    }
    if (active === 'alchemy') {
      const hub = document.getElementById('alchemy-hub');
      if (hub && hub.classList.contains('hidden')) {
        const backBtn = document.querySelector('#screen-alchemy .alchemy-stage:not(.hidden) [data-alchemy-back="hub"], #screen-alchemy .alchemy-stage:not(.hidden) #btn-pet-page-back');
        if (backBtn) {
          backBtn.click();
          return true;
        }
      }
      window.FarmSound.stopSpeak();
      showScreen('grade');
      renderGradeSelect();
      return true;
    }
    if (active === 'battle') {
      const arena = document.getElementById('battle-view-arena');
      if (arena && !arena.classList.contains('hidden')) {
        const ret = document.getElementById('btn-battle-retreat');
        if (ret) ret.click();
        return true;
      }
      const resView = document.getElementById('battle-view-result');
      if (resView && !resView.classList.contains('hidden')) {
        const lob = document.getElementById('btn-battle-result-lobby');
        if (lob) lob.click();
        return true;
      }
      window.FarmSound.stopSpeak();
      showScreen('grade');
      renderGradeSelect();
      return true;
    }
    return false;
  }

  window.HanziFarmApp = {
    handleAndroidBack
  };

  renderProfilePills();
  renderGradeSelect();
  showScreen('grade');
})();
