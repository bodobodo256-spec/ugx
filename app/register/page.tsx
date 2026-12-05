'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { createProfile } from '@/app/actions/profiles';
import { compressImage } from '@/lib/image-compress';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [age, setAge] = useState(21);
  const [location, setLocation] = useState('Kololo, Kampala');
  const [category, setCategory] = useState('Adult Hookup');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [bio, setBio] = useState('');
  const [tier, setTier] = useState<'Standard' | 'VIP'>('VIP');
  const [step, setStep] = useState<'package' | 'form'>('package');
  const [paymentRef, setPaymentRef] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [servicesList, setServicesList] = useState<string[]>([
    'Private Hookups',
    'Overnight Companionship',
    'Relaxing Body Massage',
    'Private Hotel Incall',
  ]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const photoFileRef = useRef<File | null>(null);

  // Gallery state
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

  // Video state
  const [videoFiles, setVideoFiles] = useState<File[]>([]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const optimized = await compressImage(file);
      photoFileRef.current = optimized;
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotoPreview(event.target.result as string);
        }
      };
      reader.readAsDataURL(optimized);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const optimized: File[] = [];
    for (const f of files) {
      optimized.push(await compressImage(f));
    }

    setGalleryFiles(prev => [...prev, ...optimized]);
    const previews = optimized.map(f => URL.createObjectURL(f));
    setGalleryPreviews(prev => [...prev, ...previews]);
  };

  const removeGallery = (idx: number) => {
    setGalleryFiles(prev => prev.filter((_, i) => i !== idx));
    setGalleryPreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const MAX_VIDEO_SIZE = 4.5 * 1024 * 1024;
    const valid: File[] = [];

    for (const f of files) {
      if (f.size > MAX_VIDEO_SIZE) {
        setError(`Video "${f.name}" is ${(f.size / 1024 / 1024).toFixed(1)}MB. Max video upload size is 4.5MB.`);
      } else {
        valid.push(f);
      }
    }

    if (valid.length) {
      setVideoFiles(prev => [...prev, ...valid]);
    }
  };

  const removeVideo = (idx: number) => {
    setVideoFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const toggleService = (service: string) => {
    setServicesList(prev =>
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Derive city from location string (e.g. "Kololo, Kampala" → "Kampala")
      const cityPart = location.includes(',') ? location.split(',').pop()!.trim() : location.trim();

      const formData = new FormData();
      formData.set('name',        name);
      formData.set('age',         String(age));
      formData.set('location',    location);
      formData.set('city',        cityPart);
      formData.set('tier',        tier);
      formData.set('category',    category);
      formData.set('services',    servicesList.join(', '));
      formData.set('phone',       phone);
      formData.set('whatsapp',    whatsapp);
      formData.set('about',       bio);
      formData.set('payment_ref', paymentRef);
      if (photoFileRef.current) {
        formData.set('photo', photoFileRef.current);
      }
      // Gallery photos
      galleryFiles.forEach(f => formData.append('gallery', f));
      // Videos
      videoFiles.forEach(f => formData.append('videos', f));

      const result = await createProfile(formData);

      setIsLoading(false);
      if (result.success) {
        setIsSubmitted(true);
        window.scrollTo({ top: 120, behavior: 'smooth' });
      } else {
        setError('error' in result ? result.error : 'Unknown error');
      }
    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || 'A network error occurred while submitting. Please try again.');
    }
  };


  return (
    <div className="register-wrapper">
      {/* ══ HEADER ══ */}
      <div className="register-header">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          <img
            src="/logo.png"
            alt="Uganda Escorts Hub Logo"
            style={{
              width: '76px',
              height: '76px',
            }}
          />
        </div>
        <div>
          <span className="become-escort-badge">💋 Become an Escort / Adult Companion</span>
        </div>
        <h1>Become an Escort — <span>{step === 'package' ? 'Choose Your Package' : 'Create Your Profile'}</span></h1>
        {/* Uganda flag accent ribbon */}
        <div className="uganda-tri-bar" style={{ justifyContent: 'center', margin: '0.6rem auto 1rem' }} aria-hidden="true">
          <span className="bar-stripe bar-black"></span>
          <span className="bar-stripe bar-yellow"></span>
          <span className="bar-stripe bar-red"></span>
        </div>
        <p>
          {step === 'package'
            ? "Join Uganda's #1 verified adult hookup and escort platform. Select your weekly package below to start your application and receive direct inquiries from clients across Uganda."
            : "Complete your profile information below. Once submitted, your profile will be verified and published within minutes."}
        </p>
      </div>

      {/* ══ STEP 1: PACKAGES SCREEN ══ */}
      {step === 'package' && (
        <div className="package-selection-screen">
          <div className="packages-intro-box">
            <h2>Select Your Weekly Membership Package</h2>
            <p style={{ color: 'var(--gray-4)', fontSize: '0.92rem', maxWidth: '580px', margin: '0.5rem auto 0', lineHeight: 1.5 }}>
              Choose your preferred tier to proceed to the registration form. You keep 100% of your earnings and set your own rates.
            </p>
          </div>

          <div className="packages-grid-step1">
            {/* ── STANDARD ESCORT (10,000shs) — GREEN THEME ── */}
            <div className="pkg-card pkg-card--standard">
              <div>
                <span className="pkg-badge pkg-badge--standard">Standard Membership</span>
                <h3 className="pkg-title">Standard Escort</h3>
                <p className="pkg-desc">Essential directory presence for verified ladies ready to receive calls &amp; hookups.</p>
                
                <div className="pkg-price-wrap">
                  <span className="pkg-price--standard">10,000shs</span>
                  <span className="pkg-cycle">/ weekly</span>
                </div>

                <ul className="pkg-features">
                  <li>
                    <span className="pkg-check--green">✓</span>
                    <span>Standard directory listing across all Ugandan cities</span>
                  </li>
                  <li>
                    <span className="pkg-check--green">✓</span>
                    <span>Direct Phone Calls &amp; WhatsApp contact buttons on your card</span>
                  </li>
                  <li>
                    <span className="pkg-check--green">✓</span>
                    <span>Unlimited profile views &amp; client inquiries</span>
                  </li>
                  <li>
                    <span className="pkg-check--green">✓</span>
                    <span>Full bio, services list &amp; photo gallery upload</span>
                  </li>
                  <li>
                    <span className="pkg-check--green">✓</span>
                    <span>7 days active verified display</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                className="pkg-cta-btn pkg-cta-btn--standard"
                onClick={() => {
                  setTier('Standard');
                  setStep('form');
                  window.scrollTo({ top: 120, behavior: 'smooth' });
                }}
              >
                Select Standard (10,000shs) →
              </button>
            </div>

            {/* ── VIP ELITE ESCORT (25,000shs) — GOLD THEME ── */}
            <div className="pkg-card pkg-card--vip">
              <div>
                <span className="pkg-badge pkg-badge--vip">⭐ Maximum Visibility • Recommended</span>
                <h3 className="pkg-title">⭐ VIP Elite Escort</h3>
                <p className="pkg-desc">Top featured placement, prominent spotlight &amp; up to 10x more client inquiries.</p>
                
                <div className="pkg-price-wrap">
                  <span className="pkg-price--vip">25,000shs</span>
                  <span className="pkg-cycle">/ weekly</span>
                </div>

                <ul className="pkg-features">
                  <li>
                    <span className="pkg-check--gold">⭐</span>
                    <span><strong>Pinned to ⭐ VIP Top Grid</strong> on homepage</span>
                  </li>
                  <li>
                    <span className="pkg-check--gold">⭐</span>
                    <span><strong>Gold VIP Badge</strong> &amp; distinctive visual spotlight</span>
                  </li>
                  <li>
                    <span className="pkg-check--gold">⭐</span>
                    <span><strong>Green Verified Checkmark</strong> on your card</span>
                  </li>
                  <li>
                    <span className="pkg-check--gold">⭐</span>
                    <span><strong>10x More Direct Inquiries</strong> on WhatsApp &amp; calls</span>
                  </li>
                  <li>
                    <span className="pkg-check--gold">⭐</span>
                    <span>Priority placement in all city &amp; location search filters</span>
                  </li>
                  <li>
                    <span className="pkg-check--gold">⭐</span>
                    <span>Multi-photo gallery &amp; video showcase preview support</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                className="pkg-cta-btn pkg-cta-btn--vip"
                onClick={() => {
                  setTier('VIP');
                  setStep('form');
                  window.scrollTo({ top: 120, behavior: 'smooth' });
                }}
              >
                Select VIP Elite (25,000shs) →
              </button>
            </div>
          </div>

          {/* Reassurance strip */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.25rem 1.5rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            textAlign: 'center'
          }}>
            <div>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🔒</div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.88rem' }}>100% Discreet &amp; Private</div>
              <div style={{ color: 'var(--gray-4)', fontSize: '0.78rem' }}>Your data &amp; phone contacts are securely handled</div>
            </div>
            <div>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>💰</div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.88rem' }}>Direct Client Payments</div>
              <div style={{ color: 'var(--gray-4)', fontSize: '0.78rem' }}>You set your rates. Zero commission deducted</div>
            </div>
            <div>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>⚡</div>
              <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.88rem' }}>Fast Activation</div>
              <div style={{ color: 'var(--gray-4)', fontSize: '0.78rem' }}>Direct activation upon payment to 0707683295</div>
            </div>
          </div>
        </div>
      )}

      {/* ══ STEP 2: APPLICATION FORM ══ */}
      {step === 'form' && (
        <>
          {/* Top Selection Bar */}
          <div className="package-selected-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-change-pkg"
                onClick={() => {
                  setStep('package');
                  window.scrollTo({ top: 120, behavior: 'smooth' });
                }}
              >
                ← Change Package
              </button>
              <span style={{ fontSize: '0.85rem', color: 'var(--gray-4)' }}>Selected Plan:</span>
              <span
                style={{
                  background: tier === 'VIP' ? 'rgba(255, 214, 0, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                  border: `1px solid ${tier === 'VIP' ? '#FFD600' : '#10B981'}`,
                  color: tier === 'VIP' ? '#FFD600' : '#10B981',
                  padding: '0.25rem 0.85rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 800
                }}
              >
                {tier === 'VIP' ? '⭐ VIP Elite Escort — 25,000shs / week' : 'Standard Escort — 10,000shs / week'}
              </span>
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--gray-4)' }}>Step 2 of 2: Application Details</span>
          </div>

          {/* Success Banner */}
          {isSubmitted && (
            <div className="form-success-banner active" id="successBanner">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <div>
                <strong>Profile Submitted Successfully!</strong>
                <p style={{ margin: 0, fontSize: '0.85rem', opacity: 0.95 }}>
                  Thank you, {name}! Your {tier === 'VIP' ? 'VIP Elite' : 'Standard'} escort profile ({tier === 'VIP' ? '25,000 UGX' : '10,000 UGX'}/weekly) has been submitted. Our admin will verify your payment to <strong>0707683295</strong> and approve your listing shortly.
                </p>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="form-success-banner active" style={{ background: 'linear-gradient(135deg, #c0392b, #e74c3c)' }} id="errorBanner">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <div>
                <strong>Submission Failed</strong>
                <p style={{ margin: 0, fontSize: '0.82rem', opacity: 0.9 }}>{error}</p>
              </div>
            </div>
          )}

          <div className="register-layout">

        {/* ══ FORM COLUMN ══ */}
        <div className="form-card">
          <form id="createProfileForm" onSubmit={handleSubmit}>

            {/* Section 1: Basic Info */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                </svg>
                1. Basic Information
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="profileName">
                    Profile Name / Nickname <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    id="profileName"
                    className="form-input"
                    placeholder="e.g. Angel, Princess Joy, Sheila"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="profileAge">
                    Age <span className="req">* (18+)</span>
                  </label>
                  <input
                    type="number"
                    id="profileAge"
                    className="form-input"
                    min="18"
                    max="65"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="profileLocation">
                    Primary City / Area <span className="req">*</span>
                  </label>
                  <select
                    id="profileLocation"
                    className="form-select"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    required
                  >
                    <option value="Kololo, Kampala">Kampala — Kololo</option>
                    <option value="Nakasero, Kampala">Kampala — Nakasero</option>
                    <option value="Makindye, Kampala">Kampala — Makindye</option>
                    <option value="Kawempe, Kampala">Kampala — Kawempe</option>
                    <option value="Ntinda, Kampala">Kampala — Ntinda</option>
                    <option value="Kira">Kira</option>
                    <option value="Wakiso">Wakiso</option>
                    <option value="Mukono">Mukono</option>
                    <option value="Entebbe">Entebbe</option>
                    <option value="Nansana">Nansana</option>
                    <option value="Jinja">Jinja</option>
                    <option value="Mbarara">Mbarara</option>
                    <option value="Gulu">Gulu</option>
                    <option value="Arua">Arua</option>
                    <option value="Lira">Lira</option>
                    <option value="Fort Portal">Fort Portal</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="profileCategory">
                    Category <span className="req">*</span>
                  </label>
                  <select
                    id="profileCategory"
                    className="form-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Adult Hookup">Adult Hookup</option>
                    <option value="VIP Escort">VIP Escort</option>
                    <option value="Massage & Spa">Massage &amp; Spa</option>
                    <option value="Private Companion">Private Companion</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Contact Details */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 15.5c-1.2 0-2.4-.2-3.6-.6-.3-.1-.7 0-1 .2l-2.2 2.2c-2.8-1.4-5.1-3.8-6.6-6.6l2.2-2.2c.3-.3.4-.7.2-1-.3-1.1-.5-2.3-.5-3.5 0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1 0 9.4 7.6 17 17 17 .6 0 1-.4 1-1v-3.5c0-.6-.4-1-1-1zM19 12h2c0-4.97-4.03-9-9-9v2c3.87 0 7 3.13 7 7zm-4 0h2c0-2.76-2.24-5-5-5v2c1.66 0 3 1.34 3 3z"/>
                </svg>
                2. Direct Contact Details
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="profilePhone">
                    Direct Phone Number (for calls) <span className="req">*</span>
                  </label>
                  <input
                    type="tel"
                    id="profilePhone"
                    className="form-input"
                    placeholder="+256 700 000 000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="profileWhatsApp">
                    WhatsApp Number <span className="req">*</span>
                  </label>
                  <input
                    type="tel"
                    id="profileWhatsApp"
                    className="form-input"
                    placeholder="256 700 000 000"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Bio */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                </svg>
                3. About You &amp; Bio
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="profileBio">
                  Bio / Headline Description <span className="req">*</span>
                </label>
                <textarea
                  id="profileBio"
                  className="form-textarea"
                  placeholder="Describe your personality, what makes your company special..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Section 4: Services Offered */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                4. Services Offered
              </div>
              <div className="service-pills">
                <label className="service-pill-label selected"><input type="checkbox" defaultChecked /> Private Hookups</label>
                <label className="service-pill-label selected"><input type="checkbox" defaultChecked /> Overnight Companionship</label>
                <label className="service-pill-label selected"><input type="checkbox" defaultChecked /> Relaxing Body Massage</label>
                <label className="service-pill-label"><input type="checkbox" /> Travel / Weekend Companion</label>
                <label className="service-pill-label selected"><input type="checkbox" defaultChecked /> Private Hotel Incall</label>
                <label className="service-pill-label"><input type="checkbox" /> Discreet Outcall</label>
                <label className="service-pill-label"><input type="checkbox" /> Events &amp; Parties</label>
              </div>
            </div>

            {/* Section 5: Choose Listing Tier */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
                </svg>
                5. Selected Membership Package
              </div>
              <div className="tier-plans-grid">
                {/* Standard (Green Theme) */}
                <label
                  className={`tier-plan-card tier-plan-card--standard ${tier === 'Standard' ? 'active' : ''}`}
                  onClick={() => setTier('Standard')}
                >
                  <input
                    type="radio"
                    name="planTier"
                    value="Standard"
                    className="tier-plan-radio"
                    checked={tier === 'Standard'}
                    onChange={() => setTier('Standard')}
                    style={{ accentColor: '#10B981' }}
                  />
                  <div className="tier-plan-title">Standard Escort</div>
                  <div className="tier-plan-price" style={{ color: '#10B981', fontWeight: 800 }}>
                    10,000shs <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--gray-4)' }}>/ weekly</span>
                  </div>
                  <ul className="tier-plan-features">
                    <li>✓ Standard directory listing</li>
                    <li>✓ Direct Phone Calls &amp; WhatsApp</li>
                    <li>✓ Unlimited profile views</li>
                    <li>✓ 7 days active verified display</li>
                  </ul>
                </label>

                {/* VIP (Gold Theme) */}
                <label
                  className={`tier-plan-card tier-plan-card--vip ${tier === 'VIP' ? 'active' : ''}`}
                  onClick={() => setTier('VIP')}
                >
                  <input
                    type="radio"
                    name="planTier"
                    value="VIP"
                    className="tier-plan-radio"
                    checked={tier === 'VIP'}
                    onChange={() => setTier('VIP')}
                    style={{ accentColor: '#FFD600' }}
                  />
                  <div className="tier-plan-title">⭐ VIP Elite Escort</div>
                  <div className="tier-plan-price" style={{ color: '#FFD600', fontWeight: 800 }}>
                    25,000shs <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--gray-4)' }}>/ weekly</span>
                  </div>
                  <ul className="tier-plan-features">
                    <li>⭐ Pinned in ⭐ VIP Top Grid</li>
                    <li>⭐ Gold VIP Badge &amp; Visual Glow</li>
                    <li>⭐ Green Verified Checkmark</li>
                    <li>⭐ 10x More Direct Inquiries</li>
                    <li>⭐ Priority placement on home page</li>
                  </ul>
                </label>
              </div>
            </div>

            {/* Section 6: Payment Details */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                </svg>
                6. Weekly Payment Verification
              </div>
              <div style={{
                background: tier === 'VIP' ? 'rgba(255, 214, 0, 0.06)' : 'rgba(16, 185, 129, 0.06)',
                border: `1.5px solid ${tier === 'VIP' ? '#FFD600' : '#10B981'}`,
                borderRadius: '12px',
                padding: '1.25rem',
                marginBottom: '1.25rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>
                  <span style={{ color: '#FFF', fontWeight: 600 }}>Plan Selected:</span>
                  <span style={{ color: tier === 'VIP' ? '#FFD600' : '#10B981', fontWeight: 800, fontSize: '1.1rem' }}>
                    {tier === 'VIP' ? '⭐ VIP Elite — 25,000shs / week' : 'Standard Escort — 10,000shs / week'}
                  </span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--gray-5)', margin: '0 0 1rem 0', lineHeight: 1.5 }}>
                  Please send your weekly fee (<strong style={{ color: tier === 'VIP' ? '#FFD600' : '#10B981' }}>{tier === 'VIP' ? '25,000shs' : '10,000shs'}</strong>) to our official Mobile Money / Airtel Money number below:
                </p>

                <div style={{
                  background: '#141414',
                  border: `2px solid ${tier === 'VIP' ? '#FFD600' : '#10B981'}`,
                  borderRadius: '12px',
                  padding: '1.1rem 1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1.15rem'
                }}>
                  <div>
                    <div style={{ color: tier === 'VIP' ? '#FFD600' : '#10B981', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Official Mobile Money / Airtel Money Number
                    </div>
                    <div style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 900, letterSpacing: '1px', marginTop: '0.2rem' }}>
                      0707683295
                    </div>
                    <div style={{ color: 'var(--gray-4)', fontSize: '0.82rem', marginTop: '0.2rem' }}>
                      Account Name: <strong style={{ color: '#fff' }}>Uganda Escorts Hub</strong>
                    </div>
                  </div>
                  <div style={{
                    background: tier === 'VIP' ? 'rgba(255, 214, 0, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    color: tier === 'VIP' ? '#FFD600' : '#10B981',
                    padding: '0.5rem 1rem',
                    borderRadius: '10px',
                    fontSize: '0.88rem',
                    fontWeight: 800,
                    border: `1px solid ${tier === 'VIP' ? 'rgba(255,214,0,0.3)' : 'rgba(16,185,129,0.3)'}`
                  }}>
                    Amount: {tier === 'VIP' ? '25,000 UGX' : '10,000 UGX'}
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="paymentRef">
                    Payment Reference / Sender Phone Number <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    id="paymentRef"
                    className="form-input"
                    placeholder="e.g. 0707XXXXXX or Mobile Money Tx ID"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    required
                  />
                  <small style={{ color: 'var(--gray-4)', fontSize: '0.78rem', marginTop: '6px', display: 'block' }}>
                    Enter the phone number you used to send Mobile Money to <strong>0707683295</strong> or your transaction ID so the admin activates your profile immediately.
                  </small>
                </div>
              </div>
            </div>

            {/* Section 7: Photo Upload */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                </svg>
                7. Upload Portrait Photos
              </div>
              <label className="upload-dropzone">
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <div className="upload-title">Click to upload your portrait photos</div>
                <div className="upload-hint">JPG, PNG or WEBP (Photos with clear face view get verified fastest)</div>
                <input
                  type="file"
                  className="upload-input"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                />
              </label>
            </div>

            {/* Section 8: Gallery Photos */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22 16V4c0-1.1-.9-2-2-2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2zm-11-4l2.03 2.71L16 11l4 5H8l3-4zM2 6v14c0 1.1.9 2 2 2h14v-2H4V6H2z"/>
                </svg>
                8. Gallery Photos (Optional)
              </div>
              <label className="upload-dropzone">
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
                <div className="upload-title">Add gallery photos</div>
                <div className="upload-hint">Select multiple photos at once — shown in your profile gallery tab</div>
                <input
                  type="file"
                  className="upload-input"
                  accept="image/*"
                  multiple
                  onChange={handleGalleryUpload}
                />
              </label>
              {galleryPreviews.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--yellow)', marginBottom: '0.6rem', fontWeight: 600 }}>
                    {galleryPreviews.length} photo{galleryPreviews.length !== 1 ? 's' : ''} queued
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: '0.5rem' }}>
                    {galleryPreviews.map((url, idx) => (
                      <div key={idx} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', aspectRatio: '1', background: '#1a1a1a', border: '2px solid var(--yellow)' }}>
                        <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button
                          type="button"
                          onClick={() => removeGallery(idx)}
                          style={{ position: 'absolute', top: '3px', right: '3px', background: 'rgba(255,59,48,0.9)', border: 'none', borderRadius: '50%', width: '20px', height: '20px', color: '#fff', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >×</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Section 9: Videos */}
            <div className="form-section">
              <div className="form-section-title">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/>
                </svg>
                9. Videos (Optional)
              </div>
              <label className="upload-dropzone">
                <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="23 7 16 12 23 17 23 7"/>
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                </svg>
                <div className="upload-title">Upload video clips</div>
                <div className="upload-hint">MP4, MOV, WebM — shown in the videos tab of your profile</div>
                <input
                  type="file"
                  className="upload-input"
                  accept="video/*"
                  multiple
                  onChange={handleVideoUpload}
                />
              </label>
              {videoFiles.length > 0 && (
                <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.82rem', color: 'var(--yellow)', fontWeight: 600 }}>{videoFiles.length} video{videoFiles.length !== 1 ? 's' : ''} queued</div>
                  {videoFiles.map((f, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#111', borderRadius: '8px', padding: '0.5rem 0.75rem', border: '1px solid #2a2a2a' }}>
                      <span>🎥</span>
                      <span style={{ flex: 1, fontSize: '0.8rem', color: '#ccc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                      <span style={{ fontSize: '0.72rem', color: '#888' }}>{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                      <button
                        type="button"
                        onClick={() => removeVideo(idx)}
                        style={{ background: 'rgba(255,59,48,0.15)', border: '1px solid rgba(255,59,48,0.4)', borderRadius: '6px', color: '#FF3B30', fontSize: '0.75rem', padding: '2px 8px', cursor: 'pointer' }}
                      >Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Terms & Submit */}

            <div className="terms-agreement">
              <input type="checkbox" id="agreeTerms" required defaultChecked />
              <label htmlFor="agreeTerms">
                I confirm that I am at least 18 years old, and I consent to having my profile information and photos published on Uganda Escorts Hub.
              </label>
            </div>

            <button type="submit" className="form-submit-btn" disabled={isLoading}>
              {isLoading ? '⏳ Submitting...' : '✨ Publish My Profile Now'}
            </button>
          </form>
        </div>

        {/* ══ LIVE PREVIEW STICKY COLUMN ══ */}
        <div className="preview-sticky">
          <div className="preview-title">
            <span>Live Card Preview</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--yellow)' }}>Updates Live ⚡</span>
          </div>

          {/* Interactive Preview Card */}
          <article className={`profile-card ${tier === 'VIP' ? 'pcard-vip' : ''}`} id="previewCard">
            <div className="card-shell">
              <a href="#" className="card-main-link" onClick={(e) => e.preventDefault()}>
                <div className="card-img-wrap">
                  <img
                    id="previewPhoto"
                    className="card-photo"
                    width={320}
                    height={480}
                    src={photoPreview}
                    alt="Profile Preview"
                  />
                  <div className="card-topbar">
                    <div className="card-media-counts">
                      <span className="media-badge">6 pics</span>
                      <span className="media-badge">2 vids</span>
                    </div>
                    <span className={`card-tier ${tier === 'VIP' ? 'tier-vip' : 'tier-standard'}`} id="previewTier">
                      {tier}
                    </span>
                  </div>
                  <div className="card-about-overlay">
                    <p id="previewAbout">{bio || 'Your bio preview...'}</p>
                  </div>
                  <div className="card-name-row">
                    <div className="card-name" id="previewName">{name || 'Your Name'}</div>
                    <span className="card-badge-new">New</span>
                  </div>
                </div>
                <div className="card-details">
                  <div className="card-location">
                    <svg className="card-icon" viewBox="0 0 24 24">
                      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/>
                      <circle cx="12" cy="10" r="2.4"/>
                    </svg>
                    <span id="previewLoc">{location}</span>
                  </div>
                  <div className="card-status-row">
                    <span className="labels">
                      <span className="label label-new">NEW</span>
                      <span className="label label-verified">VERIFIED</span>
                    </span>
                    <span className="card-status status-online">
                      <i className="status-dot"></i> Online Now
                    </span>
                  </div>
                </div>
              </a>
              <div className="card-actions">
                <a className="card-action action-call" href="#" onClick={(e) => e.preventDefault()}>
                  <svg className="action-icon" viewBox="0 0 24 24">
                    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z"/>
                  </svg>
                  <span>Call</span>
                </a>
                <a className="card-action action-whatsapp" href="#" onClick={(e) => e.preventDefault()}>
                  <svg className="action-icon action-icon-wa" viewBox="0 0 24 24">
                    <path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 20.7l1.4-4.8A8.5 8.5 0 1 1 20.5 11.8Z"/>
                    <path d="M8.2 7.5c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.8 2c.1.3.1.5-.1.7l-.6.8c-.2.2-.1.4 0 .6.5 1 1.3 1.8 2.3 2.3.2.1.4.2.6 0l.9-1c.2-.2.4-.2.7-.1l1.9.9c.3.1.4.3.4.5 0 .3-.2 1.5-.8 2-.5.5-1.2.7-2 .7-1.2 0-3-.7-4.8-2.3-2.1-1.9-3.4-4.3-3.4-5.7 0-.7.2-1.1.4-1.4Z"/>
                  </svg>
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </>
  )}
</div>
  );
}
