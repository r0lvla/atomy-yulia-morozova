import { db, api, kv } from 'tgcloud';
import { eq } from 'tgcloud/schema';
import { orders } from '../schema.js';
import { isAdmin } from '../lib/admins.js';

export default async function handleCallbackQuery(update) {
  const cb = update?.callback_query;
  if (!cb?.data) return;

  const [action, idRaw] = cb.data.split(':');
  const orderId = Number(idRaw);

  if (!orderId || !['order_accept', 'order_done'].includes(action)) {
    await api.answerCallbackQuery({ callback_query_id: cb.id });
    return;
  }

  const allowed = await isAdmin(kv, cb.from?.id, cb.message?.chat?.id);
  if (!allowed) {
    await api.answerCallbackQuery({
      callback_query_id: cb.id,
      text: 'Недостаточно прав для изменения статуса.',
      show_alert: true,
    });
    return;
  }

  const nextStatus = action === 'order_accept' ? 'accepted' : 'done';
  await db.update(orders).set({ status: nextStatus }).where(eq(orders.id, orderId));

  const actor = cb.from?.first_name || 'Админ';
  await api.answerCallbackQuery({
    callback_query_id: cb.id,
    text:
      nextStatus === 'accepted'
        ? `Заявка #${orderId} принята (${actor})`
        : `Заявка #${orderId} завершена (${actor})`,
  });
}
