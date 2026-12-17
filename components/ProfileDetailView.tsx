'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { type Profile } from '@/db/schema';
import ProfileCard from '@/components/ProfileCard';
import { toCitySlug, normalizeWhatsappNumber } from '@/lib/site';
import { parseMediaUrls } from '@/lib/profile-utils';
import { trackContactEvent } from '@/lib/track';

interface ProfileDetailViewProps {
  profile: Profile;
  relatedProfiles: Profile[];
}

export default function ProfileDetailView({ profile, relatedProfiles }: ProfileDetailViewProps) {
  // Parse gallery and videos
  const gallery: string[] = parseMediaUrls(profile.galleryUrls);
  const videos: string[] = parseMediaUrls(profile.videoUrls);

  // All photos combined: main photo + gallery photos
  const allPhotos: string[] = [
    ...(profile.photoUrl ? [profile.photoUrl] : []),
    ...gallery.filter((url) => url !== profile.photoUrl),
  ];

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeMediaTab, setActiveMediaTab] = useState<'photos' | 'videos'>('photos');

  const openLightbox = (index: number) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);
  const nextPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % allPhotos.length);
    }
  };
  const prevPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + allPhotos.length) % allPhotos.length);
    }
  };

  const isVip = profile.tier.startsWith('VIP');
  const isPremium = Boolean(profile.isPremium || profile.tier === 'Premium');

  const waGreeting = encodeURIComponent(
    `Hello ${profile.name}, I saw your verified profile on Uganda Escorts Hub and I would love to connect with you.`
  );

  // Share state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const getShareUrl = () => {
    if (typeof window !== 'undefined') {
      return window.location.href;
    }
    return `https://ugandaescortshub.com/profile/${profile.slug || profile.id}`;
  };

  const shareTitle = `${profile.name} (${profile.age}) — ${profile.location}, Uganda | Uganda Escorts Hub`;
  const shareText = `Check out ${profile.name}'s verified profile on Uganda Escorts Hub 🔥`;

  const showShareToast = (msg: string) => {
    setShareToast(msg);
    setTimeout(() => setShareToast(null), 3000);
  };

  const isMobileDevice = () => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(pointer: coarse)').matches;
  };

  const copyTextSilently = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fall through
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-999999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  };

  /** WhatsApp button: always logs 'whatsapp' (wa.me works on all devices). */
  const handleDetailWhatsAppClick = () => {
    trackContactEvent(profile.id, 'whatsapp', 'detail');
  };

  /** Call button: dials on mobile, copies number on desktop. */
  const handleDetailCallClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isMobileDevice()) {
      trackContactEvent(profile.id, 'call', 'detail');
      return;
    }
    e.preventDefault();
    const copied = await copyTextSilently(profile.phone);
    trackContactEvent(profile.id, 'copy_phone', 'detail');
    showShareToast(copied ? `📞 Phone number copied: ${profile.phone}` : `📞 ${profile.phone}`);
  };

  const handleShareClick = async () => {
    const url = getShareUrl();
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: url,
        });
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        setIsShareModalOpen(true);
      }
    } else {
      setIsShareModalOpen(true);
    }
  };

  const handleCopyLink = async () => {
    const url = getShareUrl();
    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {
        // Fallback below
      }
    }
    if (!copied && typeof document !== 'undefined') {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = url;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textArea);
      } catch (e) {
        console.error(e);
      }
    }

    if (copied) {
      setIsCopied(true);
      showShareToast('✅ Profile link copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2500);
    } else {
      showShareToast('❌ Could not copy link automatically');
    }
  };

  return (
    <div className="profile-detail-page">
      {/* ══ BREADCRUMBS ══ */}
      <nav className="detail-breadcrumb" aria-label="Breadcrumb">
        <div className="detail-container">
          <Link href="/">Home</Link>
          <span className="sep">/</span>
          <Link href={`/location/${toCitySlug(profile.city)}`}>{profile.city}</Link>
          <span className="sep">/</span>
          <span className="current">{profile.name}</span>
        </div>
      </nav>

      <div className="detail-container">
        {/* ══ TOP HERO BANNER ══ */}
        <div className="detail-hero-card">
          <div className="detail-hero-grid">
            
            {/* Main Featured Photo with Lightbox Click */}
            <div className="detail-photo-col">
              <div className="detail-main-photo-wrap" onClick={() => openLightbox(0)}>
                <img
                  src={profile.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&h=800&q=80'}
                  alt={`${profile.name} — ${profile.location}`}
                  className="detail-main-photo"
                />
                <div className="detail-photo-overlay">
                  <span className="detail-photo-zoom-hint">🔍 Tap to expand photo</span>
                </div>
                <div className="detail-photo-badges">
                  {profile.picsCount > 0 && (
                    <span className="detail-badge badge-media">📷 {profile.picsCount} Photos</span>
                  )}
                  {profile.vidsCount && profile.vidsCount > 0 && (
                    <span className="detail-badge badge-media">🎥 {profile.vidsCount} Videos</span>
                  )}
                </div>
              </div>

              {/* Thumbnail Strip (if multiple photos) */}
              {allPhotos.length > 1 && (
                <div className="detail-thumb-strip">
                  {allPhotos.slice(0, 5).map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`detail-thumb-btn ${idx === 0 ? 'active' : ''}`}
                      onClick={() => openLightbox(idx)}
                      title={`View photo ${idx + 1}`}
                    >
                      <img src={url} alt={`Thumbnail ${idx + 1}`} />
                      {idx === 4 && allPhotos.length > 5 && (
                        <span className="detail-thumb-more">+{allPhotos.length - 5}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Profile Info & Direct Actions */}
            <div className="detail-info-col">
              <div className="detail-header-row">
                <div>
                  <h1 className="detail-name">
                    {profile.name}
                    <span className="detail-age">, {profile.age}</span>
                  </h1>
                  <div className="detail-location-row">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                    <span>{profile.location}, {profile.city}</span>
                  </div>
                </div>

                {/* Status Dot & Quick Share */}
                <div className="detail-header-actions">
                  <div className="detail-status-pill">
                    <span className={`status-dot-pulse ${profile.status === 'online' ? 'online' : 'recent'}`}></span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                      {profile.status === 'online' ? 'Online Now 🟢' : 'Recently Active ⚪'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleShareClick}
                    className="detail-header-share-btn"
                    title="Share Profile"
                    aria-label="Share Profile"
                  >
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                    <span>Share</span>
                  </button>
                </div>
              </div>

              {/* Badges Bar */}
              <div className="detail-badges-list">
                <span className={`detail-pill ${isVip ? 'pill-vip' : isPremium ? 'pill-premium' : 'pill-standard'}`}>
                  {isPremium ? '💎 Premium' : isVip ? '⭐ VIP Model' : 'Standard'}
                </span>
                {profile.isVerified && (
                  <span className="detail-pill pill-verified">🛡️ 100% Verified</span>
                )}
                {profile.isNew && (
                  <span className="detail-pill pill-new">🆕 New Girl</span>
                )}
                <span className="detail-pill pill-loc">📍 {profile.city}</span>
              </div>

              {/* Action Buttons */}
              <div className="detail-actions-box">
                <div className="detail-actions-title">📞 Connect Directly (Discreet &amp; Instant)</div>
                <div className="detail-buttons-grid">
                  <a
                    href={`https://wa.me/${normalizeWhatsappNumber(profile.whatsapp)}?text=${waGreeting}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="detail-btn detail-btn-whatsapp"
                    onClick={handleDetailWhatsAppClick}
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                      <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 20.7l1.4-4.8A8.5 8.5 0 1 1 20.5 11.8Z"/>
                      <path d="M8.2 7.5c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 2c.1.3.1.5-.1.7l-.6.8c-.2.2-.1.4 0 .6.5 1 1.3 1.8 2.3 2.3.2.1.4.2.6 0l.9-1c.2-.2.4-.2.7-.1l1.9.9c.3.1.4.3.4.5 0 .3-.2 1.5-.8 2-.5.5-1.2.7-2 .7-1.2 0-3-.7-4.8-2.3-2.1-1.9-3.4-4.3-3.4-5.7 0-.7.2-1.1.4-1.4Z"/>
                    </svg>
                    <span>Chat on WhatsApp</span>
                  </a>

                  <a
                    href={`tel:${profile.phone}`}
                    className="detail-btn detail-btn-call"
                    onClick={handleDetailCallClick}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>
                    </svg>
                    <span>Call Now ({profile.phone})</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleShareClick}
                    className="detail-btn detail-btn-share"
                    aria-label={`Share ${profile.name}'s profile`}
                  >
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                    <span>Share Profile</span>
                  </button>
                </div>
              </div>

              {/* Bio / About */}
              <div className="detail-about-card">
                <h3>About {profile.name}</h3>
                <p>{profile.about || 'No detailed description provided yet. Contact directly via WhatsApp or phone for full booking details, rates, and schedule availability.'}</p>
              </div>

              {/* Key Specs */}
              <div className="detail-specs-grid">
                <div className="detail-spec-item">
                  <span className="spec-label">Age</span>
                  <span className="spec-val">{profile.age} Years</span>
                </div>
                <div className="detail-spec-item">
                  <span className="spec-label">City</span>
                  <span className="spec-val">{profile.city}</span>
                </div>
                <div className="detail-spec-item">
                  <span className="spec-label">Area</span>
                  <span className="spec-val">{profile.location}</span>
                </div>
                <div className="detail-spec-item">
                  <span className="spec-label">Status</span>
                  <span className="spec-val" style={{ color: '#22c55e' }}>Available</span>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ══ MEDIA SECTION: PHOTO GALLERY & VIDEOS ══ */}
        {(gallery.length > 0 || videos.length > 0) && (
          <section className="detail-media-section" id="media">
            <div className="detail-media-nav">
              <h2>Photos &amp; Media ({allPhotos.length + videos.length})</h2>
              <div className="detail-tabs">
                <button
                  type="button"
                  className={`detail-tab-btn ${activeMediaTab === 'photos' ? 'active' : ''}`}
                  onClick={() => setActiveMediaTab('photos')}
                >
                  📷 Photos ({allPhotos.length})
                </button>
                {videos.length > 0 && (
                  <button
                    type="button"
                    className={`detail-tab-btn ${activeMediaTab === 'videos' ? 'active' : ''}`}
                    onClick={() => setActiveMediaTab('videos')}
                  >
                    🎥 Videos ({videos.length})
                  </button>
                )}
              </div>
            </div>

            {/* Photos Tab */}
            {activeMediaTab === 'photos' && (
              <div className="detail-gallery-grid">
                {allPhotos.map((url, idx) => (
                  <div
                    key={idx}
                    className="detail-gallery-item"
                    onClick={() => openLightbox(idx)}
                    role="button"
                    tabIndex={0}
                  >
                    <img src={url} alt={`${profile.name} photo ${idx + 1}`} loading="lazy" />
                    <div className="gallery-hover-overlay">
                      <span>🔍 Expand</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Videos Tab */}
            {activeMediaTab === 'videos' && (
              <div className="detail-videos-grid">
                {videos.map((vidUrl, idx) => (
                  <div key={idx} className="detail-video-card">
                    <video
                      src={vidUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="detail-video-player"
                    >
                      Your browser does not support HTML5 video.
                    </video>
                    <div className="detail-video-caption">
                      <span>🎥 Video Clip #{idx + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ══ SAFETY & DISCRETION NOTICE ══ */}
        <div className="detail-safety-box">
          <div className="safety-icon">🛡️</div>
          <div>
            <strong>Discreet &amp; Safe Encounters Guarantee</strong>
            <p>
              Uganda Escorts Hub is a verified directory for consensual adult hookups, escorts, and private companions in Uganda. Always verify details beforehand, respect each model's boundaries, and practice safe, responsible encounters.
            </p>
          </div>
        </div>

        {/* ══ RELATED ESCORTS IN SAME LOCATION ══ */}
        {relatedProfiles.length > 0 && (
          <section className="detail-related-section">
            <div className="detail-section-head">
              <h2>More Escorts in {profile.city}</h2>
              <Link href={`/location/${encodeURIComponent(profile.city.toLowerCase())}`} className="view-all-link">
                View all in {profile.city} →
              </Link>
            </div>
            <div className="card-grid">
              {relatedProfiles.map((p) => (
                <ProfileCard key={p.id} profile={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ══ LIGHTBOX MODAL ══ */}
      {lightboxIndex !== null && (
        <div className="detail-lightbox" onClick={closeLightbox}>
          <button type="button" className="lightbox-close" onClick={closeLightbox} aria-label="Close">
            ✕
          </button>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img
              src={allPhotos[lightboxIndex]}
              alt={`${profile.name} photo ${lightboxIndex + 1}`}
              className="lightbox-main-img"
            />
            {allPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox-nav lightbox-prev"
                  onClick={prevPhoto}
                  aria-label="Previous photo"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="lightbox-nav lightbox-next"
                  onClick={nextPhoto}
                  aria-label="Next photo"
                >
                  ›
                </button>
                <div className="lightbox-counter">
                  {lightboxIndex + 1} / {allPhotos.length}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ══ SHARE TOAST NOTIFICATION ══ */}
      {shareToast && (
        <div className="detail-share-toast" role="alert">
          {shareToast}
        </div>
      )}

      {/* ══ SHARE MODAL ══ */}
      {isShareModalOpen && (
        <div className="share-modal-overlay" onClick={() => setIsShareModalOpen(false)}>
          <div className="share-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="share-modal-header">
              <div className="share-modal-title-row">
                <span className="share-modal-icon">🔗</span>
                <div>
                  <h3 className="share-modal-title">Share Profile</h3>
                  <p className="share-modal-subtitle">Spread the word about {profile.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsShareModalOpen(false)}
                className="share-modal-close"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Profile Mini Preview */}
            <div className="share-profile-preview">
              <img
                src={profile.photoUrl || '/logo.png'}
                alt={profile.name}
                className="share-preview-thumb"
              />
              <div className="share-preview-info">
                <div className="share-preview-name">{profile.name}, {profile.age}</div>
                <div className="share-preview-loc">📍 {profile.location}, {profile.city}</div>
                <div className="share-preview-tier">⭐ {profile.tier} Companion</div>
              </div>
            </div>

            {/* Quick Social Share Buttons */}
            <div className="share-social-grid">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + '\n' + (typeof window !== 'undefined' ? window.location.href : ''))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn share-whatsapp"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 20.7l1.4-4.8A8.5 8.5 0 1 1 20.5 11.8Z"/>
                </svg>
                <span>WhatsApp</span>
              </a>

              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}&text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn share-telegram"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="m20.665 3.717-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l-.313 4.674c.459 0 .661-.21.917-.46l2.203-2.14 4.58 3.385c.844.464 1.452.225 1.663-.785l3.003-14.145c.309-1.239-.473-1.8-1.282-1.474z"/>
                </svg>
                <span>Telegram</span>
              </a>

              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}&text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn share-x"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
                <span>X / Twitter</span>
              </a>

              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="share-social-btn share-facebook"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Facebook</span>
              </a>
            </div>

            {/* Copy Link Section */}
            <div className="share-copy-section">
              <label className="share-copy-label">Or copy profile link</label>
              <div className="share-copy-input-row">
                <input
                  type="text"
                  readOnly
                  value={typeof window !== 'undefined' ? window.location.href : ''}
                  className="share-copy-input"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`share-copy-btn ${isCopied ? 'copied' : ''}`}
                >
                  {isCopied ? 'Copied! ✓' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}