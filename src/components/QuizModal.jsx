import React, { useMemo, useState } from 'react';
import { ArrowLeft, ShoppingCart, Sparkles, X } from 'lucide-react';
import { QUIZ_STEPS } from '../data/staticContent';
import { formatPv, formatRub } from '../lib/format';
import { trackGoal } from '../lib/metrika';

export default function QuizModal({ open, products, onClose, onAddMany }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState({});

  const finished = stepIdx >= QUIZ_STEPS.length;

  const recommendations = useMemo(() => {
    if (!finished) return [];
    const goal = answers.goal;
    const budget = answers.budget;
    const maxTotal = budget === 'low' ? 3800 : budget === 'mid' ? 8500 : 25000;

    const keywordsByGoal = {
      antiage: ['абсолют', 'ампул', 'фэйм', 'крем для кожи вокруг', 'коллаген', 'сыворотк'],
      hydrate: ['гидра', 'увлажн', 'тонер', 'центелл', 'крем', 'пенк'],
      health: ['хемохим', 'омега', 'витамин', 'пробиот', 'лютеин', 'кальций'],
      home: ['посуд', 'стирк', 'пятновыв', 'зубн', 'щетк', 'перчат'],
    };

    const keywords = keywordsByGoal[goal] || ['крем', 'пенк', 'паста'];
    const scored = products
      .filter((p) => p.memberPrice > 0)
      .map((p) => {
        const hay = `${p.name} ${p.nameEn || ''} ${p.subCategory || ''}`.toLowerCase();
        let score = 0;
        keywords.forEach((kw, idx) => {
          if (hay.includes(kw)) score += 10 - idx * 0.5;
        });
        if (answers.skin === 'dry' && hay.includes('увлажн')) score += 4;
        if (answers.skin === 'oily' && (hay.includes('пилинг') || hay.includes('пенк') || hay.includes('акне'))) score += 4;
        if (p.category === 'health' && goal === 'health') score += 5;
        if (p.category === 'living' && goal === 'home') score += 5;
        if (p.category === 'beauty' && (goal === 'antiage' || goal === 'hydrate')) score += 5;
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    const picks = [];
    let running = 0;
    for (const item of scored) {
      if (picks.length >= 3) break;
      if (picks.length === 0 || running + item.p.memberPrice <= maxTotal) {
        picks.push(item.p);
        running += item.p.memberPrice;
      }
    }
    return picks.length ? picks : products.slice(0, 3);
  }, [finished, answers, products]);

  if (!open) return null;

  const reset = () => {
    setStepIdx(0);
    setAnswers({});
  };

  const currentStep = QUIZ_STEPS[stepIdx];
  const totalGuest = recommendations.reduce((s, p) => s + (p.guestPrice || 0), 0);
  const totalMember = recommendations.reduce((s, p) => s + (p.memberPrice || 0), 0);
  const totalPv = recommendations.reduce((s, p) => s + (p.pv || 0), 0);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Подбор ухода">
      <div className="modal-box modal-box--sm" onClick={(e) => e.stopPropagation()} style={{ padding: 28 }}>
        <button type="button" className="modal-close" style={{ margin: '-12px -12px 0 0' }} onClick={onClose} aria-label="Закрыть">
          <X size={18} />
        </button>

        <div className="section-eyebrow">
          <Sparkles size={14} /> Подбор за 30 секунд
        </div>

        {!finished ? (
          <>
            <h3 style={{ margin: '0 0 6px', fontSize: 22, color: 'var(--atomy-navy)' }}>{currentStep.title}</h3>
            <div style={{ fontSize: 12.5, color: 'var(--atomy-text-muted)', marginBottom: 12 }}>
              Шаг {stepIdx + 1} из {QUIZ_STEPS.length}
            </div>
            <div style={{ height: 6, background: 'var(--atomy-surface)', borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
              <div
                style={{
                  width: `${((stepIdx + 1) / QUIZ_STEPS.length) * 100}%`,
                  height: '100%',
                  background: 'var(--atomy-blue)',
                  transition: 'width 0.2s ease',
                }}
              />
            </div>

            <div className="quiz-options">
              {currentStep.options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`quiz-option ${answers[currentStep.id] === opt.value ? 'is-selected' : ''}`}
                  onClick={() => {
                    const nextAnswers = { ...answers, [currentStep.id]: opt.value };
                    setAnswers(nextAnswers);
                    if (stepIdx + 1 >= QUIZ_STEPS.length) {
                      trackGoal('quiz_complete', { goal: nextAnswers.goal, budget: nextAnswers.budget });
                    }
                    setStepIdx((s) => s + 1);
                  }}
                >
                  <strong>{opt.label}</strong>
                  <span>{opt.desc}</span>
                </button>
              ))}
            </div>

            {stepIdx > 0 && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setStepIdx((s) => s - 1)}>
                <ArrowLeft size={14} /> Назад
              </button>
            )}
          </>
        ) : (
          <>
            <h3 style={{ margin: '0 0 6px', fontSize: 22, color: 'var(--atomy-navy)' }}>Ваша персональная подборка</h3>
            <p style={{ margin: '0 0 16px', fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>
              Подобрали товары из официального каталога по вашим ответам. При желании Юлия скорректирует состав в Telegram.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recommendations.map((p) => (
                <div
                  key={p.sku}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '56px 1fr auto',
                    gap: 12,
                    alignItems: 'center',
                    padding: 10,
                    borderRadius: 12,
                    border: '1px solid var(--atomy-border)',
                  }}
                >
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      style={{ width: 56, height: 56, borderRadius: 8, objectFit: 'cover', background: 'var(--atomy-surface)' }}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div style={{ width: 56, height: 56, borderRadius: 8, background: 'var(--atomy-surface)' }} />
                  )}
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--atomy-navy)' }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--atomy-cyan)', fontWeight: 700 }}>{formatPv(p.pv)}</div>
                  </div>
                  <strong style={{ fontSize: 14, color: 'var(--atomy-price-red)' }}>{formatRub(p.memberPrice)}</strong>
                </div>
              ))}
            </div>

            <div
              className="card"
              style={{
                marginTop: 14,
                padding: 14,
                background: 'var(--atomy-surface-tint)',
                borderColor: 'rgba(0,181,239,0.25)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: 'var(--atomy-text-muted)', textDecoration: 'line-through' }}>
                  {formatRub(totalGuest)}
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--atomy-price-red)' }}>
                  {formatRub(totalMember)}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: 12.5 }}>
                <div style={{ fontWeight: 700, color: 'var(--atomy-teal)' }}>Выгода {formatRub(totalGuest - totalMember)}</div>
                <div style={{ fontWeight: 700, color: 'var(--atomy-cyan)' }}>{formatPv(totalPv)}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="btn btn--primary btn--full"
                onClick={() => {
                  onAddMany(recommendations);
                  onClose();
                }}
              >
                <ShoppingCart size={16} />
                Добавить в корзину
              </button>
              <button type="button" className="btn btn--outline" onClick={reset}>
                Заново
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
