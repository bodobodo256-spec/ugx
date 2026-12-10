import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getProfiles } from '@/app/actions/profiles';
import HomeContent from '@/components/HomeContent';
import { getBaseUrl } from '@/lib/site';

export const dynamic = 'force-dynamic'; // always fetch fresh data

const baseUrl = getBaseUrl();

export const metadata: Metadata = {
  title: {
    absolute: 'Uganda Escorts Hub – Uganda Escorts in Kampala & Near Me',
  },
  description:
    'Uganda Escorts Hub connects you with verified Ugandan escorts in Kampala, Entebbe, Jinja, Mbarara and across Uganda. Browse real profiles and contact directly.',
  alternates: {
    canonical: `${baseUrl}/`,
  },
  openGraph: {
    title: 'Uganda Escorts Hub – Uganda Escorts in Kampala & Near Me',
    description:
      'Uganda Escorts Hub connects you with verified Ugandan escorts in Kampala, Entebbe, Jinja and across Uganda.',
    url: `${baseUrl}/`,
    siteName: 'Uganda Escorts Hub',
    type: 'website',
    locale: 'en_UG',
    images: [
      {
        url: `${baseUrl}/logo.png`,
        width: 1018,
        height: 1018,
        alt: 'Uganda Escorts Hub Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Uganda Escorts Hub – Uganda Escorts in Kampala & Near Me',
    description:
      'Uganda Escorts Hub — find verified Uganda escorts in Kampala and across Uganda with direct contact.',
    images: [`${baseUrl}/logo.png`],
  },
};

export default async function Home() {
  const profiles = await getProfiles();

  // Google Search Central requires WebSite structured data on the home page only
  const websiteStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: 'Uganda Escorts Hub',
    url: `${baseUrl}/`,
    publisher: {
      '@id': `${baseUrl}/#organization`,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteStructuredData) }}
      />
      <Suspense fallback={<div style={{ minHeight: '50vh', padding: '2rem', textAlign: 'center', color: '#FFD600' }}>Loading Uganda Escorts Hub…</div>}>
        <HomeContent profiles={profiles} />
      </Suspense>
    </>
  );
}
