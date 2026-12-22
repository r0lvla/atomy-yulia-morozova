import { db, api } from 'tgcloud';
import { eq } from 'tgcloud/schema';
import { orders } from '../schema.js';

export default async function handleCallbackQuery(update) {
  const cb = update?.callback_query;
  if (!cb?.data) return;

  const [action, idRaw] = cb.data.split(':');
  const orderId = Number(idRaw);

  if (!orderId || !['order_accept', 'order_done'].includes(action)) {
    await api.answerCallbackQuery({ callback_query_id: cb.id });
    return;
  }

  const nextStatus = action === 'order_accept' ? 'accepted' : 'done';
  await db.update(orders).set({ status: nextStatus }).where(eq(orders.id, orderId));

  await api.answerCallbackQuery({
    callback_query_id: cb.id,
    text: nextStatus === 'accepted' ? `Заявка #${orderId} принята в работу` : `Заявка #${orderId} завершена`,
  });
}
