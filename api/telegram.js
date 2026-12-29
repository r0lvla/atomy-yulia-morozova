const EASYREG_URL = 'https://m.atomy.ru/gate/join/easyreg/v2/41847547';
const SPONSOR_ID = '41847547';
const WEBHOOK_BASE_URL = 'https://atomy-yulia-morozova.vercel.app';
const DEFAULT_APP_URL = 'https://atomy-yulia-spb.website.yandexcloud.net';
const YULIA_TG_URL = 'https://t.me/j00n78';

async function tgCall(token, method, payload = null) {
  const opts = payload
    ? {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    : { method: 'GET' };
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, opts);
  const data = await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }));
  return data;
}

export default async function handler(req, res) {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();

  if (req.method === 'GET') {
    if (!token) {
      return res.status(200).json({ ok: true, configured: false });
    }
    try {
      const [me, wh] = await Promise.all([
        tgCall(token, 'getMe'),
        tgCall(token, 'getWebhookInfo'),
      ]);
      const expectedUrl = `${WEBHOOK_BASE_URL}/api/telegram`;
      const miniAppUrl = (process.env.MINI_APP_URL || DEFAULT_APP_URL).trim();
      return res.status(200).json({
        ok: true,
        configured: true,
        tokenValid: Boolean(me?.ok),
        tokenError: me?.ok ? null : me?.description || 'Invalid token',
        botUsername: me?.result?.username ? `@${me.result.username}` : null,
        miniAppUrl,
        webhookSet: Boolean(wh?.result?.url),
        webhookMatchesExpected: wh?.result?.url === expectedUrl,
        pendingUpdates: wh?.result?.pending_update_count ?? null,
        lastErrorDate: wh?.result?.last_error_date ?? null,
        lastErrorMessage: wh?.result?.last_error_message ?? null,
        secretRequired: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET),
      });
    } catch (err) {
      return res.status(200).json({
        ok: false,
        configured: true,
        diagError: err?.message || 'Unknown error',
      });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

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

  let update = req.body || {};
  if (typeof update === 'string') {
    try {
      update = JSON.parse(update);
    } catch {
      update = {};
    }
  }

  const msg = update.message || update.edited_message;
  if (!msg || !msg.chat?.id) {
    return res.status(200).json({ ok: true });
  }

  const chatId = msg.chat.id;
  const text = String(msg.text || '').trim();
  const firstName = msg.from?.first_name ? `, ${String(msg.from.first_name).replace(/[<>&]/g, '')}` : '';
  const appUrl = (process.env.MINI_APP_URL || DEFAULT_APP_URL).trim();

  try {
    let result;
    if (text.startsWith('/reg')) {
      result = await tgCall(token, 'sendMessage', {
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
      result = await tgCall(token, 'sendMessage', {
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
            [{ text: 'Бесплатная регистрация', url: EASYREG_URL }],
            [{ text: 'Написать Юлии (@j00n78)', url: YULIA_TG_URL }],
          ],
        },
      });
    }

    if (!result?.ok) {
      console.error('Telegram sendMessage failed:', result?.error_code, result?.description);
    }
  } catch (err) {
    console.error('Telegram handler error:', err?.message);
  }

  return res.status(200).json({ ok: true });
}
