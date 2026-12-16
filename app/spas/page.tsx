import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getProfiles } from '@/app/actions/profiles';
import ProfileCard from '@/components/ProfileCard';
import { getBaseUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Massage Spas & Spa Girls in Uganda — Kampala Spa Directory (18+) | Uganda Escorts Hub' },
  description:
    'Find massage spas and spa companions in Kampala and Uganda. Body-to-body, Swedish and happy-ending massage specialists with direct WhatsApp contact — discreet and 18+.',
  alternates: { canonical: `${getBaseUrl()}/spas` },
  openGraph: {
    title: 'Massage Spas & Spa Girls in Uganda — Kampala Spa Directory',
    description: 'Massage spa and spa companion listings in Kampala and Uganda. Direct WhatsApp contact, 18+.',
    url: `${getBaseUrl()}/spas`,
    type: 'website',
    siteName: 'Uganda Escorts Hub',
  },
  robots: { index: true, follow: true },
};

export default function SpasPage() {
  const baseUrl = getBaseUrl();

  const spaSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Massage Spas & Spa Companions in Uganda',
    description: 'Massage spa and spa companion listings in Kampala and Uganda.',
    url: `${baseUrl}/spas`,
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem 4rem' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(spaSchema) }}
      />
      <nav aria-label="Breadcrumb" style={{ fontSize: '0.85rem', color: 'var(--gray-5, #b0b0b0)', marginBottom: '1rem' }}>
        <Link href="/">Home</Link> <span>/</span> <span style={{ color: 'var(--yellow, #FFD600)' }}>Spas &amp; Massage</span>
      </nav>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
        Massage Spas &amp; Spa Companions in Uganda
      </h1>
      <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.7, marginBottom: '2rem', maxWidth: '60ch' }}>
        Uganda&apos;s spa scene covers everything from professional Swedish massage to sensual body-to-body sessions. Browse spa
        specialists below — each listing is reviewed before publishing, with real photos and direct WhatsApp or call contact in
        Kampala, Entebbe, and beyond.
      </p>
      <SpaGrid />
    </main>
  );
}

async function SpaGrid() {
  const profiles = await getProfiles();
  const spaProfiles = profiles.filter(
    (p) =>
      p.tier === 'VIP Spa' ||
      (p.category ?? '').toLowerCase().includes('spa') ||
      (p.category ?? '').toLowerCase().includes('massage') ||
      (p.services ?? '').toLowerCase().includes('massage')
  );

  if (spaProfiles.length === 0) {
    return (
      <p style={{ color: 'var(--gray-4)', textAlign: 'center', padding: '3rem 0' }}>
        No spa listings are currently available. Check back soon.
      </p>
    );
  }

  return (
    <>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
        {spaProfiles.length} spa &amp; massage {spaProfiles.length === 1 ? 'specialist' : 'specialists'} in Uganda
      </h2>
      <div className="card-grid card-grid--vip">
        {spaProfiles.map((p) => (
          <ProfileCard key={p.id} profile={p} priority={false} />
        ))}
      </div>
    </>
  );
}
