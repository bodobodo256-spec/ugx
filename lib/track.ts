/**
 * Client-side contact click tracking (WhatsApp / Call / Copy phone).
 * Fire-and-forget: uses sendBeacon when available so navigation away
 * never blocks or loses the event. Falls back to fetch keepalive.
 *
 * Event types:
 *  - whatsapp    : WhatsApp button tapped (opens wa.me link)
 *  - call        : Call button tapped (opens tel: link)
 *  - copy_phone  : Phone number copied to clipboard (desktop)
 */

export type ContactActionType = 'whatsapp' | 'call' | 'copy_phone';
export type TrackSource = 'card' | 'detail';

export function trackContactEvent(
  profileId: number,
  action: ContactActionType,
  source: TrackSource
): void {
  if (typeof window === 'undefined') return;

  const payload = JSON.stringify({
    profileId,
    action,
    source,
    page: window.location.pathname,
    device: window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'mobile' : 'desktop',
  });

  try {
    // Preferred: sendBeacon survives page navigation without blocking
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      if (navigator.sendBeacon('/api/track', blob)) return; // queued OK
    }
  } catch {
    // fall through to fetch
  }

  // Fallback: fetch with keepalive
  try {
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // never break UX for analytics
  }
}
