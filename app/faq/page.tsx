import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getBaseUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Uganda Escorts FAQ — Safety, Verification & How It Works | Uganda Escorts Hub' },
  description:
    'Frequently asked questions about Uganda Escorts Hub: how to find verified escorts in Kampala and across Uganda, safety tips, verification, registration, and payments.',
  alternates: { canonical: `${getBaseUrl()}/faq` },
  openGraph: {
    title: 'Uganda Escorts FAQ — Safety, Verification & How It Works',
    description: 'How Uganda Escorts Hub works: verified profiles, direct WhatsApp contact, safety, and registration.',
    url: `${getBaseUrl()}/faq`,
    type: 'website',
    siteName: 'Uganda Escorts Hub',
  },
  robots: { index: true, follow: true },
};

const FAQ_GROUPS: { heading: string; items: { q: string; a: string }[] }[] = [
  {
    heading: 'About Uganda Escorts Hub',
    items: [
      {
        q: 'What is Uganda Escorts Hub?',
        a: 'Uganda Escorts Hub is a verified adult directory connecting you with independent escorts, call girls, massage spas, and hookup companions across Uganda — Kampala, Entebbe, Jinja, Mbarara, Gulu, and more. Every companion manages her own profile and sets her own rates. The platform is strictly 18+.',
      },
      {
        q: 'How is it different from other Uganda escort sites?',
        a: 'Three things: (1) VERIFIED badges are only applied after our admin team reviews photos, age (18+), and contact details; (2) contact buttons go straight to the companion — no agents or middlemen taking cuts; (3) profiles are organized by city and neighborhood so you can find escorts genuinely near you.',
      },
      {
        q: 'Is it free to browse?',
        a: 'Yes — browsing profiles, photos, and location pages is completely free and always will be. Companions are contacted directly on WhatsApp or phone.',
      },
    ],
  },
  {
    heading: 'Finding & Contacting Escorts',
    items: [
      {
        q: 'How do I find escorts near me in Uganda?',
        a: 'Use the Locations directory. We cover 14 cities including Kampala, Entebbe, Jinja, and Mbarara — plus 20 Kampala neighborhoods like Kololo, Ntinda, Kisaasi, Makindye, and Najjera. Pick your area to see companions who serve it.',
      },
      {
        q: 'How do I contact an escort?',
        a: 'Every profile has two direct buttons: a red Call button and a green WhatsApp button. Messages go straight to the companion — there is no agency in between, so rates and availability are agreed directly.',
      },
      {
        q: 'How much do Uganda escorts charge?',
        a: 'Rates vary by companion, tier, city, and service. Standard companions generally charge less than VIP or Premium profiles. See our Price Guide for typical ranges — but the final rate is always agreed on WhatsApp before you meet.',
      },
      {
        q: 'Do escorts travel or host?',
        a: 'Many Kampala-based companions travel to homes, apartments, and hotels on request, and some host at their own premises. Ask on WhatsApp about their arrangements — travel costs may apply outside their immediate area.',
      },
    ],
  },
  {
    heading: 'Safety & Verification',
    items: [
      {
        q: 'What does the VERIFIED badge mean?',
        a: 'It means our admin team has reviewed the profile: photos checked, age confirmed 18+, and contact details validated. It is not a guarantee of service quality, but it significantly reduces fake-profile risk.',
      },
      {
        q: 'How do I stay safe when meeting an escort in Uganda?',
        a: 'Prefer VERIFIED profiles. Agree time, place, and rate on WhatsApp before meeting. Meet at a venue you control — your apartment or a reputable hotel. Never send advance payments to unverified profiles, and treat companions with respect; consent and discretion go both ways.',
      },
      {
        q: 'What if a profile looks fake?',
        a: 'Report it. We remove profiles that misrepresent themselves, and the VERIFIED review process exists precisely to keep the directory trustworthy.',
      },
    ],
  },
  {
    heading: 'For Companions — Registration & Payments',
    items: [
      {
        q: 'How do I register as an escort on Uganda Escorts Hub?',
        a: 'Tap Register, fill in your details, upload your photos, and submit. Registration is free. Your profile goes live after admin review — usually within 24 hours.',
      },
      {
        q: 'What are Standard, VIP, and Premium tiers?',
        a: 'Standard is the free listing. VIP gives you priority placement in the VIP section and search advantages. Premium is our top visibility tier. See the Register page for current pricing in UGX.',
      },
      {
        q: 'How do payments for VIP/Premium work?',
        a: 'After submitting your profile, you pay via mobile money and submit the reference. Our admin verifies the payment (payment status shows on your profile record) and your tier is upgraded once confirmed.',
      },
    ],
  },
];

