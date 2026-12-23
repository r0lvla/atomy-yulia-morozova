import React, { useState } from 'react';
import { X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

export default function Footer() {
  const [legalModal, setLegalModal] = useState(null); // 'terms' | 'privacy' | null
  const [cookieOk, setCookieOk] = useState(() => {
    try {
      return localStorage.getItem('atomy_cookie_ok') === '1';
    } catch {
      return false;
    }
  });

  const acceptCookie = () => {
    setCookieOk(true);
    try {
      localStorage.setItem('atomy_cookie_ok', '1');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer__grid">
            <div>
              <img
                src="./assets/atomy-logo-white.svg"
                alt="Atomy"
                style={{ height: 42, width: 'auto', marginBottom: 12 }}
              />
              <p style={{ margin: 0, fontSize: 13.5, color: '#b8c0c7', maxWidth: 420 }}>
                {siteConfig.owner.statusLabel} — {siteConfig.owner.rank} {siteConfig.owner.name} (ID {siteConfig.owner.sponsorId}).
                Сайт носит информационно-справочный характер и не является официальным сайтом ООО «Атоми Рус».
              </p>
            </div>

            <div>
              <strong style={{ color: '#fff', fontSize: 14 }}>Разделы</strong>
              <ul className="footer__links">
                <li><a href="#catalog">Каталог товаров</a></li>
                <li><a href="#bundles">Наборы по задаче</a></li>
                <li><a href="#hemohim">Atomy HemoHIM</a></li>
                <li><a href="#register">Как зарегистрироваться</a></li>
                <li><a href="#business">Бизнес и бинар</a></li>
              </ul>
            </div>

            <div>
              <strong style={{ color: '#fff', fontSize: 14 }}>Поддержка и документы</strong>
              <ul className="footer__links">
                <li>
                  <a href={siteConfig.atomyOfficial.siteUrl} target="_blank" rel="noopener noreferrer">
                    Официальный сайт atomy.ru
                  </a>
                </li>
                <li>
                  <a href={siteConfig.atomyOfficial.supportBot} target="_blank" rel="noopener noreferrer">
                    @Atomy_Russia_Support_bot
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    style={{ background: 'none', border: 0, padding: 0, color: '#d9d9d9', fontSize: 13.5, textAlign: 'left' }}
                    onClick={() => setLegalModal('terms')}
                  >
                    Пользовательское соглашение
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    style={{ background: 'none', border: 0, padding: 0, color: '#d9d9d9', fontSize: 13.5, textAlign: 'left' }}
                    onClick={() => setLegalModal('privacy')}
                  >
                    Политика конфиденциальности
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer__legal">
            <span>
              Все права на товарные знаки, логотип и материалы принадлежат Atomy Co., Ltd и ООО «Атоми Рус».
            </span>
            <span>
              Поддержка ООО «Атоми Рус»: {siteConfig.atomyOfficial.supportPhone} · {siteConfig.atomyOfficial.supportEmail}
            </span>
          </div>
        </div>
      </footer>

      {!cookieOk && (
        <div className="cookie-toast" role="region" aria-label="Уведомление о cookie">
          <span className="cookie-toast__text">
            Cookie для корзины и аналитики.{' '}
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              style={{ border: 0, background: 'none', padding: 0, color: 'var(--atomy-blue-dark)', textDecoration: 'underline', fontSize: 'inherit' }}
            >
              Подробнее
            </button>
          </span>
          <button type="button" className="btn btn--primary btn--sm cookie-toast__btn" onClick={acceptCookie}>
            Ок
          </button>
        </div>
      )}

      {legalModal && (
        <div className="modal-backdrop" onClick={() => setLegalModal(null)} role="dialog" aria-modal="true">
          <div className="modal-box modal-box--sm" onClick={(e) => e.stopPropagation()} style={{ padding: 28 }}>
            <button type="button" className="modal-close" style={{ margin: '-12px -12px 0 0' }} onClick={() => setLegalModal(null)} aria-label="Закрыть">
              <X size={18} />
            </button>
            <h3 style={{ margin: '0 0 12px', color: 'var(--atomy-navy)' }}>
              {legalModal === 'terms' ? 'Пользовательское соглашение' : 'Политика конфиденциальности'}
            </h3>
            <div style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)', lineHeight: 1.65 }}>
              {legalModal === 'terms' ? (
                <>
                  <p>
                    Настоящий сайт является информационной витриной независимого партнёра Atomy — {siteConfig.owner.legalName} (ID {siteConfig.owner.sponsorId}).
                  </p>
                  <p>
                    Официальные заказы, оплата и регистрация участников осуществляются исключительно на платформе ООО «Атоми Рус» (<code>atomy.ru</code> / <code>m.atomy.ru</code>). Цены и баллы PV носят справочный характер и уточняются на момент покупки на официальном сайте.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Принцип минимизации данных:</strong> сайт не собирает и не хранит паспортные данные, дату/место рождения, ИНН или банковские реквизиты. Регистрация проходит напрямую на официальном <code>m.atomy.ru</code>.
                  </p>
                  <p>
                    Корзина и согласие cookie сохраняются локально в браузере (<code>localStorage</code>). Для обезличенной статистики посещений и оценки работы кнопок используется сервис <strong>Яндекс.Метрика</strong> (счётчик <code>115433365</code>, включая аналитические cookie и Вебвизор). Если вы добровольно отправляете заявку через Telegram-бота/чат, передаётся только состав выбранной корзины и указанный вами контакт для обратной связи.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
