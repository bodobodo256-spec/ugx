'use client';

import React, { useState, useRef, useTransition, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LOCATIONS } from '@/data/locations';
import { type Profile } from '@/db/schema';
import { adminCreateProfile } from '@/app/actions/profiles';
import { compressImage } from '@/lib/image-compress';
import { uploadFileToR2 } from '@/lib/upload-client';

const QUICK_SERVICES = [
  'Incall (Private Place)',
  'Outcall (Hotels & Homes)',
  'Full Package (Hookup)',
  'Body to Body Massage',
  'Sensual Oil Massage',
  'Overnight Stay',
  'Dinner Date & Travel',
  'Oral (Blowjob / BBB)',
  'Couples Friendly',
  'Shower Together',
];

const BODY_TYPES = [
  'Curvy / Bootylicious',
  'Slim & Petite',
  'Thick / BBW',
  'Athletic / Toned',
  'Medium / Average',
];

const COMPLEXIONS = [
  'Medium / Caramel',
  'Chocolate Skin',
  'Light Skin / Brown',
  'Ebony / Dark & Lovely',
];

type ProfileTypeOption = 'escort' | 'spa' | 'agency';

interface CreateProfileFormProps {
  initialType?: ProfileTypeOption;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function CreateProfileForm({
  initialType = 'escort',
  onSuccess,
  onCancel,
}: CreateProfileFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const photoInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // ── Authentication Check ──
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(true);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsAdminAuthenticated(localStorage.getItem('ug_admin_auth') === 'true');
    }
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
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
        setIsAdminAuthenticated(true);
        if (typeof window !== 'undefined') {
          localStorage.setItem('ug_admin_auth', 'true');
          localStorage.setItem('ug_admin_key', passkeyInput.trim());
        }
      } else {
        setAuthError(data.error || 'Incorrect admin passkey. Please try again.');
      }
    } catch {
      setAuthError('Connection error. Please try again.');
    }
  };

  // ── Profile Type & Defaults ──
  const [profileType, setProfileType] = useState<ProfileTypeOption>(initialType);
  const [name, setName] = useState('');
  const [age, setAge] = useState(22);
  const [city, setCity] = useState('Kampala');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [bodyType, setBodyType] = useState('Curvy / Bootylicious');
  const [complexion, setComplexion] = useState('Chocolate Skin');
  const [about, setAbout] = useState('');
  const [servicesText, setServicesText] = useState('Incall, Outcall, Companionship');

  const [tier, setTier] = useState<Profile['tier']>(
    initialType === 'spa' ? 'VIP Spa' : initialType === 'agency' ? 'Premium' : 'VIP'
  );
  const [category, setCategory] = useState(
    initialType === 'spa'
      ? 'Sensual Massage & Spa 💆'
      : initialType === 'agency'
      ? 'Discreet & High Class 💎'
      : 'VIP Escorts ⭐'
  );
  const [status, setStatus] = useState<Profile['status']>('online');

  // ── Flags / Checkboxes ──
  const [isVip, setIsVip] = useState(initialType !== 'agency');
  const [isVerified, setIsVerified] = useState(true);
  const [isPremium, setIsPremium] = useState(initialType === 'agency');
  const [isApproved, setIsApproved] = useState(true);
  const [isNew, setIsNew] = useState(true);

  // ── Payment ──
  const [paymentStatus, setPaymentStatus] = useState<Profile['paymentStatus']>('verified');
  const [paymentAmount, setPaymentAmount] = useState(
    initialType === 'spa' ? 35000 : initialType === 'agency' ? 50000 : 25000
  );
  const [paymentRef, setPaymentRef] = useState('');

  // ── Media State (Uploaded Directly to Cloudflare R2) ──
  const [photoUrl, setPhotoUrl] = useState('');
  const [previewImage, setPreviewImage] = useState('');
  const [isPhotoUploading, setIsPhotoUploading] = useState(false);
  const [photoProgress, setPhotoProgress] = useState(0);

  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [isGalleryUploading, setIsGalleryUploading] = useState(false);
  const [galleryProgressText, setGalleryProgressText] = useState('');

  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [customVideoInput, setCustomVideoInput] = useState('');
  const [isVideoUploading, setIsVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoStatusText, setVideoStatusText] = useState('');

  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const showToast = (message: string, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 5000);
  };

  const handleProfileTypeChange = (type: ProfileTypeOption) => {
    setProfileType(type);
    if (type === 'escort') {
      setCategory('VIP Escorts ⭐');
      setTier(isVip ? 'VIP' : 'Standard');
      setPaymentAmount(isVip ? 25000 : 10000);
    } else if (type === 'spa') {
      setCategory('Sensual Massage & Spa 💆');
      setTier('VIP Spa');
      setPaymentAmount(35000);
      setServicesText('Body to Body Massage, Sensual Oil Massage, Full Package');
    } else {
      setCategory('Discreet & High Class 💎');
      setTier('Premium');
      setIsPremium(true);
      setPaymentAmount(50000);
    }
  };

  const handleTierChange = (newTier: Profile['tier']) => {
    setTier(newTier);
    if (newTier === 'VIP') {
      setIsVip(true);
      setPaymentAmount(25000);
    } else if (newTier === 'Standard') {
      setIsVip(false);
      setPaymentAmount(10000);
    } else if (newTier === 'Premium') {
      setIsPremium(true);
      setPaymentAmount(50000);
    } else if (newTier === 'VIP Spa') {
      setIsVip(true);
      setPaymentAmount(35000);
    }
  };

  const toggleQuickService = (srv: string) => {
    const parts = servicesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.some((p) => p.toLowerCase() === srv.toLowerCase());
    const next = exists
      ? parts.filter((p) => p.toLowerCase() !== srv.toLowerCase())
      : [...parts, srv];
    setServicesText(next.join(', '));
  };

  // ── Profile Photo Upload Handler (R2 Direct) ──
  const handlePhotoFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsPhotoUploading(true);
      setPhotoProgress(10);
      setPreviewImage(URL.createObjectURL(file));

      const optimized = await compressImage(file);
      setPhotoProgress(30);

      const slugFolder = name.trim() ? name.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'profile-photo';
      const uploadedUrl = await uploadFileToR2(optimized, slugFolder, (pct) => {
        setPhotoProgress(Math.max(30, pct));
      });

      setPhotoUrl(uploadedUrl);
      setPreviewImage(uploadedUrl);
      setPhotoProgress(100);
      showToast('✅ Profile photo uploaded to Cloudflare R2!');
    } catch (err: any) {
      console.error('[handlePhotoFileSelect error]', err);
      showToast(`❌ Photo upload failed: ${err?.message || 'Error uploading image'}`, true);
    } finally {
      setIsPhotoUploading(false);
      e.target.value = '';
    }
  };

  // ── Gallery Multi-Upload Handler (R2 Direct) ──
  const handleGalleryFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    setIsGalleryUploading(true);
    setGalleryProgressText(`Uploading ${files.length} image(s)...`);

    try {
      const slugFolder = name.trim() ? name.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'gallery';
      let completedCount = 0;

      const uploadPromises = files.map(async (file) => {
        const optimized = await compressImage(file);
        const url = await uploadFileToR2(optimized, slugFolder);
        completedCount++;
        setGalleryProgressText(`Uploaded ${completedCount} of ${files.length} images...`);
        return url;
      });

      const newUrls = (await Promise.all(uploadPromises)).filter(Boolean);
      setGalleryUrls((prev) => [...prev, ...newUrls]);
      showToast(`✅ Added ${newUrls.length} gallery image(s)!`);
    } catch (err: any) {
      console.error('[handleGalleryFilesSelect error]', err);
      showToast(`❌ Gallery upload failed: ${err?.message || 'Error'}`, true);
    } finally {
      setIsGalleryUploading(false);
      setGalleryProgressText('');
      e.target.value = '';
    }
  };

  const removeGalleryPhoto = (idx: number) => {
    setGalleryUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  // ── Video Upload Handler (R2 Direct) ──
  const handleVideoFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const file = files[0];
    const sizeMb = (file.size / 1024 / 1024).toFixed(1);

    setIsVideoUploading(true);
    setVideoProgress(5);
    setVideoStatusText(`Preparing "${file.name}" (${sizeMb} MB)...`);

    try {
      const slugFolder = name.trim() ? name.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'videos';
      const uploadedUrl = await uploadFileToR2(file, slugFolder, (pct) => {
        setVideoProgress(pct);
        setVideoStatusText(`Uploading "${file.name}" to R2: ${pct}%`);
      });

      setVideoUrls((prev) => [...prev, uploadedUrl]);
      setVideoProgress(100);
      showToast(`✅ Video "${file.name}" uploaded to R2!`);
    } catch (err: any) {
      console.error('[handleVideoFileSelect error]', err);
      showToast(`❌ Video upload failed: ${err?.message || 'Error'}`, true);
    } finally {
      setIsVideoUploading(false);
      setVideoProgress(0);
      setVideoStatusText('');
      e.target.value = '';
    }
  };

  const addCustomVideoUrl = () => {
    const url = customVideoInput.trim();
    if (!url) return;
    if (!url.startsWith('http')) {
      showToast('⚠️ Video URL must start with http:// or https://', true);
      return;
    }
    setVideoUrls((prev) => [...prev, url]);
    setCustomVideoInput('');
    showToast('✅ Video link added!');
  };

  const removeVideo = (idx: number) => {
    setVideoUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  // ── Submit Profile ──
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim() || !location.trim() || !phone.trim()) {
      showToast('⚠️ Please fill in Name, Location, and Phone.', true);
      return;
    }

    if (isPhotoUploading || isGalleryUploading || isVideoUploading) {
      showToast('⏳ Media upload is still in progress. Please wait a moment.', true);
      return;
    }

    const effectiveWhatsapp = whatsapp.trim() || phone.trim();
    const effectiveAbout =
      about.trim() ||
      `Sweet, friendly and discreet ${profileType === 'spa' ? 'spa therapist' : 'companion'} in ${location.trim()}, ${city}. (${bodyType}, ${complexion}). Available for incall & outcall bookings.`;

    const finalTier =
      profileType === 'spa' ? 'VIP Spa' : isVip && tier === 'Standard' ? 'VIP' : tier;

    const formData = new FormData();
    formData.set('name', name.trim());
    formData.set('age', String(age));
    formData.set('city', city);
    formData.set('location', location.trim());
    formData.set('tier', finalTier);
    formData.set('category', category);
    formData.set('services', servicesText.trim());
    formData.set('phone', phone.trim());
    formData.set('whatsapp', effectiveWhatsapp);
    formData.set('about', effectiveAbout);
    formData.set('photoUrl', photoUrl.trim());
    formData.set('galleryUrls', JSON.stringify(galleryUrls));
    formData.set('videoUrls', JSON.stringify(videoUrls));
    formData.set('status', status);
    formData.set('picsCount', String(Math.max(1, (photoUrl ? 1 : 0) + galleryUrls.length)));
    formData.set('isApproved', isApproved ? 'true' : 'false');
    formData.set('isVerified', isVerified ? 'true' : 'false');
    formData.set('isVip', isVip ? 'true' : 'false');
    formData.set('isPremium', isPremium ? 'true' : 'false');
    formData.set('isNew', isNew ? 'true' : 'false');
    formData.set('isArchived', 'false');
    formData.set('paymentStatus', paymentStatus ?? 'verified');
    formData.set('paymentAmount', String(paymentAmount));
    formData.set('paymentRef', paymentRef.trim());

    startTransition(async () => {
      try {
        const adminKey = typeof window !== 'undefined' ? (localStorage.getItem('ug_admin_key') || '') : '';
        const response = await fetch('/api/admin/profile', {
          method: 'POST',
          headers: { 'x-admin-passkey': adminKey },
          body: formData,
        });

        if (response.ok) {
          const res = await response.json();
          if (res.success) {
            showToast(`✅ Profile for ${name} saved successfully!`);
            if (onSuccess) {
              onSuccess();
            } else {
              setTimeout(() => {
                router.push('/admin');
                router.refresh();
              }, 900);
            }
            return;
          } else {
            showToast(`❌ Create failed: ${res.error || 'Unknown error'}`, true);
            return;
          }
        }

        const res = await adminCreateProfile(formData);
        if (res.success) {
          showToast(`✅ Profile for ${name} saved successfully!`);
          if (onSuccess) {
            onSuccess();
          } else {
            setTimeout(() => {
              router.push('/admin');
              router.refresh();
            }, 900);
          }
        } else {
          const err = 'error' in res ? res.error : 'Failed to create profile';
          showToast(`❌ Create failed: ${err}`, true);
        }
      } catch (err: any) {
        console.error('Create error:', err);
        showToast(`❌ Save error: ${err?.message || 'Network error occurred.'}`, true);
      }
    });
  };

  // ── Authentication Screen ──
  if (!isAdminAuthenticated) {
    return (
      <div className="np-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            maxWidth: '420px',
            width: '100%',
            background: '#141417',
            border: '1px solid #2b2b30',
            borderRadius: '16px',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <img
            src="/logo.png"
            alt="Uganda Escorts Hub"
            style={{ width: '56px', height: '56px', margin: '0 auto 1rem', borderRadius: '50%' }}
          />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.4rem', color: '#FFD600' }}>
            Admin Authentication Required
          </h2>
          <p style={{ color: '#8e8e93', fontSize: '0.84rem', marginBottom: '1.25rem' }}>
            Please enter your admin passkey to add a new profile.
          </p>
          <form onSubmit={handleAdminLogin}>
            <input
              type="password"
              className="np-input"
              style={{ marginBottom: '0.9rem', textAlign: 'center' }}
              placeholder="Enter Admin Passkey"
              value={passkeyInput}
              onChange={(e) => setPasskeyInput(e.target.value)}
              autoFocus
              required
            />
            {authError && (
              <div style={{ color: '#FF2E55', fontSize: '0.82rem', marginBottom: '0.9rem' }}>{authError}</div>
            )}
            <button type="submit" className="np-submit-btn" style={{ marginTop: 0 }}>
              🔒 Unlock Form
            </button>
            <div style={{ marginTop: '1rem' }}>
              <Link href="/admin" style={{ color: '#8e8e93', fontSize: '0.82rem', textDecoration: 'none' }}>
                ← Return to Admin Panel
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const isUploading = isPhotoUploading || isGalleryUploading || isVideoUploading;

  return (
    <div className="np-page">
      {toast && (
        <div className={`edit-toast ${toast.isError ? 'edit-toast-error' : 'edit-toast-success'}`}>
          {toast.message}
        </div>
      )}

      <div className="np-container">
        {/* ══ HEADER ══ */}
        <header className="np-header">
          <h1 className="np-title">New Profile</h1>
          {onCancel ? (
            <button type="button" onClick={onCancel} className="np-cancel-btn">
              Cancel
            </button>
          ) : (
            <Link href="/admin" className="np-cancel-btn">
              Cancel
            </Link>
          )}
        </header>

        {/* ══ PROFILE TYPE SELECTOR ══ */}
        <div className="np-type-box">
          <h2 className="np-type-title">Profile Type</h2>
          <p className="np-type-desc">Choose where this profile appears on the public site.</p>
          <div className="np-type-grid">
            <button
              type="button"
              className={`np-type-btn ${profileType === 'escort' ? 'active' : ''}`}
              onClick={() => handleProfileTypeChange('escort')}
            >
              Escort
            </button>
            <button
              type="button"
              className={`np-type-btn ${profileType === 'spa' ? 'active' : ''}`}
              onClick={() => handleProfileTypeChange('spa')}
            >
              Spa
            </button>
            <button
              type="button"
              className={`np-type-btn ${profileType === 'agency' ? 'active' : ''}`}
              onClick={() => handleProfileTypeChange('agency')}
            >
              Escort Agency
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* ══ MEDIA UPLOAD CONTROLS ══ */}
          <div className="np-media-block">
            <div className="np-media-inline">
              <span className="np-media-label" style={{ marginBottom: 0 }}>
                Profile Image
              </span>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoFileSelect}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="np-upload-btn"
                onClick={() => photoInputRef.current?.click()}
                disabled={isPhotoUploading}
              >
                {isPhotoUploading ? `Uploading (${photoProgress}%)...` : 'Upload Photo'}
              </button>
            </div>

            {previewImage && (
              <div className="np-photo-preview-row">
                <img src={previewImage} alt="Profile preview" className="np-photo-thumb" />
                {photoUrl && !isPhotoUploading && (
                  <span style={{ fontSize: '0.76rem', color: '#22C55E', fontWeight: 700 }}>
                    ✓ Uploaded to R2
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="np-media-block">
            <span className="np-media-label">Gallery Images</span>
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryFilesSelect}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="np-upload-btn"
              onClick={() => galleryInputRef.current?.click()}
              disabled={isGalleryUploading}
            >
              {isGalleryUploading ? galleryProgressText || 'Uploading...' : 'Add Gallery Images'}
            </button>

            {galleryUrls.length > 0 && (
              <div className="np-gallery-grid">
                {galleryUrls.map((url, idx) => (
                  <div key={idx} className="np-gallery-item">
                    <img src={url} alt={`Gallery ${idx + 1}`} />
                    <button
                      type="button"
                      className="np-remove-chip"
                      onClick={() => removeGalleryPhoto(idx)}
                      title="Remove image"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="np-media-block">
            <span className="np-media-label">🎥 Videos</span>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoFileSelect}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="np-upload-btn"
              onClick={() => videoInputRef.current?.click()}
              disabled={isVideoUploading}
            >
              {isVideoUploading ? `Uploading (${videoProgress}%)...` : 'Add Videos'}
            </button>
            <span className="np-helper-text">
              Max 100MB per video. MP4, WebM, MOV supported.
            </span>

            {isVideoUploading && (
              <div
                style={{
                  marginTop: '0.65rem',
                  background: '#121215',
                  border: '1px solid #FFD600',
                  borderRadius: '8px',
                  padding: '0.65rem 0.8rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: '#FFD600',
                    fontWeight: 700,
                    marginBottom: '0.35rem',
                  }}
                >
                  <span>{videoStatusText || 'Uploading video to R2...'}</span>
                  <span>{videoProgress}%</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: '#222', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${videoProgress}%`,
                      height: '100%',
                      background: '#FFD600',
                      transition: 'width 0.2s ease',
                    }}
                  />
                </div>
              </div>
            )}

            {videoUrls.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.65rem' }}>
                {videoUrls.map((url, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      background: '#141417',
                      border: '1px solid #2b2b30',
                      borderRadius: '8px',
                      padding: '0.45rem 0.7rem',
                      fontSize: '0.78rem',
                    }}
                  >
                    <span>🎞️</span>
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#d4d4d8' }}>
                      {url.split('/').pop() || url}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeVideo(idx)}
                      style={{
                        background: 'rgba(239,68,68,0.15)',
                        border: '1px solid rgba(239,68,68,0.4)',
                        color: '#ef4444',
                        borderRadius: '6px',
                        padding: '2px 8px',
                        fontSize: '0.72rem',
                        cursor: 'pointer',
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.65rem' }}>
              <input
                type="url"
                value={customVideoInput}
                onChange={(e) => setCustomVideoInput(e.target.value)}
                placeholder="Or paste direct video link (https://...)"
                className="np-input"
                style={{ flex: 1, padding: '0.48rem 0.75rem', fontSize: '0.8rem' }}
              />
              <button type="button" onClick={addCustomVideoUrl} className="np-upload-btn accent">
                + Add Link
              </button>
            </div>
          </div>

          <hr className="np-dashed-divider" />

          {/* ══ FORM INPUTS STACK ══ */}
          <div className="np-form-fields">
            {/* Name & Age */}
            <div className="np-grid-2">
              <div className="np-field">
                <label className="np-label">Name *</label>
                <input
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="np-input"
                  placeholder="e.g. Natasha"
                />
              </div>

              <div className="np-field">
                <label className="np-label">Age</label>
                <input
                  type="number"
                  name="age"
                  min={18}
                  max={65}
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value, 10) || 18)}
                  required
                  className="np-input"
                />
              </div>
            </div>

            {/* Location & City */}
            <div className="np-grid-2">
              <div className="np-field">
                <label className="np-label">Location *</label>
                <input
                  type="text"
                  name="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                  className="np-input"
                  placeholder="e.g. Kololo, Ntinda, Kisasi"
                />
              </div>

              <div className="np-field">
                <label className="np-label">City *</label>
                <select
                  name="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="np-select"
                >
                  {LOCATIONS.map((l) => (
                    <option key={l.slug} value={l.name}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Phone & WhatsApp */}
            <div className="np-grid-2">
              <div className="np-field">
                <label className="np-label">Phone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="np-input"
                  placeholder="+2567..."
                />
              </div>

              <div className="np-field">
                <label className="np-label">WhatsApp (if different)</label>
                <input
                  type="tel"
                  name="whatsapp"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="np-input"
                  placeholder="2567... (defaults to Phone)"
                />
              </div>
            </div>

            {/* Body Type & Complexion */}
            <div className="np-grid-2">
              <div className="np-field">
                <label className="np-label">Body Type</label>
                <select
                  value={bodyType}
                  onChange={(e) => setBodyType(e.target.value)}
                  className="np-select"
                >
                  {BODY_TYPES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="np-field">
                <label className="np-label">Complexion</label>
                <select
                  value={complexion}
                  onChange={(e) => setComplexion(e.target.value)}
                  className="np-select"
                >
                  {COMPLEXIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tier & Live Status */}
            <div className="np-grid-2">
              <div className="np-field">
                <label className="np-label">Listing Tier</label>
                <select
                  name="tier"
                  value={tier}
                  onChange={(e) => handleTierChange(e.target.value as any)}
                  className="np-select"
                >
                  <option value="Standard">Standard (10,000 UGX/wk)</option>
                  <option value="VIP">VIP (25,000 UGX/wk) ⭐</option>
                  <option value="VIP Spa">VIP Spa (35,000 UGX/wk) 💆</option>
                  <option value="Premium">Premium (50,000 UGX/wk) 💎</option>
                </select>
              </div>

              <div className="np-field">
                <label className="np-label">Activity Status</label>
                <select
                  name="status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="np-select"
                >
                  <option value="online">Online Now 🟢</option>
                  <option value="recent">Recently Active ⚪</option>
                </select>
              </div>
            </div>

            {/* Full Description */}
            <div className="np-field">
              <label className="np-label">Full Description</label>
              <textarea
                name="about"
                rows={4}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                className="np-textarea"
                placeholder="Describe services, availability, preferences, massage packages, and incall/outcall details..."
              />
            </div>

            {/* Services (comma-separated) + Quick Chips */}
            <div className="np-field">
              <label className="np-label">Services (comma-separated)</label>
              <input
                type="text"
                name="services"
                value={servicesText}
                onChange={(e) => setServicesText(e.target.value)}
                className="np-input"
                placeholder="Dating, Companionship, Massage"
              />
              <div className="np-service-chips">
                {QUICK_SERVICES.map((srv) => {
                  const active = servicesText.toLowerCase().includes(srv.toLowerCase());
                  return (
                    <button
                      key={srv}
                      type="button"
                      onClick={() => toggleQuickService(srv)}
                      className={`np-service-chip ${active ? 'active' : ''}`}
                    >
                      {active ? '✓ ' : '+ '}
                      {srv}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Verification Row */}
            <div className="np-grid-3">
              <div className="np-field">
                <label className="np-label">Payment Status</label>
                <select
                  name="paymentStatus"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as any)}
                  className="np-select"
                >
                  <option value="verified">Paid / Verified 🟢</option>
                  <option value="pending">Pending 🟡</option>
                  <option value="unpaid">Unpaid 🔴</option>
                </select>
              </div>

              <div className="np-field">
                <label className="np-label">Fee (UGX)</label>
                <input
                  type="number"
                  name="paymentAmount"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(parseInt(e.target.value, 10) || 0)}
                  className="np-input"
                />
              </div>

              <div className="np-field">
                <label className="np-label">Payment Ref</label>
                <input
                  type="text"
                  name="paymentRef"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className="np-input"
                  placeholder="MoMo / Tx ID"
                />
              </div>
            </div>

            {/* Checkboxes List (Bottom) */}
            <div className="np-checkbox-group">
              <label className="np-checkbox-row np-check-vip">
                <input
                  type="checkbox"
                  checked={isVip}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsVip(checked);
                    if (checked && tier === 'Standard') {
                      setTier('VIP');
                      setPaymentAmount(25000);
                    } else if (!checked && tier === 'VIP') {
                      setTier('Standard');
                      setPaymentAmount(10000);
                    }
                  }}
                />
                <span>⭐ VIP Profile (Top Pinned &amp; VIP Gold Badge)</span>
              </label>

              <label className="np-checkbox-row np-check-verified">
                <input
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                />
                <span>Verified Profile</span>
              </label>

              <label className="np-checkbox-row np-check-premium">
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                />
                <span>🔥 Boosted / Premium Profile (Priority Placement &amp; Badge)</span>
              </label>

              <label className="np-checkbox-row np-check-live">
                <input
                  type="checkbox"
                  checked={isApproved}
                  onChange={(e) => setIsApproved(e.target.checked)}
                />
                <span>Approved &amp; Live (Visible immediately on public site)</span>
              </label>

              <label className="np-checkbox-row np-check-live">
                <input
                  type="checkbox"
                  checked={isNew}
                  onChange={(e) => setIsNew(e.target.checked)}
                />
                <span>🆕 Mark as New Companion</span>
              </label>
            </div>

            {/* Full-Width Save Button */}
            <button
              type="submit"
              disabled={isPending || isUploading}
              className="np-submit-btn"
            >
              {isPending ? (
                <span className="btn-loading">
                  <span className="spinner" /> Saving Profile...
                </span>
              ) : isUploading ? (
                <span className="btn-loading">
                  <span className="spinner" /> Uploading Media...
                </span>
              ) : (
                'Save Profile'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
