import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LOCATIONS } from '@/data/locations';
import { getBaseUrl } from '@/lib/site';

const baseUrl = getBaseUrl();
const pageUrl = `${baseUrl}/locations`;

export const metadata: Metadata = {
  title: 'Escorts by Location in Uganda | Kampala, Entebbe, Jinja & More',
  description:
    'Browse escorts by location across Uganda. Find verified Kampala escorts, Uganda escorts, and escorts near you in Entebbe, Jinja, Mbarara, Gulu, Wakiso and more. Tap a location to see available escorts.',
  keywords: [
    'escorts near me',
    'escorts in Uganda',
    'escorts in Kampala',
    'Kampala escorts',
    'Uganda escorts',
    'Ugandan escorts',
    'escorts by location Uganda',
    'Kampala hookup girls by location',
    'Entebbe escorts',
    'Jinja escorts',
    'Mbarara escorts',
    'Wakiso escorts',
    'Mukono escorts',
    'Gulu escorts',
    'Arua escorts',
    'Fort Portal escorts',
    'Lira escorts',
    'Nansana escorts',
    'Kira escorts',
    'Rukungiri escorts',
    'Entebbe Road escorts',
  ],
  alternates: {
    canonical: pageUrl,
  },
  openGraph: {
    title: 'Escorts by Location in Uganda | Uganda Escorts Hub',
    description:
      'Find verified escorts near you in Uganda. Browse Kampala escorts and escorts in Entebbe, Jinja, Mbarara, Gulu and more locations.',
    url: pageUrl,
    type: 'website',
    siteName: 'Uganda Escorts Hub',
    images: [
      {
        url: `${baseUrl}/logo.png`,
        width: 800,
        height: 800,
        alt: 'Uganda Escorts Hub locations directory',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Escorts by Location in Uganda | Uganda Escorts Hub',
    description:
      'Browse escorts by location across Uganda. Find Kampala escorts, Uganda escorts, and escorts near you.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
};

export default function LocationsPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Locations', item: pageUrl },
    ],
  };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Escort locations in Uganda',
    description:
      'Browse verified escorts by city and location across Uganda, including Kampala escorts and escorts near you.',
    itemListElement: LOCATIONS.map((loc, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: `${loc.name} escorts`,
      url: `${baseUrl}/location/${loc.slug}`,
    })),
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Escorts by Location in Uganda',
    description:
      'Directory of escort locations across Uganda. Find Kampala escorts, Ugandan escorts, and escorts near you by city.',
    url: pageUrl,
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      name: 'Uganda Escorts Hub',
      url: `${baseUrl}/`,
    },
  };

  return (
    <div className="page-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />

      <div className="content-wrapper" style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' }}>
        <nav
          aria-label="Breadcrumb"
          style={{ fontSize: '0.85rem', color: 'var(--gray-4, #a0a0a0)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <Link href="/" style={{ color: '#FFD600', textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <span style={{ color: '#FFF' }}>Locations</span>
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
          <p style={{ color: '#FFD600', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
            Uganda Escorts Hub Locations
          </p>
          <h1
            style={{
              fontSize: 'clamp(1.7rem, 4vw, 2.6rem)',
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
              marginBottom: '0.9rem',
              lineHeight: 1.15,
            }}
          >
            Find <span style={{ color: '#FFD600' }}>Escorts Near You</span> in Uganda
          </h1>
          <p style={{ maxWidth: '820px', margin: '0 auto', color: 'var(--gray-4, #b5b5b5)', lineHeight: 1.7, fontSize: '0.96rem' }}>
            Looking for <strong>Kampala escorts</strong>, <strong>Uganda escorts</strong>, or <strong>escorts near me</strong>?
            Choose your city below to see verified <strong>Ugandan escorts</strong> and companions available in that area.
            Browse real profiles, photos, and direct contact details for discreet meetups across Uganda.
          </p>
          <div style={{ display: 'inline-flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: '#FFD600', background: 'rgba(255,214,0,0.1)', padding: '0.35rem 0.85rem', borderRadius: '20px', border: '1px solid rgba(255,214,0,0.3)' }}>
              📍 {LOCATIONS.length} locations
            </span>
            <span style={{ fontSize: '0.85rem', color: '#FFF', background: 'rgba(255,255,255,0.06)', padding: '0.35rem 0.85rem', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.12)' }}>
              Tap a location to view escorts
            </span>
          </div>
        </header>

        <main>
          <section aria-labelledby="locations-list-heading" style={{ marginBottom: '2.5rem' }}>
            <div className="tier-heading tier-heading--vip" style={{ marginBottom: '1rem' }}>
              <span className="tier-count">{LOCATIONS.length}</span>
              <span className="tier-label" id="locations-list-heading">Popular Escort Locations in Uganda</span>
            </div>

            <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.7, fontSize: '0.92rem', marginBottom: '1.25rem', maxWidth: '900px' }}>
              From <strong>escorts in Kampala</strong> to companions in Entebbe, Jinja, Mbarara, Wakiso and beyond,
              this page helps you quickly find <strong>escorts in Uganda</strong> by area. Select a location to view available profiles.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem',
              }}
            >
              {LOCATIONS.map((loc) => (
                <Link
                  key={loc.slug}
                  href={`/location/${loc.slug}`}
                  style={{
                    display: 'block',
                    background: 'var(--black-2, #141414)',
                    border: '1px solid rgba(255, 214, 0, 0.18)',
                    borderRadius: '12px',
                    padding: '1.1rem 1rem',
                    textDecoration: 'none',
                    transition: 'transform 0.2s ease, border-color 0.2s ease',
                  }}
                >
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem', lineHeight: 1 }}>📍</div>
                  <h2 style={{ color: '#FFD600', fontSize: '1.05rem', fontWeight: 800, margin: '0 0 0.35rem 0' }}>
                    {loc.name} Escorts
                  </h2>
                  <p style={{ color: 'var(--gray-4, #b0b0b0)', fontSize: '0.84rem', lineHeight: 1.55, margin: '0 0 0.8rem 0' }}>
                    View verified escorts in {loc.name}, Uganda.
                  </p>
                  <span style={{ color: '#FFF', fontSize: '0.8rem', fontWeight: 700 }}>
                    View {loc.name} profiles →
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section
            style={{
              background: 'var(--black-2, #141414)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px',
              padding: '1.75rem',
              marginBottom: '2rem',
            }}
          >
            <h2 style={{ fontSize: '1.2rem', color: '#FFD600', marginBottom: '0.85rem', fontWeight: 800 }}>
              Kampala Escorts &amp; Uganda Escorts Near You
            </h2>
            <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.75, fontSize: '0.92rem', marginBottom: '0.9rem' }}>
              Uganda Escorts Hub makes it easy to find <strong>escorts in Kampala</strong>, <strong>escorts in Uganda</strong>,
              and local companions when you search for <strong>escorts near me</strong>. Each location page shows profiles available
              in that area so you can compare options and contact companions directly.
            </p>
            <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.75, fontSize: '0.92rem', margin: 0 }}>
              Popular searches include <strong>Kampala escorts</strong>, <strong>Uganda escorts</strong>, <strong>Ugandan escorts</strong>,
              <strong> escorts in Kampala</strong>, and <strong>escorts near me</strong>. Use the location directory above to pick your city.
            </p>
          </section>

          <section
            style={{
              background: 'rgba(255,214,0,0.05)',
              border: '1px solid rgba(255,214,0,0.18)',
              borderRadius: '12px',
              padding: '1.5rem',
              marginBottom: '3rem',
              textAlign: 'center',
            }}
          >
            <h2 style={{ fontSize: '1.1rem', color: '#FFF', marginBottom: '0.6rem', fontWeight: 800 }}>
              Can&apos;t find your area?
            </h2>
            <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.7, fontSize: '0.9rem', marginBottom: '1rem' }}>
              Browse all Uganda escorts on the homepage or search by name and location.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                href="/"
                style={{ display: 'inline-block', background: '#FFD600', color: '#000', padding: '0.7rem 1.2rem', borderRadius: '999px', fontWeight: 800, textDecoration: 'none', fontSize: '0.88rem' }}
              >
                Browse All Escorts
              </Link>
              <Link
                href="/register"
                style={{ display: 'inline-block', background: 'transparent', color: '#FFD600', padding: '0.7rem 1.2rem', borderRadius: '999px', fontWeight: 700, textDecoration: 'none', fontSize: '0.88rem', border: '1px solid rgba(255,214,0,0.35)' }}
              >
                Register as an Escort
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
