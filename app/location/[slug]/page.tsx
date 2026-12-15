import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProfiles } from '@/app/actions/profiles';
import ProfileCard from '@/components/ProfileCard';
import { LOCATIONS, KAMPALA_NEIGHBORHOODS } from '@/data/locations';
import { getBaseUrl } from '@/lib/site';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return LOCATIONS.map((loc) => ({
    slug: loc.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const location = LOCATIONS.find((l) => l.slug.toLowerCase() === slug.toLowerCase());

  if (!location) {
    return {
      title: 'Location Not Found | Uganda Escorts Hub',
    };
  }

  const baseUrl = getBaseUrl();
  const pageUrl = `${baseUrl}/location/${location.slug}`;
  const title = `Escorts in ${location.name}, Uganda | ${location.name} Escorts Near Me`;
  const description = `Find escorts in ${location.name}, Uganda. Browse verified ${location.name} escorts, Ugandan escorts, and hookup girls near you with real photos and direct WhatsApp or phone contact. Discreet, fast, 18+.`;

  return {
    // absolute: prevents layout title.template from appending the site name twice
    title: { absolute: title },
    description,
    keywords: [
      `${location.name} escorts`,
      `escorts in ${location.name}`,
      `escorts in ${location.name} Uganda`,
      `${location.name} Uganda escorts`,
      `Ugandan escorts in ${location.name}`,
      `escorts near me ${location.name}`,
      `escorts near me`,
      `hookup girls in ${location.name}`,
      `call girls ${location.name}`,
      `sexy girls ${location.name}`,
      `verified escorts ${location.name}`,
      `${location.name} adult companions`,
    ],
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      type: 'website',
      siteName: 'Uganda Escorts Hub',
      images: [
        {
          url: `${baseUrl}/logo.png`,
          width: 800,
          height: 800,
          alt: `Escorts in ${location.name}, Uganda - Uganda Escorts Hub`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
}

export default async function LocationPage({ params }: PageProps) {
  const { slug } = await params;
  const location = LOCATIONS.find((l) => l.slug.toLowerCase() === slug.toLowerCase());

  if (!location) {
    notFound();
  }

  const baseUrl = getBaseUrl();
  const pageUrl = `${baseUrl}/location/${location.slug}`;

  const allProfiles = await getProfiles();
  const cityProfiles = allProfiles.filter(
    (p) =>
      p.city.toLowerCase() === location.name.toLowerCase() ||
      p.location.toLowerCase().includes(location.name.toLowerCase())
  );

  const vipProfiles = cityProfiles.filter(
    (p) => p.tier.startsWith('VIP') || p.isPremium || p.tier === 'Premium'
  );
  const standardProfiles = cityProfiles.filter(
    (p) => !p.tier.startsWith('VIP') && !p.isPremium && p.tier !== 'Premium'
  );

  // Breadcrumb schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Locations',
        item: `${baseUrl}/locations`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: `Escorts in ${location.name}`,
        item: pageUrl,
      },
    ],
  };

  // Collection schema
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Escorts in ${location.name}, Uganda`,
    description: `Verified ${location.name} escorts, Ugandan escorts, and hookup girls in ${location.name}, Uganda. Find escorts near you and contact them directly.`,
    url: pageUrl,
    numberOfItems: cityProfiles.length,
  };

  // Per-city FAQ content (unique per city, targets long-tail questions)
  const cityFaqs = [
    {
      q: `Are there escorts in ${location.name}, Uganda?`,
      a: `Yes — Uganda Escorts Hub lists verified escorts and hookup girls in ${location.name}. ${cityProfiles.length > 0 ? `There ${cityProfiles.length === 1 ? 'is' : 'are'} currently ${cityProfiles.length} companion${cityProfiles.length === 1 ? '' : 's'} listed in ${location.name}` : `Companions serving ${location.name} are listed above`} — browse real photos and contact them directly via WhatsApp or phone (18+).`,
    },
    {
      q: `How do I find escorts near me in ${location.name}?`,
      a: `Use the profile listings above. Each ${location.name} escort profile shows her location within the city, availability status, photo count, and direct WhatsApp and call buttons. You can also search by name on the homepage.`,
    },
    {
      q: `How much do ${location.name} escorts charge?`,
      a: `Rates are set by each companion and agreed directly over WhatsApp or phone. VIP and Premium companions in ${location.name} typically charge more than Standard profiles. Always agree on the rate before meeting.`,
    },
    {
      q: `Are ${location.name} escort profiles verified?`,
      a: `Profiles marked VERIFIED on Uganda Escorts Hub have been reviewed by our admin team — photos, age (18+), and contact details are checked. New profiles without the badge may still be pending review.`,
    },
    {
      q: `Can I register as an escort in ${location.name}?`,
      a: `Yes. Registration is free — tap "Join as an Escort in ${location.name}" above, upload your photos, and your profile will appear publicly once approved by admin.`,
    },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cityFaqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="content-wrapper" style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          style={{
            fontSize: '0.85rem',
            color: 'var(--gray-4, #a0a0a0)',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <Link href="/" style={{ color: '#FFD600', textDecoration: 'none' }}>
            Home
          </Link>
          <span>/</span>
          <Link href="/locations" style={{ color: '#FFD600', textDecoration: 'none' }}>
            Locations
          </Link>
          <span>/</span>
          <span style={{ color: '#FFF' }}>{location.name}</span>
        </nav>

        {/* Hero Header */}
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
          <h1
            style={{
              fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
              marginBottom: '0.75rem',
            }}
          >
            Escorts in <span style={{ color: '#FFD600' }}>{location.name}</span>, Uganda
          </h1>
          <p
            style={{
              maxWidth: '750px',
              margin: '0 auto',
              color: 'var(--gray-4, #b5b5b5)',
              lineHeight: 1.6,
              fontSize: '0.95rem',
            }}
          >
            Looking for <strong>escorts in {location.name}</strong> or <strong>escorts near you</strong>? Browse verified{' '}
            <strong>{location.name} escorts</strong> and Ugandan escorts with real photos. Contact companions directly via WhatsApp or phone for discreet, fast adult meetups in {location.name}, Uganda (18+ only).
          </p>

          <div
            style={{
              display: 'inline-flex',
              gap: '1rem',
              marginTop: '1.25rem',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontSize: '0.85rem',
                color: '#FFD600',
                background: 'rgba(255,214,0,0.1)',
                padding: '0.3rem 0.8rem',
                borderRadius: '20px',
                border: '1px solid rgba(255,214,0,0.3)',
              }}
            >
              📍 {cityProfiles.length} Escorts in {location.name}
            </span>
            <Link
              href="/register"
              style={{
                fontSize: '0.85rem',
                color: '#000',
                background: '#FFD600',
                padding: '0.3rem 0.9rem',
                borderRadius: '20px',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              + Join as an Escort in {location.name}
            </Link>
          </div>
        </header>

        {/* Profiles Section */}
        <main>
          {vipProfiles.length > 0 && (
            <section style={{ marginBottom: '2.5rem' }}>
              <div className="tier-heading tier-heading--vip">
                <span className="tier-count">{vipProfiles.length}</span>
                <span className="tier-label">⭐ VIP Escorts in {location.name}</span>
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
                <span className="tier-label">All Escorts in {location.name}</span>
              </div>
              <div className="card-grid card-grid--standard" style={{ marginTop: '1rem' }}>
                {standardProfiles.map((p) => (
                  <ProfileCard key={p.id} profile={p} />
                ))}
              </div>
            </section>
          )}

          {cityProfiles.length === 0 && (
            <div
              style={{
                textAlign: 'center',
                padding: '3rem 1.5rem',
                background: 'var(--black-2, #141414)',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.06)',
                marginBottom: '2.5rem',
              }}
            >
              <h2 style={{ color: '#FFD600', fontSize: '1.25rem', marginBottom: '0.5rem' }}>
                No escorts currently listed in {location.name}
              </h2>
              <p style={{ color: 'var(--gray-4, #999)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Are you a model or companion based in {location.name}? Be the first to register and get prominent visibility!
              </p>
              <Link
                href="/register"
                className="btn-register"
                style={{
                  display: 'inline-block',
                  background: '#FFD600',
                  color: '#000',
                  padding: '0.6rem 1.5rem',
                  borderRadius: '25px',
                  fontWeight: 700,
                  textDecoration: 'none',
                }}
              >
                Register Your Profile
              </Link>
            </div>
          )}
        </main>

        {/* Per-city FAQ (matches FAQPage schema) */}
        <section
          style={{
            background: 'var(--black-2, #141414)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '1.75rem',
            marginBottom: '2rem',
          }}
        >
          <h2 style={{ fontSize: '1.2rem', color: '#FFD600', marginBottom: '1rem', fontWeight: 800 }}>
            {location.name} Escorts — Frequently Asked Questions
          </h2>
          {cityFaqs.map((f) => (
            <details
              key={f.q}
              style={{ marginBottom: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.75rem 1rem', border: '1px solid rgba(255,255,255,0.06)' }}
            >
              <summary style={{ cursor: 'pointer', color: '#FFF', fontWeight: 700, fontSize: '0.95rem' }}>{f.q}</summary>
              <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.7, fontSize: '0.9rem', marginTop: '0.5rem', marginBottom: 0 }}>{f.a}</p>
            </details>
          ))}
        </section>

        {/* Kampala neighborhood pages (long-tail internal linking) */}
        {location.slug === 'kampala' && (
          <section
            style={{
              background: 'var(--black-2, #141414)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px',
              padding: '1.75rem',
              marginBottom: '2rem',
            }}
          >
            <h2 style={{ fontSize: '1.15rem', color: '#FFF', marginBottom: '0.75rem', fontWeight: 700 }}>
              Escorts in Kampala Neighborhoods
            </h2>
            <p style={{ color: 'var(--gray-4, #999)', fontSize: '0.88rem', marginBottom: '1rem', lineHeight: 1.6 }}>
              Browse escorts by Kampala area — Kololo, Ntinda, Kisaasi, Makindye, Kabalagala and more.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {KAMPALA_NEIGHBORHOODS.map((n) => (
                <Link
                  key={n.slug}
                  href={`/location/kampala/${n.slug}`}
                  style={{
                    display: 'inline-block',
                    padding: '0.35rem 0.8rem',
                    borderRadius: '20px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#FFD600',
                    fontSize: '0.82rem',
                    textDecoration: 'none',
                  }}
                >
                  {n.name} Escorts
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Other Cities Section for internal linking & crawler discovery */}
        <section
          style={{
            background: 'var(--black-2, #141414)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '1.75rem',
            marginTop: '2rem',
            marginBottom: '3rem',
          }}
        >
          <h2 style={{ fontSize: '1.15rem', color: '#FFF', marginBottom: '1rem', fontWeight: 700 }}>
            Find Escorts Near You in Other Uganda Locations
          </h2>
          <p style={{ color: 'var(--gray-4, #999)', fontSize: '0.88rem', marginBottom: '1rem', lineHeight: 1.6 }}>
            Browse more <Link href="/locations" style={{ color: '#FFD600', textDecoration: 'underline' }}>escorts by location</Link> across Uganda, including Kampala escorts, Entebbe escorts, Jinja escorts, and more.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {LOCATIONS.filter((l) => l.slug !== location.slug).map((loc) => (
              <Link
                key={loc.slug}
                href={`/location/${loc.slug}`}
                style={{
                  display: 'inline-block',
                  padding: '0.35rem 0.8rem',
                  borderRadius: '20px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#FFD600',
                  fontSize: '0.82rem',
                  textDecoration: 'none',
                }}
              >
                {loc.name} Escorts
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
