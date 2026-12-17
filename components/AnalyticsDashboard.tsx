'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { LOCATIONS } from '@/data/locations';
import '@/app/admin/admin.css';

/**
 * Analytics Dashboard — contact-performance monitoring per escort.
 * KPI cards + per-escort table (WhatsApp taps, call taps, phone copies).
 * Data source: /api/admin/analytics (admin-cookie gated).
 */

type Range = 'today' | 'yesterday' | '7d' | '30d';

interface AnalyticsRow {
  profileId: number;
  name: string;
  location: string;
  photoUrl: string | null;
  whatsapp: number;
  calls: number;
  copies: number;
  total: number;
  lastContact: string | null;
}

interface Kpis {
  totalContacts: number;
  whatsapp: number;
  calls: number;
  copies: number;
  profilesContacted: number;
}

const RANGE_LABELS: Record<Range, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
};

function formatLastContact(iso: string | null): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '—';
  }
}

export default function AnalyticsDashboard() {
  const [range, setRange] = useState<Range>('today');
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [rows, setRows] = useState<AnalyticsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  const load = useCallback(async (r: Range) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/analytics?range=${r}`, { cache: 'no-store' });
      if (res.status === 401) {
        // Attempt a silent re-auth using the remembered passkey (same
        // heal as the main dashboard), then retry once.
        const storedKey = typeof window !== 'undefined' ? localStorage.getItem('ug_admin_key') : null;
        if (storedKey) {
          try {
            const reauth = await fetch('/api/admin/auth', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ passkey: storedKey }),
            });
            if (reauth.ok) {
              const retry = await fetch(`/api/admin/analytics?range=${r}`, { cache: 'no-store' });
              if (retry.ok) {
                const retryData = await retry.json();
                setKpis(retryData.kpis);
                setRows(retryData.breakdown || []);
                return;
              }
            }
          } catch {
            // fall through to error
          }
        }
        setError('Admin session expired. Refresh the page to log in again.');
        setKpis(null);
        setRows([]);
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setKpis(data.kpis);
      setRows(data.breakdown || []);
    } catch (err: any) {
      setError('Failed to load analytics. ' + (err?.message || ''));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(range);
  }, [range, load]);

  const filteredRows = rows.filter((row) => {
    if (selectedCity && !row.location.toLowerCase().includes(selectedCity.toLowerCase())) {
      return false;
    }
    if (search && !row.name.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <section className="analytics-section" aria-label="Contact analytics">
      {/* ══ Time range filters + refresh ══ */}
      <div className="analytics-controls">
        <div className="analytics-range-group" role="group" aria-label="Time range">
          {(Object.keys(RANGE_LABELS) as Range[]).map((r) => (
            <button
              key={r}
              type="button"
              className={`analytics-range-btn ${range === r ? 'active' : ''}`}
              onClick={() => setRange(r)}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="analytics-refresh-btn"
          onClick={() => load(range)}
          aria-label="Refresh analytics"
          title="Refresh"
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
        </button>
      </div>

      {error && <div className="analytics-error">{error}</div>}

      {/* ══ KPI cards ══ */}
      {kpis ? (
        <div className="analytics-kpis">
          <div className="analytics-kpi">
            <span className="kpi-label">Total contacts</span>
            <span className="kpi-value">{kpis.totalContacts}</span>
          </div>
          <div className="analytics-kpi kpi-whatsapp">
            <span className="kpi-label">WhatsApp taps</span>
            <span className="kpi-value">{kpis.whatsapp}</span>
          </div>
          <div className="analytics-kpi kpi-call">
            <span className="kpi-label">Call taps (mobile)</span>
            <span className="kpi-value">{kpis.calls}</span>
          </div>
          <div className="analytics-kpi kpi-copy">
            <span className="kpi-label">Phone copies (desktop)</span>
            <span className="kpi-value">{kpis.copies}</span>
          </div>
          <div className="analytics-kpi kpi-unique">
            <span className="kpi-label">Escorts contacted</span>
            <span className="kpi-value">{kpis.profilesContacted}</span>
          </div>
        </div>
      ) : (
        !error && <div className="analytics-empty">No analytics data yet.</div>
      )}

      {/* ══ Search / city filter ══ */}
      <div className="analytics-filters">
        <input
          type="text"
          className="analytics-search"
          placeholder="Search escort by name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="analytics-city-select"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          aria-label="Filter by city"
        >
          <option value="">All cities</option>
          {LOCATIONS.map((loc) => (
            <option key={loc.slug} value={loc.name}>
              {loc.name}
            </option>
          ))}
        </select>
      </div>

      {/* ══ Per-escort table ══ */}
      <div className="analytics-table-wrap">
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Escort</th>
              <th>Location</th>
              <th className="num">WhatsApp</th>
              <th className="num">Calls</th>
              <th className="num">Copies</th>
              <th className="num">Total</th>
              <th>Last contact</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="analytics-loading-cell">
                  Loading analytics…
                </td>
              </tr>
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="analytics-loading-cell">
                  No contact events for this period yet.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.profileId}>
                  <td>
                    <a
                      href={`/profile/${row.profileId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="analytics-profile-link"
                    >
                      {row.name}
                    </a>
                  </td>
                  <td className="analytics-loc">{row.location}</td>
                  <td className="num analytics-wa">{row.whatsapp}</td>
                  <td className="num analytics-call">{row.calls}</td>
                  <td className="num analytics-copy">{row.copies}</td>
                  <td className="num analytics-total">{row.total}</td>
                  <td className="analytics-last">{formatLastContact(row.lastContact)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="analytics-note">
        📊 Tracking started when this feature was deployed. “Phone copies” are counted when desktop
        users tap the Call button (the number is copied to their clipboard). WhatsApp and Call taps
        come from profile cards and profile pages.
      </p>
    </section>
  );
}