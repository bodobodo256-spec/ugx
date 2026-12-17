'use client';

import React from 'react';
import { trackContactEvent } from '@/lib/track';

/**
 * Client component: renders the Call / WhatsApp action buttons on profile
 * cards with click tracking. Kept as a thin wrapper so ProfileCard stays a
 * server component (SEO) while tracking still works.
 *
 * Behaviour:
 *  - WhatsApp tap  -> logs 'whatsapp' event, opens wa.me
 *  - Call tap (mobile)  -> logs 'call' event, dials tel: link
 *  - Call tap (desktop) -> logs 'copy_phone' event, copies the number to
 *    the clipboard (tel: links cannot dial on desktop)
 */

interface TrackedContactButtonsProps {
  profileId: number;
  phone: string;
  whatsappUrl: string;
}

function isMobileDevice(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(pointer: coarse)').matches;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-999999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function TrackedContactButtons({
  profileId,
  phone,
  whatsappUrl,
}: TrackedContactButtonsProps) {
  const handleCallClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isMobileDevice()) {
      // Mobile: let the tel: link dial normally
      trackContactEvent(profileId, 'call', 'card');
      return;
    }
    // Desktop: tel: cannot dial — copy the number instead
    e.preventDefault();
    const copied = await copyText(phone);
    trackContactEvent(profileId, 'copy_phone', 'card');
    // Brief visual confirmation
    const el = e.currentTarget;
    const label = el.querySelector('span');
    if (label) {
      const orig = label.textContent;
      label.textContent = copied ? 'Copied ✓' : phone;
      setTimeout(() => {
        label.textContent = orig;
      }, 2000);
    }
  };

  return (
    <div className="card-actions">
      <a
        className="card-action action-call"
        href={`tel:${phone}`}
        aria-label="Call"
        onClick={handleCallClick}
      >
        <svg className="action-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>
        </svg>
        <span>Call</span>
      </a>

      <a
        className="card-action action-whatsapp"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        onClick={() => trackContactEvent(profileId, 'whatsapp', 'card')}
      >
        <svg className="action-icon action-icon-wa" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 20.7l1.4-4.8A8.5 8.5 0 1 1 20.5 11.8Z"/>
          <path d="M8.2 7.5c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 2c.1.3.1.5-.1.7l-.6.8c-.2.2-.1.4 0 .6.5 1 1.3 1.8 2.3 2.3.2.1.4.2.6 0l.9-1c.2-.2.4-.2.7-.1l1.9.9c.3.1.4.3.4.5 0 .3-.2 1.5-.8 2-.5.5-1.2.7-2 .7-1.2 0-3-.7-4.8-2.3-2.1-1.9-3.4-4.3-3.4-5.7 0-.7.2-1.1.4-1.4Z"/>
        </svg>
        <span>WhatsApp</span>
      </a>
    </div>
  );
}