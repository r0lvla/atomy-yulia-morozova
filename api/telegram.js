const EASYREG_URL = 'https://m.atomy.ru/gate/join/easyreg/v2/41847547';
const SPONSOR_ID = '41847547';
const DEFAULT_APP_URL = 'https://atomy-yulia-morozova.vercel.app';
const YULIA_TG_URL = 'https://t.me/j00n78';

async function sendMessage(token, payload) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json().catch(() => ({ ok: false }));
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, bot: '@atomy_yulia_m_bot', configured: Boolean(process.env.TELEGRAM_BOT_TOKEN) });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return res.status(500).json({ ok: false, error: 'TELEGRAM_BOT_TOKEN env var is not configured' });
  }

  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (expectedSecret) {
    const provided = req.headers['x-telegram-bot-api-secret-token'];
    if (provided !== expectedSecret) {
      return res.status(401).json({ ok: false, error: 'Invalid webhook secret' });
    }
  }

  const update = req.body || {};
  const msg = update.message;
  if (!msg || !msg.chat?.id) {
    return res.status(200).json({ ok: true });
  }

  const chatId = msg.chat.id;
  const text = String(msg.text || '').trim();
  const firstName = msg.from?.first_name ? `, ${String(msg.from.first_name).replace(/[<>&]/g, '')}` : '';
  const appUrl = process.env.MINI_APP_URL || DEFAULT_APP_URL;

  try {
    if (text.startsWith('/reg')) {
      await sendMessage(token, {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `Бесплатная регистрация в Atomy под Мастера продаж Юлию Морозову (ID <b>${SPONSOR_ID}</b>):\n` +
          `${EASYREG_URL}\n\n` +
          `После регистрации открывается клубная цена и накопление PV. Обязательных ежемесячных покупок нет.`,
        reply_markup: {
          inline_keyboard: [
            [{ text: 'Зарегистрироваться (0 ₽)', url: EASYREG_URL }],
            [{ text: 'Открыть каталог Atomy', web_app: { url: appUrl } }],
          ],
        },
      });
    } else {
      await sendMessage(token, {
        chat_id: chatId,
        parse_mode: 'HTML',
        text:
          `Привет${firstName}!\n` +
          `Это помощник <b>Мастера продаж Atomy Юлии Морозовой</b>.\n\n` +
          `• Каталог: 271 товар с официальными описаниями и ценами до/после регистрации\n` +
          `• Подбор ухода за 30 секунд и готовые наборы\n` +
          `• Прямая регистрация без переплат: /reg`,
        reply_markup: {
          inline_keyboard: [
            [{ text: 'Открыть каталог Atomy', web_app: { url: appUrl } }],
            [{ text: 'Бесплатная регистрация (ID 41847547)', url: EASYREG_URL }],
            [{ text: 'Написать Юлии (@j00n78)', url: YULIA_TG_URL }],
          ],
        },
      });
    }
  } catch {
    // Still acknowledge to Telegram so webhook does not retry in a loop
  }

  return res.status(200).json({ ok: true });
}
