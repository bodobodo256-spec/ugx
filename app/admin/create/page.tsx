import React from 'react';
import type { Metadata } from 'next';
import CreateProfileForm from '@/components/CreateProfileForm';
import '@/app/admin/admin.css';
import '@/app/admin/edit.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Add New Profile | Admin Control Panel',
  robots: {
    index: false,
    follow: false,
  },
};

interface CreatePageProps {
  searchParams: Promise<{ type?: string }>;
}

export default async function AdminCreateProfilePage({ searchParams }: CreatePageProps) {
  const resolved = await searchParams;
  const rawType = resolved?.type?.toLowerCase();
  const initialType =
    rawType === 'spa' ? 'spa' : rawType === 'agency' ? 'agency' : 'escort';

  return <CreateProfileForm initialType={initialType} />;
}
