(() => {
  const PASSCODE_SALT = 'hanzi-farm-gate-v1::';
  const PASSCODE_HASH = '6034ec3052b23df8f357d9a6b4380b85ccfc7049bbeb0dd2c8ba9a9c90c0346d';
  const SESSION_KEY = 'hanzi_farm_passcode_ok_v1';
  const CODE_LEN = 4;

  // Compact synchronous SHA-256 (works over both HTTP and HTTPS without crypto.subtle restrictions)
  function sha256Hex(str) {
    const utf8 = unescape(encodeURIComponent(str));
    const bytes = [];
    for (let i = 0; i < utf8.length; i += 1) bytes.push(utf8.charCodeAt(i));

    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];

    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 0x100000000);
    const lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
    bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

    const w = new Array(64);
    for (let i = 0; i < bytes.length; i += 64) {
      for (let t = 0; t < 16; t += 1) {
        const j = i + t * 4;
        w[t] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
      }
      for (let t = 16; t < 64; t += 1) {
        const x0 = w[t - 15];
        const x1 = w[t - 2];
        const s0 = ((x0 >>> 7) | (x0 << 25)) ^ ((x0 >>> 18) | (x0 << 14)) ^ (x0 >>> 3);
        const s1 = ((x1 >>> 17) | (x1 << 15)) ^ ((x1 >>> 19) | (x1 << 13)) ^ (x1 >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t += 1) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ ((~e) & g);
        const t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0;
      H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c) >>> 0;
      H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0;
      H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0;
      H[7] = (H[7] + h) >>> 0;
    }
    return H.map((v) => v.toString(16).padStart(8, '0')).join('');
  }

  let inputCode = '';
  let busy = false;
  let errorTimer = null;

  const gateEl = document.getElementById('site-passcode-gate');
  const dotsWrap = document.getElementById('passcode-pin-dots');
  const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.pin-dot')) : [];
  const msgEl = document.getElementById('passcode-gate-msg');
  const menuLockBtn = document.getElementById('btn-top-lock');
  const globalMenu = document.getElementById('global-menu-popover');

  function isAndroidApp() {
    return Boolean(window.HanziFarmNative) ||
      (window.location && window.location.hostname === 'appassets.androidplatform.net');
  }

  function safeSessionGet() {
    if (isAndroidApp()) return true;
    try { return window.sessionStorage.getItem(SESSION_KEY) === '1'; } catch (_) { return false; }
  }
  function safeSessionSet() {
    try { window.sessionStorage.setItem(SESSION_KEY, '1'); } catch (_) {}
  }
  function safeSessionClear() {
    try { window.sessionStorage.removeItem(SESSION_KEY); } catch (_) {}
  }

  function renderDots(stateCls = '') {
    if (dotsWrap) {
      dotsWrap.classList.remove('is-error', 'is-success');
      if (stateCls) dotsWrap.classList.add(stateCls);
    }
    dots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < inputCode.length);
    });
  }

  function setMsg(text, tone = '') {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.className = 'passcode-gate-msg' + (tone ? ` is-${tone}` : '');
  }

  function unlock() {
    safeSessionSet();
    document.body.classList.remove('passcode-locked');
    if (gateEl) {
      gateEl.classList.add('hidden');
      gateEl.setAttribute('aria-hidden', 'true');
    }
    inputCode = '';
    busy = false;
    renderDots('');
    if (window.FarmSound && typeof window.FarmSound.unlockVoice === 'function') {
      try { window.FarmSound.unlockVoice(); } catch (_) {}
    }
  }

  function lock() {
    clearTimeout(errorTimer);
    safeSessionClear();
    inputCode = '';
    busy = false;
    if (window.FarmSound && typeof window.FarmSound.stopBgm === 'function') {
      try { window.FarmSound.stopBgm(); } catch (_) {}
    }
    document.body.classList.add('passcode-locked');
    if (gateEl) {
      gateEl.classList.remove('hidden');
      gateEl.setAttribute('aria-hidden', 'false');
    }
    renderDots('');
    setMsg('請輸入 4 位數通關密碼', '');
  }

  function submitCode() {
    if (busy || inputCode.length < CODE_LEN) return;
    busy = true;
    const digest = sha256Hex(PASSCODE_SALT + inputCode);
    if (digest === PASSCODE_HASH) {
      renderDots('is-success');
      setMsg('✨ 密碼正確！歡迎來到動物樂園', 'success');
      if (window.FarmSound && typeof window.FarmSound.strokeOk === 'function') {
        try { window.FarmSound.strokeOk(); } catch (_) {}
      }
      setTimeout(unlock, 220);
      return;
    }
    renderDots('is-error');
    setMsg('❌ 密碼不正確，請再試一次！', 'error');
    clearTimeout(errorTimer);
    errorTimer = setTimeout(() => {
      inputCode = '';
      busy = false;
      renderDots('');
    }, 450);
  }

  function handleKey(key) {
    if (!document.body.classList.contains('passcode-locked') || busy) return;
    if (key === 'clear') {
      inputCode = '';
      renderDots('');
      setMsg('請輸入 4 位數通關密碼', '');
      return;
    }
    if (key === 'back') {
      if (inputCode.length > 0) {
        inputCode = inputCode.slice(0, -1);
        renderDots('');
        setMsg('請輸入 4 位數通關密碼', '');
      }
      return;
    }
    if (/^[0-9]$/.test(key) && inputCode.length < CODE_LEN) {
      inputCode += key;
      renderDots('');
      if (inputCode.length === CODE_LEN) {
        submitCode();
      } else {
        setMsg(`已輸入 ${inputCode.length} / ${CODE_LEN} 碼`, '');
      }
    }
  }

  if (gateEl) {
    gateEl.querySelectorAll('[data-pin-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleKey(String(btn.getAttribute('data-pin-key') || ''));
      });
    });
  }

  document.addEventListener('keydown', (ev) => {
    if (!document.body.classList.contains('passcode-locked')) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (/^[0-9]$/.test(ev.key)) {
      ev.preventDefault();
      handleKey(ev.key);
    } else if (ev.key === 'Backspace') {
      ev.preventDefault();
      handleKey('back');
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      handleKey('clear');
    }
  });

  if (isAndroidApp()) {
    document.documentElement.classList.add('is-android-app');
    if (menuLockBtn) {
      menuLockBtn.classList.add('hidden');
      menuLockBtn.style.display = 'none';
    }
    unlock();
  } else {
    if (menuLockBtn) {
      menuLockBtn.addEventListener('click', () => {
        if (globalMenu) globalMenu.classList.add('hidden');
        lock();
      });
    }

    if (safeSessionGet()) {
      unlock();
    } else {
      lock();
    }
  }

  window.PasscodeGate = {
    lock,
    isLocked: () => document.body.classList.contains('passcode-locked')
  };
})();
