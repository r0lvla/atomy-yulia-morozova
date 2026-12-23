import React from 'react';
import { LayoutGrid, Search, Send, ShoppingBag } from 'lucide-react';
import { getTelegramContactUrl } from '../lib/format';
import { openExternal } from '../lib/telegram';
import { trackGoal } from '../lib/metrika';

export default function MobileTabBar({ cartCount, onOpenCart }) {
  const tgUrl = getTelegramContactUrl('Здравствуйте, Юлия! Вопрос по Atomy.');

  const focusSearch = () => {
    const el = document.getElementById('catalog-search');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => el.focus(), 350);
    }
  };

  return (
    <>
      {tgUrl && (
        <button
          type="button"
          className="fab-tg"
          onClick={() => {
            trackGoal('click_telegram', { place: 'fab' });
            openExternal(tgUrl);
          }}
          aria-label="Написать Юлии в Telegram"
          title="Написать Юлии в Telegram"
        >
          <Send size={22} />
        </button>
      )}

      <nav className="mobile-tabbar" aria-label="Мобильная навигация">
        <a href="#catalog">
          <LayoutGrid size={20} />
          <span>Каталог</span>
        </a>
        <button type="button" onClick={focusSearch}>
          <Search size={20} />
          <span>Поиск</span>
        </button>
        <button type="button" onClick={onOpenCart}>
          <ShoppingBag size={20} />
          {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          <span>Корзина</span>
        </button>
        <a href="#consultant" className="is-primary">
          <Send size={20} />
          <span>Юлия</span>
        </a>
      </nav>
    </>
  );
}
