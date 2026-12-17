import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const profiles = sqliteTable('profiles', {
  id:          integer('id').primaryKey({ autoIncrement: true }),
  name:        text('name').notNull(),
  slug:        text('slug').notNull().unique(),
  age:         integer('age').notNull(),
  location:    text('location').notNull(),
  city:        text('city').notNull(),
  tier:          text('tier', { enum: ['VIP', 'VIP Spa', 'Standard', 'Premium'] }).notNull().default('Standard'),
  isNew:         integer('is_new', { mode: 'boolean' }).default(false),
  isVerified:    integer('is_verified', { mode: 'boolean' }).default(false),
  isApproved:    integer('is_approved', { mode: 'boolean' }).default(false),
  isArchived:    integer('is_archived', { mode: 'boolean' }).default(false),
  isPremium:     integer('is_premium', { mode: 'boolean' }).default(false),
  paymentStatus: text('payment_status', { enum: ['pending', 'verified', 'unpaid', 'failed'] }).default('pending'),
  paymentAmount: integer('payment_amount').default(0),
  paymentRef:    text('payment_ref'),
  status:        text('status', { enum: ['online', 'recent'] }).notNull().default('recent'),
  category:      text('category'),
  services:      text('services'),
  picsCount:     integer('pics_count').notNull().default(0),
  vidsCount:     integer('vids_count').notNull().default(0),
  photoUrl:      text('photo_url'),
  galleryUrls:   text('gallery_urls'),
  videoUrls:     text('video_urls'),
  about:         text('about'),
  phone:         text('phone').notNull(),
  whatsapp:      text('whatsapp').notNull(),
  createdAt:     text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt:     text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
});

export type Profile    = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;

/**
 * Contact click events (WhatsApp / Call / phone copy) — used by the
 * admin Analytics dashboard to measure per-escort performance.
 * Table is created at runtime by ensureContactEventsTable() (see
 * lib/contact-events.ts) because the runtime auto-migration shim
 * is this project's source of truth for D1 DDL.
 */
export const contactEvents = sqliteTable('contact_events', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  profileId: integer('profile_id').notNull(),
  action:    text('action').notNull(), // 'whatsapp' | 'call' | 'copy_phone'
  source:    text('source').notNull(), // 'card' | 'detail'
  page:      text('page'),
  device:    text('device'), // 'mobile' | 'desktop'
  userAgent: text('user_agent'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

export type ContactEvent = typeof contactEvents.$inferSelect;
