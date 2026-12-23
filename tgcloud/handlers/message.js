import { db, api, kv } from 'tgcloud';
import { orders, subscribers } from '../schema.js';
import { addAdminChatId, getAdminChatIds, isAdmin } from '../lib/admins.js';
import { EASYREG_URL, SPONSOR_ID } from '../lib/format.js';

export default async function handleMessage(update) {
  const msg = update?.message;
  if (!msg || !msg.chat) return;

  const chatId = msg.chat.id;
  const text = (msg.text || '').trim();
  const user = msg.from;

  if (user?.id) {
    try {
      await db
        .insert(subscribers)
        .values({
          tgUserId: String(user.id),
          tgUsername: user.username || null,
          firstName: user.first_name || null,
          createdAt: Math.floor(Date.now() / 1000),
        })
        .onConflictDoNothing();
    } catch {
      // Ignore duplicate insert edge cases
    }
  }

  // Secret multi-admin binding (Roma + Yulia + optional shared group).
  // Supports both /bind_admin <secret> and legacy /bind_owner <secret>.
  if (text.startsWith('/bind_admin') || text.startsWith('/bind_owner')) {
    const [, provided] = text.split(/\s+/);
    const expected = await kv.get('config:owner_bind_secret');
    if (expected && provided === expected) {
      const admins = await addAdminChatId(kv, chatId);
      await api.sendMessage({
        chat_id: chatId,
        text: `Готово! Этот чат добавлен в админы (всего: ${admins.length}). Сюда будут приходить заявки с сайта Atomy — Юлия Морозова.`,
      });
    }
    return;
  }

  // Admin-only stats command
  if (text.startsWith('/stats')) {
    const allowed = await isAdmin(kv, chatId, user?.id);
    if (!allowed) return;
    const allSubs = await db.select({ id: subscribers.id }).from(subscribers);
    const allOrders = await db.select({ id: orders.id, status: orders.status }).from(orders);
    const newOrders = allOrders.filter((o) => o.status === 'new').length;
    const admins = await getAdminChatIds(kv);
    await api.sendMessage({
      chat_id: chatId,
      parse_mode: 'HTML',
      text:
        `<b>Сводка бота Atomy</b>\n` +
        `Подписчиков: <b>${allSubs.length}</b>\n` +
        `Заявок всего: <b>${allOrders.length}</b> (новых: <b>${newOrders}</b>)\n` +
        `Админ-чатов: <b>${admins.length}</b>`,
    });
    return;
  }

  if (text.startsWith('/reg')) {
    await api.sendMessage({
      chat_id: chatId,
      parse_mode: 'HTML',
      text:
        `Бесплатная регистрация в Atomy под Мастера продаж Юлию Морозову (ID <b>${SPONSOR_ID}</b>):\n` +
        `${EASYREG_URL}\n\n` +
        `После регистрации открывается клубная цена и накопление PV. Обязательных ежемесячных покупок нет.`,
    });
    return;
  }

  const appUrl = (await kv.get('config:mini_app_url')) || 'https://atomy-yulia-morozova.vercel.app';
  const keyboard = [
    ...(appUrl ? [[{ text: 'Открыть каталог Atomy', web_app: { url: appUrl } }]] : []),
    [{ text: 'Бесплатная регистрация (ID 41847547)', url: EASYREG_URL }],
  ];

  await api.sendMessage({
    chat_id: chatId,
    parse_mode: 'HTML',
    text:
      `Привет${user?.first_name ? `, ${user.first_name}` : ''}!\n` +
      `Это помощник <b>Мастера продаж Atomy Юлии Морозовой</b>.\n\n` +
      `• Каталог всех товаров с ценами до/после регистрации и PV\n` +
      `• Удобная корзина с расчётом выгоды\n` +
      `• Прямая официальная регистрация: /reg`,
    reply_markup: { inline_keyboard: keyboard },
  });
}
