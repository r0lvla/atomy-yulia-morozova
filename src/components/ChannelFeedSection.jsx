import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { callServerless, isInsideTelegram, openExternal } from '../lib/telegram';

export default function ChannelFeedSection() {
  const [livePosts, setLivePosts] = useState([]);

  useEffect(() => {
    if (!siteConfig.features.showChannelFeed || !isInsideTelegram()) return;
    let active = true;
    callServerless('getChannelPosts', { limit: 6 })
      .then((res) => {
        if (active && res?.ok && Array.isArray(res.posts)) {
          setLivePosts(res.posts);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!siteConfig.features.showChannelFeed) return null;

  const posts = livePosts.length
    ? livePosts.map((p) => ({
        id: p.id,
        date: new Date((p.publishedAt || 0) * 1000).toLocaleDateString('ru-RU'),
        title: p.text.slice(0, 68),
        text: p.text.slice(0, 220),
        url: p.permalink || siteConfig.owner.telegramChannelUrl,
      }))
    : siteConfig.channelPosts;

  return (
    <section id="channel" className="section section--surface">
      <div className="container">
        <div className="section-head">
          <div>
            <div className="section-eyebrow">Telegram-хаб</div>
            <h2 className="section-title">Новости, обзоры и распаковки</h2>
            <p className="section-sub">
              Свежие посты из Telegram-канала Юлии — подключаются автоматически через бота <code>tgcloud</code> (или редактируются вручную в <code>siteConfig.js</code>).
            </p>
          </div>
          {siteConfig.owner.telegramChannelUrl && (
            <button
              type="button"
              className="btn btn--outline-blue"
              onClick={() => openExternal(siteConfig.owner.telegramChannelUrl)}
            >
              <Send size={15} /> Подписаться на канал
            </button>
          )}
        </div>

        {posts.length > 0 ? (
          <div className="grid-3 reveal">
            {posts.map((post) => (
              <article key={post.id} className="card card--hover" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--atomy-text-muted)' }}>{post.date}</span>
                <h3 style={{ margin: 0, fontSize: 17, color: 'var(--atomy-navy)' }}>{post.title}</h3>
                <p style={{ margin: 0, fontSize: 13.5, color: 'var(--atomy-text-secondary)', flex: 1 }}>{post.text}</p>
                {post.url && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
                    onClick={() => openExternal(post.url)}
                  >
                    Читать в Telegram <ArrowUpRight size={14} />
                  </button>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="card reveal" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', borderStyle: 'dashed' }}>
            <div>
              <strong style={{ display: 'block', fontSize: 16, color: 'var(--atomy-navy)', marginBottom: 4 }}>
                Место под живую ленту Telegram-канала Юлии
              </strong>
              <span style={{ fontSize: 13.5, color: 'var(--atomy-text-secondary)' }}>
                Укажите <code>telegramChannelUrl</code> в <code>src/config/siteConfig.js</code> или добавьте бота в канал как администратора — новые посты и распаковки появятся здесь автоматически.
              </span>
            </div>
            <span className="tag tag--soft">Готово к подключению</span>
          </div>
        )}
      </div>
    </section>
  );
}
