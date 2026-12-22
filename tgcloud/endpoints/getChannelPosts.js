import { db } from 'tgcloud';
import { desc } from 'tgcloud/schema';
import { channelPosts } from '../schema.js';

export default async function getChannelPosts(input) {
  const limit = Math.max(1, Math.min(12, Number(input?.limit) || 6));
  const rows = await db
    .select({
      id: channelPosts.id,
      messageId: channelPosts.messageId,
      text: channelPosts.text,
      permalink: channelPosts.permalink,
      publishedAt: channelPosts.publishedAt,
    })
    .from(channelPosts)
    .orderBy(desc(channelPosts.publishedAt))
    .limit(limit);

  return { ok: true, posts: rows };
}
