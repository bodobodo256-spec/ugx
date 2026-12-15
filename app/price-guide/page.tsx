import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getBaseUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Uganda Escort Prices 2026 — Rates in Kampala & Nationwide (UGX) | Uganda Escorts Hub' },
  description:
    'How much do escorts cost in Uganda? See typical Kampala escort rates, VIP and Premium tiers, massage spa prices, and what affects pricing across Uganda. All rates agreed directly (18+).',
  alternates: { canonical: `${getBaseUrl()}/price-guide` },
  openGraph: {
    title: 'Uganda Escort Prices 2026 — Rates in Kampala & Nationwide',
    description: 'Typical escort rates in Uganda by tier and city — UGX price guide.',
    url: `${getBaseUrl()}/price-guide`,
    type: 'website',
    siteName: 'Uganda Escorts Hub',
  },
  robots: { index: true, follow: true },
};

const TIERS: { tier: string; range: string; color: string; note: string }[] = [
  { tier: 'Standard', range: 'UGX 50,000 – 150,000', color: '#b0b0b0', note: 'Independent companions with free listings — usually the most affordable option in each city.' },
  { tier: 'VIP', range: 'UGX 150,000 – 400,000', color: '#FFD600', note: 'Priority placement, more photos, and usually more experience. Popular for dinner dates and overnight company.' },
  { tier: 'VIP Spa', range: 'UGX 100,000 – 300,000', color: '#229ED9', note: 'Massage specialists offering body-to-body, Swedish, and full-package massage in spa settings.' },
  { tier: 'Premium', range: 'UGX 300,000+', color: '#9b59b6', note: 'Top visibility tier — elite companions, model-tier photos, and premium service standards.' },
];

const CITY_NOTES: { city: string; note: string }[] = [
  { city: 'Kampala', note: 'The biggest market — widest choice and the most competitive rates. Neighborhood matters: central areas (Kololo, Nakasero) and expat hills (Muyenga, Bugolobi) tend to price higher than outer suburbs like Kawempe or Nansana.' },
  { city: 'Entebbe', note: 'Popular with travelers and airport-area bookings. Slightly fewer companions than Kampala; rates broadly similar.' },
  { city: 'Jinja', note: 'Smaller scene, so availability rotates. Rates comparable to Kampala Standard tiers.' },
  { city: 'Mbarara, Gulu & other towns', note: 'Fewer listings, but often lower rates. Many Kampala companions travel upcountry on request — expect a travel fee.' },
];

