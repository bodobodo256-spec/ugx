import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getBaseUrl, SITE_CONFIG } from '@/lib/site';
import { PHProvider } from './providers';
import PostHogPageView from './PostHogPageView';
import { Suspense } from 'react';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  weight: ['700', '800', '900'],
  variable: '--font-display',
});

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
};

const baseUrl = getBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Uganda Escorts in Kampala – Verified Ugandan Escorts Near Me',
    template: '%s | Uganda Escorts Hub',
  },
  description:
    'Uganda Escorts in Kampala and across Uganda. Browse verified Ugandan escorts near you, find escorts in Kampala, Entebbe, Jinja and more, and contact real profiles directly.',
  keywords: SITE_CONFIG.keywords,
  authors: [{ name: 'Uganda Escorts Hub', url: baseUrl }],
  creator: 'Uganda Escorts Hub',
  publisher: 'Uganda Escorts Hub',
  applicationName: 'Uganda Escorts Hub',
  alternates: {
    canonical: baseUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Uganda Escorts in Kampala – Verified Ugandan Escorts Near Me',
    description:
      'Uganda Escorts in Kampala and across Uganda. Browse verified Ugandan escorts near you and find escorts in Kampala, Entebbe, Jinja and more.',
    url: baseUrl,
    siteName: 'Uganda Escorts Hub',
    images: [
      {
        url: `${baseUrl}/logo.png`,
        width: 1018,
        height: 1018,
        alt: 'Uganda Escorts Hub Logo',
      },
    ],
    locale: 'en_UG',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Uganda Escorts in Kampala – Verified Ugandan Escorts Near Me',
    description:
      'Find Uganda escorts in Kampala and Ugandan escorts near you. Browse verified profiles across Uganda with direct contact.',
    images: [`${baseUrl}/logo.png`],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon-512x512.png', sizes: '512x512', type: 'image/png' },
      { url: '/logo.png', sizes: '1018x1018', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { url: '/logo.png' },
    ],
  },
  verification: {
    google: [
      'lOnsBTJ9zIpgxh4z4asb_qE-DfAOkGDjiFXu0aPgMAM',
      'DnvygG6G-4p43JBIRk4YBzoUjvi5QfxkZjPaDSV_LO8',
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 1. Google Search Central official WebSite structured data (Site Name signal)
  // IMPORTANT: Do NOT put the subdomain URL in alternateName — Google will use it as the name fallback.
  const websiteStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${baseUrl}/#website`,
    name: 'Uganda Escorts Hub',
    alternateName: 'Uganda Escorts Hub',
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

  // 2. Organization structured data with logo (Google Brand & Logo signal)
  const organizationStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: 'Uganda Escorts Hub',
    legalName: 'Uganda Escorts Hub',
    url: `${baseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/logo.png`,
      width: 1018,
      height: 1018,
    },
    image: `${baseUrl}/logo.png`,
    description:
      'Uganda Escorts Hub is a directory for Uganda escorts, Kampala escorts, and verified Ugandan escorts near you across Uganda.',
    sameAs: [`${baseUrl}/`],
  };

  return (
    <html lang="en-US" className={`${inter.className} ${playfair.variable}`}>
      <head>
        <meta
          name="google-site-verification"
          content="lOnsBTJ9zIpgxh4z4asb_qE-DfAOkGDjiFXu0aPgMAM"
        />
        <meta
          name="google-site-verification"
          content="DnvygG6G-4p43JBIRk4YBzoUjvi5QfxkZjPaDSV_LO8"
        />
        <meta name="application-name" content="Uganda Escorts Hub" />
        <meta name="apple-mobile-web-app-title" content="Uganda Escorts Hub" />
        <meta property="og:site_name" content="Uganda Escorts Hub" />

        {/* Google Favicon Crawler Requirements (48x48 multiple + /favicon.ico) */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />
        <link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="shortcut icon" href="/favicon.ico" />

        {/* Primary WebSite Schema for Google Site Names */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteStructuredData) }}
        />
        {/* Organization Schema for Logo */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationStructuredData) }}
        />
      </head>
      <body className="home dark-theme">
        <PHProvider>
          <Suspense fallback={null}>
            <PostHogPageView />
          </Suspense>
          <Header />
          {children}
          <Footer />
        </PHProvider>
      </body>
    </html>
  );
}
