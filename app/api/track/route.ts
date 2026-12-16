import { NextRequest, NextResponse } from 'next/server';
import { executeD1Query } from '@/db';
import { ensureContactEventsTable } from '@/lib/contact-events';

export const dynamic = 'force-dynamic';

/**
 * Public endpoint that receives contact click events (WhatsApp / Call / Copy)
 * from profile cards and profile detail pages. Uses navigator.sendBeacon, so
 * it must stay fast and never block navigation.
 */

const VALID_ACTIONS = new Set(['whatsapp', 'call', 'copy_phone']);
const VALID_SOURCES = new Set(['card', 'detail']);

let tableReady = false;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const profileId = Number(body?.profileId);
    const action = String(body?.action || '');
    const source = String(body?.source || '');

    if (!Number.isInteger(profileId) || profileId <= 0) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    if (!VALID_ACTIONS.has(action) || !VALID_SOURCES.has(source)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    if (!tableReady) {
      await ensureContactEventsTable();
      tableReady = true;
    }

    await executeD1Query(
      'INSERT INTO "contact_events" ("profile_id", "action", "source", "page", "device", "user_agent", "created_at") VALUES (?, ?, ?, ?, ?, ?, ?);',
      [
        profileId,
        action,
        source,
        String(body?.page || '').slice(0, 200),
        body?.device === 'mobile' || body?.device === 'desktop' ? body.device : null,
        (req.headers.get('user-agent') || '').slice(0, 255),
        new Date().toISOString(),
      ]
    );

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    // Analytics must never surface errors to the client.
    console.error('[api/track]', err?.message || err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
