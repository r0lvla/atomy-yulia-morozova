import React, { useMemo, useState } from 'react';
import { Check, Package, Search, ShoppingCart, X } from 'lucide-react';
import { CATEGORY_META } from '../data/staticContent';
import { calcDiscountPct, formatPv, formatRub } from '../lib/format';
import { hapticLight } from '../lib/telegram';

function pluralProducts(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'товар';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'товара';
  return 'товаров';
}

const PAGE_STEP = 16;

export default function CatalogSection({
  products,
  cartMap,
  priceMode,
  onChangePriceMode,
  onOpenProduct,
  onAddToCart,
}) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  const counts = useMemo(() => {
    const map = { all: products.length };
    products.forEach((p) => {
      const cat = p.category || 'other';
      map[cat] = (map[cat] || 0) + 1;
    });
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.nameEn || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.subCategory || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => (a.memberPrice || 0) - (b.memberPrice || 0));
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => (b.memberPrice || 0) - (a.memberPrice || 0));
    } else if (sortBy === 'pv_desc') {
      list = [...list].sort((a, b) => (b.pv || 0) - (a.pv || 0));
    }
    return list;
  }, [products, category, query, sortBy]);

  const shown = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - shown.length);

  return (
    <section id="catalog" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Официальная номенклатура · {products.length}</div>
            <h2 className="section-title">
              Каталог товаров <span style={{ color: 'var(--atomy-blue)' }}>Atomy</span>
            </h2>
            <p className="section-sub">
              Цены до и после бесплатной регистрации открыты сразу. Собирайте подборку в корзину, смотрите экономию и баллы PV — оформление напрямую через официальный ID или через Юлию в Telegram.
            </p>
          </div>

          <div className="price-switch" role="group" aria-label="Режим отображения цен">
            <button
              type="button"
              className={priceMode === 'both' ? 'is-active' : ''}
              onClick={() => onChangePriceMode('both')}
            >
              Обе цены
            </button>
            <button
              type="button"
              className={priceMode === 'member' ? 'is-active is-member' : ''}
              onClick={() => onChangePriceMode('member')}
            >
              С ID · выгоднее
            </button>
            <button
              type="button"
              className={priceMode === 'guest' ? 'is-active' : ''}
              onClick={() => onChangePriceMode('guest')}
            >
              Без регистрации
            </button>
          </div>
        </div>

        <div className="catalog-toolbar">
          <div className="category-pills" role="tablist" aria-label="Категории">
            {CATEGORY_META.filter((c) => c.id === 'all' || (counts[c.id] || 0) > 0).map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className={`pill ${category === cat.id ? 'is-active' : ''}`}
                onClick={() => {
                  setCategory(cat.id);
                  setVisibleCount(PAGE_STEP);
                }}
              >
                {cat.label}
                <span className="pill__count">{counts[cat.id] || 0}</span>
              </button>
            ))}
          </div>

          <div className="catalog-controls">
            <div className="search-box">
              <Search size={18} />
              <input
                id="catalog-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_STEP);
                }}
                placeholder="Поиск по названию или артикулу (например, R00505 или HemoHIM)..."
              />
              {query && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Очистить поиск"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              className="select-pill"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Сортировка"
            >
              <option value="popular">По популярности</option>
              <option value="price_asc">Сначала дешевле</option>
              <option value="price_desc">Сначала дороже</option>
              <option value="pv_desc">Максимум PV</option>
            </select>
          </div>
        </div>

        <div className="catalog-status">
          <span>
            Найдено: <strong>{filtered.length}</strong> {pluralProducts(filtered.length)}
          </span>
          {(query || category !== 'all') && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setQuery('');
                setCategory('all');
                setVisibleCount(PAGE_STEP);
              }}
            >
              Сбросить фильтры
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <Package size={36} color="#9ca3af" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ margin: '0 0 6px', color: 'var(--atomy-navy)' }}>Ничего не найдено</h3>
            <p style={{ margin: 0, color: 'var(--atomy-text-muted)' }}>
              Попробуйте изменить запрос или сбросить категорию.
            </p>
          </div>
        ) : (
          <div className="products-grid">
            {shown.map((product) => {
              const inCartQty = cartMap[product.sku] || 0;
              const disc = calcDiscountPct(product.guestPrice, product.memberPrice);
              return (
                <article
                  key={product.sku}
                  className="p-card"
                  onClick={() => onOpenProduct(product)}
                >
                  <div className="p-card__media">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} loading="lazy" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="p-card__placeholder">
                        <Package size={28} />
                        <span>{product.sku}</span>
                      </div>
                    )}

                    <div className="p-card__badges">
                      {!product.inStock && (
                        <span className="tag" style={{ background: 'rgba(17,24,39,0.78)', color: '#fff' }}>
                          Нет в наличии
                        </span>
                      )}
                      {product.badges?.includes('halal') && <span className="tag tag--halal">Halal</span>}
                      {product.badges?.includes('good_basket') && (
                        <span className="tag tag--cyan">Корзина добра</span>
                      )}
                      {product.inStock && product.badges?.includes('best') && (
                        <span className="tag tag--soft">Хит</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className={`p-card__quick-add ${inCartQty > 0 ? 'is-added' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        hapticLight();
                        onAddToCart(product);
                      }}
                      title={inCartQty > 0 ? `В корзине: ${inCartQty} шт.` : 'Добавить в корзину'}
                      aria-label={`Добавить ${product.name} в корзину`}
                    >
                      {inCartQty > 0 ? <Check size={18} /> : <ShoppingCart size={18} />}
                    </button>
                  </div>

                  <div className="p-card__body">
                    <div className="p-card__sku">{product.sku}{product.subCategory ? ` · ${product.subCategory}` : ''}</div>
                    <h3 className="p-card__title">{product.name}</h3>

                    <div className="p-card__prices">
                      {(priceMode === 'both' || priceMode === 'guest') && product.guestPrice > 0 && (
                        <div className={`price-row ${priceMode === 'both' ? 'price-row--guest-strike' : ''}`}>
                          <span>До рег.</span>
                          <strong>{formatRub(product.guestPrice)}</strong>
                        </div>
                      )}

                      {(priceMode === 'both' || priceMode === 'member') && product.memberPrice > 0 && (
                        <div className="price-row price-row--member">
                          <span>С ID</span>
                          <strong>{formatRub(product.memberPrice)}</strong>
                        </div>
                      )}

                      {product.pv > 0 && (
                        <div className="price-pv">
                          {formatPv(product.pv)}
                          {disc > 0 && <span>−{disc}% с ID</span>}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {remaining > 0 && (
          <div className="load-more-wrap">
            <button
              type="button"
              className="btn btn--outline-blue btn--lg"
              onClick={() => setVisibleCount((v) => v + PAGE_STEP)}
            >
              Показать ещё ({Math.min(remaining, PAGE_STEP)} из {remaining})
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setVisibleCount(filtered.length)}
            >
              Развернуть все {filtered.length}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
