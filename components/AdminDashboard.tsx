'use client';

import React, { useState, useMemo, useEffect, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type Profile } from '@/db/schema';
import { LOCATIONS } from '@/data/locations';
import { toggleProfileApproval, toggleProfileArchive, toggleProfileVip, toggleProfilePremium, updatePaymentStatus, deleteProfile, getAdminProfiles } from '@/app/actions/profiles';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import '@/app/admin/admin.css';
import '@/app/admin/edit.css';

interface AdminDashboardProps {
  initialProfiles: Profile[];
}

type AdminTab = 'all' | 'pending' | 'payments' | 'analytics' | 'vip' | 'premium' | 'new' | 'archived';

export default function AdminDashboard({ initialProfiles }: AdminDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // ── Authentication Gate ──
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('ug_admin_auth') === 'true';
    }
    return false;
  });
  const [passkeyInput, setPasskeyInput] = useState('');
  const [authError, setAuthError] = useState('');

  // ── Data & Filters State ──
  const [profilesList, setProfilesList] = useState<Profile[]>(initialProfiles);
  const [activeTab, setActiveTab] = useState<AdminTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastIsError, setToastIsError] = useState(false);

  // ── Modals State ──
  const [paymentModalProfile, setPaymentModalProfile] = useState<Profile | null>(null);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  // ── Sync profilesList when server re-fetches ──
  useEffect(() => {
    setProfilesList(initialProfiles);
  }, [initialProfiles]);

  // ── Toast Notification Helper ──
  const showToast = (msg: string, isError = false) => {
    setToastMsg(msg);
    setToastIsError(isError);
    setTimeout(() => setToastMsg(null), isError ? 6000 : 3500);
  };

  // ── Manual Refresh (re-fetch from DB) ──
  const handleRefresh = async () => {
    showToast('Refreshing data from database...');
    try {
      const fresh = await getAdminProfiles();
      if (fresh) {
        setProfilesList(fresh);
        showToast(`✅ Database synced (${fresh.length} profiles)!`);
      }
    } catch (err) {
      showToast('❌ Refresh failed: ' + String(err), true);
    }
    startTransition(() => {
      router.refresh();
    });
  };

  // ── Login Handler ──
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passkey: passkeyInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem('ug_admin_auth', 'true');
          localStorage.setItem('ug_admin_key', passkeyInput.trim());
        }
        showToast('Welcome to Uganda Escorts Hub Admin Portal!');
      } else {
        setAuthError(data.error || 'Incorrect admin passkey. Please try again.');
      }
    } catch {
      setAuthError('Connection error. Please try again.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ug_admin_auth');
      localStorage.removeItem('ug_admin_key');
    }
  };

  // ── Session Heal ──
  // The httpOnly cookie is the real server-side credential. If the browser
  // still has a remembered login (localStorage) but the cookie is missing
  // or expired (e.g. stale login from before a deploy, or 30-day expiry),
  // silently re-authenticate to restore it. If the stored passkey no
  // longer works, log out cleanly so the login form is shown instead of a
  // broken "session expired" dashboard.
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setSessionReady(true);
      return;
    }
    let cancelled = false;
    (async () => {
      const storedKey = typeof window !== 'undefined' ? localStorage.getItem('ug_admin_key') : null;
      if (!storedKey) {
        // Remembered login but no passkey to heal with — clean logout.
        setIsAuthenticated(false);
        localStorage.removeItem('ug_admin_auth');
        if (!cancelled) setSessionReady(true);
        return;
      }
      try {
        const res = await fetch('/api/admin/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passkey: storedKey }),
        });
        if (res.ok) {
          // Cookie refreshed — session is healthy.
        } else {
          // Stored passkey is no longer valid (e.g. old passkey from the
          // pre-hardening era) — clean logout so the user can log in fresh.
          setIsAuthenticated(false);
          localStorage.removeItem('ug_admin_auth');
          localStorage.removeItem('ug_admin_key');
        }
      } catch {
        // Network hiccup — keep the current state and let API calls
        // surface any real problem.
      } finally {
        if (!cancelled) setSessionReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Filtered Profiles ──
  const filteredProfiles = useMemo(() => {
    return profilesList.filter((p) => {
      if (activeTab === 'pending' && p.isApproved) return false;
      if (activeTab === 'payments' && p.paymentStatus === 'verified') return false;
      if (activeTab === 'vip' && !p.tier.startsWith('VIP')) return false;
      if (activeTab === 'premium' && !p.isPremium && p.tier !== 'Premium') return false;
      if (activeTab === 'new' && !p.isNew) return false;
      if (activeTab === 'archived' && !p.isArchived) return false;
      if (activeTab !== 'archived' && p.isArchived) return false;

      if (selectedCity && p.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q) ||
          p.whatsapp.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          (p.paymentRef ?? '').toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [profilesList, activeTab, selectedCity, searchQuery]);

  // ── Stats Calculations ──
  const stats = useMemo(() => {
    const activeCount = profilesList.filter((p) => !p.isArchived).length;
    const pendingApproval = profilesList.filter((p) => !p.isApproved && !p.isArchived).length;
    const pendingPayments = profilesList.filter((p) => p.paymentStatus !== 'verified' && !p.isArchived).length;
    const vipCount = profilesList.filter((p) => p.tier.startsWith('VIP') && !p.isArchived).length;
    const premiumCount = profilesList.filter((p) => (p.isPremium || p.tier === 'Premium') && !p.isArchived).length;
    const newCount = profilesList.filter((p) => p.isNew && !p.isArchived).length;
    const archivedCount = profilesList.filter((p) => p.isArchived).length;

    return {
      activeCount,
      pendingApproval,
      pendingPayments,
      vipCount,
      premiumCount,
      newCount,
      archivedCount,
    };
  }, [profilesList]);

  // ── Generic Action Runner ──
  const runAction = async <T extends { success: boolean; error?: string }>(
    label: string,
    action: () => Promise<T>,
    successMsg: string,
    optimisticUpdate?: () => void
  ) => {
    optimisticUpdate?.();
    const res = await action();
    if (res.success) {
      showToast(`✅ ${successMsg}`);
      try {
        const fresh = await getAdminProfiles();
        if (fresh) setProfilesList(fresh);
      } catch (err) {
        console.error('Fetch error:', err);
      }
      startTransition(() => {
        router.refresh();
      });
    } else {
      const errMsg = res.error ?? 'Unknown error';
      showToast(`❌ ${label} failed: ${errMsg}`, true);
      try {
        const fresh = await getAdminProfiles();
        if (fresh) setProfilesList(fresh);
      } catch (err) {
        console.error('Fetch error:', err);
      }
      startTransition(() => {
        router.refresh();
      });
    }
  };

  // ── Quick Toggle Handlers ──
  const handleToggleApproval = async (profile: Profile) => {
    const nextVal = !profile.isApproved;
    setActionLoadingId(profile.id);
    await runAction(
      'Approval',
      () => toggleProfileApproval(profile.id, nextVal),
      `${profile.name} is now ${nextVal ? 'Approved & Live ✅' : 'Pending / Hidden'}`,
      () =>
        setProfilesList((prev) =>
          prev.map((p) => (p.id === profile.id ? { ...p, isApproved: nextVal } : p))
        )
    );
    setActionLoadingId(null);
  };

  const handleToggleArchive = async (profile: Profile) => {
    const nextVal = !profile.isArchived;
    setActionLoadingId(profile.id);
    await runAction(
      'Archive',
      () => toggleProfileArchive(profile.id, nextVal),
      `${profile.name} ${nextVal ? 'archived 📦' : 'restored to active ↩️'}`,
      () =>
        setProfilesList((prev) =>
          prev.map((p) => (p.id === profile.id ? { ...p, isArchived: nextVal } : p))
        )
    );
    setActionLoadingId(null);
  };

  const handleToggleVip = async (profile: Profile) => {
    const isCurrentlyVip = profile.tier.startsWith('VIP');
    const nextVal = !isCurrentlyVip;
    setActionLoadingId(profile.id);
    await runAction(
      'VIP',
      () => toggleProfileVip(profile.id, nextVal),
      `${profile.name} tier → ${nextVal ? 'VIP ⭐' : 'Standard'}`,
      () =>
        setProfilesList((prev) =>
          prev.map((p) => (p.id === profile.id ? { ...p, tier: nextVal ? 'VIP' : 'Standard' } : p))
        )
    );
    setActionLoadingId(null);
  };

  const handleTogglePremium = async (profile: Profile) => {
    const nextVal = !profile.isPremium;
    setActionLoadingId(profile.id);
    await runAction(
      'Premium',
      () => toggleProfilePremium(profile.id, nextVal),
      `${profile.name} Boost/Premium ${nextVal ? 'activated 🔥' : 'removed'}`,
      () =>
        setProfilesList((prev) =>
          prev.map((p) => (p.id === profile.id ? { ...p, isPremium: nextVal } : p))
        )
    );
    setActionLoadingId(null);
  };

  const handleDeleteProfile = async (profile: Profile) => {
    if (!confirm(`Permanently delete ${profile.name}'s profile? This cannot be undone.`)) return;
    setActionLoadingId(profile.id);
    await runAction(
      'Delete',
      () => deleteProfile(profile.id),
      `Deleted ${profile.name}`,
      () => setProfilesList((prev) => prev.filter((p) => p.id !== profile.id))
    );
    setActionLoadingId(null);
  };

  // ── Payment Detail Modal Update ──
  const handleSavePaymentModal = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!paymentModalProfile) return;
    const formData = new FormData(e.currentTarget);
    const status = formData.get('paymentStatus') as 'verified' | 'pending' | 'unpaid' | 'failed';
    const amount = parseInt((formData.get('paymentAmount') as string) || '0', 10);
    const ref = (formData.get('paymentRef') as string) || '';

    setActionLoadingId(paymentModalProfile.id);
    await runAction(
      'Payment update',
      () => updatePaymentStatus(paymentModalProfile.id, status, amount, ref),
      `Payment updated for ${paymentModalProfile.name}!`,
      () =>
        setProfilesList((prev) =>
          prev.map((p) =>
            p.id === paymentModalProfile.id
              ? {
                  ...p,
                  paymentStatus: status,
                  paymentAmount: amount,
                  paymentRef: ref,
                  isApproved: status === 'verified' ? true : p.isApproved,
                }
              : p
          )
        )
    );
    setActionLoadingId(null);
    setPaymentModalProfile(null);
  };

  // ── Render Authentication Screen ──
  if (!isAuthenticated || !sessionReady) {
    if (isAuthenticated && !sessionReady) {
      // Healing session (re-authenticating stored passkey) — show a
      // minimal loading state instead of the broken dashboard.
      return (
        <div className="admin-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: '#a1a1aa', fontSize: '0.95rem' }}>Restoring admin session…</p>
        </div>
      );
    }
    return (
      <div className="admin-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            maxWidth: '420px',
            width: '100%',
            background: '#141417',
            border: '1px solid #2b2b30',
            borderRadius: '16px',
            padding: '2.25rem',
            boxShadow: '0 14px 45px rgba(0,0,0,0.8)',
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <img
              src="/logo.png"
              alt="Uganda Escorts Hub Logo"
              style={{
                width: '66px',
                height: '66px',
                margin: '0 auto 0.85rem',
                display: 'block',
                borderRadius: '50%',
              }}
            />
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '1.65rem', fontWeight: 900, color: '#fff' }}>Uganda</span>
              <span style={{ fontSize: '1.65rem', fontWeight: 900, color: '#FF2E55', fontStyle: 'italic' }}>Escorts</span>
              <span style={{ fontSize: '1.65rem', fontWeight: 900, color: '#FFD600' }}>Hub</span>
            </div>
            <h2 style={{ fontSize: '1.2rem', color: '#fff', fontWeight: 800, marginBottom: '0.35rem' }}>
              Admin Portal Access
            </h2>
            <p style={{ color: '#8e8e93', fontSize: '0.83rem', margin: 0 }}>
              Enter your administrator passkey to manage profiles, verify payments, and approve listings.
            </p>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '1.15rem' }}>
              <label
                style={{
                  display: 'block',
                  color: '#a1a1aa',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  marginBottom: '0.4rem',
                }}
              >
                Admin Passkey
              </label>
              <input
                type="password"
                className="admin-input"
                placeholder="Enter passkey"
                value={passkeyInput}
                onChange={(e) => setPasskeyInput(e.target.value)}
                autoFocus
                required
              />
              {authError && (
                <div style={{ color: '#FF2E55', fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 600 }}>
                  ⚠️ {authError}
                </div>
              )}
            </div>

            <button type="submit" className="admin-btn admin-btn-primary" style={{ width: '100%', padding: '0.72rem' }}>
              🔒 Unlock Admin Panel
            </button>

            <div style={{ marginTop: '1.35rem', textAlign: 'center' }}>
              <Link href="/" style={{ color: '#8e8e93', fontSize: '0.82rem', textDecoration: 'none' }}>
                ← Return to Public Website
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const isManageTab = activeTab === 'all' || activeTab === 'vip' || activeTab === 'premium' || activeTab === 'new' || activeTab === 'archived';

  return (
    <div className="admin-page">
      <div className="admin-container">

        {/* ══ TOP BAR (Admin Panel + Add Actions + Logout) ══ */}
        <header className="admin-top-bar">
          <div className="admin-top-title">
            <h1 className="admin-title">Admin Panel</h1>
            <span className="admin-badge">Uganda Escorts Hub</span>
          </div>

          <div className="admin-header-actions">
            <Link href="/admin/create?type=escort" className="admin-btn admin-btn-primary">
              + Add Escort
            </Link>
            <Link href="/admin/create?type=spa" className="admin-btn admin-btn-primary">
              + Add Spa
            </Link>
            <Link href="/admin/create?type=agency" className="admin-btn admin-btn-primary">
              + Add Agency
            </Link>

            <button
              type="button"
              onClick={handleRefresh}
              className="admin-btn admin-btn-icon"
              title="Refresh from Cloudflare D1"
              disabled={isPending}
              aria-label="Refresh Database"
            >
              🔄
            </button>
            <Link
              href="/"
              target="_blank"
              className="admin-btn admin-btn-icon"
              title="View Live Site"
              aria-label="View Live Site"
            >
              🌐
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="admin-btn admin-btn-icon"
              title="Logout from admin session"
              aria-label="Logout"
            >
              ↪
            </button>
          </div>
        </header>

        {/* ══ MAIN NAVIGATION TABS ══ */}
        <nav className="admin-main-nav" aria-label="Admin Sections">
          <div className="admin-nav-links">
            <button
              type="button"
              className={`admin-nav-tab ${isManageTab ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              <span>Manage Profiles ({stats.activeCount})</span>
            </button>

            <button
              type="button"
              className={`admin-nav-tab ${activeTab === 'pending' ? 'active' : ''}`}
              onClick={() => setActiveTab('pending')}
            >
              <span>📋 Pending Review</span>
              {stats.pendingApproval > 0 && (
                <span className="admin-nav-count alert">{stats.pendingApproval}</span>
              )}
            </button>

            <button
              type="button"
              className={`admin-nav-tab ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
            >
              <span>📊 Analytics</span>
            </button>

            <button
              type="button"
              className={`admin-nav-tab ${activeTab === 'payments' ? 'active' : ''}`}
              onClick={() => setActiveTab('payments')}
            >
              <span>💳 Payments</span>
              {stats.pendingPayments > 0 && (
                <span className="admin-nav-count alert">{stats.pendingPayments}</span>
              )}
            </button>
          </div>
        </nav>

        {/* ══ ANALYTICS DASHBOARD ══ */}
        {activeTab === 'analytics' && <AnalyticsDashboard />}

        {/* ══ SEARCH BAR & STATUS PILLS ══ */}
        {activeTab !== 'analytics' && (
        <section className="admin-search-section">
          <div className="admin-search-row">
            <div className="admin-search-box">
              <svg
                className="admin-search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4.2-4.2" />
              </svg>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Search by name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="admin-select"
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Filter by city"
            >
              <option value="">All Cities</option>
              {LOCATIONS.map((loc) => (
                <option key={loc.slug} value={loc.name}>
                  {loc.name}
                </option>
              ))}
            </select>

            {(searchQuery || selectedCity) && (
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCity('');
                }}
              >
                ✕ Clear
              </button>
            )}
          </div>

          <p className="admin-search-hint">
            Search active and archived profiles by name, phone, or WhatsApp.
          </p>

          <div className="admin-filter-pills">
            <button
              type="button"
              className={`filter-pill ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              Active ({stats.activeCount})
            </button>

            <button
              type="button"
              className={`filter-pill ${activeTab === 'archived' ? 'active-archived' : ''}`}
              onClick={() => setActiveTab('archived')}
            >
              📦 Archived ({stats.archivedCount})
            </button>

            <button
              type="button"
              className={`filter-pill ${activeTab === 'vip' ? 'active' : ''}`}
              onClick={() => setActiveTab('vip')}
            >
              ⭐ VIP ({stats.vipCount})
            </button>

            <button
              type="button"
              className={`filter-pill ${activeTab === 'premium' ? 'active' : ''}`}
              onClick={() => setActiveTab('premium')}
            >
              🔥 Boosted ({stats.premiumCount})
            </button>

            <button
              type="button"
              className={`filter-pill ${activeTab === 'new' ? 'active' : ''}`}
              onClick={() => setActiveTab('new')}
            >
              🆕 New ({stats.newCount})
            </button>
          </div>
        </section>
        )}

        {/* ══ 3-COLUMN COMPACT PROFILE CARDS GRID ══ */}
        {activeTab !== 'analytics' && (filteredProfiles.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '3rem 1rem',
              color: '#8e8e93',
              background: '#141417',
              borderRadius: '12px',
              border: '1px solid #26262a',
            }}
          >
            No profiles found matching this filter or search.
          </div>
        ) : (
          <div className="admin-cards-grid">
            {filteredProfiles.map((p) => {
              const isVip = p.tier.startsWith('VIP');
              const isPremium = Boolean(p.isPremium || p.tier === 'Premium');
              const isPaid = p.paymentStatus === 'verified';
              const isLoading = actionLoadingId === p.id;

              return (
                <div
                  key={p.id}
                  className={`admin-compact-card ${!p.isApproved && !p.isArchived ? 'card-unapproved' : ''} ${p.isArchived ? 'card-archived' : ''}`}
                >
                  {/* Top Row: Circular Avatar + Name/Badges + Age/Location */}
                  <div className="compact-card-head">
                    <button
                      type="button"
                      className="compact-avatar-btn"
                      onClick={() => p.photoUrl && setPreviewPhotoUrl(p.photoUrl)}
                      title="Preview full photo"
                    >
                      <img
                        src={
                          p.photoUrl ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=120&q=80'
                        }
                        alt={p.name}
                        className="compact-avatar-img"
                      />
                    </button>

                    <div className="compact-meta">
                      <div className="compact-name-row">
                        <Link
                          href={`/profile/${p.slug || p.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="compact-name"
                          title={`Open ${p.name}'s public page`}
                        >
                          {p.name}
                        </Link>
                        {isVip && <span className="micro-badge micro-vip">★ VIP</span>}
                        {p.isApproved ? (
                          <span className="micro-badge micro-verified">Verified</span>
                        ) : (
                          <span className="micro-badge micro-pending">Pending</span>
                        )}
                        {isPremium && <span className="micro-badge micro-boosted">🔥 BOOSTED</span>}
                        {!isPaid && <span className="micro-badge micro-unpaid">Unpaid</span>}
                      </div>

                      <div className="compact-subline">
                        {p.age} • {p.location || p.city}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Edit + Quick Icon Toggle Chips */}
                  <div className="compact-actions-row">
                    <Link href={`/admin/edit/${p.id}`} className="compact-btn-edit">
                      Edit
                    </Link>

                    {/* Toggle VIP */}
                    <button
                      type="button"
                      className={`icon-action-btn ${isVip ? 'vip-on' : 'vip-off'}`}
                      onClick={() => handleToggleVip(p)}
                      disabled={isLoading}
                      title={isVip ? 'VIP Active (click to remove)' : 'Make VIP'}
                      aria-label={`Toggle VIP for ${p.name}`}
                    >
                      ★
                    </button>

                    {/* Toggle Boosted / Premium */}
                    <button
                      type="button"
                      className={`icon-action-btn ${isPremium ? 'prem-on' : 'prem-off'}`}
                      onClick={() => handleTogglePremium(p)}
                      disabled={isLoading}
                      title={isPremium ? 'Boosted/Premium Active (click to remove)' : 'Boost / Make Premium'}
                      aria-label={`Toggle Premium for ${p.name}`}
                    >
                      🔥
                    </button>

                    {/* Toggle Approved / Verified Live */}
                    <button
                      type="button"
                      className={`icon-action-btn ${p.isApproved ? 'verify-on' : 'verify-off'}`}
                      onClick={() => handleToggleApproval(p)}
                      disabled={isLoading}
                      title={p.isApproved ? 'Live & Approved (click to revoke)' : 'Approve & Make Live'}
                      aria-label={`Toggle approval for ${p.name}`}
                    >
                      V
                    </button>

                    {/* Payment Modal */}
                    <button
                      type="button"
                      className={`icon-action-btn ${isPaid ? 'pay-verified' : 'pay-unverified'}`}
                      onClick={() => setPaymentModalProfile(p)}
                      disabled={isLoading}
                      title={isPaid ? 'Payment Verified (click for details)' : 'Verify Payment'}
                      aria-label={`Payment details for ${p.name}`}
                    >
                      💳
                    </button>

                    {/* Archive / Restore */}
                    <button
                      type="button"
                      className={`icon-action-btn archive-btn`}
                      onClick={() => handleToggleArchive(p)}
                      disabled={isLoading}
                      title={p.isArchived ? 'Restore Profile to Active' : 'Archive Profile'}
                      aria-label={`Archive ${p.name}`}
                    >
                      {p.isArchived ? '↩' : '📦'}
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      className={`icon-action-btn delete-btn`}
                      onClick={() => handleDeleteProfile(p)}
                      disabled={isLoading}
                      title="Delete Profile Permanently"
                      aria-label={`Delete ${p.name}`}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* ══ PAYMENT VERIFICATION MODAL ══ */}
        {paymentModalProfile && (
          <div className="modal-overlay" onClick={() => setPaymentModalProfile(null)}>
            <div className="modal-content" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3 className="modal-title">💳 Payment Verification</h3>
                <button type="button" className="modal-close" onClick={() => setPaymentModalProfile(null)}>
                  ✕
                </button>
              </div>

              <form onSubmit={handleSavePaymentModal}>
                <div
                  style={{
                    background: '#1b1b1f',
                    padding: '0.95rem',
                    borderRadius: '10px',
                    marginBottom: '1.15rem',
                    border: '1px solid #2e2e34',
                    fontSize: '0.86rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ color: '#8e8e93' }}>Model:</span>
                    <strong style={{ color: '#fff' }}>{paymentModalProfile.name}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ color: '#8e8e93' }}>Listing Tier:</span>
                    <span style={{ color: '#FFD600', fontWeight: 700 }}>{paymentModalProfile.tier}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ color: '#8e8e93' }}>Expected Weekly Fee:</span>
                    <strong style={{ color: '#22C55E' }}>
                      {paymentModalProfile.tier.startsWith('VIP') ? '25,000shs / week' : '10,000shs / week'}
                    </strong>
                  </div>
                  {paymentModalProfile.paymentRef && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#8e8e93' }}>Submitted Ref / MoMo:</span>
                      <strong style={{ color: '#FFD600' }}>{paymentModalProfile.paymentRef}</strong>
                    </div>
                  )}
                </div>

                <div className="admin-field" style={{ marginBottom: '0.95rem' }}>
                  <label className="admin-label">Verification Status</label>
                  <select
                    name="paymentStatus"
                    className="admin-modal-select"
                    defaultValue={paymentModalProfile.paymentStatus ?? 'pending'}
                  >
                    <option value="verified">🟢 Verified &amp; Paid (Approves Profile)</option>
                    <option value="pending">🟡 Pending Verification</option>
                    <option value="unpaid">🔴 Unpaid / Payment Needed</option>
                    <option value="failed">❌ Failed / Rejected</option>
                  </select>
                </div>

                <div className="admin-field" style={{ marginBottom: '0.95rem' }}>
                  <label className="admin-label">Amount Received (UGX)</label>
                  <input
                    type="number"
                    name="paymentAmount"
                    className="admin-input"
                    defaultValue={
                      paymentModalProfile.paymentAmount ||
                      (paymentModalProfile.tier.startsWith('VIP') ? 25000 : 10000)
                    }
                  />
                </div>

                <div className="admin-field" style={{ marginBottom: '1.35rem' }}>
                  <label className="admin-label">Payment Reference / Transaction ID</label>
                  <input
                    type="text"
                    name="paymentRef"
                    className="admin-input"
                    defaultValue={paymentModalProfile.paymentRef ?? ''}
                    placeholder="e.g. 078XXXXXXX or Mobile Money Tx ID"
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary"
                    onClick={() => setPaymentModalProfile(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="admin-btn admin-btn-primary">
                    ✅ Update Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ══ LIGHTBOX PREVIEW ══ */}
        {previewPhotoUrl && (
          <div className="lightbox-overlay" onClick={() => setPreviewPhotoUrl(null)}>
            <img src={previewPhotoUrl} alt="Model Preview" className="lightbox-img" />
          </div>
        )}

        {/* ══ TOAST NOTIFICATION ══ */}
        {toastMsg && (
          <div
            className="admin-toast"
            style={{
              borderColor: toastIsError ? '#FF2E55' : '#22C55E',
              boxShadow: toastIsError
                ? '0 4px 20px rgba(255,46,85,0.4)'
                : '0 4px 20px rgba(34,197,94,0.3)',
            }}
          >
            <span>{toastIsError ? '⚠️' : '⚡'}</span>
            <span>{toastMsg}</span>
          </div>
        )}
      </div>
    </div>
  );
}