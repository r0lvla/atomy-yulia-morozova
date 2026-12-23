import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Info, Loader2, Package, ShoppingCart, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { copyToClipboard, formatPv, formatRub, getAtomyProductUrl } from '../lib/format';
import { hapticLight, openExternal } from '../lib/telegram';
import { trackGoal } from '../lib/metrika';

let detailsCachePromise = null;
function loadDetailsMap() {
  if (!detailsCachePromise) {
    detailsCachePromise = fetch('./data/details.json')
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return detailsCachePromise;
}

export default function ProductModal({ product, onClose, onAddToCart, onNotify }) {
  const [tab, setTab] = useState('about');
  const [copied, setCopied] = useState(false);
  const [details, setDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [activePhoto, setActivePhoto] = useState('');

  useEffect(() => {
    setTab('about');
    setActivePhoto(product?.imageUrl || '');
    if (!product?.sku) return undefined;

    window.history.replaceState(null, '', `#${product.sku}`);
    let alive = true;
    setLoadingDetails(true);
    loadDetailsMap().then((map) => {
      if (!alive) return;
      const d = map?.[product.sku] || null;
      setDetails(d);
      if (d?.gallery?.length) {
        setActivePhoto(d.gallery[0]);
      }
      setLoadingDetails(false);
    });

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      alive = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const savings = Math.max(0, (product.guestPrice || 0) - (product.memberPrice || 0));
  const officialUrl = getAtomyProductUrl(product.sku);
  const gallery = details?.gallery?.length ? details.gallery : product.imageUrl ? [product.imageUrl] : [];
  const editorImages = details?.editorImages || [];
  const warehouses = details?.warehouses || {};
  const warehouseKeys = Object.keys(warehouses);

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
          <div style={{ minWidth: 0 }}>
            <div className="product-modal-media">
              {activePhoto ? (
                <img src={activePhoto} alt={product.name} referrerPolicy="no-referrer" />
              ) : (
                <div className="p-card__placeholder">
                  <Package size={44} />
                  <span>{product.sku}</span>
                </div>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="gallery-thumbs" role="tablist" aria-label="Фото товара">
                {gallery.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    className={`gallery-thumb ${activePhoto === src ? 'is-active' : ''}`}
                    onClick={() => setActivePhoto(src)}
                    aria-label={`Фото ${idx + 1}`}
                  >
                    <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}

            {warehouseKeys.length > 0 && (
              <div className="warehouse-row">
                {warehouseKeys.map((wh) => {
                  const ok = Boolean(warehouses[wh]);
                  return (
                    <span key={wh} className={`wh-chip ${ok ? 'wh-chip--in' : 'wh-chip--out'}`}>
                      {wh}: {ok ? 'В наличии' : 'Нет'}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
              <span className="tag tag--soft">Артикул: {product.sku}</span>
              {!product.inStock && (
                <span className="tag" style={{ background: 'rgba(17,24,39,0.8)', color: '#fff' }}>
                  Распродано
                </span>
              )}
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

            <h2 style={{ margin: '0 0 8px', fontSize: 22, lineHeight: 1.25, color: 'var(--atomy-navy)' }}>
              {product.name}
            </h2>

            {details?.summary && (
              <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--atomy-text-secondary)', lineHeight: 1.5 }}>
                {details.summary}
              </p>
            )}

            <div className="card" style={{ padding: 14, background: 'var(--atomy-surface)', borderColor: 'var(--atomy-border)' }}>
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
                  <span>С ID {siteConfig.owner.sponsorId}</span>
                  <strong>{formatRub(product.memberPrice)}</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--atomy-cyan)' }}>
                  {formatPv(product.pv)}
                </span>
                {savings > 0 && (
                  <span className="tag tag--cyan">Экономия {formatRub(savings)}</span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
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
                Добавить в корзину
              </button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn--outline-blue btn--sm"
                  onClick={() => {
                    trackGoal('click_register', { place: 'product_modal', sku: product.sku });
                    openExternal(siteConfig.owner.easyRegUrl);
                  }}
                >
                  Регистрация · 0 ₽
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => openExternal(officialUrl)}
                >
                  Оригинал <ExternalLink size={13} />
                </button>
              </div>
            </div>

            <div className="modal-tabs" role="tablist">
              {[
                { id: 'about', label: `Описание${editorImages.length ? ` (${editorImages.length})` : ''}` },
                { id: 'how', label: 'Как купить дешевле' },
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

            {tab === 'how' && (
              <div style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)', lineHeight: 1.6, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <Info size={16} color="#00b5ef" style={{ flexShrink: 0, marginTop: 2 }} />
                <p style={{ margin: 0 }}>
                  Чтобы получить клубную цену <strong>{formatRub(product.memberPrice)}</strong> и баллы{' '}
                  <strong>{formatPv(product.pv)}</strong>, пройдите бесплатную регистрацию по ссылке Юлии (ID{' '}
                  {siteConfig.owner.sponsorId}) или добавьте товар в корзину и отправьте заявку в Telegram.
                </p>
              </div>
            )}

            {tab === 'about' && (
              <div style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)', lineHeight: 1.55 }}>
                {loadingDetails ? (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--atomy-text-muted)', padding: '12px 0' }}>
                    <Loader2 size={16} className="spin" /> Загружаем официальное описание...
                  </div>
                ) : editorImages.length > 0 ? (
                  <p style={{ margin: 0 }}>
                    Полная официальная карточка с составом, способом применения и сертификацией расположена ниже — никуда переходить не нужно.
                  </p>
                ) : (
                  <p style={{ margin: 0 }}>
                    {details?.summary || product.name}. Для этой позиции подробный лист описания доступен на{' '}
                    <a
                      href={officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--atomy-blue-dark)', textDecoration: 'underline' }}
                    >
                      atomy.ru/product/{product.sku}
                    </a>
                    .
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Full-width official Atomy Russia Russian description infographics inside the modal! */}
        {tab === 'about' && editorImages.length > 0 && (
          <div className="detail-infographics">
            <div className="detail-infographics__head">
              Официальное описание Atomy Russia · {product.sku}
            </div>
            {editorImages.map((src, idx) => (
              <img
                key={src}
                src={src}
                alt={`${product.name} — описание ${idx + 1}`}
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
