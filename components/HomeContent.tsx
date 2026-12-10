'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ProfileCard from '@/components/ProfileCard';
import SEOContent from '@/components/SEOContent';
import { type Profile } from '@/db/schema';

// ─── Deterministic seeded PRNG (Mulberry32) ───────────────────────────────────
// Everyone who visits at the same 2-minute UTC window sees the SAME shuffle.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  const rand = mulberry32(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Returns the current UTC 2-minute bucket index (same for everyone in the same window)
const SLOT_MS = 2 * 60 * 1000;
function getSlot() {
  return Math.floor(Date.now() / SLOT_MS);
}

// ─────────────────────────────────────────────────────────────────────────────

interface HomeContentProps {
  profiles: Profile[];
  initialCity?: string;
}

export default function HomeContent({ profiles, initialCity = '' }: HomeContentProps) {
  const searchParams = useSearchParams();
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') ?? '');
  const [activeNavFilter, setActiveNavFilter] = useState<'all' | 'vip' | 'spa' | 'faq'>(() =>
    searchParams.get('filter') === 'spa' ? 'spa' : 'all'
  );
  const [visibleStandardCount, setVisibleStandardCount] = useState(4);
  const vipTitleRef = useRef<HTMLDivElement | null>(null);
  const [isVipTitleVisible, setIsVipTitleVisible] = useState(false);

  useEffect(() => {
    const el = vipTitleRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsVipTitleVisible(true);
      return;
    }

    let observer: IntersectionObserver | null = null;
    const rafId = requestAnimationFrame(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setIsVipTitleVisible(true);
              observer?.disconnect();
              break;
            }
          }
        },
        { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
      );
      observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const syncState = () => {
      const qSearch = searchParams.get('search');
      const qFilter = searchParams.get('filter');
      const hash = typeof window !== 'undefined' ? window.location.hash : '';

      if (qSearch !== null) {
        setSearchQuery(qSearch);
      }

      if (qFilter === 'spa') {
        setActiveNavFilter('spa');
      } else if (qFilter === 'vip' || hash === '#vip-section') {
        setActiveNavFilter('vip');
      } else if (hash === '#faq') {
        setActiveNavFilter('faq');
      } else if (!qSearch && qFilter === null) {
        setActiveNavFilter('all');
      }
    };

    syncState();
    window.addEventListener('hashchange', syncState);
    return () => window.removeEventListener('hashchange', syncState);
  }, [searchParams]);

  // Track the current time-slot so the component re-renders when the slot rolls over
  const [currentSlot, setCurrentSlot] = useState<number>(getSlot);

  useEffect(() => {
    // Schedule a tick exactly at the next 2-minute boundary, then repeat every 2 min
    function scheduleNext() {
      const msUntilNext = SLOT_MS - (Date.now() % SLOT_MS);
      const id = setTimeout(() => {
        setCurrentSlot(getSlot());
        scheduleNext(); // schedule the one after that
      }, msUntilNext + 50); // +50ms buffer to avoid landing in the old slot
      return id;
    }
    const id = scheduleNext();
    return () => clearTimeout(id);
  }, []);

  const filteredProfiles = useMemo(() => {
    return profiles.filter((p) => {
      const matchesCity = selectedCity
        ? p.city.toLowerCase() === selectedCity.toLowerCase() || p.location.toLowerCase().includes(selectedCity.toLowerCase())
        : true;
      const matchesSearch = searchQuery
        ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.about ?? '').toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      const matchesCategory =
        activeNavFilter === 'spa'
          ? p.tier === 'VIP Spa' ||
            (p.category ?? '').toLowerCase().includes('spa') ||
            (p.category ?? '').toLowerCase().includes('massage') ||
            (p.services ?? '').toLowerCase().includes('massage')
          : true;
      return matchesCity && matchesSearch && matchesCategory;
    });
  }, [profiles, selectedCity, searchQuery, activeNavFilter]);

  const rawVipProfiles      = filteredProfiles.filter((p) => p.tier.startsWith('VIP') || p.isPremium || p.tier === 'Premium');
  const rawStandardProfiles = filteredProfiles.filter((p) => !p.tier.startsWith('VIP') && !p.isPremium && p.tier !== 'Premium');

  // Seeded shuffle — VIP and Standard use different seed offsets so their orders differ
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const vipProfiles      = useMemo(() => seededShuffle(rawVipProfiles,      currentSlot * 2),
    [currentSlot, rawVipProfiles, selectedCity, searchQuery, activeNavFilter]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const standardProfiles = useMemo(() => seededShuffle(rawStandardProfiles, currentSlot * 2 + 1),
    [currentSlot, rawStandardProfiles, selectedCity, searchQuery, activeNavFilter]);


  return (
    <div className="page-wrapper">
      <div className="content-wrapper">
        <main className="main-body" id="main-content" role="main">
          <div className="body-box">

            {/* ══ HERO SECTION ══ */}
            <section className="profiles-hero profiles-hero--compact" aria-labelledby="hero-title" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <h1 className="hero-title hero-title--uganda" id="hero-title">
                <span className="brand-word brand-uganda">Uganda</span>{' '}
                <span className="brand-word brand-sexy">Escorts</span>{' '}
                <span className="brand-word brand-escorts">Hub</span>
              </h1>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--gray-4, #b0b0b0)', textAlign: 'center', marginTop: '0.5rem', marginBottom: '0.75rem', letterSpacing: '0.02em' }}>
                Find <strong style={{ color: '#FFD600' }}>Kampala Escorts</strong>, <strong style={{ color: '#FFF' }}>Uganda Escorts</strong> &amp; <strong style={{ color: '#FF2E55' }}>Escorts Near You</strong>
              </h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--gray-4, #a8a8a8)', textAlign: 'center', marginTop: 0, marginBottom: '0.25rem', maxWidth: '720px', lineHeight: 1.6 }}>
                Browse verified Ugandan escorts and escorts in Kampala, Entebbe, Jinja, Mbarara and more.{' '}
                <Link href="/locations" style={{ color: '#FFD600', textDecoration: 'underline', fontWeight: 700 }}>
                  Browse escorts by location
                </Link>.
              </p>
            </section>

            {/* ══ LAYOUT: SIDEBAR + CARDS AREA ══ */}
            <div className="layout-container">

              {/* Refined Sidebar Navigation */}
              <aside className="sidebar-left" aria-label="Sidebar Navigation">
                <nav className="sidebar-nav-card">
                  <button
                    type="button"
                    className={`sidebar-nav-btn ${activeNavFilter === 'all' && !selectedCity && !searchQuery ? 'active' : ''}`}
                    onClick={() => {
                      setActiveNavFilter('all');
                      setSelectedCity('');
                      setSearchQuery('');
                      if (typeof window !== 'undefined' && (window.location.hash || window.location.search)) {
                        window.history.replaceState(null, '', '/');
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    <span>🏠</span>
                    <span>Home</span>
                  </button>

                  <a
                    href="#vip-section"
                    className={`sidebar-nav-btn ${activeNavFilter === 'vip' ? 'active' : ''}`}
                    onClick={() => setActiveNavFilter('vip')}
                  >
                    <span>⭐</span>
                    <span>VIP Escorts</span>
                  </a>

                  <button
                    type="button"
                    className={`sidebar-nav-btn ${activeNavFilter === 'spa' ? 'active' : ''}`}
                    onClick={() => {
                      setActiveNavFilter((prev) => (prev === 'spa' ? 'all' : 'spa'));
                      document.getElementById('vip-section')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <span>💆</span>
                    <span>Spas</span>
                  </button>

                  <Link
                    href="/locations"
                    className="sidebar-nav-btn"
                  >
                    <span>📍</span>
                    <span>Locations</span>
                  </Link>

                  <a
                    href="#faq"
                    className={`sidebar-nav-btn ${activeNavFilter === 'faq' ? 'active' : ''}`}
                    onClick={() => setActiveNavFilter('faq')}
                  >
                    <span>❓</span>
                    <span>FAQ</span>
                  </a>

                  <a
                    href={process.env.NEXT_PUBLIC_TELEGRAM_URL || 'https://t.me/ugandasexybabes'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sidebar-telegram-btn"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.52 2.77-1.17 3.35-1.37 3.73-1.38.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                    </svg>
                    <span>Telegram</span>
                  </a>
                </nav>
              </aside>

              {/* ══ PROFILES AREA ══ */}
              <div className="profiles-area">

                {/* Active Filter Notice */}
                {(selectedCity || searchQuery || activeNavFilter === 'spa') && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--black-3)', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid rgba(255,214,0,0.3)', marginBottom: '1.25rem' }}>
                    <span style={{ fontSize: '0.85rem', color: '#FFF' }}>
                      Filtering by:{' '}
                      {activeNavFilter === 'spa' && <strong>Spas &amp; Massage </strong>}
                      {selectedCity && <strong>City: {selectedCity} </strong>}
                      {searchQuery && <strong>Keyword: &quot;{searchQuery}&quot;</strong>}
                    </span>
                    <button
                      type="button"
                      onClick={() => { setSelectedCity(''); setSearchQuery(''); setActiveNavFilter('all'); }}
                      style={{ background: 'var(--yellow)', color: '#000', border: 'none', padding: '0.25rem 0.6rem', borderRadius: '4px', fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      Reset All
                    </button>
                  </div>
                )}

                {/* ── HOT VIP ESCORTS SECTION ── */}
                <div className="tier-heading tier-heading--vip" id="vip-section">
                  <span className="tier-count">{vipProfiles.length}</span>
                  <span className="tier-label">⭐ HOT VIP ESCORTS</span>
                </div>

                <div
                  ref={vipTitleRef}
                  className={`tier-description--vip ${isVipTitleVisible ? 'is-visible' : ''}`}
                >
                  <div className="desc-title">
                    <span className="vip-cap">H</span>OT{' '}
                    <span className="vip-cap">V</span>IP{' '}
                    <span className="vip-cap">E</span>SCORTS
                  </div>
                  <div className="vip-ornament-divider" aria-hidden="true">
                    <span className="vip-ornament-line" />
                    <span className="vip-ornament-diamond" />
                    <span className="vip-ornament-line vip-ornament-line--right" />
                  </div>
                </div>

                {vipProfiles.length > 0 ? (
                  <div className="card-grid card-grid--vip">
                    {vipProfiles.map((profile, idx) => (
                      <ProfileCard key={profile.id} profile={profile} priority={idx === 0} />
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--gray-4)', padding: '1rem 0' }}>No VIP escorts match your filter.</p>
                )}

                {/* ── ALL ESCORTS SECTION ── */}
                <div className="tier-heading tier-heading--standard" id="all-section" style={{ marginTop: '2.5rem' }}>
                  <span className="tier-count">{standardProfiles.length}</span>
                  <span className="tier-label">All Escorts</span>
                </div>

                <div className="tier-description--standard">
                  <div className="desc-text">
                    Real girls from across Uganda ready to meet and connect. Browse by location, check their photos and get in touch directly.
                  </div>
                </div>

                {standardProfiles.length > 0 ? (
                  <div className="card-grid card-grid--standard">
                    {standardProfiles.slice(0, visibleStandardCount).map((profile) => (
                      <ProfileCard key={profile.id} profile={profile} />
                    ))}
                  </div>
                ) : (
                  <p style={{ color: 'var(--gray-4)', padding: '1rem 0' }}>No escorts match your filter.</p>
                )}

                {/* Load More Button */}
                {standardProfiles.length > visibleStandardCount && (
                  <div className="load-more-wrap">
                    <button
                      className="btn-load-more"
                      onClick={() => setVisibleStandardCount((prev) => prev + 4)}
                    >
                      Load More Escorts
                    </button>
                  </div>
                )}

              </div>{/* .profiles-area */}
            </div>{/* .layout-container */}

            {/* ══ ABOUT SECTION ══ */}
            <section className="about-section" id="about">
              <div className="about-inner">
                <h2>About Uganda Escorts Hub</h2>
                <p>
                  Uganda Escorts Hub is Uganda&apos;s #1 adult platform for <strong>Kampala escorts</strong>, <strong>Uganda escorts</strong>, and private adult companionship. Whether you&apos;re searching for <strong>escorts in Kampala</strong>, <strong>escorts in Uganda</strong>, or <strong>escorts near me</strong> in Entebbe, Jinja, Mbarara, Wakiso and other towns — find verified Ugandan escorts ready to meet.
                </p>
                <p>
                  All profiles are manually reviewed and verified. Every listed companion is 18+, voluntarily registered, and provides <strong>real photos and direct WhatsApp or phone contact</strong>. No fake ads, no scam agencies. Browse by location, pick a companion you like, and connect directly for discreet adult meetups and escort services.
                </p>
                <div className="about-features">
                  <div className="feature-item"><span className="feature-icon">✅</span><span>Verified Profiles</span></div>
                  <div className="feature-item"><span className="feature-icon">🔒</span><span>Discreet &amp; Private</span></div>
                  <div className="feature-item"><span className="feature-icon">📍</span><span><Link href="/locations" style={{ color: 'inherit', textDecoration: 'underline' }}>Escorts by Location</Link></span></div>
                  <div className="feature-item"><span className="feature-icon">💬</span><span>Direct Contact</span></div>
                  <div className="feature-item"><span className="feature-icon">🔥</span><span>Hookups &amp; Escorts</span></div>
                  <div className="feature-item"><span className="feature-icon">💆</span><span>Massage &amp; More</span></div>
                </div>
              </div>
            </section>

            {/* ══ SEO GUIDE & FAQ SECTION ══ */}
            <SEOContent />
            {/* ══ SECRET ADMIN ACCESS (EXTREME BOTTOM OF HOMEPAGE) ══ */}
            <div style={{ textAlign: 'center', padding: '1.5rem 0 0.5rem', lineHeight: 1 }}>
              <Link
                href="/admin"
                className="secret-admin-dot"
                aria-label="Admin Access"
                title=""
              />
            </div>

          </div>{/* .body-box */}
        </main>
      </div>
    </div>
  );
}
