// src/features/mission-control-v4/LeftPipelineScreen.tsx
// Monitor 1 — Opportunity Summary
// Focused single-opportunity view with prev/next navigation.
// Crossfade on opportunity change via key prop on content wrapper.

import React from 'react';

export interface Opportunity {
  id: string;
  title: string;
  platform: string;
  momentum: 'exploding' | 'rising' | 'cooling' | 'steady';
  urgency: 'high' | 'medium' | 'low';
  stage: 'tracking' | 'evaluating' | 'planning' | 'creating' | 'publishing' | 'monetizing' | 'won' | 'paused' | 'dropped';
  confidence: number;
  estimatedUpside: string;
  category: string;
  savedAgo: string;
  summary: string;
  bestMove: string;
  format: string;
  hook: string;
  timing: string;
  monetizationPath: string;
  primaryDriver: string;
  keyRisk: string;
  whyNow: string;
  audienceSignal: string;
  imageUrl?: string;
  archived: boolean;
}

interface Props {
  items: Opportunity[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  query: string;           // kept for interface compat with MissionControlPage
  setQuery: (v: string) => void;
}

const MOM_COLOR: Record<string, string> = {
  exploding: '#f97316', rising: '#4ade80', cooling: '#94a3b8', steady: '#60a5fa',
};

const URG_BG: Record<string, string> = {
  high:   'rgba(249,115,22,0.12)',
  medium: 'rgba(250,204,21,0.1)',
  low:    'rgba(74,222,128,0.1)',
};

const URG_COLOR: Record<string, string> = {
  high: '#f97316', medium: '#facc15', low: '#4ade80',
};

export default function LeftPipelineScreen({ items, selectedId, onSelect }: Props) {
  const currentIndex = items.findIndex(i => i.id === selectedId);
  const selected = currentIndex >= 0 ? items[currentIndex] : items[0] ?? null;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < items.length - 1;

  if (items.length === 0) {
    return (
      <div className="mcv4-panel" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'rgba(162,246,255,0.22)', fontSize: 9, lineHeight: 1.7 }}>
          No opportunities saved yet.<br />Save from Predict to begin.
        </div>
      </div>
    );
  }

  if (!selected) return null;

  return (
    <div className="mcv4-panel" style={{ padding: 0 }}>

      {/* Image — 50% height, always shown when available */}
      <div style={{ flexShrink: 0, height: '50%', position: 'relative', overflow: 'hidden' }}>
        {selected.imageUrl ? (
          // key triggers CSS fade animation on opportunity change
          <img
            key={selected.id + '-img'}
            src={selected.imageUrl}
            alt={selected.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', display: 'block' }}
            className="mcv4-opp-fade"
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            background: 'linear-gradient(135deg, rgba(162,246,255,0.04), rgba(0,0,0,0.4))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontSize: 8, color: 'rgba(162,246,255,0.2)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Visual generating
            </span>
          </div>
        )}

        {/* Gradient overlay + title on image */}
        <div
          key={selected.id + '-overlay'}
          className="mcv4-opp-fade"
          style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: '22px 9px 7px',
            background: 'linear-gradient(to top, rgba(3,7,13,0.97) 0%, transparent 100%)',
          }}
        >
          <div style={{ fontSize: '9px', fontWeight: 700, color: '#ecf5f7', lineHeight: 1.3, marginBottom: 3,
            overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {selected.title}
          </div>
          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            <span style={{ fontSize: 7, fontWeight: 800, color: MOM_COLOR[selected.momentum] || '#aaa', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {selected.momentum}
            </span>
            <span style={{ fontSize: 7, color: 'rgba(162,246,255,0.45)' }}>{selected.confidence}% conf</span>
            <span style={{ fontSize: 7, color: 'rgba(162,246,255,0.4)', marginLeft: 'auto' }}>{selected.estimatedUpside}</span>
          </div>
        </div>
      </div>

      {/* Details — bottom 50%, crossfade on change */}
      <div
        key={selected.id + '-details'}
        className="mcv4-opp-fade"
        style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '8px 9px 6px' }}
      >
        {/* Panel header row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6, flexShrink: 0 }}>
          <span style={{ fontSize: 7, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(162,246,255,0.45)' }}>
            Opportunity
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{
              padding: '1px 6px', borderRadius: 999,
              background: URG_BG[selected.urgency],
              border: `1px solid ${URG_COLOR[selected.urgency]}33`,
              fontSize: 7, fontWeight: 700, color: URG_COLOR[selected.urgency],
              textTransform: 'uppercase', letterSpacing: '0.05em',
            }}>
              {selected.urgency}
            </span>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="mcv4-scroll" style={{ flex: 1 }}>

          {/* Why Now */}
          <div style={{ marginBottom: 7 }}>
            <span className="mcv4-kicker">Why Now</span>
            <p style={{ margin: '2px 0 0', fontSize: 8, color: 'rgba(236,245,247,0.72)', lineHeight: 1.5 }}>
              {selected.whyNow}
            </p>
          </div>

          {/* Key stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 7 }}>
            {[
              { label: 'Upside',    value: selected.estimatedUpside },
              { label: 'Timing',    value: selected.timing },
              { label: 'Platform',  value: selected.platform },
              { label: 'Format',    value: selected.format },
            ].map(({ label, value }) => (
              <div key={label} style={{
                padding: '4px 6px', background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(162,246,255,0.07)', borderRadius: 5,
              }}>
                <span className="mcv4-kicker">{label}</span>
                <div style={{ fontSize: 8, color: 'rgba(236,245,247,0.72)', marginTop: 1, lineHeight: 1.3 }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Risk */}
          <div style={{ marginBottom: 6, padding: '4px 6px', background: 'rgba(248,113,113,0.04)', border: '1px solid rgba(248,113,113,0.12)', borderRadius: 5 }}>
            <span className="mcv4-kicker" style={{ color: 'rgba(248,113,113,0.5)' }}>Key Risk</span>
            <div style={{ fontSize: 8, color: 'rgba(236,245,247,0.65)', marginTop: 1, lineHeight: 1.35 }}>
              {selected.keyRisk}
            </div>
          </div>

        </div>

        {/* Prev / Next nav */}
        {items.length > 1 && (
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5, paddingTop: 6, borderTop: '1px solid rgba(162,246,255,0.07)', marginTop: 4 }}>
            <button className="mcv4-nav-btn" type="button" disabled={!hasPrev}
              onClick={() => hasPrev && onSelect(items[currentIndex - 1].id)}>
              ←
            </button>
            <span style={{ flex: 1, textAlign: 'center', fontSize: 7, color: 'rgba(162,246,255,0.35)', letterSpacing: '0.07em' }}>
              {currentIndex + 1} of {items.length}
            </span>
            <button className="mcv4-nav-btn" type="button" disabled={!hasNext}
              onClick={() => hasNext && onSelect(items[currentIndex + 1].id)}>
              →
            </button>
          </div>
        )}
      </div>

    </div>
  );
}