export default function PriceGuidePage() {
  const baseUrl = getBaseUrl();

  const priceSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How much do escorts cost in Kampala?',
        acceptedAnswer: { '@type': 'Answer', text: 'Typical Kampala escort rates: Standard companions charge around UGX 50,000–150,000, VIP companions UGX 150,000–400,000, and Premium companions UGX 300,000+. Rates are set by each companion and agreed on WhatsApp before meeting.' },
      },
      {
        '@type': 'Question',
        name: 'What affects escort prices in Uganda?',
        acceptedAnswer: { '@type': 'Answer', text: 'Tier (Standard, VIP, Premium), duration (short stay vs overnight), neighborhood, services requested, and whether the companion travels to your location. Massage spa visits are priced separately from companionship.' },
      },
      {
        '@type': 'Question',
        name: 'Do Uganda escorts charge per hour or per night?',
        acceptedAnswer: { '@type': 'Answer', text: 'Most companions quote per session (commonly 1–3 hours) with separate overnight rates. Agree the duration and total price on WhatsApp before meeting to avoid misunderstandings.' },
      },
    ],
  };

  return (
    <div className="page-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(priceSchema) }} />

      <div className="content-wrapper" style={{ maxWidth: '900px', margin: '0 auto', padding: '1rem' }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: '0.85rem', color: 'var(--gray-4, #a0a0a0)', marginBottom: '1.25rem' }}>
          <Link href="/" style={{ color: '#FFD600', textDecoration: 'none' }}>Home</Link>
          <span> / </span>
          <span style={{ color: '#FFF' }}>Price Guide</span>
        </nav>

        <header style={{ textAlign: 'center', marginBottom: '2rem', padding: '2rem 1rem', background: 'linear-gradient(180deg, rgba(255,214,0,0.08) 0%, rgba(20,20,20,0.6) 100%)', border: '1px solid rgba(255,214,0,0.2)', borderRadius: '12px' }}>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', fontWeight: 900, color: '#FFF', marginBottom: '0.6rem' }}>
            Uganda Escort <span style={{ color: '#FFD600' }}>Price Guide</span> 2026
          </h1>
          <p style={{ color: 'var(--gray-4, #b5b5b5)', maxWidth: '680px', margin: '0 auto', lineHeight: 1.7, fontSize: '0.95rem' }}>
            How much escorts cost in Kampala and across Uganda. Rates are always set by the companion
            and agreed directly on WhatsApp — this guide shows typical ranges by tier and city (18+).
          </p>
        </header>

        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', color: '#FFD600', fontWeight: 800, marginBottom: '1rem' }}>Typical Rates by Tier</h2>
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {TIERS.map((t) => (
              <div key={t.tier} style={{ background: 'var(--black-2, #141414)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.1rem 1.3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                  <strong style={{ color: t.color, fontSize: '1.05rem' }}>{t.tier}</strong>
                  <span style={{ color: '#FFF', fontWeight: 800, fontSize: '1.02rem' }}>{t.range}</span>
                </div>
                <p style={{ color: 'var(--gray-4, #b0b0b0)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>{t.note}</p>
              </div>
            ))}
          </div>
          <p style={{ color: 'var(--gray-4, #909090)', fontSize: '0.82rem', marginTop: '0.9rem', lineHeight: 1.6 }}>
            Note: these are indicative community-reported ranges, not fixed prices. Every companion on Uganda Escorts Hub sets her own rate — the WhatsApp button on her profile is the only authoritative source.
          </p>
        </section>

        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', color: '#FFD600', fontWeight: 800, marginBottom: '1rem' }}>Prices by City</h2>
          {CITY_NOTES.map((c) => (
            <div key={c.city} style={{ background: 'var(--black-2, #141414)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.1rem 1.3rem', marginBottom: '0.9rem' }}>
              <strong style={{ color: '#FFF', fontSize: '1.02rem', display: 'block', marginBottom: '0.35rem' }}>{c.city}</strong>
              <p style={{ color: 'var(--gray-4, #b0b0b0)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 }}>{c.note}</p>
            </div>
          ))}
        </section>

        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', color: '#FFD600', fontWeight: 800, marginBottom: '1rem' }}>What Affects the Price</h2>
          <ul style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.9, fontSize: '0.92rem', paddingLeft: '1.25rem', margin: 0 }}>
            <li><strong style={{ color: '#FFF' }}>Duration</strong> — short sessions cost less than overnight company.</li>
            <li><strong style={{ color: '#FFF' }}>Location</strong> — companions may charge a transport fee to travel outside their area.</li>
            <li><strong style={{ color: '#FFF' }}>Tier &amp; experience</strong> — Premium and VIP companions price for premium standards.</li>
            <li><strong style={{ color: '#FFF' }}>Services</strong> — massage, dinner dates, and travel companionship are priced separately.</li>
          </ul>
        </section>

        <section style={{ background: 'var(--black-2, #141414)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.5rem', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.1rem', color: '#FFD600', fontWeight: 800, marginBottom: '0.7rem' }}>Escort Price FAQ</h2>
          {[
            { q: 'How much do escorts cost in Kampala?', a: 'Standard companions typically charge UGX 50,000–150,000, VIP companions UGX 150,000–400,000, and Premium companions UGX 300,000+. Always confirm the exact rate on WhatsApp first.' },
            { q: 'What affects escort prices in Uganda?', a: 'Tier, duration, neighborhood, services, and travel. The companion you contact sets the final rate.' },
            { q: 'Do Uganda escorts charge per hour or per night?', a: 'Most quote per session (1–3 hours) with separate overnight rates. Agree duration and total price before meeting.' },
          ].map((item) => (
            <details key={item.q} style={{ marginBottom: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.75rem 1rem', border: '1px solid rgba(255,255,255,0.06)' }}>
              <summary style={{ cursor: 'pointer', color: '#FFF', fontWeight: 700, fontSize: '0.95rem' }}>{item.q}</summary>
              <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.7, fontSize: '0.9rem', marginTop: '0.5rem', marginBottom: 0 }}>{item.a}</p>
            </details>
          ))}
        </section>

        <section style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <Link href="/locations" style={{ display: 'inline-block', background: '#FFD600', color: '#000', padding: '0.7rem 1.3rem', borderRadius: '999px', fontWeight: 800, textDecoration: 'none', fontSize: '0.9rem' }}>
            Browse Escorts by Location
          </Link>
        </section>
      </div>
    </div>
  );
}
