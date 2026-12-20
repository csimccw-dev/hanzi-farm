(() => {
  'use strict';

  const PROGRESS_KEY = 'hanzi_farm_moe_idiom_progress_v1';
  const ZHUYIN_ORDER = [
    'ㄅ', 'ㄆ', 'ㄇ', 'ㄈ', 'ㄉ', 'ㄊ', 'ㄋ', 'ㄌ',
    'ㄍ', 'ㄎ', 'ㄏ', 'ㄐ', 'ㄑ', 'ㄒ',
    'ㄓ', 'ㄔ', 'ㄕ', 'ㄖ', 'ㄗ', 'ㄘ', 'ㄙ',
    'ㄚ', 'ㄛ', 'ㄜ', 'ㄝ', 'ㄞ', 'ㄟ', 'ㄠ', 'ㄡ',
    'ㄢ', 'ㄣ', 'ㄤ', 'ㄥ', 'ㄦ', 'ㄧ', 'ㄨ', 'ㄩ'
  ];

  const state = {
    mainLoaded: false,
    extraLoaded: false,
    mainPromise: null,
    extraPromise: null,
    mainMeta: null,
    mainItems: [],
    extraItems: [],
    allItems: [],
    byWord: Object.create(null),
    allByWord: Object.create(null),
    byId: Object.create(null),
    mainIds: new Set(),
    byBopomofo: Object.create(null),
    allByBopomofo: Object.create(null),
    charIndex: Object.create(null),
    quizPool: [],
    quizPool4: [],
    quizPoolOther: [],
    recentWords: [],
    lastVariantKey: '',
    seenPairKeys: new Set(),
    reader: {
      scope: 'main',
      bopomofo: 'all',
      query: '',
      selectedWord: '',
      explicitWord: false,
      limit: 80,
      bookId: 'kangxuan-g4-s1',
      onChallenge: null
    }
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function shuffleArr(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function cleanQuizDef(rawText, idiom) {
    let t = String(rawText || '')
      .replace(/([。！？；])＆/g, '$1')
      .replace(/＆/g, '；')
      .replace(/「[^」]*」之「[^」]*」，典源作「[^」]*」。?/g, '')
      .replace(/「[^」]*」(?:通|義同)「[^」]*」。?/g, '')
      .replace(/語(?:或)?[本出][^。！？]*。?/g, '')
      .replace(/典[出源][^。！？]*。?/g, '')
      .replace(/[※＃△]|△「[^」]*」.*$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (idiom) {
      const esc = idiom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      t = t
        .replace(new RegExp(`後(?:亦)?用「${esc}」(?:比喻|形容|指|比擬)?`, 'g'), '')
        .replace(new RegExp(`「${esc}」(?:是)?(?:指|用來|用以|比喻|形容|比擬)?`, 'g'), '')
        .replace(new RegExp(esc, 'g'), '')
        .replace(/「」/g, '')
        .replace(/^[：:、，；。\s]+/, '')
        .trim();
    }
    t = t.replace(/([，；。]){2,}/g, '$1').replace(/^[，；。、\s]+/, '').trim();
    // Strip trailing dictionary sense tags like 貶義。/ 褒義。/ 義同...
    t = t.replace(/(?:^|[。；])\s*(?:褒義|貶義|中性|義同[^。]*)[。]?$/g, '').trim();
    return t.replace(/[。；，]+$/, '').trim();
  }

  function indexEntry(entry, isExtra) {
    const word = entry.w;
    if (!word) return;
    const b = entry.b || '';
    if (!isExtra) {
      state.byWord[word] = entry;
      state.allByWord[word] = entry;
      if (entry.id) {
        state.byId[String(entry.id)] = entry;
        state.mainIds.add(String(entry.id));
      }
      if (b) {
        if (!state.byBopomofo[b]) state.byBopomofo[b] = [];
        state.byBopomofo[b].push(entry);
        if (!state.allByBopomofo[b]) state.allByBopomofo[b] = [];
        state.allByBopomofo[b].push(entry);
      }
      if (cleanQuizDef(entry.u || entry.d, word).length >= 2 || (entry.d && entry.d.length >= 2)) {
        state.quizPool.push(entry);
        if (word.length === 4) {
          state.quizPool4.push(entry);
        } else {
          state.quizPoolOther.push(entry);
        }
        for (let i = 0; i < word.length; i += 1) {
          const ch = word[i];
          if (!state.charIndex[ch]) state.charIndex[ch] = [];
          state.charIndex[ch].push(entry);
        }
      }
    } else {
      if (!state.allByWord[word]) state.allByWord[word] = entry;
      if (entry.id && !state.byId[String(entry.id)]) state.byId[String(entry.id)] = entry;
      if (b) {
        if (!state.allByBopomofo[b]) state.allByBopomofo[b] = [];
        state.allByBopomofo[b].push(entry);
      }
    }
  }

  function loadMain() {
    if (state.mainLoaded) return Promise.resolve(state.mainItems);
    if (state.mainPromise) return state.mainPromise;
    state.mainPromise = fetch('./data/moe-idioms-main.json?v=124')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        state.mainMeta = data.meta || null;
        state.mainItems = Array.isArray(data.items) ? data.items : [];
        state.byWord = Object.create(null);
        state.allByWord = Object.create(null);
        state.byId = Object.create(null);
        state.mainIds = new Set();
        state.byBopomofo = Object.create(null);
        state.allByBopomofo = Object.create(null);
        state.charIndex = Object.create(null);
        state.quizPool = [];
        state.quizPool4 = [];
        state.quizPoolOther = [];
        state.mainItems.forEach((it) => indexEntry(it, false));
        state.allItems = state.mainItems.slice();
        state.mainLoaded = true;
        return state.mainItems;
      })
      .catch((err) => {
        state.mainPromise = null;
        throw err;
      });
    return state.mainPromise;
  }

  function loadExtra() {
    if (state.extraLoaded) return Promise.resolve(state.allItems);
    if (state.extraPromise) return state.extraPromise;
    state.extraPromise = Promise.all([
      loadMain(),
      fetch('./data/moe-idioms-extra.json?v=124').then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
    ])
      .then(([, data]) => {
        state.extraItems = Array.isArray(data.items) ? data.items : [];
        state.extraItems.forEach((it) => indexEntry(it, true));
        state.allItems = state.mainItems.concat(state.extraItems);
        state.extraLoaded = true;
        return state.allItems;
      })
      .catch((err) => {
        state.extraPromise = null;
        throw err;
      });
    return state.extraPromise;
  }

  function getProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          mastered: Array.isArray(parsed.mastered) ? parsed.mastered.map(String) : [],
          wrong: Array.isArray(parsed.wrong) ? parsed.wrong.map(String) : [],
          bopomofo: typeof parsed.bopomofo === 'string' && parsed.bopomofo ? parsed.bopomofo : 'all'
        };
      }
    } catch (_) {
      // Ignore storage error
    }
    return { mastered: [], wrong: [], bopomofo: 'all' };
  }

  function saveProgress(prog) {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({
        mastered: Array.isArray(prog.mastered) ? prog.mastered : [],
        wrong: Array.isArray(prog.wrong) ? prog.wrong : [],
        bopomofo: prog.bopomofo || 'all'
      }));
    } catch (_) {
      // Ignore quota error
    }
  }

  function recordWin(moeId, hadMistake) {
    const id = String(moeId || '');
    if (!id) return getProgress();
    const prog = getProgress();
    // Only record mastery toward the 1,664 main curriculum count for main entries
    const isMainEntry = !state.mainLoaded || state.mainIds.has(id);
    if (isMainEntry && !prog.mastered.includes(id)) prog.mastered.push(id);
    if (!hadMistake) {
      prog.wrong = prog.wrong.filter((x) => x !== id);
    } else if (isMainEntry && !prog.wrong.includes(id)) {
      prog.wrong.push(id);
    }
    saveProgress(prog);
    return prog;
  }

  function recordMistake(moeId) {
    const id = String(moeId || '');
    if (!id) return getProgress();
    if (state.mainLoaded && !state.mainIds.has(id)) return getProgress();
    const prog = getProgress();
    if (!prog.wrong.includes(id)) prog.wrong.push(id);
    saveProgress(prog);
    return prog;
  }

  function setBopomofo(b) {
    const prog = getProgress();
    prog.bopomofo = b || 'all';
    saveProgress(prog);
  }

  function getBopomofo() {
    return getProgress().bopomofo || 'all';
  }

  function getBopomofoList(scope = 'main') {
    const map = scope === 'all' ? state.allByBopomofo : state.byBopomofo;
    return ZHUYIN_ORDER
      .filter((b) => Array.isArray(map[b]) && map[b].length > 0)
      .map((b) => ({ b, count: map[b].length }));
  }

  function getEntry(word) {
    if (!word) return null;
    const w = String(word).trim();
    return state.allByWord[w] || state.byWord[w] || null;
  }

  function getCounts() {
    return {
      main: state.mainItems.length || 1664,
      extra: state.extraItems.length || 3825,
      total: (state.mainItems.length && state.extraItems.length)
        ? (state.mainItems.length + state.extraItems.length)
        : 5489,
      quizPool: state.quizPool.length
    };
  }

  function enrichItem(item) {
    if (!item || !item.idiom || !state.mainLoaded) return item;
    const entry = getEntry(item.idiom);
    if (!entry) return item;
    const fullOrigin = entry.st
      ? (entry.src ? `典源出處：${entry.src}。${entry.st}` : entry.st)
      : (item.origin || entry.d || '');
    return {
      ...item,
      moeId: item.moeId || entry.id,
      sourceTitle: item.sourceTitle || entry.src || '',
      usageCat: item.usageCat || entry.cat || '',
      fullOrigin,
      origin: (item.origin && item.origin.length >= (fullOrigin ? fullOrigin.length * 0.8 : 0))
        ? item.origin
        : (fullOrigin || item.origin),
      synonyms: (Array.isArray(item.synonyms) && item.synonyms.length) ? item.synonyms : (entry.syn || []),
      antonyms: (Array.isArray(item.antonyms) && item.antonyms.length) ? item.antonyms : (entry.ant || []),
      diffSame: item.diffSame || entry.diffS || '',
      diffDiff: item.diffDiff || entry.diffD || '',
      typoTip: item.typoTip || entry.typo || '',
      moeExamples: Array.isArray(entry.ex) ? entry.ex : [],
      zhuyinVariant: entry.zv || item.zhuyinVariant || '',
      pinyin: entry.p || item.pinyin || ''
    };
  }

  function normalizeWordList(val) {
    if (Array.isArray(val)) return val.map((x) => String(x || '').trim()).filter(Boolean);
    if (typeof val === 'string' && val.trim()) {
      return val.split(/[、,，\s]+/).map((x) => x.trim()).filter(Boolean);
    }
    return [];
  }

  function pickDistractors(entry, count = 3) {
    const forbidden = new Set([entry.w]);
    normalizeWordList(entry.syn).forEach((s) => forbidden.add(s));
    normalizeWordList(entry.ref).forEach((r) => forbidden.add(r));

    const is4 = entry.w.length === 4;
    const primaryPool = is4 ? state.quizPool4 : (state.quizPoolOther.length >= count + 2 ? state.quizPoolOther : state.quizPool);
    const picked = [];
    const seen = new Set(forbidden);

    // 1. Prefer distractors of matching length sharing a character with entry.w
    const charCandidates = [];
    for (let i = 0; i < entry.w.length; i += 1) {
      const list = state.charIndex[entry.w[i]] || [];
      list.forEach((cand) => {
        if (!seen.has(cand.w) && (!is4 || cand.w.length === 4)) charCandidates.push(cand);
      });
    }
    shuffleArr(charCandidates).forEach((cand) => {
      if (picked.length < 2 && !seen.has(cand.w)) {
        seen.add(cand.w);
        picked.push(cand.w);
      }
    });

    // 2. Prefer same initial bopomofo with matching length
    if (picked.length < count && entry.b && Array.isArray(state.byBopomofo[entry.b])) {
      const bopCands = shuffleArr(state.byBopomofo[entry.b].filter((c) => !seen.has(c.w) && (is4 ? c.w.length === 4 : c.w.length !== 4)));
      for (let i = 0; i < bopCands.length && picked.length < count; i += 1) {
        if (!seen.has(bopCands[i].w)) {
          seen.add(bopCands[i].w);
          picked.push(bopCands[i].w);
        }
      }
    }

    // 3. Fill remaining from primaryPool (then fallback full quizPool)
    let safety = 0;
    while (picked.length < count && primaryPool.length > count && safety < 100) {
      safety += 1;
      const cand = primaryPool[Math.floor(Math.random() * primaryPool.length)];
      if (cand && cand.w && !seen.has(cand.w)) {
        seen.add(cand.w);
        picked.push(cand.w);
      }
    }
    safety = 0;
    while (picked.length < count && state.quizPool.length > count && safety < 80) {
      safety += 1;
      const cand = state.quizPool[Math.floor(Math.random() * state.quizPool.length)];
      if (cand && cand.w && !seen.has(cand.w)) {
        seen.add(cand.w);
        picked.push(cand.w);
      }
    }
    return picked;
  }

  function cleanCategoryText(rawCat, idiom) {
    return cleanQuizDef(rawCat, idiom)
      .replace(/^用(?:在|於)/, '')
      .replace(/的(?:表述|表達)上$/, '')
      .replace(/[「」]/g, '')
      .trim();
  }

  function stripLeadVerb(txt) {
    return String(txt || '').replace(/^(?:用來|用以)?(?:比喻|形容|比擬|指|謂|說明|表示)+/, '').trim() || String(txt || '').trim();
  }

  function buildQuizItem(entry) {
    if (!entry || !entry.w) return null;
    const idiom = entry.w;
    const rawMeaning = entry.u || entry.d || '';
    const cleanDef = cleanQuizDef(rawMeaning, idiom) || cleanQuizDef(entry.d, idiom) || '符合題意描述的成語';
    const descPhrase = stripLeadVerb(cleanDef);
    const altDef = cleanQuizDef(entry.d, idiom);
    const altPhrase = stripLeadVerb(altDef);
    const distractors = pickDistractors(entry, 3);
    const options = shuffleArr([idiom, ...distractors]);
    const exList = Array.isArray(entry.ex) ? entry.ex.filter((e) => e && e.includes(idiom)) : [];
    const safeExample = exList[0] || `在日常生活中，我們可以用「${idiom}」來表達「${descPhrase}」。`;
    const blank = '（　　　　）';

    const baseQuestion = `「${cleanDef}」，請問這是指哪一個成語？`;
    const baseSpoken = `請聽釋義猜成語：${cleanDef}。請問這是指哪一個成語呢？`;

    const variants = [];
    const pushVariant = (v) => {
      if (!v || !v.question || v.question.includes(idiom)) return;
      if (v.spokenQuestion && v.spokenQuestion.includes(idiom)) {
        v.spokenQuestion = v.spokenQuestion.replace(new RegExp(idiom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '什麼');
      }
      if (!variants.some((prev) => prev.question === v.question)) {
        variants.push(v);
      }
    };

    pushVariant({
      key: 'origin',
      badge: '📖 成語釋義挑戰',
      question: baseQuestion,
      spokenQuestion: baseSpoken,
      exampleFull: safeExample,
      useOriginalClip: false
    });

    if (exList[0]) {
      pushVariant({
        key: 'cloze1',
        badge: '📝 情境例句填空 A',
        question: `例句填空：「${exList[0].replace(idiom, blank)}」請問括號中最適合填入哪一個成語？`,
        spokenQuestion: `請聽情境例句填空：${exList[0].replace(idiom, '什麼')}。請問括號裡最適合填入哪一個成語呢？`,
        exampleFull: exList[0],
        useOriginalClip: false
      });
    }

    if (exList[1]) {
      pushVariant({
        key: 'cloze2',
        badge: '📝 情境例句填空 B',
        question: `情境應用：「${exList[1].replace(idiom, blank)}」請問空格裡應該填入哪一個成語？`,
        spokenQuestion: `請聽情境應用填空：${exList[1].replace(idiom, '什麼')}。請問空格裡應該填入哪一個成語呢？`,
        exampleFull: exList[1],
        useOriginalClip: false
      });
    }

    if (exList[2]) {
      pushVariant({
        key: 'cloze3',
        badge: '📝 情境例句填空 C',
        question: `語句挑戰：「${exList[2].replace(idiom, blank)}」哪一個成語最適合放進括號中？`,
        spokenQuestion: `請聽語句挑戰：${exList[2].replace(idiom, '什麼')}。哪一個成語最適合放進括號中呢？`,
        exampleFull: exList[2],
        useOriginalClip: false
      });
    }

    if (Array.isArray(entry.syn) && entry.syn.length > 0) {
      const validSyns = entry.syn.filter((s) => s && s !== idiom && !options.includes(s)).slice(0, 3);
      if (validSyns.length > 0) {
        const synDisplay = validSyns.map((s) => `「${s}」`).join('、');
        const synSpoken = validSyns.join('、');
        pushVariant({
          key: 'synonym',
          badge: '🔁 近義成語聯想',
          question: `與${synDisplay}意思相近，用來形容「${descPhrase}」，是指哪一個成語？`,
          spokenQuestion: `與${synSpoken}意思相近，用來形容${descPhrase}，請問是指哪一個成語呢？`,
          exampleFull: exList[0] || safeExample,
          useOriginalClip: false
        });
      }
    }

    if (Array.isArray(entry.ant) && entry.ant.length > 0) {
      const antPick = entry.ant.find((a) => a && a !== idiom && !options.includes(a));
      if (antPick) {
        pushVariant({
          key: 'antonym',
          badge: '⚡ 反義對照挑戰',
          question: `與「${antPick}」意思相反，用來形容「${descPhrase}」，是指哪一個成語？`,
          spokenQuestion: `與${antPick}意思相反，用來形容${descPhrase}，請問是指哪一個成語呢？`,
          exampleFull: exList[1] || safeExample,
          useOriginalClip: false
        });
      }
    }

    if (entry.cat) {
      const catClean = cleanCategoryText(entry.cat, idiom);
      if (catClean && catClean.length >= 4 && !catClean.includes(idiom)) {
        pushVariant({
          key: 'usage_cat',
          badge: '🏷️ 寫作情境配對',
          question: `寫作運用：如果想表現「${catClean}」，用來表達「${descPhrase}」，最適合選用哪一個成語？`,
          spokenQuestion: `寫作運用：如果想表現${catClean}，用來表達${descPhrase}，最適合選用哪一個成語呢？`,
          exampleFull: exList[0] || safeExample,
          useOriginalClip: false
        });
      }
    }

    if (variants.length < 4 && entry.src && !entry.src.includes(idiom)) {
      pushVariant({
        key: 'origin_clue',
        badge: '📜 典源出處線索',
        question: `典故源自${entry.src}，用來形容「${descPhrase}」，是指哪一個成語？`,
        spokenQuestion: `典故源自${entry.src}，用來形容${descPhrase}，請問是指哪一個成語呢？`,
        exampleFull: safeExample,
        useOriginalClip: false
      });
    }

    if (variants.length < 3 && altPhrase && altPhrase !== descPhrase && altPhrase.length >= 6) {
      pushVariant({
        key: 'full_def',
        badge: '📖 本義延伸辨識',
        question: `依典故原義：「${altDef.slice(0, 56)}${altDef.length > 56 ? '…' : ''}」，這是哪一個成語？`,
        spokenQuestion: `依典故原義：${altDef.slice(0, 56)}，請問這是哪一個成語呢？`,
        exampleFull: safeExample,
        useOriginalClip: false
      });
    }

    if (variants.length < 3) {
      const firstCh = Array.from(idiom)[0] || '';
      const lastCh = Array.from(idiom)[Array.from(idiom).length - 1] || '';
      pushVariant({
        key: 'char_hint',
        badge: '🔤 字首字尾提示',
        question: `字形線索：以「${firstCh}」開頭、以「${lastCh}」結尾，用來表達「${cleanDef}」的成語是哪一個？`,
        spokenQuestion: `字形線索：以${firstCh}開頭、以${lastCh}結尾，用來表達${cleanDef}的成語是哪一個呢？`,
        exampleFull: safeExample,
        useOriginalClip: false
      });
    }

    const originText = entry.st
      ? (entry.src ? `典源出處：${entry.src}。${entry.st}` : entry.st)
      : (entry.d || cleanDef);

    return {
      id: `moe_dict_${entry.id}`,
      moeId: String(entry.id),
      isMoeDict: true,
      lesson: `成語題庫・${entry.b || '精選'} 音`,
      lessonNum: 0,
      char: idiom[0],
      idiom,
      zhuyin: entry.z || '',
      zhuyinVariant: entry.zv || '',
      pinyin: entry.p || '',
      question: (variants[0] && variants[0].question) || baseQuestion,
      spokenQuestion: (variants[0] && variants[0].spokenQuestion) || baseSpoken,
      options,
      origin: originText,
      fullOrigin: originText,
      meaning: rawMeaning || cleanDef,
      examples: exList.length ? exList : [safeExample],
      sourceTitle: entry.src || '',
      usageCat: entry.cat || '',
      synonyms: entry.syn || [],
      antonyms: entry.ant || [],
      diffSame: entry.diffS || '',
      diffDiff: entry.diffD || '',
      typoTip: entry.typo || '',
      spokenAnswer: `答對了！是${idiom}，意思是${cleanDef}。`,
      variants
    };
  }

  function auditAllQuizItems() {
    if (!state.mainLoaded) return { error: 'main not loaded' };
    let minVariants = 999;
    let totalVariants = 0;
    let under3Count = 0;
    let leakageCount = 0;
    const under3Samples = [];
    for (let i = 0; i < state.quizPool.length; i += 1) {
      const e = state.quizPool[i];
      const q = buildQuizItem(e);
      const vLen = q && Array.isArray(q.variants) ? q.variants.length : 0;
      totalVariants += vLen;
      if (vLen < minVariants) minVariants = vLen;
      if (vLen < 3) {
        under3Count += 1;
        if (under3Samples.length < 5) under3Samples.push({ w: e.w, vLen });
      }
      if (q && Array.isArray(q.variants)) {
        q.variants.forEach((v) => {
          if (v.question && v.question.includes(e.w)) leakageCount += 1;
        });
      }
    }
    const bgsyEntry = state.byWord['杯弓蛇影'];
    const bgsyQuiz = bgsyEntry ? buildQuizItem(bgsyEntry) : null;
    return {
      totalMain: state.mainItems.length,
      quizPoolCount: state.quizPool.length,
      minVariants,
      avgVariants: Number((totalVariants / Math.max(1, state.quizPool.length)).toFixed(2)),
      under3Count,
      under3Samples,
      leakageCount,
      sampleBgSy: bgsyQuiz ? {
        w: bgsyQuiz.idiom,
        variantCount: bgsyQuiz.variants.length,
        keys: bgsyQuiz.variants.map((v) => v.key)
      } : null
    };
  }

  function splitSentencesQuoteSafe(blk) {
    const out = [];
    let buf = '';
    let qDepth = 0;
    let pDepth = 0;
    const chars = Array.from(String(blk || ''));
    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      buf += ch;
      if (ch === '「' || ch === '『') qDepth += 1;
      else if (ch === '」' || ch === '』') qDepth = Math.max(0, qDepth - 1);
      else if (ch === '（' || ch === '(') pDepth += 1;
      else if (ch === '）' || ch === ')') pDepth = Math.max(0, pDepth - 1);

      const isTerm = ch === '。' || ch === '！' || ch === '？';
      if (isTerm && qDepth === 0 && pDepth === 0) {
        // Consume any closing quote/paren or consecutive punctuation immediately following
        while (i + 1 < chars.length && /[。！？；」』）》)]/.test(chars[i + 1])) {
          i += 1;
          buf += chars[i];
        }
        // Attach short comment right after a closing quote (e.g. "「...。」說的正是此事。")
        const rest = chars.slice(i + 1).join('');
        const shortTail = rest.match(/^[^「『。！？]{1,12}[。！？]/);
        if (buf.endsWith('」') || buf.endsWith('』')) {
          if (shortTail) {
            const tailLen = Array.from(shortTail[0]).length;
            buf += shortTail[0];
            i += tailLen;
          }
        }
        if (buf.trim()) out.push(buf.trim());
        buf = '';
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  }

  function splitStoryIntoPages(rawText) {
    const clean = String(rawText || '').replace(/\r\n?/g, '\n').trim();
    if (!clean) return [];
    const blocks = clean.split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const paras = [];
    blocks.forEach((blk) => {
      const sentences = splitSentencesQuoteSafe(blk);
      if (!sentences || sentences.length <= 2) {
        paras.push(blk);
        return;
      }
      let idx = 0;
      if (/^典源出處[：:]/.test(sentences[0]) && sentences.length > 2) {
        paras.push(sentences[0].trim());
        idx = 1;
      }
      let cur = '';
      let cnt = 0;
      for (; idx < sentences.length; idx += 1) {
        const s = sentences[idx].trim();
        if (!s) continue;
        if (cur && (cnt >= 2 || (cur.length + s.length > 98 && cur.length >= 42))) {
          paras.push(cur.trim());
          cur = s;
          cnt = 1;
        } else {
          cur += s;
          cnt += 1;
        }
      }
      if (cur.trim()) paras.push(cur.trim());
    });

    const pages = [];
    let curPage = [];
    let curChars = 0;
    paras.forEach((p) => {
      if (curPage.length > 0 && (curPage.length >= 2 || (curChars + p.length > 195 && curChars >= 85))) {
        pages.push(curPage);
        curPage = [p];
        curChars = p.length;
      } else {
        curPage.push(p);
        curChars += p.length;
      }
    });
    if (curPage.length > 0) pages.push(curPage);
    return pages;
  }

  function renderPaginatedStory(containerEl, rawText, renderHtmlFn) {
    if (!containerEl) return;
    const text = String(rawText || '').trim();
    const renderPara = typeof renderHtmlFn === 'function' ? renderHtmlFn : (s) => escapeHtml(s);
    const pages = splitStoryIntoPages(text);
    if (pages.length === 0) {
      containerEl.innerHTML = '';
      return;
    }
    if (pages.length === 1) {
      containerEl.innerHTML = `<div class="story-pages-body">${pages[0].map((p) => `<p class="story-para">${renderPara(p)}</p>`).join('')}</div>`;
      return;
    }

    let pageIdx = 0;
    let expandAll = false;
    const render = () => {
      const visibleParas = expandAll ? pages.flat() : (pages[pageIdx] || []);
      const bodyHtml = `<div class="story-pages-body">${visibleParas.map((p) => `<p class="story-para">${renderPara(p)}</p>`).join('')}</div>`;
      const pagerHtml = expandAll
        ? `<div class="story-pager-bar"><span class="story-page-info">共 ${pages.length} 頁（已展開）</span><button type="button" class="story-pager-btn is-toggle" data-story-act="toggle">📄 分頁閱讀</button></div>`
        : `<div class="story-pager-bar">` +
            `<button type="button" class="story-pager-btn" data-story-act="prev"${pageIdx <= 0 ? ' disabled' : ''}>◀ 上一頁</button>` +
            `<span class="story-page-info">第 ${pageIdx + 1} / ${pages.length} 頁</span>` +
            `<button type="button" class="story-pager-btn" data-story-act="next"${pageIdx >= pages.length - 1 ? ' disabled' : ''}>下一頁 ▶</button>` +
            `<button type="button" class="story-pager-btn is-toggle" data-story-act="toggle">📖 展開全部</button>` +
          `</div>`;
      containerEl.innerHTML = bodyHtml + pagerHtml;
      containerEl.querySelectorAll('.story-pager-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.storyAct;
          if (act === 'prev' && pageIdx > 0) pageIdx -= 1;
          else if (act === 'next' && pageIdx < pages.length - 1) pageIdx += 1;
          else if (act === 'toggle') expandAll = !expandAll;
          render();
        });
      });
    };
    render();
  }

  function pickNextMoeQuizItem(opts = {}) {
    if (!state.mainLoaded || state.quizPool.length === 0) return null;
    if (opts.forcedWord) {
      const forced = state.byWord[String(opts.forcedWord).trim()] || state.allByWord[String(opts.forcedWord).trim()];
      if (forced) {
        const qItem = buildQuizItem(forced);
        if (qItem && Array.isArray(qItem.variants) && qItem.variants.length > 0) {
          const unseen = qItem.variants.findIndex((v) => v.key !== state.lastVariantKey && !state.seenPairKeys.has(`${forced.id}::${v.key}`));
          const diffKey = qItem.variants.findIndex((v) => v.key !== state.lastVariantKey);
          const chosenIdx = unseen >= 0 ? unseen : (diffKey >= 0 ? diffKey : 0);
          qItem.preselectedVariantIndex = chosenIdx;
          const vk = qItem.variants[chosenIdx].key;
          state.seenPairKeys.add(`${forced.id}::${vk}`);
          state.lastVariantKey = vk;
          state.recentWords = [forced.w, ...state.recentWords.filter((w) => w !== forced.w)].slice(0, 6);
        }
        return qItem;
      }
    }

    const bop = opts.bopomofo || 'all';
    const prog = getProgress();
    const masteredSet = new Set(prog.mastered);
    const wrongSet = new Set(prog.wrong);

    let scoped = bop === 'all'
      ? state.quizPool
      : state.quizPool.filter((it) => it.b === bop);
    if (scoped.length === 0) scoped = state.quizPool;

    const cooldownWindow = scoped.length > 1 ? Math.min(6, scoped.length - 1) : 0;
    const recentSlice = new Set(state.recentWords.slice(0, cooldownWindow));

    const filterEligible = (pool) => {
      const nonRecent = pool.filter((it) => !recentSlice.has(it.w));
      return nonRecent.length > 0 ? nonRecent : pool;
    };

    let candidates = null;
    if (opts.reviewWrongOnly && wrongSet.size > 0) {
      const wrongPool = filterEligible(scoped.filter((it) => wrongSet.has(String(it.id))));
      if (wrongPool.length > 0) candidates = wrongPool;
    }

    if (!candidates) {
      const unmastered = filterEligible(scoped.filter((it) => !masteredSet.has(String(it.id))));
      candidates = unmastered.length > 0 ? unmastered : filterEligible(scoped);
    }

    // Prefer entries that still have unseen variant keys so every question type blends naturally across the deck
    const hasUnseenPair = (it) => !state.seenPairKeys.has(`${it.id}::origin`) || !state.seenPairKeys.has(`${it.id}::cloze1`) || !state.seenPairKeys.has(`${it.id}::synonym`);
    const freshPool = candidates.filter(hasUnseenPair);
    if (freshPool.length > 0) candidates = freshPool;

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const qItem = buildQuizItem(chosen);
    if (qItem && Array.isArray(qItem.variants) && qItem.variants.length > 0) {
      let pool = qItem.variants.map((v, idx) => ({ v, idx }))
        .filter(({ v }) => !state.seenPairKeys.has(`${chosen.id}::${v.key}`));
      if (pool.length === 0) {
        qItem.variants.forEach((v) => state.seenPairKeys.delete(`${chosen.id}::${v.key}`));
        pool = qItem.variants.map((v, idx) => ({ v, idx }));
      }
      const nonAdjacent = pool.filter(({ v }) => v.key !== state.lastVariantKey);
      const pickFrom = nonAdjacent.length > 0 ? nonAdjacent : pool;
      const picked = pickFrom[Math.floor(Math.random() * pickFrom.length)];
      qItem.preselectedVariantIndex = picked.idx;
      state.seenPairKeys.add(`${chosen.id}::${picked.v.key}`);
      state.lastVariantKey = picked.v.key;
      state.recentWords = [chosen.w, ...state.recentWords.filter((w) => w !== chosen.w)].slice(0, 6);
    }
    return qItem;
  }

  // ==================== MOE IDIOM E-BOOK READER MODAL ====================

  function rubyFormat(text) {
    if (window.ZhuyinRuby && typeof window.ZhuyinRuby.renderForBook === 'function') {
      return window.ZhuyinRuby.renderForBook(text, state.reader.bookId || 'kangxuan-g4-s1');
    }
    return escapeHtml(text);
  }

  function ensureReaderDom() {
    let overlay = document.getElementById('moe-dict-modal-overlay');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'moe-dict-modal-overlay';
    overlay.className = 'moe-dict-modal-overlay hidden';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '成語字典');
    overlay.innerHTML = `
      <div class="moe-dict-modal">
        <div class="moe-dict-header">
          <div class="moe-dict-title-group">
            <h2 class="moe-dict-title">📚 成語字典</h2>
            <span class="moe-dict-sub" id="moe-dict-count-label">常用成語題庫 1,664 條・皆含典故與考題</span>
          </div>
          <div class="moe-dict-header-actions">
            <button type="button" id="btn-moe-dict-close" class="moe-dict-close-btn" aria-label="關閉成語字典">✕</button>
          </div>
        </div>

        <div class="moe-dict-toolbar">
          <div class="moe-dict-scope-tabs" role="tablist">
            <button type="button" class="moe-dict-scope-btn active" data-moe-scope="main">⭐ 常用成語題庫（1,664 條）</button>
            <button type="button" class="moe-dict-scope-btn" data-moe-scope="all">📖 延伸查閱詞條（共 5,489 條）</button>
          </div>
          <div class="moe-dict-search-wrap">
            <input type="search" id="moe-dict-search-input" class="moe-dict-search-input" placeholder="搜尋成語、生字、釋義或典源（例如：畫蛇、詩經、守株）…" aria-label="搜尋成語">
          </div>
        </div>

        <div id="moe-dict-bopomofo-bar" class="moe-dict-bopomofo-bar" aria-label="注音檢索列"></div>

        <div class="moe-dict-layout">
          <div class="moe-dict-list-col">
            <div id="moe-dict-list" class="moe-dict-list"></div>
          </div>
          <div class="moe-dict-detail-col">
            <div id="moe-dict-detail" class="moe-dict-detail"></div>
          </div>
        </div>

        <div class="moe-dict-footer">
          <span>📚 成語字典・內建完整釋義、典故與例句</span>
          <span id="moe-dict-mastered-footer"></span>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const closeBtn = overlay.querySelector('#btn-moe-dict-close');
    if (closeBtn) closeBtn.addEventListener('click', closeReader);
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) closeReader();
    });

    const searchInput = overlay.querySelector('#moe-dict-search-input');
    if (searchInput) {
      let timer = null;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.reader.explicitWord = false;
          state.reader.query = searchInput.value.trim();
          state.reader.limit = 80;
          renderReaderContent();
        }, 120);
      });
    }

    overlay.querySelectorAll('.moe-dict-scope-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextScope = btn.dataset.moeScope || 'main';
        if (nextScope === state.reader.scope) return;
        state.reader.scope = nextScope;
        state.reader.limit = 80;
        overlay.querySelectorAll('.moe-dict-scope-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.moeScope === nextScope);
        });
        if (nextScope === 'all' && !state.extraLoaded) {
          const listEl = overlay.querySelector('#moe-dict-list');
          if (listEl) listEl.innerHTML = '<div class="moe-dict-empty">⏳ 正在載入完整成語字典資料…</div>';
          loadExtra().then(() => renderReaderContent());
        } else {
          renderReaderContent();
        }
      });
    });

    return overlay;
  }

  function closeReader() {
    if (window.FarmSound && typeof window.FarmSound.stopSpeak === 'function') {
      window.FarmSound.stopSpeak();
    }
    const overlay = document.getElementById('moe-dict-modal-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  function getFilteredReaderItems() {
    const base = state.reader.scope === 'all' ? state.allItems : state.mainItems;
    const bop = state.reader.bopomofo;
    const qRaw = String(state.reader.query || '').trim();
    const q = qRaw.toLowerCase();
    const matched = base.filter((it) => {
      if (bop !== 'all' && it.b !== bop) return false;
      if (!q) return true;
      return (
        (it.w && it.w.toLowerCase().includes(q)) ||
        (it.d && it.d.toLowerCase().includes(q)) ||
        (it.u && it.u.toLowerCase().includes(q)) ||
        (it.src && it.src.toLowerCase().includes(q)) ||
        (it.st && it.st.toLowerCase().includes(q))
      );
    });
    if (matched.length === 0 && qRaw && typeof window.lookupOptionMeaning === 'function') {
      const optHit = window.lookupOptionMeaning(qRaw);
      if (optHit && optHit.meaning) {
        return [{
          id: `opt_${optHit.word}`,
          w: optHit.word,
          z: optHit.zhuyin || '',
          d: optHit.meaning,
          u: optHit.meaning,
          ex: optHit.example ? [optHit.example] : [],
          b: optHit.zhuyin ? optHit.zhuyin[0] : '',
          isOptionFallback: true
        }];
      }
    }
    if (!q) return matched;
    const rank = (it) => {
      const w = (it.w || '').toLowerCase();
      if (w === q) return 0;
      if (w.startsWith(q)) return 1;
      if (w.includes(q)) return 2;
      if ((it.u || it.d || '').toLowerCase().includes(q)) return 3;
      return 4;
    };
    return matched.sort((a, b) => rank(a) - rank(b));
  }

  function renderReaderBopomofoBar(overlay) {
    const bar = overlay.querySelector('#moe-dict-bopomofo-bar');
    if (!bar) return;
    const list = getBopomofoList(state.reader.scope);
    const totalCount = (state.reader.scope === 'all' ? state.allItems.length : state.mainItems.length);
    const chips = [
      `<button type="button" class="moe-dict-bop-btn${state.reader.bopomofo === 'all' ? ' active' : ''}" data-bop="all">全部 (${totalCount})</button>`
    ];
    list.forEach(({ b, count }) => {
      chips.push(
        `<button type="button" class="moe-dict-bop-btn${state.reader.bopomofo === b ? ' active' : ''}" data-bop="${escapeHtml(b)}">${escapeHtml(b)} <small>${count}</small></button>`
      );
    });
    bar.innerHTML = chips.join('');
    bar.querySelectorAll('.moe-dict-bop-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reader.bopomofo = btn.dataset.bop || 'all';
        state.reader.limit = 80;
        renderReaderContent();
      });
    });
  }

  function renderReaderDetail(overlay, entry, masteredSet) {
    const detailEl = overlay.querySelector('#moe-dict-detail');
    if (!detailEl) return;
    if (!entry) {
      const msg = state.reader.explicitWord
        ? '詞典未收錄此詞條，請改查其他成語！'
        : '點選左側任一條成語，即可閱讀完整釋義、典源、典故與例句！';
      detailEl.innerHTML = `<div class="moe-dict-empty">${msg}</div>`;
      return;
    }
    const isMastered = masteredSet.has(String(entry.id));
    const isQuizReady = Boolean(!entry.isOptionFallback && (entry.u || entry.d));

    const headerWordHtml = (window.ZhuyinRuby && typeof window.ZhuyinRuby.renderExplicit === 'function')
      ? window.ZhuyinRuby.renderExplicit(entry.w, entry.z)
      : escapeHtml(entry.w);
    const extraPhoneticsHtml = (entry.zv || entry.p)
      ? `<div class="moe-dict-detail-phonetic">
          ${entry.zv ? `<span class="moe-dict-zy-var">又音：${escapeHtml(entry.zv)}</span>` : ''}
          ${entry.p ? `<span class="moe-dict-py-badge">${escapeHtml(entry.p)}</span>` : ''}
        </div>`
      : '';

    let html = `
      <div class="moe-dict-detail-head">
        <div class="moe-dict-detail-title-row">
          <h3 class="moe-dict-detail-word has-zy-ruby">${headerWordHtml}</h3>
          ${isMastered ? '<span class="moe-dict-mastered-tag">✅ 已收服</span>' : ''}
        </div>
        ${extraPhoneticsHtml}
        <div class="moe-dict-detail-actions">
          <button type="button" id="btn-moe-detail-speak" class="moe-dict-action-btn speak">🔊 朗讀釋義與典故</button>
          ${isQuizReady ? '<button type="button" id="btn-moe-detail-challenge" class="moe-dict-action-btn challenge">⚔️ 立即挑戰這條成語</button>' : ''}
        </div>
      </div>
    `;

      if (entry.u || entry.cat || entry.d) {
      const uClean = String(entry.u || '').trim();
      let dClean = String(entry.d || '').trim();
      if (uClean && dClean.startsWith(uClean)) {
        dClean = dClean.slice(uClean.length).replace(/^[\s，。、；：]+/, '').trim();
      }
      html += '<div class="moe-dict-section">';
      html += '<div class="moe-dict-sec-title">💡 釋義與用法</div>';
      if (entry.cat) {
        html += `<div class="moe-dict-cat-pill">${escapeHtml(entry.cat)}</div>`;
      }
      if (uClean) {
        html += `<p class="moe-dict-text"><strong>語義重點：</strong>${rubyFormat(uClean)}</p>`;
      }
      if (dClean && dClean !== uClean) {
        html += `<p class="moe-dict-text">${rubyFormat(dClean)}</p>`;
      }
      html += '</div>';
    }

    if (Array.isArray(entry.ex) && entry.ex.length > 0) {
      html += '<div class="moe-dict-section">';
      html += '<div class="moe-dict-sec-title">📝 實用例句</div>';
      html += '<ul class="moe-dict-ex-list">';
      entry.ex.forEach((ex) => {
        html += `<li>${rubyFormat(ex)}</li>`;
      });
      html += '</ul></div>';
    }

    if (entry.src || entry.st) {
      html += '<div class="moe-dict-section">';
      html += '<div class="moe-dict-sec-title">📖 典源與典故說明</div>';
      if (entry.src) {
        html += `<div class="moe-dict-src-pill">📜 典源出處：${escapeHtml(entry.src)}</div>`;
      }
      if (entry.st) {
        html += `<div class="moe-dict-text moe-dict-story-text" id="moe-dict-story-body"></div>`;
      }
      html += '</div>';
    }

    const synList = normalizeWordList(entry.syn);
    const antList = normalizeWordList(entry.ant);
    if (synList.length || antList.length) {
      html += '<div class="moe-dict-section">';
      html += '<div class="moe-dict-sec-title">🔁 近義／反義成語（點選可跳轉）</div>';
      if (synList.length) {
        html += '<div class="moe-dict-rel-row"><span class="moe-dict-rel-label">近義：</span>';
        synList.forEach((s) => {
          const exists = Boolean(getEntry(s));
          html += `<button type="button" class="moe-dict-rel-chip syn" data-jump-word="${escapeHtml(s)}"${exists ? '' : ' disabled'}>${escapeHtml(s)}</button>`;
        });
        html += '</div>';
      }
      if (antList.length) {
        html += '<div class="moe-dict-rel-row"><span class="moe-dict-rel-label">反義：</span>';
        antList.forEach((a) => {
          const exists = Boolean(getEntry(a));
          html += `<button type="button" class="moe-dict-rel-chip ant" data-jump-word="${escapeHtml(a)}"${exists ? '' : ' disabled'}>${escapeHtml(a)}</button>`;
        });
        html += '</div>';
      }
      html += '</div>';
    }

    if (entry.diffS || entry.diffD || entry.typo) {
      html += '<div class="moe-dict-section">';
      html += '<div class="moe-dict-sec-title">🔍 辨識與形音辨誤</div>';
      if (entry.diffS) html += `<p class="moe-dict-text"><strong>【同】：</strong>${escapeHtml(entry.diffS)}</p>`;
      if (entry.diffD) html += `<p class="moe-dict-text"><strong>【異】：</strong>${escapeHtml(entry.diffD)}</p>`;
      if (entry.typo) html += `<p class="moe-dict-text"><strong>【形音辨誤】：</strong>${escapeHtml(entry.typo)}</p>`;
      html += '</div>';
    }

    const refList = normalizeWordList(entry.ref);
    if (refList.length) {
      html += '<div class="moe-dict-section">';
      html += '<div class="moe-dict-sec-title">🔗 參考詞語</div>';
      html += '<div class="moe-dict-rel-row">';
      refList.forEach((r) => {
        const exists = Boolean(getEntry(r));
        html += `<button type="button" class="moe-dict-rel-chip ref" data-jump-word="${escapeHtml(r)}"${exists ? '' : ' disabled'}>${escapeHtml(r)}</button>`;
      });
      html += '</div></div>';
    }

    detailEl.innerHTML = html;

    const storyBodyEl = detailEl.querySelector('#moe-dict-story-body');
    if (storyBodyEl && entry.st) {
      renderPaginatedStory(storyBodyEl, entry.st, rubyFormat);
    }

    const speakBtn = detailEl.querySelector('#btn-moe-detail-speak');
    if (speakBtn) {
      speakBtn.addEventListener('click', () => {
        if (window.FarmSound && typeof window.FarmSound.speak === 'function') {
          window.FarmSound.unlockVoice();
          const spoken = `${entry.w}。${entry.u || entry.d || ''}。${entry.st || ''}`;
          window.FarmSound.speak(spoken, null, { userInitiated: true });
        }
      });
    }

    const challengeBtn = detailEl.querySelector('#btn-moe-detail-challenge');
    if (challengeBtn) {
      challengeBtn.addEventListener('click', () => {
        const target = entry;
        closeReader();
        if (typeof state.reader.onChallenge === 'function') {
          state.reader.onChallenge(target);
        }
      });
    }

    detailEl.querySelectorAll('[data-jump-word]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const w = chip.dataset.jumpWord;
        const found = getEntry(w);
        if (!found) return;
        // Clear active search & switch scope if target is in moeExtra so jump always succeeds
        state.reader.query = '';
        const searchInputEl = overlay.querySelector('#moe-dict-search-input');
        if (searchInputEl) searchInputEl.value = '';
        if (state.reader.bopomofo !== 'all' && found.b !== state.reader.bopomofo) {
          state.reader.bopomofo = 'all';
        }
        if (!state.byWord[found.w] && state.reader.scope !== 'all') {
          state.reader.scope = 'all';
          overlay.querySelectorAll('.moe-dict-scope-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.moeScope === 'all');
          });
        }
        state.reader.explicitWord = true;
        state.reader.selectedWord = found.w;
        renderReaderContent();
        const detailCol = overlay.querySelector('.moe-dict-detail-col');
        if (detailCol) detailCol.scrollTop = 0;
      });
    });
  }

  function renderReaderContent() {
    const overlay = ensureReaderDom();
    const prog = getProgress();
    const masteredSet = new Set(prog.mastered);
    renderReaderBopomofoBar(overlay);

    const filtered = getFilteredReaderItems();
    const listEl = overlay.querySelector('#moe-dict-list');
    const countEl = overlay.querySelector('#moe-dict-count-label');
    const footerEl = overlay.querySelector('#moe-dict-mastered-footer');
    if (countEl) {
      countEl.textContent = state.reader.scope === 'all'
        ? `目前顯示 ${filtered.length} 條（常用題庫 1,664 條＋延伸查閱 3,825 條，僅供查字）`
        : `目前顯示 ${filtered.length} 條（常用題庫 1,664 條・皆含典故與考題）`;
    }
    if (footerEl) {
      footerEl.textContent = `🏆 已挑戰掌握 ${prog.mastered.length} / ${state.mainItems.length || 1664} 條`;
    }

    const qLower = (state.reader.query || '').toLowerCase();
    const exactMatch = qLower ? filtered.find((x) => x.w && x.w.toLowerCase() === qLower) : null;
    let selectedEntry = exactMatch || (state.reader.selectedWord
      ? (filtered.find((x) => x.w === state.reader.selectedWord) || (state.reader.query ? null : getEntry(state.reader.selectedWord)))
      : null);
    if (exactMatch) state.reader.selectedWord = exactMatch.w;
    if (!selectedEntry && (state.reader.selectedWord || state.reader.query) && window.IDIOM_DATA) {
      const targetWord = String(state.reader.selectedWord || state.reader.query || '').trim();
      if (targetWord) {
        let fallbackFound = null;
        Object.values(window.IDIOM_DATA).some((arr) => {
          if (!Array.isArray(arr)) return false;
          const hit = arr.find((it) => it && it.idiom === targetWord);
          if (hit) { fallbackFound = hit; return true; }
          return false;
        });
        if (fallbackFound) {
          selectedEntry = {
            id: `local_${fallbackFound.idiom}`,
            w: fallbackFound.idiom,
            z: fallbackFound.zhuyin || '',
            d: fallbackFound.meaning || fallbackFound.origin || '',
            u: fallbackFound.meaning || '',
            s: fallbackFound.origin || '',
            e: fallbackFound.example ? [fallbackFound.example] : [],
            isOptionFallback: true
          };
        }
      }
    }
    if (!selectedEntry && !state.reader.explicitWord && filtered.length > 0) {
      selectedEntry = filtered[0];
      state.reader.selectedWord = selectedEntry.w;
    }

    if (listEl) {
      if (filtered.length === 0) {
        listEl.innerHTML = state.reader.scope === 'all'
          ? `<div class="moe-dict-empty">找不到符合「${escapeHtml(state.reader.query)}」的成語，試著縮短關鍵字或切換「全部」注音檢索喔！</div>`
          : `<div class="moe-dict-empty">常用題庫找不到符合「${escapeHtml(state.reader.query)}」的成語，試著切換上方「延伸查閱詞條」或更換關鍵字！</div>`;
      } else {
        const slice = filtered.slice(0, state.reader.limit);
        const cardsHtml = slice.map((it) => {
          const active = selectedEntry && selectedEntry.w === it.w;
          const mastered = masteredSet.has(String(it.id));
          const preview = cleanQuizDef(it.u || it.d || '', it.w) || it.d || '';
          return `
            <button type="button" class="moe-dict-item${active ? ' active' : ''}" data-word="${escapeHtml(it.w)}">
              <div class="moe-dict-item-top">
                <span class="moe-dict-item-word">${escapeHtml(it.w)}</span>
                ${mastered ? '<span class="moe-dict-item-done">✅</span>' : (it.b ? `<span class="moe-dict-item-bop">${escapeHtml(it.b)}</span>` : '')}
              </div>
              <div class="moe-dict-item-def">${escapeHtml(preview.slice(0, 38))}${preview.length > 38 ? '…' : ''}</div>
            </button>
          `;
        }).join('');
        const moreBtn = filtered.length > state.reader.limit
          ? `<button type="button" id="btn-moe-dict-more" class="moe-dict-more-btn">載入更多（還有 ${filtered.length - state.reader.limit} 條）</button>`
          : '';
        listEl.innerHTML = cardsHtml + moreBtn;

        listEl.querySelectorAll('.moe-dict-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.reader.explicitWord = false;
            state.reader.selectedWord = btn.dataset.word || '';
            const nextEntry = filtered.find((x) => x.w === state.reader.selectedWord) || getEntry(state.reader.selectedWord);
            listEl.querySelectorAll('.moe-dict-item').forEach((b) => b.classList.toggle('active', b === btn));
            renderReaderDetail(overlay, nextEntry, masteredSet);
          });
        });

        const loadMoreEl = listEl.querySelector('#btn-moe-dict-more');
        if (loadMoreEl) {
          loadMoreEl.addEventListener('click', () => {
            state.reader.limit += 80;
            renderReaderContent();
          });
        }
      }
    }

    renderReaderDetail(overlay, selectedEntry, masteredSet);
  }

  function openReader(opts = {}) {
    const overlay = ensureReaderDom();
    if (opts.bookId) state.reader.bookId = opts.bookId;
    if (typeof opts.onChallenge === 'function') state.reader.onChallenge = opts.onChallenge;
    if (typeof opts.query === 'string') {
      state.reader.query = opts.query;
      const inp = overlay.querySelector('#moe-dict-search-input');
      if (inp) inp.value = opts.query;
    } else if (opts.word) {
      state.reader.query = '';
      state.reader.bopomofo = 'all';
      const inp = overlay.querySelector('#moe-dict-search-input');
      if (inp) inp.value = '';
    }
    if (opts.bopomofo) state.reader.bopomofo = opts.bopomofo;
    if (opts.word) {
      state.reader.selectedWord = String(opts.word).trim();
      state.reader.explicitWord = true;
    } else {
      state.reader.explicitWord = false;
    }
    state.reader.limit = 80;
    overlay.classList.remove('hidden');

    const listEl = overlay.querySelector('#moe-dict-list');
    if (!state.mainLoaded) {
      if (listEl) listEl.innerHTML = '<div class="moe-dict-empty">⏳ 正在載入成語字典…</div>';
      loadMain().then(() => {
        if (opts.word && !getEntry(opts.word) && !state.extraLoaded) {
          state.reader.scope = 'all';
          overlay.querySelectorAll('.moe-dict-scope-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.moeScope === 'all');
          });
          return loadExtra();
        }
        return null;
      }).then(() => renderReaderContent());
    } else if (opts.word && !state.byWord[opts.word]) {
      state.reader.scope = 'all';
      overlay.querySelectorAll('.moe-dict-scope-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.moeScope === 'all');
      });
      if (!state.extraLoaded) {
        loadExtra().then(() => renderReaderContent());
      } else {
        renderReaderContent();
      }
    } else {
      renderReaderContent();
    }
    if (!state.extraLoaded) {
      loadExtra().then(() => {
        const ov = document.getElementById('moe-dict-modal-overlay');
        if (ov && !ov.classList.contains('hidden')) {
          renderReaderContent();
        }
      }).catch(() => {});
    }
  }

  window.MoeIdiomDict = {
    ZHUYIN_ORDER,
    loadMain,
    loadExtra,
    isMainLoaded: () => state.mainLoaded,
    isExtraLoaded: () => state.extraLoaded,
    getMainItems: () => state.mainItems,
    getAllItems: () => state.allItems,
    getEntry,
    getBopomofoList,
    getCounts,
    getProgress,
    recordWin,
    recordMistake,
    setBopomofo,
    getBopomofo,
    enrichItem,
    buildQuizItem,
    auditAllQuizItems,
    pickNextMoeQuizItem,
    renderPaginatedStory,
    openReader,
    closeReader
  };
})();
