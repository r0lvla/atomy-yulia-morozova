import { siteConfig } from '../config/siteConfig';

export function formatRub(value) {
  return `${Math.round(Number(value) || 0).toLocaleString('ru-RU')} ₽`;
}

export function formatPv(value) {
  return `${Math.round(Number(value) || 0).toLocaleString('ru-RU')} PV`;
}

export function calcDiscountPct(guestPrice, memberPrice) {
  if (!guestPrice || guestPrice <= memberPrice) return 0;
  return Math.round(((guestPrice - memberPrice) / guestPrice) * 100);
}

export function buildOrderText({ items, totalGuest, totalMember, totalPv, customerName, comment }) {
  const lines = [
    'Здравствуйте, Юлия! Хочу оформить / обсудить подборку Atomy:',
    '',
    ...items.map(
      (it, i) =>
        `${i + 1}. ${it.name} (${it.sku}) × ${it.qty} — ${formatRub(it.memberPrice * it.qty)} (после рег., ${formatPv(it.pv * it.qty)})`
    ),
    '',
    `До регистрации: ${formatRub(totalGuest)}`,
    `После регистрации: ${formatRub(totalMember)}`,
    `Экономия с ID ${siteConfig.owner.sponsorId}: ${formatRub(totalGuest - totalMember)}`,
    `Итого PV: ${formatPv(totalPv)}`,
  ];
  if (customerName?.trim()) lines.push(`Имя: ${customerName.trim()}`);
  if (comment?.trim()) lines.push(`Комментарий: ${comment.trim()}`);
  return lines.join('\n');
}

export function getTelegramContactUrl(prefillText = '') {
  const user = siteConfig.owner.telegramUsername?.replace(/^@/, '').trim();
  const bot = siteConfig.owner.telegramBotUsername?.replace(/^@/, '').trim();
  const target = user || bot;
  if (!target) return '';
  const base = `https://t.me/${target}`;
  if (!prefillText) return base;
  return `${base}?text=${encodeURIComponent(prefillText)}`;
}

export function getAtomyProductUrl(sku) {
  if (!sku) return siteConfig.atomyOfficial.catalogUrl;
  return `https://www.atomy.ru/product/${encodeURIComponent(sku)}`;
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  }
}
