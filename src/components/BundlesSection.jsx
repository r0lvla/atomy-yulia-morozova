import React, { useMemo } from 'react';
import { ShoppingCart, Sparkles } from 'lucide-react';
import { TASK_BUNDLES } from '../data/staticContent';
import { formatPv, formatRub } from '../lib/format';
import { hapticLight } from '../lib/telegram';

export default function BundlesSection({ products, onAddMany, onOpenQuiz }) {
  const resolvedBundles = useMemo(() => {
    return TASK_BUNDLES.map((b) => {
      const picked = [];
      const used = new Set();

      // Match by preferred SKUs first
      b.fallbackSkus.forEach((sku) => {
        const hit = products.find((p) => p.sku === sku);
        if (hit && !used.has(hit.sku)) {
          picked.push(hit);
          used.add(hit.sku);
        }
      });

      // Fill up to 3–4 relevant items by keyword if SKUs don't match current catalog
      if (picked.length < 3) {
        for (const kw of b.keywords) {
          if (picked.length >= 3) break;
          const match = products.find(
            (p) => !used.has(p.sku) && p.name.toLowerCase().includes(kw) && p.memberPrice > 0
          );
          if (match) {
            picked.push(match);
            used.add(match.sku);
          }
        }
      }

      const totalGuest = picked.reduce((s, p) => s + (p.guestPrice || 0), 0);
      const totalMember = picked.reduce((s, p) => s + (p.memberPrice || 0), 0);
      const totalPv = picked.reduce((s, p) => s + (p.pv || 0), 0);
      return { ...b, items: picked, totalGuest, totalMember, totalPv };
    }).filter((b) => b.items.length > 0);
  }, [products]);

  if (!resolvedBundles.length) return null;

  return (
    <section id="bundles" className="section section--tint">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Готовые решения</div>
            <h2 className="section-title">Наборы по задаче</h2>
            <p className="section-sub">
              Вместо долгого поиска среди сотен карточек — готовые связки, которые проще всего попробовать первыми.
            </p>
          </div>
          <button type="button" className="btn btn--outline-blue" onClick={onOpenQuiz}>
            <Sparkles size={16} />
            Подобрать под себя (30 сек)
          </button>
        </div>

        <div className="grid-2 reveal">
          {resolvedBundles.map((bundle) => (
            <div
              key={bundle.id}
              className="card card--hover bundle-card"
              style={{ '--bundle-accent': bundle.accent }}
            >
              <div>
                <span className="tag tag--soft" style={{ marginBottom: 10 }}>
                  {bundle.tag}
                </span>
                <h3>{bundle.title}</h3>
                <p>{bundle.subtitle}</p>
              </div>

              <ul className="bundle-items">
                {bundle.items.map((item) => (
                  <li key={item.sku}>
                    <span style={{ color: 'var(--atomy-text)' }}>{item.name}</span>
                    <strong style={{ whiteSpace: 'nowrap', color: 'var(--atomy-navy)' }}>
                      {formatRub(item.memberPrice)}
                    </strong>
                  </li>
                ))}
              </ul>

              <div className="bundle-totals">
                <div>
                  <div style={{ fontSize: 11.5, color: 'var(--atomy-text-muted)', textDecoration: 'line-through' }}>
                    {formatRub(bundle.totalGuest)}
                  </div>
                  <div style={{ fontSize: 19, fontWeight: 800, color: 'var(--atomy-price-red)' }}>
                    {formatRub(bundle.totalMember)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--atomy-cyan)' }}>
                    {formatPv(bundle.totalPv)}
                  </div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--atomy-teal)' }}>
                    Экономия {formatRub(bundle.totalGuest - bundle.totalMember)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn--primary btn--full"
                onClick={() => {
                  hapticLight();
                  onAddMany(bundle.items);
                }}
              >
                <ShoppingCart size={16} />
                Добавить набор в корзину
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
