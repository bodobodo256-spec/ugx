import { Suspense } from 'react';
import { getAdminProfiles } from '@/app/actions/profiles';
import { isAdminRequest } from '@/lib/admin-auth';
import AdminDashboard from '@/components/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin Control Panel | Uganda Escorts Hub',
  description: 'Manage profiles, approvals, archives, VIP status, and payment verification.',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function AdminPage() {
  // Server-side gate: never ship unapproved-profile data to unauthenticated
  // clients. The dashboard shows its passkey login form when handed an empty
  // list while not authenticated.
  const authed = await isAdminRequest();
  const profiles = authed ? await getAdminProfiles() : [];

  return (
    <Suspense
      fallback={
        <div style={{ minHeight: '60vh', padding: '3rem', textAlign: 'center', color: '#FFD600', background: '#0a0a0a' }}>
          Loading Admin Control Panel...
        </div>
      }
    >
      <AdminDashboard initialProfiles={profiles} />
    </Suspense>
  );
}
