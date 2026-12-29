import React from 'react';
import { CheckCircle2, Copy, ExternalLink, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { copyToClipboard } from '../lib/format';
import { openExternal } from '../lib/telegram';
import { trackGoal } from '../lib/metrika';

export default function RegGuideSection({ onNotify }) {
  const { owner, pickupCenter } = siteConfig;

  return (
    <section id="register" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Прямая официальная регистрация · 0 ₽</div>
            <h2 className="section-title">Как оформить заказ через ID {owner.sponsorId}</h2>
            <p className="section-sub">
              В отличие от шаблонных сайтов, мы не собираем ваши паспортные данные и ИНН на стороннем сервере — переход идёт напрямую на официальный портал Atomy Russia (EasyReg v2).
            </p>
          </div>
        </div>

        <div className="reg-grid reveal">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="step-list">
              <div className="step-item">
                <div className="step-num">1</div>
                <div>
                  <strong style={{ display: 'block', color: 'var(--atomy-navy)', marginBottom: 4 }}>
                    Перейдите по ссылке или отсканируйте QR-код
                  </strong>
                  <span style={{ fontSize: 14, color: 'var(--atomy-text-secondary)' }}>
                    Откроется официальная страница <code>m.atomy.ru/gate/join/easyreg/v2/{owner.sponsorId}</code> — ID спонсора Юлии Морозовой подставляется автоматически.
                  </span>
                </div>
              </div>

              <div className="step-item">
                <div className="step-num">2</div>
                <div>
                  <strong style={{ display: 'block', color: 'var(--atomy-navy)', marginBottom: 4 }}>
                    Создайте бесплатный аккаунт за 2 минуты
                  </strong>
                  <span style={{ fontSize: 14, color: 'var(--atomy-text-secondary)' }}>
                    Для обычных покупок выбирайте статус «Покупатель» (ИНН не нужен). Плата за регистрацию — 0 ₽, обязательных ежемесячных заказов нет.
                  </span>
                </div>
              </div>

              <div className="step-item">
                <div className="step-num">3</div>
                <div>
                  <strong style={{ display: 'block', color: 'var(--atomy-navy)', marginBottom: 4 }}>
                    Получите клубную цену и бесплатную доставку в ПВЗ
                  </strong>
                  <span style={{ fontSize: 14, color: 'var(--atomy-text-secondary)' }}>
                    Сразу после входа открываются цены «после регистрации» (красным) и начисление несгораемых баллов PV.
                  </span>
                </div>
              </div>
            </div>

            {pickupCenter.enabled && (
              <div className="card" style={{ background: 'var(--atomy-surface)', borderColor: 'var(--atomy-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--atomy-blue-dark)', fontWeight: 700, fontSize: 13, marginBottom: 8 }}>
                  <MapPin size={16} />
                  {pickupCenter.title}
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--atomy-navy)' }}>
                  г. {pickupCenter.city}, {pickupCenter.address}
                </div>
                {pickupCenter.details && (
                  <div style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)', marginTop: 4 }}>
                    {pickupCenter.details}
                  </div>
                )}
                {pickupCenter.phone && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 14, color: 'var(--atomy-text-secondary)' }}>
                    <Phone size={14} />
                    <a href={`tel:${pickupCenter.phone.replace(/[^\d+]/g, '')}`}>{pickupCenter.phone}</a>
                  </div>
                )}
                <p style={{ margin: '10px 0 14px', fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>
                  {pickupCenter.note}
                </p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn--outline-blue btn--sm"
                    onClick={() => openExternal(pickupCenter.mapSearchUrl)}
                  >
                    Открыть на карте <ExternalLink size={13} />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={async () => {
                      await copyToClipboard(`${pickupCenter.city}, ${pickupCenter.address}`);
                      onNotify?.('Адрес ПВЗ скопирован');
                    }}
                  >
                    <Copy size={13} /> Копировать адрес
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="qr-card">
            <img
              src={owner.qrImage}
              alt={`QR-код бесплатной регистрации Atomy ID ${owner.sponsorId}`}
              loading="lazy"
              decoding="async"
            />
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--atomy-navy)' }}>
              Официальный QR-код регистрации
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--atomy-text-muted)', marginTop: 4 }}>
              Наведите камеру телефона, чтобы открыть EasyReg v2
            </div>

            <button
              type="button"
              className="id-copy"
              onClick={async () => {
                await copyToClipboard(owner.sponsorId);
                onNotify?.(`ID спонсора ${owner.sponsorId} скопирован`);
              }}
            >
              ID спонсора: {owner.sponsorId} <Copy size={14} />
            </button>

            <button
              type="button"
              className="btn btn--primary btn--lg btn--full"
              onClick={() => {
                trackGoal('click_register', { place: 'reg_qr' });
                openExternal(owner.easyRegUrl);
              }}
            >
              Перейти на m.atomy.ru <ExternalLink size={16} />
            </button>

            <div style={{ marginTop: 12, fontSize: 11.5, color: 'var(--atomy-text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <ShieldCheck size={14} color="#169c8e" />
              Безопасная ссылка · без сбора ваших ПД на сайте
            </div>

            <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--atomy-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <CheckCircle2 size={13} /> Бессрочная ссылка упрощённой регистрации
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
