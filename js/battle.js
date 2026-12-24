window.PetBattle = (() => {
  const MONSTER_META = {
    typo: {
      id: 'typo',
      name: '錯字史萊姆',
      badge: '改錯字偵探',
      color: '#10B981',
      badgeColor: '#065F46',
      badgeBg: 'rgba(236, 253, 245, 0.94)',
      badgeBorder: '#059669',
      desc: '專門把考卷生字偷換成錯別字的調皮史萊姆！',
      hpBase: 120
    },
    phonetic: {
      id: 'phonetic',
      name: '字音字形魔龍',
      badge: '多音・形近・同音字',
      color: '#3B82F6',
      badgeColor: '#1E40AF',
      badgeBg: 'rgba(239, 246, 255, 0.94)',
      badgeBorder: '#2563EB',
      desc: '擅長用破音字與相似部首混淆視聽的雙翼魔龍！',
      hpBase: 135
    },
    vocab: {
      id: 'vocab',
      name: '詞義石巨人',
      badge: '量詞・近反義・多義詞',
      color: '#F59E0B',
      badgeColor: '#92400E',
      badgeBg: 'rgba(255, 251, 235, 0.94)',
      badgeBorder: '#D97706',
      desc: '身上刻滿量詞、一字多義與近反義詞符文的石巨人！',
      hpBase: 135
    },
    sentence: {
      id: 'sentence',
      name: '句型成語騎士',
      badge: '句型・關聯詞・成語',
      color: '#EF4444',
      badgeColor: '#991B1B',
      badgeBg: 'rgba(254, 242, 242, 0.94)',
      badgeBorder: '#DC2626',
      desc: '守護重組句子、關聯複句與歷史成語的鎧甲騎士！',
      hpBase: 145
    },
    rhetoric: {
      id: 'rhetoric',
      name: '修辭標點法師',
      badge: '標點符號・修辭技巧',
      color: '#8B5CF6',
      badgeColor: '#5B21B6',
      badgeBg: 'rgba(245, 243, 255, 0.94)',
      badgeBorder: '#7C3AED',
      desc: '拿著譬喻、擬人、排比與標點法杖的神秘大法師！',
      hpBase: 145
    },
    reading: {
      id: 'reading',
      name: '閱讀大魔王',
      badge: '短文理解・主旨推論',
      color: '#EC4899',
      badgeColor: '#9D174D',
      badgeBg: 'rgba(253, 242, 248, 0.94)',
      badgeBorder: '#DB2777',
      desc: '鎮守古今散文與科普短文的閱讀大魔王！',
      hpBase: 170
    }
  };

  const STAGES = [
    { id: 'stage-typo', title: '錯字注音營地', category: 'typo', monsterType: 'typo', count: 5, isBoss: false, expReward: 40, crystalReward: 2, desc: '抓出錯別字與易錯注音' },
    { id: 'stage-phonetic', title: '字音詞義石窟', category: 'phonetic-vocab', monsterType: 'phonetic', count: 5, isBoss: false, expReward: 45, crystalReward: 2, desc: '突破多音字、形近同音字與詞義量詞' },
    { id: 'stage-rhetoric', title: '句型修辭魔塔', category: 'sentence-rhetoric', monsterType: 'rhetoric', count: 6, isBoss: false, expReward: 50, crystalReward: 3, desc: '挑戰句型重組、成語應用與修辭標點' },
    { id: 'stage-review', title: '課總驗收', category: 'mixed', monsterType: 'reading', count: 8, isBoss: true, expReward: 95, crystalReward: 5, desc: '勾選課次全題型總驗收＋閱讀理解大決戰！' }
  ];

  const CATEGORY_NAMES = {
    typo: '改錯字',
    phonetic: '字音字形・多音',
    vocab: '詞義・量詞・近反',
    sentence: '句型・關聯・成語',
    rhetoric: '修辭・標點符號',
    reading: '閱讀理解',
    'phonetic-vocab': '字音與詞義',
    'sentence-rhetoric': '句型・成語・修辭'
  };

  const PET_FLIP_RIGHT = new Set(['starfox', 'bubbledragon', 'cloudcat', 'leafdeer', 'moonbunny', 'sakurafawn', 'sparkcorgi']);
  const MONSTER_IMG_TYPES = new Set(['typo', 'phonetic', 'vocab', 'sentence', 'rhetoric', 'reading']);

  const state = {
    bookId: 'kangxuan-g4-s1',
    activeTab: 'adventure',
    inArena: false,
    stageSpec: null,
    questions: [],
    sessionWrongQuestions: [],
    qIndex: 0,
    answeredCurrent: false,
    petId: 'starfox',
    petStats: null,
    petHp: 100,
    petMaxHp: 100,
    monsterHp: 120,
    monsterMaxHp: 120,
    powerBuffActive: false,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    catStats: {},
    usedSpellIdx: 0,
    defenseLesson: null,
    defenseLessonId: null,
    eatenAnimals: [],
    selectedLessonsByBook: {},
    activeMonster: null,
    lastMonsterId: null,
    dexFilter: 'all',
    sessionToken: 0,
    animToken: 0
  };

  let els = null;

  function cacheEls() {
    if (els) return els;
    els = {
      lobbyView: document.getElementById('battle-view-lobby'),
      arenaView: document.getElementById('battle-view-arena'),
      arenaShell: document.getElementById('battle-view-arena'),
      resultView: document.getElementById('battle-view-result'),
      squadPetCard: document.getElementById('battle-squad-pet-card'),
      petTrio: document.getElementById('battle-pet-trio'),
      petExtraSelector: document.getElementById('battle-pet-extra-selector'),
      bookPill: document.getElementById('battle-book-pill'),
      overallStats: document.getElementById('battle-overall-stats'),
      btnGoAlchemy: document.getElementById('btn-battle-go-alchemy'),
      tabBtns: document.querySelectorAll('.battle-tab-btn'),
      dexCountPill: document.getElementById('battle-dex-count-pill'),
      wrongCountPill: document.getElementById('battle-wrong-count-pill'),
      panelAdventure: document.getElementById('battle-panel-adventure'),
      panelDex: document.getElementById('battle-panel-dex'),
      panelMonsters: document.getElementById('battle-panel-monsters'),
      panelRevenge: document.getElementById('battle-panel-revenge'),
      rangeFrom: document.getElementById('battle-range-from'),
      rangeTo: document.getElementById('battle-range-to'),
      rangeSummary: document.getElementById('battle-range-summary'),
      lessonCheckboxes: document.getElementById('battle-lesson-checkboxes'),
      rangePresetBtns: document.querySelectorAll('[data-range-preset]'),
      adventureGrid: document.getElementById('battle-adventure-grid'),
      dexProgressText: document.getElementById('battle-dex-progress-text'),
      dexProgressFill: document.getElementById('battle-dex-progress-fill'),
      dexFilters: document.getElementById('battle-dex-filters'),
      dexGrid: document.getElementById('battle-dex-grid'),
      weakspotGrid: document.getElementById('battle-weakspot-grid'),
      revengeArea: document.getElementById('battle-revenge-area'),

      btnRetreat: document.getElementById('btn-battle-retreat'),
      stageTag: document.getElementById('battle-stage-tag'),
      qProgress: document.getElementById('battle-q-progress'),
      comboBadge: document.getElementById('battle-combo-badge'),
      farmHerd: document.getElementById('battle-farm-herd'),
      herdBanner: document.getElementById('battle-herd-banner'),
      herdCount: document.getElementById('battle-herd-count'),
      petCombatant: document.getElementById('battle-pet-combatant'),
      petSprite: document.getElementById('battle-pet-sprite'),
      petName: document.getElementById('battle-pet-name'),
      petLvTag: document.getElementById('battle-pet-lv-tag'),
      petHpFill: document.getElementById('battle-pet-hp-fill'),
      petHpTrail: document.getElementById('battle-pet-hp-trail'),
      petHpText: document.getElementById('battle-pet-hp-text'),
      petBuffTag: document.getElementById('battle-pet-buff-tag'),
      petDmgPop: document.getElementById('battle-pet-dmg-pop'),
      petImpact: document.getElementById('battle-pet-impact'),
      fxLayer: document.getElementById('battle-fx-layer'),
      projectile: document.getElementById('battle-projectile'),
      damageFloat: document.getElementById('battle-damage-float'),
      monsterCombatant: document.getElementById('battle-monster-combatant'),
      monsterSprite: document.getElementById('battle-monster-sprite'),
      monsterName: document.getElementById('battle-monster-name'),
      monsterTypeTag: document.getElementById('battle-monster-type-tag'),
      monsterHpFill: document.getElementById('battle-monster-hp-fill'),
      monsterHpTrail: document.getElementById('battle-monster-hp-trail'),
      monsterHpText: document.getElementById('battle-monster-hp-text'),
      monsterDmgPop: document.getElementById('battle-monster-dmg-pop'),
      monsterImpact: document.getElementById('battle-monster-impact'),
      potionBelt: document.getElementById('battle-potion-belt'),
      passageBox: document.getElementById('battle-passage-box'),
      btnSpeakPassage: document.getElementById('btn-battle-speak-passage'),
      passageTitle: document.getElementById('battle-passage-title'),
      passageBody: document.getElementById('battle-passage-body'),
      qTypePill: document.getElementById('battle-q-type-pill'),
      qLessonPill: document.getElementById('battle-q-lesson-pill'),
      btnSpeakQ: document.getElementById('btn-battle-speak-q'),
      picClue: document.getElementById('battle-pic-clue'),
      picEmoji: document.getElementById('battle-pic-emoji'),
      btnSpeakPic: document.getElementById('btn-battle-speak-pic'),
      qPrompt: document.getElementById('battle-q-prompt'),
      optionsGrid: document.getElementById('battle-options-grid'),
      tutorBox: document.getElementById('battle-tutor-box'),
      tutorBadge: document.getElementById('battle-tutor-badge'),
      btnSpeakExp: document.getElementById('btn-battle-speak-exp'),
      tutorExp: document.getElementById('battle-tutor-exp'),
      btnNextQ: document.getElementById('btn-battle-next-q'),

      resultStars: document.getElementById('battle-result-stars'),
      resultTitle: document.getElementById('battle-result-title'),
      resultSubtitle: document.getElementById('battle-result-subtitle'),
      resultRewards: document.getElementById('battle-result-rewards'),
      resultMonsterCard: document.getElementById('battle-result-monster-card'),
      resultBreakdown: document.getElementById('battle-result-breakdown'),
      resultEaten: document.getElementById('battle-result-eaten'),
      btnResultRetryWrong: document.getElementById('btn-battle-result-retry-wrong'),
      btnResultPets: document.getElementById('btn-battle-result-pets'),
      btnResultRetry: document.getElementById('btn-battle-result-retry'),
      btnResultLobby: document.getElementById('btn-battle-result-lobby')
    };
    return els;
  }

  function isGrade1() {
    const cat = window.CURRICULUM_CATALOG;
    const meta = cat ? cat.getBookMeta(state.bookId) : null;
    return Boolean(meta && Number(meta.gradeNum) === 1);
  }

  function isLowGrade() {
    return Boolean(window.ZhuyinRuby && typeof window.ZhuyinRuby.isLowGrade === 'function' && window.ZhuyinRuby.isLowGrade(state.bookId));
  }

  function getRubyClass() {
    return isLowGrade() ? 'has-zy-ruby' : 'has-zy-hard';
  }

  function applyRubyClass(el, active = true) {
    if (!el) return;
    const low = isLowGrade();
    el.classList.toggle('has-zy-ruby', Boolean(active && low));
    el.classList.toggle('has-zy-hard', Boolean(active && !low));
  }

  function rubyHtml(text, opts = {}) {
    if (window.ZhuyinRuby) {
      if (typeof window.ZhuyinRuby.renderForBook === 'function') {
        return window.ZhuyinRuby.renderForBook(text, state.bookId, opts);
      }
      if (isLowGrade() && typeof window.ZhuyinRuby.renderHtml === 'function') {
        return window.ZhuyinRuby.renderHtml(text, opts);
      }
    }
    return escapeHtml(text);
  }

  function formatExplanationForSpeech(text) {
    return String(text || '')
      .replace(/⭕\s*/g, '正確用法：')
      .replace(/❌\s*/g, '錯誤用法：')
      .replace(/•\s*/g, '')
      .replace(/\r?\n+/g, '。')
      .replace(/。{2,}/g, '。')
      .trim();
  }

  function getDisplayMonsterMeta(monsterId) {
    const base = MONSTER_META[monsterId] || MONSTER_META.typo;
    if (!isGrade1()) return base;
    const g1Map = {
      typo: { name: '注音史萊姆', badge: '注音拼讀偵探', desc: '專把注音聲調偷換掉的調皮史萊姆！' },
      phonetic: { name: '聲調精靈龍', badge: '聲母・韻母・聲調', desc: '考驗平捲舌、聲母韻母與四聲調的魔法飛龍！' },
      vocab: { name: '詞語石巨人', badge: '量詞・相反詞・疊詞', desc: '喜歡問生活量詞、相反詞與疊字好詞的石巨人！' },
      sentence: { name: '句子疊詞騎士', badge: '句子・連接詞・疊詞', desc: '守護生活疊詞、禮貌問句與通順造句的鎧甲騎士！' },
      rhetoric: { name: '標點小法師', badge: '標點・感覺・可愛比喻', desc: '拿著逗號、句號、問號與比喻魔法棒的小法師！' },
      reading: { name: '故事大魔王', badge: '聽故事・短文問答', desc: '用溫暖小故事考驗大家理解力的故事大魔王！' }
    };
    return { ...base, ...(g1Map[monsterId] || {}) };
  }

  function localizeStageForGrade(st) {
    if (!isGrade1()) return st;
    const g1Stages = {
      'stage-typo': { title: '錯字注音營地', desc: '看圖片聽聲音抓對注音與聲調' },
      'stage-phonetic': { title: '字音詞義石窟', desc: '突破聲母、韻母、平捲舌與生活詞語' },
      'stage-rhetoric': { title: '句型修辭魔塔', desc: '挑戰標點符號、疊詞造句與可愛比喻' },
      'stage-review': { title: '課總驗收', desc: '勾選課次聽音辨詞＋小故事壓軸對決！' }
    };
    return g1Stages[st.id] ? { ...st, ...g1Stages[st.id] } : st;
  }

  function getBookLessons() {
    const grades = window.FARM_DATA && window.FARM_DATA.grades ? window.FARM_DATA.grades : {};
    const grade = grades[state.bookId];
    if (grade && Array.isArray(grade.lessons) && grade.lessons.length > 0) {
      return grade.lessons;
    }
    return Array.from({ length: 12 }, (_, idx) => ({ num: idx + 1, title: `第 ${idx + 1} 課` }));
  }

  function getDefaultLessonNum() {
    const cur = (window.FarmAppSync && typeof window.FarmAppSync.getCurrentLesson === 'function')
      ? window.FarmAppSync.getCurrentLesson()
      : null;
    if (cur && cur.num) return Number(cur.num);
    const list = getBookLessons();
    return list[0] ? Number(list[0].num) : 1;
  }

  function getSelectedLessons() {
    const lessons = getBookLessons();
    const validSet = new Set(lessons.map((l) => Number(l.num)));
    const storedNums = (window.FarmStorage && typeof window.FarmStorage.getSelectedLessonNums === 'function')
      ? window.FarmStorage.getSelectedLessonNums(state.bookId)
      : null;
    if (Array.isArray(storedNums) && storedNums.length > 0) {
      const fromStore = storedNums.map(Number).filter((n) => validSet.has(n)).sort((a, b) => a - b);
      if (fromStore.length > 0) {
        state.selectedLessonsByBook[state.bookId] = fromStore;
        return fromStore;
      }
    }
    let arr = state.selectedLessonsByBook[state.bookId];
    if (!Array.isArray(arr) || arr.length === 0) {
      const def = getDefaultLessonNum();
      arr = validSet.has(def) ? [def] : (lessons[0] ? [Number(lessons[0].num)] : [1]);
      state.selectedLessonsByBook[state.bookId] = arr;
    }
    const clean = arr.filter((n) => validSet.has(Number(n))).sort((a, b) => a - b);
    if (clean.length === 0 && lessons[0]) clean.push(Number(lessons[0].num));
    state.selectedLessonsByBook[state.bookId] = clean;
    return clean;
  }

  function setSelectedLessons(nums) {
    const lessons = getBookLessons();
    const validSet = new Set(lessons.map((l) => Number(l.num)));
    const unique = Array.from(new Set((nums || []).map((n) => Number(n))))
      .filter((n) => validSet.has(n))
      .sort((a, b) => a - b);
    if (unique.length === 0) return getSelectedLessons();
    state.selectedLessonsByBook[state.bookId] = unique;
    return unique;
  }

  function formatSelectedRangeText(nums) {
    const clean = (nums || []).slice().sort((a, b) => a - b);
    if (clean.length === 0) return '第 1 課';
    if (clean.length === 1) return `第 ${clean[0]} 課`;
    const isContiguous = clean.every((v, i) => i === 0 || v === clean[i - 1] + 1);
    if (isContiguous) return `第 ${clean[0]}～${clean[clean.length - 1]} 課`;
    return `第 ${clean.join('、')} 課`;
  }

  function spawnRandomMonster(isBoss = false) {
    if (window.MonsterDex && typeof window.MonsterDex.pickRandom === 'function') {
      const dexMap = window.FarmStorage && typeof window.FarmStorage.getMonsterDex === 'function'
        ? window.FarmStorage.getMonsterDex()
        : {};
      const mon = window.MonsterDex.pickRandom({
        isBoss: Boolean(isBoss),
        excludeId: state.lastMonsterId,
        collectedMap: dexMap
      });
      if (mon) {
        state.lastMonsterId = mon.id;
        return mon;
      }
    }
    return null;
  }

  function renderLessonPicker() {
    cacheEls();
    if (!els.rangeSummary && !els.rangeFrom && !els.lessonCheckboxes) return;
    const lessons = getBookLessons();
    const selected = getSelectedLessons();
    const minNum = selected[0] || 1;
    const maxNum = selected[selected.length - 1] || minNum;
    const rangeTxt = formatSelectedRangeText(selected);

    if (els.rangeSummary) {
      els.rangeSummary.textContent = `出題範圍：${rangeTxt}（${selected.length} 課）`;
    }

    if (els.rangeFrom && els.rangeTo) {
      els.rangeFrom.innerHTML = '';
      els.rangeTo.innerHTML = '';
      lessons.forEach((l) => {
        const opt1 = document.createElement('option');
        opt1.value = String(l.num);
        opt1.textContent = `第 ${l.num} 課${l.title ? `〈${l.title}〉` : ''}`;
        els.rangeFrom.appendChild(opt1);

        const opt2 = opt1.cloneNode(true);
        els.rangeTo.appendChild(opt2);
      });
      els.rangeFrom.value = String(minNum);
      els.rangeTo.value = String(maxNum);
    }

    if (els.lessonCheckboxes) {
      els.lessonCheckboxes.innerHTML = '';
      lessons.forEach((l) => {
        const n = Number(l.num);
        const checked = selected.includes(n);
        const label = document.createElement('label');
        label.className = `battle-lesson-check-chip ${checked ? 'checked' : ''}`.trim();
        label.innerHTML = `<input type="checkbox" value="${n}" ${checked ? 'checked' : ''}><span>第 ${n} 課</span>`;
        const cb = label.querySelector('input');
        cb.addEventListener('change', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          const cur = getSelectedLessons();
          if (cb.checked) {
            setSelectedLessons([...cur, n]);
          } else if (cur.length > 1) {
            setSelectedLessons(cur.filter((x) => x !== n));
          } else {
            cb.checked = true;
            return;
          }
          renderLessonPicker();
          renderAdventureStageCards();
        });
        els.lessonCheckboxes.appendChild(label);
      });
    }
  }

  function renderAdventureStageCards() {
    cacheEls();
    if (!els.adventureGrid) return;
    const battleSave = window.FarmStorage.getBattleState(state.bookId);
    const bgState = getBattleGate();
    const selected = getSelectedLessons();
    const rangeLabel = formatSelectedRangeText(selected);
    const lessonRange = [selected[0] || 1, selected[selected.length - 1] || 12];
    const dexMap = window.FarmStorage.getMonsterDex ? window.FarmStorage.getMonsterDex() : {};
    const scopeEl = document.getElementById('battle-active-scope-pill');
    if (scopeEl) {
      scopeEl.textContent = `出題範圍：${rangeLabel}・打贏收錄怪獸圖鑑`;
    }

    els.adventureGrid.innerHTML = '';
    const STAGE_GUARDIAN_IMG = {
      'stage-typo': './images/monsters/typo.png?v=60',
      'stage-phonetic': './images/monsters/phonetic.png?v=60',
      'stage-rhetoric': './images/monsters/rhetoric.png?v=60',
      'stage-review': './images/monsters/reading.png?v=60'
    };
    STAGES.forEach((rawSt) => {
      const st = localizeStageForGrade(rawSt);
      const monster = getDisplayMonsterMeta(st.monsterType);
      const guardianSrc = STAGE_GUARDIAN_IMG[st.id] || './images/monsters/typo.png?v=60';
      const thumbHtml = `<img class="stage-guardian-art" src="${guardianSrc}" alt="${escapeHtml(st.title)}" decoding="async" draggable="false">`;
      const rec = battleSave.clearedStages && battleSave.clearedStages[st.id];
      const starsStr = rec ? '⭐'.repeat(rec.bestStars) + '☆'.repeat(Math.max(0, 3 - rec.bestStars)) : '尚未挑戰';
      const card = document.createElement('div');
      card.className = `battle-stage-card ${st.isBoss ? 'is-boss' : ''} ${rec ? 'cleared' : ''} ${bgState.locked ? 'is-locked' : ''}`.trim();
      card.dataset.stageId = st.id;
      card.innerHTML = `
        <div class="stage-card-top">
          <span class="stage-type-badge" style="background:${monster.badgeBg};color:${monster.badgeColor};border-color:${monster.badgeBorder}">${monster.badge}</span>
          <span class="stage-stars-tag">${starsStr}</span>
        </div>
        <div class="stage-card-mid">
          <div class="stage-monster-thumb">${thumbHtml}</div>
          <div class="stage-card-info">
            <h4 class="stage-card-title">${escapeHtml(st.title)}</h4>
            <p class="stage-card-desc">${escapeHtml(st.desc)}</p>
            <div class="stage-reward-row"><span>✨ +${st.expReward} 經驗</span><span>💎 +${st.crystalReward}</span>${st.isBoss ? '<span>🎁 驚喜禮</span>' : ''}</div>
          </div>
        </div>
        <button type="button" class="stage-fight-btn">${bgState.locked ? `<span class="stage-btn-icon" aria-hidden="true">🔒</span><span class="stage-btn-text">需寫完第 ${bgState.gate.lessonNum} 課（差 ${bgState.gate.remaining} 字）</span>` : (rec ? '<span class="stage-btn-icon" aria-hidden="true">⚔️</span><span class="stage-btn-text">再打隨機怪獸！</span>' : '<span class="stage-btn-icon" aria-hidden="true">⚔️</span><span class="stage-btn-text">派寵物迎戰隨機怪獸！</span>')}</button>
      `;
      card.querySelector('.stage-fight-btn').addEventListener('click', () => {
        startStage({
          ...st,
          selectedLessons: selected,
          lessonRange,
          rangeLabel
        });
      });
      els.adventureGrid.appendChild(card);
    });
  }

  function renderMonsterDexPanel() {
    cacheEls();
    if (!els.dexGrid || !window.MonsterDex) return;
    const allMonsters = window.MonsterDex.MONSTERS || [];
    const total = allMonsters.length;
    const dexMap = window.FarmStorage.getMonsterDex ? window.FarmStorage.getMonsterDex() : {};
    const collectedCount = allMonsters.filter((m) => dexMap[m.id] && dexMap[m.id].count > 0).length;
    const pct = total > 0 ? Math.round((collectedCount / total) * 100) : 0;

    if (els.dexProgressText) {
      els.dexProgressText.textContent = `已收錄 ${collectedCount} / ${total} 種（${pct}%）`;
    }
    if (els.dexProgressFill) {
      els.dexProgressFill.style.width = `${pct}%`;
    }

    if (els.dexFilters) {
      const elements = Object.values(window.MonsterDex.ELEMENTS || {});
      const rarities = Object.entries(window.MonsterDex.RARITIES || {}).map(([rk, rv]) => ({
        key: `rarity:${rk}`,
        label: `${rk} ${rv.label || ''}`.trim()
      }));
      const filters = [
        { key: 'all', label: `全部 (${total})` },
        { key: 'collected', label: `已收錄 (${collectedCount})` },
        { key: 'undiscovered', label: `未收錄 (${total - collectedCount})` },
        ...rarities,
        ...elements.map((el) => ({ key: el.id, label: `${el.emoji} ${el.label}` }))
      ];
      els.dexFilters.innerHTML = '';
      filters.forEach((f) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `dex-filter-btn ${state.dexFilter === f.key ? 'active' : ''}`.trim();
        btn.textContent = f.label;
        btn.addEventListener('click', () => {
          window.FarmSound.strokeOk();
          state.dexFilter = f.key;
          renderMonsterDexPanel();
        });
        els.dexFilters.appendChild(btn);
      });
    }

    const filtered = allMonsters.filter((m) => {
      const owned = Boolean(dexMap[m.id] && dexMap[m.id].count > 0);
      if (state.dexFilter === 'collected') return owned;
      if (state.dexFilter === 'undiscovered') return !owned;
      if (state.dexFilter && state.dexFilter.startsWith('rarity:')) {
        return m.rarity === state.dexFilter.slice(7);
      }
      if (state.dexFilter !== 'all') return m.element === state.dexFilter;
      return true;
    });

    els.dexGrid.innerHTML = '';
    if (filtered.length === 0) {
      els.dexGrid.innerHTML = '<div class="dex-empty-msg">此分類目前還沒有符合條件的怪獸，去打幾場隨機怪獸吧！</div>';
      return;
    }

    filtered.forEach((m) => {
      const rec = dexMap[m.id];
      const owned = Boolean(rec && rec.count > 0);
      const numStr = `#${String(m.num).padStart(3, '0')}`;
      const rarityMeta = (window.MonsterDex.RARITIES && window.MonsterDex.RARITIES[m.rarity]) || { label: '普通', color: '#64748B', bg: '#F1F5F9' };
      const card = document.createElement('div');
      card.className = `dex-card ${owned ? 'collected' : 'undiscovered'} rarity-${m.rarity.toLowerCase()}`.trim();
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', owned ? `查看怪獸 ${numStr} ${m.name} 詳情` : `查看未遭遇怪獸 ${numStr} 提示`);
      card.innerHTML = `
        <div class="dex-card-top">
          <span class="dex-num">${numStr}</span>
          <span class="dex-rarity-tag" style="color:${rarityMeta.color};background:${rarityMeta.bg}">${rarityMeta.label}</span>
        </div>
        <div class="dex-art">${window.MonsterDex.renderSvg(m.id, { size: 96 })}</div>
        <div class="dex-name">${owned ? escapeHtml(m.name) : '？？？'}</div>
        <div class="dex-meta-row">
          <span>${m.elemEmoji} ${m.elemLabel}</span>
          <span class="dex-count-tag">${owned ? `擊敗 ×${rec.count}` : '未遭遇'}</span>
        </div>
      `;
      const openDexModal = () => showDexDetailModal(m, rec, rarityMeta);
      card.addEventListener('click', openDexModal);
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          openDexModal();
        }
      });
      els.dexGrid.appendChild(card);
    });
  }

  function showDexDetailModal(m, rec, rarityMeta) {
    if (!m || !window.MonsterDex) return;
    let overlay = document.getElementById('battle-dex-detail-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'battle-dex-detail-modal';
      overlay.className = 'dex-detail-overlay hidden';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML = `
        <div class="dex-detail-card">
          <button type="button" id="btn-dex-detail-close" class="dex-detail-close-x" aria-label="關閉怪獸詳情">✕</button>
          <div id="dex-detail-body"></div>
        </div>
      `;
      document.body.appendChild(overlay);
      const closeModal = () => overlay.classList.add('hidden');
      const closeBtn = overlay.querySelector('#btn-dex-detail-close');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);
      overlay.addEventListener('click', (ev) => {
        if (ev.target === overlay) closeModal();
      });
    }
    const owned = Boolean(rec && rec.count > 0);
    const numStr = `#${String(m.num).padStart(3, '0')}`;
    const bodyEl = overlay.querySelector('#dex-detail-body');
    if (bodyEl) {
      const hintByRarity = {
        N: '出沒地點：冒險地圖 第 1～3 關或弱項專攻一般關卡',
        R: '出沒地點：冒險地圖 第 2～4 關與進階弱項專攻關卡',
        SR: '出沒地點：高連擊冒險關卡、錯題復仇戰或期末守門戰',
        SSR: '出沒地點：總驗收大魔王戰或高星等挑戰關卡'
      };
      bodyEl.innerHTML = `
        <div class="dex-detail-top">
          <span class="dex-num">${numStr}</span>
          <span class="dex-rarity-tag" style="color:${rarityMeta.color};background:${rarityMeta.bg}">${rarityMeta.label}</span>
        </div>
        <div class="dex-detail-art ${owned ? 'collected' : 'undiscovered'}">${window.MonsterDex.renderSvg(m.id, { size: 150 })}</div>
        <h3 class="dex-detail-name">${owned ? escapeHtml(m.name) : '？？？ （尚未遭遇）'}</h3>
        <div class="dex-detail-meta">${m.elemEmoji} ${m.elemLabel}系・${escapeHtml(m.speciesLabel || '幻獸')}</div>
        <div class="dex-detail-status">${owned ? `⚔️ 累計擊敗：${rec.count} 次（已收錄圖鑑）` : '🔍 尚未遇見這隻怪獸'}</div>
        <p class="dex-detail-desc">${owned
          ? `${escapeHtml(m.name)}是棲息在魔法島的${m.elemLabel}系「${escapeHtml(m.speciesLabel || '怪獸')}」，只要熟練國語文挑戰就能穩穩壓制牠！`
          : (hintByRarity[m.rarity] || '多挑戰「冒險地圖」或「弱項專攻」就能遇見牠喔！')}</p>
      `;
    }
    overlay.classList.remove('hidden');
  }

  function cleanSpeakText(txt) {
    if (window.FarmSound && typeof window.FarmSound.normalizeSpeechText === 'function') {
      return window.FarmSound.normalizeSpeechText(txt);
    }
    return String(txt || '')
      .replace(/([\u4e00-\u9fff])[（(][\u3105-\u3129\u02CA\u02C7\u02CB\u02D9\s]+[）)]/g, '$1')
      .replace(/[「『]?\s*[（(]\s*[　\s?？_＿]+\s*[）)]\s*[」』]?/g, '什麼')
      .replace(/／/g, '和')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .trim();
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderMonsterSvg(type, isBoss = false) {
    const crown = isBoss
      ? `<path d="M40,22 L48,6 L60,18 L72,6 L80,22 Z" fill="#FACC15" stroke="#92400E" stroke-width="2.5" stroke-linejoin="round"/>
         <circle cx="60" cy="18" r="3" fill="#EF4444"/>`
      : '';
    if (type === 'typo') {
      return `<svg class="monster-svg" viewBox="0 0 120 120" aria-hidden="true">${crown}
        <path d="M22,88 C20,48 40,28 60,28 C80,28 100,48 98,88 C98,100 84,104 60,104 C36,104 22,100 22,88 Z" fill="#34D399" stroke="#065F46" stroke-width="3.5"/>
        <ellipse cx="44" cy="46" rx="10" ry="6" fill="#A7F3D0" opacity="0.65" transform="rotate(-20 44 46)"/>
        <circle cx="45" cy="66" r="8" fill="#FFFFFF" stroke="#065F46" stroke-width="2.5"/>
        <circle cx="75" cy="66" r="8" fill="#FFFFFF" stroke="#065F46" stroke-width="2.5"/>
        <circle cx="46" cy="66" r="3.5" fill="#0F172A"/>
        <circle cx="74" cy="66" r="3.5" fill="#0F172A"/>
        <path d="M48,84 Q60,76 72,84" fill="none" stroke="#065F46" stroke-width="3" stroke-linecap="round"/>
        <text x="60" y="54" text-anchor="middle" font-size="16" font-weight="900" fill="#065F46">錯?</text>
      </svg>`;
    }
    if (type === 'phonetic') {
      return `<svg class="monster-svg" viewBox="0 0 120 120" aria-hidden="true">${crown}
        <path d="M22,74 Q8,50 28,44 L36,64 Z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="3"/>
        <path d="M98,74 Q112,50 92,44 L84,64 Z" fill="#60A5FA" stroke="#1E3A8A" stroke-width="3"/>
        <ellipse cx="60" cy="68" rx="34" ry="32" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3.5"/>
        <polygon points="40,40 32,20 48,32" fill="#FBBF24" stroke="#92400E" stroke-width="2.5"/>
        <polygon points="80,40 88,20 72,32" fill="#FBBF24" stroke="#92400E" stroke-width="2.5"/>
        <circle cx="46" cy="64" r="7" fill="#FEF08A" stroke="#1E3A8A" stroke-width="2"/>
        <circle cx="74" cy="64" r="7" fill="#FEF08A" stroke="#1E3A8A" stroke-width="2"/>
        <circle cx="47" cy="64" r="3" fill="#0F172A"/>
        <circle cx="73" cy="64" r="3" fill="#0F172A"/>
        <path d="M46,82 Q60,92 74,82" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
        <text x="60" y="50" text-anchor="middle" font-size="14" font-weight="900" fill="#FEF08A">ㄅㄆ</text>
      </svg>`;
    }
    if (type === 'vocab') {
      return `<svg class="monster-svg" viewBox="0 0 120 120" aria-hidden="true">${crown}
        <polygon points="30,34 90,34 102,68 90,102 30,102 18,68" fill="#94A3B8" stroke="#334155" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="34" y="48" width="52" height="22" rx="8" fill="#1E293B"/>
        <circle cx="47" cy="59" r="5" fill="#FBBF24"/>
        <circle cx="73" cy="59" r="5" fill="#FBBF24"/>
        <path d="M40,86 H80" stroke="#F59E0B" stroke-width="4" stroke-dasharray="6 4"/>
        <text x="60" y="44" text-anchor="middle" font-size="13" font-weight="900" fill="#FEF08A">詞義</text>
      </svg>`;
    }
    if (type === 'sentence') {
      return `<svg class="monster-svg" viewBox="0 0 120 120" aria-hidden="true">${crown}
        <path d="M28,32 L92,32 L92,72 C92,92 60,108 60,108 C60,108 28,92 28,72 Z" fill="#F43F5E" stroke="#881337" stroke-width="3.5"/>
        <path d="M36,40 L84,40 L84,70 C84,84 60,98 60,98 C60,98 36,84 36,70 Z" fill="#FB7185"/>
        <rect x="40" y="54" width="40" height="14" rx="7" fill="#1E1B4B"/>
        <circle cx="50" cy="61" r="3.5" fill="#FDE047"/>
        <circle cx="70" cy="61" r="3.5" fill="#FDE047"/>
        <path d="M60,36 V50 M53,43 H67" stroke="#FEF08A" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    }
    if (type === 'rhetoric') {
      return `<svg class="monster-svg" viewBox="0 0 120 120" aria-hidden="true">${crown}
        <path d="M32,54 L60,12 L88,54 Z" fill="#7C3AED" stroke="#4C1D95" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="60" cy="54" rx="40" ry="9" fill="#8B5CF6" stroke="#4C1D95" stroke-width="3"/>
        <circle cx="60" cy="80" r="26" fill="#DDD6FE" stroke="#4C1D95" stroke-width="3.5"/>
        <circle cx="50" cy="76" r="4.5" fill="#4C1D95"/>
        <circle cx="70" cy="76" r="4.5" fill="#4C1D95"/>
        <path d="M51,90 Q60,97 69,90" fill="none" stroke="#4C1D95" stroke-width="2.5" stroke-linecap="round"/>
        <text x="20" y="34" font-size="16" font-weight="900" fill="#FACC15">？！</text>
      </svg>`;
    }
    // Reading Dragon-King Boss
    return `<svg class="monster-svg" viewBox="0 0 120 120" aria-hidden="true">${crown}
      <circle cx="60" cy="68" r="36" fill="#EC4899" stroke="#831843" stroke-width="3.5"/>
      <polygon points="34,42 22,22 46,34" fill="#FDE047" stroke="#92400E" stroke-width="2.5"/>
      <polygon points="86,42 98,22 74,34" fill="#FDE047" stroke="#92400E" stroke-width="2.5"/>
      <circle cx="46" cy="64" r="7.5" fill="#FFFFFF" stroke="#831843" stroke-width="2.5"/>
      <circle cx="74" cy="64" r="7.5" fill="#FFFFFF" stroke="#831843" stroke-width="2.5"/>
      <circle cx="47" cy="64" r="3.5" fill="#0F172A"/>
      <circle cx="73" cy="64" r="3.5" fill="#0F172A"/>
      <rect x="40" y="82" width="40" height="14" rx="4" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/>
      <line x1="48" y1="87" x2="72" y2="87" stroke="#92400E" stroke-width="2"/>
      <line x1="48" y1="92" x2="68" y2="92" stroke="#92400E" stroke-width="2"/>
    </svg>`;
  }

  function renderMonsterVisual(type, isBoss = false) {
    if (!MONSTER_IMG_TYPES.has(type)) {
      return renderMonsterSvg(type, isBoss);
    }
    const meta = getDisplayMonsterMeta(type);
    const alt = isBoss ? `👑 ${meta.name}` : meta.name;
    return `<img class="monster-img-sprite" src="./images/monsters/${type}.png?v=52" alt="${escapeHtml(alt)}" onerror="if(!this.dataset.fb){this.dataset.fb='1';this.parentNode.innerHTML=window.PetBattle&&window.PetBattle._fallbackSvg?window.PetBattle._fallbackSvg('${type}',${Boolean(isBoss)}):'';}">`;
  }

  function computePetCombatStats(bookId, petId) {
    const alch = window.FarmStorage.getAlchemyState(bookId);
    const pet = (alch.pets && alch.pets[petId]) || { level: 1, exp: 0, equippedGem: null, absorbedSpells: [] };
    const lvInfo = window.FarmStorage.getPetLevelInfo(pet.exp || 0);
    const lv = lvInfo.level;
    const hasGem = Boolean(pet.equippedGem);
    const spells = Array.isArray(pet.absorbedSpells) ? pet.absorbedSpells : [];
    const maxHp = 100 + (lv - 1) * 18;
    const atk = 24 + (lv - 1) * 5 + (hasGem ? 8 : 0) + spells.length * 2;
    const critRate = 0.15 + (hasGem ? 0.15 : 0);
    const SVG = window.AlchemySVG;
    const meta = SVG ? SVG.getPetMeta(petId) : { id: petId, name: '星塵小狐', element: '星火', hex: '#F97316' };
    const evo = (SVG && typeof SVG.getPetEvolutionByGrade === 'function')
      ? SVG.getPetEvolutionByGrade(petId, bookId)
      : null;
    const displayName = evo ? evo.current.name : meta.name;
    const imgSrc = evo ? evo.current.img : `./images/pets/${meta.id}.png?v=40`;
    const gradeNum = evo ? evo.gradeNum : 2;
    const gemMeta = hasGem && SVG ? SVG.getGemMeta(pet.equippedGem) : null;
    return { pet, lvInfo, lv, maxHp, atk, critRate, hasGem, gemMeta, spells, meta, evo, displayName, imgSrc, gradeNum };
  }

  function clearActorAnimClasses() {
    cacheEls();
    const transient = ['is-attacking', 'is-hit', 'is-defeated', 'is-victory', 'is-healing', 'is-buffing'];
    if (els.petCombatant) els.petCombatant.classList.remove(...transient);
    if (els.monsterCombatant) els.monsterCombatant.classList.remove(...transient);
    if (els.arenaShell) els.arenaShell.classList.remove('screen-shake');
    if (els.projectile) {
      els.projectile.className = 'battle-projectile hidden';
    }
    if (els.fxLayer) {
      els.fxLayer.classList.add('hidden');
    }
    if (els.petDmgPop) els.petDmgPop.className = 'actor-dmg-pop hidden';
    if (els.monsterDmgPop) els.monsterDmgPop.className = 'actor-dmg-pop hidden';
    if (els.petImpact) {
      els.petImpact.classList.remove('burst-active');
      els.petImpact.innerHTML = '';
    }
    if (els.monsterImpact) {
      els.monsterImpact.classList.remove('burst-active');
      els.monsterImpact.innerHTML = '';
    }
  }

  function getBattleGate() {
    const gate = (window.FarmAppSync && typeof window.FarmAppSync.getCurrentLessonGate === 'function')
      ? window.FarmAppSync.getCurrentLessonGate()
      : null;
    return { gate, bypass: true, locked: false };
  }

  function renderBattleHerd() {
    cacheEls();
    if (!els.farmHerd) return;
    const lesson = state.defenseLesson;
    const lSave = (lesson && window.FarmStorage) ? window.FarmStorage.getLessonState(lesson.id) : null;
    const adopted = (lSave && Array.isArray(lSave.adopted)) ? lSave.adopted : [];
    const renderAnimalSVG = window.FarmAnimalsSVG ? window.FarmAnimalsSVG.render : () => '';

    if (els.herdCount) els.herdCount.textContent = String(adopted.length);
    if (els.herdBanner) {
      els.herdBanner.innerHTML = adopted.length > 0
        ? `🐾 守護 <strong>${adopted.length}</strong> 隻（答錯 -1）`
        : '🐾 保護夥伴打倒怪獸！';
    }

    els.farmHerd.innerHTML = '';
    const visible = adopted.slice(-8);
    visible.forEach((entry) => {
      const unit = document.createElement('div');
      unit.className = 'herd-animal-unit';
      unit.dataset.uid = entry.uid;
      unit.dataset.char = entry.char;
      unit.innerHTML = `
        <div class="herd-animal-svg">${renderAnimalSVG(entry.animalId, entry.pose || 'standing')}</div>
        <span class="herd-animal-char">${escapeHtml(entry.char)}</span>
      `;
      els.farmHerd.appendChild(unit);
    });
  }

  function setView(viewName) {
    cacheEls();
    state.animToken += 1;
    clearActorAnimClasses();
    if (els.lobbyView) els.lobbyView.classList.toggle('hidden', viewName !== 'lobby');
    if (els.arenaView) els.arenaView.classList.toggle('hidden', viewName !== 'arena');
    if (els.resultView) els.resultView.classList.toggle('hidden', viewName !== 'result');
    state.inArena = viewName === 'arena';
    document.body.classList.toggle('battle-arena-active', viewName === 'arena');
    if (viewName !== 'arena') {
      document.body.classList.remove('battle-uses-farm-scene');
      document.body.style.removeProperty('--battle-farm-bg');
    }
    if (viewName === 'lobby') {
      document.body.dataset.battleBiome = 'forest';
    }
  }

  function renderLobby() {
    cacheEls();
    const cat = window.CURRICULUM_CATALOG;
    const bookMeta = cat ? cat.getBookMeta(state.bookId) : { fullTitle: '國小國語', shortPrefix: '國語' };
    const alch = window.FarmStorage.getAlchemyState(state.bookId);
    const battleSave = window.FarmStorage.getBattleState(state.bookId);
    const dexMap = window.FarmStorage.getMonsterDex ? window.FarmStorage.getMonsterDex() : {};
    const dexCollected = Object.keys(dexMap).length;
    const dexTotal = window.MonsterDex ? window.MonsterDex.getTotalCount() : 100;
    const unlockedIds = Object.keys(alch.pets || {});
    const SVG = window.AlchemySVG;

    if (unlockedIds.length > 0) {
      if (alch.activePetId && alch.pets[alch.activePetId]) {
        state.petId = alch.activePetId;
      } else if (!state.petId || !alch.pets[state.petId]) {
        state.petId = unlockedIds[0];
      }
    }

    if (els.bookPill) {
      els.bookPill.textContent = `📘 ${bookMeta.fullTitle}`;
    }
    const clearedCnt = STAGES.filter((s) => battleSave.clearedStages && battleSave.clearedStages[s.id]).length;
    if (els.overallStats) {
      els.overallStats.textContent = `🏆 通關 ${clearedCnt} / ${STAGES.length} 關・📖 圖鑑 ${dexCollected}/${dexTotal}・⚔️ 總勝場 ${battleSave.stats.totalWins}・💎 ${alch.crystals || 0}`;
    }
    if (els.dexCountPill) {
      els.dexCountPill.textContent = `${dexCollected}/${dexTotal}`;
    }
    if (els.wrongCountPill) {
      els.wrongCountPill.textContent = String((battleSave.wrongQuestions || []).length);
    }

    // Squad Banner: Active Pet Detail + 3-Pet Summoning Trio Deck
    if (els.squadPetCard) {
      if (unlockedIds.length === 0) {
        const starterSrc = (SVG && typeof SVG.getPetImgSrc === 'function')
          ? SVG.getPetImgSrc('starfox', state.bookId)
          : './images/pets/starfox.png?v=40';
        els.squadPetCard.innerHTML = `
          <div class="squad-starter-prompt">
            <img class="squad-starter-img" src="${starterSrc}" alt="星塵小狐">
            <div>
              <div class="squad-starter-title">點選上方任一隻魔法夥伴，立刻召喚並派牠出戰！</div>
              <p class="squad-starter-desc">也可以到魔法寵物養成餵牠喝魔藥、穿戴寶石提升戰力喔！</p>
            </div>
          </div>
        `;
      } else {
        const stats = computePetCombatStats(state.bookId, state.petId);
        els.squadPetCard.innerHTML = `
          <img class="squad-active-img" src="${stats.imgSrc}" alt="${escapeHtml(stats.displayName)}">
          <div class="squad-active-meta">
            <div class="squad-name-row">
              <strong>目前出戰：${escapeHtml(stats.displayName)}</strong>
              <span class="squad-lv-pill">${stats.gradeNum}年級・Lv.${stats.lv}</span>
            </div>
            <div class="squad-stat-chips">
              <span class="squad-stat-chip">❤️ 生命 ${stats.maxHp}</span>
              <span class="squad-stat-chip">⚔️ 攻擊 ${stats.atk}</span>
              <span class="squad-stat-chip">⚡ 暴擊 ${Math.round(stats.critRate * 100)}%</span>
              <span class="squad-stat-chip">${stats.gemMeta ? `💎 ${stats.gemMeta.name}` : '💎 未裝寶石'}</span>
              <span class="squad-stat-chip">✨ 魔法 ${stats.spells.length} 招</span>
            </div>
          </div>
        `;
      }
    }

    // Trio Deck: Always show 3 featured magical pets side-by-side guiding child selection
    const STARTER_TRIO = ['starfox', 'moonbunny', 'cloudcat'];
    const sortedUnlocked = unlockedIds.slice().sort((a, b) => ((alch.pets[b] && alch.pets[b].exp) || 0) - ((alch.pets[a] && alch.pets[a].exp) || 0));
    const trioIds = [];
    sortedUnlocked.forEach((pid) => {
      if (trioIds.length < 3 && !trioIds.includes(pid)) trioIds.push(pid);
    });
    STARTER_TRIO.forEach((pid) => {
      if (trioIds.length < 3 && !trioIds.includes(pid)) trioIds.push(pid);
    });

    if (els.petTrio) {
      els.petTrio.innerHTML = '';
      trioIds.forEach((pid) => {
        const meta = SVG ? SVG.getPetMeta(pid) : { id: pid, name: pid, element: '星火' };
        const isUnlocked = Boolean(alch.pets && alch.pets[pid]);
        const isActive = isUnlocked && pid === state.petId;
        const stats = isUnlocked ? computePetCombatStats(state.bookId, pid) : null;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `battle-pet-trio-card ${isActive ? 'is-active' : ''} ${isUnlocked ? 'is-unlocked' : 'is-starter'}`.trim();
        card.dataset.petId = pid;
        const evoMeta = (SVG && typeof SVG.getPetEvolutionByGrade === 'function')
          ? SVG.getPetEvolutionByGrade(pid, state.bookId)
          : null;
        const displayName = evoMeta ? evoMeta.current.name : meta.name;
        const petImg = evoMeta ? evoMeta.current.img : `./images/pets/${pid}.png?v=40`;
        card.dataset.petElement = meta.element || '星火';
        card.innerHTML = `
          <div class="trio-card-top">
            <span class="trio-elem-pill">${escapeHtml(meta.element || '魔法')}系</span>
            <span class="trio-status-pill">${isActive ? '✅ 出戰中' : (isUnlocked ? `Lv.${stats.lv}` : '🎁 免費領養')}</span>
          </div>
          <div class="trio-art-wrap">
            <img src="${petImg}" alt="${escapeHtml(displayName)}">
          </div>
          <div class="trio-pet-name">${escapeHtml(displayName)}</div>
          <div class="trio-pet-stats">${isUnlocked ? `❤️ ${stats.maxHp} ・ ⚔️ ${stats.atk}` : '點選免費加入'}</div>
          <div class="trio-select-cta">${isActive ? '⚔️ 出戰中！' : (isUnlocked ? '👆 派牠出戰' : '✨ 召喚出戰')}</div>
        `;
        card.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          if (!isUnlocked && window.FarmStorage.unlockStarterBattlePet) {
            window.FarmStorage.unlockStarterBattlePet(state.bookId, pid);
            window.FarmSound.success();
          } else {
            window.FarmStorage.setActiveMagicPet(state.bookId, pid);
            window.FarmSound.strokeOk();
          }
          state.petId = pid;
          renderLobby();
        });
        els.petTrio.appendChild(card);
      });
    }

    // Extra Pets Row for 4th+ unlocked pets
    if (els.petExtraSelector) {
      const trioSet = new Set(trioIds);
      const extraIds = sortedUnlocked.filter((pid) => !trioSet.has(pid));
      els.petExtraSelector.innerHTML = '';
      els.petExtraSelector.classList.toggle('hidden', extraIds.length === 0);
      if (extraIds.length > 0) {
        const lbl = document.createElement('span');
        lbl.className = 'battle-extra-pet-label';
        lbl.textContent = '其他夥伴：';
        els.petExtraSelector.appendChild(lbl);
        extraIds.forEach((pid) => {
          const meta = SVG ? SVG.getPetMeta(pid) : { id: pid, name: pid };
          const evoMeta = (SVG && typeof SVG.getPetEvolutionByGrade === 'function')
            ? SVG.getPetEvolutionByGrade(pid, state.bookId)
            : null;
          const chipName = evoMeta ? evoMeta.current.name : meta.name;
          const chipImg = evoMeta ? evoMeta.current.img : `./images/pets/${pid}.png?v=40`;
          const lv = window.FarmStorage.getPetLevelInfo(alch.pets[pid].exp).level;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `battle-pet-chip ${pid === state.petId ? 'active' : ''}`.trim();
          btn.innerHTML = `<img src="${chipImg}" alt="${escapeHtml(chipName)}"><span>${escapeHtml(chipName)} Lv.${lv}</span>`;
          btn.addEventListener('click', () => {
            window.FarmSound.unlockVoice();
            window.FarmSound.strokeOk();
            state.petId = pid;
            window.FarmStorage.setActiveMagicPet(state.bookId, pid);
            renderLobby();
          });
          els.petExtraSelector.appendChild(btn);
        });
      }
    }

    renderLessonPicker();
    renderAdventureStageCards();
    renderMonsterDexPanel();

    // Render 6 Weak-Spot Monster Categories
    if (els.weakspotGrid) {
      els.weakspotGrid.innerHTML = '';
      const selected = getSelectedLessons();
      const lessonRange = [selected[0] || 1, selected[selected.length - 1] || 12];
      Object.values(MONSTER_META).forEach((rawM) => {
        const m = getDisplayMonsterMeta(rawM.id);
        const previewMon = window.MonsterDex
          ? window.MonsterDex.pickRandom({ isBoss: m.id === 'reading', collectedMap: dexMap })
          : null;
        const thumbHtml = previewMon
          ? window.MonsterDex.renderSvg(previewMon.id, { size: 78 })
          : renderMonsterVisual(m.id, m.id === 'reading');
        const card = document.createElement('div');
        card.className = 'battle-weakspot-card';
        card.innerHTML = `
          <div class="weakspot-thumb">${thumbHtml}</div>
          <div class="weakspot-body">
            <span class="stage-type-badge" style="background:${m.badgeBg};color:${m.badgeColor};border-color:${m.badgeBorder}">${m.badge}</span>
            <h4>${m.name}</h4>
            <p>${m.desc}</p>
            <button type="button" class="stage-fight-btn"><span class="stage-btn-icon" aria-hidden="true">🎯</span><span class="stage-btn-text">隨機怪獸挑戰（6 題）→</span></button>
          </div>
        `;
        card.querySelector('.stage-fight-btn').addEventListener('click', () => {
          startStage({
            id: `weak-${m.id}`,
            term: 'all',
            selectedLessons: selected,
            lessonRange,
            title: `弱項專攻・${m.name}`,
            monsterType: m.id,
            category: m.id,
            count: 6,
            isBoss: m.id === 'reading',
            expReward: 48,
            crystalReward: 3
          });
        });
        els.weakspotGrid.appendChild(card);
      });
    }

    // Render Revenge Wrong-Question Notebook
    if (els.revengeArea) {
      const wrongs = battleSave.wrongQuestions || [];
      if (wrongs.length === 0) {
        els.revengeArea.innerHTML = `
          <div class="revenge-empty-box">
            <div style="font-size:3rem;">🏆</div>
            <h3>太棒了！目前沒有錯題待複習！</h3>
            <p>打怪時如果有答錯的題目，會自動收進這裡讓你帶著寵物回來復仇消除喔！</p>
          </div>
        `;
      } else {
        els.revengeArea.innerHTML = `
          <div class="revenge-head-row">
            <div>
              <h3>📝 目前共有 ${wrongs.length} 題錯題待消除</h3>
              <p>答對錯題復仇戰就能將題目從錯題本移除，還可以額外幫寵物賺取經驗值！</p>
            </div>
            <button type="button" id="btn-start-revenge-battle" class="primary-cta">⚔️ 開始錯題復仇戰（${Math.min(8, wrongs.length)} 題）→</button>
          </div>
          <div class="revenge-list">
            ${wrongs.slice(0, 12).map((wq) => `
              <div class="revenge-item-chip">
                <span class="revenge-cat-pill">${escapeHtml(wq.subType || CATEGORY_NAMES[wq.category] || '國語')}</span>
                <span class="revenge-prompt-preview">${escapeHtml(wq.prompt).slice(0, 56)}${wq.prompt.length > 56 ? '…' : ''}</span>
              </div>
            `).join('')}
          </div>
        `;
        const revBtn = document.getElementById('btn-start-revenge-battle');
        if (revBtn) {
          revBtn.addEventListener('click', () => {
            startStage({
              id: 'revenge-battle',
              term: 'all',
              title: '📝 錯題復仇特訓戰',
              monsterType: wrongs[0].category || 'typo',
              category: 'mixed',
              count: Math.min(8, wrongs.length),
              isBoss: false,
              isRevenge: true,
              customQuestions: wrongs,
              expReward: 55,
              crystalReward: 4
            });
          });
        }
      }
    }

    switchLobbyTab(state.activeTab);
  }

  function switchLobbyTab(tabName) {
    cacheEls();
    state.activeTab = ['adventure', 'dex', 'monsters', 'revenge'].includes(tabName) ? tabName : 'adventure';
    if (els.tabBtns) {
      els.tabBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.battleTab === state.activeTab);
      });
    }
    if (els.panelAdventure) els.panelAdventure.classList.toggle('hidden', state.activeTab !== 'adventure');
    if (els.panelDex) els.panelDex.classList.toggle('hidden', state.activeTab !== 'dex');
    if (els.panelMonsters) els.panelMonsters.classList.toggle('hidden', state.activeTab !== 'monsters');
    if (els.panelRevenge) els.panelRevenge.classList.toggle('hidden', state.activeTab !== 'revenge');
    if (state.activeTab === 'dex') renderMonsterDexPanel();
  }

  async function startStage(stageSpec) {
    cacheEls();
    const bgState = getBattleGate();
    if (bgState.locked && window.FarmAppSync && window.FarmAppSync.showFlowGateModal) {
      window.FarmAppSync.showFlowGateModal({
        emoji: '🛡️',
        title: `先寫完第 ${bgState.gate.lessonNum} 課生字，再去打「${stageSpec.title}」！`,
        desc: `目前第 ${bgState.gate.lessonNum} 課進度 ${bgState.gate.done}/${bgState.gate.total} 字（還差 ${bgState.gate.remaining} 字）。寫完本課全部生字就能出門保衛樂園！`,
        primaryText: '🏡 馬上回動物樂園寫生字',
        showProgress: true,
        onPrimary: () => window.FarmAppSync.openFarmCareToWrite(),
        onBypass: () => {
          renderLobby();
          startStage(stageSpec);
        }
      });
      return;
    }

    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();

    // Ensure player always has at least 1 magic pet to fight with!
    const ensure = window.FarmStorage.ensureStarterPet(state.bookId, 'starfox');
    state.petId = ensure.petId;

    const chosenLessons = (Array.isArray(stageSpec.selectedLessons) && stageSpec.selectedLessons.length > 0)
      ? stageSpec.selectedLessons.slice()
      : getSelectedLessons();
    const resolvedStageSpec = {
      ...stageSpec,
      selectedLessons: chosenLessons,
      lessonRange: stageSpec.lessonRange || [chosenLessons[0], chosenLessons[chosenLessons.length - 1]]
    };

    const myToken = ++state.sessionToken;
    const questions = await window.CurriculumLoader.buildStageQuestions(state.bookId, resolvedStageSpec);
    if (myToken !== state.sessionToken) return;

    const pStats = computePetCombatStats(state.bookId, state.petId);
    const monsterMeta = MONSTER_META[resolvedStageSpec.monsterType] || MONSTER_META.typo;
    const curLesson = (window.FarmAppSync && typeof window.FarmAppSync.getCurrentLesson === 'function')
      ? window.FarmAppSync.getCurrentLesson()
      : null;

    state.defenseLesson = curLesson;
    state.defenseLessonId = curLesson ? curLesson.id : null;
    state.eatenAnimals = [];

    state.stageSpec = resolvedStageSpec;
    state.activeMonster = spawnRandomMonster(Boolean(resolvedStageSpec.isBoss));
    state.questions = questions;
    state.sessionWrongQuestions = [];
    state.qIndex = 0;
    state.answeredCurrent = false;
    state.petStats = pStats;
    state.petMaxHp = pStats.maxHp;
    state.petHp = pStats.maxHp;
    // Scale monster HP so getting >= 1 wrong might survive, getting all right easily KOs
    const avgStrike = Math.round(pStats.atk * 1.12);
    state.monsterMaxHp = Math.max(monsterMeta.hpBase, Math.round(avgStrike * Math.max(3, questions.length * 0.72)));
    state.monsterHp = state.monsterMaxHp;
    state.powerBuffActive = false;
    state.combo = 0;
    state.maxCombo = 0;
    state.correctCount = 0;
    state.catStats = {};

    const isMeadow = resolvedStageSpec && (resolvedStageSpec.term === 'final' || resolvedStageSpec.isBoss || String(resolvedStageSpec.id || '').startsWith('fin-'));
    document.body.dataset.battleBiome = isMeadow ? 'meadow' : 'forest';

    setView('arena');
    if (curLesson && curLesson.bgImage) {
      document.body.classList.add('battle-uses-farm-scene');
      document.body.style.setProperty('--battle-farm-bg', `url("../images/${curLesson.bgImage}?v=14")`);
    }
    renderArenaHeader();
    renderBattleHerd();
    renderPotionBelt();
    renderCurrentQuestion();
  }

  function renderArenaHeader() {
    cacheEls();
    const stats = state.petStats;
    const monster = getDisplayMonsterMeta(state.stageSpec.monsterType);
    if (els.stageTag) els.stageTag.textContent = state.stageSpec.title;
    if (els.qProgress) els.qProgress.textContent = `第 ${state.qIndex + 1} / ${state.questions.length} 題`;
    if (els.comboBadge) els.comboBadge.textContent = `🔥 ${state.combo} 連擊`;

    if (els.petSprite) {
      els.petSprite.classList.remove('pet-face-right');
      const spriteKey = `${stats.meta.id}_g${stats.gradeNum}`;
      if (els.petSprite.dataset.petId !== spriteKey) {
        els.petSprite.dataset.petId = spriteKey;
        els.petSprite.innerHTML = `<img src="${stats.imgSrc}" alt="${escapeHtml(stats.displayName)}">`;
      }
    }
    if (els.petName) els.petName.textContent = stats.displayName;
    if (els.petLvTag) els.petLvTag.textContent = `Lv.${stats.lv}`;
    const pPct = Math.max(0, Math.min(100, Math.round((state.petHp / state.petMaxHp) * 100)));
    if (els.petHpFill) els.petHpFill.style.width = `${pPct}%`;
    if (els.petHpTrail) els.petHpTrail.style.width = `${pPct}%`;
    if (els.petHpText) els.petHpText.textContent = `HP ${state.petHp} / ${state.petMaxHp}`;
    if (els.petBuffTag) els.petBuffTag.classList.toggle('hidden', !state.powerBuffActive);

    if (els.monsterCombatant) {
      els.monsterCombatant.classList.toggle('is-boss-actor', Boolean(state.stageSpec.isBoss));
    }
    const curQ = state.questions[state.qIndex];
    const activeMonType = (state.stageSpec.category === 'mixed' && curQ && curQ.category)
      ? curQ.category
      : state.stageSpec.monsterType;
    const activeMon = state.activeMonster;
    const dexMonHtml = (activeMon && window.MonsterDex)
      ? window.MonsterDex.renderSvg(activeMon.id, { size: 220, eager: true })
      : null;
    const monKey = activeMon
      ? `dex:${activeMon.id}:${Boolean(state.stageSpec.isBoss)}`
      : `${activeMonType}:${Boolean(state.stageSpec.isBoss)}`;
    if (els.monsterSprite && els.monsterSprite.dataset.monKey !== monKey) {
      els.monsterSprite.dataset.monKey = monKey;
      els.monsterSprite.innerHTML = dexMonHtml || renderMonsterVisual(activeMonType, state.stageSpec.isBoss);
    }
    if (els.monsterName) {
      if (activeMon) {
        const numBadge = `#${String(activeMon.num).padStart(3, '0')}`;
        els.monsterName.textContent = state.stageSpec.isBoss
          ? `👑 ${numBadge} ${activeMon.name}（首領）`
          : `${numBadge} ${activeMon.name}`;
      } else {
        els.monsterName.textContent = state.stageSpec.isBoss
          ? `👑 ${monster.name.endsWith('王') ? monster.name : `${monster.name}・王`}`
          : monster.name;
      }
    }
    if (els.monsterTypeTag) {
      els.monsterTypeTag.textContent = activeMon
        ? `${activeMon.elemEmoji} ${activeMon.elemLabel}系・${activeMon.rarityLabel}`
        : monster.badge;
    }
    const mPct = Math.max(0, Math.min(100, Math.round((state.monsterHp / state.monsterMaxHp) * 100)));
    if (els.monsterHpFill) els.monsterHpFill.style.width = `${mPct}%`;
    if (els.monsterHpTrail) els.monsterHpTrail.style.width = `${mPct}%`;
    if (els.monsterHpText) els.monsterHpText.textContent = `HP ${state.monsterHp} / ${state.monsterMaxHp}`;
  }

  function renderPotionBelt() {
    cacheEls();
    if (!els.potionBelt) return;
    const alch = window.FarmStorage.getAlchemyState(state.bookId);
    const SVG = window.AlchemySVG;
    const potionsCatalog = SVG ? SVG.POTIONS : [];
    const availPotions = potionsCatalog.filter((p) => {
      const avail = (alch.collectedPotions[p.id] || 0) - (alch.usedPotions[p.id] || 0);
      return avail > 0;
    });

    if (availPotions.length === 0) {
      els.potionBelt.innerHTML = `<span class="potion-belt-empty">🧪 魔藥腰帶：目前無可用魔藥（去「魔法寵物養成」煉製魔藥即可在戰鬥喝下補血／加攻！）</span>`;
      return;
    }

    els.potionBelt.innerHTML = `<span class="potion-belt-label">🧪 戰鬥道具腰帶：</span>`;
    const HEAL_POTION_IDS = new Set(['love', 'heal', 'dew', 'sun', 'honey', 'leaf', 'clover']);
    const isHealPotion = (potionId) => {
      const pid = String(potionId || '');
      if (HEAL_POTION_IDS.has(pid)) return true;
      let sum = 0;
      for (let i = 0; i < pid.length; i += 1) sum += pid.charCodeAt(i);
      return sum % 2 === 0;
    };
    availPotions.slice(0, 6).forEach((p) => {
      const cnt = (alch.collectedPotions[p.id] || 0) - (alch.usedPotions[p.id] || 0);
      const isHeal = isHealPotion(p.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'battle-potion-btn';
      btn.innerHTML = `<img src="./images/potions/${p.id}.png?v=40" alt=""><span>${p.name} ×${cnt}（${isHeal ? '💚+40HP' : '⚡攻擊×1.8'}）</span>`;
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        if (isHeal && state.petHp >= state.petMaxHp) {
          showActorDmgPop('pet', '💚 已經滿血囉！', 'heal');
          if (els.potionBelt) {
            let note = els.potionBelt.querySelector('.potion-full-hp-note');
            if (!note) {
              note = document.createElement('span');
              note.className = 'potion-full-hp-note';
              els.potionBelt.appendChild(note);
            }
            note.textContent = '（滿血不需補血，省下魔藥！）';
          }
          return;
        }
        const res = window.FarmStorage.consumeBattlePotion(state.bookId, p.id);
        if (!res.ok) return;
        window.FarmSound.ding();
        if (isHeal) {
          state.petHp = Math.min(state.petMaxHp, state.petHp + 40);
          showActorDmgPop('pet', '💚 +40 HP', 'heal');
        } else {
          state.powerBuffActive = true;
          showActorDmgPop('pet', '⚡ 攻擊×1.8!', 'crit');
        }
        if (els.petCombatant) {
          const auraCls = isHeal ? 'is-healing' : 'is-buffing';
          els.petCombatant.classList.remove('is-healing', 'is-buffing');
          void els.petCombatant.offsetWidth;
          els.petCombatant.classList.add(auraCls);
          setTimeout(() => {
            if (els.petCombatant) els.petCombatant.classList.remove(auraCls);
          }, 700);
        }
        renderArenaHeader();
        renderPotionBelt();
      });
      els.potionBelt.appendChild(btn);
    });
  }

  function showActorDmgPop(targetSide, text, kind = 'hit') {
    cacheEls();
    const popEl = targetSide === 'pet' ? els.petDmgPop : els.monsterDmgPop;
    if (!popEl) return;
    const tok = state.animToken;
    popEl.textContent = text;
    popEl.className = `actor-dmg-pop ${kind}`;
    void popEl.offsetWidth;
    popEl.classList.add('pop-active');
    setTimeout(() => {
      if (tok === state.animToken && popEl) {
        popEl.className = 'actor-dmg-pop hidden';
      }
    }, 1100);
  }

  function triggerImpactBurst(impactEl, color = '#FACC15') {
    if (!impactEl) return;
    impactEl.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="46" fill="none" stroke="${color}" stroke-width="5" stroke-dasharray="18 10" opacity="0.9"/>
      <path d="M18,22 L102,98 M102,22 L18,98" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
      <path d="M18,22 L102,98 M102,22 L18,98" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>
      <polygon points="60,8 68,44 106,40 76,62 94,98 60,76 26,98 44,62 14,40 52,44" fill="#FEF08A" opacity="0.82"/>
    </svg>`;
    impactEl.classList.remove('burst-active');
    void impactEl.offsetWidth;
    impactEl.classList.add('burst-active');
  }

  function playCombatAnimation({ side, dmg, isCrit, spellLabel, color, targetKo, onImpact, onFinish }) {
    cacheEls();
    const tok = ++state.animToken;
    const isPetAtk = side === 'pet';
    const attacker = isPetAtk ? els.petCombatant : els.monsterCombatant;
    const defender = isPetAtk ? els.monsterCombatant : els.petCombatant;
    const defImpact = isPetAtk ? els.monsterImpact : els.petImpact;
    const projColor = color || (isPetAtk ? '#38BDF8' : '#EF4444');

    clearActorAnimClasses();

    // Phase 1 (0ms): Wind-up, attack dash, skill banner, flying projectile
    if (attacker) {
      void attacker.offsetWidth;
      attacker.classList.add('is-attacking');
    }
    if (els.fxLayer) {
      els.fxLayer.textContent = spellLabel || (isPetAtk ? '✨ 星光衝擊' : '💢 怪物反擊！');
      els.fxLayer.classList.remove('hidden');
    }
    if (els.projectile) {
      els.projectile.style.setProperty('--proj-color', projColor);
      els.projectile.className = `battle-projectile ${isPetAtk ? 'fly-right' : 'fly-left'}`;
      void els.projectile.offsetWidth;
    }

    // Phase 2 (250ms): Projectile impact, HP drop + delayed trail, screen shake, floating damage
    setTimeout(() => {
      if (tok !== state.animToken) return;
      if (typeof onImpact === 'function') onImpact();
      if (els.arenaShell) {
        els.arenaShell.classList.remove('screen-shake');
        void els.arenaShell.offsetWidth;
        els.arenaShell.classList.add('screen-shake');
      }
      if (defender) {
        defender.classList.remove('is-hit');
        void defender.offsetWidth;
        defender.classList.add('is-hit');
      }
      triggerImpactBurst(defImpact, projColor);
      if (isPetAtk) {
        showActorDmgPop('monster', isCrit ? `⚡ 暴擊 -${dmg}!` : `💥 -${dmg}`, isCrit ? 'crit' : 'hit');
        window.FarmSound.success();
      } else {
        showActorDmgPop('pet', `💢 -${dmg}`, 'hurt');
        window.FarmSound.wrong();
      }
    }, 250);

    // Phase 3 (560ms): KO / victory poses
    setTimeout(() => {
      if (tok !== state.animToken) return;
      if (attacker) attacker.classList.remove('is-attacking');
      if (defender) defender.classList.remove('is-hit');
      if (els.arenaShell) els.arenaShell.classList.remove('screen-shake');
      if (els.projectile) els.projectile.className = 'battle-projectile hidden';
      if (targetKo) {
        if (defender) defender.classList.add('is-defeated');
        if (attacker) attacker.classList.add('is-victory');
      }
    }, 560);

    // Phase 4 (620ms): Reveal tutor explanation
    setTimeout(() => {
      if (tok !== state.animToken) return;
      if (typeof onFinish === 'function') onFinish();
    }, 620);

    // Cleanup floating banner / burst classes
    setTimeout(() => {
      if (tok !== state.animToken) return;
      if (defImpact) {
        defImpact.classList.remove('burst-active');
        defImpact.innerHTML = '';
      }
      if (els.fxLayer) els.fxLayer.classList.add('hidden');
    }, 1150);
  }

  function showFloatingFx(text, kind = 'hit') {
    showActorDmgPop(kind === 'hurt' ? 'pet' : 'monster', text, kind);
  }

  function renderCurrentQuestion() {
    cacheEls();
    const curQ = state.questions[state.qIndex];
    if (!curQ) {
      finishBattle(true);
      return;
    }
    state.answeredCurrent = false;
    state.animToken += 1;
    clearActorAnimClasses();
    renderArenaHeader();

    // Keep random monster visual consistent during battle unless fallback SVG mode is active
    const activeCat = curQ.category || state.stageSpec.monsterType;
    const catMonster = getDisplayMonsterMeta(activeCat);
    if (els.monsterSprite && !state.activeMonster && state.stageSpec.category === 'mixed') {
      els.monsterSprite.innerHTML = renderMonsterVisual(activeCat, state.stageSpec.isBoss);
    }
    if (els.monsterTypeTag && !state.activeMonster) {
      els.monsterTypeTag.textContent = curQ.subType || catMonster.badge;
    }

    // Show Reading passage if present
    const lowGrade = isLowGrade();
    if (curQ.passage && els.passageBox) {
      applyRubyClass(els.passageTitle, true);
      applyRubyClass(els.passageBody, true);
      els.passageTitle.innerHTML = rubyHtml(curQ.passage.title || '短文閱讀');
      els.passageBody.innerHTML = rubyHtml(curQ.passage.body || '');
      els.passageBox.classList.remove('hidden');
    } else if (els.passageBox) {
      els.passageBox.classList.add('hidden');
    }

    if (els.qTypePill) {
      els.qTypePill.textContent = curQ.subType || (isGrade1() && activeCat === 'sentence' ? '句子・連接詞・疊詞' : CATEGORY_NAMES[activeCat]) || '國語挑戰';
    }
    if (els.qLessonPill) {
      if (curQ.lessonTag) {
        els.qLessonPill.textContent = curQ.lessonTag;
        els.qLessonPill.classList.remove('hidden');
      } else {
        els.qLessonPill.classList.add('hidden');
      }
    }
    if (els.picClue) {
      const pic = curQ.pictureEmoji || curQ.picture;
      if (pic) {
        els.picEmoji.textContent = pic;
        els.picClue.classList.remove('hidden');
      } else {
        els.picClue.classList.add('hidden');
      }
    }
    const isPronOrTypoCat = curQ.category === 'typo' || curQ.category === 'phonetic';

    const buildInlineTypoPrompt = () => {
      if (curQ.category !== 'typo' || !Array.isArray(curQ.options) || curQ.options.length < 2) return null;
      const singleOpts = curQ.options.map((o) => String(o || '').trim());
      if (!singleOpts.every((o) => /^[\u4e00-\u9fff]$/.test(o))) return null;
      const rawWithMarks = String(curQ.prompt || '');
      const quoteStartRaw = rawWithMarks.indexOf('「');
      const colonIdxRaw = rawWithMarks.indexOf('：');
      const splitAtRaw = quoteStartRaw >= 0 ? quoteStartRaw : (colonIdxRaw >= 0 ? colonIdxRaw + 1 : 0);
      const leadText = splitAtRaw > 0
        ? rawWithMarks.slice(0, splitAtRaw).replace(/『([\u4e00-\u9fff])』/g, '$1')
        : '';
      const bodyRaw = splitAtRaw > 0 ? rawWithMarks.slice(splitAtRaw) : rawWithMarks;

      // Preserve explicit 『x』 marker positions before stripping 『』
      const bodyChars = [];
      const explicitMarks = new Map();
      const rawChars = Array.from(bodyRaw);
      for (let i = 0; i < rawChars.length; i += 1) {
        if (
          rawChars[i] === '『' &&
          i + 2 < rawChars.length &&
          /^[\u4e00-\u9fff]$/.test(rawChars[i + 1]) &&
          rawChars[i + 2] === '』'
        ) {
          const ch = rawChars[i + 1];
          const pos = bodyChars.length;
          bodyChars.push(ch);
          if (!explicitMarks.has(ch)) explicitMarks.set(ch, []);
          explicitMarks.get(ch).push(pos);
          i += 2;
        } else {
          bodyChars.push(rawChars[i]);
        }
      }

      const posToOpt = new Map();
      const usedPositions = new Set();
      const matchedOptIndices = new Set();
      for (let oi = 0; oi < singleOpts.length; oi += 1) {
        const targetChar = singleOpts[oi];
        const marks = explicitMarks.get(targetChar) || [];
        const markedPos = marks.find((p) => !usedPositions.has(p));
        if (markedPos !== undefined) {
          usedPositions.add(markedPos);
          posToOpt.set(markedPos, oi);
          matchedOptIndices.add(oi);
        }
      }
      for (let oi = 0; oi < singleOpts.length; oi += 1) {
        if (matchedOptIndices.has(oi)) continue;
        const targetChar = singleOpts[oi];
        const foundPos = bodyChars.findIndex((c, pos) => c === targetChar && !usedPositions.has(pos));
        if (foundPos < 0) return null;
        usedPositions.add(foundPos);
        posToOpt.set(foundPos, oi);
      }
      const bodyHtml = bodyChars.map((ch, pos) => {
        if (!posToOpt.has(pos)) return escapeHtml(ch);
        const optIdx = posToOpt.get(pos);
        return `<button type="button" class="typo-inline-char-btn" data-opt-index="${optIdx}" aria-label="選字 ${escapeHtml(ch)}">${escapeHtml(ch)}</button>`;
      }).join('');
      const cleanedLead = leadText.replace(/[：:]\s*$/, '').trim();
      const showLead = cleanedLead && cleanedLead !== '找出錯別字';
      return `
        <div class="typo-inline-badge">🔍 找出錯別字！請點選句子中圈起來的錯字</div>
        ${showLead ? `<div class="typo-inline-lead">${escapeHtml(cleanedLead)}</div>` : ''}
        <div class="typo-inline-sentence">${bodyHtml}</div>
      `;
    };

    const inlineTypoHtml = buildInlineTypoPrompt();

    if (els.qPrompt) {
      applyRubyClass(els.qPrompt, !inlineTypoHtml);
      els.qPrompt.classList.toggle('is-typo-inline', Boolean(inlineTypoHtml));
      if (inlineTypoHtml) {
        els.qPrompt.innerHTML = inlineTypoHtml;
        els.qPrompt.querySelectorAll('.typo-inline-char-btn').forEach((btn) => {
          btn.addEventListener('click', () => handleAnswer(Number(btn.dataset.optIndex), btn));
        });
      } else {
        els.qPrompt.innerHTML = rubyHtml(curQ.prompt, { skipQuoted: isPronOrTypoCat });
      }
    }
    if (els.tutorBox) els.tutorBox.classList.add('hidden');

    const showOptAudio = Boolean(
      curQ.optionAudio === true ||
      (isGrade1() && curQ.optionAudio !== false && /[\u4e00-\u9fff]/.test((curQ.options || []).join('')))
    );

    if (els.optionsGrid) {
      els.optionsGrid.innerHTML = '';
      els.optionsGrid.classList.toggle('hidden', Boolean(inlineTypoHtml));
      const labels = ['A', 'B', 'C', 'D'];
      if (!inlineTypoHtml) {
        (curQ.options || []).forEach((optText, idx) => {
          const row = document.createElement('div');
          row.className = showOptAudio ? 'battle-opt-row has-audio' : 'battle-opt-row';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'battle-opt-btn';
          btn.dataset.optIndex = String(idx);
          const useOptRuby = !isPronOrTypoCat;
          const optBodyHtml = useOptRuby ? rubyHtml(optText) : escapeHtml(optText);
          btn.innerHTML = `<span class="opt-alpha">${labels[idx] || (idx + 1)}</span><span class="opt-body ${useOptRuby ? getRubyClass() : ''}">${optBodyHtml}</span>`;
          btn.addEventListener('click', () => handleAnswer(idx, btn));
          row.appendChild(btn);

          if (showOptAudio) {
            const spk = document.createElement('button');
            spk.type = 'button';
            spk.className = 'battle-opt-speak-btn';
            spk.setAttribute('aria-label', `聽選項 ${labels[idx] || (idx + 1)} 發音`);
            spk.title = '點我聽這個選項怎麼唸';
            spk.textContent = '🔊';
            spk.addEventListener('click', (ev) => {
              ev.stopPropagation();
              window.FarmSound.unlockVoice();
              spk.classList.add('speaking');
              setTimeout(() => spk.classList.remove('speaking'), 700);
              window.FarmSound.speak(cleanSpeakText(optText) || optText, null, { userInitiated: true });
            });
            row.appendChild(spk);
          }
          els.optionsGrid.appendChild(row);
        });
      }
    }

    if (isGrade1()) {
      const autoText = curQ.spokenPrompt || (curQ.passage ? `${curQ.passage.title}。${curQ.prompt}` : curQ.prompt);
      if (autoText) {
        window.FarmSound.speak(cleanSpeakText(autoText) || autoText);
      }
    }
  }

  function handleAnswer(pickedIdx, btnEl) {
    if (state.answeredCurrent) return;
    const curQ = state.questions[state.qIndex];
    if (!curQ) return;
    state.answeredCurrent = true;
    window.FarmSound.unlockVoice();

    const isRight = Number(pickedIdx) === Number(curQ.answerIndex);
    const cat = curQ.subType || CATEGORY_NAMES[curQ.category] || curQ.category || '國語綜合';
    if (!state.catStats[cat]) state.catStats[cat] = { right: 0, total: 0 };
    state.catStats[cat].total += 1;

    const optBtns = els.optionsGrid ? Array.from(els.optionsGrid.querySelectorAll('.battle-opt-btn')) : [];
    const inlineBtns = els.qPrompt ? Array.from(els.qPrompt.querySelectorAll('.typo-inline-char-btn')) : [];
    [...optBtns, ...inlineBtns].forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.optIndex) === Number(curQ.answerIndex)) {
        b.classList.add('correct');
      }
    });

    if (isRight) {
      state.correctCount += 1;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      state.catStats[cat].right += 1;
      if (state.stageSpec.isRevenge) {
        window.FarmStorage.resolveBattleWrongQuestion(state.bookId, curQ.id);
      }

      // Compute damage
      const isCrit = state.powerBuffActive || Math.random() < (state.petStats.critRate + (state.combo >= 3 ? 0.15 : 0));
      let dmg = state.petStats.atk + state.combo * 4;
      if (state.powerBuffActive) dmg = Math.round(dmg * 1.8);
      else if (isCrit) dmg = Math.round(dmg * 1.5);
      state.powerBuffActive = false;

      // Guarantee KO if final question and all answered so far!
      const isLast = state.qIndex >= state.questions.length - 1;
      if (isLast && state.correctCount >= Math.ceil(state.questions.length * 0.7)) {
        dmg = Math.max(dmg, state.monsterHp);
      }
      const nextMonsterHp = Math.max(0, state.monsterHp - dmg);
      const targetKo = nextMonsterHp <= 0;

      // Spell animation feedback
      const SVG = window.AlchemySVG;
      const spells = state.petStats.spells || [];
      let spellLabel = '✨ 星光衝擊';
      let projColor = isCrit ? '#FACC15' : (state.petStats.meta.hex || '#38BDF8');
      if (spells.length > 0 && SVG) {
        const sp = SVG.getSpellMeta(spells[state.usedSpellIdx % spells.length]);
        state.usedSpellIdx += 1;
        spellLabel = `✨ ${sp.name}`;
        if (!isCrit && sp.hex) projColor = sp.hex;
      }
      if (els.tutorBadge) els.tutorBadge.textContent = `✨ 答對了！（${spellLabel}）國語小家教補充：`;

      const expText = curQ.explanation || `正確答案是「${curQ.options[curQ.answerIndex]}」。`;
      if (els.tutorExp) {
        applyRubyClass(els.tutorExp, true);
        els.tutorExp.innerHTML = rubyHtml(expText);
      }
      if (els.btnNextQ) {
        const doneBattle = state.petHp <= 0 || nextMonsterHp <= 0 || state.qIndex >= state.questions.length - 1;
        els.btnNextQ.textContent = doneBattle ? '🏆 查看戰鬥結算！' : '➡️ 繼續攻擊下一題';
      }

      const activeToken = state.sessionToken;
      const activeQIdx = state.qIndex;
      playCombatAnimation({
        side: 'pet',
        dmg,
        isCrit,
        spellLabel: isCrit ? `⚡${spellLabel}` : spellLabel,
        color: projColor,
        targetKo,
        onImpact: () => {
          state.monsterHp = nextMonsterHp;
          renderArenaHeader();
          if (els.farmHerd) {
            els.farmHerd.classList.remove('herd-cheer');
            void els.farmHerd.offsetWidth;
            els.farmHerd.classList.add('herd-cheer');
            setTimeout(() => {
              if (els.farmHerd) els.farmHerd.classList.remove('herd-cheer');
            }, 750);
          }
        },
        onFinish: () => {
          if (els.tutorBox) {
            els.tutorBox.classList.remove('hidden');
          }
          if (state.inArena && state.sessionToken === activeToken && state.qIndex === activeQIdx) {
            const spoken = formatExplanationForSpeech(expText);
            if (spoken && window.FarmSound && typeof window.FarmSound.speak === 'function') {
              window.FarmSound.speak(`答對了！${spoken}`, null, { userInitiated: false });
            }
          }
        }
      });
    } else {
      if (btnEl) btnEl.classList.add('wrong');
      state.combo = 0;
      const dmgToPet = state.stageSpec.isBoss ? 22 : 18;
      const nextPetHp = Math.max(0, state.petHp - dmgToPet);
      const targetKo = nextPetHp <= 0;
      window.FarmStorage.addBattleWrongQuestion(state.bookId, curQ);
      if (!state.sessionWrongQuestions.some((q) => q && q.id === curQ.id)) {
        state.sessionWrongQuestions.push(curQ);
      }
      if (els.tutorBadge) els.tutorBadge.textContent = '🧑‍🏫 國語小家教解析（已收錄進錯題本）：';

      if (els.tutorExp) {
        const expText = curQ.explanation || `正確答案是「${curQ.options[curQ.answerIndex]}」。`;
        applyRubyClass(els.tutorExp, true);
        els.tutorExp.innerHTML = rubyHtml(expText);
      }
      if (els.btnNextQ) {
        const doneBattle = nextPetHp <= 0 || state.monsterHp <= 0 || state.qIndex >= state.questions.length - 1;
        els.btnNextQ.textContent = doneBattle ? '🏆 查看戰鬥結算！' : '➡️ 繼續攻擊下一題';
      }

      playCombatAnimation({
        side: 'monster',
        dmg: dmgToPet,
        isCrit: false,
        spellLabel: '💢 怪物反擊！',
        color: '#EF4444',
        targetKo,
        onImpact: () => {
          state.petHp = nextPetHp;
          renderArenaHeader();
          if (state.defenseLessonId && window.FarmStorage && typeof window.FarmStorage.consumeOneAdoptedAnimal === 'function') {
            const eatRes = window.FarmStorage.consumeOneAdoptedAnimal(state.defenseLessonId);
            if (eatRes && eatRes.ok && eatRes.eaten) {
              const animalMeta = state.defenseLesson && Array.isArray(state.defenseLesson.animals)
                ? state.defenseLesson.animals.find((a) => a.id === eatRes.eaten.animalId)
                : null;
              const animalName = animalMeta ? animalMeta.name : '樂園小動物';
              state.eatenAnimals.push({ ...eatRes.eaten, animalName });

              if (els.tutorBadge) {
                els.tutorBadge.textContent = `😱 怪獸吃掉了 1 隻「${animalName}」（生字「${eatRes.eaten.char}」需回樂園重寫領養）！國語小家教解析：`;
              }
              if (els.farmHerd) {
                const targetUnit = els.farmHerd.querySelector(`[data-uid="${eatRes.eaten.uid}"]`) || els.farmHerd.lastElementChild;
                if (targetUnit) targetUnit.classList.add('being-eaten');
              }
              setTimeout(() => {
                if (!state.inArena || state.sessionToken !== activeToken) return;
                renderBattleHerd();
                if (window.FarmAppSync && window.FarmAppSync.refreshHeader) window.FarmAppSync.refreshHeader();
                if (window.FarmAppSync && window.FarmAppSync.refreshTopStepper) window.FarmAppSync.refreshTopStepper();
              }, 680);
            }
          }
        },
        onFinish: () => {
          if (els.tutorBox) {
            els.tutorBox.classList.remove('hidden');
          }
        }
      });
    }
  }

  function advanceBattle() {
    if (!state.answeredCurrent) return;
    if (window.FarmSound && typeof window.FarmSound.stopSpeak === 'function') {
      window.FarmSound.stopSpeak();
    }
    if (state.petHp <= 0) {
      finishBattle(false);
      return;
    }
    if (state.monsterHp <= 0 || state.qIndex >= state.questions.length - 1) {
      const won = state.monsterHp <= 0 || state.correctCount >= Math.ceil(state.questions.length * 0.6);
      finishBattle(won);
      return;
    }
    state.qIndex += 1;
    renderCurrentQuestion();
  }

  function finishBattle(won) {
    cacheEls();
    setView('result');
    const total = Math.max(1, state.questions.length);
    const answered = Math.min(total, Math.max(1, state.qIndex + 1));
    const earlyKo = won && state.monsterHp <= 0 && answered < total;
    const denom = earlyKo ? answered : total;
    const ratio = state.correctCount / denom;
    const stars = won ? (ratio >= 0.9 ? 3 : (ratio >= 0.7 ? 2 : 1)) : 0;

    const isInstantReplay = Boolean(state.stageSpec && state.stageSpec.isReplay);
    const baseExp = won ? (state.stageSpec.expReward || 45) : Math.max(10, state.correctCount * 4);
    const expReward = isInstantReplay ? Math.max(8, Math.round(baseExp * 0.35)) : baseExp;
    const crystalReward = (won && !isInstantReplay) ? (state.stageSpec.crystalReward || 2) : 0;
    const rec = window.FarmStorage.recordBattleResult(state.bookId, {
      stageId: state.stageSpec.id,
      won,
      isBoss: Boolean(state.stageSpec.isBoss),
      stars,
      correctCount: state.correctCount,
      totalCount: total,
      maxCombo: state.maxCombo,
      expReward,
      crystalReward,
      petId: state.petId
    });

    let bossGift = null;
    if (won && state.stageSpec.isBoss && window.FarmAppSync) {
      const curLessonId = window.FarmAppSync.getCurrentLessonId ? window.FarmAppSync.getCurrentLessonId() : null;
      if (curLessonId) bossGift = window.FarmStorage.grantBossBonusGift(curLessonId);
    }

    let dexRec = null;
    if (won && state.activeMonster && window.FarmStorage && typeof window.FarmStorage.recordMonsterDefeat === 'function') {
      dexRec = window.FarmStorage.recordMonsterDefeat(state.activeMonster.id);
    }

    if (els.resultStars) {
      els.resultStars.textContent = won ? ('⭐'.repeat(stars) + '☆'.repeat(3 - stars)) : '💪 再接再厲';
    }
    if (els.resultTitle) {
      els.resultTitle.textContent = won ? `🎉 打敗怪物！闖關成功！` : '💦 體力耗盡啦！回去多練習再戰！';
    }
    if (els.resultSubtitle) {
      els.resultSubtitle.textContent = earlyKo
        ? `${state.stageSpec.title}・提前擊倒怪獸！答對 ${state.correctCount} / ${answered} 題（本關共 ${total} 題，最高 ${state.maxCombo} 連擊）`
        : `${state.stageSpec.title}・答對 ${state.correctCount} / ${total} 題（最高 ${state.maxCombo} 連擊）`;
    }

    if (els.resultMonsterCard) {
      if (won && state.activeMonster && window.MonsterDex) {
        const am = state.activeMonster;
        const numStr = `#${String(am.num).padStart(3, '0')}`;
        const rarityMeta = (window.MonsterDex.RARITIES && window.MonsterDex.RARITIES[am.rarity])
          || { label: am.rarityLabel || '普通', color: '#64748B', bg: '#F1F5F9' };
        const isFirst = dexRec && dexRec.isNew;
        els.resultMonsterCard.classList.remove('hidden');
        els.resultMonsterCard.innerHTML = `
          <div class="result-dex-art">${window.MonsterDex.renderSvg(am.id, { size: 88 })}</div>
          <div class="result-dex-body">
            <div class="result-dex-badges">
              <span class="dex-rarity-pill" style="color:${rarityMeta.color};background:${rarityMeta.bg};">${rarityMeta.label}</span>
              <span class="result-dex-new-tag">${isFirst ? '✨ 首次收錄圖鑑！' : `📖 已擊敗 ${dexRec ? dexRec.count : 1} 次`}</span>
            </div>
            <div class="result-dex-name">${numStr} ${escapeHtml(am.name)}</div>
            <div class="result-dex-meta">${am.elemEmoji} ${am.elemLabel}系・${am.speciesLabel}</div>
          </div>
        `;
      } else {
        els.resultMonsterCard.classList.add('hidden');
        els.resultMonsterCard.innerHTML = '';
      }
    }

    const rewardChips = [];
    if (expReward > 0) rewardChips.push(`<span class="result-reward-chip">✨ 寵物經驗 +${expReward}</span>`);
    if (rec.petLevelInfo && rec.petLevelInfo.leveledUp) {
      rewardChips.push(`<span class="result-reward-chip levelup">🆙 升級成 Lv.${rec.petLevelInfo.newLevel}！</span>`);
    }
    if (crystalReward > 0) rewardChips.push(`<span class="result-reward-chip">💎 魔力水晶 +${crystalReward}</span>`);
    else if (isInstantReplay && won) rewardChips.push(`<span class="result-reward-chip">🔁 複習練習完成（本場為熟悉複習）</span>`);
    if (bossGift) rewardChips.push(`<span class="result-reward-chip gift">🎁 獲得樂園禮物：${bossGift.emoji} ${bossGift.name}</span>`);
    if (els.resultRewards) els.resultRewards.innerHTML = rewardChips.join('');

    if (els.resultBreakdown) {
      const rows = Object.entries(state.catStats).map(([cat, st]) => {
        const label = CATEGORY_NAMES[cat] || cat;
        const pct = Math.round((st.right / Math.max(1, st.total)) * 100);
        return `<div class="breakdown-row"><span>${label}</span><span>${st.right} / ${st.total} 題（${pct}%）</span></div>`;
      }).join('');
      els.resultBreakdown.innerHTML = `<div class="breakdown-title">📊 本戰題型分析</div>${rows}`;
    }

    if (els.resultEaten) {
      if (state.eatenAnimals && state.eatenAnimals.length > 0) {
        const lostChips = state.eatenAnimals.map((item) =>
          `<span class="eaten-animal-chip">🐾 ${escapeHtml(item.animalName)}（生字「<strong>${escapeHtml(item.char)}</strong>」）</span>`
        ).join('');
        els.resultEaten.classList.remove('hidden');
        els.resultEaten.innerHTML = `
          <div class="eaten-alert-title">😱 戰鬥中共有 ${state.eatenAnimals.length} 隻樂園動物被怪獸抓走啦！</div>
          <div class="eaten-chips-row">${lostChips}</div>
          <p class="eaten-alert-desc">快回動物樂園重寫這些生字，把被抓走的小動物再領養回來、再次出戰保衛樂園！</p>
          <button type="button" id="btn-battle-result-farm" class="primary-cta eaten-farm-cta">🏡 馬上回動物樂園重寫生字、救回動物！</button>
        `;
        const backFarmBtn = document.getElementById('btn-battle-result-farm');
        if (backFarmBtn) {
          backFarmBtn.addEventListener('click', () => {
            if (window.FarmAppSync && typeof window.FarmAppSync.openFarmCareToWrite === 'function') {
              window.FarmAppSync.openFarmCareToWrite();
            }
          });
        }
      } else {
        els.resultEaten.classList.add('hidden');
        els.resultEaten.innerHTML = '';
      }
    }

    if (els.btnResultRetryWrong) {
      const stageWrongs = (state.sessionWrongQuestions || []).filter(Boolean);
      if (stageWrongs.length > 0) {
        els.btnResultRetryWrong.textContent = `🔥 錯題再答一次（${stageWrongs.length} 題）`;
        els.btnResultRetryWrong.classList.remove('hidden');
      } else {
        els.btnResultRetryWrong.classList.add('hidden');
      }
    }

    if (window.FarmAppSync && typeof window.FarmAppSync.refreshTopStepper === 'function') {
      window.FarmAppSync.refreshTopStepper();
    }

    if (won) {
      window.FarmSound.success();
    } else {
      window.FarmSound.fail();
    }
  }

  function bindEvents() {
    cacheEls();
    if (els.tabBtns) {
      els.tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          switchLobbyTab(btn.dataset.battleTab);
        });
      });
    }
    if (els.btnGoAlchemy) {
      els.btnGoAlchemy.addEventListener('click', () => {
        if (window.FarmAppSync && typeof window.FarmAppSync.openAlchemy === 'function') {
          window.FarmAppSync.openAlchemy({ openPets: true });
        }
      });
    }
    const handleRangeDropdownChange = () => {
      if (!els.rangeFrom || !els.rangeTo) return;
      window.FarmSound.unlockVoice();
      window.FarmSound.strokeOk();
      let fromNum = Number(els.rangeFrom.value) || 1;
      let toNum = Number(els.rangeTo.value) || fromNum;
      if (fromNum > toNum) {
        const tmp = fromNum;
        fromNum = toNum;
        toNum = tmp;
      }
      const rangeList = [];
      for (let i = fromNum; i <= toNum; i += 1) rangeList.push(i);
      setSelectedLessons(rangeList);
      renderLessonPicker();
      renderAdventureStageCards();
    };
    if (els.rangeFrom) els.rangeFrom.addEventListener('change', handleRangeDropdownChange);
    if (els.rangeTo) els.rangeTo.addEventListener('change', handleRangeDropdownChange);
    if (els.rangePresetBtns) {
      els.rangePresetBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          const preset = btn.dataset.rangePreset;
          const lessons = getBookLessons();
          const allNums = lessons.map((l) => Number(l.num));
          const midCut = Math.ceil(allNums.length / 2);
          if (preset === 'current') {
            setSelectedLessons([getDefaultLessonNum()]);
          } else if (preset === 'midterm') {
            setSelectedLessons(allNums.slice(0, midCut));
          } else if (preset === 'final') {
            setSelectedLessons(allNums.slice(midCut));
          } else if (preset === 'all') {
            setSelectedLessons(allNums);
          }
          renderLessonPicker();
          renderAdventureStageCards();
        });
      });
    }
    if (els.btnRetreat) {
      els.btnRetreat.addEventListener('click', () => {
        window.FarmSound.stopSpeak();
        renderLobby();
        setView('lobby');
      });
    }
    if (els.btnSpeakQ) {
      els.btnSpeakQ.addEventListener('click', () => {
        const curQ = state.questions[state.qIndex];
        if (!curQ) return;
        window.FarmSound.unlockVoice();
        const text = curQ.spokenPrompt || (curQ.passage ? `${curQ.passage.title}。${curQ.prompt}` : curQ.prompt);
        window.FarmSound.speak(cleanSpeakText(text) || text, null, { userInitiated: true });
      });
    }
    if (els.btnSpeakPic) {
      els.btnSpeakPic.addEventListener('click', () => {
        const curQ = state.questions[state.qIndex];
        if (!curQ) return;
        window.FarmSound.unlockVoice();
        const text = curQ.pictureLabel || curQ.spokenPrompt || curQ.prompt;
        window.FarmSound.speak(cleanSpeakText(text) || text, null, { userInitiated: true });
      });
    }
    if (els.btnSpeakPassage) {
      els.btnSpeakPassage.addEventListener('click', () => {
        const curQ = state.questions[state.qIndex];
        if (!curQ || !curQ.passage) return;
        window.FarmSound.unlockVoice();
        const story = `${curQ.passage.title || ''}。${curQ.passage.body || ''}`;
        window.FarmSound.speak(story, null, { userInitiated: true });
      });
    }
    if (els.btnSpeakExp) {
      els.btnSpeakExp.addEventListener('click', () => {
        const curQ = state.questions[state.qIndex];
        if (!curQ) return;
        window.FarmSound.unlockVoice();
        window.FarmSound.speak(formatExplanationForSpeech(curQ.explanation || ''), null, { userInitiated: true });
      });
    }
    if (els.btnNextQ) {
      els.btnNextQ.addEventListener('click', advanceBattle);
    }
    if (els.btnResultRetryWrong) {
      els.btnResultRetryWrong.addEventListener('click', () => {
        const wrongs = (state.sessionWrongQuestions || []).filter(Boolean);
        if (wrongs.length === 0) return;
        startStage({
          id: 'battle-session-wrong',
          term: (state.stageSpec && state.stageSpec.term) || 'all',
          title: `🔥 本戰錯題複習（${wrongs.length} 題）`,
          monsterType: wrongs[0].category || 'typo',
          category: 'mixed',
          count: wrongs.length,
          isBoss: false,
          isRevenge: true,
          customQuestions: wrongs,
          expReward: 35,
          crystalReward: 2
        });
      });
    }
    if (els.btnResultPets) {
      els.btnResultPets.addEventListener('click', () => {
        if (window.FarmAppSync && typeof window.FarmAppSync.openAlchemy === 'function') {
          window.FarmAppSync.openAlchemy({ openPets: true });
        }
      });
    }
    if (els.btnResultRetry) {
      els.btnResultRetry.addEventListener('click', () => {
        if (state.stageSpec) startStage({ ...state.stageSpec, isReplay: true });
      });
    }
    if (els.btnResultLobby) {
      els.btnResultLobby.addEventListener('click', () => {
        renderLobby();
        setView('lobby');
      });
    }
  }

  let inited = false;
  function init() {
    if (inited) return;
    inited = true;
    bindEvents();
  }

  async function open(bookIdOrLegacy) {
    init();
    const cat = window.CURRICULUM_CATALOG;
    state.bookId = cat ? cat.resolveBookId(bookIdOrLegacy) : (bookIdOrLegacy || 'kangxuan-g4-s1');
    if (window.CurriculumLoader) {
      await window.CurriculumLoader.loadBook(state.bookId);
    }
    getSelectedLessons();
    renderLobby();
    setView('lobby');
  }

  function stop() {
    state.sessionToken += 1;
    state.animToken += 1;
    state.inArena = false;
    if (window.FarmSound && typeof window.FarmSound.stopSpeak === 'function') {
      window.FarmSound.stopSpeak();
    }
    const dexModal = document.getElementById('battle-dex-detail-modal');
    if (dexModal) dexModal.classList.add('hidden');
    document.body.classList.remove('battle-arena-active', 'battle-uses-farm-scene');
    document.body.style.removeProperty('--battle-farm-bg');
    delete document.body.dataset.battleBiome;
  }

  function getDebugState() {
    const bSave = window.FarmStorage.getBattleState(state.bookId);
    return {
      bookId: state.bookId,
      activeTab: state.activeTab,
      inArena: state.inArena,
      stageId: state.stageSpec ? state.stageSpec.id : null,
      qIndex: state.qIndex,
      totalQuestions: state.questions.length,
      answeredCurrent: state.answeredCurrent,
      petId: state.petId,
      petHp: state.petHp,
      petMaxHp: state.petMaxHp,
      monsterHp: state.monsterHp,
      monsterMaxHp: state.monsterMaxHp,
      combo: state.combo,
      correctCount: state.correctCount,
      wrongCount: (bSave.wrongQuestions || []).length,
      eatenCount: state.eatenAnimals ? state.eatenAnimals.length : 0,
      defenseLessonId: state.defenseLessonId,
      activeMonsterId: state.activeMonster ? state.activeMonster.id : null,
      selectedLessons: getSelectedLessons(),
      currentQuestionAnswerIndex: state.questions[state.qIndex] ? state.questions[state.qIndex].answerIndex : null
    };
  }

  return {
    init,
    open,
    stop,
    getDebugState,
    _fallbackSvg: renderMonsterSvg
  };
})();
