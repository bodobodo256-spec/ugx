import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProfiles } from '@/app/actions/profiles';
import ProfileCard from '@/components/ProfileCard';
import {
  KAMPALA_NEIGHBORHOODS,
  getKampalaNeighborhood,
} from '@/data/locations';
import { getBaseUrl } from '@/lib/site';

interface PageProps {
  params: Promise<{ neighborhood: string }>;
}

export async function generateStaticParams() {
  return KAMPALA_NEIGHBORHOODS.map((n) => ({ neighborhood: n.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { neighborhood } = await params;
  const hood = getKampalaNeighborhood(neighborhood);

  if (!hood) {
    return { title: { absolute: 'Neighborhood Not Found | Uganda Escorts Hub' } };
  }

  const baseUrl = getBaseUrl();
  const pageUrl = `${baseUrl}/location/kampala/${hood.slug}`;
  const title = `${hood.name} Escorts: Verified Call Girls & Hookups in ${hood.name}, Kampala`;
  const description = `Browse verified ${hood.name} escorts in Kampala — ${hood.blurb}. Real photos, direct WhatsApp and phone contacts for discreet ${hood.name} hookups (18+).`;

  return {
    // absolute so the layout template doesn't append a second site name
    title: { absolute: title },
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      title,
      description,
      url: pageUrl,
      type: 'website',
      siteName: 'Uganda Escorts Hub',
      images: [{ url: `${baseUrl}/logo.png`, width: 800, height: 800, alt: `${hood.name} Escorts, Kampala` }],
    },
    twitter: { card: 'summary_large_image', title, description },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
  };
}

export default async function NeighborhoodPage({ params }: PageProps) {
  const { neighborhood } = await params;
  const hood = getKampalaNeighborhood(neighborhood);

  if (!hood) {
    notFound();
  }

  const baseUrl = getBaseUrl();
  const pageUrl = `${baseUrl}/location/kampala/${hood.slug}`;

  const allProfiles = await getProfiles();
  // Match profiles whose city is Kampala and whose location mentions the hood,
  // plus any profile city/location that mentions the neighborhood at all.
  const hoodProfiles = allProfiles.filter((p) => {
    const inKampala =
      p.city.toLowerCase() === 'kampala' ||
      p.location.toLowerCase().includes('kampala');
    const mentionsHood =
      p.location.toLowerCase().includes(hood.name.toLowerCase()) ||
      p.city.toLowerCase().includes(hood.name.toLowerCase());
    return inKampala && mentionsHood;
  });

  // Fallback for neighborhoods with no direct matches: show Kampala VIPs so the
  // page still offers value (thin/empty pages hurt the domain's crawl budget).
  const kampalaProfiles = allProfiles.filter(
    (p) => p.city.toLowerCase() === 'kampala' || p.location.toLowerCase().includes('kampala')
  );
  const showProfiles = hoodProfiles.length > 0 ? hoodProfiles : kampalaProfiles;

  const vipProfiles = showProfiles.filter(
    (p) => p.tier.startsWith('VIP') || p.isPremium || p.tier === 'Premium'
  );
  const standardProfiles = showProfiles.filter(
    (p) => !p.tier.startsWith('VIP') && !p.isPremium && p.tier !== 'Premium'
  );

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Locations', item: `${baseUrl}/locations` },
      { '@type': 'ListItem', position: 3, name: 'Kampala Escorts', item: `${baseUrl}/location/kampala` },
      { '@type': 'ListItem', position: 4, name: `${hood.name} Escorts`, item: pageUrl },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${hood.name} Escorts in Kampala`,
    description: `Verified ${hood.name} escorts and hookup girls in ${hood.name}, Kampala. Contact directly via WhatsApp or phone.`,
    url: pageUrl,
    numberOfItem: hoodProfiles.length,
    numberOfItemFix: undefined,
    numberOfItems: hoodProfiles.length,
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `Are there escorts in ${hood.name}, Kampala?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Yes. Uganda Escorts Hub lists verified companions in ${hood.name}, ${hood.blurb}. Browse profiles above and contact ${hood.name} escorts directly on WhatsApp or by phone for discreet meetups (18+).`,
        },
      },
      {
        '@type': 'Question',
        name: `How do I contact ${hood.name} escorts?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Every ${hood.name} escort profile shows direct WhatsApp and call buttons. Tap WhatsApp or Call on the profile card you like — no agents or middlemen involved.`,
        },
      },
      {
        '@type': 'Question',
        name: `Are ${hood.name} escort profiles verified?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `Profiles marked VERIFIED on Uganda Escorts Hub have been reviewed by our admin team. Photos, age (18+), and contact details are checked before the verification badge is applied.`,
        },
      },
    ],
  };

  return (
    <div className="page-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="content-wrapper" style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
        <nav
          aria-label="Breadcrumb"
          style={{ fontSize: '0.85rem', color: 'var(--gray-4, #a0a0a0)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}
        >
          <Link href="/" style={{ color: '#FFD600', textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <Link href="/locations" style={{ color: '#FFD600', textDecoration: 'none' }}>Locations</Link>
          <span>/</span>
          <Link href="/location/kampala" style={{ color: '#FFD600', textDecoration: 'none' }}>Kampala</Link>
          <span>/</span>
          <span style={{ color: '#FFF' }}>{hood.name}</span>
        </nav>

        <header
          style={{
            background: 'linear-gradient(180deg, rgba(255,214,0,0.08) 0%, rgba(20,20,20,0.6) 100%)',
            border: '1px solid rgba(255, 214, 0, 0.2)',
            borderRadius: '12px',
            padding: '2rem 1.5rem',
            marginBottom: '2rem',
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 900, color: '#FFFFFF', letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
            {hood.name} Escorts — <span style={{ color: '#FFD600' }}>Kampala</span>
          </h1>
          <p style={{ maxWidth: '760px', margin: '0 auto', color: 'var(--gray-4, #b5b5b5)', lineHeight: 1.6, fontSize: '0.95rem' }}>
            Looking for <strong>{hood.name} escorts</strong> in Kampala? {hood.name} is {hood.blurb}. Browse verified{' '}
            <strong>{hood.name} call girls</strong> and hookup girls with real photos below, and contact them directly via
            WhatsApp or phone for discreet meetups in {hood.name} (18+ only). Uganda Escorts Hub connects you with{' '}
            <strong>escorts near you in {hood.name}</strong> — no agents, no middlemen.
          </p>
          <div style={{ display: 'inline-flex', gap: '1rem', marginTop: '1.25rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: '#FFD600', background: 'rgba(255,214,0,0.1)', padding: '0.3rem 0.8rem', borderRadius: '20px', border: '1px solid rgba(255,214,0,0.3)' }}>
              📍 {hoodProfiles.length > 0 ? `${hoodProfiles.length} escorts in ${hood.name}` : `Escorts serving ${hood.name}`}
            </span>
            <Link href="/register" style={{ fontSize: '0.85rem', color: '#000', background: '#FFD600', padding: '0.3rem 0.9rem', borderRadius: '20px', fontWeight: 700, textDecoration: 'none' }}>
              + Join as an Escort in {hood.name}
            </Link>
          </div>
        </header>

        <main>
          {vipProfiles.length > 0 && (
            <section style={{ marginBottom: '2.5rem' }}>
              <div className="tier-heading tier-heading--vip">
                <span className="tier-count">{vipProfiles.length}</span>
                <span className="tier-label">⭐ VIP Escorts in {hood.name}</span>
              </div>
              <div className="card-grid card-grid--vip" style={{ marginTop: '1rem' }}>
                {vipProfiles.map((p, idx) => (
                  <ProfileCard key={p.id} profile={p} priority={idx === 0} />
                ))}
              </div>
            </section>
          )}

          {standardProfiles.length > 0 && (
            <section style={{ marginBottom: '2.5rem' }}>
              <div className="tier-heading tier-heading--standard">
                <span className="tier-count">{standardProfiles.length}</span>
                <span className="tier-label">All Escorts in {hood.name}</span>
              </div>
              <div className="card-grid card-grid--standard" style={{ marginTop: '1rem' }}>
                {standardProfiles.map((p) => (
                  <ProfileCard key={p.id} profile={p} />
                ))}
              </div>
            </section>
          )}

          {showProfiles.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: 'var(--black-2, #141414)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '2.5rem' }}>
              <h2 style={{ color: '#FFD600', fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                No escorts listed in {hood.name} yet
              </h2>
              <p style={{ color: 'var(--gray-4, #999)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Are you a companion based in {hood.name}? Register free and be the first {hood.name} escort on Uganda Escorts Hub.
              </p>
              <Link href="/register" className="btn-register" style={{ display: 'inline-block', background: '#FFD600', color: '#000', padding: '0.6rem 1.5rem', borderRadius: '25px', fontWeight: 700, textDecoration: 'none' }}>
                Register Your Profile
              </Link>
            </div>
          )}
        </main>

        {/* Long-tail SEO content section */}
        <section style={{ background: 'var(--black-2, #141414)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.75rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.2rem', color: '#FFD600', marginBottom: '0.85rem', fontWeight: 800 }}>
            About Escorts in {hood.name}, Kampala
          </h2>
          <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.75, fontSize: '0.92rem', marginBottom: '0.9rem' }}>
            {hood.name} is {hood.blurb}, making it one of the areas where people search for <strong>escorts in Kampala</strong>.
            Whether you live in {hood.name}, work nearby, or are visiting Kampala for business, the companions listed above serve the{' '}
            {hood.name} area and can meet at your apartment, guesthouse, or hotel. Every <strong>{hood.name} escort</strong> on
            Uganda Escorts Hub sets her own availability and rates — the WhatsApp and call buttons go straight to her, so you
            negotiate directly.
          </p>
          <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.75, fontSize: '0.92rem', marginBottom: '0.9rem' }}>
            Common searches that bring visitors to this page include <strong>{hood.name} escorts</strong>,{' '}
            <strong>escorts in {hood.name}</strong>, <strong>{hood.name} call girls</strong>, <strong>{hood.name} hookups</strong>,{' '}
            and <strong>escorts near me in {hood.name}</strong>. If you cannot find a companion in {hood.name} today, browse{' '}
            <Link href="/location/kampala" style={{ color: '#FFD600', textDecoration: 'underline' }}>all Kampala escorts</Link> —
            most Kampala-based companions travel to {hood.name} on request.
          </p>
          <h3 style={{ fontSize: '1.02rem', color: '#FFF', fontWeight: 700, margin: '1.2rem 0 0.6rem' }}>
            How to meet an escort in {hood.name} safely
          </h3>
          <ol style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.8, fontSize: '0.9rem', paddingLeft: '1.25rem', margin: 0 }}>
            <li>Pick a profile marked <strong>VERIFIED</strong> — photos and details have been checked.</li>
            <li>Message on WhatsApp first to agree on time, place, and rate before meeting.</li>
            <li>Choose a safe venue in {hood.name} — your apartment or a reputable hotel.</li>
            <li>Treat companions with respect; consent and discretion go both ways (18+).</li>
          </ol>
        </section>

        {/* FAQ section (matches FAQPage schema) */}
        <section style={{ background: 'var(--black-2, #141414)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.75rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.2rem', color: '#FFD600', marginBottom: '1rem', fontWeight: 800 }}>
            {hood.name} Escorts — FAQ
          </h2>
          {[
            {
              q: `Are there escorts in ${hood.name}, Kampala?`,
              a: `Yes. Uganda Escorts Hub lists verified companions in ${hood.name}, ${hood.blurb}. Browse profiles above and contact ${hood.name} escorts directly on WhatsApp or by phone for discreet meetups (18+).`,
            },
            {
              q: `How do I contact ${hood.name} escorts?`,
              a: `Every ${hood.name} escort profile shows direct WhatsApp and call buttons. Tap WhatsApp or Call on the profile card you like — no agents or middlemen involved.`,
            },
            {
              q: `Are ${hood.name} escort profiles verified?`,
              a: `Profiles marked VERIFIED on Uganda Escorts Hub have been reviewed by our admin team. Photos, age (18+), and contact details are checked before the verification badge is applied.`,
            },
          ].map((item) => (
            <details key={item.q} style={{ marginBottom: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.75rem 1rem', border: '1px solid rgba(255,255,255,0.06)' }}>
              <summary style={{ cursor: 'pointer', color: '#FFF', fontWeight: 700, fontSize: '0.95rem' }}>{item.q}</summary>
              <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.7, fontSize: '0.9rem', marginTop: '0.5rem', marginBottom: 0 }}>{item.a}</p>
            </details>
          ))}
        </section>

        {/* Internal links to sibling neighborhoods (crawler discovery) */}
        <section style={{ background: 'var(--black-2, #141414)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.75rem', marginBottom: '3rem' }}>
          <2>{}</2> style={{ fontSize: '1.15rem', color: '#FFF', marginBottom: '1rem', fontWeight: 700 }}>
            Escorts in Other Kampala Neighborhoods
          </2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {KAMPALA_NEIGHBORHOODS.filter((n) => n.slug !== hood.slug).map((n) => (
              <Link
                key={n.slug}
                href={`/location/kampala/${n.slug}`}
                style={{ display: 'inline-block', padding: '0.35rem 0.8rem', borderRadius: '20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#FFD600', fontSize: '0.82rem', textDecoration: 'none' }}
              >
                {n.name} Escorts
              </Link>
            ))}
            <Link
              href="/location/kampala"
              style={{ display: 'inline-block', padding: '0.35rem 0.8rem', borderRadius: '20px', background: 'rgba(255,214,0,0.1)', border: '1px solid rgba(255,214,0,0.3)', color: '#FFD600', fontSize: '0.82rem', textDecoration: 'none', fontWeight: 700 }}
            >
              All Kampala Escorts
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
