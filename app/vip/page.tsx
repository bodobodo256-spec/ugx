import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getProfiles } from '@/app/actions/profiles';
import ProfileCard from '@/components/ProfileCard';
import { getBaseUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'VIP Escorts in Uganda — Premium Companions in Kampala (18+) | Uganda Escorts Hub' },
  description:
    'Browse verified VIP escorts and premium companions in Kampala and across Uganda. Top-tier companions, real photos, and direct WhatsApp contact — discreet and 18+.',
  alternates: { canonical: `${getBaseUrl()}/vip` },
  openGraph: {
    title: 'VIP Escorts in Uganda — Premium Companions in Kampala',
    description: 'Verified VIP and Premium escorts in Kampala and across Uganda. Direct WhatsApp contact, 18+.',
    url: `${getBaseUrl()}/vip`,
    type: 'website',
    siteName: 'Uganda Escorts Hub',
  },
  robots: { index: true, follow: true },
};

export default function VipPage() {
  const baseUrl = getBaseUrl();

  const vipSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'VIP Escorts in Uganda',
    description: 'Verified VIP and premium companions in Kampala and across Uganda.',
    url: `${baseUrl}/vip`,
  };

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem 4rem' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vipSchema) }}
      />
      <nav aria-label="Breadcrumb" style={{ fontSize: '0.85rem', color: 'var(--gray-5, #b0b0b0)', marginBottom: '1rem' }}>
        <Link href="/">Home</Link> <span>/</span> <span style={{ color: 'var(--yellow, #FFD600)' }}>VIP Escorts</span>
      </nav>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
        VIP Escorts in Uganda <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--gray-4)' }}>({new Date().getFullYear()})</span>
      </h1>
      <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.7, marginBottom: '2rem', maxWidth: '60ch' }}>
        Meet Uganda&apos;s top-tier companions. Every VIP listing on Uganda Escorts Hub is individually reviewed before publishing, with real
        photos and direct WhatsApp or call contact. Browse elite companions in Kampala, Entebbe, Jinja, and across the country — no agencies, no
        middlemen.
      </p>
      <VipGrid />
    </main>
  );
}

async function VipGrid() {
  const profiles = await getProfiles();
  const vipProfiles = profiles.filter(
    (p) => p.tier.startsWith('VIP') || p.isPremium || p.tier === 'Premium'
  );

  if (vipProfiles.length === 0) {
    return (
      <p style={{ color: 'var(--gray-4)', textAlign: 'center', padding: '3rem 0' }}>
        No VIP profiles are currently listed. Check back soon.
      </p>
    );
  }

  return (
    <>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1rem' }}>
        {vipProfiles.length} VIP &amp; Premium {vipProfiles.length === 1 ? 'companion' : 'companions'} available
      </h2>
      <div className="card-grid card-grid--vip">
        {vipProfiles.map((p) => (
          <ProfileCard key={p.id} profile={p} priority={false} />
        ))}
      </div>
    </>
  );
}
