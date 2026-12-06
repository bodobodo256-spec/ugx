import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Not Found | Uganda Escorts Hub',
  description: 'The page you requested could not be found. Browse verified escorts and hookups across Uganda.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
        background: '#0a0a0a',
        color: '#fff',
      }}
    >
      <p style={{ color: '#FFD600', fontWeight: 800, letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
        404
      </p>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>Page not found</h1>
      <p style={{ color: '#aaa', maxWidth: 520, lineHeight: 1.7, marginBottom: '1.5rem' }}>
        This page may have moved or no longer exists. Browse verified escorts and hookup companions across Uganda.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          href="/"
          style={{
            background: '#FFD600',
            color: '#000',
            fontWeight: 700,
            padding: '0.8rem 1.25rem',
            borderRadius: 8,
            textDecoration: 'none',
          }}
        >
          Go to homepage
        </Link>
        <Link
          href="/location/kampala"
          style={{
            border: '1px solid #333',
            color: '#fff',
            fontWeight: 700,
            padding: '0.8rem 1.25rem',
            borderRadius: 8,
            textDecoration: 'none',
          }}
        >
          Browse Kampala
        </Link>
      </div>
    </main>
  );
}
