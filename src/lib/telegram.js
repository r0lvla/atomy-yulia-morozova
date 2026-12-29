/**
 * Dual-mode Telegram Mini App helper.
 * Safely degrades to standard web behavior when opened in Chrome/Safari/Firefox outside Telegram.
 */
export function getTelegramWebApp() {
  if (typeof window === 'undefined') return null;
  const tg = window.Telegram?.WebApp;
  return tg || null;
}

export function isInsideTelegram() {
  const tg = getTelegramWebApp();
  return Boolean(tg && tg.initData && tg.initData.length > 0);
}

export function initTelegramApp() {
  if (typeof window !== 'undefined') {
    window.__initAtomyTelegram = () => {
      const sdk = getTelegramWebApp();
      if (!sdk || !isInsideTelegram()) return null;
      try {
        sdk.ready();
        sdk.expand();
        sdk.setHeaderColor?.('#00B5EF');
        sdk.setBackgroundColor?.('#FFFFFF');
      } catch {
        // Ignore client version mismatches
      }
      return sdk;
    };
  }
  const tg = getTelegramWebApp();
  if (!tg || !isInsideTelegram()) return null;

  return window.__initAtomyTelegram();
}

export function hapticLight() {
  try {
    getTelegramWebApp()?.HapticFeedback?.impactOccurred?.('light');
  } catch {
    // No-op outside TG
  }
}

export function hapticSuccess() {
  try {
    getTelegramWebApp()?.HapticFeedback?.notificationOccurred?.('success');
  } catch {
    // No-op outside TG
  }
}

export function openExternal(url) {
  if (!url) return;
  const tg = getTelegramWebApp();
  if (isInsideTelegram() && tg?.openLink && !url.startsWith('https://t.me/')) {
    tg.openLink(url);
    return;
  }
  if (isInsideTelegram() && tg?.openTelegramLink && url.startsWith('https://t.me/')) {
    tg.openTelegramLink(url);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Calls a Telegram Serverless (`tgcloud`) RPC endpoint when running inside Telegram Mini App.
 * Returns null if Serverless SDK is unavailable (standalone browser fallback).
 */
export function callServerless(endpoint, payload = {}) {
  return new Promise((resolve, reject) => {
    const serverless = getTelegramWebApp()?.Serverless;
    if (!isInsideTelegram() || !serverless?.call) {
      resolve(null);
      return;
    }
    try {
      serverless.call(endpoint, payload, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    } catch (err) {
      reject(err);
    }
  });
}

export function getTelegramUser() {
  const tg = getTelegramWebApp();
  if (!isInsideTelegram()) return null;
  return tg?.initDataUnsafe?.user || null;
}
