import React from 'react';
import Link from 'next/link';
import { type Profile } from '@/db/schema';
import { normalizeWhatsappNumber } from '@/lib/site';
import TrackedContactButtons from '@/components/TrackedContactButtons';

interface ProfileCardProps {
  profile: Profile;
  priority?: boolean;
}

export default function ProfileCard({ profile, priority = false }: ProfileCardProps) {
  const isVip = profile.tier.startsWith('VIP');
  const isPremium = Boolean(profile.isPremium || profile.tier === 'Premium');
  const profileUrl = `/profile/${profile.slug || profile.id}`;

  return (
    <article className={`profile-card ${isVip || isPremium ? 'pcard-vip' : ''}`} itemScope itemType="https://schema.org/Person">
      <div className="card-shell">
        <Link href={profileUrl} className="card-main-link" itemProp="url" aria-label={`View ${profile.name} profile`}>
          <div className="card-img-wrap">
            <img
              className="card-photo"
              width={320}
              height={480}
              src={profile.photoUrl ?? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=320&h=480&q=80'}
              alt={`${profile.name} — ${profile.location}`}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              itemProp="image"
            />
            <div className="card-topbar">
              <div className="card-media-counts">
                <span className="media-badge">{profile.picsCount} pics</span>
                {profile.vidsCount && <span className="media-badge">{profile.vidsCount} vids</span>}
              </div>
              <span className={`card-tier ${isVip ? 'tier-vip' : isPremium ? 'tier-vip' : 'tier-standard'}`} style={isPremium ? { background: 'linear-gradient(135deg, #9b59b6, #8e44ad)', color: '#fff', borderColor: '#d2b4de' } : undefined}>
                {isPremium ? '💎 Premium' : profile.tier}
              </span>
            </div>

            <div className="card-about-overlay" aria-hidden="true">
              <p>{profile.about}</p>
            </div>

            <div className="card-name-row">
              <div className="card-name" itemProp="name">{profile.name}</div>
              {profile.isNew && <span className="card-badge-new">New</span>}
            </div>
          </div>

          <div className="card-details">
            <div className="card-location" itemProp="homeLocation">
              <svg className="card-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/>
                <circle cx="12" cy="10" r="2.4"/>
              </svg>
              <span>{profile.location}</span>
            </div>
            <div className="card-status-row">
              <span className="labels">
                {profile.isVerified && <span className="label label-verified">VERIFIED</span>}
                {isPremium && <span className="label" style={{ background: '#8e44ad', color: '#fff' }}>PREMIUM</span>}
              </span>
              <span className={`card-status status-${profile.status}`}>
                <i className="status-dot" aria-hidden="true"></i>
                {profile.status === 'online' ? 'Online Now' : 'Recently Active'}
              </span>
            </div>
          </div>
        </Link>

        {/* ── Action Buttons: Red Call Button & Green WhatsApp Button ── */}
        <TrackedContactButtons
          profileId={profile.id}
          phone={profile.phone}
          whatsappUrl={`https://wa.me/${normalizeWhatsappNumber(profile.whatsapp)}`}
        />
      </div>
    </article>
  );
}