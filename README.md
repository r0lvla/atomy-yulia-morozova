# Atomy Hub — Мастер продаж Юлия Морозова (ID 41847547)

Гибридный веб-хаб и Telegram Mini App в стиле **Global Atomy (`#00B5EF`) + Atomy Rus (`#00b6f0`, `#dd0707`, `#f8f9fb`)** с прямой официальной ссылкой регистрации EasyReg v2 (`https://m.atomy.ru/gate/join/easyreg/v2/41847547`).

## Что внутри
- **Полный каталог `src/data/catalog.json`** (цены до/после регистрации, баллы PV, поиск по названию/артикулу, фильтры, сортировка, глубокие ссылки `#R00505`).
- **Переключатель цен** («Обе цены» / «С ID · выгоднее» / «Без регистрации»).
- **Корзина с калькулятором выгоды** и прогрессом до статуса «Агент» (300 000 PV) + отправка заявки в Telegram.
- **Квиз подбора ухода (30 сек)** и **4 готовых набора по задаче**.
- **Лёгкий процедурный 3D-флакон в hero** (Three.js lazy chunk + 2D-fallback при `prefers-reduced-motion` или без WebGL).
- **Тематический блок HemoHIM** с гравюрой дудника *Angelica gigas* и акцентом `#EF5B2A` (локализовано только внутри блока).
- **Гид регистрации + QR-код `41847547` + ПВЗ** (`СПб, ТРК Гранд-Каньон / БЦ, пр. Энгельса, 154, офис №4`) — без сбора чужих ИНН и дат рождения на сайте.
- **Интерактивная схема бинарного маркетинга** + 4 вида выплат.
- **Лента постов TG-канала**, **видео-презентация** и **отзывы** — легко включаются и пополняются через один файл `src/config/siteConfig.js`.
- **Чистый UI без перекрывающего карточки чат-виджета** — только аккуратная кнопка перехода в Telegram.
- **Готовый бэкенд Telegram Serverless (`tgcloud/`):** SQLite (`orders`, `channel_posts`, `subscribers`), бот-обработчики и Mini App RPC.

## Быстрый старт и настройка под Юлию
Откройте `src/config/siteConfig.js` и заполните:
- `owner.photoUrl` — положите фото в `public/assets/yulia-photo.jpg` и укажите `'./assets/yulia-photo.jpg'`
- `owner.telegramUsername` — её `@username` в Telegram (без `@`)
- `owner.telegramBotUsername` — username бота (если подключите `tgcloud`)
- `owner.telegramChannelUrl` — ссылка на TG-канал/клиентский чат
- `pickupCenter.phone` — телефон центра (`+7 906 242-42-22`)
- `media.videoEmbedUrl` — ссылка embed на Kinescope/YouTube/RuTube
- `reviews` — массив отзывов и фото распаковок

## Локальная сборка
```bash
npm install
npm run dev      # локальный dev-сервер
npm run build    # продакшн-сборка в dist/
```

## Гибридный деплой ($0/мес)
1. **Основной сайт (Yandex Cloud Object Storage, быстро и без VPN в РФ):** `https://atomy-yulia-spb.website.yandexcloud.net` (бакет `atomy-yulia-spb`, класс `Standard`, `1 ГБ`, загрузка `dist/`).
2. **Зеркало (GitHub Pages):** `https://r0lvla.github.io/atomy-yulia-morozova/` — автодеплой из ветки `main` через `.github/workflows/deploy-pages.yml` (`base: './'`).
3. **Telegram Mini App + Бот (`tgcloud` / временный webhook `api/telegram.js`):**
   - В `@BotFather` укажите **`https://atomy-yulia-spb.website.yandexcloud.net`** как Web App / Mini App URL.
   - Временный обработчик webhook `api/telegram.js` работает на Vercel (общается только с серверами Telegram, клиенту VPN не нужен) и открывает Mini App на Яндексе.
   - Когда Telegram одобрит **Serverless beta**, выполните:
     ```bash
     npx tgcloud login
     npx tgcloud migrate
     npx tgcloud push
     ```
   - Задайте в KV ключи `config:owner_bind_secret`, `config:mini_app_url` (`https://atomy-yulia-spb.website.yandexcloud.net`) и `config:channel_id` (для автоподтяжки постов).
   - **Мульти-админ (ты + Юлия):** отправьте боту `/bind_admin <секрет>` с обоих аккаунтов (или из общей рабочей группы) — заявки с кнопками «В работу / Готово» и команда `/stats` будут доступны обоим!
