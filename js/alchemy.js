window.AlchemyGame = (() => {
  const DEFAULT_LESSONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  const state = {
    gradeId: 'kangxuan-g4-s1',
    lessonNum: 7,
    selectedLessons: [7],
    lessonTerm: 'final',
    currentView: 'hub',
    hubCabinetTab: 'pets',
    petWorkbenchTab: 'potions',
    petActionMode: null,
    previewPetStage: null,
    stageToken: 0,
    queues: { idiom: [], potion: [], ore: [], fusion: [] },
    reviewQueue: { idiom: [], potion: [], ore: [], fusion: [] },
    reviewMode: { idiom: false, potion: false, ore: false, fusion: false },
    sessionWrongIds: { idiom: new Set(), potion: new Set(), ore: new Set(), fusion: new Set() },
    currentItem: { idiom: null, potion: null, ore: null, fusion: null },
    lastItemId: { idiom: null, potion: null, ore: null, fusion: null },
    lastOrder: { idiom: '', potion: '', ore: '', fusion: '' },
    potionStep1Done: false,
    potionStep2Interacted: false,
    potionResolved: false,
    oreStep1Done: false,
    oreStep2Interacted: false,
    oreResolved: false,
    idiomResolved: false,
    fusionResolved: false,
    currentAttemptWrong: false,
    currentIdiomVariant: null,
    lastLessonVariantKey: '',
    idiomSubMode: 'lesson',
    moeBopomofo: 'all',
    moeReviewMode: false,
    moeSessionSeen: new Set(),
    moeForcedWord: null,
    lessonForcedItem: null,
    oreWordMeanings: null,
    oreWordPromise: null,
    activeDrag: null
  };

  let els = null;

  function SVG() {
    return window.AlchemySVG;
  }

  function cacheEls() {
    if (els) return els;
    els = {
      btnHubTop: document.getElementById('btn-alchemy-hub-top'),
      btnPetsTop: document.getElementById('btn-alchemy-pets-top'),
      btnGoFarm: document.getElementById('btn-alchemy-go-farm'),
      gateBanner: document.getElementById('alchemy-gate-banner'),
      btnOpenPetSanctuary: document.getElementById('btn-open-pet-sanctuary'),
      btnHubMoeDict: document.getElementById('btn-hub-moe-dict'),
      hub: document.getElementById('alchemy-hub'),
      viewPets: document.getElementById('alchemy-view-pets'),
      btnPetPageBack: document.getElementById('btn-pet-page-back'),
      petPageHero: document.getElementById('pet-page-hero'),
      petPageFx: document.getElementById('pet-page-fx'),
      btnPetTouch: document.getElementById('btn-pet-touch'),
      btnPetGoIdiom: document.getElementById('btn-pet-go-idiom'),
      petPageRosterCount: document.getElementById('pet-page-roster-count'),
      petPageRoster: document.getElementById('pet-page-roster'),
      petPageStatus: document.getElementById('pet-page-status'),
      petPageCrystalCount: document.getElementById('pet-page-crystal-count'),
      tabPetWbPotions: document.getElementById('tab-pet-wb-potions'),
      tabPetWbGems: document.getElementById('tab-pet-wb-gems'),
      tabPetWbSpells: document.getElementById('tab-pet-wb-spells'),
      petPageWorkbenchGrid: document.getElementById('pet-page-workbench-grid'),
      gradeLabel: document.getElementById('alchemy-grade-label'),
      crystalCount: document.getElementById('alchemy-crystal-count'),
      btnReset: document.getElementById('btn-alchemy-reset'),
      progIdiom: document.getElementById('alchemy-prog-idiom'),
      progPotion: document.getElementById('alchemy-prog-potion'),
      progOre: document.getElementById('alchemy-prog-ore'),
      progFusion: document.getElementById('alchemy-prog-fusion'),
      hubCompanionAvatar: document.getElementById('hub-companion-avatar'),
      wizardTitle: document.getElementById('alchemy-wizard-title'),
      wizardTitlesStrip: document.getElementById('alchemy-titles-strip'),
      wizSumPets: document.getElementById('wiz-sum-pets'),
      wizSumPotions: document.getElementById('wiz-sum-potions'),
      wizSumGems: document.getElementById('wiz-sum-gems'),
      wizSumSpells: document.getElementById('wiz-sum-spells'),
      activeLessonLabel: document.getElementById('alchemy-active-lesson-label'),
      lessonPills: document.getElementById('alchemy-lesson-pills'),
      cabinetTitle: document.getElementById('alchemy-cabinet-title'),
      tabHubPets: document.getElementById('tab-hub-pets'),
      tabHubPotions: document.getElementById('tab-hub-potions'),
      tabHubGems: document.getElementById('tab-hub-gems'),
      tabHubSpells: document.getElementById('tab-hub-spells'),
      petSanctuaryPanel: document.getElementById('pet-sanctuary-panel'),
      petActiveCard: document.getElementById('pet-active-card'),
      petActionTray: document.getElementById('pet-action-tray'),
      petRosterGrid: document.getElementById('pet-roster-grid'),
      cabinetDetail: document.getElementById('alchemy-cabinet-detail'),
      shelfSummary: document.getElementById('alchemy-shelf-summary'),
      gemCabinet: document.getElementById('alchemy-gem-cabinet'),

      playIdiom: document.getElementById('alchemy-play-idiom'),
      questCardIdiomTag: document.getElementById('quest-card-idiom-tag'),
      questCardIdiomTitle: document.getElementById('quest-card-idiom-title'),
      questCardIdiomDesc: document.getElementById('quest-card-idiom-desc'),
      idiomDrawerTitle: document.getElementById('idiom-drawer-title'),
      idiomModeBadge: document.getElementById('idiom-mode-badge'),
      idiomStoryOriginLabel: document.getElementById('idiom-story-origin-label'),
      idiomPill: document.getElementById('idiom-progress-pill'),
      idiomCrystalNum: document.getElementById('idiom-crystal-num'),
      idiomPetPreview: document.getElementById('idiom-pet-preview'),
      idiomPetPreviewLabel: document.getElementById('idiom-pet-preview-label'),
      btnIdiomModeLesson: document.getElementById('btn-idiom-mode-lesson'),
      btnIdiomModeMoe: document.getElementById('btn-idiom-mode-moe'),
      idiomMoeFilterWrap: document.getElementById('idiom-moe-filter-wrap'),
      idiomMoeBopomofoSelect: document.getElementById('idiom-moe-bopomofo-select'),
      btnIdiomMoeReview: document.getElementById('btn-idiom-moe-review'),
      btnIdiomOpenMoeDict: document.getElementById('btn-idiom-open-moe-dict'),
      btnIdiomSpeak: document.getElementById('btn-idiom-speak'),
      btnIdiomSpeakHero: document.getElementById('btn-idiom-speak-hero'),
      idiomLessonTag: document.getElementById('idiom-lesson-tag'),
      idiomVariantBadge: document.getElementById('idiom-variant-badge'),
      idiomMistakeBadge: document.getElementById('idiom-mistake-badge'),
      idiomCharBadge: document.getElementById('idiom-char-badge'),
      idiomQuestionText: document.getElementById('idiom-question-text'),
      idiomOptionsGrid: document.getElementById('idiom-options-grid'),
      idiomStoryCard: document.getElementById('idiom-story-card'),
      idiomStoryWord: document.getElementById('idiom-story-word'),
      idiomStoryZhuyin: document.getElementById('idiom-story-zhuyin'),
      btnIdiomStorySpeak: document.getElementById('btn-idiom-story-speak'),
      idiomStoryMeaning: document.getElementById('idiom-story-meaning'),
      idiomStoryExample: document.getElementById('idiom-story-example'),
      idiomStoryOrigin: document.getElementById('idiom-story-origin'),
      idiomStoryCatRow: document.getElementById('idiom-story-cat-row'),
      idiomStoryCat: document.getElementById('idiom-story-cat'),
      idiomStorySourceRow: document.getElementById('idiom-story-source-row'),
      idiomStorySource: document.getElementById('idiom-story-source'),
      idiomStorySynRow: document.getElementById('idiom-story-syn-row'),
      idiomStorySynList: document.getElementById('idiom-story-syn-list'),
      idiomStoryDiffRow: document.getElementById('idiom-story-diff-row'),
      idiomStoryDiff: document.getElementById('idiom-story-diff'),
      idiomStoryOtherOptsRow: document.getElementById('idiom-story-other-opts-row'),
      idiomOtherOptsChips: document.getElementById('idiom-other-opts-chips'),
      idiomOtherOptDetail: document.getElementById('idiom-other-opt-detail'),
      idiomStoryFooter: document.getElementById('idiom-story-footer'),
      btnIdiomStoryOpenMoe: document.getElementById('btn-idiom-story-open-moe'),
      idiomFeedback: document.getElementById('idiom-feedback-box'),
      idiomTitleBanner: document.getElementById('idiom-title-banner'),
      idiomPetAward: document.getElementById('idiom-pet-award'),
      btnIdiomNext: document.getElementById('btn-idiom-next'),
      btnIdiomGoHub: document.getElementById('btn-idiom-go-hub'),
      idiomBubble: document.getElementById('idiom-speech-bubble'),

      playPotion: document.getElementById('alchemy-play-potion'),
      potionPill: document.getElementById('potion-progress-pill'),
      potionCrystalNum: document.getElementById('potion-crystal-num'),
      potionDrawerPotions: document.getElementById('potion-drawer-potions'),
      potionBubble: document.getElementById('potion-speech-bubble'),
      btnPotionSpeak: document.getElementById('btn-potion-speak'),
      btnPotionSpeakHero: document.getElementById('btn-potion-speak-hero'),
      potionStep1Arena: document.getElementById('potion-step1-arena'),
      potionLessonTag: document.getElementById('potion-lesson-tag'),
      potionMistakeBadge: document.getElementById('potion-mistake-badge'),
      potionSentence: document.getElementById('potion-sentence'),
      potionRawOrb: document.getElementById('potion-raw-orb'),
      potionBottlesGrid: document.getElementById('potion-bottles-grid'),
      potionCompareArena: document.getElementById('potion-compare-arena'),
      potionBonusPanel: document.getElementById('potion-bonus-panel'),
      potionBonusBadge: document.getElementById('potion-bonus-badge'),
      btnPotionBonusSpeak: document.getElementById('btn-potion-bonus-speak'),
      potionBonusQuestion: document.getElementById('potion-bonus-question'),
      potionBonusOptions: document.getElementById('potion-bonus-options'),
      potionFeedback: document.getElementById('potion-feedback-box'),
      potionTitleBanner: document.getElementById('potion-title-banner'),
      potionGemAward: document.getElementById('potion-gem-award'),
      btnPotionNext: document.getElementById('btn-potion-next'),

      playOre: document.getElementById('alchemy-play-ore'),
      orePill: document.getElementById('ore-progress-pill'),
      oreCrystalNum: document.getElementById('ore-crystal-num'),
      oreDrawerGems: document.getElementById('ore-drawer-gems'),
      oreBubble: document.getElementById('ore-speech-bubble'),
      btnOreSpeak: document.getElementById('btn-ore-speak'),
      btnOreSpeakHero: document.getElementById('btn-ore-speak-hero'),
      oreStep1Arena: document.getElementById('ore-step1-arena'),
      oreLessonTag: document.getElementById('ore-lesson-tag'),
      oreZhuyinTag: document.getElementById('ore-zhuyin-tag'),
      oreMistakeBadge: document.getElementById('ore-mistake-badge'),
      oreSentence: document.getElementById('ore-sentence'),
      oreCauldronZone: document.getElementById('ore-cauldron-zone'),
      oreCauldronArt: document.getElementById('ore-cauldron-art'),
      oreCauldronStatus: document.getElementById('ore-cauldron-status'),
      oreGemsGrid: document.getElementById('ore-gems-grid'),
      oreCompareArena: document.getElementById('ore-compare-arena'),
      oreStep2Panel: document.getElementById('ore-radical-quiz-panel'),
      btnOreStep2Speak: document.getElementById('btn-ore-step2-speak'),
      oreStep2Question: document.getElementById('ore-step2-question'),
      oreStep2Options: document.getElementById('ore-step2-options'),
      oreFeedback: document.getElementById('ore-feedback-box'),
      oreTitleBanner: document.getElementById('ore-title-banner'),
      oreGemAward: document.getElementById('ore-gem-award'),
      btnOreNext: document.getElementById('btn-ore-next'),

      playFusion: document.getElementById('alchemy-play-fusion'),
      fusionPill: document.getElementById('fusion-progress-pill'),
      fusionCrystalNum: document.getElementById('fusion-crystal-num'),
      fusionDrawerSpells: document.getElementById('fusion-drawer-spells'),
      fusionBubble: document.getElementById('fusion-speech-bubble'),
      btnFusionSpeak: document.getElementById('btn-fusion-speak'),
      btnFusionSpeakHero: document.getElementById('btn-fusion-speak-hero'),
      fusionTabs: document.getElementById('fusion-circle-tabs'),
      fusionLessonTag: document.getElementById('fusion-lesson-tag'),
      fusionMistakeBadge: document.getElementById('fusion-mistake-badge'),
      fusionMissionText: document.getElementById('fusion-mission-text'),
      fusionStep1Arena: document.getElementById('fusion-step1-arena'),
      fusionCompareArena: document.getElementById('fusion-compare-arena'),
      fusionCircleRing: document.getElementById('fusion-circle-ring'),
      fusionArcaneBg: document.getElementById('fusion-arcane-bg'),
      fusionLayoutHint: document.getElementById('fusion-layout-hint'),
      fusionEquation: document.getElementById('fusion-equation'),
      fusionRadicalSlot: document.getElementById('fusion-radical-slot'),
      fusionStemStone: document.getElementById('fusion-stem-stone'),
      fusionResultBadge: document.getElementById('fusion-result-badge'),
      fusionRunesGrid: document.getElementById('fusion-runes-grid'),
      fusionFeedback: document.getElementById('fusion-feedback-box'),
      fusionTitleBanner: document.getElementById('fusion-title-banner'),
      fusionGemAward: document.getElementById('fusion-gem-award'),
      btnFusionNext: document.getElementById('btn-fusion-next')
    };
    return els;
  }

  function getBookMeta() {
    if (window.CURRICULUM_CATALOG) {
      return window.CURRICULUM_CATALOG.getBookMeta(state.gradeId);
    }
    return null;
  }

  function getBookLessonNums() {
    const farmGrades = window.FARM_DATA && window.FARM_DATA.grades;
    const key = window.FarmStorage && window.FarmStorage.resolveKey ? window.FarmStorage.resolveKey(state.gradeId) : state.gradeId;
    const gradeObj = (farmGrades && (farmGrades[state.gradeId] || farmGrades[key])) || null;
    if (gradeObj && Array.isArray(gradeObj.lessons) && gradeObj.lessons.length > 0) {
      return gradeObj.lessons.map((l) => Number(l.num)).filter((n) => n > 0).sort((a, b) => a - b);
    }
    return DEFAULT_LESSONS;
  }

  function getRewardCrystals() {
    const meta = getBookMeta();
    if (meta && meta.gradeNum) return meta.gradeNum >= 4 ? 2 : 1;
    return state.gradeId === 'g4' ? 2 : 1;
  }

  function getData() {
    const all = window.ALCHEMY_DATA || {};
    const key = window.FarmStorage && window.FarmStorage.resolveKey ? window.FarmStorage.resolveKey(state.gradeId) : state.gradeId;
    return all[state.gradeId] || all[key] || all.g4 || all.g2 || { potions: [], ores: [], fusion: [] };
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function isLowGradeBook() {
    return Boolean(window.ZhuyinRuby && typeof window.ZhuyinRuby.isLowGrade === 'function' && window.ZhuyinRuby.isLowGrade(state.gradeId));
  }

  function getRubyClass() {
    return isLowGradeBook() ? 'has-zy-ruby' : 'has-zy-hard';
  }

  function applyRubyClass(el, active = true) {
    if (!el) return;
    const low = isLowGradeBook();
    el.classList.toggle('has-zy-ruby', Boolean(active && low));
    el.classList.toggle('has-zy-hard', Boolean(active && !low));
  }

  function rubyHtml(text, opts = {}) {
    if (window.ZhuyinRuby) {
      if (typeof window.ZhuyinRuby.renderForBook === 'function') {
        return window.ZhuyinRuby.renderForBook(text, state.gradeId, opts);
      }
      if (isLowGradeBook() && typeof window.ZhuyinRuby.renderHtml === 'function') {
        return window.ZhuyinRuby.renderHtml(text, opts);
      }
    }
    return escapeHtml(text);
  }

  function setBubble(bubbleEl, text, tone = '') {
    if (!bubbleEl) return;
    bubbleEl.textContent = text;
    bubbleEl.className = `alchemist-speech-bubble ${tone}`.trim();
  }

  function cancelDrag() {
    if (!state.activeDrag) return;
    const { ghost, onMove, onUp, hovered } = state.activeDrag;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (hovered) hovered.classList.remove('drop-target-hover');
    if (ghost && ghost.parentNode) ghost.remove();
    state.activeDrag = null;
  }

  function makeDraggable(el, { getTargets, onDrop, onTap, isDisabled }) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      if (typeof isDisabled === 'function' && isDisabled()) return;
      e.preventDefault();
      cancelDrag();

      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;
      let hovered = null;

      const clearHover = () => {
        if (hovered) {
          hovered.classList.remove('drop-target-hover');
          hovered = null;
        }
      };

      const findTargetAt = (x, y) => {
        const targets = getTargets();
        for (let i = 0; i < targets.length; i += 1) {
          const r = targets[i].getBoundingClientRect();
          if (x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 12 && y <= r.bottom + 12) {
            return targets[i];
          }
        }
        return null;
      };

      const onMove = (ev) => {
        const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
        if (!dragging && dist > 10) {
          dragging = true;
          ghost = el.cloneNode(true);
          ghost.classList.add('alchemy-drag-ghost');
          ghost.style.width = `${el.offsetWidth}px`;
          ghost.style.height = `${el.offsetHeight}px`;
          document.body.appendChild(ghost);
          if (state.activeDrag) state.activeDrag.ghost = ghost;
        }
        if (!dragging) return;
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
        const hit = findTargetAt(ev.clientX, ev.clientY);
        if (hit !== hovered) {
          clearHover();
          if (hit) {
            hovered = hit;
            hovered.classList.add('drop-target-hover');
            if (state.activeDrag) state.activeDrag.hovered = hovered;
          }
        }
      };

      const onUp = (ev) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        const dropTarget = dragging ? (hovered || findTargetAt(ev.clientX, ev.clientY)) : null;
        clearHover();
        if (ghost && ghost.parentNode) ghost.remove();
        state.activeDrag = null;

        if (!dragging) {
          if (typeof onTap === 'function') onTap();
        } else if (dropTarget && typeof onDrop === 'function') {
          onDrop(dropTarget);
        }
      };

      state.activeDrag = { ghost: null, hovered: null, onMove, onUp };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    });
  }

  const ALCHEMY_BGM_MAP = {
    hub: 'alchemy-hub',
    pets: 'pets',
    idiom: 'idiom',
    potion: 'potion',
    ore: 'ore',
    fusion: 'fusion'
  };

  function playItemVoice(item, clipKey, fallbackText, onEnd, opts = {}) {
    if (item && item.ttsOnly) {
      window.FarmSound.speak(fallbackText, onEnd, opts);
    } else {
      window.FarmSound.playVoiceClip(clipKey, fallbackText, onEnd, opts);
    }
  }

  function showView(viewName) {
    cacheEls();
    cancelDrag();
    state.stageToken += 1;
    state.currentView = viewName;
    document.body.dataset.alchemyScene = viewName;
    els.hub.classList.toggle('hidden', viewName !== 'hub');
    if (els.viewPets) els.viewPets.classList.toggle('hidden', viewName !== 'pets');
    if (els.playIdiom) els.playIdiom.classList.toggle('hidden', viewName !== 'idiom');
    els.playPotion.classList.toggle('hidden', viewName !== 'potion');
    els.playOre.classList.toggle('hidden', viewName !== 'ore');
    els.playFusion.classList.toggle('hidden', viewName !== 'fusion');
    if (window.FarmSound && typeof window.FarmSound.playBgm === 'function') {
      window.FarmSound.playBgm(ALCHEMY_BGM_MAP[viewName] || 'alchemy-hub');
    }
  }

  function setSelectedLessons(nums, preferredPrimaryNum = null) {
    const valid = getBookLessonNums();
    const validSet = new Set(valid);
    const clean = Array.from(new Set((nums || []).map(Number)))
      .filter((n) => validSet.has(n))
      .sort((a, b) => a - b);
    state.selectedLessons = clean.length > 0 ? clean : [valid[0] || 1];
    const pref = Number(preferredPrimaryNum);
    state.lessonNum = (pref && state.selectedLessons.includes(pref)) ? pref : state.selectedLessons[0];
    state.lessonTerm = state.lessonNum <= 6 ? 'midterm' : 'final';
    return state.selectedLessons;
  }

  function formatSelectedLessonsLabel(nums) {
    const clean = (nums || []).slice().sort((a, b) => a - b);
    if (clean.length === 0) return '第 1 課';
    if (clean.length === 1) return `第 ${clean[0]} 課`;
    const isContig = clean.every((v, i) => i === 0 || v === clean[i - 1] + 1);
    if (isContig) return `第 ${clean[0]}～${clean[clean.length - 1]} 課（${clean.length} 課）`;
    return `第 ${clean.join('、')} 課（${clean.length} 課）`;
  }

  function getIdiomData() {
    const all = window.IDIOM_DATA || {};
    const key = window.FarmStorage && window.FarmStorage.resolveKey ? window.FarmStorage.resolveKey(state.gradeId) : state.gradeId;
    return all[state.gradeId] || all[key] || all.g4 || all.g2 || [];
  }

  function getLessonItems(mode, lessonInput = state.selectedLessons) {
    const data = getData() || {};
    const targets = Array.isArray(lessonInput)
      ? (lessonInput.length > 0 ? lessonInput.map(Number) : [Number(state.lessonNum) || 7])
      : [Number(lessonInput) || 7];
    const targetSet = new Set(targets);
    if (mode === 'idiom') {
      return getIdiomData().filter((it) => targetSet.has(Number(it.lessonNum)));
    }
    if (mode === 'potion') {
      return (data.potions || []).filter((p) => targetSet.has(Number(p.lessonNum)));
    }
    if (mode === 'ore') {
      return (data.ores || []).filter((o) => targetSet.has(Number(o.lessonNum)));
    }
    if (mode === 'fusion') {
      const list = [];
      (data.fusion || []).forEach((circle) => {
        if (circle.samePageGroup && targetSet.has(Number(circle.lessonNum)) && Array.isArray(circle.tasks) && circle.tasks.length > 0) {
          list.push({
            id: circle.id,
            circle,
            task: circle.tasks[0],
            tasks: circle.tasks,
            priorityGroup: Boolean(circle.priorityGroup)
          });
          return;
        }
        (circle.tasks || []).forEach((task) => {
          if (targetSet.has(Number(task.lessonNum))) {
            list.push({ id: task.id, circle, task });
          }
        });
      });
      return list;
    }
    return [];
  }

  function getCategoryKey(mode) {
    if (mode === 'idiom') return 'idioms';
    if (mode === 'potion') return 'potions';
    if (mode === 'ore') return 'ores';
    return 'fusions';
  }

  function computeItemWeight(item, solvedSet, mistakeCounts, mistakeHistory, answerCounts) {
    if (!item || !item.id) return 1;
    const m = (mistakeCounts && mistakeCounts[item.id]) || 0;
    const hist = (mistakeHistory && mistakeHistory[item.id]) || 0;
    const ans = (answerCounts && answerCounts[item.id]) || 0;
    const isUnsolved = !solvedSet.has(item.id);
    const base = isUnsolved ? 4 : Math.max(1, 3 / (1 + ans * 0.5));
    const mistakeBoost = m > 0 ? (m * 8) : (hist > 0 ? Math.min(4, hist * 1.5) : 0);
    return base + mistakeBoost;
  }

  function weightedRandomPick(pool, weightFn) {
    if (!Array.isArray(pool) || pool.length === 0) return null;
    const weights = pool.map((it) => Math.max(0.1, Number(weightFn(it)) || 1));
    const total = weights.reduce((sum, w) => sum + w, 0);
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i += 1) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function buildSmartQueue(items, answerCounts = {}, lastId = null, lastOrder = '', solvedSet = new Set(), mistakeCounts = {}, mistakeHistory = {}) {
    if (!Array.isArray(items) || items.length === 0) return [];
    const remaining = [...items];
    const queue = [];
    while (remaining.length > 0) {
      let candidates = remaining;
      if (queue.length === 0 && lastId && remaining.length > 1) {
        const filtered = remaining.filter((it) => it.id !== lastId);
        if (filtered.length > 0) candidates = filtered;
      }
      const chosen = weightedRandomPick(candidates, (it) =>
        computeItemWeight(it, solvedSet, mistakeCounts, mistakeHistory, answerCounts)
      );
      queue.push(chosen);
      const rmIdx = remaining.indexOf(chosen);
      if (rmIdx >= 0) remaining.splice(rmIdx, 1);
    }
    return queue;
  }

  function getCandidatePool(mode, items, save, preferredCircleId = null) {
    if (mode === 'fusion' && preferredCircleId) {
      const circleItems = items.filter((entry) => entry.circle.id === preferredCircleId);
      return circleItems.length > 0 ? circleItems : [...items];
    }
    const cat = getCategoryKey(mode);
    const solvedSet = new Set(save[cat] || []);
    const mistakes = save.mistakeCounts || {};
    const unsolved = items.filter((it) => !solvedSet.has(it.id));
    const needsReview = items.filter((it) => (mistakes[it.id] || 0) > 0);

    if (unsolved.length > 0) {
      return unsolved;
    }
    return [...items];
  }

  function getModeScopeStatus(mode) {
    const items = getLessonItems(mode, state.selectedLessons);
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    const cat = getCategoryKey(mode);
    const solvedSet = new Set(save[cat] || []);
    const unsolved = items.filter((it) => it && it.id && !solvedSet.has(it.id));
    const mistakes = save.mistakeCounts || {};
    const sessWrong = state.sessionWrongIds && state.sessionWrongIds[mode];
    const wrongItems = items.filter((it) => (
      it && it.id && ((mistakes[it.id] || 0) > 0 || (sessWrong && sessWrong.has(it.id)))
    ));
    const totalWords = mode === 'fusion'
      ? items.reduce((sum, entry) => sum + ((entry && entry.tasks && entry.tasks.length) || 0), 0)
      : items.length;
    return {
      save,
      items,
      done: items.length - unsolved.length,
      total: items.length,
      unsolved,
      allDone: items.length > 0 && unsolved.length === 0,
      wrongItems,
      totalWords
    };
  }

  function hideChallengeCompleteModal() {
    const overlay = document.getElementById('alchemy-complete-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function startMistakeReview(mode) {
    hideChallengeCompleteModal();
    const status = getModeScopeStatus(mode);
    const targets = status.wrongItems.length > 0 ? status.wrongItems : status.items;
    state.reviewQueue[mode] = targets.map((it) => it.id);
    state.reviewMode[mode] = true;
    state.lastItemId[mode] = null;
    if (mode === 'idiom') {
      showView('idiom');
      renderIdiomStage();
    } else if (mode === 'potion') {
      showView('potion');
      renderPotionStage();
    } else if (mode === 'ore') {
      showView('ore');
      renderOreStage();
    } else if (mode === 'fusion') {
      showView('fusion');
      renderFusionStage();
    }
  }

  function completePotionOrOreRound(mode, item, awardId, myToken) {
    if (!state.currentAttemptWrong && state.sessionWrongIds[mode]) {
      state.sessionWrongIds[mode].delete(item.id);
    }
    const wasReview = state.reviewMode[mode];
    if (wasReview) {
      state.reviewQueue[mode] = state.reviewQueue[mode].filter((id) => id !== item.id);
    }
    const status = getModeScopeStatus(mode);
    const allFinished = wasReview ? state.reviewQueue[mode].length === 0 : status.allDone;
    const isPotion = mode === 'potion';
    const nextBtn = isPotion ? els.btnPotionNext : els.btnOreNext;
    if (nextBtn) {
      nextBtn.textContent = allFinished
        ? (isPotion ? '🎉 查看變形魔藥完成總結 →' : '🎉 查看神秘礦石完成總結 →')
        : (isPotion ? '調配下一瓶魔藥 →' : '煉製下一顆礦石 →');
      nextBtn.classList.remove('hidden');
    }
    if (allFinished) {
      setTimeout(() => {
        if (myToken === state.stageToken) {
          const modalOpts = { fromReview: wasReview };
          if (isPotion) modalOpts.lastPotionId = awardId;
          else modalOpts.lastGemId = awardId;
          showChallengeCompleteModal(mode, modalOpts);
        }
      }, 650);
    }
  }

  function showChallengeCompleteModal(mode, opts = {}) {
    cacheEls();
    const overlay = document.getElementById('alchemy-complete-overlay');
    if (!overlay) return;
    const giftOverlay = document.getElementById('fusion-gift-overlay');
    if (giftOverlay) giftOverlay.classList.add('hidden');

    const pillEl = document.getElementById('alchemy-complete-pill');
    const heroEl = document.getElementById('alchemy-complete-hero');
    const titleEl = document.getElementById('alchemy-complete-title');
    const subEl = document.getElementById('alchemy-complete-sub');
    const petBoxEl = document.getElementById('alchemy-complete-pet-box');
    const summaryEl = document.getElementById('alchemy-complete-summary');
    const btnPets = document.getElementById('btn-complete-go-pets');
    const btnWrong = document.getElementById('btn-complete-retry-wrong');
    const btnHub = document.getElementById('btn-complete-back-hub');
    const btnClose = document.getElementById('btn-complete-close');

    const status = getModeScopeStatus(mode);
    const lessonLabel = formatSelectedLessonsLabel(state.selectedLessons);
    const wrongCount = status.wrongItems.length;
    const fromReview = Boolean(opts.fromReview);

    if (mode === 'idiom') {
      const isWord = isGrade1Book();
      const pet = opts.hatchedPet || (SVG() ? SVG().getLessonPet(state.lessonNum, state.gradeId) : null);
      if (pillEl) pillEl.textContent = fromReview ? '🔥 錯題複習全部完成！' : `🎊 ${lessonLabel} 挑戰達成！`;
      if (heroEl) heroEl.innerHTML = '';
      if (titleEl) {
        titleEl.textContent = fromReview
          ? '太棒了！錯題全部訂正完成！'
          : `恭喜達成！已完成本課全部 ${status.total} 題${isWord ? '詞語' : '成語'}挑戰！`;
      }
      if (subEl) {
        subEl.textContent = fromReview
          ? '剛剛答錯的題目已經全部重練過一遍並訂正成功囉！'
          : (wrongCount > 0
            ? `你已經完成本課所有題目並獲得寵物夥伴，還可以順便把答錯的題目再練一次喔！`
            : `所有題目全部破關！魔法寵物已經順利孵化並加入你的夥伴名單囉！`);
      }
      if (petBoxEl && pet && SVG()) {
        const petEvo = SVG().getPetEvolutionByGrade(pet.id, state.gradeId);
        petBoxEl.classList.remove('hidden');
        petBoxEl.innerHTML = `
          <div class="complete-pet-img">${SVG().renderPetSVG(pet.id, false, state.gradeId)}</div>
          <div class="complete-pet-info">
            <div class="complete-pet-name">🐾 收服並孵化魔法寵物【${escapeHtml(petEvo.current.name)}】！</div>
            <div class="complete-pet-desc">${escapeHtml(pet.desc)}</div>
          </div>
        `;
      } else if (petBoxEl) {
        petBoxEl.classList.add('hidden');
      }
      if (summaryEl) {
        summaryEl.textContent = fromReview
          ? '✅ 本輪錯題已經全部訂正完成，記得隨時再回來複習喔！'
          : (wrongCount > 0
            ? `📝 錯題統計：本課尚有 ${wrongCount} 題曾答錯，建議點下方「錯題再答一次」加深印象！`
            : '🏆 零失誤滿分通關！每一題都穩穩答對！');
      }
      if (btnWrong) {
        btnWrong.textContent = wrongCount > 0 ? `🔥 錯題再答一次（${wrongCount} 題）` : '🔄 全部題目再練一次';
        btnWrong.onclick = () => startMistakeReview('idiom');
      }
    } else if (mode === 'potion') {
      if (pillEl) pillEl.textContent = fromReview ? '🔥 魔藥錯題複習完成！' : `🧪 ${lessonLabel} 變形魔藥全部完成！`;
      if (petBoxEl) petBoxEl.classList.add('hidden');
      if (heroEl) {
        const potionId = opts.lastPotionId || 'love';
        const potionIcon = SVG() ? SVG().renderPotionSVG(potionId, false) : '🧪';
        heroEl.innerHTML = `<div class="complete-spell-wrap">${potionIcon}</div>`;
      }
      if (titleEl) {
        titleEl.textContent = fromReview
          ? '太棒了！魔藥錯題全部訂正完成！'
          : `已完成變形魔藥（共 ${status.total} 題）！`;
      }
      if (subEl) {
        subEl.textContent = fromReview
          ? '本輪錯題的字音與詞語辨析都順利訂正完成了！'
          : `${lessonLabel} 的變形魔藥與多音字詞語全部調配成功，功能魔藥已經收入百寶袋！`;
      }
      if (summaryEl) {
        summaryEl.textContent = fromReview
          ? '✅ 本輪魔藥錯題已經全部訂正完成，繼續保持喔！'
          : (wrongCount > 0
            ? `📝 錯題統計：尚有 ${wrongCount} 題曾答錯，建議點下方「錯題再答一次」加強練習！`
            : '🏆 零失誤全部通關！所有字音與詞語辨析都掌握囉！');
      }
      if (btnWrong) {
        btnWrong.textContent = wrongCount > 0 ? `🔥 錯題再答一次（${wrongCount} 題）` : '🔄 全部題目再練一次';
        btnWrong.onclick = () => startMistakeReview('potion');
      }
    } else if (mode === 'ore') {
      if (pillEl) pillEl.textContent = fromReview ? '🔥 礦石錯題複習完成！' : `💎 ${lessonLabel} 神秘礦石全部完成！`;
      if (petBoxEl) petBoxEl.classList.add('hidden');
      if (heroEl) {
        const gemId = opts.lastGemId || 'sapphire';
        const gemIcon = SVG() ? SVG().renderGemSVG(gemId, false) : '💎';
        heroEl.innerHTML = `<div class="complete-spell-wrap">${gemIcon}</div>`;
      }
      if (titleEl) {
        titleEl.textContent = fromReview
          ? '太棒了！礦石錯題全部訂正完成！'
          : `已完成神秘礦石（共 ${status.total} 題）！`;
      }
      if (subEl) {
        subEl.textContent = fromReview
          ? '本輪錯題的同音字與形近字辨析都順利訂正完成了！'
          : `${lessonLabel} 的神秘礦石與同音／形近字全部鍛造完成，傳奇寶石已經閃亮登場！`;
      }
      if (summaryEl) {
        summaryEl.textContent = fromReview
          ? '✅ 本輪礦石錯題已經全部訂正完成，記牢每個部首差別囉！'
          : (wrongCount > 0
            ? `📝 錯題統計：尚有 ${wrongCount} 題曾答錯，建議點下方「錯題再答一次」加強練習！`
            : '🏆 零失誤全部通關！所有同音字與形近字都能一眼分辨！');
      }
      if (btnWrong) {
        btnWrong.textContent = wrongCount > 0 ? `🔥 錯題再答一次（${wrongCount} 題）` : '🔄 全部題目再練一次';
        btnWrong.onclick = () => startMistakeReview('ore');
      }
    } else {
      if (pillEl) pillEl.textContent = fromReview ? '🔥 元素錯題複習完成！' : `🔮 ${lessonLabel} 元素挑戰全部完成！`;
      if (petBoxEl) petBoxEl.classList.add('hidden');
      if (heroEl) {
        const spellId = opts.lastSpellId || 'flame';
        const spellIcon = SVG() ? SVG().renderSpellSVG(spellId, false) : '✨';
        const stemBadges = status.items.map((it) => {
          const st = (it.circle && (it.circle.displayStem || it.circle.stem)) || '';
          return `<span class="fusion-gift-char-pill">🔮 核心【${escapeHtml(st)}】</span>`;
        }).join('');
        heroEl.innerHTML = `
          <div class="complete-spell-wrap">${spellIcon}</div>
          <div class="complete-stems-row">${stemBadges}</div>
        `;
      }
      if (titleEl) {
        titleEl.textContent = fromReview
          ? '太棒了！融合錯題全部訂正完成！'
          : `已完成魔法元素挑戰（共 ${status.total} 組・${status.totalWords} 題）！`;
      }
      if (subEl) {
        subEl.textContent = fromReview
          ? '本輪錯題的核心部件與詞義都順利訂正完成了！'
          : `${lessonLabel} 的核心部件字族全部融合成功，魔力與元素技能已收入魔法技能書！`;
      }
      if (summaryEl) {
        summaryEl.textContent = fromReview
          ? '✅ 本輪元素錯題已經全部訂正完成，對部件組合更熟練囉！'
          : (wrongCount > 0
            ? `📝 錯題統計：尚有 ${wrongCount} 組曾選錯部首，建議點下方「錯題再答一次」加強練習！`
            : '🏆 零失誤全部通關！所有同部件字族結構與詞義都掌握囉！');
      }
      if (btnWrong) {
        btnWrong.textContent = wrongCount > 0 ? `🔥 錯題再答一次（${wrongCount} 組）` : '🔄 全部元素再練一次';
        btnWrong.onclick = () => startMistakeReview('fusion');
      }
    }

    if (btnPets) {
      btnPets.onclick = () => {
        hideChallengeCompleteModal();
        window.FarmSound.stopSpeak();
        openPetManagementPage();
      };
    }
    if (btnHub) {
      btnHub.onclick = () => {
        hideChallengeCompleteModal();
        window.FarmSound.stopSpeak();
        state.reviewMode[mode] = false;
        state.reviewQueue[mode] = [];
        state.reviewMode[mode] = false;
        state.reviewQueue[mode] = [];
        state.hubCabinetTab = mode === 'idiom'
          ? 'pets'
          : (mode === 'potion' ? 'potions' : (mode === 'ore' ? 'gems' : 'spells'));
        renderHub();
        showView('hub');
      };
    }
    if (btnClose) {
      btnClose.onclick = () => hideChallengeCompleteModal();
    }

    state.reviewMode[mode] = false;
    state.reviewQueue[mode] = [];
    overlay.classList.remove('hidden');
  }

  function pickNextItem(mode, preferredCircleId = null) {
    let items = getLessonItems(mode, state.selectedLessons);
    if (items.length === 0 && !state.reviewMode[mode]) {
      items = getLessonItems(mode, getBookLessonNums());
      if (items.length === 0) {
        const bookData = getData() || {};
        if (mode === 'idiom') items = getIdiomData();
        else if (mode === 'potion') items = bookData.potions || [];
        else if (mode === 'ore') items = bookData.ores || [];
      }
    }
    if (items.length === 0) return null;
    if (state.reviewMode[mode] && !preferredCircleId) {
      while (state.reviewQueue[mode].length > 0) {
        const nextId = state.reviewQueue[mode][0];
        const hit = items.find((it) => it && it.id === nextId);
        if (hit) {
          state.currentItem[mode] = hit;
          state.lastItemId[mode] = hit.id;
          return hit;
        }
        state.reviewQueue[mode].shift();
      }
      return null;
    }
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    const cat = getCategoryKey(mode);
    const solvedSet = new Set(save[cat] || []);
    const counts = save.answerCounts || {};
    const mistakes = save.mistakeCounts || {};
    const history = save.mistakeHistory || {};

    let pool = getCandidatePool(mode, items, save, preferredCircleId);
    if (!preferredCircleId && state.selectedLessons.length > 1 && state.lessonNum && !state.lastItemId[mode]) {
      const primaryPool = pool.filter((it) => {
        const ln = Number(it.lessonNum || (it.task && it.task.lessonNum) || (it.circle && it.circle.lessonNum));
        return ln === Number(state.lessonNum);
      });
      if (primaryPool.length > 0) pool = primaryPool;
    }
    const prevId = state.lastItemId[mode];
    if (pool.length > 1 && prevId) {
      const noRepeat = pool.filter((it) => it.id !== prevId);
      if (noRepeat.length > 0) pool = noRepeat;
    }

    const next = weightedRandomPick(pool, (it) =>
      computeItemWeight(it, solvedSet, mistakes, history, counts)
    );
    state.currentItem[mode] = next;
    state.lastItemId[mode] = next ? next.id : null;
    return next;
  }

  function renderMistakeBadge(badgeEl, itemId, save) {
    if (!badgeEl) return;
    if (!itemId || !save) {
      badgeEl.classList.add('hidden');
      badgeEl.textContent = '';
      return;
    }
    const m = (save.mistakeCounts && save.mistakeCounts[itemId]) || 0;
    const h = (save.mistakeHistory && save.mistakeHistory[itemId]) || 0;
    if (m > 0) {
      badgeEl.textContent = `🔥 錯題加強複習（曾錯 ${Math.max(m, h)} 次）`;
      badgeEl.classList.remove('hidden');
    } else if (h > 0) {
      badgeEl.textContent = `📌 歷史錯題複習（曾錯 ${h} 次）`;
      badgeEl.classList.remove('hidden');
    } else {
      badgeEl.classList.add('hidden');
      badgeEl.textContent = '';
    }
  }

  function recordAndShowMistake(badgeEl, itemId) {
    state.currentAttemptWrong = true;
    if (!itemId) return;
    if (state.sessionWrongIds[state.currentView]) {
      state.sessionWrongIds[state.currentView].add(itemId);
    }
    window.FarmStorage.recordAlchemyMistake(state.gradeId, itemId);
    const updatedSave = window.FarmStorage.getAlchemyState(state.gradeId);
    renderMistakeBadge(badgeEl, itemId, updatedSave);
  }

  function getWeightedDebug(mode) {
    const items = getLessonItems(mode, state.selectedLessons);
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    const cat = getCategoryKey(mode);
    const solvedSet = new Set(save[cat] || []);
    const counts = save.answerCounts || {};
    const mistakes = save.mistakeCounts || {};
    const history = save.mistakeHistory || {};
    const pool = getCandidatePool(mode, items, save, null);
    const poolIds = new Set(pool.map((it) => it.id));
    return {
      gradeId: state.gradeId,
      lessonNum: state.lessonNum,
      mode,
      items: items.map((it) => ({
        id: it.id,
        inPool: poolIds.has(it.id),
        solved: solvedSet.has(it.id),
        mistakeCount: mistakes[it.id] || 0,
        mistakeHistory: history[it.id] || 0,
        weight: computeItemWeight(it, solvedSet, mistakes, history, counts)
      }))
    };
  }

  function getLessonSolvedCount(mode, lessonNum, save) {
    const items = getLessonItems(mode, lessonNum);
    if (items.length === 0) return { done: 0, total: 0 };
    const cat = mode === 'idiom'
      ? 'idioms'
      : (mode === 'potion' ? 'potions' : (mode === 'ore' ? 'ores' : 'fusions'));
    const solvedSet = new Set(save[cat] || []);
    const done = items.filter((it) => solvedSet.has(it.id)).length;
    return { done, total: items.length };
  }

  function getLessonSummary(lessonNum) {
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    const id = getLessonSolvedCount('idiom', lessonNum, save);
    const p = getLessonSolvedCount('potion', lessonNum, save);
    const o = getLessonSolvedCount('ore', lessonNum, save);
    const f = getLessonSolvedCount('fusion', lessonNum, save);
    return { done: id.done + p.done + o.done + f.done, total: id.total + p.total + o.total + f.total };
  }

  function getWritingGateState() {
    const gate = (window.FarmAppSync && typeof window.FarmAppSync.getCurrentLessonGate === 'function')
      ? window.FarmAppSync.getCurrentLessonGate()
      : null;
    return { gate, bypass: true, locked: false };
  }

  function renderAlchemyGateBanner() {
    if (els.gateBanner) {
      els.gateBanner.classList.add('hidden');
      els.gateBanner.innerHTML = '';
    }
  }

  function evaluateMilestonePets(save) {
    if (getWritingGateState().locked) {
      return [];
    }
    const newlyUnlockedPets = [];
    const petsCatalog = SVG() ? SVG().PETS : [];
    const unlockedPotions = Object.values(save.collectedPotions || {}).filter((v) => v > 0).length;
    const unlockedGems = Object.values(save.gems || {}).filter((v) => v > 0).length;
    const unlockedSpells = Object.values(save.collectedSpells || {}).filter((v) => v > 0).length;
    const hasLv3 = Object.values(save.pets || {}).some((p) => (p.level || 1) >= 3);

    const tryUnlock = (petId) => {
      if (window.FarmStorage.unlockMagicPet(state.gradeId, petId)) {
        const meta = petsCatalog.find((x) => x.id === petId);
        if (meta) newlyUnlockedPets.push(meta);
      }
    };

    getBookLessonNums().forEach((ln) => {
      const idProg = getLessonSolvedCount('idiom', ln, save);
      const idGoal = idProg.total;
      if (idGoal > 0 && idProg.done >= idGoal) {
        const lessonPet = SVG() ? SVG().getLessonPet(ln, state.gradeId) : null;
        if (lessonPet) tryUnlock(lessonPet.id);
      }
    });

    if (unlockedPotions >= 3) tryUnlock('honeypanda');
    if (unlockedGems >= 3) tryUnlock('frostpenguin');
    if (unlockedSpells >= 3) tryUnlock('crystalowl');
    if (hasLv3) tryUnlock('sakurafawn');

    return newlyUnlockedPets;
  }

  function evaluateAndAwardTitles(mode) {
    const catalog = SVG() ? SVG().TITLES : [];
    const prefix = mode === 'idiom'
      ? 'idiom_'
      : (mode === 'potion' ? 'pot_' : (mode === 'ore' ? 'ore_' : 'fus_'));
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }

    let clearedLessons = 0;
    getBookLessonNums().forEach((ln) => {
      const prog = getLessonSolvedCount(mode, ln, save);
      const goal = prog.total;
      if (goal > 0 && prog.done >= goal) clearedLessons += 1;
    });

    const candidates = [];
    const thresholds = mode === 'idiom' ? [1, 3, 6] : [1, 2, 4, 6];
    thresholds.forEach((threshold) => {
      if (clearedLessons >= threshold) candidates.push(`${prefix}${threshold}`);
    });

    const pProg = getLessonSolvedCount('potion', state.lessonNum, save);
    const oProg = getLessonSolvedCount('ore', state.lessonNum, save);
    const fProg = getLessonSolvedCount('fusion', state.lessonNum, save);
    if (
      pProg.total > 0 && pProg.done >= pProg.total &&
      oProg.total > 0 && oProg.done >= oProg.total &&
      fProg.total > 0 && fProg.done >= fProg.total
    ) {
      candidates.push(`lesson_${state.lessonNum}`);
    }

    const newlyUnlocked = [];
    candidates.forEach((titleId) => {
      if (window.FarmStorage.awardAlchemyTitle(state.gradeId, titleId)) {
        const meta = catalog.find((t) => t.id === titleId);
        if (meta) newlyUnlocked.push(meta);
      }
    });

    const newPets = evaluateMilestonePets(save);
    newPets.forEach((p) => {
      newlyUnlocked.push({ icon: '🐾', name: `收服新魔法寵物【${p.name}】`, isPet: true, pet: p });
    });
    return newlyUnlocked;
  }

  function showTitleBanner(bannerEl, titles) {
    if (!bannerEl) return;
    if (!titles || titles.length === 0) {
      bannerEl.classList.add('hidden');
      return;
    }
    const text = titles.map((t) => (t.isPet ? `${t.icon}${t.name}` : `${t.icon}【${t.name}】`)).join('、');
    bannerEl.textContent = `🎊 恭喜本課挑戰達成！${text}！`;
    bannerEl.classList.remove('hidden');
  }

  function renderDrawerCollectibles(container, catalog, countsMap, renderFn, kindLabel) {
    if (!container || !SVG()) return;
    container.innerHTML = '';
    catalog.forEach((entry) => {
      const count = countsMap[entry.id] || 0;
      const unlocked = count > 0;
      const cell = document.createElement('div');
      cell.className = `drawer-gem-cell ${unlocked ? 'unlocked' : ''}`;
      if (kindLabel === 'potion') {
        cell.title = unlocked ? `${entry.name} ×${count}｜功效：${entry.effect}` : `尚未調配：${entry.name}`;
      } else if (kindLabel === 'spell') {
        cell.title = unlocked ? `${entry.name}（${entry.element}）×${count}｜${entry.effect}` : `尚未習得：${entry.name}`;
      } else {
        cell.title = unlocked ? `${entry.name} ×${count}` : `尚未收集：${entry.name}`;
      }
      cell.innerHTML = `
        ${renderFn(entry.id, !unlocked)}
        <span class="drawer-gem-qty">${unlocked ? `×${count}` : '—'}</span>
      `;
      container.appendChild(cell);
    });
  }

  function renderDrawerGems(container) {
    if (!container || !SVG()) return;
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    renderDrawerCollectibles(container, SVG().GEMS, save.gems || {}, (id, locked) => SVG().renderGemSVG(id, locked), 'gem');
  }

  function renderDrawerPotions(container) {
    if (!container || !SVG()) return;
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    renderDrawerCollectibles(
      container,
      SVG().POTIONS,
      save.collectedPotions || {},
      (id, locked) => SVG().renderPotionSVG(id, locked),
      'potion'
    );
  }

  function renderDrawerSpells(container) {
    if (!container || !SVG()) return;
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    renderDrawerCollectibles(
      container,
      SVG().SPELLS,
      save.collectedSpells || {},
      (id, locked) => SVG().renderSpellSVG(id, locked),
      'spell'
    );
  }

  function updateStageProgressPills(save) {
    const lnId = (state.currentItem.idiom && Number(state.currentItem.idiom.lessonNum)) || state.lessonNum;
    const lnPot = (state.currentItem.potion && Number(state.currentItem.potion.lessonNum)) || state.lessonNum;
    const lnOre = (state.currentItem.ore && Number(state.currentItem.ore.lessonNum)) || state.lessonNum;
    const fusEntry = state.currentItem.fusion;
    const lnFus = (fusEntry && (Number(fusEntry.lessonNum) || (fusEntry.tasks && fusEntry.tasks[0] && Number(fusEntry.tasks[0].lessonNum)))) || state.lessonNum;
    const idProg = getLessonSolvedCount('idiom', lnId, save);
    const p = getLessonSolvedCount('potion', lnPot, save);
    const o = getLessonSolvedCount('ore', lnOre, save);
    const f = getLessonSolvedCount('fusion', lnFus, save);
    if (els.idiomPill) els.idiomPill.textContent = `📜 第${lnId}課・已破 ${idProg.done} / ${idProg.total} 題`;
    if (els.potionPill) els.potionPill.textContent = `🧪 第${lnPot}課・已練 ${p.done} / ${p.total} 瓶`;
    if (els.orePill) els.orePill.textContent = `🏺 第${lnOre}課・已煉 ${o.done} / ${o.total} 顆`;
    if (els.fusionPill) els.fusionPill.textContent = `🔮 第${lnFus}課・已合 ${f.done} / ${f.total} 字`;
  }

  function updateCrystalBadges() {
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    const val = String(save.crystals || 0);
    if (els.crystalCount) els.crystalCount.textContent = val;
    if (els.idiomCrystalNum) els.idiomCrystalNum.textContent = val;
    if (els.potionCrystalNum) els.potionCrystalNum.textContent = val;
    if (els.oreCrystalNum) els.oreCrystalNum.textContent = val;
    if (els.fusionCrystalNum) els.fusionCrystalNum.textContent = val;
    if (els.petPageCrystalCount) els.petPageCrystalCount.textContent = val;

    const rankInfo = (window.FarmStorage && typeof window.FarmStorage.getWizardRankInfo === 'function')
      ? window.FarmStorage.getWizardRankInfo(state.gradeId)
      : null;
    const canRankUp = Boolean(rankInfo && rankInfo.canUpgrade);
    if (els.wizardTitle) els.wizardTitle.classList.toggle('can-rank-up', canRankUp);
    document.querySelectorAll('[data-open-rank-modal="1"]').forEach((trigger) => {
      trigger.classList.toggle('can-rank-up', canRankUp);
    });

    updateStageProgressPills(save);
    renderDrawerPotions(els.potionDrawerPotions);
    renderDrawerGems(els.oreDrawerGems);
    renderDrawerSpells(els.fusionDrawerSpells);
    if (window.FarmAppSync && typeof window.FarmAppSync.refreshHeader === 'function') {
      window.FarmAppSync.refreshHeader();
    }
  }

  function showRewardBanner(container, cssClass, imgHtml, titleText, subText) {
    if (!container) return;
    container.className = `alchemy-gem-award ${cssClass}`.trim();
    container.innerHTML = `
      <div class="award-gem-icon">${imgHtml}</div>
      <div class="award-gem-text">
        <div class="award-gem-title">${titleText}</div>
        <div class="award-gem-sub">${subText}</div>
      </div>
    `;
    container.classList.remove('hidden');
  }

  function showGemAward(container, gemId) {
    if (!SVG()) return;
    const gem = SVG().getGemMeta(gemId);
    showRewardBanner(container, '', SVG().renderGemSVG(gem.id, false), `✨ 獲得傳奇寶石【${gem.name}】！`, gem.desc);
  }

  function showPotionAward(container, potionId) {
    if (!SVG()) return;
    const potion = SVG().getPotionMeta(potionId);
    showRewardBanner(container, 'potion-award', SVG().renderPotionSVG(potion.id, false), `🧪 調配完成！獲得【${potion.name}】！`, `✨ 功效：${potion.effect}`);
  }

  function showSpellAward(container, spellId) {
    if (!SVG()) return;
    const spell = SVG().getSpellMeta(spellId);
    showRewardBanner(
      container,
      'spell-award',
      SVG().renderSpellSVG(spell.id, false),
      `✨ 習得元素魔法【${spell.name}】！`,
      `🌟 ${spell.element}系魔導：${spell.effect}`
    );
  }

  function pickHeadlineTitle(earnedIds) {
    const catalog = SVG() ? SVG().TITLES : [];
    const earnedSet = new Set(earnedIds || []);
    const earnedList = catalog.filter((t) => earnedSet.has(t.id));
    if (earnedList.length === 0) return null;
    const priorityOrder = [
      'pot_6', 'ore_6', 'fus_6',
      'lesson_12', 'lesson_11', 'lesson_10', 'lesson_9', 'lesson_8', 'lesson_7',
      'pot_4', 'ore_4', 'fus_4',
      'pot_2', 'ore_2', 'fus_2',
      'pot_1', 'ore_1', 'fus_1'
    ];
    for (let i = 0; i < priorityOrder.length; i += 1) {
      const hit = earnedList.find((t) => t.id === priorityOrder[i]);
      if (hit) return hit;
    }
    return earnedList[earnedList.length - 1];
  }

  function triggerPetFeedback(msg, leveledUp) {
    if (leveledUp) {
      if (window.FarmSound && typeof window.FarmSound.success === 'function') {
        window.FarmSound.success();
      } else if (window.FarmSound && typeof window.FarmSound.strokeOk === 'function') {
        window.FarmSound.strokeOk();
      }
      const freshSave = window.FarmStorage.getAlchemyState(state.gradeId);
      const newPets = evaluateMilestonePets(freshSave);
      if (newPets && newPets.length > 0) {
        renderHub();
        msg = `${msg} 🌟 解鎖新夥伴：${newPets.map((p) => {
          const evo = SVG() ? SVG().getPetEvolutionByGrade(p.id, state.gradeId) : null;
          return (evo && evo.current && evo.current.name) || p.name;
        }).join('、')}！`;
      }
    } else if (window.FarmSound && typeof window.FarmSound.strokeOk === 'function') {
      window.FarmSound.strokeOk();
    }
    if (els.cabinetDetail && msg) {
      els.cabinetDetail.textContent = msg;
    }
  }

  function renderPetActionTray(save, petId, petData) {
    if (!els.petActionTray) return;
    if (!state.petActionMode || !petData) {
      els.petActionTray.classList.add('hidden');
      els.petActionTray.innerHTML = '';
      return;
    }

    const mode = state.petActionMode;
    const potionsList = SVG() ? SVG().POTIONS : [];
    const gemsList = SVG() ? SVG().GEMS : [];
    const spellsList = SVG() ? SVG().SPELLS : [];
    const collectedPotions = save.collectedPotions || {};
    const usedPotions = save.usedPotions || {};
    const gemsMap = save.gems || {};
    const collectedSpells = save.collectedSpells || {};
    const equippedBefore = petData.gemExpEarned || [];
    const absorbedList = petData.absorbedSpells || [];

    const titleMap = {
      potion: '🧪 選擇魔藥餵食（每瓶 +35 EXP）',
      gem: '💎 選擇寶石配戴（首次 +30 EXP）',
      spell: '✨ 選擇元素魔法吸收（每種 +40 EXP）'
    };

    els.petActionTray.classList.remove('hidden');
    els.petActionTray.innerHTML = `
      <div class="pet-tray-head">
        <span>${titleMap[mode] || ''}</span>
        <button type="button" class="pet-tray-close">收起 ✕</button>
      </div>
      <div class="pet-tray-grid"></div>
    `;

    const closeBtn = els.petActionTray.querySelector('.pet-tray-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        state.petActionMode = null;
        renderHub();
      });
    }

    const grid = els.petActionTray.querySelector('.pet-tray-grid');
    if (!grid) return;

    if (mode === 'potion') {
      const availPotions = potionsList.filter((p) => (collectedPotions[p.id] || 0) - (usedPotions[p.id] || 0) > 0);
      if (availPotions.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1;font-size:0.78rem;color:#E2E8F0;text-align:center;padding:6px;">尚無庫存魔藥，去「變形魔藥溫度調控」調配吧！</div>';
        return;
      }
      availPotions.forEach((p) => {
        const remain = (collectedPotions[p.id] || 0) - (usedPotions[p.id] || 0);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pet-tray-item';
        btn.title = `${p.name}：${p.effect}`;
        btn.innerHTML = `
          <div class="pet-tray-icon">${SVG().renderPotionSVG(p.id, false)}</div>
          <div class="pet-tray-name">${p.name}</div>
          <div class="pet-tray-sub">×${remain} (+35 EXP)</div>
        `;
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          const res = window.FarmStorage.drinkPotionForPet(state.gradeId, petId, p.id);
          if (res && res.ok) {
            const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
            renderHub();
            triggerPetFeedback(`🧪 喝下「${p.name}」，獲得 +${res.expGained} EXP！${lvlMsg}`, res.leveledUp);
          }
        });
        grid.appendChild(btn);
      });
    } else if (mode === 'gem') {
      const ownedGems = gemsList.filter((g) => (gemsMap[g.id] || 0) > 0);
      const usedGems = save.usedGems || {};
      if (ownedGems.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1;font-size:0.78rem;color:#E2E8F0;text-align:center;padding:6px;">尚未鍛造寶石，去「真假幻影礦石辨識」收集吧！</div>';
        return;
      }
      ownedGems.forEach((g) => {
        const isEquipped = petData.equippedGem === g.id;
        const firstTime = !equippedBefore.includes(g.id);
        const availEat = Math.max(0, (gemsMap[g.id] || 0) - (usedGems[g.id] || 0));
        const wrap = document.createElement('div');
        wrap.className = 'pet-tray-item';
        wrap.style.cursor = 'default';
        wrap.title = `${g.name}：${g.desc}`;
        wrap.innerHTML = `
          <div class="pet-tray-icon">${SVG().renderGemSVG(g.id, false)}</div>
          <div class="pet-tray-name">${g.name}</div>
          <div style="display:flex;gap:3px;width:100%;">
            <button type="button" class="pet-wb-btn eat" ${availEat <= 0 ? 'disabled' : ''}>吃${availEat > 0 ? '+30' : '0'}</button>
            <button type="button" class="pet-wb-btn equip" ${isEquipped ? 'disabled' : ''}>${isEquipped ? '戴中' : (firstTime ? '戴+30' : '戴')}</button>
          </div>
        `;
        const eatBtn = wrap.querySelector('.eat');
        const eqBtn = wrap.querySelector('.equip');
        if (eatBtn) {
          eatBtn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            const res = window.FarmStorage.eatGemForPet(state.gradeId, petId, g.id);
            if (res && res.ok) {
              const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
              renderHub();
              triggerPetFeedback(`💎 吃下「${g.name}」獲得 +${res.expGained} EXP！${lvlMsg}`, res.leveledUp);
            }
          });
        }
        if (eqBtn) {
          eqBtn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            const res = window.FarmStorage.equipGemForPet(state.gradeId, petId, g.id);
            if (res && res.ok) {
              const gainText = res.expGained > 0 ? `，首次配戴獲得 +${res.expGained} EXP！` : '！';
              const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
              renderHub();
              triggerPetFeedback(`👑 已配戴「${g.name}」${gainText}${lvlMsg}`, res.leveledUp);
            }
          });
        }
        grid.appendChild(wrap);
      });
    } else if (mode === 'spell') {
      const ownedSpells = spellsList.filter((s) => (collectedSpells[s.id] || 0) > 0);
      const usedSpells = save.usedSpells || {};
      if (ownedSpells.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1;font-size:0.78rem;color:#E2E8F0;text-align:center;padding:6px;">尚未習得元素魔法，去「魔法元素融合陣」修煉吧！</div>';
        return;
      }
      ownedSpells.forEach((s) => {
        const avail = Math.max(0, (collectedSpells[s.id] || 0) - (usedSpells[s.id] || 0));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pet-tray-item';
        btn.disabled = avail <= 0;
        btn.title = `${s.name}（${s.element}）：${s.effect}`;
        btn.innerHTML = `
          <div class="pet-tray-icon">${SVG().renderSpellSVG(s.id, false)}</div>
          <div class="pet-tray-name">${s.name}</div>
          <div class="pet-tray-sub">${avail > 0 ? `×${avail} (+40)` : '已吸收完'}</div>
        `;
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          const res = window.FarmStorage.absorbSpellForPet(state.gradeId, petId, s.id);
          if (res && res.ok) {
            const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
            renderHub();
            triggerPetFeedback(`✨ 吸收了「${s.name}」，獲得 +${res.expGained} EXP！${lvlMsg}`, res.leveledUp);
          }
        });
        grid.appendChild(btn);
      });
    }
  }

  function renderPetSanctuary(save) {
    if (!els.petSanctuaryPanel) return;
    const petsList = SVG() ? SVG().PETS : [];
    const potionsList = SVG() ? SVG().POTIONS : [];
    const gemsList = SVG() ? SVG().GEMS : [];
    const spellsList = SVG() ? SVG().SPELLS : [];
    const petsMap = save.pets || {};
    const collectedPotions = save.collectedPotions || {};
    const usedPotions = save.usedPotions || {};
    const gemsMap = save.gems || {};
    const usedGems = save.usedGems || {};
    const collectedSpells = save.collectedSpells || {};
    const usedSpells = save.usedSpells || {};

    const unlockedIds = petsList.filter((p) => Boolean(petsMap[p.id])).map((p) => p.id);
    const activeId = (save.activePetId && petsMap[save.activePetId])
      ? save.activePetId
      : (unlockedIds[0] || (petsList[0] ? petsList[0].id : 'starfox'));

    const activeMeta = (SVG() && typeof SVG().getPetMeta === 'function')
      ? SVG().getPetMeta(activeId)
      : petsList.find((p) => p.id === activeId);
    const activeEvo = (SVG() && activeMeta && typeof SVG().getPetEvolutionByGrade === 'function')
      ? SVG().getPetEvolutionByGrade(activeMeta.id, state.gradeId)
      : null;
    const activeData = petsMap[activeId] || null;
    const isUnlocked = Boolean(activeData);

    if (els.petActiveCard && activeMeta) {
      if (!isUnlocked) {
        state.petActionMode = null;
        els.petActiveCard.innerHTML = `
          <div class="pet-empty-callout">
            <div class="pet-stage-portrait" style="--pet-hex:${activeMeta.hex};--pet-glow:${activeMeta.glow};">
              ${SVG() ? SVG().renderPetSVG(activeMeta.id, true, state.gradeId) : ''}
            </div>
            <div class="pet-empty-title">🥚 尚未收服魔法寵物</div>
            <div class="pet-empty-sub">完成左側「📜 生字成語典故冒險」任一課，即可收服該課專屬魔法寵物！</div>
          </div>
        `;
      } else {
        const lvl = window.FarmStorage.getPetLevelInfo(activeData.exp || 0);
        const pct = lvl.isMax ? 100 : Math.min(100, Math.round((lvl.expIntoLevel / lvl.expForNext) * 100));
        const equippedGemMeta = activeData.equippedGem && SVG()
          ? SVG().GEMS.find((g) => g.id === activeData.equippedGem)
          : null;
        const absorbedIds = activeData.absorbedSpells || [];
        const spellIconsHtml = absorbedIds
          .slice(0, 4)
          .map((sid) => `<span class="pet-mini-spell">${SVG() ? SVG().renderSpellSVG(sid, false) : ''}</span>`)
          .join('');

        const availPotionStock = potionsList.reduce((acc, p) => acc + Math.max(0, (collectedPotions[p.id] || 0) - (usedPotions[p.id] || 0)), 0);
        const availGemStock = gemsList.reduce((acc, g) => acc + Math.max(0, (gemsMap[g.id] || 0) - (usedGems[g.id] || 0)), 0);
        const availSpellStock = spellsList.reduce((acc, s) => acc + Math.max(0, (collectedSpells[s.id] || 0) - (usedSpells[s.id] || 0)), 0);

        const activeDisplayName = activeEvo ? activeEvo.current.name : activeMeta.name;
        const activeStageTitle = activeEvo ? activeEvo.current.title : lvl.stageTitle;
        els.petActiveCard.innerHTML = `
          <div class="pet-hero-row">
            <div class="pet-stage-portrait" style="--pet-hex:${activeMeta.hex};--pet-glow:${activeMeta.glow};">
              ${SVG() ? SVG().renderPetSVG(activeMeta.id, false, state.gradeId) : ''}
              ${equippedGemMeta && SVG() ? `<div class="pet-equipped-badge" title="配戴寶石：${equippedGemMeta.name}">${SVG().renderGemSVG(equippedGemMeta.id, false)}</div>` : ''}
            </div>
            <div class="pet-hero-meta">
              <div class="pet-name-line">
                <span class="pet-hero-name">${activeDisplayName}</span>
                <span class="pet-lv-pill">Lv.${lvl.level}</span>
                <span class="pet-stage-tag">${activeStageTitle}</span>
              </div>
              <div class="pet-exp-wrap">
                <div class="pet-exp-track"><div class="pet-exp-fill" style="width:${pct}%"></div></div>
                <span class="pet-exp-text">${lvl.isMax ? `MAX (${activeData.exp || 0} EXP)` : `${lvl.expIntoLevel} / ${lvl.expForNext} EXP`}</span>
              </div>
              <div class="pet-gear-strip">
                <span>💎 ${equippedGemMeta ? equippedGemMeta.name : '未配戴'}</span>
                <span>✨ 魔法：${activeData.spellsAbsorbedCount || absorbedIds.length} 次</span>
                ${spellIconsHtml}
              </div>
            </div>
          </div>
          <div class="pet-actions-row">
            <button type="button" class="pet-raise-btn ${state.petActionMode === 'potion' ? 'active' : ''}" data-pet-action="potion">🧪 喝魔藥 (${availPotionStock})</button>
            <button type="button" class="pet-raise-btn ${state.petActionMode === 'gem' ? 'active' : ''}" data-pet-action="gem">💎 吃/戴寶石 (${availGemStock})</button>
            <button type="button" class="pet-raise-btn ${state.petActionMode === 'spell' ? 'active' : ''}" data-pet-action="spell">✨ 吸魔法 (${availSpellStock})</button>
          </div>
        `;

        els.petActiveCard.querySelectorAll('[data-pet-action]').forEach((btn) => {
          btn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            window.FarmSound.strokeOk();
            const actionMode = btn.dataset.petAction;
            state.petActionMode = (state.petActionMode === actionMode) ? null : actionMode;
            renderHub();
          });
        });
      }
    }

    renderPetActionTray(save, activeId, activeData);

    if (els.petRosterGrid) {
      els.petRosterGrid.innerHTML = '';
      petsList.forEach((p) => {
        const pd = petsMap[p.id] || null;
        const unlocked = Boolean(pd);
        const isCurrent = unlocked && p.id === activeId;
        const lvl = window.FarmStorage.getPetLevelInfo((pd && pd.exp) || 0);
        const pEvo = (SVG() && typeof SVG().getPetEvolutionByGrade === 'function')
          ? SVG().getPetEvolutionByGrade(p.id, state.gradeId)
          : null;
        const pName = pEvo ? pEvo.current.name : p.name;
        const pStageTitle = pEvo ? pEvo.current.title : lvl.stageTitle;
        const shortBadge = p.unlockLesson ? `第${p.unlockLesson}課` : '隱藏寵';

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `pet-roster-cell ${unlocked ? 'unlocked' : ''} ${isCurrent ? 'selected' : ''}`.trim();
        card.style.setProperty('--pet-hex', p.hex);
        card.title = unlocked ? `${pName}（${pStageTitle}・Lv.${lvl.level}）— 點擊設為出戰夥伴` : `${pName}：${p.unlockRule}`;
        card.innerHTML = `
          <div class="pet-roster-img">${SVG() ? SVG().renderPetSVG(p.id, !unlocked, state.gradeId) : ''}</div>
          <div class="pet-roster-name">${unlocked ? pName : '???'}</div>
          <div class="pet-roster-lv">${unlocked ? `Lv.${lvl.level}${isCurrent ? ' ★' : ''}` : shortBadge}</div>
        `;
        card.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          if (unlocked) {
            state.previewPetStage = null;
            window.FarmStorage.setActiveMagicPet(state.gradeId, p.id);
            renderHub();
            if (els.cabinetDetail) {
              els.cabinetDetail.textContent = `🐾 已派出【${pName}】（${pStageTitle}・Lv.${lvl.level}）陪你冒險！${p.desc}`;
            }
          } else {
            const wg = getWritingGateState();
            if (wg.locked && window.FarmAppSync && window.FarmAppSync.showFlowGateModal) {
              window.FarmAppSync.showFlowGateModal({
                emoji: '🥚',
                title: `先寫完第 ${wg.gate.lessonNum} 課生字，才能解鎖新魔法寵物！`,
                desc: `目前第 ${wg.gate.lessonNum} 課進度 ${wg.gate.done}/${wg.gate.total} 字。寫完本課所有生字後，再回來完成挑戰就能收服【${p.name}】！`,
                primaryText: '🏡 回動物樂園寫生字',
                showProgress: true,
                onPrimary: () => window.FarmAppSync.openFarmCareToWrite(),
                onBypass: () => {
                  renderHub();
                  if (state.currentView === 'pets') renderPetManagementPage();
                }
              });
            } else if (els.cabinetDetail) {
              els.cabinetDetail.textContent = `✨【${p.name}】獲得方式：${p.unlockRule}（${p.desc}）`;
            }
          }
        });
        els.petRosterGrid.appendChild(card);
      });
    }
  }

  function renderHubLessonPills(save) {
    if (!els.lessonPills) return;
    els.lessonPills.innerHTML = '';
    const allNums = getBookLessonNums();
    if (!Array.isArray(state.selectedLessons) || state.selectedLessons.length === 0) {
      setSelectedLessons([state.lessonNum]);
    }
    const selectedSet = new Set(state.selectedLessons);
    const rangeLabel = formatSelectedLessonsLabel(state.selectedLessons);
    if (els.activeLessonLabel) {
      els.activeLessonLabel.textContent = `已選：${rangeLabel}`;
    }

    const quickRow = document.createElement('div');
    quickRow.className = 'alchemy-lesson-quick-row';
    const midCut = Math.ceil(allNums.length / 2);
    const sameSet = (numsA, numsB) => {
      if (numsA.length !== numsB.length) return false;
      const sb = new Set(numsB);
      return numsA.every((x) => sb.has(x));
    };
    const midtermNums = allNums.slice(0, midCut);
    const finalNums = allNums.slice(midCut);
    [
      { label: '📘 期中（1～6 課）', nums: midtermNums },
      { label: '📕 期末（7～12 課）', nums: finalNums },
      { label: '✨ 全部 12 課', nums: allNums },
      { label: '📌 只選目前課次', nums: [state.lessonNum] }
    ].forEach((p) => {
      const qBtn = document.createElement('button');
      qBtn.type = 'button';
      const isMatch = sameSet(state.selectedLessons, p.nums);
      qBtn.className = `alchemy-quick-btn ${isMatch ? 'active' : ''}`.trim();
      qBtn.textContent = p.label;
      qBtn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        setSelectedLessons(p.nums);
        state.queues = { idiom: [], potion: [], ore: [], fusion: [] };
        state.currentItem = { idiom: null, potion: null, ore: null, fusion: null };
        renderHub();
      });
      quickRow.appendChild(qBtn);
    });
    els.lessonPills.appendChild(quickRow);

    const pillsWrap = document.createElement('div');
    pillsWrap.className = 'alchemy-lesson-grid-12';
    allNums.forEach((ln) => {
      const p = getLessonSolvedCount('potion', ln, save);
      const o = getLessonSolvedCount('ore', ln, save);
      const f = getLessonSolvedCount('fusion', ln, save);
      const idProg = getLessonSolvedCount('idiom', ln, save);
      const cleared = p.total > 0 && p.done >= p.total && o.total > 0 && o.done >= o.total && f.total > 0 && f.done >= f.total && (idProg.total === 0 || idProg.done >= idProg.total);
      const isSelected = selectedSet.has(ln);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `alchemy-lesson-check-chip ${isSelected ? 'active' : ''} ${cleared ? 'cleared' : ''}`.trim();
      btn.dataset.lessonNum = String(ln);
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.innerHTML = `<span class="alch-chk-box">${isSelected ? '☑' : '☐'}</span><span>第 ${ln} 課${cleared ? ' ✓' : ''}</span>`;
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const cur = state.selectedLessons.slice();
        if (cur.includes(ln)) {
          if (cur.length > 1) {
            setSelectedLessons(cur.filter((x) => x !== ln));
          } else {
            return;
          }
        } else {
          setSelectedLessons([...cur, ln]);
        }
        state.queues = { idiom: [], potion: [], ore: [], fusion: [] };
        state.currentItem = { idiom: null, potion: null, ore: null, fusion: null };
        renderHub();
      });
      pillsWrap.appendChild(btn);
    });
    els.lessonPills.appendChild(pillsWrap);
  }

  function getCurrentGradeNum() {
    return (SVG() && typeof SVG().getGradeNumFromBookId === 'function')
      ? SVG().getGradeNumFromBookId(state.gradeId)
      : 2;
  }

  function isGrade1Book() {
    const meta = getBookMeta();
    return Boolean(meta && Number(meta.gradeNum) === 1);
  }

  function renderHub() {
    cacheEls();
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    const meta = getBookMeta();
    const isG1 = isGrade1Book();
    const scopeLabel = formatSelectedLessonsLabel(state.selectedLessons);
    const gradeLabel = meta ? `${meta.shortPrefix}・${scopeLabel}` : `${state.gradeId === 'g2' ? '二上' : '四上'}・${scopeLabel}`;
    els.gradeLabel.textContent = gradeLabel;
    if (els.questCardIdiomTag) {
      els.questCardIdiomTag.textContent = isG1 ? '📖 主線試煉・生活詞語' : '📜 主線試煉・成語典故';
    }
    if (els.questCardIdiomTitle) {
      els.questCardIdiomTitle.textContent = isG1 ? '生活詞語與疊詞冒險' : '生字成語典故冒險';
    }
    if (els.questCardIdiomDesc) {
      els.questCardIdiomDesc.textContent = isG1
        ? '生活詞語試煉，孵出魔法寵物'
        : '成語典故試煉，孵出魔法寵物';
    }
    updateCrystalBadges();
    renderAlchemyGateBanner();
    renderHubLessonPills(save);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }

    const pProg = getLessonSolvedCount('potion', state.selectedLessons, save);
    const oProg = getLessonSolvedCount('ore', state.selectedLessons, save);
    const fProg = getLessonSolvedCount('fusion', state.selectedLessons, save);
    const iProg = getLessonSolvedCount('idiom', state.selectedLessons, save);
    const scopePrefix = state.selectedLessons.length === 1 ? `第${state.selectedLessons[0]}課` : `已選${state.selectedLessons.length}課`;

    els.progPotion.textContent = `${scopePrefix}・${pProg.done} / ${pProg.total} 瓶`;
    els.progOre.textContent = `${scopePrefix}・${oProg.done} / ${oProg.total} 顆`;
    els.progFusion.textContent = `${scopePrefix}・${fProg.done} / ${fProg.total} 字`;
    if (els.progIdiom) {
      els.progIdiom.textContent = `${scopePrefix}・${iProg.done} / ${iProg.total} 題`;
    }

    const petsList = SVG() ? SVG().PETS : [];
    const potionsList = SVG() ? SVG().POTIONS : [];
    const gemsList = SVG() ? SVG().GEMS : [];
    const spellsList = SVG() ? SVG().SPELLS : [];
    const petsMap = save.pets || {};
    const collectedPotionsMap = save.collectedPotions || {};
    const usedPotionsMap = save.usedPotions || {};
    const gemsMap = save.gems || {};
    const collectedSpellsMap = save.collectedSpells || {};

    const unlockedPets = petsList.filter((p) => Boolean(petsMap[p.id])).length;
    const unlockedPotions = potionsList.filter((p) => (collectedPotionsMap[p.id] || 0) > 0).length;
    const unlockedGems = gemsList.filter((g) => (gemsMap[g.id] || 0) > 0).length;
    const unlockedSpells = spellsList.filter((s) => (collectedSpellsMap[s.id] || 0) > 0).length;

    if (els.wizSumPets) els.wizSumPets.textContent = `🐾 ${unlockedPets}/${petsList.length}`;
    if (els.wizSumPotions) els.wizSumPotions.textContent = `🧪 ${unlockedPotions}/${potionsList.length}`;
    if (els.wizSumGems) els.wizSumGems.textContent = `💎 ${unlockedGems}/${gemsList.length}`;
    if (els.wizSumSpells) els.wizSumSpells.textContent = `✨ ${unlockedSpells}/${spellsList.length}`;

    if (els.hubCompanionAvatar) {
      const prof = (window.FarmStorage && typeof window.FarmStorage.getActiveProfile === 'function')
        ? window.FarmStorage.getActiveProfile()
        : null;
      const avMeta = (prof && window.FarmStorage.getAvatarMeta)
        ? window.FarmStorage.getAvatarMeta(prof.avatarId)
        : { src: './images/avatars/avatar-neutral-1.png?v=59', alt: '冒險魔法師頭像' };
      els.hubCompanionAvatar.innerHTML = `<img class="wizard-avatar-img" src="${avMeta.src}" alt="${avMeta.alt || '冒險魔法師頭像'}" draggable="false">`;
      els.hubCompanionAvatar.hidden = false;
    }

    const rankInfo = (window.FarmStorage && typeof window.FarmStorage.getWizardRankInfo === 'function')
      ? window.FarmStorage.getWizardRankInfo(state.gradeId)
      : null;
    if (els.wizardTitle) {
      if (rankInfo) {
        const upTag = rankInfo.canUpgrade
          ? '<span class="rank-up-chip">⬆️ 可晉升</span>'
          : (rankInfo.isMax ? '<span class="rank-up-chip" style="background:#7C3AED;">👑 滿階</span>' : '');
        els.wizardTitle.innerHTML = `${rankInfo.current.icon} ${escapeHtml(rankInfo.current.name)}${upTag}`;
        els.wizardTitle.classList.toggle('can-rank-up', Boolean(rankInfo.canUpgrade));
      } else {
        els.wizardTitle.textContent = '🌱 見習魔法學徒';
      }
    }
    const earnedIds = save.earnedTitles || [];
    if (els.wizardTitlesStrip) {
      if (rankInfo && rankInfo.next) {
        const diff = Math.max(0, rankInfo.needed - rankInfo.crystals);
        const nextCue = diff === 0
          ? `🎉 鑽石夠了！點擊上方稱號或 💎 即可晉升「${rankInfo.next.name}」`
          : `💎 擁有 ${rankInfo.crystals} 顆・再收集 ${diff} 顆可晉升「${rankInfo.next.icon} ${rankInfo.next.name}」`;
        els.wizardTitlesStrip.textContent = nextCue;
      } else if (earnedIds.length === 0) {
        els.wizardTitlesStrip.textContent = isG1
          ? '完成詞語冒險即可收服魔法寵物'
          : '完成成語冒險即可收服魔法寵物';
      } else {
        const titleCatalog = SVG() ? SVG().TITLES : [];
        const names = earnedIds
          .map((id) => titleCatalog.find((t) => t.id === id))
          .filter(Boolean)
          .slice(-3)
          .map((t) => `${t.icon}${t.name}`);
        els.wizardTitlesStrip.textContent = `已獲成就(${earnedIds.length})：${names.join('・')}`;
      }
    }

    const activeTab = ['pets', 'potions', 'gems', 'spells'].includes(state.hubCabinetTab) ? state.hubCabinetTab : 'pets';
    if (els.tabHubPets) {
      els.tabHubPets.textContent = `🐾 寵物 (${unlockedPets}/${petsList.length})`;
      els.tabHubPets.classList.toggle('active', activeTab === 'pets');
    }
    if (els.tabHubPotions) {
      els.tabHubPotions.textContent = `🧪 魔藥 (${unlockedPotions}/${potionsList.length})`;
      els.tabHubPotions.classList.toggle('active', activeTab === 'potions');
    }
    if (els.tabHubGems) {
      els.tabHubGems.textContent = `💎 寶石 (${unlockedGems}/${gemsList.length})`;
      els.tabHubGems.classList.toggle('active', activeTab === 'gems');
    }
    if (els.tabHubSpells) {
      els.tabHubSpells.textContent = `✨ 魔法 (${unlockedSpells}/${spellsList.length})`;
      els.tabHubSpells.classList.toggle('active', activeTab === 'spells');
    }

    if (els.petSanctuaryPanel) els.petSanctuaryPanel.classList.toggle('hidden', activeTab !== 'pets');
    if (els.gemCabinet) els.gemCabinet.classList.toggle('hidden', activeTab === 'pets');
    if (!els.petSanctuaryPanel && !els.gemCabinet) return;

    if (activeTab === 'pets') {
      if (els.cabinetTitle) els.cabinetTitle.textContent = '🐾 魔法寵物育成園';
      if (els.shelfSummary) els.shelfSummary.textContent = `已收服 ${unlockedPets} / ${petsList.length} 隻魔法寵物`;
      renderPetSanctuary(save);
      if (els.cabinetDetail) {
        els.cabinetDetail.textContent = unlockedPets > 0
          ? '點選上方按鈕讓魔法寵物喝魔藥、戴寶石或吸收元素魔法升級！'
          : (isG1
              ? '完成左側「📖 生活詞語與疊詞冒險」任一課，即可收服該課專屬魔法寵物！'
              : '完成左側「📜 生字成語典故冒險」任一課，即可收服該課專屬魔法寵物！');
      }
      return;
    }

    const tabConfig = {
      potions: {
        title: '🧪 魔法靈藥收藏櫃',
        summary: `已調配 ${unlockedPotions} / ${potionsList.length} 種功能魔藥`,
        catalog: potionsList,
        map: collectedPotionsMap,
        renderFn: (id, locked) => SVG().renderPotionSVG(id, locked),
        lockedName: '神秘魔藥',
        unit: '瓶',
        lockedCountText: '待調配',
        emptyHint: '完成「變形魔藥溫度調控」即可獲得功能魔藥，也能餵給寵物增加經驗值！',
        descFn: (e) => {
          const total = collectedPotionsMap[e.id] || 0;
          const avail = Math.max(0, total - (usedPotionsMap[e.id] || 0));
          return `🧪【${e.name}】可餵食 ${avail} 瓶（共調配 ${total} 瓶）・功效：${e.effect}`;
        }
      },
      gems: {
        title: '👑 傳奇寶石收藏圖鑑',
        summary: `已點亮 ${unlockedGems} / ${gemsList.length} 種寶石`,
        catalog: gemsList,
        map: gemsMap,
        renderFn: (id, locked) => SVG().renderGemSVG(id, locked),
        lockedName: '神秘寶石',
        unit: '顆',
        lockedCountText: '待鍛造',
        emptyHint: '完成「真假幻影礦石辨識」即可收集 12 款閃亮傳奇寶石，並幫寵物配戴！',
        descFn: (e) => `💎【${e.name}】${e.desc}`
      },
      spells: {
        title: '✨ 元素魔法技能書',
        summary: `已習得 ${unlockedSpells} / ${spellsList.length} 種元素魔法`,
        catalog: spellsList,
        map: collectedSpellsMap,
        renderFn: (id, locked) => SVG().renderSpellSVG(id, locked),
        lockedName: '未啟紋章',
        unit: '次',
        lockedCountText: '待習得',
        emptyHint: '完成「魔法元素融合陣」即可習得各種屬性魔法，讓寵物吸收成長！',
        descFn: (e) => `✨【${e.name}（${e.element}）】${e.effect}`
      }
    }[activeTab];

    if (els.cabinetTitle) els.cabinetTitle.textContent = tabConfig.title;
    els.shelfSummary.textContent = tabConfig.summary;

    let defaultDetailEl = null;
    els.gemCabinet.innerHTML = '';
    tabConfig.catalog.forEach((entry) => {
      const count = tabConfig.map[entry.id] || 0;
      const unlocked = count > 0;
      const descText = tabConfig.descFn(entry);

      const slot = document.createElement('div');
      slot.className = `gem-slot ${unlocked ? 'unlocked' : ''}`;
      slot.style.setProperty('--gem-hex', entry.hex);
      slot.style.setProperty('--gem-glow', entry.glow);
      slot.title = unlocked ? descText : `${tabConfig.lockedCountText}：${entry.name}`;
      slot.innerHTML = `
        <div class="gem-slot-svg">${SVG() ? tabConfig.renderFn(entry.id, !unlocked) : ''}</div>
        <div class="gem-slot-name">${unlocked ? entry.name : tabConfig.lockedName}</div>
        <div class="gem-slot-count">${unlocked ? `×${count} ${tabConfig.unit}` : tabConfig.lockedCountText}</div>
      `;
      if (unlocked) {
        if (!defaultDetailEl) defaultDetailEl = { slot, descText };
        slot.addEventListener('click', () => {
          els.gemCabinet.querySelectorAll('.gem-slot.selected').forEach((el) => el.classList.remove('selected'));
          slot.classList.add('selected');
          if (els.cabinetDetail) els.cabinetDetail.textContent = descText;
        });
      }
      els.gemCabinet.appendChild(slot);
    });

    if (els.cabinetDetail) {
      if (defaultDetailEl) {
        defaultDetailEl.slot.classList.add('selected');
        els.cabinetDetail.textContent = defaultDetailEl.descText;
      } else {
        els.cabinetDetail.textContent = tabConfig.emptyHint;
      }
    }
  }

  // ================= MODE 1: TRANSFORM POTION (2-STAGE) =================
  function currentPotion() {
    return state.currentItem.potion || pickNextItem('potion');
  }

  function isTruePolyphoneCompareItem(item) {
    if (!item || !Array.isArray(item.items) || item.items.length < 2) return false;
    const chars = new Set(item.items.map((e) => String(e.targetChar || '').trim()).filter(Boolean));
    const answers = new Set(item.items.map((e) => String(e.answer || '').trim()).filter(Boolean));
    return chars.size === 1 && answers.size >= 2;
  }

  function playPotionCompareVoice(item, opts = {}) {
    if (!item) return;
    if (isTruePolyphoneCompareItem(item) && !item.ttsOnly) {
      playItemVoice(item, item.spokenKey || 'alchemy/compare-pron-q.mp3', item.spokenPrompt || item.title, null, opts);
      return;
    }
    const text = item.spokenPrompt || '課本生字注音大挑戰！請替畫面上每個詞語，選出正確的注音吧！';
    window.FarmSound.speak(text, null, opts);
  }

  function speakPotionPrompt() {
    const item = currentPotion();
    if (!item) return;
    window.FarmSound.unlockVoice();
    if (item.compareMode === 'pronunciation') {
      playPotionCompareVoice(item, { userInitiated: true });
      return;
    }
    if (state.potionStep1Done && !state.potionResolved) {
      const q2Key = item.bonus && item.bonus.mode === 'vocab' ? 'alchemy/p_q2_vocab.mp3' : 'alchemy/p_q2_poly.mp3';
      playItemVoice(item, q2Key, item.bonus.spokenQuestion, null, { userInitiated: true });
    } else {
      playItemVoice(item, `alchemy/p_q1_${item.id}.mp3`, item.spokenQuestion, null, { userInitiated: true });
    }
  }

  function highlightCharInWordHtml(word, targetChar) {
    if (window.ZhuyinRuby && (typeof window.ZhuyinRuby.renderForBook === 'function' || typeof window.ZhuyinRuby.renderHtml === 'function')) {
      return rubyHtml(word, {
        maskChars: targetChar ? [targetChar] : [],
        highlightChar: targetChar || ''
      });
    }
    return Array.from(String(word || ''))
      .map((ch) => (ch === targetChar ? `<span class="cmp-target-char">${escapeHtml(ch)}</span>` : escapeHtml(ch)))
      .join('');
  }

  function renderCompareSummaryHtml(groups) {
    if (!Array.isArray(groups) || groups.length === 0) return '';
    const colClass = groups.length === 3 ? 'cols-3' : '';
    return `
      <div class="compare-summary-box ${colClass}">
        ${groups.map((g) => `
          <div class="compare-summary-col">
            <span class="compare-summary-label">${escapeHtml(g.label)}</span>
            <span class="compare-summary-words">${g.words.map(escapeHtml).join('、')}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  function highlightWordWithRuby(sentence, targetWord) {
    const text = String(sentence || '');
    const word = String(targetWord || '');
    if (!text) return '';
    if (!word || !text.includes(word)) return rubyHtml(text);
    const parts = text.split(word);
    const wrappedTarget = `<mark class="fusion-ex-hl">${rubyHtml(word)}</mark>`;
    return parts.map((p) => rubyHtml(p)).join(wrappedTarget);
  }

  function renderFusionSentenceSummaryHtml(tasks) {
    if (!Array.isArray(tasks) || tasks.length === 0) return '';
    const colClass = tasks.length === 3 ? 'cols-3' : '';
    const rubyCls = getRubyClass();
    return `
      <div class="compare-summary-box fusion-notes-box ${colClass}">
        <div class="fusion-notes-head">📝 融合筆記・造句練習</div>
        <div class="fusion-notes-grid ${colClass}">
          ${tasks.map((tk) => {
            const sentence = String(tk.example || tk.tip || '').trim();
            const wordLabel = `${tk.resultWord}（${tk.answerRadical}部）`;
            return `
              <div class="compare-summary-col fusion-note-col">
                <div class="fusion-note-head">
                  <span class="compare-summary-label">${escapeHtml(wordLabel)}</span>
                  <button type="button" class="fusion-note-speak-btn" data-speak="${escapeHtml(sentence)}" title="朗讀造句" aria-label="朗讀「${escapeHtml(tk.resultWord)}」造句">🔊</button>
                </div>
                <div class="fusion-note-sentence ${rubyCls}">${highlightWordWithRuby(sentence, tk.resultWord)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderPotionCompareStage(item, myToken) {
    if (!els.potionCompareArena) return;
    const rewardCrystals = getRewardCrystals();
    const lowGrade = isLowGradeBook();
    const rubyCls = getRubyClass();
    const maskTarget = item.targetChar || item.char;
    els.potionLessonTag.textContent = item.lesson;
    els.potionSentence.innerHTML = `<span class="cmp-hero-title ${rubyCls}">${rubyHtml(item.title, { maskChars: maskTarget ? [maskTarget] : [] })}</span>${item.subtitle ? `<details class="cmp-hint-details"><summary class="cmp-hint-toggle">💡 點我看本頁辨析小提示（先自己想一想再看喔！）</summary><div class="cmp-hero-sub ${rubyCls}">${rubyHtml(item.subtitle, { maskChars: maskTarget ? [maskTarget] : [] })}</div></details>` : ''}`;
    setBubble(els.potionBubble, `同頁總共有 ${item.items.length} 個詞語，把每個詞語的正確注音都選出來吧！`);
    if (els.potionStep1Arena) els.potionStep1Arena.classList.add('hidden');
    els.potionBonusPanel.classList.add('hidden');
    els.potionFeedback.classList.add('hidden');
    if (els.potionTitleBanner) els.potionTitleBanner.classList.add('hidden');
    els.potionGemAward.classList.add('hidden');
    els.btnPotionNext.classList.add('hidden');

    const totalItems = item.items.length;
    let solvedCount = 0;
    const gridColClass = (totalItems === 2 || totalItems === 4) ? 'cols-2' : '';

    els.potionCompareArena.classList.remove('hidden');
    els.potionCompareArena.innerHTML = `
      <div class="compare-status-bar">
        <span id="potion-cmp-progress" class="compare-prog-pill">📊 本頁進度：0 / ${totalItems} 題</span>
      </div>
      <div class="compare-grid ${gridColClass}" id="potion-cmp-grid"></div>
      <div id="potion-cmp-summary"></div>
    `;

    const grid = document.getElementById('potion-cmp-grid');
    const progPill = document.getElementById('potion-cmp-progress');
    const summaryEl = document.getElementById('potion-cmp-summary');

    shuffle(item.items).forEach((entry) => {
      const card = document.createElement('div');
      card.className = 'compare-word-card';
      const choices = shuffle(entry.choices || item.choices || []);
      const choiceRowClass = choices.length >= 4 ? 'choices-4' : (choices.length === 3 ? 'choices-3' : '');
      card.innerHTML = `
        <div class="compare-word-text ${getRubyClass()}">${highlightCharInWordHtml(entry.word, entry.targetChar)}</div>
        <div class="compare-choice-row ${choiceRowClass}">
          ${choices.map((zy) => `<button type="button" class="compare-choice-btn" data-zy="${escapeHtml(zy)}">${escapeHtml(zy)}</button>`).join('')}
        </div>
        <div class="compare-card-badge">請選「${escapeHtml(entry.targetChar)}」讀音</div>
      `;

      const badgeEl = card.querySelector('.compare-card-badge');
      const btns = card.querySelectorAll('.compare-choice-btn');
      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (myToken !== state.stageToken || card.classList.contains('solved') || btn.disabled) return;
          window.FarmSound.unlockVoice();
          const picked = btn.dataset.zy;
          if (picked === entry.answer) {
            card.classList.add('solved');
            btn.classList.add('correct');
            btns.forEach((b) => { b.disabled = true; });
            if (badgeEl) badgeEl.textContent = `✅ 正確：${entry.answer}`;
            solvedCount += 1;
            if (progPill) progPill.textContent = `📊 本頁進度：${solvedCount} / ${totalItems} 題`;
            window.FarmSound.ding();

            if (solvedCount >= totalItems && !state.potionResolved) {
              state.potionResolved = true;
              const saveBefore = window.FarmStorage.getAlchemyState(state.gradeId);
              const potionId = SVG() ? SVG().pickPotionForItem(item.id, saveBefore.collectedPotions) : 'love';
              const potionMeta = SVG() ? SVG().getPotionMeta(potionId) : { name: '功能魔藥' };
              window.FarmStorage.recordAlchemyWin(state.gradeId, 'potions', item.id, rewardCrystals, null, potionId, null, state.currentAttemptWrong);
              const unlockedTitles = evaluateAndAwardTitles('potion');
              updateCrystalBadges();
              window.FarmSound.success();
              if (summaryEl) summaryEl.innerHTML = renderCompareSummaryHtml(item.summaryGroups);
              setBubble(els.potionBubble, `太厲害了！這 ${totalItems} 個詞語完全對比清楚囉！調配出【${potionMeta.name}】！`, 'bubble-ok');
              els.potionFeedback.className = 'alchemy-feedback ok';
              els.potionFeedback.textContent = `🧪 比一比字音全破！（獲得【${potionMeta.name}】・＋${rewardCrystals} 💎）`;
              els.potionFeedback.classList.remove('hidden');
              showTitleBanner(els.potionTitleBanner, unlockedTitles);
              showPotionAward(els.potionGemAward, potionId);
              completePotionOrOreRound('potion', item, potionId, myToken);
              els.btnPotionNext.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              playItemVoice(item, 'alchemy/p_ok2_shared.mp3', '太棒了！完全答對，成功調配出專屬功能魔藥！');
            } else {
              els.potionFeedback.className = `alchemy-feedback ok ${getRubyClass()}`.trim();
              els.potionFeedback.innerHTML = `✅ ${rubyHtml(entry.hint)}`;
              els.potionFeedback.classList.remove('hidden');
            }
          } else {
            recordAndShowMistake(els.potionMistakeBadge, item.id);
            window.FarmSound.wrong();
            btn.classList.add('wrong');
            btn.disabled = true;
            card.classList.remove('wrong-shake');
            void card.offsetWidth;
            card.classList.add('wrong-shake');
            if (badgeEl) badgeEl.textContent = `❌「${picked}」不對喔！`;
            els.potionFeedback.className = `alchemy-feedback err ${getRubyClass()}`.trim();
            els.potionFeedback.innerHTML = `想一想：「${rubyHtml(entry.word, { maskChars: [entry.targetChar] })}」怎麼念呢？`;
            els.potionFeedback.classList.remove('hidden');
          }
        });
      });

      grid.appendChild(card);
    });

    playPotionCompareVoice(item);
  }

  function renderPotionStage() {
    const item = pickNextItem('potion');
    if (!item) {
      if (state.reviewMode.potion) showChallengeCompleteModal('potion', { fromReview: true });
      return;
    }
    state.stageToken += 1;
    const myToken = state.stageToken;
    state.potionStep1Done = false;
    state.potionStep2Interacted = false;
    state.potionResolved = false;
    state.currentAttemptWrong = false;

    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    renderMistakeBadge(els.potionMistakeBadge, item.id, save);
    updateCrystalBadges();
    if (item.compareMode === 'pronunciation') {
      renderPotionCompareStage(item, myToken);
      return;
    }
    if (els.potionCompareArena) {
      els.potionCompareArena.classList.add('hidden');
      els.potionCompareArena.innerHTML = '';
    }
    els.potionLessonTag.textContent = item.lesson;
    applyRubyClass(els.potionSentence, true);
    els.potionSentence.innerHTML = `${rubyHtml(item.sentenceBefore, { maskChars: [item.char] })}<span class="blank-slot" id="potion-blank">？</span>${rubyHtml(item.sentenceAfter, { maskChars: [item.char] })}`;
    els.potionRawOrb.textContent = item.char;
    setBubble(els.potionBubble, '拖曳發光「生字魔晶球」進正確讀音的魔藥瓶，或直接點藥水瓶！');
    if (els.potionStep1Arena) els.potionStep1Arena.classList.remove('hidden');
    els.potionBonusPanel.classList.add('hidden');
    els.potionFeedback.classList.add('hidden');
    if (els.potionTitleBanner) els.potionTitleBanner.classList.add('hidden');
    els.potionGemAward.classList.add('hidden');
    els.btnPotionNext.classList.add('hidden');

    els.potionBottlesGrid.innerHTML = '';

    const chooseBottle = (bottleBtn, opt) => {
      if (state.potionStep1Done || state.potionResolved) return;
      window.FarmSound.unlockVoice();

      if (opt.zhuyin === item.answerZhuyin) {
        state.potionStep1Done = true;
        window.FarmSound.ding();
        bottleBtn.classList.add('correct');
        const blank = document.getElementById('potion-blank');
        if (blank) {
          blank.textContent = item.char;
          blank.classList.add('filled');
        }
        els.potionBottlesGrid.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        setBubble(els.potionBubble, item.spokenAnswer1, 'bubble-ok');
        els.potionFeedback.className = 'alchemy-feedback ok';
        els.potionFeedback.textContent = `✅ ${item.spokenAnswer1}`;
        els.potionFeedback.classList.remove('hidden');

        if (els.potionStep1Arena) els.potionStep1Arena.classList.add('hidden');
        renderPotionBonus(item, myToken, { deferSpeak: true });

        playItemVoice(
          item,
          `alchemy/p_ok1_${item.id}.mp3`,
          item.spokenAnswer1,
          () => {
            if (myToken !== state.stageToken || state.potionResolved || state.potionStep2Interacted) return;
            const q2Key = item.bonus && item.bonus.mode === 'vocab' ? 'alchemy/p_q2_vocab.mp3' : 'alchemy/p_q2_poly.mp3';
            playItemVoice(item, q2Key, item.bonus.spokenQuestion);
          }
        );
      } else {
        recordAndShowMistake(els.potionMistakeBadge, item.id);
        window.FarmSound.wrong();
        bottleBtn.classList.add('wrong');
        bottleBtn.disabled = true;
        setBubble(els.potionBubble, '哎呀，這個溫度不太對喔！再輕聲念念看上面的魔法題目句子！', 'bubble-smoke');
        els.potionFeedback.className = 'alchemy-feedback err';
        els.potionFeedback.textContent = '溫度不對喔，再選另一瓶藥水！';
        els.potionFeedback.classList.remove('hidden');
        window.FarmSound.playVoiceClip(
          'alchemy/potion-wrong.mp3',
          '哎呀，這個溫度不太對喔！念念看句子裡的詞語，再選一次吧！'
        );
      }
    };

    shuffle(item.options).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'potion-bottle-btn';
      btn.innerHTML = `
        ${SVG() ? SVG().renderFlaskSVG(opt.color, opt.zhuyin) : `<div>${opt.zhuyin}</div>`}
        <div class="bottle-temp-tag">${opt.tempLabel}</div>
      `;
      btn.addEventListener('click', () => chooseBottle(btn, opt));
      els.potionBottlesGrid.appendChild(btn);
    });

    playItemVoice(item, `alchemy/p_q1_${item.id}.mp3`, item.spokenQuestion);
  }

  function renderPotionBonus(item, myToken, opts = {}) {
    if (myToken !== state.stageToken) return;
    const bonus = item.bonus;
    const rewardCrystals = getRewardCrystals();

    const rubyCls = getRubyClass();
    els.potionBonusBadge.textContent = bonus.title;
    applyRubyClass(els.potionBonusQuestion, true);
    els.potionBonusQuestion.innerHTML = rubyHtml(bonus.questionText, { maskChars: [item.char] });
    els.potionBonusOptions.innerHTML = '';
    els.potionBonusPanel.classList.remove('hidden');
    if (!opts.deferSpeak) {
      setBubble(els.potionBubble, `快來挑戰進階考題：${bonus.questionText}`);
      const q2Key = bonus.mode === 'vocab' ? 'alchemy/p_q2_vocab.mp3' : 'alchemy/p_q2_poly.mp3';
      playItemVoice(item, q2Key, bonus.spokenQuestion);
    }

    shuffle(bonus.options).forEach((word) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `bonus-word-btn ${rubyCls}`.trim();
      btn.innerHTML = rubyHtml(word, bonus.mode === 'vocab' ? {} : { maskChars: [item.char] });
      btn.addEventListener('click', () => {
        if (state.potionResolved) return;
        state.potionStep2Interacted = true;
        window.FarmSound.unlockVoice();
        if (word === bonus.answerWord) {
          state.potionResolved = true;
          btn.classList.add('correct');
          els.potionBonusOptions.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          const saveBefore = window.FarmStorage.getAlchemyState(state.gradeId);
          const potionId = SVG() ? SVG().pickPotionForItem(item.id, saveBefore.collectedPotions) : 'love';
          const potionMeta = SVG() ? SVG().getPotionMeta(potionId) : { name: '功能魔藥' };
          window.FarmStorage.recordAlchemyWin(state.gradeId, 'potions', item.id, rewardCrystals, null, potionId, null, state.currentAttemptWrong);
          const unlockedTitles = evaluateAndAwardTitles('potion');
          updateCrystalBadges();
          window.FarmSound.success();
          setBubble(els.potionBubble, `${bonus.spokenAnswer} 調配出【${potionMeta.name}】！`, 'bubble-ok');
          els.potionFeedback.className = 'alchemy-feedback ok';
          els.potionFeedback.textContent = `🧪 ${bonus.spokenAnswer}（獲得【${potionMeta.name}】・＋${rewardCrystals} 💎）`;
          els.potionFeedback.classList.remove('hidden');
          showTitleBanner(els.potionTitleBanner, unlockedTitles);
          showPotionAward(els.potionGemAward, potionId);
          completePotionOrOreRound('potion', item, potionId, myToken);
          playItemVoice(item, 'alchemy/p_ok2_shared.mp3', '太棒了！完全答對，成功調配出專屬功能魔藥！');
        } else {
          recordAndShowMistake(els.potionMistakeBadge, item.id);
          window.FarmSound.stopSpeak();
          window.FarmSound.wrong();
          btn.classList.add('wrong');
          btn.disabled = true;
          if (bonus.mode === 'vocab') {
            setBubble(els.potionBubble, `「${word}」不是最合適的詞喔！再看一次「${item.char}」的正確搭配！`, 'bubble-smoke');
            els.potionFeedback.className = 'alchemy-feedback err';
            els.potionFeedback.textContent = `「${word}」不對喔！請再看看「${item.char}」的造詞提示！`;
          } else {
            const wrongReading = (bonus.distractorReadings && bonus.distractorReadings[word]) || '別的音';
            setBubble(els.potionBubble, `「${word}」的「${item.char}」念 ${wrongReading} 喔，再挑一次！`, 'bubble-smoke');
            els.potionFeedback.className = 'alchemy-feedback err';
            els.potionFeedback.textContent = `「${word}」裡的「${item.char}」念 ${wrongReading}，不是 ${bonus.targetZhuyin} 喔！`;
          }
          els.potionFeedback.classList.remove('hidden');
        }
      });
      els.potionBonusOptions.appendChild(btn);
    });
  }

  // ================= MODE 2: PHANTOM ORE CAULDRON (2-STAGE) =================
  function currentOre() {
    return state.currentItem.ore || pickNextItem('ore');
  }

  function speakCurrentOre() {
    const item = currentOre();
    if (!item) return;
    window.FarmSound.unlockVoice();
    if (item.compareMode === 'form') {
      playItemVoice(item, item.spokenKey || 'alchemy/compare-form-q.mp3', item.spokenPrompt || item.title, null, { userInitiated: true });
      return;
    }
    if (state.oreStep1Done && !state.oreResolved && item.radicalQuiz) {
      playItemVoice(item, 'alchemy/o_q2_shared.mp3', '破解筆記考驗！請看看畫面上的部首和詞語提示，選出正確的那顆礦石！', null, { userInitiated: true });
    } else {
      playItemVoice(item, `alchemy/o_q1_${item.id}.mp3`, item.spokenQuestion1, null, { userInitiated: true });
    }
  }

  function loadOreWordMeanings() {
    if (state.oreWordMeanings) return Promise.resolve(state.oreWordMeanings);
    if (state.oreWordPromise) return state.oreWordPromise;
    state.oreWordPromise = fetch('./data/ore-word-meanings.json?v=124')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((obj) => {
        state.oreWordMeanings = obj || {};
        return state.oreWordMeanings;
      })
      .catch(() => {
        state.oreWordPromise = null;
        return {};
      });
    return state.oreWordPromise;
  }

  function extractOreHintFallback(hint, word = '') {
    const raw = String(hint || '').trim();
    if (!raw) return '';
    const cleanW = String(word || '').trim();
    const isUsableDef = (seg) => {
      const bare = String(seg || '').replace(/[。！？、，\s]+$/g, '').trim();
      if (!bare || bare === cleanW || bare.length < 4) return false;
      if (/^(?:用的是|使用的是)「/.test(bare)) return false;
      return true;
    };
    const m = raw.match(/（[^：:（）]+[:：]([^（）]+)）/);
    if (m && m[1] && isUsableDef(m[1])) {
      const seg = m[1].trim();
      return /[。！？]$/.test(seg) ? seg : `${seg}。`;
    }
    const paren = raw.match(/（([^（）]{4,40})）/);
    if (paren && paren[1] && isUsableDef(paren[1])) {
      const seg = paren[1].trim();
      return /[。！？]$/.test(seg) ? seg : `${seg}。`;
    }
    return '';
  }

  function getOreWordMeaning(word, fallbackHint = '') {
    const key = String(word || '').trim();
    if (!key) return '';
    if (state.oreWordMeanings && state.oreWordMeanings[key]) {
      return state.oreWordMeanings[key];
    }
    if (typeof window.lookupOptionMeaning === 'function') {
      const hit = window.lookupOptionMeaning(key, getIdiomData());
      if (hit && hit.meaning) return hit.meaning;
    }
    return fallbackHint ? extractOreHintFallback(fallbackHint, key) : '';
  }

  function renderOreCompareStage(item, myToken) {
    if (!els.oreCompareArena) return;
    loadOreWordMeanings().then(() => {
      if (myToken !== state.stageToken) return;
      document.querySelectorAll('#ore-cmp-grid .ore-cmp-card.solved .compare-card-badge[data-word]').forEach((el) => {
        const w = el.dataset.word || '';
        const def = getOreWordMeaning(w, el.dataset.hint || '');
        if (def) {
          el.innerHTML = `<div class="ore-solved-word">✅ ${escapeHtml(w)}</div><div class="ore-solved-meaning ${getRubyClass()}">${rubyHtml(def)}</div>`;
        }
      });
    });
    const gemId = item.gemId || (SVG() ? SVG().pickGemForItem(item.id) : 'sapphire');
    const rubyCls = getRubyClass();
    els.oreLessonTag.textContent = item.lesson;
    const rawZyTag = item.sharedPart
      ? `🧩 相同部件：【${item.sharedPart}】`
      : (item.zhuyinTag || '🔍 同音／形近字同頁對照');
    els.oreZhuyinTag.textContent = String(rawZyTag).replace(/教育部《國語小字典》\s*/g, '');
    els.oreSentence.innerHTML = `<span class="cmp-hero-title ${rubyCls}">${rubyHtml(item.title)}</span>${item.subtitle ? `<details class="cmp-hint-details"><summary class="cmp-hint-toggle">💡 點我看本頁字義辨析小提示（先動腦選看看！）</summary><div class="cmp-hero-sub ${rubyCls}">${rubyHtml(item.subtitle)}</div></details>` : ''}`;
    setBubble(els.oreBubble, `把畫面上的 ${item.items.length} 個造詞一次看清楚，選出正確的國字吧！`);
    if (els.oreStep1Arena) els.oreStep1Arena.classList.add('hidden');
    els.oreStep2Panel.classList.add('hidden');
    els.oreFeedback.classList.add('hidden');
    if (els.oreTitleBanner) els.oreTitleBanner.classList.add('hidden');
    els.oreGemAward.classList.add('hidden');
    els.btnOreNext.classList.add('hidden');

    const totalItems = item.items.length;
    let solvedCount = 0;
    const pairMetaList = Array.isArray(item.pairMeta) ? item.pairMeta : [];
    const pairColClass = pairMetaList.length >= 3 ? 'cols-3' : '';
    const gridColClass = (totalItems === 2 || totalItems === 4) ? 'cols-2' : '';
    const oreChoices = Array.isArray(item.choices) ? item.choices : [];
    const choiceRowClass = oreChoices.length >= 3 ? 'choices-3' : '';

    els.oreCompareArena.classList.remove('hidden');
    els.oreCompareArena.innerHTML = `
      <div class="compare-pair-banner ${pairColClass}">
        ${pairMetaList.map((pm) => {
          const singleZy = (window.ZhuyinRuby && pm.char) ? window.ZhuyinRuby.getZhuyin(pm.char) : '';
          const rawZy = String(pm.zhuyin || '').trim();
          const dispZy = (!rawZy || rawZy.includes('／') || rawZy.includes('/'))
            ? (singleZy || rawZy)
            : rawZy;
          return `
          <div class="compare-pair-chip">
            <span class="pair-big-char">${escapeHtml(pm.char)}</span>
            <div>
              <div class="pair-meta-top">${escapeHtml(dispZy)}${pm.radical ? `・${escapeHtml(pm.radical)}` : ''}</div>
            </div>
          </div>
          `;
        }).join('')}
      </div>
      <div class="compare-status-bar">
        <span id="ore-cmp-progress" class="compare-prog-pill">📊 本頁進度：0 / ${totalItems} 題</span>
      </div>
      <div class="compare-grid ${gridColClass}" id="ore-cmp-grid"></div>
      <div id="ore-cmp-summary"></div>
    `;

    const grid = document.getElementById('ore-cmp-grid');
    const progPill = document.getElementById('ore-cmp-progress');
    const summaryEl = document.getElementById('ore-cmp-summary');

    shuffle(item.items).forEach((entry) => {
      const shuffledOreChoices = shuffle(oreChoices);
      const card = document.createElement('div');
      card.className = 'compare-word-card ore-cmp-card';
      card.innerHTML = `
        <div class="compare-word-text ${rubyCls}">
          <span>${rubyHtml(entry.before)}</span><span class="cmp-char-blank">？</span><span>${rubyHtml(entry.after)}</span>
        </div>
        <div class="compare-choice-row ${choiceRowClass}">
          ${shuffledOreChoices.map((ch) => `<button type="button" class="compare-choice-btn char-btn" data-ch="${escapeHtml(ch)}">${escapeHtml(ch)}</button>`).join('')}
        </div>
        <div class="compare-card-badge">選對字填入空格</div>
      `;

      const blankEl = card.querySelector('.cmp-char-blank');
      const badgeEl = card.querySelector('.compare-card-badge');
      const btns = card.querySelectorAll('.compare-choice-btn');
      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (myToken !== state.stageToken || card.classList.contains('solved') || btn.disabled) return;
          window.FarmSound.unlockVoice();
          const picked = btn.dataset.ch;
          if (picked === entry.answer) {
            card.classList.add('solved');
            btn.classList.add('correct');
            btns.forEach((b) => { b.disabled = true; });
            if (blankEl) {
              blankEl.textContent = entry.answer;
              blankEl.classList.add('filled');
            }
            if (badgeEl) {
              badgeEl.dataset.word = entry.word;
              badgeEl.dataset.hint = entry.hint || '';
              const def = getOreWordMeaning(entry.word, entry.hint);
              badgeEl.innerHTML = def
                ? `<div class="ore-solved-word">✅ ${escapeHtml(entry.word)}</div><div class="ore-solved-meaning ${rubyCls}">${rubyHtml(def)}</div>`
                : `<div class="ore-solved-word">✅ ${escapeHtml(entry.word)}</div>`;
              if (!state.oreWordMeanings) {
                loadOreWordMeanings().then(() => {
                  if (myToken !== state.stageToken) return;
                  const fullDef = getOreWordMeaning(entry.word, entry.hint);
                  if (fullDef) {
                    badgeEl.innerHTML = `<div class="ore-solved-word">✅ ${escapeHtml(entry.word)}</div><div class="ore-solved-meaning ${rubyCls}">${rubyHtml(fullDef)}</div>`;
                  }
                });
              }
            }
            solvedCount += 1;
            if (progPill) progPill.textContent = `📊 本頁進度：${solvedCount} / ${totalItems} 題`;
            window.FarmSound.ding();

            if (solvedCount >= totalItems && !state.oreResolved) {
              state.oreResolved = true;
              window.FarmStorage.recordAlchemyWin(state.gradeId, 'ores', item.id, 1, gemId, null, null, state.currentAttemptWrong);
              const unlockedTitles = evaluateAndAwardTitles('ore');
              updateCrystalBadges();
              window.FarmSound.success();
              if (summaryEl) summaryEl.innerHTML = renderCompareSummaryHtml(item.summaryGroups);
              setBubble(els.oreBubble, `太讚了！這組同部件／形近字的 ${totalItems} 個詞都分辨得一清二楚！`, 'bubble-ok');
              els.oreFeedback.className = 'alchemy-feedback ok';
              els.oreFeedback.textContent = `💎 比一比字形全破！（＋1 💎）`;
              els.oreFeedback.classList.remove('hidden');
              showTitleBanner(els.oreTitleBanner, unlockedTitles);
              showGemAward(els.oreGemAward, gemId);
              completePotionOrOreRound('ore', item, gemId, myToken);
              els.btnOreNext.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              playItemVoice(item, 'alchemy/o_ok2_shared.mp3', '答對了！恭喜鍛造出閃亮的傳奇寶石！');
            } else {
              els.oreFeedback.className = `alchemy-feedback ok ${rubyCls}`.trim();
              els.oreFeedback.innerHTML = `✅ ${rubyHtml(entry.hint)}`;
              els.oreFeedback.classList.remove('hidden');
            }
          } else {
            recordAndShowMistake(els.oreMistakeBadge, item.id);
            window.FarmSound.wrong();
            btn.classList.add('wrong');
            btn.disabled = true;
            card.classList.remove('wrong-shake');
            void card.offsetWidth;
            card.classList.add('wrong-shake');
            if (badgeEl) badgeEl.textContent = `❌「${picked}」不對喔`;
            els.oreFeedback.className = 'alchemy-feedback err';
            els.oreFeedback.textContent = `「${picked}」不對喔！看看上方部件與詞義提示，再選另一個字吧！`;
            els.oreFeedback.classList.remove('hidden');
          }
        });
      });

      grid.appendChild(card);
    });

    playItemVoice(item, item.spokenKey || 'alchemy/compare-form-q.mp3', item.spokenPrompt || item.title);
  }

  function renderOreStage() {
    const item = pickNextItem('ore');
    if (!item) {
      if (state.reviewMode.ore) showChallengeCompleteModal('ore', { fromReview: true });
      return;
    }
    state.stageToken += 1;
    const myToken = state.stageToken;
    state.oreStep1Done = false;
    state.oreStep2Interacted = false;
    state.oreResolved = false;
    state.currentAttemptWrong = false;

    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    renderMistakeBadge(els.oreMistakeBadge, item.id, save);
    updateCrystalBadges();
    if (item.compareMode === 'form') {
      renderOreCompareStage(item, myToken);
      return;
    }
    if (els.oreCompareArena) {
      els.oreCompareArena.classList.add('hidden');
      els.oreCompareArena.innerHTML = '';
    }
    els.oreLessonTag.textContent = item.lesson;
    els.oreZhuyinTag.textContent = `🔊 目標讀音：${item.zhuyin}`;
    applyRubyClass(els.oreSentence, true);
    els.oreSentence.innerHTML = `${rubyHtml(item.sentenceBefore)}<span class="blank-slot" id="ore-blank">？</span>${rubyHtml(item.sentenceAfter)}`;

    setBubble(els.oreBubble, '聽一聽題目，把正確的「同音礦石」投入大鍋！');
    if (els.oreStep1Arena) els.oreStep1Arena.classList.remove('hidden');
    els.oreCauldronZone.className = 'cauldron-zone';
    els.oreCauldronArt.innerHTML = SVG() ? SVG().renderCauldronSVG('idle') : '';
    els.oreCauldronStatus.textContent = '拖曳正確礦石投入大鍋或直接點擊！';
    els.oreStep2Panel.classList.add('hidden');
    els.oreFeedback.classList.add('hidden');
    if (els.oreTitleBanner) els.oreTitleBanner.classList.add('hidden');
    els.oreGemAward.classList.add('hidden');
    els.btnOreNext.classList.add('hidden');

    els.oreGemsGrid.innerHTML = '';

    const submitOre = (gemEl, ch) => {
      if (state.oreStep1Done || state.oreResolved || gemEl.classList.contains('disabled')) return;
      window.FarmSound.unlockVoice();

      if (ch === item.answerChar) {
        state.oreStep1Done = true;
        gemEl.classList.add('correct');
        els.oreGemsGrid.querySelectorAll('.ore-gem-card').forEach((g) => g.classList.add('disabled'));
        const blank = document.getElementById('ore-blank');
        if (blank) {
          blank.textContent = item.answerChar;
          blank.classList.add('filled');
        }
        els.oreCauldronZone.className = 'cauldron-zone cauldron-golden';
        els.oreCauldronArt.innerHTML = SVG() ? SVG().renderCauldronSVG('golden') : '';
        els.oreCauldronStatus.textContent = `✨ 煉出純淨「${item.answerChar}」！`;
        window.FarmSound.ding();
        setBubble(els.oreBubble, item.spokenAnswer1, 'bubble-ok');
        els.oreFeedback.className = 'alchemy-feedback ok';
        els.oreFeedback.textContent = `✅ ${item.knowledge}`;
        els.oreFeedback.classList.remove('hidden');

        if (els.oreStep1Arena) els.oreStep1Arena.classList.add('hidden');
        renderOreStep2(item, myToken, { deferSpeak: true });

        playItemVoice(
          item,
          'alchemy/o_ok1_shared.mp3',
          '答對了！選出正確的生字礦石！接著挑戰破解筆記的部首聯想題！',
          () => {
            if (myToken !== state.stageToken || state.oreResolved || state.oreStep2Interacted) return;
            if (item.radicalQuiz) {
              playItemVoice(item, 'alchemy/o_q2_shared.mp3', '破解筆記考驗！請看看畫面上的部首和詞語提示，選出正確的那顆礦石！');
            }
          }
        );
      } else {
        recordAndShowMistake(els.oreMistakeBadge, item.id);
        gemEl.classList.add('wrong', 'disabled');
        els.oreCauldronZone.classList.remove('cauldron-smoke');
        void els.oreCauldronZone.offsetWidth;
        els.oreCauldronZone.classList.add('cauldron-smoke');
        els.oreCauldronArt.innerHTML = SVG() ? SVG().renderCauldronSVG('smoke') : '';
        els.oreCauldronStatus.textContent = '💨 噗！冒黑煙啦！';
        window.FarmSound.fail();
        setBubble(els.oreBubble, `📜 破解筆記：${item.spokenCrack}`, 'bubble-smoke');
        els.oreFeedback.className = 'alchemy-feedback note';
        els.oreFeedback.textContent = `📜 破解筆記：「${ch}」不對喔！${item.spokenCrack}`;
        els.oreFeedback.classList.remove('hidden');
        playItemVoice(item, 'alchemy/ore-crack-tip.mp3', '噗！冒黑煙啦！快看看畫面上的破解筆記，再選一顆正確的礦石吧！');
      }
    };

    shuffle(item.options).forEach((ch) => {
      const gem = document.createElement('button');
      gem.type = 'button';
      gem.className = 'ore-gem-card';
      gem.innerHTML = `<span class="ore-char">${ch}</span><span class="ore-sub">投入大鍋／點擊</span>`;
      makeDraggable(gem, {
        isDisabled: () => state.oreStep1Done || state.oreResolved || gem.classList.contains('disabled'),
        getTargets: () => [els.oreCauldronZone],
        onDrop: () => submitOre(gem, ch),
        onTap: () => submitOre(gem, ch)
      });
      els.oreGemsGrid.appendChild(gem);
    });

    playItemVoice(item, `alchemy/o_q1_${item.id}.mp3`, item.spokenQuestion1);
  }

  function renderOreStep2(item, myToken, opts = {}) {
    if (myToken !== state.stageToken || !item.radicalQuiz) return;
    const rq = item.radicalQuiz;
    const gemId = item.gemId || (SVG() ? SVG().pickGemForItem(item.id) : 'sapphire');

    els.oreStep2Question.textContent = rq.prompt;
    els.oreStep2Options.innerHTML = '';
    els.oreStep2Panel.classList.remove('hidden');
    if (!opts.deferSpeak) {
      setBubble(els.oreBubble, rq.prompt);
      playItemVoice(item, 'alchemy/o_q2_shared.mp3', '破解筆記考驗！請看看畫面上的部首和詞語提示，選出正確的那顆礦石！');
    }

    shuffle(rq.options).forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bonus-word-btn';
      btn.textContent = ch;
      btn.addEventListener('click', () => {
        if (state.oreResolved) return;
        state.oreStep2Interacted = true;
        window.FarmSound.unlockVoice();
        if (ch === rq.answerChar) {
          state.oreResolved = true;
          btn.classList.add('correct');
          els.oreStep2Options.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          window.FarmStorage.recordAlchemyWin(state.gradeId, 'ores', item.id, 1, gemId, null, null, state.currentAttemptWrong);
          const unlockedTitles = evaluateAndAwardTitles('ore');
          updateCrystalBadges();
          window.FarmSound.success();
          setBubble(els.oreBubble, rq.spokenAnswer, 'bubble-ok');
          els.oreFeedback.className = 'alchemy-feedback ok';
          els.oreFeedback.textContent = `💎 ${rq.spokenAnswer}（＋1 💎）`;
          els.oreFeedback.classList.remove('hidden');
          showTitleBanner(els.oreTitleBanner, unlockedTitles);
          showGemAward(els.oreGemAward, gemId);
          completePotionOrOreRound('ore', item, gemId, myToken);
          playItemVoice(item, 'alchemy/o_ok2_shared.mp3', '答對了！恭喜鍛造出閃亮的傳奇寶石！');
        } else {
          recordAndShowMistake(els.oreMistakeBadge, item.id);
          window.FarmSound.wrong();
          btn.classList.add('wrong');
          btn.disabled = true;
          setBubble(els.oreBubble, `「${ch}」不是喔！再看看部首「${rq.answerRadical}」提示！`, 'bubble-smoke');
          els.oreFeedback.className = 'alchemy-feedback err';
          els.oreFeedback.textContent = `「${ch}」不對喔，提示是「${rq.answerRadical}」！`;
          els.oreFeedback.classList.remove('hidden');
          window.FarmSound.playVoiceClip('alchemy/ore-q2-wrong.mp3', '再仔細看看部首聯想提示，選出正確的那顆礦石喔！');
        }
      });
      els.oreStep2Options.appendChild(btn);
    });
  }

  // ================= MODE 3: ELEMENT FUSION CIRCLE =================
  function currentFusionTask() {
    return state.currentItem.fusion || pickNextItem('fusion');
  }

  function speakFusionPrompt() {
    const entry = currentFusionTask();
    if (!entry || !entry.task) return;
    window.FarmSound.unlockVoice();
    if (entry.circle && entry.circle.samePageGroup) {
      playItemVoice(
        entry.circle,
        'alchemy/compare-fusion-q.mp3',
        '同部件融合大挑戰！畫面上這些詞語都有相同的核心部件，看清楚上下左右的結構，幫每個詞語選出正確的構字部件吧！',
        null,
        { userInitiated: true }
      );
      return;
    }
    playItemVoice(entry.task, `alchemy/f_q_${entry.task.id}.mp3`, entry.task.spokenQuestion, null, { userInitiated: true });
  }

  function renderFusionTabs(activeCircleId) {
    const items = getLessonItems('fusion', state.selectedLessons);
    const seen = new Set();
    const circles = [];
    items.forEach((it) => {
      if (!seen.has(it.circle.id)) {
        seen.add(it.circle.id);
        circles.push(it.circle);
      }
    });
    const stemCounts = {};
    circles.forEach((c) => {
      const s = c.displayStem || c.stem;
      stemCounts[s] = (stemCounts[s] || 0) + 1;
    });
    els.fusionTabs.innerHTML = '';
    circles.forEach((c) => {
      const s = c.displayStem || c.stem;
      const ln = c.lessonNum || (c.tasks && c.tasks[0] && c.tasks[0].lessonNum) || '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `fusion-tab-btn ${c.id === activeCircleId ? 'active' : ''}`;
      btn.textContent = (stemCounts[s] > 1 && ln) ? `核心【${s}】·第${ln}課` : `核心【${s}】`;
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.reviewMode.fusion = false;
        state.reviewQueue.fusion = [];
        renderFusionStage(c.id);
      });
      els.fusionTabs.appendChild(btn);
    });
  }

  function renderFusionCompareStage(entry, myToken) {
    if (!els.fusionCompareArena) return;
    const circle = entry.circle;
    const tasks = entry.tasks || circle.tasks || [];
    const totalItems = tasks.length;
    const displayStem = circle.displayStem || circle.stem;
    let solvedCount = 0;

    renderFusionTabs(circle.id);
    updateCrystalBadges();
    els.fusionLessonTag.textContent = tasks[0] ? tasks[0].lesson : `第${state.lessonNum}課`;
    els.fusionMissionText.innerHTML = `<span class="cmp-hero-title">🔮 同部件融合陣：核心【${escapeHtml(displayStem)}】家族（${totalItems} 字同頁挑戰）</span>${circle.subtitle ? `<details class="cmp-hint-details"><summary class="cmp-hint-toggle">💡 點我看本頁融合小提示（先想想再偷看喔！）</summary><div class="cmp-hero-sub">${escapeHtml(circle.subtitle)}</div></details>` : ''}`;
    setBubble(els.fusionBubble, `這 ${totalItems} 個字都有相同的核心部件「${displayStem}」，看準上下左右位置，替每個詞語選出正確的構字部件吧！`);

    if (els.fusionStep1Arena) els.fusionStep1Arena.classList.add('hidden');
    const giftOverlayEl = document.getElementById('fusion-gift-overlay');
    if (giftOverlayEl) giftOverlayEl.classList.add('hidden');
    els.fusionResultBadge.classList.add('hidden');
    els.fusionFeedback.classList.add('hidden');
    if (els.fusionTitleBanner) els.fusionTitleBanner.classList.add('hidden');
    els.fusionGemAward.classList.add('hidden');
    els.btnFusionNext.classList.add('hidden');

    const gridColClass = (totalItems === 2 || totalItems === 4) ? 'cols-2' : '';
    const runes = Array.isArray(circle.runes) ? circle.runes : [];
    const choiceRowClass = runes.length === 4 ? 'choices-4' : 'choices-3';
    const stemHtml = typeof window.renderFusionStemVisual === 'function'
      ? window.renderFusionStemVisual(circle)
      : escapeHtml(displayStem);

    els.fusionCompareArena.classList.remove('hidden');
    els.fusionCompareArena.innerHTML = `
      <div class="compare-status-bar">
        <span id="fusion-cmp-progress" class="compare-prog-pill">🔮 本頁進度：0 / ${totalItems} 字</span>
      </div>
      <div class="compare-grid ${gridColClass}" id="fusion-cmp-grid"></div>
      <div id="fusion-cmp-summary"></div>
    `;

    const grid = document.getElementById('fusion-cmp-grid');
    const progPill = document.getElementById('fusion-cmp-progress');
    const summaryEl = document.getElementById('fusion-cmp-summary');

    shuffle(tasks).forEach((t) => {
      const shuffledRunes = shuffle(runes);
      const layoutInfo = typeof window.getFusionLayout === 'function'
        ? window.getFusionLayout(t.resultChar, circle.stem, t.answerRadical)
        : { layout: 'lr', label: '左右結構・部件在左 ＋ 核心在右', radPlaceholder: '＋左部件' };

      const card = document.createElement('div');
      card.className = 'compare-word-card fusion-cmp-card';
      const blankZyText = escapeHtml(t.resultZhuyin || '');
      const zySpan = blankZyText ? `<span class="cmp-blank-zy">${blankZyText}</span>` : '';
      const isBlankAtStart = !t.before && Boolean(t.after);
      const blankGroupHtml = isBlankAtStart
        ? `<span class="cmp-blank-group zy-left">${zySpan}<span class="cmp-char-blank">？</span></span>`
        : `<span class="cmp-blank-group zy-right"><span class="cmp-char-blank">？</span>${zySpan}</span>`;
      const spokenWordAndMeaning = t.clue
        ? `${t.resultWord || t.resultChar}，意思是：${t.clue}`
        : (t.resultWord || t.resultChar);
      const lowGrade = isLowGradeBook();
      const maskedClue = t.resultChar && t.clue
        ? String(t.clue).split(t.resultChar).join('＿')
        : (t.clue || '');
      card.innerHTML = `
        <div class="fusion-mini-eq layout-${escapeHtml(layoutInfo.layout)}" data-layout="${escapeHtml(layoutInfo.layout)}">
          <div class="mini-rad-slot">${escapeHtml(layoutInfo.radPlaceholder)}</div>
          <span class="mini-plus">＋</span>
          <div class="mini-stem-stone ${circle.stemVisualType ? `stem-${escapeHtml(circle.stemVisualType)}` : ''}">${stemHtml}</div>
        </div>
        <div class="compare-word-text fusion-word-row ${getRubyClass()}">
          <span>${rubyHtml(t.before)}</span>${blankGroupHtml}<span>${rubyHtml(t.after)}</span>
          <button type="button" class="fusion-word-speak-btn" title="朗讀「${escapeHtml(t.resultWord)}」與詞義" aria-label="朗讀「${escapeHtml(t.resultWord)}」與詞義">🔊</button>
        </div>
        <div class="compare-choice-row ${choiceRowClass}">
          ${shuffledRunes.map((r) => `<button type="button" class="compare-choice-btn rune-btn" data-rad="${escapeHtml(r.radical)}"><span class="mini-rune-ico">${escapeHtml(r.icon)}</span><span>${escapeHtml(r.radical)}</span></button>`).join('')}
        </div>
        <div class="fusion-clue-desc ${getRubyClass()}"><span class="fusion-clue-label">💡 詞義：</span><span class="fusion-clue-body">${rubyHtml(maskedClue)}</span></div>
      `;

      const radSlot = card.querySelector('.mini-rad-slot');
      const blankEl = card.querySelector('.cmp-char-blank');
      const clueBodyEl = card.querySelector('.fusion-clue-body');
      const btns = card.querySelectorAll('.compare-choice-btn');
      const speakWordBtn = card.querySelector('.fusion-word-speak-btn');

      if (speakWordBtn) {
        speakWordBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          window.FarmSound.unlockVoice();
          speakWordBtn.classList.remove('speaking');
          void speakWordBtn.offsetWidth;
          speakWordBtn.classList.add('speaking');
          window.FarmSound.speak(spokenWordAndMeaning, () => {
            speakWordBtn.classList.remove('speaking');
          }, { userInitiated: true });
        });
      }

      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (myToken !== state.stageToken || card.classList.contains('solved') || btn.disabled) return;
          window.FarmSound.unlockVoice();
          const pickedRad = btn.dataset.rad;
          if (pickedRad === t.answerRadical) {
            card.classList.add('solved');
            btn.classList.add('correct');
            btns.forEach((b) => { b.disabled = true; });
            if (radSlot) {
              radSlot.textContent = pickedRad;
              radSlot.classList.add('filled');
            }
            if (blankEl) {
              blankEl.textContent = t.resultChar;
              blankEl.classList.add('filled');
            }
            if (clueBodyEl && t.clue) {
              clueBodyEl.innerHTML = rubyHtml(t.clue);
            }
            const eqBox = card.querySelector('.fusion-mini-eq');
            if (eqBox) {
              eqBox.classList.remove('fusion-spark-active');
              void eqBox.offsetWidth;
              eqBox.classList.add('fusion-spark-active');
            }
            spawnCardFusionFx(card, t.resultChar, t.resultWord);
            solvedCount += 1;
            if (progPill) progPill.textContent = `🔮 本頁進度：${solvedCount} / ${totalItems} 字`;
            window.FarmSound.ding();

            if (solvedCount >= totalItems && !state.fusionResolved) {
              state.fusionResolved = true;
              const saveBefore = window.FarmStorage.getAlchemyState(state.gradeId);
              const spellId = SVG() ? SVG().pickSpellForItem(circle.id, saveBefore.collectedSpells) : 'flame';
              const spellMeta = SVG() ? SVG().getSpellMeta(spellId) : { name: '元素魔法' };
              window.FarmStorage.recordAlchemyWin(state.gradeId, 'fusions', circle.id, 1, null, null, spellId, state.currentAttemptWrong);
              if (!state.currentAttemptWrong && state.sessionWrongIds.fusion) {
                state.sessionWrongIds.fusion.delete(circle.id);
              }
              const wasReview = state.reviewMode.fusion;
              if (wasReview) {
                state.reviewQueue.fusion = state.reviewQueue.fusion.filter((id) => id !== circle.id);
              }
              const unlockedTitles = evaluateAndAwardTitles('fusion');
              updateCrystalBadges();
              window.FarmSound.success();
              if (summaryEl) {
                summaryEl.innerHTML = '';
              }
              setBubble(els.fusionBubble, `太神了！核心【${displayStem}】家族全部融合成功！習得【${spellMeta.name}】！`, 'bubble-ok');
              els.fusionFeedback.className = 'alchemy-feedback ok';
              els.fusionFeedback.textContent = `🔮 核心【${displayStem}】全族破關！（習得【${spellMeta.name}】・＋1 💎）`;
              els.fusionFeedback.classList.remove('hidden');
              showTitleBanner(els.fusionTitleBanner, unlockedTitles);
              showSpellAward(els.fusionGemAward, spellId);
              const fStatus = getModeScopeStatus('fusion');
              const fusionAllFinished = wasReview ? state.reviewQueue.fusion.length === 0 : fStatus.allDone;
              els.btnFusionNext.textContent = fusionAllFinished ? '🎉 查看魔法元素完成總結 →' : '下一個融合任務 →';
              els.btnFusionNext.classList.remove('hidden');
              setTimeout(() => {
                if (myToken === state.stageToken) {
                  showFusionGiftCelebration(circle, spellId, spellMeta, tasks, {
                    allFinished: fusionAllFinished,
                    fromReview: wasReview
                  });
                }
              }, 380);
            } else {
              els.fusionFeedback.className = 'alchemy-feedback ok';
              els.fusionFeedback.textContent = `✅ ${t.tip}`;
              els.fusionFeedback.classList.remove('hidden');
            }
          } else {
            recordAndShowMistake(els.fusionMistakeBadge, circle.id);
            window.FarmSound.wrong();
            btn.classList.add('wrong');
            btn.disabled = true;
            card.classList.remove('wrong-shake');
            void card.offsetWidth;
            card.classList.add('wrong-shake');
            els.fusionFeedback.className = 'alchemy-feedback err';
            els.fusionFeedback.textContent = `「${pickedRad}」不對喔！再看看詞語提示「${t.clue}」想想需要哪種部件元素！`;
            els.fusionFeedback.classList.remove('hidden');
            window.FarmSound.playVoiceClip(
              'alchemy/fusion-wrong.mp3',
              '差一點點！再讀一次任務提示，想想看需要哪一種部件元素喔！'
            );
          }
        });
      });

      grid.appendChild(card);
    });

    playItemVoice(
      circle,
      'alchemy/compare-fusion-q.mp3',
      '同部件融合大挑戰！畫面上這些詞語都有相同的核心部件，看清楚上下左右的結構，幫每個詞語選出正確的構字部件吧！'
    );
  }

  function renderFusionStage(preferredCircleId = null) {
    const entry = pickNextItem('fusion', preferredCircleId);
    if (!entry) {
      if (state.reviewMode.fusion) {
        showChallengeCompleteModal('fusion', { fromReview: true });
      }
      return;
    }
    const { circle, task } = entry;
    state.stageToken += 1;
    const myToken = state.stageToken;
    state.fusionResolved = false;
    state.currentAttemptWrong = false;

    const saveForBadge = window.FarmStorage.getAlchemyState(state.gradeId);
    renderMistakeBadge(els.fusionMistakeBadge, entry.id, saveForBadge);

    if (circle.samePageGroup) {
      renderFusionCompareStage(entry, myToken);
      return;
    }
    if (els.fusionCompareArena) {
      els.fusionCompareArena.classList.add('hidden');
      els.fusionCompareArena.innerHTML = '';
    }
    if (els.fusionStep1Arena) {
      els.fusionStep1Arena.classList.remove('hidden');
    }

    renderFusionTabs(circle.id);
    updateCrystalBadges();
    els.fusionLessonTag.textContent = task.lesson;
    els.fusionMissionText.textContent = task.prompt;
    els.fusionStemStone.textContent = circle.stem;
    const layoutInfo = typeof window.getFusionLayout === 'function'
      ? window.getFusionLayout(task.resultChar, circle.stem, task.answerRadical)
      : { layout: 'lr', label: '左右結構・部件在左 ＋ 核心在右', radPlaceholder: '＋左部件' };
    if (els.fusionLayoutHint) {
      els.fusionLayoutHint.classList.add('hidden');
    }
    if (els.fusionEquation) {
      els.fusionEquation.className = `fusion-equation layout-${layoutInfo.layout}`;
    }
    els.fusionRadicalSlot.textContent = layoutInfo.radPlaceholder;
    els.fusionRadicalSlot.classList.remove('filled');
    els.fusionCircleRing.className = 'fusion-circle-ring';
    if (els.fusionArcaneBg && SVG() && !els.fusionArcaneBg.innerHTML) {
      els.fusionArcaneBg.innerHTML = SVG().renderMagicCircleBgSVG();
    }
    setBubble(els.fusionBubble, '把正確的「部件元素符文」推進魔法陣（或直接點擊符文）！');
    els.fusionResultBadge.classList.add('hidden');
    els.fusionFeedback.classList.add('hidden');
    if (els.fusionTitleBanner) els.fusionTitleBanner.classList.add('hidden');
    els.fusionGemAward.classList.add('hidden');
    els.btnFusionNext.classList.add('hidden');

    els.fusionRunesGrid.innerHTML = '';

    const applyRune = (runeEl, rune) => {
      if (state.fusionResolved || runeEl.classList.contains('disabled')) return;
      window.FarmSound.unlockVoice();

      if (rune.radical === task.answerRadical) {
        state.fusionResolved = true;
        runeEl.classList.add('correct');
        els.fusionRunesGrid.querySelectorAll('.rune-chip').forEach((r) => r.classList.add('disabled'));
        els.fusionRadicalSlot.textContent = rune.radical;
        els.fusionRadicalSlot.classList.add('filled');
        els.fusionCircleRing.className = 'fusion-circle-ring fusion-burst';
        els.fusionResultBadge.textContent = `＝ ${task.resultChar}（${task.resultZhuyin}・${task.resultWord}）`;
        els.fusionResultBadge.classList.remove('hidden');

        const saveBefore = window.FarmStorage.getAlchemyState(state.gradeId);
        const spellId = SVG() ? SVG().pickSpellForItem(task.id, saveBefore.collectedSpells) : 'flame';
        const spellMeta = SVG() ? SVG().getSpellMeta(spellId) : { name: '元素魔法' };
        window.FarmStorage.recordAlchemyWin(state.gradeId, 'fusions', task.id, 1, null, null, spellId, state.currentAttemptWrong);
        const unlockedTitles = evaluateAndAwardTitles('fusion');
        updateCrystalBadges();
        window.FarmSound.success();
        setBubble(els.fusionBubble, `${task.spokenAnswer} 習得【${spellMeta.name}】！`, 'bubble-ok');
        els.fusionFeedback.className = 'alchemy-feedback ok';
        els.fusionFeedback.textContent = `🔮 ${task.tip}（習得【${spellMeta.name}】・＋1 💎）`;
        els.fusionFeedback.classList.remove('hidden');
        showTitleBanner(els.fusionTitleBanner, unlockedTitles);
        showSpellAward(els.fusionGemAward, spellId);
        els.btnFusionNext.classList.remove('hidden');
        playItemVoice(task, `alchemy/f_ok_${task.id}.mp3`, task.spokenAnswer);
      } else {
        recordAndShowMistake(els.fusionMistakeBadge, entry.id);
        runeEl.classList.add('wrong', 'disabled');
        els.fusionCircleRing.classList.remove('fusion-shake');
        void els.fusionCircleRing.offsetWidth;
        els.fusionCircleRing.classList.add('fusion-shake');
        window.FarmSound.wrong();
        setBubble(els.fusionBubble, `「${rune.name}」不對喔，看看上面的任務提示再選一個元素！`, 'bubble-smoke');
        els.fusionFeedback.className = 'alchemy-feedback err';
        els.fusionFeedback.textContent = `「${rune.name}」無法融合出目標字喔，再試試看！`;
        els.fusionFeedback.classList.remove('hidden');
        window.FarmSound.playVoiceClip(
          'alchemy/fusion-wrong.mp3',
          '差一點點！再讀一次任務提示，想想看需要哪一種部件元素喔！'
        );
      }
    };

    shuffle(circle.runes).forEach((rune) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'rune-chip';
      chip.style.setProperty('--rune-color', rune.color);
      chip.innerHTML = `
        <span class="rune-icon">${rune.icon}</span>
        <span class="rune-rad">${rune.radical}</span>
        <span class="rune-name">${rune.name}</span>
      `;
      makeDraggable(chip, {
        isDisabled: () => state.fusionResolved || chip.classList.contains('disabled'),
        getTargets: () => [els.fusionCircleRing],
        onDrop: () => applyRune(chip, rune),
        onTap: () => applyRune(chip, rune)
      });
      els.fusionRunesGrid.appendChild(chip);
    });

    playItemVoice(task, `alchemy/f_q_${task.id}.mp3`, task.spokenQuestion);
  }

  // ================= MODE 4: IDIOM ORIGIN & MEANING TRIAL =================
  function currentIdiom() {
    return state.currentItem.idiom || pickNextItem('idiom');
  }

  function speakCurrentIdiom() {
    const item = currentIdiom();
    if (!item) return;
    window.FarmSound.unlockVoice();
    const variant = state.currentIdiomVariant;
    if (item.isMoeDict || (variant && !variant.useOriginalClip)) {
      window.FarmSound.speak((variant && variant.spokenQuestion) || item.spokenQuestion, null, { userInitiated: true });
    } else {
      playItemVoice(item, `alchemy/i_q_${item.id}.mp3`, (variant && variant.spokenQuestion) || item.spokenQuestion, null, { userInitiated: true });
    }
  }

  function syncIdiomSubmodeUi() {
    cacheEls();
    const isMoe = state.idiomSubMode === 'moe';
    if (els.btnIdiomModeLesson) {
      els.btnIdiomModeLesson.classList.toggle('active', !isMoe);
      els.btnIdiomModeLesson.textContent = isGrade1Book() ? '📖 生活詞語' : '📖 本課生字';
    }
    if (els.btnIdiomModeMoe) els.btnIdiomModeMoe.classList.toggle('active', isMoe);
    if (els.btnIdiomOpenMoeDict) {
      els.btnIdiomOpenMoeDict.textContent = isGrade1Book() ? '📖 翻閱詞語／成語典' : '📖 翻閱成語字典';
    }
    if (els.idiomMoeFilterWrap) els.idiomMoeFilterWrap.classList.toggle('hidden', !isMoe);

    const dict = window.MoeIdiomDict;
    if (isMoe && dict && dict.isMainLoaded()) {
      const sel = els.idiomMoeBopomofoSelect;
      if (sel && sel.options.length <= 1) {
        const counts = dict.getCounts();
        const optsHtml = [`<option value="all">全部注音（${counts.main} 條）</option>`];
        dict.getBopomofoList('main').forEach(({ b, count }) => {
          optsHtml.push(`<option value="${escapeHtml(b)}">${escapeHtml(b)} 音開頭（${count} 條）</option>`);
        });
        sel.innerHTML = optsHtml.join('');
      }
      if (sel) sel.value = state.moeBopomofo || 'all';
      const prog = dict.getProgress();
      if (els.btnIdiomMoeReview) {
        const wrongCnt = (prog.wrong || []).length;
        els.btnIdiomMoeReview.classList.toggle('hidden', wrongCnt === 0);
        els.btnIdiomMoeReview.classList.toggle('active', Boolean(state.moeReviewMode));
        els.btnIdiomMoeReview.textContent = state.moeReviewMode
          ? `🔥 返回全部成語`
          : `🔥 錯題複習（${wrongCnt}）`;
      }
    }
  }

  function isWordItem(item) {
    return Boolean(
      item && (
        item.isWordQuiz ||
        (window.isNonIdiomWord && window.isNonIdiomWord(item.idiom))
      )
    );
  }

  function populateIdiomExtraRows(item) {
    const dict = window.MoeIdiomDict;
    const enriched = (dict && typeof dict.enrichItem === 'function') ? dict.enrichItem(item) : item;
    if (els.idiomStoryCatRow && els.idiomStoryCat) {
      if (enriched.usageCat) {
        els.idiomStoryCat.textContent = enriched.usageCat;
        els.idiomStoryCatRow.classList.remove('hidden');
      } else {
        els.idiomStoryCatRow.classList.add('hidden');
      }
    }
    if (els.idiomStorySourceRow && els.idiomStorySource) {
      if (enriched.sourceTitle) {
        els.idiomStorySource.textContent = enriched.sourceTitle;
        els.idiomStorySourceRow.classList.remove('hidden');
      } else {
        els.idiomStorySourceRow.classList.add('hidden');
      }
    }
    if (els.idiomStorySynRow && els.idiomStorySynList) {
      const normRelList = (val) => Array.isArray(val)
        ? val.map((x) => String(x || '').trim()).filter(Boolean)
        : (typeof val === 'string' && val.trim() ? val.split(/[、,，\s]+/).map((x) => x.trim()).filter(Boolean) : []);
      const syns = normRelList(enriched.synonyms);
      const ants = normRelList(enriched.antonyms);
      let inlineTipEl = els.idiomStorySynRow.querySelector('.idiom-rel-inline-tip');
      if (inlineTipEl) inlineTipEl.remove();
      if (syns.length || ants.length) {
        const chips = [];
        const pushRelChip = (cls, label, w) => {
          const inDict = Boolean(dict && dict.getEntry(w));
          const optInfo = (!inDict && typeof window.lookupOptionMeaning === 'function')
            ? window.lookupOptionMeaning(w, getIdiomData())
            : null;
          if (inDict) {
            chips.push(`<button type="button" class="idiom-rel-chip ${cls} is-link" data-moe-jump="${escapeHtml(w)}" title="在成語字典查看「${escapeHtml(w)}」">${label}・${escapeHtml(w)} ↗</button>`);
          } else if (optInfo && optInfo.meaning) {
            chips.push(`<button type="button" class="idiom-rel-chip ${cls} is-inline" data-rel-tip="${escapeHtml(w)}" title="點選查看釋義">${label}・${escapeHtml(w)} 💡</button>`);
          } else {
            chips.push(`<span class="idiom-rel-chip ${cls} is-plain">${label}・${escapeHtml(w)}</span>`);
          }
        };
        syns.forEach((w) => pushRelChip('syn', '近義', w));
        ants.forEach((w) => pushRelChip('ant', '反義', w));

        els.idiomStorySynList.innerHTML = chips.join('');
        els.idiomStorySynList.querySelectorAll('[data-moe-jump]').forEach((chip) => {
          chip.addEventListener('click', () => {
            if (window.MoeIdiomDict) {
              window.MoeIdiomDict.openReader({
                word: chip.dataset.moeJump,
                bookId: state.gradeId,
                onChallenge: launchMoeIdiomChallenge
              });
            }
          });
        });
        els.idiomStorySynList.querySelectorAll('[data-rel-tip]').forEach((chip) => {
          chip.addEventListener('click', () => {
            const w = chip.dataset.relTip || '';
            const wasActive = chip.classList.contains('active');
            els.idiomStorySynList.querySelectorAll('[data-rel-tip]').forEach((c) => c.classList.remove('active'));
            let tipBox = els.idiomStorySynList.querySelector('.idiom-rel-inline-tip');
            if (wasActive) {
              if (tipBox) tipBox.remove();
              return;
            }
            chip.classList.add('active');
            const info = typeof window.lookupOptionMeaning === 'function'
              ? window.lookupOptionMeaning(w, getIdiomData())
              : null;
            if (!tipBox) {
              tipBox = document.createElement('div');
              tipBox.className = 'idiom-rel-inline-tip';
              els.idiomStorySynList.appendChild(tipBox);
            }
            tipBox.className = `idiom-rel-inline-tip ${getRubyClass()}`;
            tipBox.innerHTML = `<strong>${rubyHtml(w)}：</strong>${rubyHtml((info && info.meaning) || '')}`;
          });
        });
        els.idiomStorySynRow.classList.remove('hidden');
      } else {
        els.idiomStorySynRow.classList.add('hidden');
      }
    }
    if (els.idiomStoryDiffRow && els.idiomStoryDiff) {
      const parts = [];
      if (enriched.diffSame) parts.push(`【同】${enriched.diffSame}`);
      if (enriched.diffDiff) parts.push(`【異】${enriched.diffDiff}`);
      if (enriched.typoTip) parts.push(`【形音辨誤】${enriched.typoTip}`);
      if (parts.length > 0) {
        els.idiomStoryDiff.textContent = parts.join(' ');
        els.idiomStoryDiffRow.classList.remove('hidden');
      } else {
        els.idiomStoryDiffRow.classList.add('hidden');
      }
    }
    const hasExactDictEntry = Boolean(
      !isWordItem(item) &&
      dict &&
      dict.isMainLoaded() &&
      dict.getEntry(item.idiom)
    );
    if (els.btnIdiomStoryOpenMoe) {
      els.btnIdiomStoryOpenMoe.classList.toggle('hidden', !hasExactDictEntry);
    }
    if (els.idiomStoryFooter) {
      els.idiomStoryFooter.classList.toggle('hidden', !hasExactDictEntry);
    }
    return enriched;
  }

  function renderOtherOptionsHelp(item) {
    if (!els.idiomStoryOtherOptsRow || !els.idiomOtherOptsChips || !els.idiomOtherOptDetail) return;
    const rawOpts = Array.isArray(item && item.options) ? item.options : [];
    const others = [];
    rawOpts.forEach((o) => {
      const w = String(o || '').trim();
      if (w && w !== item.idiom && !others.includes(w)) others.push(w);
    });
    els.idiomOtherOptDetail.innerHTML = '';
    els.idiomOtherOptDetail.classList.add('hidden');
    if (others.length === 0) {
      els.idiomOtherOptsChips.innerHTML = '';
      els.idiomStoryOtherOptsRow.classList.add('hidden');
      return;
    }

    const rubyCls = getRubyClass();
    els.idiomOtherOptsChips.innerHTML = others.map((opt) => (
      `<button type="button" class="idiom-other-opt-chip ${rubyCls}" data-opt-word="${escapeHtml(opt)}">` +
      `<span class="idiom-opt-bulb" aria-hidden="true">💡</span>` +
      `<span class="idiom-opt-chip-text">${rubyHtml(opt)}</span>` +
      `<span class="idiom-opt-caret" aria-hidden="true">▾</span>` +
      `</button>`
    )).join('');
    els.idiomStoryOtherOptsRow.classList.remove('hidden');

    const extraPool = typeof getIdiomData === 'function' ? getIdiomData() : [];
    els.idiomOtherOptsChips.querySelectorAll('.idiom-other-opt-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const word = chip.dataset.optWord || '';
        const wasActive = chip.classList.contains('active');
        els.idiomOtherOptsChips.querySelectorAll('.idiom-other-opt-chip').forEach((c) => c.classList.remove('active'));
        if (wasActive) {
          els.idiomOtherOptDetail.innerHTML = '';
          els.idiomOtherOptDetail.classList.add('hidden');
          return;
        }
        chip.classList.add('active');
        const info = (typeof window.lookupOptionMeaning === 'function')
          ? window.lookupOptionMeaning(word, extraPool)
          : null;
        const wordHtml = (info && info.zhuyin && window.ZhuyinRuby && typeof window.ZhuyinRuby.renderExplicit === 'function')
          ? window.ZhuyinRuby.renderExplicit(word, info.zhuyin)
          : rubyHtml(word);
        const meaningText = (info && info.meaning) ? info.meaning : '暫無此詞條釋義。';
        const exampleText = (info && info.example) ? info.example : '';

        els.idiomOtherOptDetail.innerHTML = `
          <div class="idiom-other-detail-head">
            <span class="idiom-other-detail-word has-zy-ruby">${wordHtml}</span>
            <button type="button" class="idiom-other-detail-speak" title="朗讀選項意思">🔊 唸意思</button>
          </div>
          <div class="idiom-other-detail-meaning ${rubyCls}">${rubyHtml(meaningText)}</div>
          ${exampleText ? `<div class="idiom-other-detail-ex ${rubyCls}"><strong>例句：</strong>${rubyHtml(exampleText)}</div>` : ''}
        `;
        els.idiomOtherOptDetail.classList.remove('hidden');

        const speakBtn = els.idiomOtherOptDetail.querySelector('.idiom-other-detail-speak');
        if (speakBtn) {
          speakBtn.addEventListener('click', () => {
            if (window.FarmSound && typeof window.FarmSound.speak === 'function') {
              window.FarmSound.unlockVoice();
              const sp = exampleText ? `${word}。${meaningText}。例如：${exampleText}` : `${word}。${meaningText}`;
              window.FarmSound.speak(sp, null, { userInitiated: true });
            }
          });
        }
      });
    });
  }

  function launchMoeIdiomChallenge(entry) {
    state.idiomSubMode = 'moe';
    state.moeReviewMode = false;
    state.moeForcedWord = entry && entry.w ? entry.w : null;
    if (entry && entry.b) {
      state.moeBopomofo = entry.b;
    }
    showView('idiom');
    renderIdiomStage();
  }

  function renderMoeCollectorPreview() {
    if (!els.idiomPetPreview || !window.MoeIdiomDict) return;
    const prog = window.MoeIdiomDict.getProgress();
    const counts = window.MoeIdiomDict.getCounts();
    if (els.idiomPetPreviewLabel) {
      els.idiomPetPreviewLabel.textContent = '📚 成語挑戰蒐集冊';
    }
    els.idiomPetPreview.innerHTML = `
      <div class="idiom-moe-collector-box">
        <div class="idiom-moe-collector-num">${prog.mastered.length} <small>/ ${counts.main}</small></div>
        <div class="idiom-moe-collector-sub">精選成語已掌握</div>
        <div class="idiom-moe-collector-note">每條皆含完整典故與多種考法</div>
      </div>
    `;
  }

  function renderIdiomPetPreview(save) {
    if (els.idiomPetPreviewLabel) {
      els.idiomPetPreviewLabel.textContent = '本課通關寵物獎勵';
    }
    if (!els.idiomPetPreview || !SVG()) return;
    const activeLn = (state.currentItem.idiom && Number(state.currentItem.idiom.lessonNum)) || state.lessonNum;
    const pet = SVG().getLessonPet(activeLn, state.gradeId);
    const petEvo = SVG().getPetEvolutionByGrade(pet.id, state.gradeId);
    const petDisplayName = (petEvo && petEvo.current && petEvo.current.name) || pet.name;
    const idProg = getLessonSolvedCount('idiom', activeLn, save);
    const idGoal = idProg.total;
    const lessonCompleted = idGoal > 0 && idProg.done >= idGoal;
    const owned = Boolean(save.pets && save.pets[pet.id]);
    const petRule = lessonCompleted
      ? pet.desc
      : (owned
        ? `🌟 已跨年級結伴！完成本課全部 ${idGoal} ${isGrade1Book() ? '個生活詞語' : '個成語'}（${idProg.done}/${idGoal}）再拿完整獎勵！`
        : `學完本課全部 ${idGoal} ${isGrade1Book() ? '個生活詞語' : '個成語'}即可收服（目前 ${idProg.done}/${idProg.total} 題）`);
    els.idiomPetPreview.innerHTML = `
      <div class="idiom-pet-preview-img">${SVG().renderPetSVG(pet.id, !owned, state.gradeId)}</div>
      <div class="idiom-pet-preview-name">${owned ? `✨ ${petDisplayName}（${lessonCompleted ? '已收服' : '跨年級夥伴'}）` : `🥚 ${petDisplayName}`}</div>
      <div class="idiom-pet-preview-rule">${petRule}</div>
    `;
  }

  function renderIdiomStage() {
    const dict = window.MoeIdiomDict;
    if (dict) {
      if (!dict.isMainLoaded()) {
        const preload = dict.loadMain();
        if (state.idiomSubMode === 'moe') {
          state.stageToken += 1;
          const waitToken = state.stageToken;
          if (els.idiomQuestionText) els.idiomQuestionText.textContent = '⏳ 正在載入成語題庫（共 1,664 條成語）…';
          if (els.idiomOptionsGrid) els.idiomOptionsGrid.innerHTML = '';
          preload.then(() => {
            if (state.currentView === 'idiom' && state.idiomSubMode === 'moe' && state.stageToken === waitToken) {
              renderIdiomStage();
            }
          });
          return;
        }
        preload.then(() => {
          if (state.currentView === 'idiom' && state.idiomResolved && state.currentItem.idiom && !state.currentItem.idiom.isMoeDict) {
            populateIdiomExtraRows(state.currentItem.idiom);
          }
        }).catch(() => {});
      }
      if (!dict.isExtraLoaded() && typeof dict.loadExtra === 'function') {
        dict.loadExtra().then(() => {
          if (state.currentView === 'idiom' && state.idiomResolved && state.currentItem.idiom) {
            populateIdiomExtraRows(state.currentItem.idiom);
          }
        }).catch(() => {});
      }
    }

    const isMoeMode = state.idiomSubMode === 'moe' && dict && dict.isMainLoaded();
    syncIdiomSubmodeUi();

    let item = null;
    if (isMoeMode) {
      item = dict.pickNextMoeQuizItem({
        bopomofo: state.moeBopomofo,
        reviewWrongOnly: state.moeReviewMode,
        excludeIds: state.moeSessionSeen,
        forcedWord: state.moeForcedWord
      });
      state.moeForcedWord = null;
      if (item) {
        state.currentItem.idiom = item;
        state.lastItemId.idiom = item.id;
        state.moeSessionSeen.add(item.id);
        if (state.moeSessionSeen.size > 40) state.moeSessionSeen.clear();
      }
    } else {
      if (state.lessonForcedItem) {
        item = state.lessonForcedItem;
        state.lessonForcedItem = null;
        state.currentItem.idiom = item;
        state.lastItemId.idiom = item.id;
      } else {
        item = pickNextItem('idiom');
      }
      if (!item) {
        if (state.reviewMode.idiom) {
          showChallengeCompleteModal('idiom', { fromReview: true });
        }
        return;
      }
    }
    if (!item) return;

    state.stageToken += 1;
    const myToken = state.stageToken;
    state.idiomResolved = false;
    state.currentAttemptWrong = false;

    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    const prevVarIdx = save.lastVariantIdx && typeof save.lastVariantIdx[item.id] === 'number'
      ? save.lastVariantIdx[item.id]
      : -1;
    const itemVariants = Array.isArray(item.variants) ? item.variants : [];
    let pickedVar = null;
    if (isMoeMode && typeof item.preselectedVariantIndex === 'number' && itemVariants[item.preselectedVariantIndex]) {
      pickedVar = {
        index: item.preselectedVariantIndex,
        variant: itemVariants[item.preselectedVariantIndex]
      };
    } else if (!isMoeMode && itemVariants.length > 1) {
      const diffKeyPool = itemVariants
        .map((v, idx) => ({ v, idx }))
        .filter(({ v, idx }) => idx !== prevVarIdx && v.key !== state.lastLessonVariantKey);
      const nonPrevPool = itemVariants
        .map((v, idx) => ({ v, idx }))
        .filter(({ idx }) => idx !== prevVarIdx);
      const pool = diffKeyPool.length > 0 ? diffKeyPool : (nonPrevPool.length > 0 ? nonPrevPool : itemVariants.map((v, idx) => ({ v, idx })));
      const pick = pool[Math.floor(Math.random() * pool.length)];
      pickedVar = { index: pick.idx, variant: pick.v };
      state.lastLessonVariantKey = pick.v.key || '';
    } else if (typeof window.pickIdiomVariant === 'function') {
      pickedVar = window.pickIdiomVariant(item, prevVarIdx);
    } else {
      pickedVar = {
        index: 0,
        variant: {
          key: 'origin',
          badge: '📖 典故猜成語',
          question: item.question,
          spokenQuestion: item.spokenQuestion,
          exampleFull: '',
          useOriginalClip: true
        }
      };
    }
    state.currentIdiomVariant = pickedVar.variant;
    window.FarmStorage.setAlchemyLastVariant(state.gradeId, item.id, pickedVar.index);

    updateCrystalBadges();
    if (isMoeMode) {
      const moeProg = dict.getProgress();
      const counts = dict.getCounts();
      if (els.idiomPill) {
        els.idiomPill.textContent = `📚 成語題庫・已掌握 ${moeProg.mastered.length} / ${counts.main} 條`;
      }
      renderMoeCollectorPreview();
    } else {
      renderIdiomPetPreview(save);
    }
    renderMistakeBadge(els.idiomMistakeBadge, item.id, save);
    const isWord = !isMoeMode && (isWordItem(item) || isGrade1Book());
    if (els.idiomDrawerTitle) {
      els.idiomDrawerTitle.textContent = isMoeMode
        ? '📚 成語題庫試煉'
        : (isWord ? '📖 生活詞語冒險試煉' : '📜 成語典故試煉');
    }
    if (els.idiomModeBadge) {
      els.idiomModeBadge.textContent = isMoeMode
        ? '📚 成語題庫'
        : (isWord ? '📖 常用詞語與疊詞考驗' : '📜 生字成語典故考驗');
    }
    if (els.idiomStoryOriginLabel) els.idiomStoryOriginLabel.textContent = isWord ? '💡 詞語小秘訣：' : '📖 成語典故：';
    if (els.btnIdiomStorySpeak) els.btnIdiomStorySpeak.textContent = isWord ? '🔊 朗讀詞語與例句' : '🔊 朗讀成語典故';
    if (els.btnIdiomNext) els.btnIdiomNext.textContent = isWord ? '下一題詞語 →' : '下一題成語 →';
    els.idiomLessonTag.textContent = item.lesson;
    const totalVars = Math.max(1, itemVariants.length);
    if (els.idiomVariantBadge) {
      els.idiomVariantBadge.textContent = totalVars > 1
        ? `${pickedVar.variant.badge}（題型 ${pickedVar.index + 1}/${totalVars}）`
        : pickedVar.variant.badge;
    }
    if (els.idiomCharBadge) {
      els.idiomCharBadge.textContent = isMoeMode
        ? '📚 成語題庫'
        : (isWord ? '📖 生活詞語挑戰' : '📜 本課成語挑戰');
    }
    const rubyCls = getRubyClass();
    els.idiomQuestionText.classList.remove('has-zy-ruby', 'has-zy-hard');
    els.idiomQuestionText.classList.add(rubyCls);
    const displayQ = isWord
      ? String(pickedVar.variant.question || '').replace(/哪一個成語/g, '哪一個詞語').replace(/成語/g, '詞語')
      : pickedVar.variant.question;
    els.idiomQuestionText.innerHTML = rubyHtml(displayQ);
    setBubble(els.idiomBubble, isMoeMode
      ? '根據釋義或例句線索，選出最適合的成語！'
      : (isWord
        ? '想一想句子描述的是哪一個好用的生活詞語或疊詞吧！'
        : '仔細讀一讀題目與情境線索，選出最適合的成語吧！'));
    els.idiomStoryCard.classList.add('hidden');
    if (els.idiomStoryOtherOptsRow) els.idiomStoryOtherOptsRow.classList.add('hidden');
    if (els.idiomOtherOptDetail) {
      els.idiomOtherOptDetail.innerHTML = '';
      els.idiomOtherOptDetail.classList.add('hidden');
    }
    els.idiomFeedback.classList.add('hidden');
    if (els.idiomTitleBanner) els.idiomTitleBanner.classList.add('hidden');
    els.idiomPetAward.classList.add('hidden');
    els.btnIdiomNext.classList.add('hidden');
    if (els.btnIdiomGoHub) els.btnIdiomGoHub.classList.add('hidden');

    let optionChoices = Array.isArray(item.options)
      ? Array.from(new Set(item.options.filter(Boolean)))
      : [];
    if (item.idiom && !optionChoices.includes(item.idiom)) {
      optionChoices.unshift(item.idiom);
    }
    if (optionChoices.length < 2) {
      const fillerPool = isMoeMode && dict && typeof dict.getAllMainEntries === 'function'
        ? dict.getAllMainEntries().map((e) => e && e.w).filter(Boolean)
        : getIdiomData().map((it) => it && it.idiom).filter(Boolean);
      for (let i = 0; i < fillerPool.length && optionChoices.length < 4; i += 1) {
        if (!optionChoices.includes(fillerPool[i])) {
          optionChoices.push(fillerPool[i]);
        }
      }
    }

    els.idiomOptionsGrid.innerHTML = '';
    shuffle(optionChoices).forEach((choice) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `idiom-choice-btn ${rubyCls}`.trim();
      btn.dataset.choice = choice;
      btn.innerHTML = rubyHtml(choice);
      btn.addEventListener('click', () => {
        if (state.idiomResolved || btn.disabled) return;
        window.FarmSound.unlockVoice();
        if (choice === item.idiom) {
          state.idiomResolved = true;
          btn.classList.add('correct');
          els.idiomOptionsGrid.querySelectorAll('button').forEach((b) => { b.disabled = true; });
          if (isMoeMode && dict) {
            dict.recordWin(item.moeId, state.currentAttemptWrong);
            window.FarmStorage.recordAlchemyWin(state.gradeId, 'moeIdioms', item.id, 1, null, null, null, state.currentAttemptWrong);
          } else {
            window.FarmStorage.recordAlchemyWin(state.gradeId, 'idioms', item.id, 1, null, null, null, state.currentAttemptWrong);
          }
          if (!state.currentAttemptWrong && state.sessionWrongIds.idiom) {
            state.sessionWrongIds.idiom.delete(item.id);
          }
          const wasReview = !isMoeMode && state.reviewMode.idiom;
          if (wasReview) {
            state.reviewQueue.idiom = state.reviewQueue.idiom.filter((id) => id !== item.id);
          }

          const unlockedTitles = isMoeMode ? [] : evaluateAndAwardTitles('idiom');
          const afterSave = window.FarmStorage.getAlchemyState(state.gradeId);
          updateCrystalBadges();
          if (isMoeMode && dict) {
            const moeProg = dict.getProgress();
            const counts = dict.getCounts();
            if (els.idiomPill) {
              els.idiomPill.textContent = `📚 成語題庫・已掌握 ${moeProg.mastered.length} / ${counts.main} 條`;
            }
            renderMoeCollectorPreview();
            syncIdiomSubmodeUi();
          } else {
            renderIdiomPetPreview(afterSave);
          }

          const displayItem = populateIdiomExtraRows(item);
          if (els.idiomStoryWord) {
            els.idiomStoryWord.classList.add('has-zy-ruby');
            els.idiomStoryWord.innerHTML = (window.ZhuyinRuby && typeof window.ZhuyinRuby.renderExplicit === 'function')
              ? window.ZhuyinRuby.renderExplicit(displayItem.idiom, displayItem.zhuyin)
              : escapeHtml(displayItem.idiom);
          }
          if (els.idiomStoryZhuyin) {
            if (displayItem.zhuyinVariant) {
              els.idiomStoryZhuyin.textContent = `又音：${displayItem.zhuyinVariant}`;
              els.idiomStoryZhuyin.classList.remove('hidden');
            } else {
              els.idiomStoryZhuyin.textContent = '';
              els.idiomStoryZhuyin.classList.add('hidden');
            }
          }
          applyRubyClass(els.idiomStoryMeaning, true);
          els.idiomStoryMeaning.innerHTML = rubyHtml(displayItem.meaning);
          if (els.idiomStoryExample) {
            applyRubyClass(els.idiomStoryExample, true);
            els.idiomStoryExample.innerHTML = rubyHtml(pickedVar.variant.exampleFull || (displayItem.examples && displayItem.examples[0]) || '');
          }
          applyRubyClass(els.idiomStoryOrigin, true);
          const rawOrigin = displayItem.fullOrigin || displayItem.origin || '';
          const cleanOrigin = isWord ? rawOrigin.replace(/成語/g, '詞語') : rawOrigin;
          if (dict && typeof dict.renderPaginatedStory === 'function') {
            dict.renderPaginatedStory(els.idiomStoryOrigin, cleanOrigin, (p) => rubyHtml(p));
          } else {
            els.idiomStoryOrigin.innerHTML = rubyHtml(cleanOrigin);
          }
          renderOtherOptionsHelp(item);
          els.idiomStoryCard.classList.remove('hidden');

          if (els.idiomCharBadge && !isMoeMode && !isWord && item.char) {
            els.idiomCharBadge.textContent = `本課生字：【${item.char}】`;
          }
          window.FarmSound.success();
          setBubble(els.idiomBubble, `答對了！【${item.idiom}】就是「${item.meaning}」`, 'bubble-ok');
          els.idiomFeedback.className = 'alchemy-feedback ok';
          els.idiomFeedback.textContent = isMoeMode
            ? `📚 正確答案：【${item.idiom}】（成語題庫・＋1 💎）`
            : `📜 正確答案：【${item.idiom}】（本課生字「${item.char}」・＋1 💎）`;
          els.idiomFeedback.classList.remove('hidden');

          if (!isMoeMode) {
            showTitleBanner(els.idiomTitleBanner, unlockedTitles);
          }
          const newlyHatchedPet = !isMoeMode ? unlockedTitles.find((t) => t.isPet) : null;
          if (newlyHatchedPet && SVG()) {
            const pm = newlyHatchedPet.pet;
            const pmEvo = SVG().getPetEvolutionByGrade(pm.id, state.gradeId);
            showRewardBanner(
              els.idiomPetAward,
              'pet-award',
              SVG().renderPetSVG(pm.id, false, state.gradeId),
              `🐾 成功孵出本課魔法寵物【${pmEvo.current.name}】！`,
              `${pm.desc} 快進寵物小屋餵魔藥、吃寶石與吸元素升級！`
            );
            if (els.btnIdiomGoHub) els.btnIdiomGoHub.classList.remove('hidden');
          }
          const idStatus = !isMoeMode ? getModeScopeStatus('idiom') : { allDone: false };
          const idiomAllFinished = !isMoeMode && (wasReview ? state.reviewQueue.idiom.length === 0 : idStatus.allDone);
          els.btnIdiomNext.textContent = idiomAllFinished
            ? '🎉 查看本課達成總結 →'
            : (isWord ? '下一題詞語 →' : '下一題成語 →');
          els.btnIdiomNext.classList.remove('hidden');
          if (isMoeMode) {
            window.FarmSound.speak(item.spokenAnswer);
          } else {
            playItemVoice(item, `alchemy/i_ok_${item.id}.mp3`, item.spokenAnswer);
          }
          if (idiomAllFinished) {
            setTimeout(() => {
              if (myToken === state.stageToken) {
                showChallengeCompleteModal('idiom', {
                  fromReview: wasReview,
                  hatchedPet: newlyHatchedPet ? newlyHatchedPet.pet : null
                });
              }
            }, 600);
          }
        } else {
          if (isMoeMode && dict) {
            dict.recordMistake(item.moeId);
            syncIdiomSubmodeUi();
          } else {
            recordAndShowMistake(els.idiomMistakeBadge, item.id);
          }
          btn.classList.add('wrong');
          btn.disabled = true;
          window.FarmSound.wrong();
          setBubble(els.idiomBubble, isWord ? '再輕聲唸一次題目線索想一想，你一定找得到！' : '再讀一次題意與例句提示，試著選另一個成語！', 'bubble-smoke');
          els.idiomFeedback.className = 'alchemy-feedback err';
          els.idiomFeedback.textContent = isWord
            ? `「${choice}」不太適合這個情境喔！`
            : `「${choice}」不對喔！試試另一個成語吧！`;
          els.idiomFeedback.classList.remove('hidden');
          window.FarmSound.playVoiceClip('alchemy/idiom-wrong.mp3', '差一點點！再仔細想一想題目提示的意思，選另一個成語試試看喔！');
        }
      });
      els.idiomOptionsGrid.appendChild(btn);
    });

    if (!isMoeMode && pickedVar.variant.useOriginalClip) {
      playItemVoice(item, `alchemy/i_q_${item.id}.mp3`, pickedVar.variant.spokenQuestion);
    } else {
      window.FarmSound.speak(pickedVar.variant.spokenQuestion);
    }
  }

  // ================= DEDICATED MAGIC PET MANAGEMENT COTTAGE =================
  let petFxTimer = null;

  function showPetPageFx(msg, leveledUp = false) {
    cacheEls();
    if (leveledUp) {
      if (window.FarmSound && typeof window.FarmSound.success === 'function') {
        window.FarmSound.success();
      }
      const freshSave = window.FarmStorage.getAlchemyState(state.gradeId);
      const newPets = evaluateMilestonePets(freshSave);
      if (newPets && newPets.length > 0) {
        renderPetManagementPage();
        msg = `${msg} 🌟 解鎖新夥伴：${newPets.map((p) => p.name).join('、')}！`;
      }
    } else if (window.FarmSound && typeof window.FarmSound.strokeOk === 'function') {
      window.FarmSound.strokeOk();
    }

    if (els.petPageStatus && msg) {
      els.petPageStatus.textContent = msg;
    }
    if (els.petPageFx && msg) {
      els.petPageFx.textContent = msg;
      els.petPageFx.classList.remove('hidden');
      if (petFxTimer) clearTimeout(petFxTimer);
      petFxTimer = setTimeout(() => {
        if (els.petPageFx) els.petPageFx.classList.add('hidden');
      }, 2600);
    }
  }

  function renderPetManagementPage() {
    cacheEls();
    if (!els.viewPets) return;
    const save = window.FarmStorage.getAlchemyState(state.gradeId);
    if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) {
      window.FarmAppSync.refreshTopStepper();
    }
    const petsList = SVG() ? SVG().PETS : [];
    const potionsList = SVG() ? SVG().POTIONS : [];
    const gemsList = SVG() ? SVG().GEMS : [];
    const spellsList = SVG() ? SVG().SPELLS : [];
    const petsMap = save.pets || {};

    const unlockedIds = petsList.filter((p) => Boolean(petsMap[p.id])).map((p) => p.id);
    const activeId = (save.activePetId && petsMap[save.activePetId])
      ? save.activePetId
      : (unlockedIds[0] || (petsList[0] ? petsList[0].id : 'starfox'));
    const activeMeta = (SVG() && typeof SVG().getPetMeta === 'function')
      ? SVG().getPetMeta(activeId)
      : petsList.find((p) => p.id === activeId);
    const activeData = petsMap[activeId] || null;
    const isUnlocked = Boolean(activeData);

    if (els.petPageCrystalCount) els.petPageCrystalCount.textContent = save.crystals || 0;
    if (els.petPageRosterCount) els.petPageRosterCount.textContent = `${unlockedIds.length} / ${petsList.length}`;
    if (els.btnPetTouch) els.btnPetTouch.classList.toggle('hidden', !isUnlocked);
    if (els.btnPetGoIdiom) {
      els.btnPetGoIdiom.classList.toggle('hidden', isUnlocked);
      els.btnPetGoIdiom.textContent = isGrade1Book() ? '🥚 去詞語冒險收服新寵物 →' : '🥚 去成語冒險收服新寵物 →';
    }

    if (els.petPageHero && activeMeta) {
      const gradeNum = getCurrentGradeNum();
      const displayStage = (state.previewPetStage && state.previewPetStage >= 1 && state.previewPetStage <= gradeNum)
        ? state.previewPetStage
        : gradeNum;
      const isPreviewing = isUnlocked && displayStage !== gradeNum;
      const heroEvo = (SVG() && typeof SVG().getPetEvolutionByGrade === 'function')
        ? SVG().getPetEvolutionByGrade(activeMeta.id, state.gradeId, displayStage)
        : null;
      const buildEvoChainHtml = () => {
        if (!heroEvo || !Array.isArray(heroEvo.allStages)) return '';
        const nodesHtml = heroEvo.allStages.map((st) => {
          const isFuture = st.stage > gradeNum;
          const isCurrentGrade = st.stage === gradeNum;
          const isViewing = isUnlocked && st.stage === displayStage;
          const badgeTxt = isCurrentGrade
            ? '★ 目前'
            : (isFuture ? '🔒 未進化' : (isViewing ? '👀 欣賞中' : '回顧'));
          return `
            <button type="button" class="pet-evo-node ${isFuture ? 'is-future-stage' : 'is-unlocked-stage'} ${isCurrentGrade ? 'is-current-grade' : ''} ${isViewing ? 'is-viewing' : ''}" data-evo-stage="${st.stage}" data-evo-name="${escapeHtml(st.name)}">
              <div class="pet-evo-thumb">${SVG().renderPetSVG(activeMeta.id, false, st.stage)}</div>
              <div class="pet-evo-grade">${st.stage}年級</div>
              <div class="pet-evo-sname">${isFuture ? '???' : escapeHtml(st.name)}</div>
              <div class="pet-evo-badge">${badgeTxt}</div>
            </button>
          `;
        }).join('');
        return `
          <div class="pet-evo-chain-wrap">
            <div class="pet-evo-chain-head">🌟 1～6 年級進化路線（目前：${gradeNum} 年級型態${isPreviewing ? `・正在欣賞 ${displayStage} 年級` : ''}）</div>
            <div class="pet-evo-chain">${nodesHtml}</div>
          </div>
        `;
      };

      if (!isUnlocked) {
        const heroTip = isGrade1Book()
          ? '挑戰「📖 生活詞語與疊詞冒險」學完任一課全部詞語，就能帶回第一隻魔法夥伴！'
          : '挑戰「📜 生字成語典故冒險」學完任一課全部成語，就能帶回第一隻魔法夥伴！';
        els.petPageHero.innerHTML = `
          <div class="pet-page-avatar-ring" style="--pet-hex:${activeMeta.hex};--pet-glow:${activeMeta.glow};">
            ${SVG() ? SVG().renderPetSVG(activeMeta.id, true, state.gradeId) : ''}
          </div>
          <div class="pet-hero-name">🥚 尚未領養魔法寵物</div>
          <div class="pet-active-trait">${heroTip}</div>
          ${buildEvoChainHtml()}
        `;
      } else {
        const lvl = window.FarmStorage.getPetLevelInfo(activeData.exp || 0);
        const pct = lvl.isMax ? 100 : Math.min(100, Math.round((lvl.expIntoLevel / lvl.expForNext) * 100));
        const equippedGemMeta = activeData.equippedGem && SVG()
          ? SVG().GEMS.find((g) => g.id === activeData.equippedGem)
          : null;
        const heroDisplayName = heroEvo ? heroEvo.current.name : activeMeta.name;
        const heroStageTitle = heroEvo ? heroEvo.current.title : lvl.stageTitle;
        els.petPageHero.innerHTML = `
          <div class="pet-page-avatar-ring" style="--pet-hex:${activeMeta.hex};--pet-glow:${activeMeta.glow};">
            ${SVG() ? SVG().renderPetSVG(activeMeta.id, false, state.gradeId, displayStage) : ''}
            ${equippedGemMeta && SVG() ? `<div class="pet-page-gem-pin" title="配戴中：${equippedGemMeta.name}">${SVG().renderGemSVG(equippedGemMeta.id, false)}</div>` : ''}
          </div>
          <div class="pet-name-line" style="justify-content:center;">
            <span class="pet-hero-name">${heroDisplayName}</span>
            <span class="pet-lv-pill">Lv.${lvl.level}</span>
            <span class="pet-stage-tag">${heroStageTitle}</span>
          </div>
          <div class="pet-active-trait">${activeMeta.element}系・${activeMeta.desc}</div>
          <div class="pet-exp-wrap" style="width:100%;">
            <div class="pet-exp-track"><div class="pet-exp-fill" style="width:${pct}%"></div></div>
            <span class="pet-exp-text">${lvl.isMax ? `MAX 滿級（累積 ${activeData.exp || 0} EXP）` : `距離升級還差 ${lvl.expForNext - lvl.expIntoLevel} EXP（${lvl.expIntoLevel}/${lvl.expForNext}）`}</span>
          </div>
          <div class="pet-page-stats-pills">
            <span class="pet-stat-chip">🧪 已喝魔藥 ${activeData.potionsDrunk || 0} 瓶</span>
            <span class="pet-stat-chip">💎 已吃寶石 ${activeData.gemsEaten || 0} 顆</span>
            <span class="pet-stat-chip">✨ 吸魔法 ${activeData.spellsAbsorbedCount || (activeData.absorbedSpells || []).length} 次</span>
          </div>
          ${buildEvoChainHtml()}
        `;
      }

      els.petPageHero.querySelectorAll('.pet-evo-node').forEach((evoBtn) => {
        evoBtn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          const st = Number(evoBtn.dataset.evoStage) || 1;
          const stName = evoBtn.dataset.evoName || '';
          if (st > gradeNum) {
            showPetPageFx(`🔒 切換至「${st}年級」課本時，會自動進化成【${stName}】喔！`);
            return;
          }
          if (!isUnlocked) {
            showPetPageFx(`🥚 先完成第 ${activeMeta.unlockLesson || 1} 課挑戰收服牠，就可以回顧 ${st} 年級型態！`);
            return;
          }
          state.previewPetStage = (st === gradeNum) ? null : st;
          renderPetManagementPage();
          showPetPageFx(st === gradeNum
            ? `✨ 已切回目前 ${gradeNum} 年級型態【${stName}】！`
            : `🕰️ 正在欣賞 ${st} 年級寶寶／成長型態【${stName}】！`);
        });
      });
    }

    if (els.petPageRoster) {
      els.petPageRoster.innerHTML = '';
      petsList.forEach((p) => {
        const pd = petsMap[p.id] || null;
        const unlocked = Boolean(pd);
        const isSelected = unlocked && p.id === activeId;
        const lvl = window.FarmStorage.getPetLevelInfo((pd && pd.exp) || 0);
        const pEvo = (SVG() && typeof SVG().getPetEvolutionByGrade === 'function')
          ? SVG().getPetEvolutionByGrade(p.id, state.gradeId)
          : null;
        const pName = pEvo ? pEvo.current.name : p.name;
        const shortBadge = p.unlockLesson ? `第${p.unlockLesson}課` : '隱藏寵';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `pet-roster-cell ${unlocked ? 'unlocked' : ''} ${isSelected ? 'selected' : ''}`.trim();
        btn.style.setProperty('--pet-hex', p.hex);
        btn.innerHTML = `
          <div class="pet-roster-img">${SVG() ? SVG().renderPetSVG(p.id, !unlocked, state.gradeId) : ''}</div>
          <div class="pet-roster-name">${unlocked ? pName : '???'}</div>
          <div class="pet-roster-lv">${unlocked ? `Lv.${lvl.level}${isSelected ? ' ★' : ''}` : shortBadge}</div>
        `;
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          if (unlocked) {
            state.previewPetStage = null;
            window.FarmStorage.setActiveMagicPet(state.gradeId, p.id);
            renderPetManagementPage();
            showPetPageFx(`🐾 切換照顧【${pName}】（Lv.${lvl.level}）！`);
          } else {
            const wg = getWritingGateState();
            if (wg.locked && window.FarmAppSync && window.FarmAppSync.showFlowGateModal) {
              window.FarmAppSync.showFlowGateModal({
                emoji: '🥚',
                title: `先寫完第 ${wg.gate.lessonNum} 課生字，才能解鎖新魔法寵物！`,
                desc: `寫完第 ${wg.gate.lessonNum} 課全部 ${wg.gate.total} 個生字，即可解鎖【${p.name}】！（條件：${p.unlockRule}）`,
                primaryText: '🏡 回動物樂園寫生字',
                showProgress: true,
                onPrimary: () => window.FarmAppSync.openFarmCareToWrite(),
                onBypass: () => {
                  renderHub();
                  renderPetManagementPage();
                }
              });
            } else {
              showPetPageFx(`✨【${p.name}】獲得方式：${p.unlockRule}`);
            }
          }
        });
        els.petPageRoster.appendChild(btn);
      });
    }

    const wbTab = ['potions', 'gems', 'spells'].includes(state.petWorkbenchTab) ? state.petWorkbenchTab : 'potions';
    const collectedPotions = save.collectedPotions || {};
    const usedPotions = save.usedPotions || {};
    const gemsMap = save.gems || {};
    const usedGems = save.usedGems || {};
    const collectedSpells = save.collectedSpells || {};
    const usedSpells = save.usedSpells || {};

    const totalAvailPotions = potionsList.reduce((acc, x) => acc + Math.max(0, (collectedPotions[x.id] || 0) - (usedPotions[x.id] || 0)), 0);
    const totalAvailGems = gemsList.reduce((acc, x) => acc + Math.max(0, (gemsMap[x.id] || 0) - (usedGems[x.id] || 0)), 0);
    const totalAvailSpells = spellsList.reduce((acc, x) => acc + Math.max(0, (collectedSpells[x.id] || 0) - (usedSpells[x.id] || 0)), 0);

    if (els.tabPetWbPotions) {
      els.tabPetWbPotions.textContent = `🧪 喝魔藥 (+35・庫存${totalAvailPotions})`;
      els.tabPetWbPotions.classList.toggle('active', wbTab === 'potions');
    }
    if (els.tabPetWbGems) {
      els.tabPetWbGems.textContent = `💎 吃寶石 (+30) & 配戴 (庫存${totalAvailGems})`;
      els.tabPetWbGems.classList.toggle('active', wbTab === 'gems');
    }
    if (els.tabPetWbSpells) {
      els.tabPetWbSpells.textContent = `✨ 吸魔法 (+40・庫存${totalAvailSpells})`;
      els.tabPetWbSpells.classList.toggle('active', wbTab === 'spells');
    }

    if (!els.petPageWorkbenchGrid) return;
    els.petPageWorkbenchGrid.innerHTML = '';

    if (wbTab === 'potions') {
      potionsList.forEach((p) => {
        const total = collectedPotions[p.id] || 0;
        const avail = Math.max(0, total - (usedPotions[p.id] || 0));
        const unlocked = total > 0;
        const card = document.createElement('div');
        card.className = `pet-wb-card ${unlocked ? '' : 'locked'}`.trim();
        card.innerHTML = `
          <div class="pet-wb-icon">${SVG() ? SVG().renderPotionSVG(p.id, !unlocked) : ''}</div>
          <div class="pet-wb-name">${unlocked ? p.name : '未解鎖魔藥'}</div>
          <div class="pet-wb-desc">${unlocked ? p.effect : '前往「變形魔藥溫度調控」調配即可獲得！'}</div>
          <div class="pet-wb-stock">${unlocked ? `可喝 ${avail} 瓶（累積 ${total}）` : '尚未取得'}</div>
          <div class="pet-wb-actions">
            <button type="button" class="pet-wb-btn" ${(!isUnlocked || avail <= 0) ? 'disabled' : ''}>🧪 餵牠喝 (+35 EXP)</button>
          </div>
        `;
        const btn = card.querySelector('.pet-wb-btn');
        if (btn) {
          btn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            const res = window.FarmStorage.drinkPotionForPet(state.gradeId, activeId, p.id);
            if (res && res.ok) {
              const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
              renderPetManagementPage();
              showPetPageFx(`🧪 餵【${activeMeta.name}】喝下「${p.name}」＋35 EXP！${lvlMsg}`, res.leveledUp);
            }
          });
        }
        els.petPageWorkbenchGrid.appendChild(card);
      });
    } else if (wbTab === 'gems') {
      gemsList.forEach((g) => {
        const total = gemsMap[g.id] || 0;
        const avail = Math.max(0, total - (usedGems[g.id] || 0));
        const unlocked = total > 0;
        const isEquipped = isUnlocked && activeData.equippedGem === g.id;
        const card = document.createElement('div');
        card.className = `pet-wb-card ${unlocked ? '' : 'locked'} ${isEquipped ? 'active-gear' : ''}`.trim();
        card.innerHTML = `
          <div class="pet-wb-icon">${SVG() ? SVG().renderGemSVG(g.id, !unlocked) : ''}</div>
          <div class="pet-wb-name">${unlocked ? g.name : '神秘寶石'}</div>
          <div class="pet-wb-desc">${unlocked ? g.desc : '前往「真假幻影礦石辨識」收集傳奇寶石！'}</div>
          <div class="pet-wb-stock">${unlocked ? `可吃 ${avail} 顆（圖鑑 ×${total}）` : '尚未鍛造'}</div>
          <div class="pet-wb-actions">
            <button type="button" class="pet-wb-btn eat" ${(!isUnlocked || avail <= 0) ? 'disabled' : ''}>😋 吃寶石 (+30)</button>
            <button type="button" class="pet-wb-btn equip" ${(!isUnlocked || !unlocked || isEquipped) ? 'disabled' : ''}>${isEquipped ? '👑 配戴中' : '👑 配戴'}</button>
          </div>
        `;
        const eatBtn = card.querySelector('.pet-wb-btn.eat');
        const equipBtn = card.querySelector('.pet-wb-btn.equip');
        if (eatBtn) {
          eatBtn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            const res = window.FarmStorage.eatGemForPet(state.gradeId, activeId, g.id);
            if (res && res.ok) {
              const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
              renderPetManagementPage();
              showPetPageFx(`💎【${activeMeta.name}】吃下「${g.name}」力量飽滿＋30 EXP！${lvlMsg}`, res.leveledUp);
            }
          });
        }
        if (equipBtn) {
          equipBtn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            const res = window.FarmStorage.equipGemForPet(state.gradeId, activeId, g.id);
            if (res && res.ok) {
              const extra = res.expGained > 0 ? `（首次配戴額外 ＋${res.expGained} EXP！）` : '';
              const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
              renderPetManagementPage();
              showPetPageFx(`👑 已替【${activeMeta.name}】戴上「${g.name}」${extra}${lvlMsg}`, res.leveledUp);
            }
          });
        }
        els.petPageWorkbenchGrid.appendChild(card);
      });
    } else {
      spellsList.forEach((s) => {
        const total = collectedSpells[s.id] || 0;
        const avail = Math.max(0, total - (usedSpells[s.id] || 0));
        const unlocked = total > 0;
        const card = document.createElement('div');
        card.className = `pet-wb-card ${unlocked ? '' : 'locked'}`.trim();
        card.innerHTML = `
          <div class="pet-wb-icon">${SVG() ? SVG().renderSpellSVG(s.id, !unlocked) : ''}</div>
          <div class="pet-wb-name">${unlocked ? `${s.name}（${s.element}）` : '未啟魔法陣'}</div>
          <div class="pet-wb-desc">${unlocked ? s.effect : '前往「魔法元素融合陣」習得元素魔法！'}</div>
          <div class="pet-wb-stock">${unlocked ? `可吸收 ${avail} 次（習得 ${total} 次）` : '尚未習得'}</div>
          <div class="pet-wb-actions">
            <button type="button" class="pet-wb-btn spell" ${(!isUnlocked || avail <= 0) ? 'disabled' : ''}>✨ 吸收魔力 (+40 EXP)</button>
          </div>
        `;
        const btn = card.querySelector('.pet-wb-btn.spell');
        if (btn) {
          btn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            const res = window.FarmStorage.absorbSpellForPet(state.gradeId, activeId, s.id);
            if (res && res.ok) {
              const lvlMsg = res.leveledUp ? ` 🎉 升級到 Lv.${res.newLevel}！` : '';
              renderPetManagementPage();
              showPetPageFx(`✨【${activeMeta.name}】吸收「${s.name}」＋40 EXP！${lvlMsg}`, res.leveledUp);
            }
          });
        }
        els.petPageWorkbenchGrid.appendChild(card);
      });
    }
  }

  function openPetManagementPage() {
    cacheEls();
    state.previewPetStage = null;
    renderPetManagementPage();
    showView('pets');
  }

  function renderWizardRankModal(feedbackMsg = '') {
    const overlay = document.getElementById('wizard-rank-overlay');
    if (!overlay || !window.FarmStorage || typeof window.FarmStorage.getWizardRankInfo !== 'function') return;
    const info = window.FarmStorage.getWizardRankInfo(state.gradeId);

    const badgeEl = document.getElementById('wizard-rank-current-badge');
    const descEl = document.getElementById('wizard-rank-current-desc');
    const cryEl = document.getElementById('wizard-rank-crystals-num');
    const nextEl = document.getElementById('wizard-rank-next-label');
    const fillEl = document.getElementById('wizard-rank-fill');
    const btnUp = document.getElementById('btn-wizard-rank-upgrade');
    const fbEl = document.getElementById('wizard-rank-feedback');
    const ladderEl = document.getElementById('wizard-rank-ladder');

    if (badgeEl) badgeEl.textContent = `${info.current.icon} ${info.current.name}`;
    if (descEl) descEl.textContent = info.current.desc || '';
    if (cryEl) cryEl.textContent = `💎 ${info.crystals}`;
    if (nextEl) {
      nextEl.textContent = info.isMax
        ? '👑 已達最高魔法稱號！'
        : `下一階：${info.next.icon} ${info.next.name}（需 ${info.needed} 💎）`;
    }
    if (fillEl) fillEl.style.width = `${info.progressPct}%`;
    if (btnUp) {
      if (info.isMax) {
        btnUp.textContent = '🌈 已成為傳說國語魔法王！';
        btnUp.disabled = true;
      } else if (info.canUpgrade) {
        btnUp.textContent = `⬆️ 花費 ${info.needed} 💎 晉升【${info.next.name}】！`;
        btnUp.disabled = false;
      } else {
        const missing = Math.max(1, info.needed - info.crystals);
        btnUp.textContent = `🔒 還差 ${missing} 💎 才能晉升【${info.next.name}】`;
        btnUp.disabled = true;
      }
    }
    if (fbEl) {
      if (feedbackMsg) {
        fbEl.textContent = feedbackMsg;
        fbEl.classList.remove('hidden');
      } else {
        fbEl.textContent = '';
        fbEl.classList.add('hidden');
      }
    }
    if (ladderEl && Array.isArray(info.ranks)) {
      ladderEl.innerHTML = info.ranks.map((rk) => {
        const isCurrent = rk.level === info.rankLevel;
        const isUnlocked = rk.level < info.rankLevel;
        const isNext = info.next && rk.level === info.next.level;
        const cls = isCurrent ? 'is-current' : (isUnlocked ? 'is-unlocked' : (isNext ? 'is-next' : ''));
        const tag = isCurrent
          ? '⭐ 目前稱號'
          : (isUnlocked ? '✓ 已達成' : `💎 ${rk.cost} 晉升`);
        return `
          <div class="wizard-rank-step ${cls}">
            <span class="wizard-rank-step-name"><span>${rk.icon}</span><span>${escapeHtml(rk.name)}</span></span>
            <span class="wizard-rank-step-tag">${tag}</span>
          </div>
        `;
      }).join('');
    }
  }

  function openWizardRankModal() {
    renderWizardRankModal('');
    const overlay = document.getElementById('wizard-rank-overlay');
    if (overlay) overlay.classList.remove('hidden');
  }

  function closeWizardRankModal() {
    if (window.FarmSound && typeof window.FarmSound.stopSpeak === 'function') {
      window.FarmSound.stopSpeak();
    }
    const overlay = document.getElementById('wizard-rank-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function init() {
    cacheEls();

    const bindRankTrigger = (el) => {
      if (!el || el.dataset.rankBound) return;
      el.dataset.rankBound = '1';
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        openWizardRankModal();
      });
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          el.click();
        }
      });
    };
    bindRankTrigger(els.wizardTitle);
    document.querySelectorAll('[data-open-rank-modal="1"]').forEach(bindRankTrigger);

    const rankCloseBtn = document.getElementById('btn-wizard-rank-close');
    if (rankCloseBtn) rankCloseBtn.addEventListener('click', closeWizardRankModal);
    const rankOverlay = document.getElementById('wizard-rank-overlay');
    if (rankOverlay) {
      rankOverlay.addEventListener('click', (ev) => {
        if (ev.target === rankOverlay) closeWizardRankModal();
      });
    }
    const rankUpgradeBtn = document.getElementById('btn-wizard-rank-upgrade');
    if (rankUpgradeBtn) {
      rankUpgradeBtn.addEventListener('click', () => {
        if (!window.FarmStorage || typeof window.FarmStorage.upgradeWizardRank !== 'function') return;
        window.FarmSound.unlockVoice();
        const res = window.FarmStorage.upgradeWizardRank(state.gradeId);
        if (res && res.ok) {
          window.FarmSound.success();
          updateCrystalBadges();
          renderHub();
          renderWizardRankModal(`🎊 恭喜晉升為「${res.newRank.icon} ${res.newRank.name}」！（剩餘 ${res.remainingCrystals} 💎）`);
          if (typeof window.FarmSound.speak === 'function') {
            window.FarmSound.speak(`太棒了！你已經晉升為${res.newRank.name}！`, null, { userInitiated: true });
          }
        } else {
          renderWizardRankModal('');
        }
      });
    }

    document.querySelectorAll('[data-alchemy-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const mode = btn.getAttribute('data-alchemy-mode');
        hideChallengeCompleteModal();
        if (mode && state.reviewMode[mode] !== undefined) {
          state.reviewMode[mode] = false;
          state.reviewQueue[mode] = [];
        }
        showView(mode);
        if (mode === 'idiom') renderIdiomStage();
        if (mode === 'potion') renderPotionStage();
        if (mode === 'ore') renderOreStage();
        if (mode === 'fusion') renderFusionStage();
      });
    });

    const goHub = () => {
      window.FarmSound.unlockVoice();
      window.FarmSound.strokeOk();
      window.FarmSound.stopSpeak();
      hideChallengeCompleteModal();
      state.reviewMode = { idiom: false, potion: false, ore: false, fusion: false };
      state.reviewQueue = { idiom: [], potion: [], ore: [], fusion: [] };
      if (state.currentView === 'idiom' || state.currentView === 'pets') state.hubCabinetTab = 'pets';
      else if (state.currentView === 'potion') state.hubCabinetTab = 'potions';
      else if (state.currentView === 'ore') state.hubCabinetTab = 'gems';
      else if (state.currentView === 'fusion') state.hubCabinetTab = 'spells';
      renderHub();
      showView('hub');
    };

    if (els.btnHubTop) els.btnHubTop.addEventListener('click', goHub);
    if (els.btnPetPageBack) els.btnPetPageBack.addEventListener('click', goHub);
    document.querySelectorAll('[data-alchemy-back="hub"]').forEach((btn) => {
      btn.addEventListener('click', goHub);
    });
    if (els.btnGoFarm) {
      els.btnGoFarm.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        if (window.FarmAppSync && typeof window.FarmAppSync.openFarmCareToWrite === 'function') {
          window.FarmAppSync.openFarmCareToWrite();
        }
      });
    }

    if (els.btnPetsTop) {
      els.btnPetsTop.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        openPetManagementPage();
      });
    }
    if (els.btnOpenPetSanctuary) {
      els.btnOpenPetSanctuary.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        openPetManagementPage();
      });
    }

    if (els.tabPetWbPotions) {
      els.tabPetWbPotions.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.petWorkbenchTab = 'potions';
        renderPetManagementPage();
      });
    }
    if (els.tabPetWbGems) {
      els.tabPetWbGems.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.petWorkbenchTab = 'gems';
        renderPetManagementPage();
      });
    }
    if (els.tabPetWbSpells) {
      els.tabPetWbSpells.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.petWorkbenchTab = 'spells';
        renderPetManagementPage();
      });
    }
    if (els.btnPetTouch) {
      els.btnPetTouch.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        const phrases = ['開心轉圈圈撒嬌！💕', '亮晶晶地眨眼看著你！✨', '開心地發出呼嚕聲～🌟', '好喜歡跟你一起學國字！🐾'];
        const pick = phrases[Math.floor(Math.random() * phrases.length)];
        showPetPageFx(pick);
      });
    }
    if (els.btnPetGoIdiom) {
      els.btnPetGoIdiom.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        showView('idiom');
        renderIdiomStage();
      });
    }

    if (els.tabHubPets) {
      els.tabHubPets.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.hubCabinetTab = 'pets';
        renderHub();
      });
    }

    if (els.tabHubPotions) {
      els.tabHubPotions.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.hubCabinetTab = 'potions';
        renderHub();
      });
    }

    if (els.tabHubGems) {
      els.tabHubGems.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.hubCabinetTab = 'gems';
        renderHub();
      });
    }

    if (els.tabHubSpells) {
      els.tabHubSpells.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.hubCabinetTab = 'spells';
        renderHub();
      });
    }

    makeDraggable(els.potionRawOrb, {
      isDisabled: () => state.potionStep1Done || state.potionResolved,
      getTargets: () => Array.from(els.potionBottlesGrid.querySelectorAll('.potion-bottle-btn')),
      onDrop: (target) => {
        if (target && !target.disabled) target.click();
      }
    });

    if (els.btnPotionSpeak) els.btnPotionSpeak.addEventListener('click', speakPotionPrompt);
    if (els.btnPotionSpeakHero) els.btnPotionSpeakHero.addEventListener('click', speakPotionPrompt);
    if (els.btnPotionBonusSpeak) {
      els.btnPotionBonusSpeak.addEventListener('click', () => {
        const item = currentPotion();
        if (!item) return;
        state.potionStep2Interacted = true;
        window.FarmSound.unlockVoice();
        const q2Key = item.bonus && item.bonus.mode === 'vocab' ? 'alchemy/p_q2_vocab.mp3' : 'alchemy/p_q2_poly.mp3';
        playItemVoice(item, q2Key, item.bonus.spokenQuestion, null, { userInitiated: true });
      });
    }

    els.btnPotionNext.addEventListener('click', () => {
      window.FarmSound.unlockVoice();
      window.FarmSound.strokeOk();
      const reviewDone = state.reviewMode.potion && state.reviewQueue.potion.length === 0;
      const normalDone = !state.reviewMode.potion && getModeScopeStatus('potion').allDone;
      if (reviewDone || normalDone) {
        const cur = currentPotion();
        const save = window.FarmStorage.getAlchemyState(state.gradeId);
        const potionId = cur && SVG() ? SVG().pickPotionForItem(cur.id, save.collectedPotions) : 'love';
        showChallengeCompleteModal('potion', { fromReview: reviewDone, lastPotionId: potionId });
        return;
      }
      renderPotionStage();
    });

    if (els.btnOreSpeak) els.btnOreSpeak.addEventListener('click', speakCurrentOre);
    if (els.btnOreSpeakHero) els.btnOreSpeakHero.addEventListener('click', speakCurrentOre);
    if (els.btnOreStep2Speak) {
      els.btnOreStep2Speak.addEventListener('click', () => {
        const item = currentOre();
        if (!item || !item.radicalQuiz) return;
        state.oreStep2Interacted = true;
        window.FarmSound.unlockVoice();
        playItemVoice(item, 'alchemy/o_q2_shared.mp3', '破解筆記考驗！請看看畫面上的部首和詞語提示，選出正確的那顆礦石！', null, { userInitiated: true });
      });
    }

    els.btnOreNext.addEventListener('click', () => {
      window.FarmSound.unlockVoice();
      window.FarmSound.strokeOk();
      const reviewDone = state.reviewMode.ore && state.reviewQueue.ore.length === 0;
      const normalDone = !state.reviewMode.ore && getModeScopeStatus('ore').allDone;
      if (reviewDone || normalDone) {
        const cur = currentOre();
        const gemId = (cur && cur.gemId) || (cur && SVG() ? SVG().pickGemForItem(cur.id) : 'sapphire');
        showChallengeCompleteModal('ore', { fromReview: reviewDone, lastGemId: gemId });
        return;
      }
      renderOreStage();
    });

    if (els.btnIdiomSpeak) els.btnIdiomSpeak.addEventListener('click', speakCurrentIdiom);
    if (els.btnIdiomSpeakHero) els.btnIdiomSpeakHero.addEventListener('click', speakCurrentIdiom);
    if (els.btnIdiomStorySpeak) {
      els.btnIdiomStorySpeak.addEventListener('click', () => {
        const item = currentIdiom();
        if (!item) return;
        window.FarmSound.unlockVoice();
        const ex = (state.currentIdiomVariant && state.currentIdiomVariant.exampleFull) || (item.examples && item.examples[0]) || '';
        const tipHeading = (isWordItem(item) || isGrade1Book()) ? '詞語小秘訣' : '成語典故';
        const text = `${item.idiom}。代表含義：${item.meaning}。例句：${ex}。${tipHeading}：${item.origin}`;
        window.FarmSound.speak(text, null, { userInitiated: true });
      });
    }
    if (els.btnIdiomNext) {
      els.btnIdiomNext.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        if (state.idiomSubMode === 'moe') {
          renderIdiomStage();
          return;
        }
        const reviewDone = state.reviewMode.idiom && state.reviewQueue.idiom.length === 0;
        const normalDone = !state.reviewMode.idiom && getModeScopeStatus('idiom').allDone;
        if (reviewDone || normalDone) {
          showChallengeCompleteModal('idiom', { fromReview: reviewDone });
          return;
        }
        renderIdiomStage();
      });
    }
    if (els.btnHubMoeDict) {
      els.btnHubMoeDict.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        if (window.MoeIdiomDict) {
          window.MoeIdiomDict.openReader({
            bookId: state.gradeId,
            onChallenge: launchMoeIdiomChallenge
          });
        }
      });
    }
    if (els.btnIdiomOpenMoeDict) {
      els.btnIdiomOpenMoeDict.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const cur = currentIdiom();
        if (window.MoeIdiomDict) {
          window.MoeIdiomDict.openReader({
            word: (cur && cur.idiom) || '',
            bookId: state.gradeId,
            onChallenge: launchMoeIdiomChallenge
          });
        }
      });
    }
    if (els.btnIdiomStoryOpenMoe) {
      els.btnIdiomStoryOpenMoe.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const cur = currentIdiom();
        if (window.MoeIdiomDict) {
          window.MoeIdiomDict.openReader({
            word: (cur && cur.idiom) || '',
            bookId: state.gradeId,
            onChallenge: launchMoeIdiomChallenge
          });
        }
      });
    }
    if (els.btnIdiomModeLesson) {
      els.btnIdiomModeLesson.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.idiomSubMode = 'lesson';
        state.moeReviewMode = false;
        renderIdiomStage();
      });
    }
    if (els.btnIdiomModeMoe) {
      els.btnIdiomModeMoe.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.idiomSubMode = 'moe';
        state.moeReviewMode = false;
        renderIdiomStage();
      });
    }
    if (els.idiomMoeBopomofoSelect) {
      els.idiomMoeBopomofoSelect.addEventListener('change', () => {
        state.moeBopomofo = els.idiomMoeBopomofoSelect.value || 'all';
        state.moeSessionSeen.clear();
        if (window.MoeIdiomDict) window.MoeIdiomDict.setBopomofo(state.moeBopomofo);
        renderIdiomStage();
      });
    }
    if (els.btnIdiomMoeReview) {
      els.btnIdiomMoeReview.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        state.moeReviewMode = !state.moeReviewMode;
        state.moeSessionSeen.clear();
        renderIdiomStage();
      });
    }
    if (els.btnIdiomGoHub) {
      els.btnIdiomGoHub.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        window.FarmSound.stopSpeak();
        openPetManagementPage();
      });
    }

    if (els.btnFusionSpeak) els.btnFusionSpeak.addEventListener('click', speakFusionPrompt);
    if (els.btnFusionSpeakHero) els.btnFusionSpeakHero.addEventListener('click', speakFusionPrompt);

    els.btnFusionNext.addEventListener('click', () => {
      window.FarmSound.unlockVoice();
      window.FarmSound.strokeOk();
      const reviewDone = state.reviewMode.fusion && state.reviewQueue.fusion.length === 0;
      const normalDone = !state.reviewMode.fusion && getModeScopeStatus('fusion').allDone;
      if (reviewDone || normalDone) {
        showChallengeCompleteModal('fusion', { fromReview: reviewDone });
        return;
      }
      renderFusionStage();
    });

    els.btnReset.addEventListener('click', () => {
      const meta = getBookMeta();
      const label = meta ? meta.fullTitle : (state.gradeId === 'g2' ? '二年級' : '四年級');
      if (confirm(`確定要清空「${label}」的魔法寵物、成語試煉、魔藥、寶石與魔法稱號紀錄嗎？`)) {
        window.FarmStorage.clearAlchemy(state.gradeId);
        state.petActionMode = null;
        state.queues = { idiom: [], potion: [], ore: [], fusion: [] };
        state.reviewQueue = { idiom: [], potion: [], ore: [], fusion: [] };
        state.reviewMode = { idiom: false, potion: false, ore: false, fusion: false };
        state.sessionWrongIds = { idiom: new Set(), potion: new Set(), ore: new Set(), fusion: new Set() };
        state.currentItem = { idiom: null, potion: null, ore: null, fusion: null };
        state.lastItemId = { idiom: null, potion: null, ore: null, fusion: null };
        state.lastOrder = { idiom: '', potion: '', ore: '', fusion: '' };
        hideChallengeCompleteModal();
        renderHub();
      }
    });

    const btnHubBattle = document.getElementById('btn-alchemy-go-battle');
    const btnPetBattle = document.getElementById('btn-pet-go-battle');
    const goBattle = () => {
      if (window.FarmAppSync && typeof window.FarmAppSync.openBattle === 'function') {
        window.FarmAppSync.openBattle();
      }
    };
    if (btnHubBattle) btnHubBattle.addEventListener('click', goBattle);
    if (btnPetBattle) btnPetBattle.addEventListener('click', goBattle);
  }

  function setLesson(lessonNum) {
    cacheEls();
    setSelectedLessons([Number(lessonNum)]);
    state.queues = { idiom: [], potion: [], ore: [], fusion: [] };
    state.reviewQueue = { idiom: [], potion: [], ore: [], fusion: [] };
    state.reviewMode = { idiom: false, potion: false, ore: false, fusion: false };
    state.sessionWrongIds = { idiom: new Set(), potion: new Set(), ore: new Set(), fusion: new Set() };
    state.currentItem = { idiom: null, potion: null, ore: null, fusion: null };
    state.lastItemId = { idiom: null, potion: null, ore: null, fusion: null };
    state.lastOrder = { idiom: '', potion: '', ore: '', fusion: '' };
    hideChallengeCompleteModal();
    if (state.currentView === 'idiom') {
      renderIdiomStage();
    } else if (state.currentView === 'potion') {
      renderPotionStage();
    } else if (state.currentView === 'ore') {
      renderOreStage();
    } else if (state.currentView === 'fusion') {
      renderFusionStage();
    } else if (state.currentView === 'pets') {
      renderPetManagementPage();
    } else {
      renderHub();
    }
  }

  function open(gradeId, opts = {}) {
    cacheEls();
    loadOreWordMeanings();
    state.gradeId = window.CURRICULUM_CATALOG ? window.CURRICULUM_CATALOG.resolveBookId(gradeId) : (gradeId || 'kangxuan-g4-s1');
    const applyLessonSelection = () => {
      const nums = getBookLessonNums();
      const fromOpts = (Array.isArray(opts.lessonNums) && opts.lessonNums.length > 0) ? opts.lessonNums : null;
      const fromStore = (!fromOpts && window.FarmStorage && typeof window.FarmStorage.getSelectedLessonNums === 'function')
        ? window.FarmStorage.getSelectedLessonNums(state.gradeId)
        : null;
      const candidate = fromOpts || fromStore;
      if (Array.isArray(candidate) && candidate.length > 0) {
        const validNums = candidate.map(Number).filter((n) => nums.includes(n));
        if (validNums.length > 0) {
          setSelectedLessons(validNums, opts.lessonNum);
          return;
        }
      }
      const num = Number(opts.lessonNum);
      setSelectedLessons([nums.includes(num) ? num : (nums[0] || 1)], num);
    };
    applyLessonSelection();
    state.petActionMode = null;
    state.previewPetStage = null;
    state.queues = { idiom: [], potion: [], ore: [], fusion: [] };
    state.reviewQueue = { idiom: [], potion: [], ore: [], fusion: [] };
    state.reviewMode = { idiom: false, potion: false, ore: false, fusion: false };
    state.sessionWrongIds = { idiom: new Set(), potion: new Set(), ore: new Set(), fusion: new Set() };
    state.currentItem = { idiom: null, potion: null, ore: null, fusion: null };
    state.lastItemId = { idiom: null, potion: null, ore: null, fusion: null };
    state.lastOrder = { idiom: '', potion: '', ore: '', fusion: '' };
    hideChallengeCompleteModal();
    if (window.CurriculumLoader && typeof window.CurriculumLoader.isBookLoaded === 'function' && !window.CurriculumLoader.isBookLoaded(state.gradeId)) {
      window.CurriculumLoader.loadBook(state.gradeId).then(() => {
        applyLessonSelection();
        renderHub();
      }).catch(() => {});
    }
    renderHub();
    if (opts.openPets) {
      openPetManagementPage();
      return;
    }
    showView('hub');
    if (opts.playWelcome) {
      window.FarmSound.playVoiceClip(
        'alchemy/pet-welcome.mp3',
        '歡迎來到魔法寵物養成！快挑戰各課生字成語典故收服可愛魔法寵物，再去調配魔藥、鍛造寶石和融合元素幫寵物升級喔！'
      );
    }
  }

  function spawnCardFusionFx(card, resultChar, resultWord) {
    if (!card) return;
    const oldFx = card.querySelector('.fusion-card-fx-layer');
    if (oldFx) oldFx.remove();
    const layer = document.createElement('div');
    layer.className = 'fusion-card-fx-layer';
    const sparksHtml = Array.from({ length: 8 }, (_, idx) => {
      const angle = idx * 45;
      return `<span class="fusion-fx-spark" style="--fx-angle:${angle}deg">✨</span>`;
    }).join('');
    layer.innerHTML = `
      ${sparksHtml}
      <div class="fusion-fx-pop">🎁 融合「${escapeHtml(resultChar)}」！</div>
    `;
    card.appendChild(layer);
    setTimeout(() => {
      if (layer.parentNode) layer.remove();
    }, 950);
  }

  function showFusionGiftCelebration(circle, spellId, spellMeta, tasks, opts = {}) {
    const overlay = document.getElementById('fusion-gift-overlay');
    if (!overlay) return;
    const boxEl = document.getElementById('fusion-gift-box');
    const spellIconEl = document.getElementById('fusion-gift-spell-icon');
    const titleEl = document.getElementById('fusion-gift-title');
    const subEl = document.getElementById('fusion-gift-sub');
    const charsEl = document.getElementById('fusion-gift-chars');
    const confettiEl = document.getElementById('fusion-gift-confetti');
    const nextBtn = document.getElementById('btn-fusion-gift-next');
    const closeXBtn = document.getElementById('btn-fusion-gift-x');

    const allFinished = Boolean(opts && opts.allFinished);
    const fromReview = Boolean(opts && opts.fromReview);

    if (titleEl) titleEl.textContent = `太神了！獲得禮物【${spellMeta.name || '元素魔法'}】！`;
    if (subEl) {
      const stemLabel = circle.displayStem || circle.stem;
      subEl.textContent = `核心【${stemLabel}】家族全數融合完成！${spellMeta.element ? `${spellMeta.element}系魔導` : '魔力'} ＋1 💎`;
    }
    if (spellIconEl && SVG()) {
      spellIconEl.innerHTML = SVG().renderSpellSVG(spellId, false);
    }
    if (charsEl) {
      charsEl.innerHTML = renderFusionSentenceSummaryHtml(tasks);
      charsEl.querySelectorAll('.fusion-note-speak-btn').forEach((sBtn) => {
        sBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          window.FarmSound.unlockVoice();
          const line = sBtn.dataset.speak || '';
          if (!line) return;
          sBtn.classList.remove('speaking');
          void sBtn.offsetWidth;
          sBtn.classList.add('speaking');
          window.FarmSound.speak(line, () => {
            sBtn.classList.remove('speaking');
          }, { userInitiated: true });
        });
      });
    }
    if (confettiEl) {
      const syms = ['✨', '🌟', '💎', '🎉', '🔮', '🎀'];
      confettiEl.innerHTML = Array.from({ length: 18 }, (_, idx) => {
        const ang = (idx * 20) + (idx % 2) * 8;
        const dist = 85 + (idx % 4) * 26;
        const delay = ((idx % 5) * 0.04).toFixed(2);
        return `<span class="gift-confetti-bit" style="--ang:${ang}deg;--dist:${dist}px;--delay:${delay}s">${syms[idx % syms.length]}</span>`;
      }).join('');
    }
    if (boxEl) {
      boxEl.classList.remove('is-opened');
      void boxEl.offsetWidth;
      setTimeout(() => boxEl.classList.add('is-opened'), 120);
    }
    overlay.classList.remove('hidden');

    if (nextBtn) {
      nextBtn.textContent = allFinished ? '🎉 查看挑戰完成總結 →' : '🎁 收下禮物・挑戰下一組 →';
      nextBtn.onclick = () => {
        overlay.classList.add('hidden');
        if (allFinished) {
          showChallengeCompleteModal('fusion', { fromReview, lastSpellId: spellId });
          return;
        }
        if (els.btnFusionNext) els.btnFusionNext.click();
      };
    }
    if (closeXBtn) {
      closeXBtn.onclick = () => {
        if (window.FarmSound && typeof window.FarmSound.stopSpeak === 'function') {
          window.FarmSound.stopSpeak();
        }
        overlay.classList.add('hidden');
      };
    }
  }

  function stop() {
    cancelDrag();
    state.stageToken += 1;
    const giftOverlayEl = document.getElementById('fusion-gift-overlay');
    if (giftOverlayEl) giftOverlayEl.classList.add('hidden');
    hideChallengeCompleteModal();
    closeWizardRankModal();
    delete document.body.dataset.alchemyScene;
    if (els && els.btnHubTop) {
      els.btnHubTop.classList.add('hidden');
    }
    if (els && els.btnPetsTop) {
      els.btnPetsTop.classList.add('hidden');
      els.btnPetsTop.classList.remove('active');
    }
  }

  function refreshProfileAvatar() {
    cacheEls();
    if (!els.hubCompanionAvatar) return;
    const prof = (window.FarmStorage && typeof window.FarmStorage.getActiveProfile === 'function')
      ? window.FarmStorage.getActiveProfile()
      : null;
    const avMeta = (prof && window.FarmStorage.getAvatarMeta)
      ? window.FarmStorage.getAvatarMeta(prof.avatarId)
      : { src: './images/avatars/avatar-neutral-1.png?v=59', alt: '冒險魔法師頭像' };
    els.hubCompanionAvatar.innerHTML = `<img class="wizard-avatar-img" src="${avMeta.src}" alt="${avMeta.alt || '冒險魔法師頭像'}" draggable="false">`;
    els.hubCompanionAvatar.hidden = false;
  }

  return {
    init,
    open,
    openPetPage: openPetManagementPage,
    renderHub,
    refreshProfileAvatar,
    stop,
    setLesson,
    getLessonItems,
    getLessonSummary,
    buildSmartQueue,
    getWeightedDebug
  };
})();
