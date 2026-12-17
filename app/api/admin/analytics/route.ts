import { NextRequest, NextResponse } from 'next/server';
import { executeD1Query } from '@/db';
import { isAdminRequest } from '@/lib/admin-auth';
import { ensureContactEventsTable } from '@/lib/contact-events';

export const dynamic = 'force-dynamic';

/**
 * Admin-only analytics endpoint.
 * GET /api/admin/analytics?range=today|yesterday|7d|30d
 *
 * Returns KPI totals + a per-profile breakdown of contact events
 * (WhatsApp taps, call taps, phone copies) for the selected period.
 */

export async function GET(req: NextRequest) {
  // ── Auth gate ──
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureContactEventsTable();

    const range = req.nextUrl.searchParams.get('range') || 'today';

    // Compute the cutoff timestamp (ISO, stored as text UTC)
    const now = new Date();
    let cutoff: Date;
    switch (range) {
      case 'today':
        cutoff = new Date(now.toISOString().slice(0, 10) + 'T00:00:00.000Z');
        break;
      case 'yesterday': {
        const start = new Date(now.toISOString().slice(0, 10) + 'T00:00:00.000Z');
        cutoff = new Date(start.getTime() - 24 * 60 * 60 * 1000);
        break;
      }
      case '7d':
        cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        return NextResponse.json({ error: 'Invalid range' }, { status: 400 });
    }

    const yesterdayEnd =
      range === 'yesterday'
        ? new Date(cutoff.getTime() + 24 * 60 * 60 * 1000).toISOString()
        : new Date().toISOString();

    const cutoffISO = cutoff.toISOString();

    // ── KPI totals ──
    const kpiRows = await executeD1Query(
      `SELECT "action", COUNT(*) as cnt
         FROM "contact_events"
        WHERE "created_at" >= ? AND "created_at" < ?
        GROUP BY "action";`,
      [cutoffISO, yesterdayEnd]
    );

    const totals: Record<string, number> = { whatsapp: 0, call: 0, copy_phone: 0 };
    for (const row of kpiRows) {
      totals[row.action] = Number(row.cnt) || 0;
    }
    const totalContacts = totals.whatsapp + totals.call + totals.copy_phone;

    // ── Unique profiles contacted ──
    const uniqueRows = await executeD1Query(
      `SELECT COUNT(DISTINCT "profile_id") as uniq
         FROM "contact_events"
        WHERE "created_at" >= ? AND "created_at" < ?;`,
      [cutoffISO, yesterdayEnd]
    );
    const profilesContacted = Number(uniqueRows[0]?.uniq) || 0;

    // ── Per-profile breakdown (joined with profiles for name/location) ──
    const breakdown = await executeD1Query(
      `SELECT p."id"            as profile_id,
              p."name"          as name,
              p."location"      as location,
              p."city"          as city,
              p."photo_url"     as photo_url,
              COALESCE(SUM(CASE WHEN e."action" = 'whatsapp'  THEN 1 ELSE 0 END), 0) as whatsapp,
              COALESCE(SUM(CASE WHEN e."action" = 'call'      THEN 1 ELSE 0 END), 0) as calls,
              COALESCE(SUM(CASE WHEN e."action" = 'copy_phone' THEN 1 ELSE 0 END), 0) as copies,
              COUNT(e."id") as total,
              MAX(e."created_at") as last_contact
         FROM "contact_events" e
         JOIN "profiles" p ON p."id" = e."profile_id"
        WHERE e."created_at" >= ? AND e."created_at" < ?
        GROUP BY p."id", p."name", p."location", p."city", p."photo_url"
        ORDER BY total DESC;`,
      [cutoffISO, yesterdayEnd]
    );

    return NextResponse.json({
      range,
      kpis: {
        totalContacts,
        whatsapp: totals.whatsapp,
        calls: totals.call,
        copies: totals.copy_phone,
        profilesContacted,
      },
      breakdown: (breakdown || []).map((row: any) => ({
        profileId: Number(row.profile_id),
        name: String(row.name || ''),
        location: String(row.location || row.city || ''),
        photoUrl: row.photo_url || null,
        whatsapp: Number(row.whatsapp) || 0,
        calls: Number(row.calls) || 0,
        copies: Number(row.copies) || 0,
        total: Number(row.total) || 0,
        lastContact: row.last_contact ? String(row.last_contact) : null,
      })),
    });
  } catch (err: any) {
    console.error('[api/admin/analytics]', err?.message || err);
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 });
  }
}
