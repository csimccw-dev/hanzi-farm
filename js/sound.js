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
  const brokenVoiceNames = new Set();
  let remoteVoicesDisabled = false;
  let speechUnlocked = false;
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
    'ㄅㄚ': '巴', 'ㄇㄚ': '媽', 'ㄇㄚˊ': '麻', 'ㄇㄚˇ': '馬', 'ㄇㄚˋ': '罵',
    'ㄌㄚˇ': '喇', 'ㄊㄨˋ': '兔', 'ㄏㄨㄚ': '花', 'ㄒㄧㄠˇ': '小', 'ㄉㄧˋ': '弟',
    'ㄆㄠˇ': '跑', 'ㄋㄧㄠˇ': '鳥', '˙ㄗ': '子', 'ㄉㄚˋ': '大', 'ㄒㄧㄤˋ': '象',
    'ㄕㄡˇ': '手', 'ㄕㄡˋ': '瘦', 'ㄔˇ': '尺', 'ㄏㄨㄥˊ': '紅', 'ㄌㄨㄛˊ': '羅',
    'ㄗㄠˇ': '早', 'ㄕㄤˋ': '上', 'ㄙㄤˋ': '喪', 'ㄓㄠˇ': '找', 'ㄅㄞˊ': '白',
    'ㄩㄣˊ': '雲', 'ㄧㄣˊ': '銀', 'ㄆㄞˊ': '排', 'ㄅㄞˇ': '百', 'ㄘㄤˋ': '藏',
    'ㄔㄤˋ': '唱', 'ㄍㄜ': '歌', 'ㄕㄨˋ': '樹', 'ㄆㄧㄥˊ': '平', 'ㄍㄨㄛˇ': '果',
    'ㄆㄧㄣˊ': '貧', 'ㄅㄧㄥˊ': '冰', 'ㄎㄨㄛˇ': '闊', 'ㄒㄧ': '西', 'ㄍㄨㄚ': '瓜',
    'ㄎㄨㄚ': '誇', 'ㄑㄧ': '七', 'ㄍㄚ': '嘎', 'ㄏㄨˊ': '胡', 'ㄉㄧㄝˊ': '蝶',
    'ㄈㄨˊ': '福', 'ㄊㄧㄝˊ': '鐵', 'ㄏㄨˇ': '虎', 'ㄌㄧˋ': '力', 'ㄌㄧˇ': '裡',
    'ㄩˊ': '魚', 'ㄗㄞˋ': '在', 'ㄕㄨㄟˇ': '水', 'ㄉㄨㄛˇ': '朵', 'ㄈㄚ': '發',
    'ㄊㄨㄛˇ': '妥', 'ㄏㄚ': '哈', 'ㄔㄨㄟ': '吹', 'ㄆㄠˋ': '泡', 'ㄆㄠ˙': '泡',
    'ㄘㄨㄟ': '催', 'ㄅㄠˋ': '報', 'ㄔㄨㄥ': '沖', 'ㄙㄣ': '森', 'ㄌㄧㄣˊ': '林',
    'ㄕㄣ': '身', 'ㄙㄥ': '僧', 'ㄌㄧㄥˊ': '零', 'ㄋㄧㄣˊ': '您', 'ㄙˋ': '四',
    'ㄕˊ': '十', 'ㄕˋ': '是', 'ㄙˊ': '詞', 'ㄈㄟ': '飛', 'ㄐㄧ': '機',
    'ㄏㄨㄟ': '灰', 'ㄅㄟ': '杯', 'ㄎㄨㄞˋ': '快', 'ㄌㄜˋ': '樂', 'ㄩㄝˋ': '月',
    'ㄍㄨㄞˋ': '怪', 'ㄎㄨㄞˇ': '垮', 'ㄘㄠˇ': '草', 'ㄇㄟˊ': '梅', 'ㄔㄠˇ': '炒',
    'ㄇㄟˇ': '美', 'ㄊㄞˋ': '太', 'ㄧㄤˊ': '羊', 'ㄧㄢˊ': '言', 'ㄉㄞˋ': '帶',
    'ㄧㄥˊ': '營', 'ㄦˇ': '耳', 'ㄦˊ': '兒', 'ㄦˋ': '二', 'ㄔㄨㄣ': '春',
    'ㄈㄥ': '風', 'ㄈㄣ': '分', 'ㄘㄨㄣ': '村', 'ㄋㄞˇ': '奶', 'ㄋㄧㄡˊ': '牛',
    'ㄌㄢˊ': '藍', 'ㄆㄞ': '拍', 'ㄐㄧㄚ': '家'
  };

  function replaceZhuyinForSpeech(seg) {
    if (BOPOMOFO_SYLLABLE_MAP[seg]) return BOPOMOFO_SYLLABLE_MAP[seg];
    let out = '';
    for (const ch of seg) {
      if (BOPOMOFO_CHAR_MAP[ch]) out += BOPOMOFO_CHAR_MAP[ch];
    }
    return out;
  }

  function normalizeSpeechText(text) {
    return String(text || '')
      .replace(/([\u4e00-\u9fff])[（(][\u3105-\u3129\u02CA\u02C7\u02CB\u02D9\s]+[）)]/g, '$1')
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

  function stopSpeak() {
    activeSpeakToken += 1;
    clearSpeakTimers();
    activeUtterances.clear();
    voiceAudio.onended = null;
    voiceAudio.onerror = null;
    try {
      voiceAudio.pause();
    } catch {
      // Ignore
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
    if (!cleanText || isPageHidden || (window.NetworkGuard && window.NetworkGuard.isOffline())) {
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
          if (v) {
            brokenVoiceNames.add(v.name);
            if (v.localService === false) remoteVoicesDisabled = true;
          }
          try { window.speechSynthesis.cancel(); } catch {}
          advanceToNextVoice(50);
        }, watchdogMs);

        window.speechSynthesis.speak(utter);
      };

      if (wasBusy && !userInitiated) {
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
    const studioSet = getStudioVoiceSet();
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
      !(opts && opts.forceMp3)
    );

    if (useNatural) {
      try { voiceAudio.pause(); } catch {}
      speak(fallbackText, onEnd, {
        ...opts,
        onError: () => playMp3Direct(clipKey, fallbackText, onEnd, { ...opts, skipSpeakFallback: true })
      });
      return;
    }

    // 3. Fallback: pre-recorded .mp3 asset
    playMp3Direct(clipKey, fallbackText, onEnd, opts);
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
