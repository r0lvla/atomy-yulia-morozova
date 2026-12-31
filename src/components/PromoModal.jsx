import React, { useEffect } from 'react';
import { ShoppingCart, Sparkles, X } from 'lucide-react';
import { formatPv, formatRub } from '../lib/format';
import { hapticLight } from '../lib/telegram';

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

  const totalGuest = featured.reduce((s, p) => s + (p.guestPrice || 0), 0);
  const totalMember = featured.reduce((s, p) => s + (p.memberPrice || 0), 0);
  const totalPv = featured.reduce((s, p) => s + (p.pv || 0), 0);
  const savings = Math.max(0, totalGuest - totalMember);

  return (
    <div className="drawer-backdrop" style={{ justifyContent: 'center', alignItems: 'center', padding: 16 }} onClick={onClose}>
      <div
        className="card promo-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={promo.title}
      >
        <div className="promo-modal__head">
          <div>
            <div className="promo-modal__eyebrow">
              <Sparkles size={13} />
              {promo.badge || 'Новогодняя витрина'}
            </div>
            <h3>{promo.title}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <X size={18} />
          </button>
        </div>

        <p className="promo-modal__desc">{promo.fullDescription || promo.subtitle}</p>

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

        <div className="promo-modal__summary">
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
        </div>
      </div>
    </div>
  );
}
