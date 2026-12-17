import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Runtime analytics config.
 *
 * NEXT_PUBLIC_* variables are inlined at BUILD time only. If the PostHog key
 * is not present during `next build`, the browser bundle ends up calling
 * posthog.init(undefined) and PostHog never initialises - which is exactly why
 * the dashboard showed zero visitors.
 *
 * This endpoint reads the key at RUNTIME from the Worker environment, so the
 * key can be set/changed in Cloudflare (var or secret) without rebuilding.
 *
 * Supported names (any one works):
 *   POSTHOG_KEY / NEXT_PUBLIC_POSTHOG_KEY
 *   POSTHOG_HOST / NEXT_PUBLIC_POSTHOG_HOST
 *
 * The project key is public by design (it ships to browsers), so serving it
 * here does not expose a secret.
 */
export async function GET() {
  const key =
    process.env.POSTHOG_KEY ||
    process.env.NEXT_PUBLIC_POSTHOG_KEY ||
    '';

  const host =
    process.env.POSTHOG_HOST ||
    process.env.NEXT_PUBLIC_POSTHOG_HOST ||
    'https://us.i.posthog.com';

  return NextResponse.json(
    { key, host, enabled: Boolean(key) },
    {
      headers: {
        // Keep it cacheable but short so credential changes take effect quickly.
        'Cache-Control': 'public, max-age=60, s-maxage=60',
      },
    }
  );
}
