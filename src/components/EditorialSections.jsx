import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ExternalLink,
  MapPin,
  MessageCircle,
  PlayCircle,
  Send,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import {
  CERTIFICATES,
  COMPANY_STATS,
  COMPARE_ITEMS,
  FAQ_ITEMS,
  QUALITY_PILLARS,
} from '../data/staticContent';
import { siteConfig } from '../config/siteConfig';
import { getTelegramContactUrl } from '../lib/format';
import { openExternal } from '../lib/telegram';
import { trackGoal } from '../lib/metrika';

export function CompareSection() {
  return (
    <section id="compare" className="section section--surface">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Почему это выгодно</div>
            <h2 className="section-title">Атоми — покупки без розничных наценок</h2>
          </div>
        </div>
        <div className="grid-4 reveal">
          {COMPARE_ITEMS.map((item) => (
            <div key={item.title} className="card card--hover">
              <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--atomy-blue)', letterSpacing: '-0.03em' }}>
                {item.metric}
              </div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--atomy-teal)', marginBottom: 10 }}>
                {item.note}
              </div>
              <h3 style={{ margin: '0 0 6px', fontSize: 16.5, color: 'var(--atomy-navy)' }}>{item.title}</h3>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PromoBanner({ onOpenQuiz }) {
  return (
    <section className="section">
      <div className="container">
        <div className="promo-banner reveal">
          <div>
            <span className="tag" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', marginBottom: 12 }}>
              Бесплатный доступ к клубным ценам
            </span>
            <h2>Получите свой ID Atomy за 2 минуты и экономьте на каждом заказе</h2>
            <p>
              Никаких ежемесячных обязательных покупок. ID {siteConfig.owner.sponsorId} подставляется автоматически.
            </p>
            <ul className="promo-list">
              <li><Check size={16} color="#7ee0ff" /> Корейская косметика и уход</li>
              <li><Check size={16} color="#7ee0ff" /> БАДы, витамины и HemoHIM</li>
              <li><Check size={16} color="#7ee0ff" /> Эко-средства для дома</li>
              <li><Check size={16} color="#7ee0ff" /> Бесплатная доставка в ПВЗ</li>
            </ul>
          </div>

          <div className="promo-card">
            <strong style={{ fontSize: 18 }}>С чего начать?</strong>
            <span style={{ fontSize: 13.5, opacity: 0.88 }}>
              Можно сразу открыть кабинет на официальном m.atomy.ru или пройти 30-секундный подбор ухода.
            </span>
            <button
              type="button"
              className="btn btn--lg"
              style={{ background: '#fff', color: 'var(--atomy-navy)' }}
              onClick={() => openExternal(siteConfig.owner.easyRegUrl)}
            >
              Зарегистрироваться · 0 ₽ <ExternalLink size={15} />
            </button>
            <button
              type="button"
              className="btn btn--outline"
              style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.5)', color: '#fff' }}
              onClick={onOpenQuiz}
            >
              Подобрать уход за 30 секунд
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function QualityAndCertsSection() {
  return (
    <section id="quality" className="section section--tint">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Стандарты качества</div>
            <h2 className="section-title">Корейское производство и сертификация</h2>
          </div>
        </div>
        <div className="grid-3 reveal">
          {QUALITY_PILLARS.map((q) => (
            <div key={q.title} className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--atomy-blue-dark)', marginBottom: 8 }}>
                <ShieldCheck size={18} />
                <strong style={{ fontSize: 16, color: 'var(--atomy-navy)' }}>{q.title}</strong>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>{q.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid-3 reveal" style={{ marginTop: 28 }}>
          {CERTIFICATES.map((cert) => (
            <div key={cert.id} className="card card--hover" style={{ borderLeft: '3px solid var(--atomy-blue)' }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--atomy-navy)' }}>{cert.title}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--atomy-blue-dark)', marginBottom: 6 }}>{cert.sub}</div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--atomy-text-secondary)' }}>{cert.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DeliveryAndStatsSection() {
  return (
    <section className="section">
      <div className="container">
        <div className="grid-2 reveal" style={{ marginBottom: 28, alignItems: 'stretch' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="section-eyebrow" style={{ marginBottom: 0 }}>
              <Truck size={15} /> Логистика и склады РФ
            </div>
            <h3 style={{ margin: 0, fontSize: 24, color: 'var(--atomy-navy)' }}>
              819+ пунктов выдачи по всей России — доставка 0 ₽
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--atomy-text-secondary)' }}>
              Отгрузка со складов Москва, Новосибирск, Владивосток и Якутск. В любой Образовательный центр Atomy доставка бесплатная от любой суммы.
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
              {['МСК', 'НСК', 'ВЛД', 'ЯКТ'].map((wh) => (
                <span key={wh} className="tag tag--soft">Склад {wh}</span>
              ))}
            </div>
          </div>

          <div className="card" style={{ background: 'var(--atomy-surface-tint)', borderColor: 'rgba(0,181,239,0.22)' }}>
            <div className="section-eyebrow" style={{ marginBottom: 6 }}>
              <MapPin size={15} /> Ваш центр выдачи
            </div>
            <h3 style={{ margin: '0 0 6px', fontSize: 21, color: 'var(--atomy-navy)' }}>
              г. {siteConfig.pickupCenter.city}
            </h3>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--atomy-text)' }}>
              {siteConfig.pickupCenter.address}
            </div>
            {siteConfig.pickupCenter.details && (
              <div style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)', marginTop: 4 }}>
                {siteConfig.pickupCenter.details}
              </div>
            )}
            {siteConfig.pickupCenter.phone && (
              <div style={{ fontSize: 14, color: 'var(--atomy-text-secondary)', marginTop: 6 }}>
                <a href={`tel:${siteConfig.pickupCenter.phone.replace(/[^\d+]/g, '')}`}>{siteConfig.pickupCenter.phone}</a>
              </div>
            )}
            <button
              type="button"
              className="btn btn--primary btn--sm"
              style={{ marginTop: 16 }}
              onClick={() => openExternal(siteConfig.pickupCenter.mapSearchUrl)}
            >
              Показать на карте <ExternalLink size={13} />
            </button>
          </div>
        </div>

        <div className="grid-4 reveal">
          {COMPANY_STATS.map((st) => (
            <div key={st.label} className="stat-card">
              <strong>{st.value}</strong>
              <span>{st.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ReviewsAndVideoSection() {
  const { reviews, media, features } = siteConfig;
  if (!features.showReviewsSection && !features.showVideoSection) return null;

  return (
    <section id="reviews" className="section section--surface">
      <div className="container">
        {features.showVideoSection && (
          <div style={{ marginBottom: features.showReviewsSection ? 48 : 0 }} className="reveal">
            <div className="section-head">
              <div>
                <div className="section-eyebrow">Презентация</div>
                <h2 className="section-title">{media.videoTitle}</h2>
              </div>
            </div>
            {media.videoEmbedUrl ? (
              <div className="video-frame">
                <iframe
                  src={media.videoEmbedUrl}
                  title={media.videoTitle}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 18, borderStyle: 'dashed', flexWrap: 'wrap' }}>
                <PlayCircle size={40} color="#00b5ef" />
                <div style={{ flex: 1, minWidth: 220 }}>
                  <strong style={{ display: 'block', fontSize: 16, color: 'var(--atomy-navy)', marginBottom: 4 }}>
                    Слот под видео-презентацию
                  </strong>
                  <span style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>{media.videoCaption}</span>
                </div>
                <span className="tag tag--soft">Легко добавить позже</span>
              </div>
            )}
          </div>
        )}

        {features.showReviewsSection && (
          <div className="reveal">
            <div className="section-head">
              <div>
                <div className="section-eyebrow">Живой опыт</div>
                <h2 className="section-title">Отзывы покупателей</h2>
              </div>
            </div>
            {reviews.length > 0 ? (
              <div className="grid-3">
                {reviews.map((rev) => (
                  <article key={rev.id} className="card">
                    <div style={{ display: 'flex', gap: 2, color: '#f59e0b', marginBottom: 8 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={14} fill="currentColor" />
                      ))}
                    </div>
                    {rev.imageUrl && (
                      <img
                        src={rev.imageUrl}
                        alt={rev.author}
                        style={{ width: '100%', borderRadius: 12, marginBottom: 10 }}
                        loading="lazy"
                      />
                    )}
                    <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>{rev.text}</p>
                    <strong style={{ fontSize: 13, color: 'var(--atomy-navy)' }}>
                      {rev.author}{rev.city ? ` · ${rev.city}` : ''}
                    </strong>
                    {rev.product && (
                      <div style={{ fontSize: 11.5, color: 'var(--atomy-text-muted)' }}>{rev.product}</div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderStyle: 'dashed', flexWrap: 'wrap' }}>
                <div>
                  <strong style={{ display: 'block', fontSize: 16, color: 'var(--atomy-navy)', marginBottom: 4 }}>
                    Раздел отзывов готов к заполнению
                  </strong>
                  <span style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>
                    Не используем чужие скриншоты — как только появятся ваши отзывы или фото распаковок, добавьте их в <code>siteConfig.js → reviews</code>.
                  </span>
                </div>
                <span className="tag tag--soft">Легко добавить позже</span>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function ConsultantSection() {
  const { owner } = siteConfig;
  const tgUrl = getTelegramContactUrl('Здравствуйте, Юлия! Хочу проконсультироваться по Atomy.');
  const waUrl = owner.whatsappPhone
    ? `https://wa.me/${owner.whatsappPhone.replace(/\D/g, '')}?text=${encodeURIComponent('Здравствуйте, Юлия! Вопрос по Atomy.')}`
    : '';
  const initials = owner.name
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <section id="consultant" className="section">
      <div className="container">
        <div className="card consultant-card reveal" style={{ padding: 32, boxShadow: 'var(--shadow-sm)' }}>
          <div className="consultant-avatar">
            {owner.photoUrl ? (
              <img src={owner.photoUrl} alt={owner.name} loading="lazy" decoding="async" />
            ) : (
              <>
                <span>{initials}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--atomy-text-muted)', marginTop: 4 }}>
                  Фото Юлии
                </span>
              </>
            )}
          </div>

          <div>
            <div className="section-eyebrow">{owner.rank}</div>
            <h2 style={{ margin: '0 0 8px', fontSize: 30, color: 'var(--atomy-navy)' }}>{owner.name}</h2>
            <p style={{ margin: '0 0 18px', fontSize: 15.5, color: 'var(--atomy-text-secondary)', maxWidth: 620 }}>
              {owner.bio}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {tgUrl && (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    trackGoal('click_telegram', { place: 'consultant' });
                    openExternal(tgUrl);
                  }}
                >
                  <Send size={15} /> Telegram
                </button>
              )}
              {waUrl && (
                <button type="button" className="btn btn--outline" onClick={() => openExternal(waUrl)}>
                  <MessageCircle size={15} /> WhatsApp
                </button>
              )}
              {owner.vkUrl && (
                <button type="button" className="btn btn--outline" onClick={() => openExternal(owner.vkUrl)}>
                  VK
                </button>
              )}
              <button
                type="button"
                className="btn btn--outline-blue"
                onClick={() => {
                  trackGoal('click_register', { place: 'consultant' });
                  openExternal(owner.easyRegUrl);
                }}
              >
                Регистрация · ID {owner.sponsorId}
              </button>
            </div>
            {!tgUrl && (
              <div style={{ marginTop: 12, fontSize: 12, color: 'var(--atomy-text-muted)' }}>
                После добавления <code>telegramUsername</code> и <code>photoUrl</code> в <code>siteConfig.js</code> здесь появятся фото и прямая кнопка чата в Telegram.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <section id="faq" className="section section--tint">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Частые вопросы</div>
            <h2 className="section-title">Всё понятно до первого заказа</h2>
          </div>
        </div>

        <div className="faq-list reveal">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    style={{
                      flexShrink: 0,
                      transform: isOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>
                {isOpen && <div className="faq-a">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection({ onOpenCart }) {
  return (
    <section className="section">
      <div className="container">
        <div className="card final-cta-card reveal" style={{ textAlign: 'center', background: 'linear-gradient(180deg, #f3fbff 0%, #ffffff 100%)', borderColor: 'rgba(0,181,239,0.28)' }}>
          <h2 style={{ margin: '0 0 10px', fontSize: 'clamp(26px, 3.2vw, 38px)', color: 'var(--atomy-navy)' }}>
            Готовы попробовать Atomy без переплат?
          </h2>
          <p style={{ margin: '0 auto 24px', maxWidth: 560, fontSize: 15.5, color: 'var(--atomy-text-secondary)' }}>
            Откройте бесплатный личный кабинет под ID {siteConfig.owner.sponsorId} или отправьте свою подборку Юлии в Telegram.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => openExternal(siteConfig.owner.easyRegUrl)}
            >
              Зарегистрироваться бесплатно <ExternalLink size={16} />
            </button>
            <button type="button" className="btn btn--outline btn--lg" onClick={onOpenCart}>
              Открыть корзину
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
