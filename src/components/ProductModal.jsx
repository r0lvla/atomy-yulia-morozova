import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Info, Package, ShoppingCart, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { copyToClipboard, formatPv, formatRub, getAtomyProductUrl } from '../lib/format';
import { hapticLight, openExternal } from '../lib/telegram';

export default function ProductModal({ product, onClose, onAddToCart, onNotify }) {
  const [tab, setTab] = useState('about');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTab('about');
    if (product?.sku) {
      window.history.replaceState(null, '', `#${product.sku}`);
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const savings = Math.max(0, (product.guestPrice || 0) - (product.memberPrice || 0));
  const officialUrl = getAtomyProductUrl(product.sku);

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#${product.sku}`;
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      onNotify?.(`Ссылка на ${product.sku} скопирована`);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Закрыть карточку">
          <X size={18} />
        </button>

        <div className="product-modal-grid">
          <div>
            <div className="product-modal-media">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} referrerPolicy="no-referrer" />
              ) : (
                <div className="p-card__placeholder">
                  <Package size={44} />
                  <span>{product.sku}</span>
                </div>
              )}
            </div>

            {product.stock && product.stock.length > 0 && (
              <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {product.stock.map((s) => (
                  <span key={s} className="tag tag--soft">
                    Склад: {s}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
              <span className="tag tag--soft">Артикул: {product.sku}</span>
              {product.badges?.includes('halal') && <span className="tag tag--halal">Halal</span>}
              {product.badges?.includes('good_basket') && <span className="tag tag--cyan">Корзина добра</span>}
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleCopyLink}
                style={{ marginLeft: 'auto' }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Скопировано' : 'Ссылка'}
              </button>
            </div>

            <h2 style={{ margin: '0 0 6px', fontSize: 23, lineHeight: 1.25, color: 'var(--atomy-navy)' }}>
              {product.name}
            </h2>
            {product.nameEn && (
              <div style={{ fontSize: 13.5, color: 'var(--atomy-text-muted)', marginBottom: 14 }}>
                {product.nameEn}
              </div>
            )}

            <div className="card" style={{ padding: 16, background: 'var(--atomy-surface)', borderColor: 'var(--atomy-border)' }}>
              {product.guestPrice > 0 && (
                <div className="price-row" style={{ marginBottom: 4 }}>
                  <span>Цена до регистрации</span>
                  <strong style={{ textDecoration: 'line-through', color: 'var(--atomy-text-muted)' }}>
                    {formatRub(product.guestPrice)}
                  </strong>
                </div>
              )}
              {product.memberPrice > 0 && (
                <div className="price-row price-row--member" style={{ marginBottom: 4 }}>
                  <span>Цена после регистрации (ID {siteConfig.owner.sponsorId})</span>
                  <strong>{formatRub(product.memberPrice)}</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--atomy-cyan)' }}>
                  {formatPv(product.pv)}
                </span>
                {savings > 0 && (
                  <span className="tag tag--cyan">Экономия {formatRub(savings)}</span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="btn btn--primary btn--lg btn--full"
                onClick={() => {
                  hapticLight();
                  onAddToCart(product);
                  onNotify?.('Товар добавлен в корзину');
                }}
              >
                <ShoppingCart size={18} />
                Добавить в корзину (расчёт + TG Юлии)
              </button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn--outline-blue btn--sm"
                  onClick={() => openExternal(siteConfig.owner.easyRegUrl)}
                >
                  Регистрация · 0 ₽
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => openExternal(officialUrl)}
                >
                  На atomy.ru <ExternalLink size={13} />
                </button>
              </div>
            </div>

            <div className="modal-tabs" role="tablist">
              {[
                { id: 'about', label: 'Обзор' },
                { id: 'how', label: 'Как купить дешевле' },
                { id: 'official', label: 'О товаре на atomy.ru' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`modal-tab ${tab === t.id ? 'is-active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)', lineHeight: 1.6 }}>
              {tab === 'about' && (
                <p style={{ margin: 0 }}>
                  {product.description ||
                    `Позиция официального каталога Atomy Russia (${product.sku}). Подробный состав, сертификаты, отзывы покупателей и актуальное наличие по складам (МСК/ВЛД/НСК/ЯКТ) доступны на карточке товара на atomy.ru.`}
                </p>
              )}
              {tab === 'how' && (
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <Info size={16} color="#00b5ef" style={{ flexShrink: 0, marginTop: 2 }} />
                  <p style={{ margin: 0 }}>
                    Переход просто на <code>atomy.ru</code> не закрепляет покупку за спонсором. Чтобы получить клубную цену{' '}
                    <strong>{formatRub(product.memberPrice)}</strong> и баллы <strong>{formatPv(product.pv)}</strong>, сначала
                    пройдите бесплатную регистрацию по ссылке Юлии (ID {siteConfig.owner.sponsorId}) или добавьте товар в корзину
                    и отправьте заявку в Telegram.
                  </p>
                </div>
              )}
              {tab === 'official' && (
                <p style={{ margin: 0 }}>
                  Официальная страница товара:{' '}
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: 'var(--atomy-blue-dark)', textDecoration: 'underline' }}
                  >
                    atomy.ru/product/{product.sku}
                  </a>
                  . Вы можете добавить его в корзину здесь и сразу сравнить выгоду с другими позициями.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
