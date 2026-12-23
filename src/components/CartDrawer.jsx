import React, { useState } from 'react';
import { Copy, Send, ShoppingBag, Trash2, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import {
  buildOrderText,
  copyToClipboard,
  formatPv,
  formatRub,
  getTelegramContactUrl,
} from '../lib/format';
import { callServerless, getTelegramUser, hapticSuccess, isInsideTelegram, openExternal } from '../lib/telegram';
import { trackGoal } from '../lib/metrika';

export default function CartDrawer({ open, items, onClose, onChangeQty, onRemove, onClear, onNotify }) {
  const tgUser = getTelegramUser();
  const [name, setName] = useState(tgUser?.first_name || '');
  const [contact, setContact] = useState(tgUser?.username ? `@${tgUser.username}` : '');
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);

  if (!open) return null;

  const totalGuest = items.reduce((s, i) => s + (i.guestPrice || 0) * i.qty, 0);
  const totalMember = items.reduce((s, i) => s + (i.memberPrice || 0) * i.qty, 0);
  const totalPv = items.reduce((s, i) => s + (i.pv || 0) * i.qty, 0);
  const savings = Math.max(0, totalGuest - totalMember);
  const pvGoal = 300000;
  const pvProgress = Math.min(100, Math.round((totalPv / pvGoal) * 100));

  const orderText = buildOrderText({
    items,
    totalGuest,
    totalMember,
    totalPv,
    customerName: name,
    comment,
  });

  const handleSendOrder = async () => {
    if (!items.length || sending) return;
    trackGoal('send_order_tg', { itemsCount: items.length, totalMember, totalPv });
    setSending(true);
    try {
      // 1. Inside Telegram Mini App with tgcloud backend -> direct RPC + SQLite + instant push to Yulia!
      if (isInsideTelegram()) {
        const res = await callServerless('createOrder', {
          items: items.map((i) => ({
            sku: i.sku,
            name: i.name,
            qty: i.qty,
            guestPrice: i.guestPrice,
            memberPrice: i.memberPrice,
            pv: i.pv,
          })),
          name,
          contact,
          comment,
        });
        if (res?.ok) {
          hapticSuccess();
          onNotify?.(`Заявка #${res.orderId} отправлена Юлии в Telegram!`);
          onClear();
          onClose();
          return;
        }
      }

      // 2. Standalone browser or tgcloud not attached yet -> copy order + open Telegram chat
      await copyToClipboard(orderText);
      const tgUrl = getTelegramContactUrl(orderText);
      if (tgUrl) {
        hapticSuccess();
        openExternal(tgUrl);
        onNotify?.('Текст заявки скопирован и открыт Telegram');
      } else {
        onNotify?.('Заявка скопирована в буфер — отправьте её Юлии в Telegram (укажите username в siteConfig.js)');
      }
    } catch {
      await copyToClipboard(orderText);
      onNotify?.('Не удалось отправить напрямую — заявка скопирована в буфер обмена');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Корзина">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h3>Корзина · {items.reduce((s, i) => s + i.qty, 0)} шт.</h3>
          <div style={{ display: 'flex', gap: 6 }}>
            {items.length > 0 && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={onClear}>
                Очистить
              </button>
            )}
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть корзину">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--atomy-text-muted)' }}>
              <ShoppingBag size={42} style={{ margin: '0 auto 12px', opacity: 0.45 }} />
              <h4 style={{ margin: '0 0 6px', color: 'var(--atomy-navy)' }}>Корзина пока пуста</h4>
              <p style={{ margin: 0, fontSize: 13.5 }}>
                Добавляйте товары из каталога или готовых наборов — здесь автоматически посчитаются экономия и баллы PV.
              </p>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div key={item.sku} className="cart-item">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} referrerPolicy="no-referrer" />
                  ) : (
                    <div
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 10,
                        background: 'var(--atomy-surface)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 10,
                        color: 'var(--atomy-text-muted)',
                      }}
                    >
                      {item.sku}
                    </div>
                  )}

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--atomy-text)', marginBottom: 4 }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--atomy-text-muted)' }}>
                      {formatRub(item.memberPrice)} × {item.qty} ·{' '}
                      <span style={{ color: 'var(--atomy-cyan)', fontWeight: 700 }}>{formatPv(item.pv * item.qty)}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <div className="qty-ctrl">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeQty(item.sku, -1);
                        }}
                        aria-label="Уменьшить"
                      >
                        −
                      </button>
                      <span data-testid={`qty-${item.sku}`}>{item.qty}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onChangeQty(item.sku, 1);
                        }}
                        aria-label="Увеличить"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.sku)}
                      style={{ border: 0, background: 'transparent', color: '#9ca3af', padding: 2 }}
                      aria-label="Удалить товар"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="card" style={{ marginTop: 18, padding: 14, background: 'var(--atomy-surface-tint)', borderColor: 'rgba(0,181,239,0.22)' }}>
                <div className="price-row" style={{ marginBottom: 4 }}>
                  <span>До регистрации</span>
                  <strong style={{ textDecoration: 'line-through', color: 'var(--atomy-text-muted)' }}>{formatRub(totalGuest)}</strong>
                </div>
                <div className="price-row price-row--member" style={{ marginBottom: 6 }}>
                  <span>После регистрации</span>
                  <strong>{formatRub(totalMember)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
                  <span style={{ color: 'var(--atomy-teal)' }}>Экономия: {formatRub(savings)}</span>
                  <span style={{ color: 'var(--atomy-cyan)' }}>{formatPv(totalPv)}</span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--atomy-text-muted)', marginBottom: 4 }}>
                    <span>Прогресс до статуса Агент (300 000 PV)</span>
                    <span>{pvProgress}%</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, background: '#fff', overflow: 'hidden' }}>
                    <div style={{ width: `${pvProgress}%`, height: '100%', background: 'var(--atomy-blue)', borderRadius: 999 }} />
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <div className="field">
                  <label htmlFor="cart-name">Ваше имя (необязательно)</label>
                  <input id="cart-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Анна" />
                </div>
                <div className="field">
                  <label htmlFor="cart-contact">Telegram / телефон для ответа</label>
                  <input id="cart-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="@username или +7..." />
                </div>
                <div className="field">
                  <label htmlFor="cart-comment">Комментарий (вопрос, город, ПВЗ)</label>
                  <textarea
                    id="cart-comment"
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Нужна помощь с регистрацией / доставкой..."
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-foot" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              className="btn btn--primary btn--lg btn--full"
              onClick={handleSendOrder}
              disabled={sending}
            >
              <Send size={16} />
              {sending ? 'Отправляем...' : 'Отправить заявку Юлии в TG'}
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={async () => {
                  await copyToClipboard(orderText);
                  onNotify?.('Список заказа скопирован');
                }}
              >
                <Copy size={14} /> Скопировать
              </button>
              <button
                type="button"
                className="btn btn--outline-blue btn--sm"
                onClick={() => {
                  trackGoal('click_register', { place: 'cart' });
                  openExternal(siteConfig.owner.easyRegUrl);
                }}
              >
                Оформить самому (ID)
              </button>
            </div>
            <div style={{ fontSize: 11, color: 'var(--atomy-text-muted)', textAlign: 'center' }}>
              Не собираем паспортные данные и ИНН — регистрация только на официальном m.atomy.ru.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
