import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import Header from './components/Header';
import Hero3D from './components/Hero3D';
import CatalogSection from './components/CatalogSection';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import BundlesSection from './components/BundlesSection';
import HemoHimSection from './components/HemoHimSection';
import QuizModal from './components/QuizModal';
import PromoModal from './components/PromoModal';
import RegGuideSection from './components/RegGuideSection';
import ChannelFeedSection from './components/ChannelFeedSection';
import BusinessSection from './components/BusinessSection';
import {
  CompareSection,
  ConsultantSection,
  DeliveryAndStatsSection,
  FaqSection,
  FinalCtaSection,
  PromoBanner,
  QualityAndCertsSection,
  ReviewsAndVideoSection,
} from './components/EditorialSections';
import Footer from './components/Footer';
import MobileTabBar from './components/MobileTabBar';
import { siteConfig } from './config/siteConfig';
import catalogData from './data/catalog.json';
import { initTelegramApp, openExternal } from './lib/telegram';
import { trackGoal } from './lib/metrika';

const CART_KEY = 'atomy_yulia_cart_v1';

export default function App() {
  const products = useMemo(() => (Array.isArray(catalogData) ? catalogData : catalogData.products || []), []);
  const [priceMode, setPriceMode] = useState('both'); // both | member | guest
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [cart, setCart] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    initTelegramApp();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  // Open product modal on deep-link hash (#R00505)
  useEffect(() => {
    const hash = window.location.hash.replace('#', '').trim();
    if (!hash) return;
    const hit = products.find((p) => p.sku?.toUpperCase() === hash.toUpperCase());
    if (hit) setSelectedProduct(hit);
  }, [products]);

  // Lightweight scroll reveal observer (reveals fast even on anchor jumps)
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '120px 0px 120px 0px' }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 2400);
  };

  const cartMap = useMemo(() => {
    const map = {};
    cart.forEach((i) => {
      map[i.sku] = i.qty;
    });
    return map;
  }, [cart]);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);

  const addToCart = (product) => {
    trackGoal('add_to_cart', { sku: product.sku });
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.sku === product.sku);
      if (idx >= 0) {
        return prev.map((it, n) => (n === idx ? { ...it, qty: Math.min(99, it.qty + 1) } : it));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const addManyToCart = (list) => {
    setCart((prev) => {
      const next = [...prev];
      list.forEach((product) => {
        const idx = next.findIndex((i) => i.sku === product.sku);
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: Math.min(99, next[idx].qty + 1) };
        } else {
          next.push({ ...product, qty: 1 });
        }
      });
      return next;
    });
    setCartOpen(true);
    notify(`Добавлено ${list.length} поз. в корзину`);
  };

  const changeQty = (sku, delta) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.sku === sku ? { ...i, qty: Math.min(99, (Number(i.qty) || 1) + delta) } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const jumpToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top">
      <Header
        cartCount={cartCount}
        onOpenCart={() => {
          trackGoal('open_cart');
          setCartOpen(true);
        }}
        onOpenQuiz={() => setQuizOpen(true)}
      />

      <main>
        <section className="hero">
          <div className="container hero__grid">
            <div>
              <div className="hero__pill">
                <Sparkles size={14} />
                {siteConfig.owner.rank} · {siteConfig.owner.name}
              </div>
              <h1 className="hero__title">
                Корейский <em>Atomy</em> — с выгодой до 20% и личным сопровождением
              </h1>
              <p className="hero__lead">
                Полный каталог из {products.length} позиций с ценами до и после бесплатной регистрации, расчётом баллов PV, умным подбором ухода и прямой ссылкой на ID <strong>{siteConfig.owner.sponsorId}</strong>.
              </p>

              <div className="hero__cta">
                <button
                  type="button"
                  className="btn btn--primary btn--lg"
                  onClick={() => {
                    trackGoal('click_register', { place: 'hero' });
                    openExternal(siteConfig.owner.easyRegUrl);
                  }}
                >
                  Зарегистрироваться · 0 ₽ <ExternalLink size={16} />
                </button>
                <button type="button" className="btn btn--outline btn--lg" onClick={jumpToCatalog}>
                  Смотреть каталог <ArrowRight size={16} />
                </button>
                <button type="button" className="btn btn--ghost btn--lg" onClick={() => setQuizOpen(true)}>
                  Подбор ухода (30 сек)
                </button>
              </div>

              <div className="hero__trust">
                <div className="trust-chip">
                  <strong>{products.length}</strong>
                  <span>товаров из РФ</span>
                </div>
                <div className="trust-chip">
                  <strong>0 ₽</strong>
                  <span>рег. и ПВЗ</span>
                </div>
                <div className="trust-chip">
                  <strong>{siteConfig.owner.sponsorId}</strong>
                  <span>официальный ID</span>
                </div>
              </div>
            </div>

            <Hero3D
              onJumpToCatalog={jumpToCatalog}
              onOpenPromo={() => {
                trackGoal('click_promo', { id: siteConfig.heroPromo?.id || 'promo' });
                setPromoOpen(true);
              }}
            />
          </div>
        </section>

        <CatalogSection
          products={products}
          cartMap={cartMap}
          priceMode={priceMode}
          onChangePriceMode={setPriceMode}
          onOpenProduct={(p) => {
            trackGoal('open_product', { sku: p.sku });
            setSelectedProduct(p);
          }}
          onAddToCart={addToCart}
        />

        <BundlesSection
          products={products}
          onAddMany={addManyToCart}
          onOpenQuiz={() => setQuizOpen(true)}
        />

        <HemoHimSection
          products={products}
          onOpenProduct={(p) => {
            trackGoal('open_product', { sku: p.sku });
            setSelectedProduct(p);
          }}
          onAddToCart={addToCart}
        />

        <CompareSection />
        <PromoBanner onOpenQuiz={() => setQuizOpen(true)} />
        <QualityAndCertsSection />
        <RegGuideSection onNotify={notify} />
        <DeliveryAndStatsSection />
        <ReviewsAndVideoSection />
        <ChannelFeedSection />
        <ConsultantSection />
        <BusinessSection />
        <FaqSection />
        <FinalCtaSection onOpenCart={() => setCartOpen(true)} />
      </main>

      <Footer />

      <MobileTabBar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <ProductModal
        product={selectedProduct}
        onClose={() => {
          setSelectedProduct(null);
          if (window.location.hash) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
        onAddToCart={addToCart}
        onNotify={notify}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onChangeQty={changeQty}
        onRemove={(sku) => setCart((prev) => prev.filter((i) => i.sku !== sku))}
        onClear={() => setCart([])}
        onNotify={notify}
      />

      <QuizModal
        open={quizOpen}
        products={products}
        onClose={() => setQuizOpen(false)}
        onAddMany={addManyToCart}
      />

      {promoOpen && siteConfig.heroPromo?.enabled && (
        <PromoModal
          promo={siteConfig.heroPromo}
          products={products}
          onClose={() => setPromoOpen(false)}
          onAddMany={addManyToCart}
          onAddOne={(p) => {
            addToCart(p);
            notify(`${p.name} добавлен в корзину`);
          }}
          onOpenProduct={(p) => {
            trackGoal('open_product', { sku: p.sku });
            setSelectedProduct(p);
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
