import { db, api, kv } from 'tgcloud';
import { subscribers } from '../schema.js';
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

  // Secret owner binding: owner sends "/bind_owner <secret>" once
  if (text.startsWith('/bind_owner')) {
    const [, provided] = text.split(/\s+/);
    const expected = await kv.get('config:owner_bind_secret');
    if (expected && provided === expected) {
      await kv.set('config:owner_chat_id', String(chatId));
      await api.sendMessage({
        chat_id: chatId,
        text: 'Готово! Этот чат привязан для получения заявок с сайта Atomy — Юлия Морозова.',
      });
    }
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

  const appUrl = (await kv.get('config:mini_app_url')) || '';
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
