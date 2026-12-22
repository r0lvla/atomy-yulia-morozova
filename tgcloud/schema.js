// Telegram Serverless built-in SQLite schema (Drizzle-style exports).
// IMPORTANT: Foreign keys (.references()) are unsupported on tgcloud — enforce relations in app code.
import { sqliteTable, integer, text } from 'tgcloud/schema';

export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tgUserId: text('tg_user_id'),
  tgUsername: text('tg_username'),
  customerName: text('customer_name'),
  contact: text('contact'),
  comment: text('comment'),
  itemsJson: text('items_json').notNull(),
  totalGuest: integer('total_guest').notNull(),
  totalMember: integer('total_member').notNull(),
  totalPv: integer('total_pv').notNull(),
  status: text('status').notNull().default('new'), // new | accepted | done
  createdAt: integer('created_at').notNull(),
});

export const channelPosts = sqliteTable('channel_posts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  messageId: integer('message_id').notNull().unique(),
  text: text('text').notNull(),
  photoFileId: text('photo_file_id'),
  permalink: text('permalink'),
  publishedAt: integer('published_at').notNull(),
});

export const subscribers = sqliteTable('subscribers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tgUserId: text('tg_user_id').notNull().unique(),
  tgUsername: text('tg_username'),
  firstName: text('first_name'),
  createdAt: integer('created_at').notNull(),
});
