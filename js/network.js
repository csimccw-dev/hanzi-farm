window.NetworkGuard = (() => {
  let toastTimer = null;
  let lastThrottleAt = 0;

  function getBannerEl() {
    return document.getElementById('offline-status-banner');
  }

  function getToastEl() {
    return document.getElementById('network-toast');
  }

  function isOffline() {
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  }

  function syncBanner() {
    const banner = getBannerEl();
    if (!banner) return;
    const offline = isOffline();
    banner.classList.toggle('hidden', !offline);
    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('is-offline', offline);
    }
  }

  function showToast(message, tone = 'error', durationMs = 4200) {
    const toast = getToastEl();
    if (!toast || !message) return;
    toast.textContent = message;
    toast.className = `network-toast ${tone}`;
    toast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toast) toast.classList.add('hidden');
    }, durationMs);
  }

  function showOfflineError(message, opts = {}) {
    const force = Boolean(opts && opts.force);
    const now = Date.now();
    if (!force && now - lastThrottleAt < 3500) return;
    lastThrottleAt = now;
    syncBanner();
    showToast(
      `⚠️ ${message || '目前沒有網路連線，無法載入線上內容！請檢查 Wi-Fi 或網路後再試。'}`,
      'error',
      4500
    );
  }

  function showOnlineRestored() {
    syncBanner();
    showToast('✅ 網路已恢復連線，可以繼續練習囉！', 'ok', 2800);
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('offline', () => {
      syncBanner();
      showOfflineError('網路已斷線！筆順示範與未快取語音需要連線才能使用。', { force: true });
    });
    window.addEventListener('online', () => {
      showOnlineRestored();
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', syncBanner);
    } else {
      syncBanner();
    }
  }

  return {
    isOffline,
    syncBanner,
    showOfflineError,
    showOnlineRestored
  };
})();
