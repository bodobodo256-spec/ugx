import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProfileByIdOrSlug, getProfiles } from '@/app/actions/profiles';
import ProfileDetailView from '@/components/ProfileDetailView';
import { getBaseUrl, toCitySlug } from '@/lib/site';
import '@/app/profile/profile.css';

interface ProfilePageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic'; // always fetch fresh data

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const { id } = await params;
  const profile = await getProfileByIdOrSlug(id);
  const baseUrl = getBaseUrl();

  if (!profile) {
    return {
      title: 'Profile Not Found | Uganda Escorts Hub',
      description: 'The requested model profile could not be found.',
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = `${profile.name} (${profile.age}) - ${profile.location}, Uganda`;
  const description = `${profile.name} is a verified ${profile.tier} adult companion in ${profile.location}, ${profile.city}. View photos, videos, and connect directly on WhatsApp & Phone.`;
  const photoUrl = profile.photoUrl || `${baseUrl}/logo.png`;
  const profilePath = `/profile/${profile.slug || profile.id}`;

  return {
    // absolute: prevents layout title.template from appending the site name twice
    title: { absolute: title },
    description,
    alternates: {
      canonical: profilePath,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}${profilePath}`,
      type: 'profile',
      siteName: 'Uganda Escorts Hub',
      images: [
        {
          url: photoUrl,
          width: 600,
          height: 800,
          alt: `${profile.name} - ${profile.location}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [photoUrl],
    },
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { id } = await params;
  const profile = await getProfileByIdOrSlug(id);

  if (!profile || !profile.isApproved || profile.isArchived) {
    notFound();
  }

  // Fetch related profiles in the same city (or fallback to latest)
  const allApproved = await getProfiles();
  const relatedProfiles = allApproved
    .filter((p) => p.id !== profile.id && p.city.toLowerCase() === profile.city.toLowerCase())
    .slice(0, 4);

  // If fewer than 4 in same city, backfill with top models
  if (relatedProfiles.length < 4) {
    const existingIds = new Set([profile.id, ...relatedProfiles.map((p) => p.id)]);
    const fillers = allApproved.filter((p) => !existingIds.has(p.id)).slice(0, 4 - relatedProfiles.length);
    relatedProfiles.push(...fillers);
  }

  const baseUrl = getBaseUrl();
  const profilePath = `/profile/${profile.slug || profile.id}`;
  const citySlug = toCitySlug(profile.city);
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    image: profile.photoUrl || `${baseUrl}/logo.png`,
    telephone: profile.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: profile.city,
      addressRegion: profile.location,
      addressCountry: 'UG',
    },
    description: profile.about || `${profile.name} on Uganda Escorts Hub`,
    url: `${baseUrl}${profilePath}`,
  };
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
        name: `${profile.city} Escorts`,
        item: `${baseUrl}/location/${citySlug}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: profile.name,
        item: `${baseUrl}${profilePath}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProfileDetailView profile={profile} relatedProfiles={relatedProfiles} />
    </>
  );
}
