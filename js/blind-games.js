window.BlindGames = (() => {
  const GACHA_PRIZES = [
    { id: 'space_bunny', emoji: '👩‍🚀🐰', name: '太空星艦兔徽章', rarity: '傳說' },
    { id: 'magic_unicorn', emoji: '🦄✨', name: '彩虹獨角獸徽章', rarity: '傳說' },
    { id: 'king_penguin', emoji: '🎩🐧', name: '紳士企鵝博士章', rarity: '稀有' },
    { id: 'golden_owl', emoji: '🦉📜', name: '黃金貓頭鷹書卷', rarity: '稀有' },
    { id: 'sakura_fox', emoji: '🌸🦊', name: '櫻花九尾狐掛飾', rarity: '限定' },
    { id: 'bubble_whale', emoji: '🐳🌈', name: '彩虹泡泡鯨魚球', rarity: '限定' },
    { id: 'lucky_dragon', emoji: '🐉💫', name: '星塵守護龍勳章', rarity: '傳說' },
    { id: 'crown_panda', emoji: '👑🐼', name: '竹林熊貓皇冠章', rarity: '稀有' }
  ];

  const BALLOON_GIFTS = (window.FarmStorage && Array.isArray(window.FarmStorage.BALLOON_CATALOG))
    ? window.FarmStorage.BALLOON_CATALOG.filter((item) => !item.talentOnly)
    : [
        { id: 'cake', kind: 'food', emoji: '🍰', name: '草莓蛋糕', bonusHearts: 2 },
        { id: 'watermelon', kind: 'food', emoji: '🍉', name: '冰涼西瓜', bonusHearts: 2 },
        { id: 'pudding', kind: 'food', emoji: '🍮', name: '焦糖布丁', bonusHearts: 2 },
        { id: 'donut', kind: 'food', emoji: '🍩', name: '草莓甜甜圈', bonusHearts: 2 },
        { id: 'teddy', kind: 'decor', emoji: '🧸', name: '泰迪小熊' },
        { id: 'rainbow', kind: 'decor', emoji: '🌈', name: '彩虹氣球' },
        { id: 'lamp', kind: 'decor', emoji: '🌟', name: '星星夜燈' },
        { id: 'ribbon', kind: 'decor', emoji: '🎀', name: '可愛蝴蝶結' },
        { id: 'guitar', kind: 'decor', emoji: '🎸', name: '迷你吉他' },
        { id: 'treasure', kind: 'decor', emoji: '🎁', name: '驚喜百寶箱' }
      ];

  const TALENT_TIERS = {
    0: { label: 'Lv.0 待訓練', acc: '', nextText: '用純空白格寫對 1 個生字，即可解鎖 🎀 蝴蝶結並升上 Lv.1！' },
    1: { label: 'Lv.1 🎀 可愛蝴蝶結', acc: '🎀', nextText: '再寫對 1 個空白格生字，解鎖 🕶️ 星光墨鏡（Lv.2）！' },
    2: { label: 'Lv.2 🕶️ 星光墨鏡', acc: '🕶️', nextText: '再寫對 1 個空白格生字，進化成 👑 閃耀動物王者（Lv.3）！' },
    3: { label: 'Lv.3 👑 閃耀動物王者', acc: '👑', nextText: '已是最高級王者！繼續默寫還能幫牠累積更多 ❤️ 愛心與精通字！' }
  };

  const state = {
    mode: 'talent', // 'talent' | 'gacha' | 'balloon'
    gradeId: 'g4',
    lesson: null,
    onReturnFarm: null,
    selectedUid: null,
    selectedFallbackAnimalId: null,
    targetChar: null,
    writer: null,
    sessionId: 0,
    solvedThisChar: false,
    isDemoLearning: false,
    isCurrentMakeup: false,
    mistakes: 0,
    consecutiveMistakes: 0,
    freehandActive: false,
    gachaStars: 0,
    gachaAwaitingSpin: false,
    gachaSpinning: false,
    gachaReadyAt: 0,
    balloonRewardMode: 'any', // 'any' | 'decor' | 'food'
    balloonCombo: 0,
    nextBalloonGift: null,
    nextBalloonRecipient: null,
    lastChar: null,
    queues: {},
    makeupQueues: {},
    autoTimer: null,
    hasAutoSpokenVisit: false
  };

  let els = null;

  function cacheEls() {
    if (els) return els;
    els = {
      btnBackFarm: document.getElementById('btn-blind-back-farm'),
      modeBadge: document.getElementById('blind-mode-badge'),
      switchPills: document.querySelectorAll('[data-blind-switch]'),
      headerTalent: document.getElementById('blind-header-talent'),
      headerGacha: document.getElementById('blind-header-gacha'),
      headerBalloon: document.getElementById('blind-header-balloon'),
      talentAvatar: document.getElementById('blind-talent-avatar'),
      talentName: document.getElementById('blind-talent-name'),
      talentTierBadge: document.getElementById('blind-talent-tier-badge'),
      talentNextDesc: document.getElementById('blind-talent-next-desc'),
      talentRoster: document.getElementById('blind-talent-roster'),
      gachaMachine: document.getElementById('blind-gacha-machine'),
      gachaMachineBadge: document.getElementById('blind-gacha-machine-badge'),
      gachaStars: document.getElementById('blind-gacha-stars'),
      gachaHint: document.getElementById('blind-gacha-hint'),
      gachaShelf: document.getElementById('blind-gacha-shelf'),
      balloonCraft: document.getElementById('blind-balloon-craft'),
      balloonDrop: document.getElementById('blind-balloon-drop'),
      balloonTargetIsland: document.getElementById('blind-balloon-target-island'),
      balloonTargetLabel: document.getElementById('blind-balloon-target-label'),
      balloonCombo: document.getElementById('blind-balloon-combo'),
      balloonBest: document.getElementById('blind-balloon-best'),
      balloonTotal: document.getElementById('blind-balloon-total'),
      balloonGiftsShelf: document.getElementById('blind-balloon-gifts-shelf'),
      balloonFilterBtns: document.querySelectorAll('[data-balloon-filter]'),
      arenaCard: document.getElementById('blind-arena-card'),
      makeupRow: document.getElementById('blind-makeup-row'),
      makeupBadge: document.getElementById('blind-makeup-badge'),
      makeupCounter: document.getElementById('blind-makeup-counter'),
      clueZhuyin: document.getElementById('blind-clue-zhuyin'),
      clueWord: document.getElementById('blind-clue-word'),
      clueRadical: document.getElementById('blind-clue-radical'),
      strokeProgress: document.getElementById('blind-stroke-progress'),
      btnSpeak: document.getElementById('btn-blind-speak'),
      miGridBox: document.getElementById('blind-mi-grid-box'),
      hanziTarget: document.getElementById('blind-hanzi-target'),
      feedbackBar: document.getElementById('blind-feedback-bar'),
      btnClear: document.getElementById('btn-blind-clear'),
      btnDontKnow: document.getElementById('btn-blind-dont-know'),
      btnSkip: document.getElementById('btn-blind-skip'),
      btnReplayDemo: document.getElementById('btn-blind-replay-demo'),
      btnSkipMakeup: document.getElementById('btn-blind-skip-makeup'),
      btnFreehandPass: document.getElementById('btn-blind-freehand-pass'),
      rewardCard: document.getElementById('blind-reward-card'),
      gachaStage: document.getElementById('blind-gacha-stage'),
      rewardVisual: document.getElementById('blind-reward-visual'),
      rewardTitle: document.getElementById('blind-reward-title'),
      rewardDesc: document.getElementById('blind-reward-desc'),
      gachaSpinWrap: document.getElementById('blind-gacha-spin-wrap'),
      btnSpinGacha: document.getElementById('btn-blind-spin-gacha'),
      btnNext: document.getElementById('btn-blind-next'),
      btnGoFarm: document.getElementById('btn-blind-go-farm')
    };
    return els;
  }

  function renderAnimalSVG(animalId, pose = 'standing') {
    return window.FarmAnimalsSVG ? window.FarmAnimalsSVG.render(animalId, pose) : '';
  }

  function toHex(ch) {
    return ch.charCodeAt(0).toString(16).toLowerCase();
  }

  function getDictationClipKey(char, word) {
    const wordHex = Array.from(word).map(toHex).join('_');
    return `dictation/d_${toHex(char)}_${wordHex}.mp3`;
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getPathLength(points) {
    if (!Array.isArray(points) || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i += 1) {
      total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }
    return total;
  }

  function clearAutoTimer() {
    if (state.autoTimer) {
      clearTimeout(state.autoTimer);
      state.autoTimer = null;
    }
  }

  function getMakeupQueue(lesson = state.lesson) {
    if (!lesson) return [];
    const key = `${lesson.id}_${state.mode}`;
    if (!Array.isArray(state.makeupQueues[key])) {
      state.makeupQueues[key] = [];
    }
    return state.makeupQueues[key];
  }

  function enqueueMakeupChar(lesson, char, waitQuestions = 2) {
    if (!lesson || !char) return;
    const mQueue = getMakeupQueue(lesson);
    const totalChars = (lesson.characters && lesson.characters.length) || 0;
    const waitCount = totalChars <= 2 ? 1 : waitQuestions;
    const existing = mQueue.find((m) => m.char === char);
    if (existing) {
      existing.waitQuestions = waitCount;
    } else {
      mQueue.push({ char, waitQuestions: waitCount });
    }
  }

  function renderMakeupBadges() {
    cacheEls();
    const mQueue = getMakeupQueue(state.lesson);
    const showRow = Boolean(state.isCurrentMakeup || mQueue.length > 0);
    if (els.makeupRow) els.makeupRow.classList.toggle('hidden', !showRow);
    if (els.makeupBadge) els.makeupBadge.classList.toggle('hidden', !state.isCurrentMakeup);
    if (els.makeupCounter) {
      els.makeupCounter.classList.toggle('hidden', mQueue.length === 0);
      els.makeupCounter.textContent = `📋 待補考：${mQueue.length} 字`;
    }
  }

  function pickNextBlindChar(lesson, opts = {}) {
    if (!lesson || !Array.isArray(lesson.characters) || lesson.characters.length === 0) return null;
    const key = `${lesson.id}_${state.mode}`;
    const avoidChar = opts.avoidChar || null;
    const mQueue = getMakeupQueue(lesson);

    if (opts.tickMakeup !== false && mQueue.length > 0) {
      mQueue.forEach((m) => {
        if (m.char !== avoidChar && m.waitQuestions > 0) {
          m.waitQuestions -= 1;
        }
      });
      const readyIdx = mQueue.findIndex((m) => m.waitQuestions <= 0 && m.char !== avoidChar);
      if (readyIdx !== -1) {
        const [entry] = mQueue.splice(readyIdx, 1);
        const found = lesson.characters.find((c) => c.char === entry.char);
        if (found) {
          state.lastChar = found.char;
          return { charObj: found, isMakeup: true };
        }
      }
    }

    let q = state.queues[key];
    if (!Array.isArray(q) || q.length === 0) {
      const save = window.FarmStorage.getLessonState(lesson.id);
      const unmastered = lesson.characters.filter((c) => !save.masteredChars.includes(c.char)).map((c) => c.char);
      const mastered = lesson.characters.filter((c) => save.masteredChars.includes(c.char)).map((c) => c.char);
      q = [...shuffle(unmastered), ...shuffle(mastered)];
      if (q.length > 1 && q[0] === (avoidChar || state.lastChar)) {
        const swapIdx = 1 + Math.floor(Math.random() * (q.length - 1));
        [q[0], q[swapIdx]] = [q[swapIdx], q[0]];
      }
      state.queues[key] = q;
    }

    const pendingMakeupSet = new Set(mQueue.map((m) => m.char));
    let pickIdx = q.findIndex((ch) => ch !== avoidChar && ch !== state.lastChar && !pendingMakeupSet.has(ch));
    if (pickIdx === -1) {
      pickIdx = q.findIndex((ch) => ch !== avoidChar && ch !== state.lastChar);
    }
    if (pickIdx === -1) {
      pickIdx = q.findIndex((ch) => ch !== avoidChar);
    }
    if (pickIdx === -1) pickIdx = 0;

    const nextCharStr = q.splice(pickIdx, 1)[0];
    state.lastChar = nextCharStr;
    const charObj = lesson.characters.find((c) => c.char === nextCharStr) || lesson.characters[0];
    return { charObj, isMakeup: false };
  }

  function renderMaskedWordHtml(word, char, solved = false) {
    const cls = solved ? 'blind-char-box solved' : 'blind-char-box';
    const content = solved ? char : '？';
    return Array.from(String(word || ''))
      .map((ch) => (ch === char ? `<span class="${cls}">${content}</span>` : `<span>${ch}</span>`))
      .join('');
  }

  function speakDictation(target, opts = {}) {
    if (!target) return;
    window.FarmSound.unlockVoice();
    window.FarmSound.playVoiceClip(
      getDictationClipKey(target.char, target.word),
      `請在空白格子裡，寫出「${target.word}」的「${target.char}」！`,
      null,
      opts
    );
  }

  function getFilteredBalloonPool() {
    if (state.balloonRewardMode === 'decor') {
      const list = BALLOON_GIFTS.filter((g) => g.kind === 'decor');
      if (list.length > 0) return list;
    } else if (state.balloonRewardMode === 'food') {
      const list = BALLOON_GIFTS.filter((g) => g.kind === 'food');
      if (list.length > 0) return list;
    }
    return BALLOON_GIFTS;
  }

  function pickNextBalloonDelivery(lesson, save) {
    const pool = getFilteredBalloonPool();
    const gift = pool[Math.floor(Math.random() * pool.length)];
    let recipient = null;
    const adopted = (save && Array.isArray(save.adopted)) ? save.adopted : [];
    const animals = (lesson && Array.isArray(lesson.animals)) ? lesson.animals : [];

    if (adopted.length > 0) {
      const idx = ((save.blindStats && save.blindStats.totalDelivered) || 0) % adopted.length;
      const entry = adopted[idx];
      const meta = animals.find((a) => a.id === entry.animalId) || animals[0];
      recipient = {
        uid: entry.uid,
        animalId: entry.animalId,
        name: meta ? meta.name : '農場夥伴',
        isAdopted: true
      };
    } else if (animals.length > 0) {
      const idx = ((save && save.blindStats && save.blindStats.totalDelivered) || 0) % animals.length;
      const meta = animals[idx];
      recipient = {
        uid: null,
        animalId: meta.id,
        name: meta.name,
        isAdopted: false
      };
    } else {
      recipient = { uid: null, animalId: 'rabbit', name: '小白兔', isAdopted: false };
    }

    state.nextBalloonGift = gift;
    state.nextBalloonRecipient = recipient;
    return { gift, recipient };
  }

  function renderModeHeader() {
    cacheEls();
    const lesson = state.lesson;
    if (!lesson) return;
    const save = window.FarmStorage.getLessonState(lesson.id);

    els.switchPills.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.blindSwitch === state.mode);
    });

    const badgeMap = {
      talent: `🎪 第${lesson.num}課・動物才藝變身秀（純空白格盲寫）`,
      gacha: `🎁 第${lesson.num}課・黃金聽寫扭蛋機（純空白格盲寫）`,
      balloon: `🎈 第${lesson.num}課・動物熱氣球快遞（純空白格盲寫）`
    };
    if (els.modeBadge) els.modeBadge.textContent = badgeMap[state.mode] || '';

    if (els.headerTalent) els.headerTalent.classList.toggle('hidden', state.mode !== 'talent');
    if (els.headerGacha) els.headerGacha.classList.toggle('hidden', state.mode !== 'gacha');
    if (els.headerBalloon) els.headerBalloon.classList.toggle('hidden', state.mode !== 'balloon');

    if (state.mode === 'talent') {
      const adopted = save.adopted || [];
      let selectedEntry = adopted.find((a) => a.uid === state.selectedUid) || adopted[0] || null;
      if (selectedEntry) {
        state.selectedUid = selectedEntry.uid;
        state.selectedFallbackAnimalId = selectedEntry.animalId;
      } else {
        state.selectedUid = null;
        if (!state.selectedFallbackAnimalId || !lesson.animals.some((an) => an.id === state.selectedFallbackAnimalId)) {
          state.selectedFallbackAnimalId = lesson.animals[0] ? lesson.animals[0].id : 'rabbit';
        }
      }

      const activeAnimalId = selectedEntry ? selectedEntry.animalId : state.selectedFallbackAnimalId;
      const animalMeta = lesson.animals.find((a) => a.id === activeAnimalId) || lesson.animals[0];
      const tierNum = selectedEntry ? Math.min(3, Math.max(0, Number(selectedEntry.talentLevel) || 0)) : 0;
      const tierMeta = TALENT_TIERS[tierNum];

      if (els.talentAvatar && animalMeta) {
        const crownHtml = tierNum >= 3 ? '<span class="sprite-crown">👑</span>' : (tierMeta.acc ? `<span class="sprite-acc-badge">${tierMeta.acc}</span>` : '');
        els.talentAvatar.innerHTML = `${crownHtml}${renderAnimalSVG(animalMeta.id, 'standing')}`;
      }
      if (els.talentName && animalMeta) {
        els.talentName.textContent = selectedEntry ? `${animalMeta.name}（❤️${selectedEntry.hearts || 1}）` : `${animalMeta.name}（新夥伴）`;
      }
      if (els.talentTierBadge) els.talentTierBadge.textContent = tierMeta.label;
      if (els.talentNextDesc) els.talentNextDesc.textContent = tierMeta.nextText;

      if (els.talentRoster) {
        els.talentRoster.innerHTML = '';
        if (adopted.length > 0) {
          adopted.slice(0, 8).forEach((entry, idx) => {
            const am = lesson.animals.find((a) => a.id === entry.animalId) || lesson.animals[0];
            const lv = Math.min(3, Math.max(0, Number(entry.talentLevel) || 0));
            const icon = TALENT_TIERS[lv].acc || '🐾';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `blind-roster-chip ${entry.uid === state.selectedUid ? 'active' : ''}`;
            btn.textContent = `${icon} ${am.name}#${idx + 1} (Lv.${lv})`;
            btn.addEventListener('click', () => {
              state.selectedUid = entry.uid;
              state.selectedFallbackAnimalId = entry.animalId;
              renderModeHeader();
            });
            els.talentRoster.appendChild(btn);
          });
        } else {
          lesson.animals.forEach((am) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `blind-roster-chip ${am.id === state.selectedFallbackAnimalId ? 'active' : ''}`;
            btn.textContent = `${am.emoji} 召喚${am.name}`;
            btn.addEventListener('click', () => {
              state.selectedFallbackAnimalId = am.id;
              renderModeHeader();
            });
            els.talentRoster.appendChild(btn);
          });
        }
      }
    } else if (state.mode === 'gacha') {
      const blindGrade = window.FarmStorage.getBlindGradeState(state.gradeId);
      const stars = els.gachaStars ? els.gachaStars.querySelectorAll('.gacha-star') : [];
      stars.forEach((st, idx) => {
        const lit = idx < state.gachaStars;
        st.classList.toggle('lit', lit);
        st.textContent = lit ? '★' : '☆';
      });
      if (els.gachaMachine) {
        els.gachaMachine.classList.toggle('ready-to-spin', Boolean(state.gachaAwaitingSpin));
      }
      if (els.gachaMachineBadge) {
        els.gachaMachineBadge.textContent = state.gachaAwaitingSpin ? '點我轉扭蛋！' : `集滿 3 ★ 開轉 (${state.gachaStars}/3)`;
      }
      if (els.gachaHint) {
        els.gachaHint.textContent = state.gachaAwaitingSpin
          ? '🎉 集滿 3 顆金星星囉！快點左邊扭蛋機或下方按鈕抽大獎！'
          : `連續寫對 3 個空白格生字，即可轉動黃金扭蛋機！（目前 ${state.gachaStars} / 3）`;
      }
      if (els.gachaShelf) {
        els.gachaShelf.innerHTML = '';
        GACHA_PRIZES.forEach((p) => {
          const count = (blindGrade.gachaPrizes && blindGrade.gachaPrizes[p.id]) || 0;
          const owned = count > 0;
          const span = document.createElement('span');
          span.className = `gacha-capsule-badge ${owned ? 'owned' : ''}`;
          span.textContent = owned ? `${p.emoji} ${p.name}×${count}` : '🎁 神秘扭蛋';
          els.gachaShelf.appendChild(span);
        });
      }
    } else if (state.mode === 'balloon') {
      const bs = save.blindStats || { bestCombo: 0, totalDelivered: 0, deliveredGifts: [] };
      if (els.balloonFilterBtns) {
        els.balloonFilterBtns.forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.balloonFilter === state.balloonRewardMode);
        });
      }
      if (!state.nextBalloonGift || !state.nextBalloonRecipient) {
        pickNextBalloonDelivery(state.lesson, save);
      } else {
        const curPool = getFilteredBalloonPool();
        if (!curPool.some((g) => g.id === state.nextBalloonGift.id)) {
          pickNextBalloonDelivery(state.lesson, save);
        }
      }
      const gift = state.nextBalloonGift;
      const recipient = state.nextBalloonRecipient;
      if (els.balloonTargetLabel && gift && recipient) {
        const prefix = state.balloonRewardMode === 'decor'
          ? '🎀 下一趟必得飾品：'
          : (state.balloonRewardMode === 'food' ? '🍰 下一趟必得點心：' : '🎈 下一趟空投：');
        const kindLabel = gift.kind === 'food' ? '額外點心飼料' : '可穿戴裝飾';
        els.balloonTargetLabel.textContent = `${prefix}${gift.emoji} ${gift.name}（${kindLabel}）`;
      }
      if (els.balloonTargetIsland && recipient) {
        els.balloonTargetIsland.innerHTML = `<span class="island-mini-pet">${renderAnimalSVG(recipient.animalId, 'standing')}</span><span class="island-mini-gift">${gift ? gift.emoji : '🎁'}</span>`;
      }
      if (els.balloonCombo) els.balloonCombo.textContent = `🔥 目前連勝：${state.balloonCombo} 連擊`;
      if (els.balloonBest) els.balloonBest.textContent = `🏆 本課最佳：${bs.bestCombo || 0} 連擊`;
      if (els.balloonTotal) els.balloonTotal.textContent = `📦 已空投：${bs.totalDelivered || 0} 份禮物`;
      if (els.balloonGiftsShelf) {
        const list = Array.isArray(bs.deliveredGifts) ? bs.deliveredGifts : [];
        els.balloonGiftsShelf.innerHTML = '';
        if (list.length === 0) {
          const emptyHint = document.createElement('span');
          emptyHint.className = 'balloon-gift-chip empty';
          emptyHint.textContent = '✨ 寫對 1 個字就會馬上空投專屬禮物到動物樂園草地上！';
          els.balloonGiftsShelf.appendChild(emptyHint);
        } else {
          list.slice(-6).reverse().forEach((g) => {
            const chip = document.createElement('span');
            chip.className = 'balloon-gift-chip';
            chip.textContent = `${g.emoji} ${g.name} ➔ ${g.animalName}`;
            els.balloonGiftsShelf.appendChild(chip);
          });
        }
      }
    }
  }

  function renderBlindOfflineError(charText) {
    cacheEls();
    if (els.feedbackBar) {
      els.feedbackBar.className = 'blind-feedback-bar err';
      els.feedbackBar.textContent = '⚠️ 目前沒有網路連線，無法載入筆順判斷資料！請檢查網路後重試。';
    }
    if (els.hanziTarget) {
      els.hanziTarget.innerHTML = `
        <div class="write-offline-error">
          <div class="write-offline-icon">📡</div>
          <h3 class="write-offline-title">目前沒有網路連線</h3>
          <p class="write-offline-desc">無法載入本題的空白格筆順評分資料（不會顯示底字）。<br>請確認 Wi-Fi 或行動網路已連線後再試！</p>
          <div class="write-offline-actions">
            <button type="button" id="btn-blind-offline-retry" class="primary-cta">🔄 重新嘗試</button>
            <button type="button" id="btn-blind-offline-back" class="ghost-btn">← 回動物樂園</button>
          </div>
        </div>
      `;
      const retryBtn = document.getElementById('btn-blind-offline-retry');
      const backBtn = document.getElementById('btn-blind-offline-back');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          if (window.NetworkGuard && window.NetworkGuard.isOffline()) {
            window.NetworkGuard.showOfflineError('目前還是沒有網路連線喔！請先連上網路再按重試。', { force: true });
            return;
          }
          startCharBoard(state.targetChar, { autoSpeak: true, isMakeup: state.isCurrentMakeup });
        });
      }
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          if (typeof state.onReturnFarm === 'function') state.onReturnFarm();
        });
      }
    }
    if (window.NetworkGuard) {
      window.NetworkGuard.showOfflineError(`目前沒有網路連線，無法載入「${charText ? '本題' : '空白格'}」筆順評分資料！`, { force: true });
    }
  }

  function cleanupBlindFreehand() {
    state.freehandActive = false;
    if (els && els.hanziTarget && window.HanziTaiwanLoader && window.HanziTaiwanLoader.removeFreehandOverlay) {
      window.HanziTaiwanLoader.removeFreehandOverlay(els.hanziTarget);
    }
    if (els && els.btnFreehandPass) {
      els.btnFreehandPass.classList.add('hidden');
      els.btnFreehandPass.onclick = null;
    }
  }

  function mountBlindFreehandOverlay(containerEl, color = '#1D4ED8') {
    if (window.HanziTaiwanLoader && window.HanziTaiwanLoader.mountFreehandOverlay) {
      return window.HanziTaiwanLoader.mountFreehandOverlay(containerEl, color);
    }
    return null;
  }

  function startCharBoard(pickedOrChar, opts = {}) {
    cacheEls();
    clearAutoTimer();
    const isWrapped = pickedOrChar && Object.prototype.hasOwnProperty.call(pickedOrChar, 'charObj');
    const target = isWrapped ? pickedOrChar.charObj : pickedOrChar;
    const isMakeup = isWrapped ? Boolean(pickedOrChar.isMakeup) : Boolean(opts.isMakeup);
    if (!target || !state.lesson) return;

    state.sessionId += 1;
    const mySession = state.sessionId;
    state.targetChar = target;
    state.solvedThisChar = false;
    state.isDemoLearning = false;
    state.isCurrentMakeup = isMakeup;
    state.mistakes = 0;
    state.consecutiveMistakes = 0;
    cleanupBlindFreehand();

    if (state.writer) {
      try { state.writer.cancelQuiz(); } catch {}
      state.writer = null;
    }

    if (els.arenaCard) els.arenaCard.classList.remove('hidden');
    if (els.rewardCard) els.rewardCard.classList.add('hidden');
    if (els.gachaSpinWrap) els.gachaSpinWrap.classList.add('hidden');
    if (els.balloonCraft) els.balloonCraft.classList.remove('flying');
    if (els.balloonDrop) els.balloonDrop.classList.add('hidden');
    if (els.gachaMachine) els.gachaMachine.classList.remove('spinning');
    if (els.btnClear) els.btnClear.classList.remove('hidden');
    if (els.btnDontKnow) els.btnDontKnow.classList.remove('hidden');
    if (els.btnSkip) els.btnSkip.classList.remove('hidden');
    if (els.btnReplayDemo) els.btnReplayDemo.classList.add('hidden');
    if (els.btnSkipMakeup) els.btnSkipMakeup.classList.add('hidden');
    renderMakeupBadges();

    // STRICTLY NON-SPOILER CLUES ONLY (no target.char anywhere before solving!)
    if (els.clueZhuyin) els.clueZhuyin.textContent = target.zhuyin;
    if (els.clueWord) els.clueWord.innerHTML = renderMaskedWordHtml(target.word, target.char, false);
    if (els.clueRadical) els.clueRadical.textContent = `部首：${target.radical}`;
    if (els.strokeProgress) els.strokeProgress.textContent = `筆畫：0 / ${target.strokes} 筆`;
    if (!target.isZhuyin && window.HanziTaiwanLoader && typeof window.HanziTaiwanLoader.getCharData === 'function') {
      window.HanziTaiwanLoader.getCharData(target.char)
        .then((d) => {
          if (mySession === state.sessionId && !state.solvedThisChar && d && Array.isArray(d.strokes) && els.strokeProgress) {
            els.strokeProgress.textContent = `筆畫：0 / ${d.strokes.length} 筆`;
          }
        })
        .catch(() => {});
    }
    if (els.feedbackBar) {
      els.feedbackBar.className = 'blind-feedback-bar';
      els.feedbackBar.textContent = isMakeup
        ? '📝 這是剛剛不會寫的補考題！這次憑記憶在純空白格子裡寫出正確國字吧！'
        : '請聽讀音與詞語線索，憑記憶在純空白格子裡寫出來！不會寫可點「❓ 不會寫・看怎麼寫」！';
    }

    if (els.hanziTarget) els.hanziTarget.innerHTML = '';

    if (target.isZhuyin) {
      if (els.clueZhuyin) els.clueZhuyin.textContent = '？';
      if (els.clueRadical) els.clueRadical.textContent = `分類：${target.radical || '注音符號'}`;
      if (els.strokeProgress) els.strokeProgress.textContent = '聽音選符號';
      if (els.feedbackBar) {
        els.feedbackBar.className = 'blind-feedback-bar';
        els.feedbackBar.textContent = `🔤 聽語音或看提示「${target.word}」，從下面選出正確的注音符號吧！`;
      }
      if (els.btnClear) els.btnClear.classList.add('hidden');
      if (opts.autoSpeak !== false && !state.hasAutoSpokenVisit) {
        state.hasAutoSpokenVisit = true;
        speakDictation(target);
      }
      const choices = shuffle(Array.isArray(target.zhuyinOptions) ? target.zhuyinOptions : [target.zhuyin, 'ㄅ', 'ㄆ', 'ㄇ']);
      if (els.hanziTarget) {
        els.hanziTarget.innerHTML = `
          <div class="zhuyin-blind-board">
            <div class="zhuyin-blind-prompt">${target.prompt || `請選出「${target.word}」對應的注音符號`}</div>
            <div class="zhuyin-blind-choices" id="blind-zhuyin-choices"></div>
          </div>
        `;
        const box = document.getElementById('blind-zhuyin-choices');
        choices.forEach((sym) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'zhuyin-choice-card';
          btn.textContent = sym;
          btn.addEventListener('click', () => {
            if (mySession !== state.sessionId || state.solvedThisChar) return;
            window.FarmSound.unlockVoice();
            if (sym === target.zhuyin || sym === target.char) {
              btn.classList.add('correct');
              state.solvedThisChar = true;
              handleBlindSuccess(target, mySession);
            } else {
              btn.classList.add('wrong');
              btn.disabled = true;
              window.FarmSound.wrong();
              if (els.feedbackBar) {
                els.feedbackBar.className = 'blind-feedback-bar err';
                els.feedbackBar.textContent = `「${sym}」不是喔！再聽一次提示選選看！`;
              }
            }
          });
          if (box) box.appendChild(btn);
        });
      }
      return;
    }

    if ((window.NetworkGuard && window.NetworkGuard.isOffline()) || typeof window.HanziWriter === 'undefined' || window.__HANZI_CDN_FAILED) {
      renderBlindOfflineError(target.char);
      return;
    }

    if (opts.autoSpeak !== false && !state.hasAutoSpokenVisit) {
      state.hasAutoSpokenVisit = true;
      speakDictation(target);
    }

    const boardSize = computeBlindBoardSize();
    const drawWidth = Math.max(26, Math.round(boardSize * 0.068));
    const boardPad = Math.round(boardSize * 0.055);

    // STRICT PURE BLANK GRID: showCharacter: false, showOutline: false, showHintAfterMisses: false
    state.writer = HanziWriter.create('blind-hanzi-target', target.char, {
      width: boardSize,
      height: boardSize,
      padding: boardPad,
      charDataLoader: window.HanziTaiwanLoader ? window.HanziTaiwanLoader.load : undefined,
      showCharacter: false,
      showOutline: false,
      showHintAfterMisses: false,
      strokeColor: '#0F766E',
      drawingColor: '#1D4ED8',
      drawingWidth: drawWidth,
      highlightOnComplete: true,
      highlightColor: '#F59E0B',
      leniency: 2.8,
      onLoadCharDataError: () => {
        if (mySession !== state.sessionId) return;
        renderBlindOfflineError(target.char);
      }
    });

    state.writer.quiz({
      onCorrectStroke: (strokeData) => {
        if (mySession !== state.sessionId || state.solvedThisChar || state.freehandActive) return;
        state.consecutiveMistakes = 0;
        window.FarmSound.strokeOk();
        const done = strokeData.strokeNum + 1;
        const total = done + strokeData.strokesRemaining;
        if (els.strokeProgress) els.strokeProgress.textContent = `筆畫：${done} / ${total} 筆`;
        if (els.feedbackBar) {
          els.feedbackBar.className = 'blind-feedback-bar ok';
          els.feedbackBar.textContent = `太棒了！第 ${done} 筆正確，繼續寫下一筆！`;
        }
      },
      onMistake: (strokeData) => {
        if (mySession !== state.sessionId || state.solvedThisChar || state.freehandActive) return;
        const pts = strokeData && strokeData.drawnPath && strokeData.drawnPath.points;
        if (getPathLength(pts) < 45) return;

        state.mistakes += 1;
        state.consecutiveMistakes += 1;
        if (state.consecutiveMistakes >= 10) {
          state.freehandActive = true;
          if (state.writer) {
            try { state.writer.cancelQuiz(); } catch (_) {}
          }
          mountBlindFreehandOverlay(els.hanziTarget, '#1D4ED8');
          window.FarmSound.ding();
          if (els.feedbackBar) {
            els.feedbackBar.className = 'blind-feedback-bar ok';
            els.feedbackBar.textContent = '✨ 系統筆順可能辨識異常，已取消筆順糾正！自由寫完後點下方「寫好了・直接通過」即可過關！';
          }
          if (els.btnFreehandPass) {
            els.btnFreehandPass.classList.remove('hidden');
            els.btnFreehandPass.onclick = () => {
              if (mySession !== state.sessionId || state.solvedThisChar) return;
              window.FarmSound.unlockVoice();
              cleanupBlindFreehand();
              state.solvedThisChar = true;
              handleBlindSuccess(target, mySession);
            };
          }
          return;
        }

        if (state.mode === 'balloon' && state.mistakes >= 3) {
          state.balloonCombo = 0;
          renderModeHeader();
        }
        window.FarmSound.wrong();
        if (els.miGridBox) {
          els.miGridBox.classList.remove('shake');
          void els.miGridBox.offsetWidth;
          els.miGridBox.classList.add('shake');
        }
        if (els.feedbackBar) {
          els.feedbackBar.className = 'blind-feedback-bar err';
          els.feedbackBar.textContent = `第 ${strokeData.strokeNum + 1} 筆不太對喔！（連錯 ${state.consecutiveMistakes}/10 次將改為自由寫完通過）`;
        }
      },
      onComplete: () => {
        if (mySession !== state.sessionId || state.solvedThisChar) return;
        state.solvedThisChar = true;
        handleBlindSuccess(target, mySession);
      }
    });
  }

  function computeBlindBoardSize() {
    if (window.innerWidth >= 820) {
      const availW = Math.floor(Math.min(window.innerWidth - 56, 1120) * 0.56) - 36;
      const availH = Math.min(window.innerHeight - 280, 540);
      return Math.max(360, Math.min(availW, availH, 540));
    }
    return Math.max(300, Math.min(window.innerWidth - 44, window.innerHeight - 300, 460));
  }

  function enterDontKnowDemo() {
    cacheEls();
    const target = state.targetChar;
    if (!target || !state.lesson || state.solvedThisChar || state.isDemoLearning) return;

    window.FarmSound.unlockVoice();
    window.FarmSound.ding();
    clearAutoTimer();
    state.sessionId += 1;
    const mySession = state.sessionId;
    state.isDemoLearning = true;
    state.isCurrentMakeup = false;

    if (state.writer) {
      try { state.writer.cancelQuiz(); } catch {}
      state.writer = null;
    }

    if (state.mode === 'balloon') {
      state.balloonCombo = 0;
      renderModeHeader();
    }

    enqueueMakeupChar(state.lesson, target.char, 2);
    renderMakeupBadges();

    if (els.clueWord) {
      els.clueWord.innerHTML = renderMaskedWordHtml(target.word, target.char, true);
    }
    if (els.feedbackBar) {
      els.feedbackBar.className = 'blind-feedback-bar demo';
      els.feedbackBar.textContent = `👀 正在示範「${target.char}（${target.word}）」的正確寫法！看完請按「先做別題」，稍後會自動補考這個字喔！`;
    }

    if (els.btnClear) els.btnClear.classList.add('hidden');
    if (els.btnDontKnow) els.btnDontKnow.classList.add('hidden');
    if (els.btnSkip) els.btnSkip.classList.add('hidden');
    if (els.btnReplayDemo) els.btnReplayDemo.classList.remove('hidden');
    if (els.btnSkipMakeup) els.btnSkipMakeup.classList.remove('hidden');

    if (els.hanziTarget) els.hanziTarget.innerHTML = '';

    if (target.isZhuyin) {
      if (els.btnReplayDemo) els.btnReplayDemo.classList.add('hidden');
      if (els.hanziTarget) {
        els.hanziTarget.innerHTML = `
          <div class="zhuyin-blind-demo">
            <div class="zhuyin-big-glyph">${target.char}</div>
            <div class="zhuyin-blind-prompt">${target.word}・${target.prompt || '記住這個注音符號的形狀和唸法喔！'}</div>
          </div>
        `;
      }
      window.FarmSound.speak(`${target.char}，${target.word}`);
      return;
    }

    if ((window.NetworkGuard && window.NetworkGuard.isOffline()) || typeof window.HanziWriter === 'undefined' || window.__HANZI_CDN_FAILED) {
      renderBlindOfflineError(target.char);
      return;
    }

    const boardSize = computeBlindBoardSize();
    const boardPad = Math.round(boardSize * 0.055);

    state.writer = HanziWriter.create('blind-hanzi-target', target.char, {
      width: boardSize,
      height: boardSize,
      padding: boardPad,
      charDataLoader: window.HanziTaiwanLoader ? window.HanziTaiwanLoader.load : undefined,
      showCharacter: false,
      showOutline: true,
      outlineColor: '#CBD5E1',
      strokeColor: '#D97706',
      strokeAnimationSpeed: 0.9,
      delayBetweenStrokes: 420,
      onLoadCharDataError: () => {
        if (mySession !== state.sessionId) return;
        renderBlindOfflineError(target.char);
      }
    });

    state.writer.animateCharacter();
  }

  function renderGachaMachineStageSvg() {
    return `
      <div class="gacha-machine-interactive" role="button" tabindex="0" title="點我轉動黃金扭蛋機！" aria-label="黃金扭蛋機">
        <svg class="gacha-svg-wrap" viewBox="0 0 240 270" width="210" height="236" aria-hidden="true">
          <defs>
            <linearGradient id="gachaBodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#FB7185"/>
              <stop offset="55%" stop-color="#E11D48"/>
              <stop offset="100%" stop-color="#9F1239"/>
            </linearGradient>
            <linearGradient id="gachaGoldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FEF08A"/>
              <stop offset="50%" stop-color="#F59E0B"/>
              <stop offset="100%" stop-color="#B45309"/>
            </linearGradient>
            <radialGradient id="gachaGlassGrad" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
              <stop offset="45%" stop-color="#E0F2FE" stop-opacity="0.65"/>
              <stop offset="100%" stop-color="#BAE6FD" stop-opacity="0.82"/>
            </radialGradient>
          </defs>
          <!-- Machine Shadow -->
          <ellipse cx="120" cy="256" rx="74" ry="9" fill="rgba(15,23,42,0.18)"/>
          <!-- Crown Cap -->
          <path d="M84,26 C84,12 156,12 156,26 Z" fill="url(#gachaGoldGrad)" stroke="#92400E" stroke-width="3"/>
          <circle cx="120" cy="14" r="7" fill="#FEF08A" stroke="#92400E" stroke-width="2.5"/>
          <!-- Glass Dome + Tumbling Capsules -->
          <g class="gacha-dome-group">
            <circle cx="120" cy="96" r="72" fill="url(#gachaGlassGrad)" stroke="url(#gachaGoldGrad)" stroke-width="5"/>
            <g class="gacha-capsules-group">
              <circle class="gacha-ball b1" cx="84" cy="112" r="15" fill="#F43F5E" stroke="#FFFFFF" stroke-width="2"/>
              <circle class="gacha-ball b2" cx="114" cy="118" r="16" fill="#F59E0B" stroke="#FFFFFF" stroke-width="2"/>
              <circle class="gacha-ball b3" cx="148" cy="112" r="15" fill="#10B981" stroke="#FFFFFF" stroke-width="2"/>
              <circle class="gacha-ball b4" cx="96" cy="86" r="15" fill="#3B82F6" stroke="#FFFFFF" stroke-width="2"/>
              <circle class="gacha-ball b5" cx="128" cy="84" r="16" fill="#A855F7" stroke="#FFFFFF" stroke-width="2"/>
              <circle class="gacha-ball b6" cx="152" cy="88" r="14" fill="#EC4899" stroke="#FFFFFF" stroke-width="2"/>
              <circle class="gacha-ball b7" cx="116" cy="60" r="14" fill="#14B8A6" stroke="#FFFFFF" stroke-width="2"/>
            </g>
            <!-- Glass Shine -->
            <path d="M72,68 Q84,42 110,38" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
          </g>
          <!-- Collar Ring -->
          <rect x="64" y="152" width="112" height="14" rx="7" fill="url(#gachaGoldGrad)" stroke="#92400E" stroke-width="2.5"/>
          <!-- Main Base Body -->
          <path d="M58,166 L182,166 L192,248 C192,254 186,258 178,258 L62,258 C54,258 48,254 48,248 Z" fill="url(#gachaBodyGrad)" stroke="#881337" stroke-width="3"/>
          <!-- Rotary Knob Dial -->
          <circle cx="120" cy="196" r="24" fill="#FFFBEB" stroke="url(#gachaGoldGrad)" stroke-width="4"/>
          <g class="gacha-knob-handle" transform-origin="120 196">
            <rect x="103" y="190" width="34" height="12" rx="6" fill="url(#gachaGoldGrad)" stroke="#92400E" stroke-width="2"/>
            <circle cx="120" cy="196" r="5" fill="#FEF08A"/>
          </g>
          <!-- Prize Chute Door -->
          <rect x="86" y="226" width="68" height="28" rx="8" fill="#1E1B4B" stroke="url(#gachaGoldGrad)" stroke-width="3"/>
          <g class="gacha-drop-egg">
            <circle cx="120" cy="240" r="13" fill="url(#gachaGoldGrad)" stroke="#FFFFFF" stroke-width="2.5"/>
            <path d="M107,240 H133" stroke="#92400E" stroke-width="2"/>
            <text x="120" y="244" text-anchor="middle" font-size="11" font-weight="900" fill="#78350F">★</text>
          </g>
        </svg>
      </div>
    `;
  }

  function showRewardPanel({ visualHtml, title, desc, showSpin, gachaStageHtml = '' }) {
    cacheEls();
    if (els.clueWord && state.targetChar) {
      els.clueWord.innerHTML = renderMaskedWordHtml(state.targetChar.word, state.targetChar.char, true);
    }
    if (els.feedbackBar && state.targetChar) {
      els.feedbackBar.className = 'blind-feedback-bar ok';
      els.feedbackBar.textContent = `🎉 盲寫成功！就是「${state.targetChar.char}」（${state.targetChar.word}）！`;
    }
    if (els.arenaCard) els.arenaCard.classList.add('hidden');
    if (els.gachaStage) {
      if (gachaStageHtml) {
        els.gachaStage.innerHTML = gachaStageHtml;
        els.gachaStage.className = 'blind-gacha-stage';
        const interactiveEl = els.gachaStage.querySelector('.gacha-machine-interactive');
        if (interactiveEl) {
          interactiveEl.addEventListener('click', spinGachaPrize);
          interactiveEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              spinGachaPrize();
            }
          });
        }
      } else {
        els.gachaStage.className = 'blind-gacha-stage hidden';
        els.gachaStage.innerHTML = '';
      }
    }
    if (els.rewardVisual) {
      if (visualHtml) {
        els.rewardVisual.innerHTML = visualHtml;
        els.rewardVisual.classList.remove('hidden');
      } else {
        els.rewardVisual.innerHTML = '';
        els.rewardVisual.classList.add('hidden');
      }
    }
    if (els.rewardTitle) els.rewardTitle.textContent = title;
    if (els.rewardDesc) els.rewardDesc.textContent = desc;
    if (els.gachaSpinWrap) els.gachaSpinWrap.classList.toggle('hidden', !showSpin);
    if (els.btnNext) els.btnNext.classList.toggle('hidden', Boolean(showSpin));
    if (els.rewardCard) {
      els.rewardCard.classList.remove('hidden');
      try {
        els.rewardCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch {}
    }
  }

  function handleBlindSuccess(target, mySession) {
    const lesson = state.lesson;
    const wasMakeup = state.isCurrentMakeup;
    const makeupPrefix = wasMakeup ? '🎉 補考成功！' : '';
    window.FarmSound.success();
    renderMakeupBadges();

    if (state.mode === 'talent') {
      const res = window.FarmStorage.upgradeAnimalTalent(
        lesson.id,
        state.selectedUid,
        target.char,
        state.selectedFallbackAnimalId
      );
      if (res && res.target) {
        state.selectedUid = res.target.uid;
        state.selectedFallbackAnimalId = res.target.animalId;
      }
      renderModeHeader();
      const animalMeta = lesson.animals.find((a) => a.id === (res.target && res.target.animalId)) || lesson.animals[0];
      const tier = TALENT_TIERS[res.newLevel || 1];
      const badge = tier.acc || '✨';
      showRewardPanel({
        visualHtml: `<div style="width:96px;height:96px;margin:0 auto;position:relative;"><span style="position:absolute;top:-14px;right:-10px;font-size:2rem;">${badge}</span>${renderAnimalSVG(animalMeta.id, 'standing')}</div>`,
        title: `${makeupPrefix}${res.autoAdopted
          ? `🎪 召喚並訓練了【${animalMeta.name}】${tier.label}！`
          : `🎪【${animalMeta.name}】進化成 ${tier.label}！`}`,
        desc: `你在純空白格子寫出「${target.char}（${target.word}）」！${animalMeta.name}現在可在動物樂園裡展現這個可愛造型囉！`,
        showSpin: false
      });
      window.FarmSound.playVoiceClip('blind-talent-ok', '太厲害了！空白格盲寫完全正確，動物成功解鎖新才藝變身囉！');
      return;
    }

    if (state.mode === 'gacha') {
      window.FarmStorage.recordBlindCharMastered(lesson.id, target.char);
      state.gachaStars = Math.min(3, state.gachaStars + 1);
      state.gachaAwaitingSpin = state.gachaStars >= 3;
      if (els.clueWord) {
        els.clueWord.innerHTML = renderMaskedWordHtml(target.word, target.char, true);
      }
      renderModeHeader();
      if (window.FarmAppSync && typeof window.FarmAppSync.refreshHeader === 'function') {
        window.FarmAppSync.refreshHeader();
      }
      if (state.gachaStars < 3) {
        if (els.feedbackBar) {
          els.feedbackBar.className = 'blind-feedback-bar ok';
          els.feedbackBar.textContent = `${makeupPrefix}⭐ 盲寫「${target.char}」成功！點亮第 ${state.gachaStars} / 3 顆金星星！準備下一題…`;
        }
        window.FarmSound.playVoiceClip('blind-gacha-step', '寫得太棒了！點亮一顆金星星，繼續挑戰下一題！');
        state.autoTimer = setTimeout(() => {
          if (mySession !== state.sessionId || state.mode !== 'gacha') return;
          const nextPick = pickNextBlindChar(lesson, { avoidChar: target.char });
          state.hasAutoSpokenVisit = false;
          startCharBoard(nextPick, { autoSpeak: true });
        }, 1250);
      } else {
        state.gachaSpinning = false;
        state.gachaReadyAt = Date.now() + 450;
        showRewardPanel({
          visualHtml: '',
          gachaStageHtml: renderGachaMachineStageSvg(),
          title: `${makeupPrefix}🎊 集滿 3 顆金星星！快來轉黃金扭蛋機！`,
          desc: `最後一字「${target.char}（${target.word}）」也過關啦！按下下方大按鈕（或直接點扭蛋機旋鈕），轉出神秘大獎！`,
          showSpin: true
        });
        window.FarmSound.playVoiceClip('blind-gacha-win', '恭喜連續答對三題！快按下按鈕轉動黃金扭蛋機吧！');
      }
      return;
    }

    if (state.mode === 'balloon') {
      state.balloonCombo += 1;
      const favFeed = lesson.feeds && lesson.feeds.length
        ? lesson.feeds[Math.floor(Math.random() * lesson.feeds.length)]
        : { id: 'apple', emoji: '🍎', name: '甜蘋果' };
      const saveNow = window.FarmStorage.getLessonState(lesson.id);
      if (!state.nextBalloonGift || !state.nextBalloonRecipient) {
        pickNextBalloonDelivery(lesson, saveNow);
      }
      const gift = state.nextBalloonGift || BALLOON_GIFTS[0];
      const recipient = state.nextBalloonRecipient || { uid: null, animalId: 'rabbit', name: '小白兔' };
      const res = window.FarmStorage.recordBalloonDelivery(
        lesson.id,
        target.char,
        state.balloonCombo,
        favFeed.id,
        {
          id: gift.id,
          kind: gift.kind || 'decor',
          emoji: gift.emoji,
          name: gift.name,
          bonusHearts: gift.bonusHearts || 2,
          targetUid: recipient.uid || null,
          animalId: recipient.animalId || '',
          animalName: recipient.name || '農場動物'
        }
      );
      window.__PENDING_BALLOON_FLYOVER = {
        emoji: gift.emoji,
        name: gift.name,
        animalName: recipient.name
      };
      pickNextBalloonDelivery(lesson, res.lesson);
      renderModeHeader();
      if (window.FarmAppSync && typeof window.FarmAppSync.refreshHeader === 'function') {
        window.FarmAppSync.refreshHeader();
      }
      if (els.balloonCraft) {
        els.balloonCraft.classList.add('flying');
      }
      if (els.balloonDrop) {
        els.balloonDrop.textContent = gift.emoji;
        els.balloonDrop.classList.remove('hidden');
      }
      const isFoodDrop = (gift.kind || res.itemKind) === 'food';
      const whereHint = isFoodDrop
        ? '已收進「照顧動物區 → 🎈 熱氣球額外飼料區」，可自由挑選動物餵食（❤️+2）！'
        : '已收進「照顧動物區 → 🎀 動物裝飾櫃」，可自由幫動物戴上或取下換隻戴！';
      showRewardPanel({
        visualHtml: `🎈📦 ${gift.emoji}`,
        title: `${makeupPrefix}🎈 熱氣球空投成功！獲得「${gift.name}」！`,
        desc: `解開「${target.char}（${target.word}）」密碼：${gift.emoji} ${gift.name}${whereHint} ＋ 加贈 ${favFeed.emoji} ${favFeed.name} ×1！累計 🔥 ${state.balloonCombo} 連擊${res.isNewBest ? '（新紀錄！）' : ''}！`,
        showSpin: false
      });
      window.FarmSound.playVoiceClip('blind-balloon-ok', '密碼解開囉！熱氣球起飛把禮物送到動物樂園啦！');
    }
  }

  function spinGachaPrize() {
    if (!state.gachaAwaitingSpin || state.gachaSpinning || !state.lesson) return;
    if (Date.now() < state.gachaReadyAt) return;
    state.gachaAwaitingSpin = false;
    state.gachaSpinning = true;
    const mySession = state.sessionId;

    window.FarmSound.unlockVoice();
    window.FarmSound.strokeOk();
    if (els.gachaMachine) els.gachaMachine.classList.add('spinning');
    if (els.gachaSpinWrap) els.gachaSpinWrap.classList.add('hidden');
    if (els.gachaStage) {
      els.gachaStage.classList.remove('is-dropping', 'is-popped');
      els.gachaStage.classList.add('is-spinning');
    }
    if (els.rewardTitle) els.rewardTitle.textContent = '🎰 喀啦喀啦… 黃金扭蛋機轉動中！';
    if (els.rewardDesc) els.rewardDesc.textContent = '彩球滾動中，會轉出哪一顆幸運扭蛋呢？';

    const prize = GACHA_PRIZES[Math.floor(Math.random() * GACHA_PRIZES.length)];
    const feed1 = state.lesson.feeds[Math.floor(Math.random() * state.lesson.feeds.length)] || { id: 'carrot', emoji: '🥕', name: '紅蘿蔔' };
    const feed2 = state.lesson.feeds[Math.floor(Math.random() * state.lesson.feeds.length)] || { id: 'apple', emoji: '🍎', name: '甜蘋果' };

    [220, 440, 660].forEach((ms) => {
      setTimeout(() => {
        if (mySession !== state.sessionId || state.mode !== 'gacha') return;
        window.FarmSound.strokeOk();
      }, ms);
    });

    setTimeout(() => {
      if (mySession !== state.sessionId || state.mode !== 'gacha') return;
      if (els.gachaStage) {
        els.gachaStage.classList.remove('is-spinning');
        els.gachaStage.classList.add('is-dropping');
      }
      if (els.rewardTitle) els.rewardTitle.textContent = '✨ 扭蛋滾出來囉！打開看看是什麼大獎…';
      window.FarmSound.ding();
    }, 950);

    setTimeout(() => {
      if (mySession !== state.sessionId || state.mode !== 'gacha') return;
      state.gachaSpinning = false;
      if (els.gachaMachine) els.gachaMachine.classList.remove('spinning');
      window.FarmStorage.recordGachaWin(
        state.gradeId,
        state.lesson.id,
        prize.id,
        [{ feedId: feed1.id, amount: 1 }, { feedId: feed2.id, amount: 1 }]
      );
      state.gachaStars = 0;
      renderModeHeader();
      if (window.FarmAppSync && typeof window.FarmAppSync.refreshHeader === 'function') {
        window.FarmAppSync.refreshHeader();
      }
      window.FarmSound.success();
      showRewardPanel({
        visualHtml: `<div class="gacha-prize-pop">${prize.emoji}</div>`,
        gachaStageHtml: '',
        title: `🎉 轉出【${prize.rarity}・${prize.name}】！`,
        desc: `額外附贈飼料：${feed1.emoji} ${feed1.name} ×1 ＋ ${feed2.emoji} ${feed2.name} ×1（已收進背包）！`,
        showSpin: false
      });
    }, 1750);
  }

  function switchMode(newMode, opts = {}) {
    cacheEls();
    clearAutoTimer();
    state.mode = ['talent', 'gacha', 'balloon'].includes(newMode) ? newMode : 'talent';
    state.gachaAwaitingSpin = false;
    if (state.mode === 'gacha' && opts.resetStars !== false) {
      state.gachaStars = 0;
    }
    renderModeHeader();
    const introMap = {
      talent: { clip: 'blind-talent-start', text: '歡迎來到動物才藝變身秀！請聽詞語，在空白格子裡寫出正確的國字幫動物學才藝！' },
      gacha: { clip: 'blind-gacha-start', text: '黃金聽寫扭蛋機開張囉！連續在空白格子寫對三個國字，就能轉動扭蛋拿大獎！' },
      balloon: { clip: 'blind-balloon-start', text: '動物熱氣球快遞出發！在空白格子裡解開生字密碼，就能送禮物給動物並累積連勝喔！' }
    };
    const nextPick = pickNextBlindChar(state.lesson, { tickMakeup: false });
    startCharBoard(nextPick, { autoSpeak: false });
    const intro = introMap[state.mode];
    if (intro && nextPick && nextPick.charObj && !state.hasAutoSpokenVisit) {
      state.hasAutoSpokenVisit = true;
      window.FarmSound.playVoiceClip(intro.clip, intro.text, () => {
        if (!state.solvedThisChar && !state.isDemoLearning && state.targetChar && state.targetChar.char === nextPick.charObj.char && state.mode === newMode) {
          speakDictation(nextPick.charObj);
        }
      });
    }
  }

  function setLesson(gradeId, lesson) {
    state.gradeId = gradeId === 'g2' ? 'g2' : 'g4';
    state.lesson = lesson;
    state.selectedUid = null;
    state.selectedFallbackAnimalId = null;
    state.balloonCombo = 0;
    state.nextBalloonGift = null;
    state.nextBalloonRecipient = null;
    state.gachaStars = 0;
    switchMode(state.mode, { resetStars: true });
  }

  function open(mode, { gradeId, lesson, onReturnFarm, balloonRewardMode = 'any' }) {
    cacheEls();
    state.gradeId = gradeId === 'g2' ? 'g2' : 'g4';
    state.lesson = lesson;
    state.onReturnFarm = onReturnFarm;
    state.balloonRewardMode = ['decor', 'food', 'any'].includes(balloonRewardMode) ? balloonRewardMode : 'any';
    state.balloonCombo = 0;
    state.nextBalloonGift = null;
    state.nextBalloonRecipient = null;
    state.gachaStars = 0;
    state.gachaSpinning = false;
    state.hasAutoSpokenVisit = false;
    switchMode(mode, { resetStars: true });
  }

  function stop() {
    clearAutoTimer();
    cleanupBlindFreehand();
    state.sessionId += 1;
    if (state.writer) {
      try { state.writer.cancelQuiz(); } catch {}
      state.writer = null;
    }
  }

  function init() {
    cacheEls();
    if (els.btnBackFarm) {
      els.btnBackFarm.addEventListener('click', () => {
        stop();
        window.FarmSound.stopSpeak();
        if (typeof state.onReturnFarm === 'function') state.onReturnFarm('games');
      });
    }
    if (els.btnGoFarm) {
      els.btnGoFarm.addEventListener('click', () => {
        stop();
        window.FarmSound.stopSpeak();
        if (typeof state.onReturnFarm === 'function') state.onReturnFarm('care');
      });
    }
    els.switchPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        switchMode(btn.dataset.blindSwitch);
      });
    });
    if (els.btnSpeak) {
      els.btnSpeak.addEventListener('click', () => {
        speakDictation(state.targetChar, { userInitiated: true });
      });
    }
    if (els.btnClear) {
      els.btnClear.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        startCharBoard(state.targetChar, { autoSpeak: false, isMakeup: state.isCurrentMakeup });
      });
    }
    if (els.btnDontKnow) {
      els.btnDontKnow.addEventListener('click', enterDontKnowDemo);
    }
    if (els.btnReplayDemo) {
      els.btnReplayDemo.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        if (state.writer && typeof state.writer.animateCharacter === 'function') {
          state.writer.animateCharacter();
        }
      });
    }
    if (els.btnSkipMakeup) {
      els.btnSkipMakeup.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const curChar = state.targetChar ? state.targetChar.char : null;
        const nextPick = pickNextBlindChar(state.lesson, { avoidChar: curChar, tickMakeup: true });
        state.hasAutoSpokenVisit = false;
        startCharBoard(nextPick, { autoSpeak: true });
      });
    }
    if (els.btnSkip) {
      els.btnSkip.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const curChar = state.targetChar ? state.targetChar.char : null;
        if (state.isCurrentMakeup && curChar) {
          enqueueMakeupChar(state.lesson, curChar, 1);
        }
        const nextPick = pickNextBlindChar(state.lesson, { avoidChar: curChar, tickMakeup: true });
        state.hasAutoSpokenVisit = false;
        startCharBoard(nextPick, { autoSpeak: true });
      });
    }
    if (els.btnNext) {
      els.btnNext.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.strokeOk();
        const curChar = state.targetChar ? state.targetChar.char : null;
        const nextPick = pickNextBlindChar(state.lesson, { avoidChar: curChar, tickMakeup: true });
        state.hasAutoSpokenVisit = false;
        startCharBoard(nextPick, { autoSpeak: true });
      });
    }
    if (els.btnSpinGacha) {
      els.btnSpinGacha.addEventListener('click', spinGachaPrize);
    }
    if (els.gachaMachine) {
      els.gachaMachine.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        if (state.gachaAwaitingSpin) {
          spinGachaPrize();
        } else {
          window.FarmSound.ding();
          els.gachaMachine.classList.remove('spinning');
          void els.gachaMachine.offsetWidth;
          els.gachaMachine.classList.add('spinning');
          setTimeout(() => els.gachaMachine && els.gachaMachine.classList.remove('spinning'), 600);
          if (els.feedbackBar) {
            els.feedbackBar.className = 'blind-feedback-bar';
            els.feedbackBar.textContent = `🎰 還差 ${Math.max(1, 3 - state.gachaStars)} 顆金星星就能轉黃金扭蛋囉！先在下方空白格寫對生字集滿星星吧！`;
          }
        }
      });
    }
    if (els.balloonFilterBtns) {
      els.balloonFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          window.FarmSound.unlockVoice();
          window.FarmSound.strokeOk();
          const m = btn.dataset.balloonFilter;
          state.balloonRewardMode = ['decor', 'food', 'any'].includes(m) ? m : 'any';
          state.nextBalloonGift = null;
          renderModeHeader();
        });
      });
    }
    if (els.balloonCraft) {
      els.balloonCraft.addEventListener('click', () => {
        window.FarmSound.unlockVoice();
        window.FarmSound.ding();
        els.balloonCraft.classList.remove('bounce');
        void els.balloonCraft.offsetWidth;
        els.balloonCraft.classList.add('bounce');
        if (els.feedbackBar && !state.solvedThisChar) {
          els.feedbackBar.className = 'blind-feedback-bar';
          els.feedbackBar.textContent = '🎈 在下方空白格寫對生字解開密碼，熱氣球就會立刻起飛空投飼料到樂園喔！';
        }
      });
    }
  }

  function getDebugState() {
    const mQueue = getMakeupQueue(state.lesson);
    return {
      mode: state.mode,
      targetChar: state.targetChar ? state.targetChar.char : null,
      gachaStars: state.gachaStars,
      gachaAwaitingSpin: state.gachaAwaitingSpin,
      gachaSpinning: state.gachaSpinning,
      balloonRewardMode: state.balloonRewardMode,
      nextBalloonGift: state.nextBalloonGift,
      balloonCombo: state.balloonCombo,
      isDemoLearning: state.isDemoLearning,
      isCurrentMakeup: state.isCurrentMakeup,
      solvedThisChar: state.solvedThisChar,
      makeupQueue: mQueue.map((m) => ({ char: m.char, waitQuestions: m.waitQuestions }))
    };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  return {
    open,
    setLesson,
    stop,
    getDebugState,
    GACHA_PRIZES,
    BALLOON_GIFTS
  };
})();
