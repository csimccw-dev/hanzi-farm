window.FarmSound = (() => {
  let ctx = null;
  let soundEnabled = true;
  let voiceEnabled = true;
  try {
    voiceEnabled = localStorage.getItem('hanzi_farm_voice_enabled') !== '0';
  } catch {
    voiceEnabled = true;
  }
  let bgmEnabled = true;
  try {
    bgmEnabled = localStorage.getItem('hanzi_farm_bgm_enabled') !== '0';
  } catch {
    bgmEnabled = true;
  }

  let activeSpeakToken = 0;
  let cachedVoices = [];
  let brokenVoiceNames = new Set();
  let remoteVoicesDisabled = false;
  let speechUnlocked = false;
  let voiceAudioPrimed = false;
  const activeUtterances = new Set();
  let lastSpeechDebug = null;
  let pendingGestureSpeak = null;
  let speakFallbackTimer = null;
  let speakStartWatchdog = null;
  let speakDeferTimer = null;
  let speakKeepAliveTimer = null;
  let mutedHintTimer = null;

  function showVoiceMutedHint() {
    if (typeof document === 'undefined') return;
    const toast = document.getElementById('network-toast');
    if (!toast) return;
    toast.textContent = '🔇 朗讀功能目前已關閉，點選上方「🔇 朗讀：關」即可重新開啟！';
    toast.className = 'network-toast ok';
    toast.classList.remove('hidden');
    if (mutedHintTimer) clearTimeout(mutedHintTimer);
    mutedHintTimer = setTimeout(() => {
      if (toast) toast.classList.add('hidden');
    }, 2400);
  }

  // Single reusable HTML5 Audio element so Android Chrome preserves autoplay across chained clips
  const voiceAudio = new Audio();
  voiceAudio.preload = 'auto';
  try { voiceAudio.referrerPolicy = 'no-referrer'; } catch {}

  // Dedicated seamless-looping BGM engine with auto-ducking & crossfade
  const BGM_TRACKS = {
    grade: './audio/bgm/bgm-grade.mp3?v=40',
    farm: './audio/bgm/bgm-farm.mp3?v=40',
    write: './audio/bgm/bgm-write.mp3?v=40',
    shop: './audio/bgm/bgm-shop.mp3?v=40',
    'alchemy-hub': './audio/bgm/bgm-alchemy-hub.mp3?v=40',
    pets: './audio/bgm/bgm-pets.mp3?v=40',
    idiom: './audio/bgm/bgm-idiom.mp3?v=40',
    potion: './audio/bgm/bgm-potion.mp3?v=40',
    ore: './audio/bgm/bgm-ore.mp3?v=40',
    fusion: './audio/bgm/bgm-fusion.mp3?v=40'
  };

  const bgmAudio = new Audio();
  bgmAudio.loop = true;
  bgmAudio.preload = 'auto';
  bgmAudio.addEventListener('error', () => {
    if (bgmEnabled && window.NetworkGuard && window.NetworkGuard.isOffline()) {
      window.NetworkGuard.showOfflineError('目前沒有網路連線，無法載入背景音樂！', { force: false });
    }
  });

  const BGM_NORMAL_VOL = 0.24;
  const BGM_DUCK_VOL = 0.06;

  let currentBgmKey = null;
  let isSpeechActive = false;
  let currentBgmVol = BGM_NORMAL_VOL;
  let bgmFadeRaf = null;
  let bgmSwapToken = 0;
  let isPageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
  let pausedByVisibility = false;

  function targetBgmVol() {
    return isSpeechActive ? BGM_DUCK_VOL : BGM_NORMAL_VOL;
  }

  function animateBgmVolume(targetVol, durationMs = 260, onDone = null) {
    if (bgmFadeRaf) {
      cancelAnimationFrame(bgmFadeRaf);
      bgmFadeRaf = null;
    }
    const startVol = currentBgmVol;
    if (Math.abs(startVol - targetVol) < 0.008 || durationMs <= 0) {
      currentBgmVol = targetVol;
      try { bgmAudio.volume = Math.max(0, Math.min(1, targetVol)); } catch {}
      if (typeof onDone === 'function') onDone();
      return;
    }
    const startTime = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - startTime) / durationMs);
      currentBgmVol = startVol + (targetVol - startVol) * p;
      try { bgmAudio.volume = Math.max(0, Math.min(1, currentBgmVol)); } catch {}
      if (p < 1) {
        bgmFadeRaf = requestAnimationFrame(step);
      } else {
        bgmFadeRaf = null;
        if (typeof onDone === 'function') onDone();
      }
    };
    bgmFadeRaf = requestAnimationFrame(step);
  }

  function refreshBgmDuck() {
    if (!bgmEnabled || !currentBgmKey || isPageHidden) return;
    animateBgmVolume(targetBgmVol(), isSpeechActive ? 140 : 420);
  }

  function tryStartBgmAudio() {
    if (!bgmEnabled || !currentBgmKey || isPageHidden) return;
    const desiredSrc = BGM_TRACKS[currentBgmKey];
    if (!desiredSrc) return;
    try {
      const targetUrl = new URL(desiredSrc, window.location.href).href;
      if (bgmAudio.src !== targetUrl) {
        bgmAudio.src = desiredSrc;
        bgmAudio.currentTime = 0;
      }
      bgmAudio.volume = Math.max(0, Math.min(1, targetBgmVol()));
      currentBgmVol = bgmAudio.volume;
      const p = bgmAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    } catch {
      // Ignore autoplay restriction until first user gesture
    }
  }

  function playBgm(trackKey) {
    if (!BGM_TRACKS[trackKey]) return;
    if (isPageHidden) {
      currentBgmKey = trackKey;
      try { bgmAudio.src = BGM_TRACKS[trackKey]; } catch {}
      pausedByVisibility = Boolean(bgmEnabled);
      return;
    }
    if (currentBgmKey === trackKey) {
      if (bgmEnabled && bgmAudio.paused) {
        tryStartBgmAudio();
      }
      return;
    }
    currentBgmKey = trackKey;
    bgmSwapToken += 1;
    if (!bgmEnabled) {
      try { bgmAudio.src = BGM_TRACKS[trackKey]; } catch {}
      return;
    }
    try {
      const targetUrl = new URL(BGM_TRACKS[trackKey], window.location.href).href;
      if (bgmAudio.src !== targetUrl) {
        bgmAudio.src = BGM_TRACKS[trackKey];
        bgmAudio.currentTime = 0;
      }
      currentBgmVol = Math.min(0.03, targetBgmVol());
      bgmAudio.volume = currentBgmVol;
      const p = bgmAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      animateBgmVolume(targetBgmVol(), 380);
    } catch {
      tryStartBgmAudio();
    }
  }

  function stopBgm() {
    bgmSwapToken += 1;
    pausedByVisibility = false;
    if (bgmFadeRaf) {
      cancelAnimationFrame(bgmFadeRaf);
      bgmFadeRaf = null;
    }
    try { bgmAudio.pause(); } catch {}
  }

  function toggleBgm() {
    bgmEnabled = !bgmEnabled;
    pausedByVisibility = false;
    try {
      localStorage.setItem('hanzi_farm_bgm_enabled', bgmEnabled ? '1' : '0');
    } catch {}
    if (bgmEnabled) {
      tryStartBgmAudio();
    } else {
      stopBgm();
    }
    return bgmEnabled;
  }

  function pauseForBackground() {
    isPageHidden = true;
    if (bgmEnabled && currentBgmKey && (!bgmAudio.paused || pausedByVisibility)) {
      pausedByVisibility = true;
    }
    bgmSwapToken += 1;
    if (bgmFadeRaf) {
      cancelAnimationFrame(bgmFadeRaf);
      bgmFadeRaf = null;
    }
    try { bgmAudio.pause(); } catch {}
    try { stopSpeak(); } catch {}
    if (ctx && ctx.state === 'running' && typeof ctx.suspend === 'function') {
      ctx.suspend().catch(() => {});
    }
  }

  function resumeFromBackground() {
    isPageHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    if (isPageHidden) return;
    if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      ctx.resume().catch(() => {});
    }
    if (typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined' && window.speechSynthesis.paused) {
      try { window.speechSynthesis.resume(); } catch {}
    }
    if (pausedByVisibility) {
      pausedByVisibility = false;
      if (bgmEnabled && currentBgmKey) {
        tryStartBgmAudio();
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseForBackground();
      } else {
        resumeFromBackground();
      }
    });
    document.addEventListener('freeze', pauseForBackground);
    document.addEventListener('resume', () => {
      if (!document.hidden) resumeFromBackground();
    });
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', pauseForBackground);
    window.addEventListener('pageshow', () => {
      if (typeof document === 'undefined' || !document.hidden) {
        resumeFromBackground();
      }
    });
  }

  function unlockGestureAudio() {
    getCtx();
    loadVoices();
    if (!voiceAudioPrimed && !voiceAudio.src) {
      voiceAudioPrimed = true;
      try { voiceAudio.load(); } catch {}
    }
    if (bgmEnabled && currentBgmKey && bgmAudio.paused && !isPageHidden) {
      tryStartBgmAudio();
    }
    if (typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined') {
      speechUnlocked = true;
      if (window.speechSynthesis.paused === true && typeof window.speechSynthesis.resume === 'function') {
        try { window.speechSynthesis.resume(); } catch {}
      }
    }
    if (pendingGestureSpeak) {
      const pending = pendingGestureSpeak;
      pendingGestureSpeak = null;
      speak(pending.text, pending.onEnd, pending.opts);
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', unlockGestureAudio, { passive: true });
    document.addEventListener('keydown', unlockGestureAudio, { passive: true });
  }

  function loadVoices() {
    if (typeof window.speechSynthesis === 'undefined') return [];
    try {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) {
        cachedVoices = list;
      }
    } catch {
      // Ignore
    }
    return cachedVoices;
  }

  if (typeof window.speechSynthesis !== 'undefined') {
    loadVoices();
    if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  function scoreTwVoice(v) {
    if (!v) return 0;
    const lang = String(v.lang || '');
    const name = String(v.name || '');
    if (brokenVoiceNames.has(name)) return 0;
    if (remoteVoicesDisabled && v.localService === false) return 0;

    const isTw = /zh[-_]?TW|cmn[-_]?Hant[-_]?TW/i.test(lang) || /Taiwan/i.test(name);
    if (isTw) {
      if (/曉臻|HsiaoChen/i.test(name)) return 120;
      if (/曉雨|HsiaoYu/i.test(name)) return 115;
      if (/雲哲|YunJhe/i.test(name)) return 105;
      if (/Natural|Neural|Online|Premium|Enhanced|Siri/i.test(name)) return 100;
      if (/Meijia|美佳/i.test(name)) return 92;
      if (/Google/i.test(name)) return 82;
      if (/Yating/i.test(name)) return 78;
      if (/Hanhan/i.test(name)) return 75;
      if (/Zhiwei/i.test(name)) return 70;
      return v.localService === false ? 80 : 65;
    }
    if (/zh[-_]?Hant/i.test(lang)) {
      return /Natural|Neural|Online/i.test(name) ? 85 : 60;
    }
    if (/zh/i.test(lang)) {
      return v.localService === false ? 25 : 10;
    }
    return 0;
  }

  function getRankedTwVoices() {
    const voices = loadVoices();
    const scored = [];
    for (let i = 0; i < voices.length; i += 1) {
      const sc = scoreTwVoice(voices[i]);
      if (sc > 0) {
        scored.push({ voice: voices[i], score: sc });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    const seen = new Set();
    const list = [];
    for (let i = 0; i < scored.length; i += 1) {
      const v = scored[i].voice;
      const key = `${v.name}__${v.lang}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(scored[i]);
      }
    }
    return list;
  }

  function pickBestTwVoice() {
    const ranked = getRankedTwVoices();
    return ranked.length > 0 ? ranked[0] : { voice: null, score: 0 };
  }

  const BOPOMOFO_CHAR_MAP = {
    'ㄅ': '波', 'ㄆ': '坡', 'ㄇ': '摸', 'ㄈ': '佛',
    'ㄉ': '得', 'ㄊ': '特', 'ㄋ': '呢', 'ㄌ': '勒',
    'ㄍ': '哥', 'ㄎ': '科', 'ㄏ': '喝',
    'ㄐ': '基', 'ㄑ': '欺', 'ㄒ': '希',
    'ㄓ': '知', 'ㄔ': '吃', 'ㄕ': '詩', 'ㄖ': '日',
    'ㄗ': '資', 'ㄘ': '雌', 'ㄙ': '思',
    'ㄧ': '衣', 'ㄨ': '烏', 'ㄩ': '迂',
    'ㄚ': '啊', 'ㄛ': '喔', 'ㄜ': '鵝', 'ㄝ': '耶',
    'ㄞ': '哀', 'ㄟ': '欸', 'ㄠ': '熬', 'ㄡ': '歐',
    'ㄢ': '安', 'ㄣ': '恩', 'ㄤ': '昂', 'ㄥ': '亨',
    'ㄦ': '兒'
  };

  const BOPOMOFO_SYLLABLE_MAP = {
    'ㄅㄚ': '巴', 'ㄇㄚ': '媽', 'ㄇㄚˊ': '麻', 'ㄇㄚˇ': '馬', 'ㄇㄚˋ': '罵', 'ㄌㄚˇ': '喇', 'ㄊㄨˋ': '兔', 'ㄏㄨㄚ': '花', 'ㄒㄧㄠˇ': '小', 'ㄉㄧˋ': '弟',
    'ㄆㄠˇ': '跑', 'ㄋㄧㄠˇ': '鳥', '˙ㄗ': '子', 'ㄉㄚˋ': '大', 'ㄒㄧㄤˋ': '象', 'ㄕㄡˇ': '手', 'ㄕㄡˋ': '瘦', 'ㄔˇ': '尺', 'ㄏㄨㄥˊ': '紅', 'ㄌㄨㄛˊ': '羅',
    'ㄗㄠˇ': '早', 'ㄕㄤˋ': '上', 'ㄙㄤˋ': '喪', 'ㄓㄠˇ': '找', 'ㄅㄞˊ': '白', 'ㄩㄣˊ': '雲', 'ㄧㄣˊ': '銀', 'ㄆㄞˊ': '排', 'ㄅㄞˇ': '百', 'ㄘㄤˋ': '藏',
    'ㄔㄤˋ': '唱', 'ㄍㄜ': '歌', 'ㄕㄨˋ': '樹', 'ㄆㄧㄥˊ': '平', 'ㄍㄨㄛˇ': '果', 'ㄆㄧㄣˊ': '貧', 'ㄅㄧㄥˊ': '冰', 'ㄎㄨㄛˇ': '闊', 'ㄒㄧ': '西', 'ㄍㄨㄚ': '瓜',
    'ㄎㄨㄚ': '誇', 'ㄑㄧ': '七', 'ㄍㄚ': '嘎', 'ㄏㄨˊ': '胡', 'ㄉㄧㄝˊ': '蝶', 'ㄈㄨˊ': '福', 'ㄊㄧㄝˊ': '鐵', 'ㄏㄨˇ': '虎', 'ㄌㄧˋ': '力', 'ㄌㄧˇ': '裡',
    'ㄩˊ': '魚', 'ㄗㄞˋ': '在', 'ㄕㄨㄟˇ': '水', 'ㄉㄨㄛˇ': '朵', 'ㄈㄚ': '發', 'ㄊㄨㄛˇ': '妥', 'ㄏㄚ': '哈', 'ㄔㄨㄟ': '吹', 'ㄆㄠˋ': '泡', 'ㄆㄠ˙': '泡',
    'ㄘㄨㄟ': '催', 'ㄅㄠˋ': '報', 'ㄔㄨㄥ': '沖', 'ㄙㄣ': '森', 'ㄌㄧㄣˊ': '林', 'ㄕㄣ': '身', 'ㄙㄥ': '僧', 'ㄌㄧㄥˊ': '零', 'ㄋㄧㄣˊ': '您', 'ㄙˋ': '四',
    'ㄕˊ': '十', 'ㄕˋ': '是', 'ㄙˊ': '詞', 'ㄈㄟ': '飛', 'ㄐㄧ': '機', 'ㄏㄨㄟ': '灰', 'ㄅㄟ': '杯', 'ㄎㄨㄞˋ': '快', 'ㄌㄜˋ': '樂', 'ㄩㄝˋ': '月',
    'ㄍㄨㄞˋ': '怪', 'ㄎㄨㄞˇ': '垮', 'ㄘㄠˇ': '草', 'ㄇㄟˊ': '梅', 'ㄔㄠˇ': '炒', 'ㄇㄟˇ': '美', 'ㄊㄞˋ': '太', 'ㄧㄤˊ': '羊', 'ㄧㄢˊ': '言', 'ㄉㄞˋ': '帶',
    'ㄧㄥˊ': '營', 'ㄦˇ': '耳', 'ㄦˊ': '兒', 'ㄦˋ': '二', 'ㄔㄨㄣ': '春', 'ㄈㄥ': '風', 'ㄈㄣ': '分', 'ㄘㄨㄣ': '村', 'ㄋㄞˇ': '奶', 'ㄋㄧㄡˊ': '牛',
    'ㄌㄢˊ': '藍', 'ㄆㄞ': '拍', 'ㄐㄧㄚ': '家', '˙ㄅㄚ': '吧', '˙ㄇㄚ': '嗎', '˙ㄇㄜ': '麼', '˙ㄇㄣ': '們', '˙ㄉㄜ': '的', '˙ㄋㄜ': '呢', '˙ㄌㄚ': '啦',
    '˙ㄌㄛ': '咯', '˙ㄌㄜ': '了', '˙ㄍㄜ': '個', '˙ㄓㄜ': '著', '˙ㄙ': '思', '˙ㄚ': '啊', '˙ㄛ': '喔', '˙ㄣ': '嗯', '˙ㄧㄚ': '呀', '˙ㄧㄝ': '吔',
    'ㄅㄚˋ': '爸', 'ㄅㄚˊ': '拔', 'ㄅㄚˇ': '把', 'ㄅㄛ': '波', 'ㄅㄛˋ': '播', 'ㄅㄛˊ': '脖', 'ㄅㄛˇ': '簸', 'ㄅㄞˋ': '拜', 'ㄅㄟˋ': '貝', 'ㄅㄟˇ': '北',
    'ㄅㄠ': '包', 'ㄅㄠˊ': '雹', 'ㄅㄠˇ': '保', 'ㄅㄢ': '班', 'ㄅㄢˋ': '半', 'ㄅㄢˇ': '板', 'ㄅㄣ': '奔', 'ㄅㄣˋ': '笨', 'ㄅㄣˇ': '本', 'ㄅㄤ': '幫',
    'ㄅㄤˋ': '棒', 'ㄅㄤˇ': '膀', 'ㄅㄥ': '崩', 'ㄅㄥˋ': '蹦', 'ㄅㄧ': '逼', 'ㄅㄧˋ': '壁', 'ㄅㄧˊ': '鼻', 'ㄅㄧˇ': '比', 'ㄅㄧㄝ': '憋', 'ㄅㄧㄝˋ': '彆',
    'ㄅㄧㄝˊ': '別', 'ㄅㄧㄝˇ': '癟', 'ㄅㄧㄠ': '彪', 'ㄅㄧㄠˇ': '表', 'ㄅㄧㄢ': '邊', 'ㄅㄧㄢˋ': '便', 'ㄅㄧㄢˇ': '扁', 'ㄅㄧㄣ': '彬', 'ㄅㄧㄣˋ': '臏', 'ㄅㄧㄥ': '冰',
    'ㄅㄧㄥˋ': '並', 'ㄅㄧㄥˇ': '餅', 'ㄅㄨˋ': '不', 'ㄅㄨˇ': '捕', 'ㄆㄚ': '啪', 'ㄆㄚˋ': '怕', 'ㄆㄚˊ': '爬', 'ㄆㄛ': '坡', 'ㄆㄛˋ': '迫', 'ㄆㄛˊ': '婆',
    'ㄆㄛˇ': '叵', 'ㄆㄞˋ': '派', 'ㄆㄟ': '胚', 'ㄆㄟˋ': '配', 'ㄆㄟˊ': '陪', 'ㄆㄠ': '拋', 'ㄆㄠˊ': '炮', 'ㄆㄡˇ': '剖', 'ㄆㄢ': '攀', 'ㄆㄢˋ': '判',
    'ㄆㄢˊ': '盤', 'ㄆㄣ': '噴', 'ㄆㄣˊ': '盆', 'ㄆㄤ': '乓', 'ㄆㄤˋ': '胖', 'ㄆㄤˊ': '旁', 'ㄆㄥ': '澎', 'ㄆㄥˋ': '碰', 'ㄆㄥˊ': '朋', 'ㄆㄥˇ': '捧',
    'ㄆㄧ': '丕', 'ㄆㄧˋ': '僻', 'ㄆㄧˊ': '皮', 'ㄆㄧˇ': '匹', 'ㄆㄧㄝ': '瞥', 'ㄆㄧㄝˇ': '丿', 'ㄆㄧㄠ': '飄', 'ㄆㄧㄠˋ': '漂', 'ㄆㄧㄠˊ': '瓢', 'ㄆㄧㄠˇ': '縹',
    'ㄆㄧㄢ': '偏', 'ㄆㄧㄢˋ': '片', 'ㄆㄧㄢˊ': '駢', 'ㄆㄧㄣ': '拼', 'ㄆㄧㄣˋ': '牝', 'ㄆㄧㄣˇ': '品', 'ㄆㄧㄥ': '乒', 'ㄆㄧㄥˋ': '聘', 'ㄆㄨ': '鋪', 'ㄆㄨˋ': '曝',
    'ㄆㄨˊ': '僕', 'ㄆㄨˇ': '圃', 'ㄇㄛ': '摸', 'ㄇㄛˋ': '漠', 'ㄇㄛˊ': '模', 'ㄇㄛˇ': '抹', 'ㄇㄞˋ': '賣', 'ㄇㄞˊ': '埋', 'ㄇㄞˇ': '買', 'ㄇㄟˋ': '妹',
    'ㄇㄠ': '貓', 'ㄇㄠˋ': '冒', 'ㄇㄠˊ': '毛', 'ㄇㄠˇ': '卯', 'ㄇㄡˊ': '牟', 'ㄇㄡˇ': '某', 'ㄇㄢˋ': '慢', 'ㄇㄢˊ': '瞞', 'ㄇㄢˇ': '滿', 'ㄇㄣˋ': '悶',
    'ㄇㄣˊ': '門', 'ㄇㄤˊ': '忙', 'ㄇㄤˇ': '莽', 'ㄇㄥˋ': '夢', 'ㄇㄥˊ': '檬', 'ㄇㄥˇ': '懵', 'ㄇㄧ': '咪', 'ㄇㄧˋ': '祕', 'ㄇㄧˊ': '迷', 'ㄇㄧˇ': '米',
    'ㄇㄧㄝ': '咩', 'ㄇㄧㄝˋ': '滅', 'ㄇㄧㄠ': '喵', 'ㄇㄧㄠˋ': '妙', 'ㄇㄧㄠˊ': '苗', 'ㄇㄧㄠˇ': '渺', 'ㄇㄧㄡˋ': '謬', 'ㄇㄧㄢˋ': '面', 'ㄇㄧㄢˊ': '棉', 'ㄇㄧㄢˇ': '免',
    'ㄇㄧㄣˊ': '旻', 'ㄇㄧㄣˇ': '憫', 'ㄇㄧㄥˋ': '命', 'ㄇㄧㄥˊ': '名', 'ㄇㄧㄥˇ': '酩', 'ㄇㄨˋ': '募', 'ㄇㄨˇ': '母', 'ㄈㄚˊ': '乏', 'ㄈㄚˇ': '法', 'ㄈㄛˊ': '佛',
    'ㄈㄟˋ': '費', 'ㄈㄟˊ': '淝', 'ㄈㄟˇ': '匪', 'ㄈㄡˇ': '否', 'ㄈㄢ': '番', 'ㄈㄢˋ': '飯', 'ㄈㄢˊ': '凡', 'ㄈㄢˇ': '反', 'ㄈㄣˋ': '份', 'ㄈㄣˊ': '墳',
    'ㄈㄣˇ': '粉', 'ㄈㄤ': '方', 'ㄈㄤˋ': '放', 'ㄈㄤˊ': '房', 'ㄈㄤˇ': '仿', 'ㄈㄥˋ': '俸', 'ㄈㄥˊ': '縫', 'ㄈㄨ': '夫', 'ㄈㄨˋ': '負', 'ㄈㄨˇ': '俯',
    'ㄉㄚ': '搭', 'ㄉㄚˊ': '答', 'ㄉㄚˇ': '打', 'ㄉㄜˊ': '得', 'ㄉㄞ': '呆', 'ㄉㄞˇ': '歹', 'ㄉㄠ': '刀', 'ㄉㄠˋ': '到', 'ㄉㄠˇ': '倒', 'ㄉㄡ': '都',
    'ㄉㄡˋ': '痘', 'ㄉㄡˇ': '抖', 'ㄉㄢ': '單', 'ㄉㄢˋ': '但', 'ㄉㄢˇ': '膽', 'ㄉㄤ': '當', 'ㄉㄤˋ': '盪', 'ㄉㄤˇ': '擋', 'ㄉㄥ': '燈', 'ㄉㄥˋ': '凳',
    'ㄉㄥˇ': '等', 'ㄉㄧ': '低', 'ㄉㄧˊ': '迪', 'ㄉㄧˇ': '底', 'ㄉㄧㄝ': '爹', 'ㄉㄧㄠ': '凋', 'ㄉㄧㄠˋ': '掉', 'ㄉㄧㄡ': '丟', 'ㄉㄧㄢ': '巔', 'ㄉㄧㄢˋ': '電',
    'ㄉㄧㄢˇ': '點', 'ㄉㄧㄥ': '丁', 'ㄉㄧㄥˋ': '定', 'ㄉㄧㄥˇ': '頂', 'ㄉㄨ': '嘟', 'ㄉㄨˋ': '肚', 'ㄉㄨˊ': '讀', 'ㄉㄨˇ': '堵', 'ㄉㄨㄛ': '多', 'ㄉㄨㄛˋ': '墮',
    'ㄉㄨㄛˊ': '奪', 'ㄉㄨㄟ': '堆', 'ㄉㄨㄟˋ': '對', 'ㄉㄨㄢ': '端', 'ㄉㄨㄢˋ': '段', 'ㄉㄨㄢˇ': '短', 'ㄉㄨㄣ': '墩', 'ㄉㄨㄣˋ': '噸', 'ㄉㄨㄣˇ': '盹', 'ㄉㄨㄥ': '冬',
    'ㄉㄨㄥˋ': '洞', 'ㄉㄨㄥˇ': '懂', 'ㄊㄚ': '他', 'ㄊㄚˋ': '踏', 'ㄊㄚˇ': '塔', 'ㄊㄜˋ': '特', 'ㄊㄞ': '胎', 'ㄊㄞˊ': '台', 'ㄊㄠ': '掏', 'ㄊㄠˋ': '套',
    'ㄊㄠˊ': '桃', 'ㄊㄠˇ': '討', 'ㄊㄡ': '偷', 'ㄊㄡˋ': '透', 'ㄊㄡˊ': '頭', 'ㄊㄢ': '貪', 'ㄊㄢˋ': '探', 'ㄊㄢˊ': '彈', 'ㄊㄢˇ': '毯', 'ㄊㄤ': '湯',
    'ㄊㄤˋ': '燙', 'ㄊㄤˊ': '塘', 'ㄊㄤˇ': '躺', 'ㄊㄥˊ': '疼', 'ㄊㄧ': '梯', 'ㄊㄧˋ': '嚏', 'ㄊㄧˊ': '題', 'ㄊㄧˇ': '體', 'ㄊㄧㄝ': '貼', 'ㄊㄧㄝˇ': '帖',
    'ㄊㄧㄠˋ': '跳', 'ㄊㄧㄠˊ': '條', 'ㄊㄧㄠˇ': '挑', 'ㄊㄧㄢ': '天', 'ㄊㄧㄢˊ': '田', 'ㄊㄧㄢˇ': '殄', 'ㄊㄧㄥ': '聽', 'ㄊㄧㄥˊ': '亭', 'ㄊㄧㄥˇ': '挺', 'ㄊㄨ': '禿',
    'ㄊㄨˊ': '突', 'ㄊㄨˇ': '土', 'ㄊㄨㄛ': '託', 'ㄊㄨㄛˋ': '唾', 'ㄊㄨㄛˊ': '陀', 'ㄊㄨㄟ': '推', 'ㄊㄨㄟˋ': '退', 'ㄊㄨㄟˊ': '頹', 'ㄊㄨㄟˇ': '腿', 'ㄊㄨㄢ': '湍',
    'ㄊㄨㄢˊ': '團', 'ㄊㄨㄣ': '吞', 'ㄊㄨㄣˋ': '褪', 'ㄊㄨㄣˊ': '臀', 'ㄊㄨㄥ': '通', 'ㄊㄨㄥˋ': '慟', 'ㄊㄨㄥˊ': '同', 'ㄊㄨㄥˇ': '桶', 'ㄋㄚˋ': '那', 'ㄋㄚˊ': '拿',
    'ㄋㄚˇ': '哪', 'ㄋㄞˋ': '奈', 'ㄋㄟˋ': '內', 'ㄋㄟˇ': '餒', 'ㄋㄠˋ': '鬧', 'ㄋㄠˊ': '撓', 'ㄋㄠˇ': '腦', 'ㄋㄢ': '囡', 'ㄋㄢˊ': '男', 'ㄋㄢˇ': '赧',
    'ㄋㄣˋ': '嫩', 'ㄋㄤˊ': '囊', 'ㄋㄥˊ': '能', 'ㄋㄧˋ': '匿', 'ㄋㄧˊ': '泥', 'ㄋㄧˇ': '你', 'ㄋㄧㄝ': '捏', 'ㄋㄧㄝˋ': '涅', 'ㄋㄧㄠˋ': '尿', 'ㄋㄧㄡ': '妞',
    'ㄋㄧㄡˇ': '扭', 'ㄋㄧㄢˋ': '念', 'ㄋㄧㄢˊ': '年', 'ㄋㄧㄢˇ': '碾', 'ㄋㄧㄤˋ': '釀', 'ㄋㄧㄤˊ': '娘', 'ㄋㄧㄥˋ': '佞', 'ㄋㄧㄥˊ': '凝', 'ㄋㄨˋ': '怒', 'ㄋㄨˊ': '奴',
    'ㄋㄨˇ': '努', 'ㄋㄨㄛˋ': '懦', 'ㄋㄨㄛˊ': '挪', 'ㄋㄨㄢˇ': '暖', 'ㄋㄨㄥˋ': '弄', 'ㄋㄨㄥˊ': '農', 'ㄋㄩˇ': '女', 'ㄋㄩㄝˋ': '瘧', 'ㄌㄚ': '拉', 'ㄌㄚˋ': '剌',
    'ㄌㄚˊ': '邋', 'ㄌㄞˋ': '睞', 'ㄌㄞˊ': '來', 'ㄌㄟˋ': '淚', 'ㄌㄟˊ': '雷', 'ㄌㄟˇ': '累', 'ㄌㄠ': '撈', 'ㄌㄠˋ': '澇', 'ㄌㄠˊ': '勞', 'ㄌㄠˇ': '老',
    'ㄌㄡˋ': '漏', 'ㄌㄡˊ': '婁', 'ㄌㄡˇ': '摟', 'ㄌㄢˋ': '濫', 'ㄌㄢˇ': '懶', 'ㄌㄤˋ': '浪', 'ㄌㄤˊ': '狼', 'ㄌㄤˇ': '塱', 'ㄌㄥˋ': '愣', 'ㄌㄥˊ': '楞',
    'ㄌㄥˇ': '冷', 'ㄌㄧˊ': '梨', 'ㄌㄧㄝˋ': '裂', 'ㄌㄧㄝˇ': '咧', 'ㄌㄧㄠˋ': '料', 'ㄌㄧㄠˊ': '僚', 'ㄌㄧㄡ': '溜', 'ㄌㄧㄡˋ': '六', 'ㄌㄧㄡˊ': '流', 'ㄌㄧㄡˇ': '柳',
    'ㄌㄧㄢˋ': '練', 'ㄌㄧㄢˊ': '連', 'ㄌㄧㄢˇ': '臉', 'ㄌㄧㄣˋ': '吝', 'ㄌㄧㄣˇ': '凜', 'ㄌㄧㄤˋ': '亮', 'ㄌㄧㄤˊ': '良', 'ㄌㄧㄤˇ': '兩', 'ㄌㄧㄥ': '拎', 'ㄌㄧㄥˋ': '令',
    'ㄌㄧㄥˇ': '領', 'ㄌㄨ': '嚕', 'ㄌㄨˋ': '鹿', 'ㄌㄨˊ': '廬', 'ㄌㄨˇ': '櫓', 'ㄌㄨㄛˋ': '絡', 'ㄌㄨㄛˇ': '裸', 'ㄌㄨㄢˋ': '亂', 'ㄌㄨㄢˊ': '巒', 'ㄌㄨㄢˇ': '卵',
    'ㄌㄨㄣ': '掄', 'ㄌㄨㄣˋ': '論', 'ㄌㄨㄣˊ': '輪', 'ㄌㄨㄥˊ': '嚨', 'ㄌㄨㄥˇ': '攏', 'ㄌㄩˋ': '綠', 'ㄌㄩˊ': '閭', 'ㄌㄩˇ': '旅', 'ㄌㄩㄝˋ': '掠', 'ㄍㄚˋ': '尬',
    'ㄍㄚˊ': '軋', 'ㄍㄜˋ': '各', 'ㄍㄜˊ': '格', 'ㄍㄞ': '該', 'ㄍㄞˋ': '丐', 'ㄍㄞˇ': '改', 'ㄍㄟˇ': '給', 'ㄍㄠ': '高', 'ㄍㄠˋ': '告', 'ㄍㄠˇ': '搞',
    'ㄍㄡ': '勾', 'ㄍㄡˋ': '夠', 'ㄍㄡˇ': '狗', 'ㄍㄢ': '乾', 'ㄍㄢˋ': '幹', 'ㄍㄢˇ': '敢', 'ㄍㄣ': '根', 'ㄍㄣˋ': '艮', 'ㄍㄣˊ': '哏', 'ㄍㄤ': '缸',
    'ㄍㄤˋ': '槓', 'ㄍㄤˇ': '港', 'ㄍㄥ': '耕', 'ㄍㄥˋ': '更', 'ㄍㄥˇ': '耿', 'ㄍㄨ': '呱', 'ㄍㄨˋ': '固', 'ㄍㄨˇ': '古', 'ㄍㄨㄚˋ': '掛', 'ㄍㄨㄚˇ': '寡',
    'ㄍㄨㄛ': '鍋', 'ㄍㄨㄛˋ': '過', 'ㄍㄨㄛˊ': '國', 'ㄍㄨㄞ': '乖', 'ㄍㄨㄞˇ': '枴', 'ㄍㄨㄟ': '圭', 'ㄍㄨㄟˋ': '桂', 'ㄍㄨㄟˇ': '晷', 'ㄍㄨㄢ': '觀', 'ㄍㄨㄢˋ': '慣',
    'ㄍㄨㄢˇ': '管', 'ㄍㄨㄣˋ': '棍', 'ㄍㄨㄣˇ': '丨', 'ㄍㄨㄤ': '光', 'ㄍㄨㄤˋ': '逛', 'ㄍㄨㄤˇ': '廣', 'ㄍㄨㄥ': '工', 'ㄍㄨㄥˋ': '共', 'ㄍㄨㄥˇ': '廾', 'ㄎㄚ': '咖',
    'ㄎㄚˇ': '卡', 'ㄎㄜ': '科', 'ㄎㄜˋ': '克', 'ㄎㄜˊ': '咳', 'ㄎㄜˇ': '可', 'ㄎㄞ': '開', 'ㄎㄞˋ': '愾', 'ㄎㄞˇ': '凱', 'ㄎㄠˋ': '靠', 'ㄎㄠˇ': '拷',
    'ㄎㄡ': '摳', 'ㄎㄡˋ': '叩', 'ㄎㄡˇ': '口', 'ㄎㄢ': '刊', 'ㄎㄢˋ': '看', 'ㄎㄢˇ': '砍', 'ㄎㄣˇ': '啃', 'ㄎㄤ': '康', 'ㄎㄤˋ': '亢', 'ㄎㄥ': '坑',
    'ㄎㄨ': '枯', 'ㄎㄨˋ': '庫', 'ㄎㄨˇ': '苦', 'ㄎㄨㄚˋ': '跨', 'ㄎㄨㄚˇ': '垮', 'ㄎㄨㄛˋ': '廓', 'ㄎㄨㄟ': '盔', 'ㄎㄨㄟˋ': '匱', 'ㄎㄨㄟˊ': '葵', 'ㄎㄨㄟˇ': '傀',
    'ㄎㄨㄢ': '寬', 'ㄎㄨㄢˇ': '款', 'ㄎㄨㄣ': '坤', 'ㄎㄨㄣˋ': '困', 'ㄎㄨㄣˇ': '捆', 'ㄎㄨㄤ': '匡', 'ㄎㄨㄤˋ': '曠', 'ㄎㄨㄤˊ': '狂', 'ㄎㄨㄥ': '空', 'ㄎㄨㄥˋ': '控',
    'ㄎㄨㄥˇ': '孔', 'ㄏㄜ': '呵', 'ㄏㄜˋ': '賀', 'ㄏㄜˊ': '合', 'ㄏㄞ': '嗨', 'ㄏㄞˋ': '害', 'ㄏㄞˊ': '孩', 'ㄏㄞˇ': '海', 'ㄏㄟ': '黑', 'ㄏㄠ': '蒿',
    'ㄏㄠˋ': '浩', 'ㄏㄠˊ': '嚎', 'ㄏㄠˇ': '好', 'ㄏㄡˋ': '後', 'ㄏㄡˊ': '猴', 'ㄏㄡˇ': '吼', 'ㄏㄢ': '酣', 'ㄏㄢˋ': '汗', 'ㄏㄢˊ': '寒', 'ㄏㄢˇ': '喊',
    'ㄏㄣˋ': '恨', 'ㄏㄣˊ': '痕', 'ㄏㄣˇ': '很', 'ㄏㄤˋ': '沆', 'ㄏㄤˊ': '航', 'ㄏㄥ': '哼', 'ㄏㄥˊ': '橫', 'ㄏㄨ': '呼', 'ㄏㄨˋ': '互', 'ㄏㄨㄚˋ': '化',
    'ㄏㄨㄚˊ': '划', 'ㄏㄨㄛ': '豁', 'ㄏㄨㄛˋ': '或', 'ㄏㄨㄛˊ': '活', 'ㄏㄨㄛˇ': '火', 'ㄏㄨㄞˋ': '壞', 'ㄏㄨㄞˊ': '徊', 'ㄏㄨㄟˋ': '會', 'ㄏㄨㄟˊ': '回', 'ㄏㄨㄟˇ': '悔',
    'ㄏㄨㄢ': '歡', 'ㄏㄨㄢˋ': '換', 'ㄏㄨㄢˊ': '桓', 'ㄏㄨㄢˇ': '緩', 'ㄏㄨㄣ': '昏', 'ㄏㄨㄣˋ': '混', 'ㄏㄨㄣˊ': '渾', 'ㄏㄨㄤ': '慌', 'ㄏㄨㄤˋ': '晃', 'ㄏㄨㄤˊ': '皇',
    'ㄏㄨㄤˇ': '恍', 'ㄏㄨㄥ': '哄', 'ㄏㄨㄥˋ': '鬨', 'ㄐㄧˋ': '季', 'ㄐㄧˊ': '及', 'ㄐㄧˇ': '己', 'ㄐㄧㄚˋ': '價', 'ㄐㄧㄚˊ': '夾', 'ㄐㄧㄚˇ': '甲', 'ㄐㄧㄝ': '接',
    'ㄐㄧㄝˋ': '介', 'ㄐㄧㄝˊ': '結', 'ㄐㄧㄝˇ': '姐', 'ㄐㄧㄠ': '交', 'ㄐㄧㄠˋ': '叫', 'ㄐㄧㄠˊ': '嚼', 'ㄐㄧㄠˇ': '角', 'ㄐㄧㄡ': '啾', 'ㄐㄧㄡˋ': '救', 'ㄐㄧㄡˇ': '久',
    'ㄐㄧㄢ': '尖', 'ㄐㄧㄢˋ': '件', 'ㄐㄧㄢˇ': '減', 'ㄐㄧㄣ': '今', 'ㄐㄧㄣˋ': '近', 'ㄐㄧㄣˇ': '緊', 'ㄐㄧㄤ': '將', 'ㄐㄧㄤˋ': '匠', 'ㄐㄧㄤˇ': '講', 'ㄐㄧㄥ': '晶',
    'ㄐㄧㄥˋ': '淨', 'ㄐㄧㄥˇ': '井', 'ㄐㄩ': '居', 'ㄐㄩˋ': '句', 'ㄐㄩˊ': '侷', 'ㄐㄩˇ': '咀', 'ㄐㄩㄝ': '撅', 'ㄐㄩㄝˊ': '決', 'ㄐㄩㄢ': '娟', 'ㄐㄩㄢˋ': '倦',
    'ㄐㄩㄢˇ': '捲', 'ㄐㄩㄣ': '軍', 'ㄐㄩㄣˋ': '俊', 'ㄐㄩㄥ': '冂', 'ㄐㄩㄥˇ': '熲', 'ㄑㄧˋ': '氣', 'ㄑㄧˊ': '其', 'ㄑㄧˇ': '起', 'ㄑㄧㄚ': '掐', 'ㄑㄧㄚˋ': '恰',
    'ㄑㄧㄝ': '切', 'ㄑㄧㄝˋ': '妾', 'ㄑㄧㄝˊ': '茄', 'ㄑㄧㄝˇ': '且', 'ㄑㄧㄠ': '敲', 'ㄑㄧㄠˋ': '俏', 'ㄑㄧㄠˊ': '僑', 'ㄑㄧㄠˇ': '悄', 'ㄑㄧㄡ': '秋', 'ㄑㄧㄡˊ': '求',
    'ㄑㄧㄡˇ': '糗', 'ㄑㄧㄢ': '千', 'ㄑㄧㄢˋ': '倩', 'ㄑㄧㄢˊ': '前', 'ㄑㄧㄢˇ': '淺', 'ㄑㄧㄣ': '親', 'ㄑㄧㄣˋ': '沁', 'ㄑㄧㄣˊ': '琴', 'ㄑㄧㄣˇ': '寢', 'ㄑㄧㄤ': '槍',
    'ㄑㄧㄤˋ': '嗆', 'ㄑㄧㄤˊ': '牆', 'ㄑㄧㄤˇ': '強', 'ㄑㄧㄥ': '青', 'ㄑㄧㄥˋ': '慶', 'ㄑㄧㄥˊ': '情', 'ㄑㄧㄥˇ': '請', 'ㄑㄩ': '曲', 'ㄑㄩˋ': '去', 'ㄑㄩˊ': '渠',
    'ㄑㄩˇ': '取', 'ㄑㄩㄝ': '缺', 'ㄑㄩㄝˋ': '卻', 'ㄑㄩㄢ': '圈', 'ㄑㄩㄢˋ': '券', 'ㄑㄩㄢˊ': '全', 'ㄑㄩㄢˇ': '犬', 'ㄑㄩㄣˊ': '群', 'ㄑㄩㄥ': '穹', 'ㄑㄩㄥˊ': '窮',
    'ㄒㄧˋ': '夕', 'ㄒㄧˊ': '息', 'ㄒㄧˇ': '洗', 'ㄒㄧㄚ': '蝦', 'ㄒㄧㄚˋ': '下', 'ㄒㄧㄚˊ': '俠', 'ㄒㄧㄝ': '些', 'ㄒㄧㄝˋ': '謝', 'ㄒㄧㄝˊ': '協', 'ㄒㄧㄝˇ': '寫',
    'ㄒㄧㄠ': '消', 'ㄒㄧㄠˋ': '校', 'ㄒㄧㄡ': '休', 'ㄒㄧㄡˋ': '嗅', 'ㄒㄧㄡˇ': '朽', 'ㄒㄧㄢ': '仙', 'ㄒㄧㄢˋ': '限', 'ㄒㄧㄢˊ': '閒', 'ㄒㄧㄢˇ': '險', 'ㄒㄧㄣ': '心',
    'ㄒㄧㄣˋ': '信', 'ㄒㄧㄤ': '相', 'ㄒㄧㄤˊ': '祥', 'ㄒㄧㄤˇ': '享', 'ㄒㄧㄥ': '星', 'ㄒㄧㄥˋ': '幸', 'ㄒㄧㄥˊ': '行', 'ㄒㄧㄥˇ': '醒', 'ㄒㄩ': '需', 'ㄒㄩˋ': '婿',
    'ㄒㄩˊ': '徐', 'ㄒㄩˇ': '許', 'ㄒㄩㄝ': '薛', 'ㄒㄩㄝˋ': '穴', 'ㄒㄩㄝˊ': '學', 'ㄒㄩㄝˇ': '雪', 'ㄒㄩㄢ': '喧', 'ㄒㄩㄢˋ': '渲', 'ㄒㄩㄢˊ': '懸', 'ㄒㄩㄢˇ': '選',
    'ㄒㄩㄣ': '勛', 'ㄒㄩㄣˋ': '殉', 'ㄒㄩㄣˊ': '尋', 'ㄒㄩㄥ': '兄', 'ㄒㄩㄥˋ': '敻', 'ㄒㄩㄥˊ': '熊', 'ㄓ': '之', 'ㄓˋ': '至', 'ㄓˊ': '直', 'ㄓˇ': '止',
    'ㄓㄚ': '喳', 'ㄓㄚˋ': '乍', 'ㄓㄚˊ': '劄', 'ㄓㄚˇ': '眨', 'ㄓㄜ': '螫', 'ㄓㄜˋ': '這', 'ㄓㄜˊ': '哲', 'ㄓㄜˇ': '者', 'ㄓㄞ': '摘', 'ㄓㄞˋ': '債',
    'ㄓㄞˊ': '宅', 'ㄓㄞˇ': '窄', 'ㄓㄠ': '招', 'ㄓㄠˋ': '照', 'ㄓㄡ': '周', 'ㄓㄡˋ': '咒', 'ㄓㄡˊ': '軸', 'ㄓㄡˇ': '帚', 'ㄓㄢ': '氈', 'ㄓㄢˋ': '站',
    'ㄓㄢˇ': '展', 'ㄓㄣ': '珍', 'ㄓㄣˋ': '陣', 'ㄓㄣˇ': '枕', 'ㄓㄤ': '張', 'ㄓㄤˋ': '杖', 'ㄓㄤˇ': '掌', 'ㄓㄥ': '掙', 'ㄓㄥˋ': '正', 'ㄓㄥˇ': '整',
    'ㄓㄨ': '珠', 'ㄓㄨˋ': '住', 'ㄓㄨˊ': '竹', 'ㄓㄨˇ': '主', 'ㄓㄨㄚ': '抓', 'ㄓㄨㄛ': '桌', 'ㄓㄨㄛˊ': '啄', 'ㄓㄨㄟ': '追', 'ㄓㄨㄟˋ': '墜', 'ㄓㄨㄢ': '專',
    'ㄓㄨㄢˋ': '撰', 'ㄓㄨㄢˇ': '轉', 'ㄓㄨㄣ': '屯', 'ㄓㄨㄣˇ': '准', 'ㄓㄨㄤ': '裝', 'ㄓㄨㄤˋ': '壯', 'ㄓㄨㄥ': '中', 'ㄓㄨㄥˋ': '重', 'ㄓㄨㄥˇ': '種', 'ㄔ': '吃',
    'ㄔˋ': '赤', 'ㄔˊ': '池', 'ㄔㄚ': '差', 'ㄔㄚˋ': '剎', 'ㄔㄚˊ': '察', 'ㄔㄜ': '車', 'ㄔㄜˋ': '屮', 'ㄔㄜˇ': '扯', 'ㄔㄞ': '拆', 'ㄔㄞˊ': '儕',
    'ㄔㄠ': '超', 'ㄔㄠˊ': '嘲', 'ㄔㄡ': '抽', 'ㄔㄡˋ': '臭', 'ㄔㄡˊ': '仇', 'ㄔㄡˇ': '丑', 'ㄔㄢ': '攙', 'ㄔㄢˋ': '懺', 'ㄔㄢˊ': '潺', 'ㄔㄢˇ': '剷',
    'ㄔㄣ': '嗔', 'ㄔㄣˋ': '襯', 'ㄔㄣˊ': '臣', 'ㄔㄤ': '倡', 'ㄔㄤˊ': '長', 'ㄔㄤˇ': '場', 'ㄔㄥ': '偁', 'ㄔㄥˋ': '秤', 'ㄔㄥˊ': '成', 'ㄔㄥˇ': '逞',
    'ㄔㄨ': '出', 'ㄔㄨˋ': '處', 'ㄔㄨˊ': '除', 'ㄔㄨˇ': '楚', 'ㄔㄨㄛ': '戳', 'ㄔㄨㄛˋ': '啜', 'ㄔㄨㄞˋ': '踹', 'ㄔㄨㄞˇ': '揣', 'ㄔㄨㄟˊ': '倕', 'ㄔㄨㄢ': '穿',
    'ㄔㄨㄢˋ': '串', 'ㄔㄨㄢˊ': '船', 'ㄔㄨㄢˇ': '喘', 'ㄔㄨㄣˊ': '純', 'ㄔㄨㄣˇ': '蠢', 'ㄔㄨㄤ': '窗', 'ㄔㄨㄤˋ': '創', 'ㄔㄨㄤˊ': '床', 'ㄔㄨㄤˇ': '闖', 'ㄔㄨㄥˋ': '銃',
    'ㄔㄨㄥˊ': '蟲', 'ㄔㄨㄥˇ': '寵', 'ㄕ': '失', 'ㄕˇ': '使', 'ㄕㄚ': '沙', 'ㄕㄚˋ': '煞', 'ㄕㄚˇ': '傻', 'ㄕㄜ': '奢', 'ㄕㄜˋ': '設', 'ㄕㄜˊ': '舌',
    'ㄕㄜˇ': '捨', 'ㄕㄞ': '篩', 'ㄕㄞˋ': '晒', 'ㄕㄟˊ': '誰', 'ㄕㄠ': '燒', 'ㄕㄠˋ': '紹', 'ㄕㄠˊ': '勺', 'ㄕㄠˇ': '少', 'ㄕㄡ': '收', 'ㄕㄢ': '山',
    'ㄕㄢˋ': '扇', 'ㄕㄢˇ': '閃', 'ㄕㄣˋ': '慎', 'ㄕㄣˊ': '什', 'ㄕㄣˇ': '嬸', 'ㄕㄤ': '傷', 'ㄕㄤˇ': '賞', 'ㄕㄥ': '升', 'ㄕㄥˋ': '剩', 'ㄕㄥˊ': '繩',
    'ㄕㄥˇ': '渻', 'ㄕㄨ': '書', 'ㄕㄨˊ': '熟', 'ㄕㄨˇ': '暑', 'ㄕㄨㄚ': '刷', 'ㄕㄨㄚˇ': '耍', 'ㄕㄨㄛ': '說', 'ㄕㄨㄛˋ': '妁', 'ㄕㄨㄞ': '摔', 'ㄕㄨㄞˋ': '帥',
    'ㄕㄨㄞˇ': '甩', 'ㄕㄨㄟˋ': '睡', 'ㄕㄨㄢ': '拴', 'ㄕㄨㄣˋ': '瞬', 'ㄕㄨㄤ': '雙', 'ㄕㄨㄤˇ': '爽', 'ㄖˋ': '日', 'ㄖㄜˋ': '熱', 'ㄖㄜˇ': '惹', 'ㄖㄠˋ': '繞',
    'ㄖㄠˊ': '饒', 'ㄖㄠˇ': '擾', 'ㄖㄡˋ': '肉', 'ㄖㄡˊ': '柔', 'ㄖㄢˊ': '然', 'ㄖㄢˇ': '染', 'ㄖㄣˋ': '任', 'ㄖㄣˊ': '人', 'ㄖㄣˇ': '忍', 'ㄖㄤˋ': '讓',
    'ㄖㄤˊ': '攘', 'ㄖㄤˇ': '壤', 'ㄖㄥ': '扔', 'ㄖㄥˊ': '仍', 'ㄖㄨˋ': '入', 'ㄖㄨˊ': '如', 'ㄖㄨˇ': '乳', 'ㄖㄨㄛˋ': '偌', 'ㄖㄨㄟˋ': '枘', 'ㄖㄨㄟˇ': '蕊',
    'ㄖㄨㄢˇ': '軟', 'ㄖㄨㄣˋ': '潤', 'ㄖㄨㄥˊ': '容', 'ㄖㄨㄥˇ': '冗', 'ㄗ': '資', 'ㄗˋ': '字', 'ㄗˇ': '仔', 'ㄗㄚ': '匝', 'ㄗㄚˊ': '雜', 'ㄗㄜˋ': '仄',
    'ㄗㄜˊ': '則', 'ㄗㄞ': '哉', 'ㄗㄞˇ': '宰', 'ㄗㄟˊ': '賊', 'ㄗㄠ': '糟', 'ㄗㄠˋ': '造', 'ㄗㄠˊ': '鑿', 'ㄗㄡ': '鄒', 'ㄗㄡˋ': '奏', 'ㄗㄡˇ': '走',
    'ㄗㄢˋ': '瓚', 'ㄗㄢˊ': '咱', 'ㄗㄣˇ': '怎', 'ㄗㄤ': '臧', 'ㄗㄤˋ': '臟', 'ㄗㄥ': '增', 'ㄗㄥˋ': '贈', 'ㄗㄨ': '租', 'ㄗㄨˊ': '足', 'ㄗㄨˇ': '俎',
    'ㄗㄨㄛˋ': '作', 'ㄗㄨㄛˊ': '昨', 'ㄗㄨㄛˇ': '左', 'ㄗㄨㄟˋ': '最', 'ㄗㄨㄟˇ': '嘴', 'ㄗㄨㄢ': '鑽', 'ㄗㄨㄢˇ': '纂', 'ㄗㄨㄣ': '尊', 'ㄗㄨㄥ': '宗', 'ㄗㄨㄥˋ': '粽',
    'ㄗㄨㄥˇ': '總', 'ㄘ': '疵', 'ㄘˋ': '次', 'ㄘˊ': '慈', 'ㄘˇ': '此', 'ㄘㄚ': '擦', 'ㄘㄜˋ': '側', 'ㄘㄞ': '猜', 'ㄘㄞˋ': '菜', 'ㄘㄞˊ': '才',
    'ㄘㄞˇ': '采', 'ㄘㄠ': '操', 'ㄘㄠˊ': '嘈', 'ㄘㄡˋ': '湊', 'ㄘㄢ': '參', 'ㄘㄢˋ': '燦', 'ㄘㄢˊ': '慚', 'ㄘㄢˇ': '慘', 'ㄘㄣˊ': '岑', 'ㄘㄤ': '倉',
    'ㄘㄤˊ': '藏', 'ㄘㄥˊ': '層', 'ㄘㄨ': '粗', 'ㄘㄨˋ': '促', 'ㄘㄨㄛ': '搓', 'ㄘㄨㄛˋ': '錯', 'ㄘㄨㄟˋ': '翠', 'ㄘㄨㄟˇ': '璀', 'ㄘㄨㄢˋ': '竄', 'ㄘㄨㄢˊ': '攢',
    'ㄘㄨㄣˋ': '寸', 'ㄘㄨㄣˊ': '存', 'ㄘㄨㄣˇ': '忖', 'ㄘㄨㄥ': '聰', 'ㄘㄨㄥˊ': '從', 'ㄙ': '司', 'ㄙˇ': '死', 'ㄙㄚ': '撒', 'ㄙㄚˋ': '薩', 'ㄙㄚˇ': '灑',
    'ㄙㄜˋ': '色', 'ㄙㄞ': '腮', 'ㄙㄞˋ': '賽', 'ㄙㄠ': '搔', 'ㄙㄠˋ': '掃', 'ㄙㄠˇ': '嫂', 'ㄙㄡ': '搜', 'ㄙㄡˋ': '嗽', 'ㄙㄡˇ': '擻', 'ㄙㄢ': '三',
    'ㄙㄢˋ': '散', 'ㄙㄢˇ': '傘', 'ㄙㄤ': '喪', 'ㄙㄤˇ': '嗓', 'ㄙㄨ': '甦', 'ㄙㄨˋ': '速', 'ㄙㄨˊ': '俗', 'ㄙㄨㄛ': '縮', 'ㄙㄨㄛˇ': '所', 'ㄙㄨㄟ': '雖',
    'ㄙㄨㄟˋ': '歲', 'ㄙㄨㄟˊ': '隨', 'ㄙㄨㄟˇ': '髓', 'ㄙㄨㄢ': '痠', 'ㄙㄨㄢˋ': '算', 'ㄙㄨㄣ': '孫', 'ㄙㄨㄣˇ': '損', 'ㄙㄨㄥ': '嵩', 'ㄙㄨㄥˋ': '送', 'ㄙㄨㄥˇ': '悚',
    'ㄚ': '阿', 'ㄛˊ': '哦', 'ㄜˋ': '餓', 'ㄜˊ': '鵝', 'ㄞ': '唉', 'ㄞˋ': '愛', 'ㄞˊ': '癌', 'ㄞˇ': '欸', 'ㄠ': '凹', 'ㄠˋ': '傲',
    'ㄠˊ': '敖', 'ㄠˇ': '媼', 'ㄡ': '歐', 'ㄡˇ': '偶', 'ㄢ': '安', 'ㄢˋ': '案', 'ㄢˇ': '俺', 'ㄣ': '恩', 'ㄤ': '骯', 'ㄤˋ': '盎',
    'ㄤˊ': '昂', 'ㄧ': '一', 'ㄧˋ': '異', 'ㄧˊ': '宜', 'ㄧˇ': '已', 'ㄧㄚ': '丫', 'ㄧㄚˋ': '亞', 'ㄧㄚˊ': '芽', 'ㄧㄚˇ': '啞', 'ㄧㄛ': '唷',
    'ㄧㄝ': '噎', 'ㄧㄝˋ': '夜', 'ㄧㄝˊ': '爺', 'ㄧㄝˇ': '也', 'ㄧㄞˊ': '崖', 'ㄧㄠ': '腰', 'ㄧㄠˋ': '要', 'ㄧㄠˊ': '搖', 'ㄧㄠˇ': '咬', 'ㄧㄡ': '悠',
    'ㄧㄡˋ': '又', 'ㄧㄡˊ': '由', 'ㄧㄡˇ': '友', 'ㄧㄢ': '淹', 'ㄧㄢˋ': '燕', 'ㄧㄢˇ': '眼', 'ㄧㄣ': '因', 'ㄧㄣˋ': '印', 'ㄧㄣˇ': '蚓', 'ㄧㄤ': '央',
    'ㄧㄤˋ': '樣', 'ㄧㄤˇ': '養', 'ㄧㄥ': '嬰', 'ㄧㄥˋ': '應', 'ㄧㄥˇ': '影', 'ㄨ': '汙', 'ㄨˋ': '物', 'ㄨˊ': '吳', 'ㄨˇ': '午', 'ㄨㄚ': '哇',
    'ㄨㄚˋ': '襪', 'ㄨㄚˊ': '娃', 'ㄨㄚˇ': '瓦', 'ㄨㄛ': '窩', 'ㄨㄛˋ': '握', 'ㄨㄛˇ': '我', 'ㄨㄞ': '歪', 'ㄨㄞˋ': '外', 'ㄨㄟ': '威', 'ㄨㄟˋ': '位',
    'ㄨㄟˊ': '圍', 'ㄨㄟˇ': '尾', 'ㄨㄢ': '彎', 'ㄨㄢˋ': '惋', 'ㄨㄢˊ': '完', 'ㄨㄢˇ': '晚', 'ㄨㄣ': '溫', 'ㄨㄣˋ': '問', 'ㄨㄣˊ': '文', 'ㄨㄣˇ': '刎',
    'ㄨㄤ': '尢', 'ㄨㄤˋ': '忘', 'ㄨㄤˊ': '王', 'ㄨㄤˇ': '往', 'ㄨㄥ': '嗡', 'ㄨㄥˋ': '甕', 'ㄨㄥˇ': '蓊', 'ㄩ': '迂', 'ㄩˋ': '玉', 'ㄩˇ': '羽',
    'ㄩㄝ': '約', 'ㄩㄢ': '冤', 'ㄩㄢˋ': '院', 'ㄩㄢˊ': '元', 'ㄩㄢˇ': '遠', 'ㄩㄣ': '暈', 'ㄩㄣˋ': '運', 'ㄩㄣˇ': '允', 'ㄩㄥ': '庸', 'ㄩㄥˋ': '用',
    'ㄩㄥˊ': '顒', 'ㄩㄥˇ': '永', 'ㄓㄠˊ': '著', '˙ㄊㄡ': '頭', 'ㄌㄧㄠˇ': '了', 'ㄏㄥˋ': '橫', 'ㄈㄚˋ': '髮', 'ㄉㄠˊ': '導', 'ㄗㄨㄢˋ': '鑽', '˙': '輕聲',
    'ㄥ': '亨', 'ㄦ': '兒'
  };

  function replaceZhuyinForSpeech(seg) {
    if (BOPOMOFO_SYLLABLE_MAP[seg]) return BOPOMOFO_SYLLABLE_MAP[seg];
    const clean = String(seg || '').trim();
    if (!clean) return '';
    // Handle tone-marked syllables missing from exact table by mapping base + tone label without leaking raw marks
    const isNeutral = clean.startsWith('˙');
    const toneMatch = !isNeutral ? clean.match(/([ˊˇˋ])$/) : null;
    const body = isNeutral ? clean.slice(1) : (toneMatch ? clean.slice(0, -1) : clean);
    const toneLabel = isNeutral ? '輕聲' : (toneMatch ? ({ 'ˊ': '二聲', 'ˇ': '三聲', 'ˋ': '四聲' }[toneMatch[1]] || '') : '');
    if (body && BOPOMOFO_SYLLABLE_MAP[body]) {
      return toneLabel ? `${BOPOMOFO_SYLLABLE_MAP[body]}${toneLabel}` : BOPOMOFO_SYLLABLE_MAP[body];
    }
    let out = '';
    for (const ch of body) {
      if (BOPOMOFO_CHAR_MAP[ch]) out += BOPOMOFO_CHAR_MAP[ch];
    }
    return toneLabel ? `${out}${toneLabel}` : out;
  }

  function normalizeSpeechText(text) {
    return String(text || '')
      .replace(/([\u4e00-\u9fff])\s*[（(][\u3105-\u3129\u02CA\u02C7\u02CB\u02D9\s]+[）)]/g, '$1')
      .replace(/[「『]?\s*[（(]\s*[　\s?？_＿]+\s*[）)]\s*[」』]?/g, '什麼')
      .replace(/_{2,}|＿{2,}/g, '什麼')
      .replace(/…+/g, '，')
      .replace(/／/g, '和')
      .replace(/・/g, '，')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
      .replace(/[\u3105-\u3129\u02CA\u02C7\u02CB\u02D9]+/g, replaceZhuyinForSpeech)
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitSpeechChunks(text, maxLen = 46) {
    const clean = String(text || '').trim();
    if (!clean) return [];
    if (clean.length <= maxLen) return [clean];

    const pushHard = (acc, piece) => {
      let s = piece.trim();
      while (s.length > maxLen) {
        acc.push(s.slice(0, maxLen));
        s = s.slice(maxLen).trim();
      }
      if (s) acc.push(s);
    };

    const sentences = clean.split(/([。！？；\n]+)/);
    const mergedSentences = [];
    for (let i = 0; i < sentences.length; i += 2) {
      const part = (sentences[i] || '') + (sentences[i + 1] || '');
      if (part.trim()) mergedSentences.push(part.trim());
    }

    const out = [];
    let buf = '';
    for (let i = 0; i < mergedSentences.length; i += 1) {
      const s = mergedSentences[i];
      if (s.length > maxLen) {
        if (buf) {
          out.push(buf);
          buf = '';
        }
        const subParts = s.split(/([，、：]+)/);
        const mergedSubs = [];
        for (let j = 0; j < subParts.length; j += 2) {
          const sp = (subParts[j] || '') + (subParts[j + 1] || '');
          if (sp.trim()) mergedSubs.push(sp.trim());
        }
        let subBuf = '';
        for (let j = 0; j < mergedSubs.length; j += 1) {
          const sp = mergedSubs[j];
          if (sp.length > maxLen) {
            if (subBuf) {
              out.push(subBuf);
              subBuf = '';
            }
            pushHard(out, sp);
          } else if ((subBuf + sp).length > maxLen) {
            if (subBuf) out.push(subBuf);
            subBuf = sp;
          } else {
            subBuf += sp;
          }
        }
        if (subBuf) out.push(subBuf);
      } else if ((buf + s).length > maxLen) {
        if (buf) out.push(buf);
        buf = s;
      } else {
        buf += s;
      }
    }
    if (buf) out.push(buf);
    return out.length > 0 ? out : [clean];
  }

  function getCtx() {
    if (!soundEnabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlockVoice() {
    unlockGestureAudio();
  }

  function tone(freq, duration, type = 'sine', delay = 0, gainVal = 0.14) {
    const audio = getCtx();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function clearStartWatchdog() {
    if (speakStartWatchdog) {
      clearTimeout(speakStartWatchdog);
      speakStartWatchdog = null;
    }
  }

  function clearFallbackTimer() {
    if (speakFallbackTimer) {
      clearTimeout(speakFallbackTimer);
      speakFallbackTimer = null;
    }
  }

  function clearSpeakTimers() {
    clearFallbackTimer();
    clearStartWatchdog();
    if (speakDeferTimer) {
      clearTimeout(speakDeferTimer);
      speakDeferTimer = null;
    }
    if (speakKeepAliveTimer) {
      clearInterval(speakKeepAliveTimer);
      speakKeepAliveTimer = null;
    }
  }

  function getNativeBridge() {
    try {
      return (typeof window !== 'undefined' && window.HanziFarmNative) ? window.HanziFarmNative : null;
    } catch {
      return null;
    }
  }
  let nativeSpeechOnEnd = null;
  let nativeSpeechToken = 0;
  if (typeof document !== 'undefined') {
    document.addEventListener('hanzi-native-tts-done', () => {
      if (typeof nativeSpeechOnEnd === 'function') {
        const cb = nativeSpeechOnEnd;
        nativeSpeechOnEnd = null;
        cb();
      }
    });
  }

  function stopSpeak() {
    activeSpeakToken += 1;
    nativeSpeechToken += 1;
    nativeSpeechOnEnd = null;
    clearSpeakTimers();
    activeUtterances.clear();
    voiceAudio.onended = null;
    voiceAudio.onerror = null;
    try {
      voiceAudio.pause();
    } catch {
      // Ignore
    }
    const nb = getNativeBridge();
    if (nb && typeof nb.cancelSpeech === 'function') {
      try { nb.cancelSpeech(); } catch {}
    }
    if (typeof window.speechSynthesis !== 'undefined') {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore
      }
    }
    if (isSpeechActive) {
      isSpeechActive = false;
      refreshBgmDuck();
    }
  }

  function playWebAudioTtsFallback(cleanText, myToken, done, onFail) {
    if (getNativeBridge() || !cleanText || isPageHidden || (window.NetworkGuard && window.NetworkGuard.isOffline())) {
      if (typeof onFail === 'function') onFail();
      return;
    }
    const ttsChunks = splitSpeechChunks(cleanText, 90);
    let idx = 0;
    const playNext = () => {
      if (myToken !== activeSpeakToken || isPageHidden) return;
      if (idx >= ttsChunks.length) {
        done();
        return;
      }
      const chunk = ttsChunks[idx++];
      try {
        voiceAudio.onended = playNext;
        voiceAudio.onerror = () => {
          voiceAudio.onended = null;
          voiceAudio.onerror = null;
          if (typeof onFail === 'function') onFail();
        };
        try { voiceAudio.referrerPolicy = 'no-referrer'; } catch {}
        voiceAudio.src = `https://translate.googleapis.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(chunk)}&tl=zh-TW&client=gtx`;
        voiceAudio.volume = 1;
        voiceAudio.currentTime = 0;
        clearFallbackTimer();
        speakFallbackTimer = setTimeout(playNext, Math.max(4500, chunk.length * 360));
        lastSpeechDebug = {
          text: cleanText,
          chunks: ttsChunks.length,
          chunkIdx: idx - 1,
          voice: 'html5-audio-zh-TW',
          local: false,
          status: 'audio-tts-fallback'
        };
        const p = voiceAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            if (err && err.name === 'AbortError') return;
            voiceAudio.onended = null;
            voiceAudio.onerror = null;
            if (typeof onFail === 'function') onFail();
          });
        }
      } catch {
        if (typeof onFail === 'function') onFail();
      }
    };
    playNext();
  }

  function speak(text, onEnd, opts = {}) {
    activeSpeakToken += 1;
    const myToken = activeSpeakToken;
    clearSpeakTimers();
    activeUtterances.clear();
    pendingGestureSpeak = null;
    voiceAudio.onended = null;
    voiceAudio.onerror = null;
    try {
      voiceAudio.pause();
    } catch {
      // Ignore
    }
    let finished = false;
    const cleanText = normalizeSpeechText(text);
    const userInitiated = Boolean(opts && opts.userInitiated);

    const done = () => {
      if (finished || myToken !== activeSpeakToken) return;
      finished = true;
      clearSpeakTimers();
      activeUtterances.clear();
      isSpeechActive = false;
      refreshBgmDuck();
      if (typeof onEnd === 'function') onEnd();
    };

    if (isPageHidden) {
      if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(done, 400);
      }
      return;
    }

    if (!voiceEnabled) {
      if (userInitiated) showVoiceMutedHint();
      if (typeof window.speechSynthesis !== 'undefined') {
        try {
          if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
            window.speechSynthesis.cancel();
          }
        } catch {
          // Ignore
        }
      }
      if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(done, 450);
      }
      return;
    }

    if (!cleanText) {
      if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(done, 450);
      }
      return;
    }

    const nb = getNativeBridge();
    if (nb && typeof nb.speak === 'function') {
      isSpeechActive = true;
      refreshBgmDuck();
      nativeSpeechToken = myToken;
      nativeSpeechOnEnd = done;
      let started = false;
      try {
        started = Boolean(nb.speak(cleanText, false));
      } catch {
        started = false;
      }
      if (started) {
        lastSpeechDebug = {
          text: cleanText,
          voice: 'android-native-tts',
          local: true,
          status: 'native-tts'
        };
        speakFallbackTimer = setTimeout(() => {
          if (nativeSpeechToken === myToken && typeof nativeSpeechOnEnd === 'function') {
            const cb = nativeSpeechOnEnd;
            nativeSpeechOnEnd = null;
            cb();
          }
        }, Math.max(2400, cleanText.length * 420));
        return;
      }
      nativeSpeechOnEnd = null;
    }

    if (typeof window.speechSynthesis === 'undefined') {
      isSpeechActive = true;
      refreshBgmDuck();
      playWebAudioTtsFallback(cleanText, myToken, done, () => {
        isSpeechActive = false;
        refreshBgmDuck();
        if (typeof onEnd === 'function') onEnd();
      });
      return;
    }

    isSpeechActive = true;
    refreshBgmDuck();

    try {
      const wasBusy = Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
      if (wasBusy) {
        window.speechSynthesis.cancel();
      }
      if (window.speechSynthesis.paused === true && typeof window.speechSynthesis.resume === 'function') {
        window.speechSynthesis.resume();
      }

      if (userInitiated && getRankedTwVoices().length === 0 && brokenVoiceNames.size > 0) {
        brokenVoiceNames.clear();
        remoteVoicesDisabled = false;
      }

      const chunks = splitSpeechChunks(cleanText, 46);
      const getCandidates = () => {
        const ranked = getRankedTwVoices().map((entry) => entry.voice);
        return ranked.length > 0 ? [...ranked, null] : [null];
      };
      let candidates = getCandidates();
      let chosenVoiceIdx = 0;

      lastSpeechDebug = {
        text: cleanText,
        chunks: chunks.length,
        voice: candidates[0] ? candidates[0].name : 'default',
        local: candidates[0] ? candidates[0].localService : null,
        status: 'queued'
      };

      const failOut = () => {
        if (finished || myToken !== activeSpeakToken) return;
        clearSpeakTimers();
        activeUtterances.clear();
        if (!(opts && opts.skipAudioFallback) && !(window.NetworkGuard && window.NetworkGuard.isOffline())) {
          playWebAudioTtsFallback(cleanText, myToken, done, () => {
            if (finished || myToken !== activeSpeakToken) return;
            finished = true;
            isSpeechActive = false;
            refreshBgmDuck();
            if (lastSpeechDebug) lastSpeechDebug.status = 'failed';
            if (opts && typeof opts.onError === 'function') {
              opts.onError();
            } else if (typeof onEnd === 'function') {
              onEnd();
            }
          });
          return;
        }
        finished = true;
        isSpeechActive = false;
        refreshBgmDuck();
        if (lastSpeechDebug) lastSpeechDebug.status = 'failed';
        if (opts && typeof opts.onError === 'function') {
          opts.onError();
        } else if (typeof onEnd === 'function') {
          onEnd();
        }
      };

      const speakChunk = (chunkIdx, voiceIdx) => {
        if (finished || myToken !== activeSpeakToken) return;
        if (chunkIdx >= chunks.length) {
          done();
          return;
        }
        if (voiceIdx >= candidates.length) {
          failOut();
          return;
        }
        clearStartWatchdog();
        clearFallbackTimer();

        const chunkText = chunks[chunkIdx];
        const v = candidates[voiceIdx];
        const utter = new SpeechSynthesisUtterance(chunkText);
        utter.lang = (v && v.lang) ? v.lang : 'zh-TW';
        utter.volume = 1;
        utter.rate = 0.96;
        utter.pitch = 1.0;
        if (v) {
          utter.voice = v;
        }

        let started = false;
        let settled = false;
        activeUtterances.add(utter);

        const advanceToNextVoice = (delayMs = 50) => {
          candidates = getCandidates();
          // Find next candidate after disabling broken voice, or step voiceIdx
          const nextIdx = v && brokenVoiceNames.has(v.name) ? 0 : voiceIdx + 1;
          if (nextIdx < candidates.length) {
            if (speakDeferTimer) clearTimeout(speakDeferTimer);
            speakDeferTimer = setTimeout(() => speakChunk(chunkIdx, nextIdx), delayMs);
          } else {
            failOut();
          }
        };

        utter.onstart = () => {
          if (settled || finished || myToken !== activeSpeakToken) return;
          started = true;
          speechUnlocked = true;
          chosenVoiceIdx = voiceIdx;
          clearStartWatchdog();
          lastSpeechDebug = {
            text: cleanText,
            chunks: chunks.length,
            chunkIdx,
            voice: v ? v.name : 'default',
            local: v ? v.localService : null,
            status: 'started'
          };
          clearFallbackTimer();
          speakFallbackTimer = setTimeout(() => {
            if (settled || finished || myToken !== activeSpeakToken) return;
            settled = true;
            activeUtterances.delete(utter);
            if (chunkIdx + 1 < chunks.length) {
              speakChunk(chunkIdx + 1, chosenVoiceIdx);
            } else {
              done();
            }
          }, Math.max(8500, chunkText.length * 420 + 3500));

          if (speakKeepAliveTimer) clearInterval(speakKeepAliveTimer);
          speakKeepAliveTimer = setInterval(() => {
            if (finished || myToken !== activeSpeakToken || typeof window.speechSynthesis === 'undefined') {
              clearInterval(speakKeepAliveTimer);
              speakKeepAliveTimer = null;
              return;
            }
            if (window.speechSynthesis.paused && window.speechSynthesis.speaking) {
              try { window.speechSynthesis.resume(); } catch {}
            }
          }, 7000);
        };

        utter.onend = () => {
          if (settled || finished || myToken !== activeSpeakToken) return;
          settled = true;
          activeUtterances.delete(utter);
          clearSpeakTimers();
          if (chunkIdx + 1 < chunks.length) {
            speakChunk(chunkIdx + 1, chosenVoiceIdx);
          } else {
            done();
          }
        };

        utter.onerror = (ev) => {
          if (settled || finished || myToken !== activeSpeakToken) return;
          settled = true;
          activeUtterances.delete(utter);
          clearSpeakTimers();
          const errCode = ev && ev.error ? String(ev.error) : 'unknown';
          if (errCode === 'interrupted' || errCode === 'canceled') {
            return;
          }
          if (errCode === 'not-allowed') {
            if (!userInitiated) {
              pendingGestureSpeak = { text, onEnd, opts };
            }
            failOut();
            return;
          }
          if (v) {
            brokenVoiceNames.add(v.name);
            if (v.localService === false) remoteVoicesDisabled = true;
          }
          try { window.speechSynthesis.cancel(); } catch {}
          advanceToNextVoice(50);
        };

        // Watchdog: if voice stalls silently without onstart, mark settled BEFORE cancel() and try next
        const watchdogMs = v && v.localService === false ? 1500 : 2200;
        speakStartWatchdog = setTimeout(() => {
          if (settled || started || finished || myToken !== activeSpeakToken) return;
          settled = true;
          activeUtterances.delete(utter);
          clearFallbackTimer();
          if (v && (speechUnlocked || userInitiated)) {
            brokenVoiceNames.add(v.name);
            if (v.localService === false) remoteVoicesDisabled = true;
          }
          try { window.speechSynthesis.cancel(); } catch {}
          advanceToNextVoice(50);
        }, watchdogMs);

        window.speechSynthesis.speak(utter);
      };

      if (wasBusy) {
        if (speakDeferTimer) clearTimeout(speakDeferTimer);
        speakDeferTimer = setTimeout(() => speakChunk(0, 0), 50);
      } else {
        speakChunk(0, 0);
      }
    } catch {
      clearSpeakTimers();
      if (opts && typeof opts.onError === 'function') {
        isSpeechActive = false;
        refreshBgmDuck();
        opts.onError();
      } else if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(done, 600);
      } else {
        isSpeechActive = false;
        refreshBgmDuck();
      }
    }
  }

  function playMp3Direct(clipKey, fallbackText, onEnd, opts = {}) {
    stopSpeak();
    const myToken = activeSpeakToken;
    let finished = false;
    const userInitiated = Boolean(opts && opts.userInitiated);

    const done = () => {
      if (finished || myToken !== activeSpeakToken) return;
      finished = true;
      clearFallbackTimer();
      voiceAudio.onended = null;
      voiceAudio.onerror = null;
      isSpeechActive = false;
      refreshBgmDuck();
      if (typeof onEnd === 'function') onEnd();
    };

    if (isPageHidden) {
      if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(done, 400);
      }
      return;
    }

    if (!voiceEnabled) {
      if (userInitiated) showVoiceMutedHint();
      if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(done, 450);
      }
      return;
    }

    isSpeechActive = true;
    refreshBgmDuck();

    const handleAudioFailure = () => {
      if (finished || myToken !== activeSpeakToken) return;
      voiceAudio.onended = null;
      voiceAudio.onerror = null;
      if (window.NetworkGuard && window.NetworkGuard.isOffline()) {
        window.NetworkGuard.showOfflineError(
          '目前沒有網路連線，無法載入語音檔！請檢查網路後再試。',
          { force: userInitiated }
        );
        done();
        return;
      }
      if (fallbackText && !(opts && opts.skipSpeakFallback)) {
        speak(fallbackText, onEnd);
      } else {
        done();
      }
    };

    try {
      voiceAudio.onended = done;
      voiceAudio.onerror = handleAudioFailure;
      const audioFile = /\.(mp3|wav)$/i.test(clipKey) ? clipKey : `${clipKey}.mp3`;
      voiceAudio.src = `./audio/${audioFile}?v=69`;
      voiceAudio.volume = 1;
      voiceAudio.currentTime = 0;
      lastSpeechDebug = {
        text: fallbackText || clipKey,
        clipKey,
        voice: 'studio-mp3',
        local: true,
        status: 'mp3-direct'
      };

      const estMs = Math.max(4200, (fallbackText || '').length * 290);
      speakFallbackTimer = setTimeout(done, estMs);

      const playPromise = voiceAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (err && err.name === 'AbortError') return;
          handleAudioFailure();
        });
      }
    } catch {
      handleAudioFailure();
    }
  }

  function normalizeClipKey(key) {
    return String(key || '')
      .trim()
      .replace(/^\/+/, '')
      .replace(/\.(mp3|wav)$/i, '');
  }

  function getStudioVoiceSet() {
    return window.STUDIO_VOICE_CLIPS instanceof Set ? window.STUDIO_VOICE_CLIPS : null;
  }

  function getAvailableVoiceSet() {
    return window.AVAILABLE_VOICE_CLIPS instanceof Set ? window.AVAILABLE_VOICE_CLIPS : null;
  }

  function playVoiceClip(clipKey, fallbackText, onEnd, opts = {}) {
    if (isPageHidden) {
      if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(onEnd, 400);
      }
      return;
    }

    if (!voiceEnabled) {
      if (opts && opts.userInitiated) showVoiceMutedHint();
      stopSpeak();
      if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(onEnd, 450);
      }
      return;
    }

    const normKey = normalizeClipKey(clipKey);
    const nb = getNativeBridge();
    if (nb && typeof nb.hasAlchemyAudio === 'function' && !nb.hasAlchemyAudio() && normKey.startsWith('alchemy/')) {
      if (fallbackText) {
        speak(fallbackText, onEnd, opts);
      } else if (typeof onEnd === 'function') {
        speakFallbackTimer = setTimeout(onEnd, 200);
      }
      return;
    }

    const studioSet = getStudioVoiceSet();
    const availableSet = getAvailableVoiceSet();
    const hasRecordedMp3 = Boolean(
      normKey && (
        (studioSet && studioSet.has(normKey)) ||
        (availableSet && availableSet.has(normKey))
      )
    );
    const isOffline = Boolean(window.NetworkGuard && window.NetworkGuard.isOffline());

    // 1. Upgraded Gemini Studio Sulafat natural .mp3 clips (zero robot voice on all phones/browsers)
    if (studioSet && studioSet.has(normKey)) {
      playMp3Direct(clipKey, fallbackText, onEnd, opts);
      return;
    }

    // 2. Natural browser zh-TW neural voice for remaining dynamic texts
    const best = pickBestTwVoice();
    const useNatural = Boolean(
      fallbackText &&
      best.voice &&
      best.score >= 90 &&
      !isOffline &&
      !(opts && opts.forceMp3 && hasRecordedMp3)
    );

    if (useNatural) {
      try { voiceAudio.pause(); } catch {}
      speak(fallbackText, onEnd, {
        ...opts,
        onError: () => {
          if (hasRecordedMp3) {
            playMp3Direct(clipKey, fallbackText, onEnd, { ...opts, skipSpeakFallback: true });
          } else if (typeof onEnd === 'function') {
            onEnd();
          }
        }
      });
      return;
    }

    // 3. Fallback: only request pre-recorded .mp3 if verified in manifest; never fire guaranteed-404 requests
    if (hasRecordedMp3) {
      playMp3Direct(clipKey, fallbackText, onEnd, opts);
    } else if (fallbackText) {
      try { voiceAudio.pause(); } catch {}
      speak(fallbackText, onEnd, opts);
    } else if (typeof onEnd === 'function') {
      speakFallbackTimer = setTimeout(onEnd, 200);
    }
  }

  function speakIfNatural(text, onEnd) {
    const best = pickBestTwVoice();
    const isOffline = Boolean(window.NetworkGuard && window.NetworkGuard.isOffline());
    if (voiceEnabled && text && best.voice && best.score >= 90 && !isOffline) {
      speak(text, onEnd);
      return true;
    }
    if (typeof onEnd === 'function') onEnd();
    return false;
  }

  function getVoiceInfo() {
    const best = pickBestTwVoice();
    const studioSet = getStudioVoiceSet();
    const studioCount = studioSet ? studioSet.size : 0;
    return {
      engine: studioCount > 0 ? 'studio-sulafat' : (best.score >= 90 ? 'natural-neural' : 'mp3-prerecorded'),
      voiceName: studioCount > 0 ? 'Sulafat 溫暖親切故事媽媽' : (best.voice ? best.voice.name : ''),
      studioCount,
      score: best.score,
      lang: 'zh-TW'
    };
  }

  return {
    isEnabled: () => soundEnabled,
    isVoiceEnabled: () => voiceEnabled,
    isBgmEnabled: () => bgmEnabled,
    getCurrentBgm: () => currentBgmKey,
    getBgmState: () => ({
      trackKey: currentBgmKey,
      enabled: bgmEnabled,
      src: bgmAudio.src,
      paused: bgmAudio.paused,
      pausedByVisibility,
      isPageHidden,
      volume: Number(bgmAudio.volume.toFixed(3)),
      ducked: isSpeechActive
    }),
    playBgm,
    stopBgm,
    toggleBgm,
    pauseForBackground,
    resumeFromBackground,
    toggle: () => {
      soundEnabled = !soundEnabled;
      return soundEnabled;
    },
    setVoiceEnabled: (on) => {
      voiceEnabled = Boolean(on);
      try {
        localStorage.setItem('hanzi_farm_voice_enabled', voiceEnabled ? '1' : '0');
      } catch {}
      if (!voiceEnabled) {
        stopSpeak();
      }
      return voiceEnabled;
    },
    toggleVoice: () => {
      voiceEnabled = !voiceEnabled;
      try {
        localStorage.setItem('hanzi_farm_voice_enabled', voiceEnabled ? '1' : '0');
      } catch {}
      if (!voiceEnabled) {
        stopSpeak();
      }
      return voiceEnabled;
    },
    unlockVoice,
    playVoiceClip,
    speak,
    speakIfNatural,
    normalizeSpeechText,
    getSpeechDiagnostics: () => ({
      ...(lastSpeechDebug || {}),
      remoteVoicesDisabled,
      brokenVoices: Array.from(brokenVoiceNames),
      voiceEnabled
    }),
    getVoiceInfo,
    stopSpeak,
    strokeOk: () => tone(660, 0.09, 'triangle', 0, 0.12),
    fail: () => {
      tone(240, 0.16, 'sawtooth', 0, 0.1);
      tone(180, 0.25, 'sawtooth', 0.14, 0.1);
    },
    success: () => {
      tone(523.25, 0.12, 'triangle', 0, 0.14);
      tone(659.25, 0.12, 'triangle', 0.1, 0.14);
      tone(783.99, 0.14, 'triangle', 0.2, 0.14);
      tone(1046.5, 0.28, 'triangle', 0.3, 0.16);
    },
    ding: () => {
      tone(880, 0.12, 'sine', 0, 0.14);
      tone(1174.66, 0.2, 'sine', 0.08, 0.14);
    },
    wrong: () => tone(220, 0.18, 'square', 0, 0.08)
  };
})();

window.HanziFarmLifecycle = {
  onAppBackground: () => {
    try { if (window.FarmSound) window.FarmSound.pauseForBackground(); } catch {}
  },
  onAppForeground: () => {
    try { if (window.FarmSound) window.FarmSound.resumeFromBackground(); } catch {}
  },
  onNativeSpeechDone: () => {
    try {
      if (typeof document !== 'undefined') {
        document.dispatchEvent(new CustomEvent('hanzi-native-tts-done'));
      }
    } catch {}
  }
};
