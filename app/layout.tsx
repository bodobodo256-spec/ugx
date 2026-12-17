import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display, Cinzel_Decorative } from 'next/font/google';
import './globals.css';
import './quick-links.css';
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

const cinzelDecorative = Cinzel_Decorative({
  subsets: ['latin'],
  display: 'swap',
  weight: ['700', '900'],
  variable: '--font-vip-decorative',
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
    default: 'Kampala Escorts & VIP Companions | Uganda Escorts Hub',
    template: '%s | Uganda Escorts Hub',
  },
  description:
    'Find verified Uganda escorts in Kampala, Entebbe, Jinja & Mbarara. Browse real photos, VIP profiles, and direct WhatsApp or call — discreet & 18+.',
  keywords: SITE_CONFIG.keywords,
  authors: [{ name: 'Uganda Escorts Hub', url: baseUrl }],
  creator: 'Uganda Escorts Hub',
  publisher: 'Uganda Escorts Hub',
  applicationName: 'Uganda Escorts Hub',
  appleWebApp: {
    title: 'Uganda Escorts Hub',
  },
  alternates: {
    canonical: `${baseUrl}/`,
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
    title: 'Kampala Escorts & VIP Companions | Uganda Escorts Hub',
    description:
      'Find verified Uganda escorts in Kampala, Entebbe, Jinja & Mbarara. Browse real photos, VIP profiles, and direct WhatsApp or call — discreet & 18+.',
    url: `${baseUrl}/`,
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
    title: 'Kampala Escorts & VIP Companions | Uganda Escorts Hub',
    description:
      'Find verified Uganda escorts in Kampala, Entebbe, Jinja & Mbarara. Browse real photos, VIP profiles, and direct WhatsApp or call — discreet & 18+.',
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
  // Organization structured data with logo (Google Brand & Logo signal)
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
  };

  return (
    <html lang="en-US" className={`${inter.className} ${playfair.variable} ${cinzelDecorative.variable}`}>
      <head>
        {/* Organization Schema for Brand & Logo */}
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
