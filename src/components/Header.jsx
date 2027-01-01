import React, { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X, Send, Sparkles } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { openExternal } from '../lib/telegram';
import { getTelegramContactUrl } from '../lib/format';
import { trackGoal } from '../lib/metrika';

const NAV_LINKS = [
  { href: '#catalog', label: 'Каталог' },
  { href: '#bundles', label: 'Наборы' },
  { href: '#hemohim', label: 'HemoHIM' },
  { href: '#register', label: 'Как заказать' },
  { href: '#business', label: 'Бизнес' },
  { href: '#faq', label: 'FAQ' },
  { href: '#consultant', label: 'Контакты' },
];

export default function Header({ cartCount, onOpenCart, onOpenQuiz }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const tgUrl = getTelegramContactUrl('Здравствуйте, Юлия! Подскажите по продукции Atomy.');
  const isNewYear = Boolean(
    siteConfig.heroPromo?.headerTheme === 'newyear' ||
      (siteConfig.heroPromo?.enabled && siteConfig.heroPromo?.theme === 'newyear')
  );

  return (
    <>
      {siteConfig.owner.slogan && (
        <div className={`slogan-bar ${isNewYear ? 'slogan-bar--newyear' : ''}`}>
          <div className="container slogan-bar__inner">
            <span className="slogan-bar__spark" aria-hidden="true">✦</span>
            <span className="slogan-bar__text">{siteConfig.owner.slogan}</span>
            <span className="slogan-bar__spark" aria-hidden="true">✦</span>
          </div>
        </div>
      )}
      <header className={`header ${scrolled ? 'header--scrolled' : ''} ${isNewYear ? 'header--newyear' : ''}`}>
        {isNewYear && <div className="header__snow" aria-hidden="true" />}
        <div className="container header__inner">
          <a href="#top" className="brand" aria-label="На главную">
            <img
              src={isNewYear ? './assets/atomy-logo-newyear.svg' : './assets/atomy-logo-blue.svg'}
              alt="Atomy"
              className={`brand__logo-img ${isNewYear ? 'brand__logo-img--ny' : ''}`}
              width={isNewYear ? '88' : '76'}
              height={isNewYear ? '43' : '39'}
            />
            <span className="brand__meta">
              <span className="brand__role">{siteConfig.owner.rank}</span>
              <span className="brand__name">{siteConfig.owner.name}</span>
            </span>
          </a>

          <nav className="nav" aria-label="Основная навигация">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="nav__link">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header__actions">
            <button
              type="button"
              className="icon-btn"
              onClick={onOpenQuiz}
              title="Подобрать уход за 30 секунд"
              aria-label="Подбор ухода"
            >
              <Sparkles size={18} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onOpenCart}
              aria-label="Открыть корзину"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
            </button>

            <button
              type="button"
              className="btn btn--primary btn--sm header__reg-desktop"
              onClick={() => {
                trackGoal('click_register', { place: 'header' });
                openExternal(siteConfig.owner.easyRegUrl);
              }}
            >
              Регистрация · 0 ₽
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Открыть меню"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 320 }}>
            <div className="drawer-head">
              <h3>Навигация</h3>
              <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Закрыть">
                <X size={18} />
              </button>
            </div>
            <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="btn btn--ghost"
                  style={{ justifyContent: 'flex-start', minHeight: 44 }}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                className="btn btn--outline-blue btn--full"
                style={{ marginTop: 12 }}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenQuiz();
                }}
              >
                <Sparkles size={16} />
                Квиз подбора ухода
              </button>
            </div>
            <div className="drawer-foot" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn btn--primary btn--full"
                onClick={() => {
                  trackGoal('click_register', { place: 'mobile_menu' });
                  openExternal(siteConfig.owner.easyRegUrl);
                }}
              >
                Регистрация · 0 ₽
              </button>
              {tgUrl && (
                <button
                  type="button"
                  className="btn btn--outline btn--full"
                  onClick={() => {
                    trackGoal('click_telegram', { place: 'mobile_menu' });
                    openExternal(tgUrl);
                  }}
                >
                  <Send size={15} />
                  Написать в Telegram
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
