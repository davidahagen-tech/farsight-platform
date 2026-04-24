/**
 * QueueDrawerPanel.tsx
 *
 * Two modes:
 *   compact  (expanded=false) — existing row list, unchanged
 *   expanded (expanded=true)  — full mission-browser card stack with
 *                               thumbnail, key intelligence, SELECT + DELETE
 *
 * Data source: existing Opportunity fields only.
 * No Claude API calls on render. Summary uses best available stored field:
 *   whyNow → summary → bestMove → estimatedUpside → placeholder
 */
import React, { useState, useMemo } from 'react';
import { drawerClose } from './missionControlDrawerStore';
import type { Opportunity } from '../LeftPipelineScreen';

interface Props {
  items      : Opportunity[];
  selectedId : string | null;
  expanded   : boolean;
  onSelect   : (id: string) => void;
  onDelete   : (id: string) => void;
  onClose    : () => void;
}

// Momentum → color (matches mcv4 system vocabulary)
const MOMENTUM_COLOR: Record<string, string> = {
  exploding : '#4ade80',
  rising    : '#22d3ee',
  steady    : 'rgba(162,246,255,0.5)',
  cooling   : 'rgba(255,150,50,0.65)',
};

// Best available summary text — uses stored fields, never triggers Claude
function bestSummary(item: Opportunity): string {
  return (
    item.whyNow?.trim()        ||
    item.summary?.trim()       ||
    item.bestMove?.trim()      ||
    item.estimatedUpside?.trim() ||
    'Saved for active monitoring.'
  );
}

export default function QueueDrawerPanel({
  items, selectedId, expanded, onSelect, onDelete, onClose,
}: Props) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(i =>
      `${i.title} ${i.platform} ${i.stage} ${i.momentum}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  // ── Empty state ────────────────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="mcd-empty">
        <span className="mcd-empty-text">No missions saved yet.</span>
        <span className="mcd-empty-sub">
          Save an opportunity from the Predict page to begin.
        </span>
      </div>
    );
  }

  // ── EXPANDED — Mission browser card stack ─────────────────────────────────
  if (expanded) {
    return (
      <div className="mcd-queue">
        {items.length > 3 && (
          <div className="mcd-search-row">
            <input
              className="mcd-search"
              type="text"
              placeholder="Filter missions…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button type="button" className="mcd-search-clear" onClick={() => setQuery('')}>
                ✕
              </button>
            )}
          </div>
        )}

        <div className="mcd-queue-cards">
          {filtered.length === 0 && (
            <div className="mcd-empty-text" style={{ padding: '10px 4px' }}>
              No matches.
            </div>
          )}

          {filtered.map(item => {
            const isActive   = item.id === selectedId;
            const momColor   = MOMENTUM_COLOR[item.momentum] ?? MOMENTUM_COLOR.steady;
            const summary    = bestSummary(item);

            return (
              <div
                key={item.id}
                className={`mcd-opp-card${isActive ? ' is-active' : ''}`}
              >
                {/* Thumbnail */}
                <div className="mcd-opp-thumb">
                  {item.imageUrl ? (
                    <img
                      className="mcd-opp-thumb-img"
                      src={item.imageUrl}
                      alt=""
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="mcd-opp-thumb-placeholder"
                      style={{ background: `linear-gradient(135deg, ${momColor}22, ${momColor}08)` }}
                    />
                  )}
                  <span
                    className="mcd-opp-thumb-tag"
                    style={{ color: momColor }}
                  >
                    {item.momentum}
                  </span>
                </div>

                {/* Intelligence */}
                <div className="mcd-opp-intel">
                  <div className="mcd-opp-title">{item.title}</div>

                  <div className="mcd-opp-meta">
                    <span className="mcd-opp-platform">{item.platform}</span>
                    <span className="mcd-opp-sep">·</span>
                    <span
                      className="mcd-opp-momentum-dot"
                      style={{ background: momColor }}
                    />
                    <span className="mcd-opp-conf">{item.confidence}%</span>
                    {item.estimatedUpside && (
                      <>
                        <span className="mcd-opp-sep">·</span>
                        <span className="mcd-opp-upside">{item.estimatedUpside}</span>
                      </>
                    )}
                  </div>

                  <div className="mcd-opp-summary">{summary}</div>
                </div>

                {/* Actions */}
                <div className="mcd-opp-actions">
                  <button
                    type="button"
                    className="mcd-opp-select"
                    onClick={() => {
                      onSelect(item.id);
                      drawerClose();
                    }}
                  >
                    {isActive ? 'ACTIVE' : 'SELECT'}
                  </button>
                  <button
                    type="button"
                    className="mcd-opp-delete"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Remove ${item.title}`}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── COMPACT — Existing row list (unchanged) ───────────────────────────────
  return (
    <div className="mcd-queue">
      {items.length > 4 && (
        <div className="mcd-search-row">
          <input
            className="mcd-search"
            type="text"
            placeholder="Filter missions…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button type="button" className="mcd-search-clear" onClick={() => setQuery('')}>
              ✕
            </button>
          )}
        </div>
      )}

      <div className="mcd-queue-list">
        {filtered.length === 0 && (
          <div className="mcd-empty-text" style={{ padding: '8px 4px' }}>No matches.</div>
        )}
        {filtered.map(item => {
          const isActive = item.id === selectedId;
          const momColor = MOMENTUM_COLOR[item.momentum] ?? MOMENTUM_COLOR.steady;
          return (
            <div
              key={item.id}
              className={`mcd-queue-row${isActive ? ' is-active' : ''}`}
              onClick={() => { onSelect(item.id); onClose(); }}
            >
              <span className="mcd-queue-dot" style={{ background: momColor }} />
              <span className="mcd-queue-title">{item.title}</span>
              <span className="mcd-queue-platform">{item.platform}</span>
              <span
                className="mcd-queue-stage"
                style={{ color: isActive ? 'rgba(74,222,128,0.8)' : 'rgba(162,246,255,0.3)' }}
              >
                {item.stage}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}