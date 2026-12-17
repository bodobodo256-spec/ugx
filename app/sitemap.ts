import { MetadataRoute } from 'next';
import { getBaseUrl } from '@/lib/site';
import { LOCATIONS, KAMPALA_NEIGHBORHOODS } from '@/data/locations';
import { getProfiles } from '@/app/actions/profiles';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();

  // Fixed timestamps for static pages — a lastmod that changes on every request
  // makes Google distrust the signal and slows recrawl prioritization.
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date('2026-12-15T00:00:00Z'),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/locations`,
      lastModified: new Date('2026-12-15T00:00:00Z'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/register`,
      lastModified: new Date('2026-12-15T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/create-profile`,
      lastModified: new Date('2026-12-15T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date('2026-12-15T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/price-guide`,
      lastModified: new Date('2026-12-15T00:00:00Z'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/vip`,
      lastModified: new Date('2026-12-16T00:00:00Z'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/spas`,
      lastModified: new Date('2026-12-16T00:00:00Z'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ];

  // Location pages for all Ugandan cities
  const locationRoutes: MetadataRoute.Sitemap = LOCATIONS.map((loc) => ({
    url: `${baseUrl}/location/${loc.slug}`,
    lastModified: new Date('2026-12-15T00:00:00Z'),
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  // Kampala neighborhood pages (long-tail local SEO)
  const neighborhoodRoutes: MetadataRoute.Sitemap = KAMPALA_NEIGHBORHOODS.map((n) => ({
    url: `${baseUrl}/location/kampala/${n.slug}`,
    lastModified: new Date('2026-12-15T00:00:00Z'),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Fetch approved profile pages for indexing.
  // Use the profile's real updatedAt/createdAt — the actual content-modified
  // date — so Google can prioritize genuinely changed pages.
  let profileRoutes: MetadataRoute.Sitemap = [];
  try {
    const approvedProfiles = await getProfiles();
    profileRoutes = approvedProfiles.map((p) => {
      const lastModified = p.updatedAt
        ? new Date(p.updatedAt)
        : p.createdAt
          ? new Date(p.createdAt)
          : new Date('2026-12-15T00:00:00Z');
      return {
        url: `${baseUrl}/profile/${p.slug || p.id}`,
        lastModified,
        changeFrequency: 'weekly' as const,
        priority: p.tier?.startsWith('VIP') ? 0.9 : 0.8,
      };
    });
  } catch (err) {
    console.warn('[sitemap] Failed to fetch profiles:', err);
  }

  return [...staticRoutes, ...locationRoutes, ...neighborhoodRoutes, ...profileRoutes];
}
