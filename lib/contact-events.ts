import { executeD1Query } from '@/db';

/**
 * Ensures the contact_events table + indexes exist in D1.
 * Idempotent: safe to call on every tracking request. Analytics table
 * creation mirrors the runtime schema shim used for profiles.
 */
export async function ensureContactEventsTable(): Promise<void> {
  try {
    await executeD1Query(`
      CREATE TABLE IF NOT EXISTS "contact_events" (
        "id" integer PRIMARY KEY AUTOINCREMENT NOT NULL,
        "profile_id" integer NOT NULL,
        "action" text NOT NULL,
        "source" text NOT NULL,
        "page" text,
        "device" text,
        "user_agent" text,
        "created_at" text NOT NULL
      );
    `);
    await executeD1Query(
      'CREATE INDEX IF NOT EXISTS "contact_events_profile_idx" ON "contact_events" ("profile_id");'
    );
    await executeD1Query(
      'CREATE INDEX IF NOT EXISTS "contact_events_created_idx" ON "contact_events" ("created_at");'
    );
  } catch (err: any) {
    console.error('[ensureContactEventsTable]', err?.message || err);
    // Don't throw: tracking must never break the site. Events are silently
    // dropped until the table exists (next event will retry creation).
  }
}
