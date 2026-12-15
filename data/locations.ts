export interface LocationItem {
  name: string;
  slug: string;
  count?: number;
}

/**
 * Primary city-level locations shown in navigation, the locations directory,
 * the sitemap, and SEO content links.
 */
export const LOCATIONS: LocationItem[] = [
  { name: 'Kampala', slug: 'kampala' },
  { name: 'Kira', slug: 'kira' },
  { name: 'Wakiso', slug: 'wakiso' },
  { name: 'Mukono', slug: 'mukono' },
  { name: 'Entebbe', slug: 'entebbe' },
  { name: 'Nansana', slug: 'nansana' },
  { name: 'Arua', slug: 'arua' },
  { name: 'Entebbe Road', slug: 'entebbe-road' },
  { name: 'Fort Portal', slug: 'fort-portal' },
  { name: 'Gulu', slug: 'gulu' },
  { name: 'Jinja', slug: 'jinja' },
  { name: 'Lira', slug: 'lira' },
  { name: 'Mbarara', slug: 'mbarara' },
  { name: 'Rukungiri', slug: 'rukungiri' }
];

/**
 * Kampala neighborhood pages — long-tail SEO targets for searches like
 * "kololo escorts", "ntinda escorts", "kisaasi escorts near me".
 * These render at /location/kampala/[neighborhood] and are linked from the
 * Kampala city page. NOT added to LOCATIONS on purpose: that array powers
 * sitewide nav chips and should stay city-level only.
 */
export interface NeighborhoodItem {
  name: string;
  slug: string;
  /** Short unique descriptor woven into the page intro and FAQ. */
  blurb: string;
}

export const KAMPALA_NEIGHBORHOODS: NeighborhoodItem[] = [
  { name: 'Kololo', slug: 'kololo', blurb: 'an upscale diplomatic area with quiet apartments and hotels' },
  { name: 'Ntinda', slug: 'ntinda', blurb: 'one of Kampala’s busiest residential and nightlife suburbs' },
  { name: 'Kisaasi', slug: 'kisaasi', blurb: 'a fast-growing suburb popular with young professionals' },
  { name: 'Makindye', slug: 'makindye', blurb: 'a laid-back hillside suburb south of the city centre' },
  { name: 'Kawempe', slug: 'kawempe', blurb: 'a dense, lively district in Kampala’s northern corridor' },
  { name: 'Kabalagala', slug: 'kabalagala', blurb: 'famous for its bars, restaurants, and buzzing night scene' },
  { name: 'Naalya', slug: 'naalya', blurb: 'a leafy suburb near Ntinda with apartments and guesthouses' },
  { name: 'Naguru', slug: 'naguru', blurb: 'a modern, quiet residential hill close to the city centre' },
  { name: 'Bugolobi', slug: 'bugolobi', blurb: 'a convenient riverside suburb near the Industrial Area' },
  { name: 'Nakasero', slug: 'nakasero', blurb: 'Kampala’s central hill, home to top hotels and markets' },
  { name: 'Muyenga', slug: 'muyenga', blurb: 'an expat-favored hill with guesthouses and lake views' },
  { name: 'Munyonyo', slug: 'munyonyo', blurb: 'a lakeside resort area along Lake Victoria’s shore' },
  { name: 'Buziga', slug: 'buziga', blurb: 'a quiet peninsular suburb with lake breezes and privacy' },
  { name: 'Bukoto', slug: 'bukoto', blurb: 'a social hub packed with cafes, lounges, and gyms' },
  { name: 'Najjera', slug: 'najjera', blurb: 'one of Kampala’s fastest-growing apartment suburbs' },
  { name: 'Kyaliwajjala', slug: 'kyaliwajjala', blurb: 'a growing residential area between Najjera and Namugongo' },
  { name: 'Kyanja', slug: 'kyanja', blurb: 'a quiet, quickly developing suburb off the Northern Bypass' },
  { name: 'Mutungo', slug: 'mutungo', blurb: 'a peaceful suburb on the shore of Lake Victoria' },
  { name: 'Bweyogerere', slug: 'bweyogerere', blurb: 'a transitional suburb between Kampala and Kira' },
  { name: 'Kasubi', slug: 'kasubi', blurb: 'a historic suburb west of the city centre' },
];

/** Find a Kampala neighborhood by its slug (case-insensitive). */
export function getKampalaNeighborhood(slug: string): NeighborhoodItem | undefined {
  return KAMPALA_NEIGHBORHOODS.find((n) => n.slug.toLowerCase() === slug.toLowerCase());
}

/**
 * Reverse lookup: find a neighborhood mentioned inside a free-text location
 * string (e.g. a profile's location field). Longest names are checked first
 * so longer names are never shadowed by shorter ones.
 */
export function matchNeighborhoodInText(text: string): NeighborhoodItem | undefined {
  const lower = (text || '').toLowerCase();
  const sorted = [...KAMPALA_NEIGHBORHOODS].sort((a, b) => b.name.length - a.name.length);
  return sorted.find((n) => lower.includes(n.name.toLowerCase()));
}
