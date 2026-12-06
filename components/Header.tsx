'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<'home' | 'vip' | 'spa' | 'faq' | ''>('home');

  useEffect(() => {
    const syncActiveNav = () => {
      if (pathname !== '/') {
        setActiveNav('');
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash;
      if (params.get('filter') === 'spa') {
        setActiveNav('spa');
      } else if (hash === '#vip-section') {
        setActiveNav('vip');
      } else if (hash === '#faq') {
        setActiveNav('faq');
      } else {
        setActiveNav('home');
      }
    };

    syncActiveNav();
    window.addEventListener('hashchange', syncActiveNav);
    window.addEventListener('popstate', syncActiveNav);
    return () => {
      window.removeEventListener('hashchange', syncActiveNav);
      window.removeEventListener('popstate', syncActiveNav);
    };
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      window.location.href = `/?search=${encodeURIComponent(searchTerm.trim())}`;
    }
  };

  return (
    <>
      {/* ══ DESKTOP HEADER ══ */}
      <header
        className="desktop-header"
        id="site-header"
        style={{
          boxShadow: isScrolled ? '0 4px 20px rgba(0,0,0,0.8)' : 'none'
        }}
      >
        <div className="header-topbar">
          <div className="header-logo">
            <Link href="/" title="Uganda Escorts Hub" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
              <Image src="/logo.png" alt="Uganda Escorts Hub Logo" width={38} height={38} style={{ borderRadius: '50%', flexShrink: 0 }} />
              <div className="logo-text">
                <span className="logo-ug">Uganda</span>
                <span className="logo-sb">
                  <span style={{ color: '#FF2E55', fontStyle: 'italic', marginRight: '4px' }}>Escorts</span>
                  <span style={{ color: '#FFD600' }}>Hub</span>
                </span>
              </div>
            </Link>
          </div>

          <div className="header-search-wrap">
            <form className="search-form" role="search" onSubmit={handleSearch} autoComplete="off">
              <div className="search-field">
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>
                </svg>
                <input
                  type="search"
                  className="search-input"
                  placeholder="Search babes or locations…"
                  aria-label="Search babes or locations"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit" className="search-btn">Search</button>
              </div>
            </form>
          </div>

          <div className="header-actions">
            <Link className="btn-register" href="/register" title="Register">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
              </svg>
              Register
            </Link>
            <Link className="btn-login" href="/register">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
              </svg>
              Login
            </Link>
          </div>
        </div>

        <nav className="header-navbar" aria-label="Main navigation">
          <ul className="primary-nav">
            <li className="has-dropdown">
              <Link href="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>Home</Link>
              <ul className="dropdown-menu">
                <li className="dropdown-label">Browse Profiles</li>
                <li><Link href="/#vip-section"><span>⭐ VIP Babes</span></Link></li>
                <li><Link href="/#all-section"><span>👩 All Babes</span></Link></li>
              </ul>
            </li>
            <li><Link href="/#vip-section" className="nav-link">VIP Babes</Link></li>
            <li><Link href="/#all-section" className="nav-link">All Babes</Link></li>
            <li><Link href="/#about" className="nav-link">About</Link></li>
            <li><Link href="/locations" className={`nav-link ${pathname === '/locations' || pathname.startsWith('/location/') ? 'active' : ''}`}>Locations</Link></li>
          </ul>
        </nav>
      </header>

      {/* ══ MOBILE HEADER ══ */}
      <header className="mobile-header" id="mobile-site-header">
        <div className="mobile-top-row">
          <button
            className="mobile-menu-btn"
            type="button"
            aria-label="Open menu"
            aria-expanded={isDrawerOpen}
            onClick={() => setIsDrawerOpen(true)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>
            </svg>
          </button>
          <div className="mobile-logo">
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
              <Image src="/logo.png" alt="Uganda Escorts Hub Logo" width={30} height={30} style={{ borderRadius: '50%', flexShrink: 0 }} />
              <div className="logo-text">
                <span className="logo-ug">Uganda</span>
                <span className="logo-sb">
                  <span style={{ color: '#FF2E55', fontStyle: 'italic', marginRight: '3px' }}>Escorts</span>
                  <span style={{ color: '#FFD600' }}>Hub</span>
                </span>
              </div>
            </Link>
          </div>
          <div className="mobile-top-actions">
            <Link href="/register" className="btn-register" style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem', gap: '0.3rem', borderRadius: '8px' }} aria-label="Register">
              Register
            </Link>
          </div>
        </div>

        <div className="mobile-search-bar">
          <form className="search-form" role="search" onSubmit={handleSearch} autoComplete="off">
            <div className="search-field">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/>
              </svg>
              <input
                type="search"
                className="search-input"
                placeholder="Search babes or locations…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </form>
        </div>

        <nav className="mobile-quick-links" aria-label="Quick links">
          <ul>
            <li><Link href="/">Home</Link></li>
            <li><Link href="/#vip-section">VIP</Link></li>
            <li><Link href="/#all-section">Babes</Link></li>
          </ul>
        </nav>

        {/* Mobile Drawer */}
        <div className={`mobile-drawer ${isDrawerOpen ? 'open' : ''}`} id="mobileDrawer" aria-hidden={!isDrawerOpen}>
          <div className="mobile-drawer-inner">
            <div className="mobile-drawer-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Image src="/logo.png" alt="Uganda Escorts Hub Logo" width={32} height={32} style={{ borderRadius: '50%', flexShrink: 0 }} />
                <div className="logo-text" style={{ fontSize: '1.2rem' }}>
                  <span className="logo-ug">Uganda</span>
                  <span className="logo-sb">
                    <span style={{ color: '#FF2E55', fontStyle: 'italic', marginRight: '3px' }}>Escorts</span>
                    <span style={{ color: '#FFD600' }}>Hub</span>
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="drawer-close-btn"
                onClick={() => setIsDrawerOpen(false)}
                aria-label="Close menu"
              >
                ×
              </button>
            </div>
            <ul className="mobile-drawer-links">
              <li>
                <Link
                  href="/"
                  className={activeNav === 'home' ? 'active' : undefined}
                  onClick={() => {
                    setActiveNav('home');
                    setIsDrawerOpen(false);
                  }}
                >
                  <span>🏠</span> Home
                </Link>
              </li>
              <li>
                <Link
                  href="/#vip-section"
                  className={activeNav === 'vip' ? 'active' : undefined}
                  onClick={() => {
                    setActiveNav('vip');
                    setIsDrawerOpen(false);
                  }}
                >
                  <span>⭐</span> VIP Escorts
                </Link>
              </li>
              <li>
                <Link
                  href="/?filter=spa"
                  className={activeNav === 'spa' ? 'active' : undefined}
                  onClick={() => {
                    setActiveNav('spa');
                    setIsDrawerOpen(false);
                  }}
                >
                  <span>💆</span> Spas
                </Link>
              </li>
              <li>
                <Link
                  href="/locations"
                  className={pathname === '/locations' || pathname.startsWith('/location/') ? 'active' : undefined}
                  onClick={() => {
                    setIsDrawerOpen(false);
                  }}
                >
                  <span>📍</span> Locations
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className={activeNav === 'faq' ? 'active' : undefined}
                  onClick={() => {
                    setActiveNav('faq');
                    setIsDrawerOpen(false);
                  }}
                >
                  <span>❓</span> FAQ
                </Link>
              </li>
              <li>
                <a
                  href={process.env.NEXT_PUBLIC_TELEGRAM_URL || 'https://t.me/ugandasexybabes'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="drawer-telegram-btn"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.52 2.77-1.17 3.35-1.37 3.73-1.38.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
                  </svg>
                  <span>Telegram</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div
          className={`mobile-drawer-overlay ${isDrawerOpen ? 'open' : ''}`}
          id="drawerOverlay"
          onClick={() => setIsDrawerOpen(false)}
        ></div>
      </header>
    </>
  );
}
