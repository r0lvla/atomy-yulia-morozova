import { db, kv } from 'tgcloud';
import { channelPosts } from '../schema.js';

export default async function handleChannelPost(update) {
  const post = update?.channel_post;
  if (!post) return;

  const allowedChannel = await kv.get('config:channel_id');
  if (allowedChannel && String(post.chat?.id) !== String(allowedChannel)) {
    return;
  }

  const text = (post.text || post.caption || '').trim();
  if (!text) return;

  const photos = post.photo || [];
  const largestPhoto = photos.length ? photos[photos.length - 1] : null;
  const username = post.chat?.username;
  const permalink = username ? `https://t.me/${username}/${post.message_id}` : null;

  await db
    .insert(channelPosts)
    .values({
      messageId: post.message_id,
      text: text.slice(0, 1200),
      photoFileId: largestPhoto?.file_id || null,
      permalink,
      publishedAt: post.date || Math.floor(Date.now() / 1000),
    })
    .onConflictDoNothing();
}
