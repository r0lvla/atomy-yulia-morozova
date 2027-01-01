/**
 * ЕДИНЫЙ КОНФИГ САЙТА ЮЛИИ МОРОЗОВОЙ
 * Меняйте фото, ссылки, Telegram, ПВЗ, видео и отзывы здесь — без правки компонентов.
 */
export const siteConfig = {
  owner: {
    name: 'Юлия Морозова',
    shortName: 'Юлия',
    rank: 'Мастер продаж Atomy',
    slogan: 'Не будь обычным, будь выдающимся',
    statusLabel: 'Независимый партнёр Atomy',
    sponsorId: '41847547',
    easyRegUrl: 'https://m.atomy.ru/gate/join/easyreg/v2/41847547',
    qrImage: './assets/yulia-easyreg-qr.png',
    // Добавьте фото в public/assets/yulia-photo.jpg и укажите путь здесь
    photoUrl: './assets/yulia-photo.jpg',
    city: 'Санкт-Петербург',
    bio: 'Помогаю бесплатно открыть личный кабинет Atomy, подобрать уход, витамины и эко-товары для дома под ваш бюджет и без переплат. Сопровождаю от первого заказа до построения партнёрской структуры.',
    legalName: 'Мастер продаж Atomy Юлия Морозова',
    // Контакты (пустые автоматически скрываются)
    telegramUsername: 'j00n78', // например 'yulia_morozova' (без @)
    telegramBotUsername: 'atomy_yulia_m_bot', // например 'yulia_atomy_bot' (если подключите tgcloud-бота)
    telegramChannelUrl: '', // например 'https://t.me/yulia_atomy_channel'
    telegramChannelName: '', // например '@yulia_atomy_channel'
    whatsappPhone: '', // например '79810000000'
    vkUrl: '', // например 'https://vk.com/...'
    email: '', // для отзывов ПД / связи в политике конфиденциальности
  },

  pickupCenter: {
    enabled: true,
    city: 'Санкт-Петербург',
    title: 'Образовательный центр Atomy (ПВЗ)',
    address: 'ТРК Гранд-Каньон / Бизнес-центр, пр. Энгельса, 154',
    details: 'Вход с улицы Шостаковича, левое крыло · 1 этаж, офис №4',
    phone: '+7 906 242-42-22',
    note: 'Доставка до любого Образовательного центра Atomy по России — бесплатная от любой суммы заказа.',
    mapSearchUrl: 'https://yandex.ru/maps/?text=Санкт-Петербург%2C%20проспект%20Энгельса%2C%20154',
  },

  features: {
    // Показать тематическую секцию HemoHIM с ботанической гравюрой Angelica gigas и акцентом #EF5B2A
    showHemoHimSpotlight: true,
    // Показать живую ленту постов из TG-канала (если posts пуст и нет tgcloud — покажет аккуратный слот-заглушку для подключения)
    showChannelFeed: true,
    // Включить секцию видео-презентации (укажите kinescopeId или youtubeId)
    showVideoSection: true,
    // Включить секцию отзывов (добавляйте фото/тексты в массив reviews ниже)
    showReviewsSection: true,
    // Показать лёгкую 3D-ампулу в hero (автоматически отключается при prefers-reduced-motion или без WebGL)
    enableHero3D: true,
  },

  // Слот для периодических акций в 3D-окне Hero
  // Старая новогодняя сцена НЕ удалена: src/components/hero3d/models/newYear2027.js
  // Чтобы вернуть её после акции: поставь modelId: 'newyear2027', theme: 'newyear',
  // featuredSkus: ['R00001', 'R00227', 'R00111'], очисти rules и верни тексты ниже.
  heroPromo: {
    enabled: true,
    id: 'promo-hairoil-2027-01-02',
    theme: 'lavender', // тема 3D-окна акции
    headerTheme: 'newyear', // сохраняем новогоднюю шапку с логотипом atomy.ru
    sku: 'R00681', // акционный товар-подарок
    modelId: 'hairoil', // 3D-сцена src/components/hero3d/models/hairOilPromo.js
    featuredSkus: ['R00681'],
    giftLabel: 'Подарок при заказе от 9 000 ₽',
    badge: 'Акция · 2–3 января',
    title: 'Атоми Масло для волос в подарок',
    subtitle: 'При покупке от 9 000 ₽ · 09:00 02.01 — 09:00 03.01 (МСК)',
    ctaLabel: 'Условия',
    ctaTarget: '#promo',
    fullDescription:
      '🎁 Начинаем новый год с подарков от Атоми! При покупке на сайте atomy.ru на сумму от 9 000 рублей получите Атоми Масло для волос (R00681) в подарок.',
    rules: [
      { icon: 'calendar', text: 'Акция действует с 09:00 2 января до 09:00 3 января (МСК).' },
      { icon: 'box', text: 'Все склады участвуют в акции.' },
      { icon: 'gift', text: 'Один подарок на каждый чек покупки от 9 000 ₽.' },
    ],
    endsAt: '2027-01-03T09:00:00+03:00',
    glowAccent: '#a87fd4',
  },

  media: {
    // Официальная видео-презентация (можно вставить свой Kinescope/YouTube/RuTube ID)
    videoEmbedUrl: '', // например 'https://kinescope.io/embed/...' или 'https://www.youtube.com/embed/...'
    videoTitle: 'Презентация возможностей Atomy',
    videoCaption: 'Добавьте ссылку на своё видео-приветствие или официальный ролик в src/config/siteConfig.js → media.videoEmbedUrl',
  },

  // Сюда легко добавлять отзывы клиентов (текстовые или скриншоты из public/assets/reviews/)
  reviews: [
    // Пример заполнения:
    // { id: 'r1', author: 'Анна К.', city: 'Санкт-Петербург', product: 'Evening Care 4 Set', text: 'Пилинг и пенка просто топ...', imageUrl: './assets/reviews/r1.jpg' }
  ],

  // Статические посты из TG-канала (резерв, пока бот tgcloud ещё не подключён к каналу)
  channelPosts: [
    // Пример заполнения:
    // { id: 1, date: '22 дек 2026', title: 'Обзор набора Absolute', text: 'Коротко про то, почему ампула работает лучше аналогов...', url: 'https://t.me/...' }
  ],

  // Официальные контакты ООО «Атоми Рус» (публичные справочные данные)
  atomyOfficial: {
    siteUrl: 'https://www.atomy.ru',
    catalogUrl: 'https://www.atomy.ru/category',
    supportPhone: '+7 (495) 189-74-94',
    supportEmail: 'atomy_ru@atomypark.com',
    supportBot: 'https://t.me/Atomy_Russia_Support_bot',
  },
};
