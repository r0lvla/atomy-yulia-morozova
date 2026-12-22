import React, { useMemo } from 'react';
import { ArrowRight, ShoppingCart } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { formatPv, formatRub } from '../lib/format';
import { openExternal } from '../lib/telegram';

/**
 * Тематическая секция флагмана HemoHIM.
 * Фирменная гравюра дудника Angelica gigas и коралловый акцент #EF5B2A
 * (из вашего брифа ATOMY Bookmark) используются ТОЛЬКО внутри этого блока.
 */
export default function HemoHimSection({ products, onOpenProduct, onAddToCart }) {
  const hemohim = useMemo(
    () =>
      products.find(
        (p) =>
          p.name.toLowerCase().includes('хемохим') ||
          (p.nameEn || '').toLowerCase().includes('hemohim')
      ) || null,
    [products]
  );

  if (!siteConfig.features.showHemoHimSpotlight) return null;

  return (
    <section id="hemohim" className="hemohim-section">
      <img
        src="./assets/angelica-gigas.svg"
        alt=""
        aria-hidden="true"
        className="hemohim-botanical hemohim-botanical--top"
      />
      <img
        src="./assets/angelica-gigas.svg"
        alt=""
        aria-hidden="true"
        className="hemohim-botanical hemohim-botanical--bottom"
      />

      <div className="container">
        <div className="hemohim-grid reveal">
          <div>
            <div className="hemohim-eyebrow">Флагман Atomy · Корейская разработка KAERI</div>
            <h2 className="hemohim-title">
              Atomy <span>HemoHIM</span> — растительный комплекс с дудником гигантским
            </h2>
            <p className="hemohim-copy">
              Запатентованная формула на основе экстрактов корейского дудника (<em>Angelica gigas</em>), жгун-корня и пиона.
              Один из самых узнаваемых продуктов Atomy по всему миру — в официальном каталоге Atomy Rus со всеми сертификатами и доставкой со складов РФ.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
              <span className="tag tag--coral">Angelica gigas</span>
              <span className="tag tag--coral">Индивидуальные саше</span>
              <span className="tag tag--coral">Не является лекарством</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
              {hemohim && (
                <button
                  type="button"
                  className="btn btn--coral btn--lg"
                  onClick={() => onAddToCart(hemohim)}
                >
                  <ShoppingCart size={18} />
                  Добавить в корзину
                </button>
              )}
              <button
                type="button"
                className="btn btn--outline btn--lg"
                onClick={() =>
                  hemohim ? onOpenProduct(hemohim) : openExternal(siteConfig.owner.easyRegUrl)
                }
              >
                Подробнее <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="hemohim-card">
            {hemohim?.imageUrl && (
              <div
                style={{
                  aspectRatio: '1 / 1',
                  borderRadius: 16,
                  overflow: 'hidden',
                  background: '#faf7f6',
                  marginBottom: 16,
                }}
              >
                <img
                  src={hemohim.imageUrl}
                  alt={hemohim.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
            <div style={{ fontSize: 12, color: 'var(--hemohim-muted)', marginBottom: 4 }}>
              {hemohim?.sku || 'Официальная позиция Atomy Rus'}
            </div>
            <h3 style={{ margin: '0 0 10px', fontSize: 20, color: 'var(--hemohim-ink)' }}>
              {hemohim?.name || 'Атоми ХемоХИМ'}
            </h3>
            {hemohim && (
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--hemohim-muted)', textDecoration: 'line-through' }}>
                    {formatRub(hemohim.guestPrice)} до рег.
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--hemohim-coral)' }}>
                    {formatRub(hemohim.memberPrice)}
                  </div>
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--atomy-cyan)' }}>
                  {formatPv(hemohim.pv)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
