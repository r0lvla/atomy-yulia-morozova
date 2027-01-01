import React, { useEffect } from 'react';
import { Calendar, Gift, Package, ShoppingCart, Sparkles, X, ExternalLink } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { formatPv, formatRub } from '../lib/format';
import { hapticLight, openExternal } from '../lib/telegram';

const RULE_ICONS = {
  calendar: Calendar,
  box: Package,
  gift: Gift,
};

export default function PromoModal({ promo, products, onClose, onAddMany, onAddOne, onOpenProduct }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const featured = (promo.featuredSkus || [])
    .map((sku) => products.find((p) => p.sku === sku))
    .filter(Boolean);

  const isSingleGift = Boolean(promo.rules?.length && featured.length === 1);
  const isLavender = promo.theme === 'lavender';

  const totalGuest = featured.reduce((s, p) => s + (p.guestPrice || 0), 0);
  const totalMember = featured.reduce((s, p) => s + (p.memberPrice || 0), 0);
  const totalPv = featured.reduce((s, p) => s + (p.pv || 0), 0);
  const savings = Math.max(0, totalGuest - totalMember);

  return (
    <div className="drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center', padding: 16 }} onClick={onClose}>
      <div
        className={`card promo-modal ${isLavender ? 'promo-modal--lavender' : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={promo.title}
      >
        <div className="promo-modal__head">
          <div>
            <div className={`promo-modal__eyebrow ${isLavender ? 'promo-modal__eyebrow--lavender' : ''}`}>
              <Sparkles size={13} />
              {promo.badge || 'Акция Atomy'}
            </div>
            <h3>{promo.title}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={18} />
          </button>
        </div>

        <p className="promo-modal__desc">{promo.fullDescription || promo.subtitle}</p>

        {isSingleGift ? (
          <div className="promo-single">
            {featured[0] && (
              <div
                className="promo-single__card"
                onClick={() => {
                  onClose();
                  onOpenProduct(featured[0]);
                }}
              >
                <div className="promo-single__media">
                  {featured[0].imageUrl && (
                    <img src={featured[0].imageUrl} alt={featured[0].name} loading="lazy" referrerPolicy="no-referrer" />
                  )}
                </div>
                <div className="promo-single__info">
                  <span className="promo-single__badge">{promo.giftLabel || 'Подарок по акции'}</span>
                  <div className="promo-item__sku">Код товара: {featured[0].sku}</div>
                  <div className="promo-single__name">{featured[0].name}</div>
                  <div className="promo-single__val">
                    Обычная цена: <s>{formatRub(featured[0].guestPrice)}</s> / {formatRub(featured[0].memberPrice)} с ID ·{' '}
                    <strong>по акции — 0 ₽ в подарок</strong>
                  </div>
                </div>
              </div>
            )}

            <ul className="promo-rules">
              {promo.rules.map((r, idx) => {
                const Icon = RULE_ICONS[r.icon] || Gift;
                return (
                  <li key={idx}>
                    <Icon size={17} />
                    <span>{r.text}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="promo-modal__grid">
            {featured.map((p) => (
              <div
                key={p.sku}
                className="promo-item"
                onClick={() => {
                  onClose();
                  onOpenProduct(p);
                }}
              >
                <div className="promo-item__media">
                  {p.imageUrl && <img src={p.imageUrl} alt={p.name} loading="lazy" referrerPolicy="no-referrer" />}
                </div>
                <div className="promo-item__sku">{p.sku}</div>
                <div className="promo-item__name">{p.name}</div>
                <div className="promo-item__prices">
                  {p.guestPrice > 0 && <span className="promo-item__guest">{formatRub(p.guestPrice)}</span>}
                  <strong>{formatRub(p.memberPrice)}</strong>
                </div>
                <div className="promo-item__pv">{formatPv(p.pv)}</div>
                <button
                  type="button"
                  className="btn btn--outline-blue btn--sm btn--full"
                  onClick={(e) => {
                    e.stopPropagation();
                    hapticLight();
                    onAddOne(p);
                  }}
                >
                  <ShoppingCart size={14} /> В корзину
                </button>
              </div>
            ))}
          </div>
        )}

        <div className={`promo-modal__summary ${isLavender ? 'promo-modal__summary--lavender' : ''}`}>
          {isSingleGift ? (
            <>
              <div>
                <span className="promo-modal__sum-label">Оформление на официальном сайте</span>
                <div className="promo-modal__sum-val">
                  <strong>Все склады РФ</strong>
                  <span className="promo-modal__save">1 подарок на чек</span>
                </div>
              </div>
              <div className="promo-modal__actions">
                <button
                  type="button"
                  className="btn btn--primary btn--lg"
                  onClick={() => openExternal(siteConfig.owner.easyRegUrl)}
                >
                  Регистрация · 0 ₽ <ExternalLink size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    onClose();
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  К каталогу
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
                  Закрыть
                </button>
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="promo-modal__sum-label">Подборка из {featured.length} товаров с ID</span>
                <div className="promo-modal__sum-val">
                  <strong>{formatRub(totalMember)}</strong>
                  {savings > 0 && <span className="promo-modal__save">экономия {formatRub(savings)}</span>}
                  <span className="promo-modal__pv-total">{formatPv(totalPv)}</span>
                </div>
              </div>
              <div className="promo-modal__actions">
                <button
                  type="button"
                  className="btn btn--primary btn--lg"
                  onClick={() => {
                    hapticLight();
                    onAddMany(featured);
                    onClose();
                  }}
                >
                  <ShoppingCart size={16} /> Добавить всё в корзину
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
                  Закрыть
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