export default function FaqPage() {
  const baseUrl = getBaseUrl();
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap((g) =>
      g.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      }))
    ),
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'FAQ', item: `${baseUrl}/faq` },
    ],
  };

  return (
    <div className="page-wrapper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      <div className="content-wrapper" style={{ maxWidth: '900px', margin: '0 auto', padding: '1rem' }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: '0.85rem', color: 'var(--gray-4, #a0a0a0)', marginBottom: '1.25rem' }}>
          <Link href="/" style={{ color: '#FFD600', textDecoration: 'none' }}>Home</Link>
          <span> / </span>
          <span style={{ color: '#FFF' }}>FAQ</span>
        </nav>

        <header style={{ textAlign: 'center', marginBottom: '2rem', padding: '2rem 1rem', background: 'linear-gradient(180deg, rgba(255,214,0,0.08) 0%, rgba(20,20,20,0.6) 100%)', border: '1px solid rgba(255,214,0,0.2)', borderRadius: '12px' }}>
          <h1 style={{ fontSize: 'clamp(1.7rem, 4vw, 2.4rem)', fontWeight: 900, color: '#FFF', marginBottom: '0.6rem' }}>
            Uganda Escorts <span style={{ color: '#FFD600' }}>FAQ</span>
          </h1>
          <p style={{ color: 'var(--gray-4, #b5b5b5)', maxWidth: '640px', margin: '0 auto', lineHeight: 1.7, fontSize: '0.95rem' }}>
            Everything about finding verified escorts in Uganda, staying safe, and how the hub works — answered.
          </p>
        </header>

        {FAQ_GROUPS.map((group) => (
          <section key={group.heading} style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem', color: '#FFD600', fontWeight: 800, marginBottom: '1rem' }}>{group.heading}</h2>
            {group.items.map((item) => (
              <details key={item.q} style={{ marginBottom: '0.75rem', background: 'var(--black-2, #141414)', borderRadius: '8px', padding: '0.9rem 1.1rem', border: '1px solid rgba(255,255,255,0.06)' }}>
                <summary style={{ cursor: 'pointer', color: '#FFF', fontWeight: 700, fontSize: '0.98rem' }}>{item.q}</summary>
                <p style={{ color: 'var(--gray-4, #b0b0b0)', lineHeight: 1.75, fontSize: '0.92rem', marginTop: '0.6rem', marginBottom: 0 }}>{item.a}</p>
              </details>
            ))}
          </section>
        ))}

        <section style={{ background: 'var(--black-2, #141414)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.5rem', marginBottom: '3rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', color: '#FFF', fontWeight: 800, marginBottom: '0.6rem' }}>Still have questions?</h2>
          <p style={{ color: 'var(--gray-4, #b0b0b0)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Browse companions in your area or register your own profile.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/locations" style={{ display: 'inline-block', background: '#FFD600', color: '#000', padding: '0.7rem 1.2rem', borderRadius: '999px', fontWeight: 800, textDecoration: 'none', fontSize: '0.88rem' }}>
              Browse Locations
            </Link>
            <Link href="/price-guide" style={{ display: 'inline-block', background: 'transparent', color: '#FFD600', padding: '0.7rem 1.2rem', borderRadius: '999px', fontWeight: 700, textDecoration: 'none', fontSize: '0.88rem', border: '1px solid rgba(255,214,0,0.35)' }}>
              Escort Price Guide
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
