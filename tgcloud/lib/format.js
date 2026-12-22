export const EASYREG_URL = 'https://m.atomy.ru/gate/join/easyreg/v2/41847547';
export const SPONSOR_ID = '41847547';

export function formatRub(num) {
  return `${Number(num || 0).toLocaleString('ru-RU')} ₽`;
}

export function formatPv(num) {
  return `${Number(num || 0).toLocaleString('ru-RU')} PV`;
}

export function formatOrderMessage(order, items) {
  const lines = [
    `🛍 <b>Новая заявка #${order.id} — Atomy Hub</b>`,
    '',
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${escapeHtml(item.name)} (${escapeHtml(item.sku)}) × ${item.qty}\n` +
        `   ${formatRub(item.memberPrice * item.qty)} после рег. · ${formatPv(item.pv * item.qty)}`
    ),
    '',
    `Цена до регистрации: ${formatRub(order.totalGuest)}`,
    `Цена после регистрации: <b>${formatRub(order.totalMember)}</b>`,
    `Выгода с ID: <b>${formatRub(order.totalGuest - order.totalMember)}</b>`,
    `Баллы: <b>${formatPv(order.totalPv)}</b>`,
  ];

  if (order.customerName) lines.push('', `Имя: ${escapeHtml(order.customerName)}`);
  if (order.tgUsername) lines.push(`Telegram: @${escapeHtml(order.tgUsername.replace(/^@/, ''))}`);
  if (order.contact) lines.push(`Контакт: ${escapeHtml(order.contact)}`);
  if (order.comment) lines.push(`Комментарий: ${escapeHtml(order.comment)}`);
  lines.push('', `EasyReg: ${EASYREG_URL}`);
  return lines.join('\n');
}

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
