'use client';

import posthog from 'posthog-js';
import { PostHogProvider } from 'posthog-js/react';
import { useEffect, useState } from 'react';

/**
 * PostHog bootstrap.
 *
 * Resolution order for the project key:
 *   1. Build-time NEXT_PUBLIC_POSTHOG_KEY (inlined by Next.js, if present)
 *   2. Runtime /api/analytics-config (reads Worker env - no rebuild needed)
 *
 * If no key is available we skip initialisation entirely, so the app never
 * calls posthog.init(undefined) (which silently produces zero events) and never
 * spams the console.
 */
export function PHProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (posthog.__loaded) {
      setReady(true);
      return;
    }

    let cancelled = false;

    const init = (key: string, host: string) => {
      if (cancelled || !key) return;
      try {
        posthog.init(key, {
          api_host: host,
          ui_host: host.includes('eu.i.posthog.com')
            ? 'https://eu.posthog.com'
            : 'https://us.posthog.com',
          person_profiles: 'identified_only',
          // Captures the first view and every client-side route change
          // automatically, so we don't have to hand-roll pageview events.
          capture_pageview: 'history_change',
          capture_pageleave: true,
          loaded: () => {
            if (!cancelled) setReady(true);
          },
        });
        // Fallback in case `loaded` never fires (older posthog-js builds).
        if (posthog.__loaded && !cancelled) setReady(true);
      } catch (err) {
        // Never break the page because analytics failed.
        console.warn('[posthog] init failed', err);
      }
    };

    const buildKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const buildHost =
      process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com';

    if (buildKey) {
      init(buildKey, buildHost);
      return;
    }

    // No build-time key -> ask the server for the runtime one.
    fetch('/api/analytics-config', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (!cfg || !cfg.key) return;
        init(cfg.key, cfg.host || 'https://us.i.posthog.com');
      })
      .catch(() => {
        /* analytics is optional; fail silently */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Always render children - analytics must never block the UI. `ready` is only
  // used to avoid capturing before the client is initialised.
  return (
    <PostHogProvider client={posthog}>
      <span data-ph-ready={ready ? '1' : '0'} hidden />
      {children}
    </PostHogProvider>
  );
}
