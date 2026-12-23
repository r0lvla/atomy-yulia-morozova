import { db, api, kv } from 'tgcloud';
import { orders } from '../schema.js';
import { getAdminChatIds } from '../lib/admins.js';
import { formatOrderMessage } from '../lib/format.js';

export default async function createOrder(input, ctx) {
  const items = Array.isArray(input?.items) ? input.items.slice(0, 40) : [];
  if (!items.length) {
    throw new Error('Корзина пуста');
  }

  const normalized = items.map((item) => ({
    sku: String(item.sku || '').slice(0, 32),
    name: String(item.name || '').slice(0, 140),
    qty: Math.max(1, Math.min(99, Number(item.qty) || 1)),
    guestPrice: Math.max(0, Number(item.guestPrice) || 0),
    memberPrice: Math.max(0, Number(item.memberPrice) || 0),
    pv: Math.max(0, Number(item.pv) || 0),
  }));

  const totalGuest = normalized.reduce((s, i) => s + i.guestPrice * i.qty, 0);
  const totalMember = normalized.reduce((s, i) => s + i.memberPrice * i.qty, 0);
  const totalPv = normalized.reduce((s, i) => s + i.pv * i.qty, 0);

  const tgUser = ctx?.user || null;
  const orderRow = {
    tgUserId: tgUser?.id ? String(tgUser.id) : null,
    tgUsername: tgUser?.username || input?.tgUsername || null,
    customerName: String(input?.name || tgUser?.first_name || '').slice(0, 80),
    contact: String(input?.contact || '').slice(0, 120),
    comment: String(input?.comment || '').slice(0, 400),
    itemsJson: JSON.stringify(normalized),
    totalGuest,
    totalMember,
    totalPv,
    status: 'new',
    createdAt: Math.floor(Date.now() / 1000),
  };

  const [inserted] = await db.insert(orders).values(orderRow).returning({ id: orders.id });
  const adminChatIds = await getAdminChatIds(kv);
  const messageText = formatOrderMessage({ ...orderRow, id: inserted.id }, normalized);

  for (const chatId of adminChatIds) {
    try {
      await api.sendMessage({
        chat_id: chatId,
        parse_mode: 'HTML',
        text: messageText,
        reply_markup: {
          inline_keyboard: [
            [
              { text: 'В работу', callback_data: `order_accept:${inserted.id}` },
              { text: 'Готово', callback_data: `order_done:${inserted.id}` },
            ],
          ],
        },
      });
    } catch {
      // Keep notifying remaining admins if one chat blocked the bot
    }
  }

  return {
    ok: true,
    orderId: inserted.id,
    totalGuest,
    totalMember,
    totalPv,
    savings: totalGuest - totalMember,
  };
}
