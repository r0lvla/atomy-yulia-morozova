import React, { useState } from 'react';
import { Award, TrendingUp, Users } from 'lucide-react';
import { BINARY_STEPS, REWARD_TYPES } from '../data/staticContent';
import { siteConfig } from '../config/siteConfig';
import { getTelegramContactUrl } from '../lib/format';
import { openExternal } from '../lib/telegram';
import { trackGoal } from '../lib/metrika';

export default function BusinessSection() {
  const [stepIdx, setStepIdx] = useState(0);
  const current = BINARY_STEPS[stepIdx];
  const partnerTgUrl = getTelegramContactUrl(
    'Здравствуйте, Юлия! Интересует партнёрская программа и построение структуры в Atomy.'
  );

  return (
    <section id="business" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Партнёрство с Atomy</div>
            <h2 className="section-title">Не только экономия, но и бинарный доход</h2>
            <p className="section-sub">
              В Atomy две ветки (левая и правая), нет стартовых взносов и обязательных ежемесячных закупок. Личные PV не сгорают, а групповой оборот даёт ежедневные бинарные шаги.
            </p>
          </div>
        </div>

        <div className="binary-box reveal">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 20, color: 'var(--atomy-navy)' }}>Интерактивная схема бинара</h3>
              <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>
                Выберите уровень оборота в меньшей ветке — увидите примерный ориентир бинарного шага.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {BINARY_STEPS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`pill ${stepIdx === idx ? 'is-active' : ''}`}
                  onClick={() => setStepIdx(idx)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="binary-tree">
            <div className="tree-node tree-node--root">
              <div style={{ fontSize: 11, opacity: 0.78 }}>Ваш аккаунт (личный статус)</div>
              <strong style={{ fontSize: 15 }}>Личные: {current.personal}</strong>
            </div>
            <div className="tree-connector" />
            <div className="tree-branches">
              <div className="tree-node">
                <div style={{ fontSize: 11, color: 'var(--atomy-text-muted)' }}>Левая ветка</div>
                <strong>{current.label.split(' / ')[0]}</strong>
              </div>
              <div className="tree-node">
                <div style={{ fontSize: 11, color: 'var(--atomy-text-muted)' }}>Правая ветка</div>
                <strong>{current.label.split(' / ')[1]}</strong>
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{
              background: 'var(--atomy-surface-tint)',
              borderColor: 'rgba(0,181,239,0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--atomy-blue-dark)' }}>{current.note}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--atomy-navy)' }}>{current.approxPayout} за шаг</div>
              <div style={{ fontSize: 12, color: 'var(--atomy-text-muted)' }}>
                Ориентир выплаты (зависит от мирового товарооборота и курса). Не является гарантией дохода.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  trackGoal('click_telegram', { place: 'business' });
                  openExternal(partnerTgUrl || siteConfig.owner.easyRegUrl);
                }}
              >
                <Users size={16} /> Хочу в команду Юлии
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  trackGoal('click_register', { place: 'business' });
                  openExternal(siteConfig.owner.easyRegUrl);
                }}
              >
                Стать участником · 0 ₽
              </button>
            </div>
          </div>
        </div>

        <div className="grid-4 reveal" style={{ marginTop: 20 }}>
          {REWARD_TYPES.map((r, i) => (
            <div key={r.title} className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, color: 'var(--atomy-blue-dark)' }}>
                {i % 2 === 0 ? <TrendingUp size={18} /> : <Award size={18} />}
                <span style={{ fontSize: 12, fontWeight: 700 }}>{r.cadence}</span>
              </div>
              <h4 style={{ margin: '0 0 6px', fontSize: 16, color: 'var(--atomy-navy)' }}>{r.title}</h4>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
