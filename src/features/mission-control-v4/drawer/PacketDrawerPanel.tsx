/**
 * PacketDrawerPanel.tsx
 *
 * compact  — brief + readiness bar + decisions + adaptive CTA
 * expanded — same content with opportunity summary and best move visible,
 *            more vertical space for decisions list
 *
 * CTA adapts to packetReadiness:
 *   < 50   → ASK BLAZE TO GUIDE ME
 *   50–79  → GENERATE SCRIPT
 *   ≥ 80   → LAUNCH CREATE STUDIO
 */
import React from 'react';
import type { Opportunity } from '../LeftPipelineScreen';
import type { Decisions }   from '../workflowTypes';

interface Props {
  selected        : Opportunity | null;
  decisions       : Decisions;
  packetReadiness : number;
  expanded        : boolean;
  onCreateStudio  : () => void;
  onAskBlaze      : () => void;
}

interface CTAConfig {
  label   : string;
  sublabel: string;
  primary : boolean;
  action  : 'blaze' | 'script' | 'studio';
}

function resolveCTA(readiness: number): CTAConfig {
  if (readiness >= 80) return {
    label: 'LAUNCH CREATE STUDIO', sublabel: 'Packet ready — begin production',
    primary: true, action: 'studio',
  };
  if (readiness >= 50) return {
    label: 'GENERATE SCRIPT', sublabel: 'Build your production script',
    primary: true, action: 'script',
  };
  return {
    label: 'ASK BLAZE TO GUIDE ME', sublabel: 'Complete decisions to unlock production',
    primary: false, action: 'blaze',
  };
}

export default function PacketDrawerPanel({
  selected, decisions, packetReadiness, expanded, onCreateStudio, onAskBlaze,
}: Props) {

  if (!selected) {
    return (
      <div className="mcd-empty">
        <span className="mcd-empty-text">No active mission selected.</span>
        <span className="mcd-empty-sub">Select a mission from the queue to view its packet.</span>
      </div>
    );
  }

  const cta            = resolveCTA(packetReadiness);
  const decisionEntries = Object.entries(decisions);

  function handleCTA() {
    if (cta.action === 'studio') { onCreateStudio(); return; }
    onAskBlaze();
  }

  return (
    <div className="mcd-packet">

      {/* Opportunity brief */}
      <div className="mcd-packet-brief">
        <span className="mcd-packet-title">{selected.title}</span>
        <div className="mcd-packet-meta">
          <span className="mcd-packet-platform">{selected.platform}</span>
          <span className="mcd-packet-conf">{selected.confidence}% confidence</span>
          {selected.estimatedUpside && (
            <span className="mcd-packet-conf">· {selected.estimatedUpside}</span>
          )}
        </div>
      </div>

      {/* Readiness bar */}
      <div className="mcd-readiness-row">
        <span className="mcd-readiness-label">PACKET</span>
        <div className="mcd-readiness-track">
          <div className="mcd-readiness-fill" style={{ width: `${packetReadiness}%` }} />
        </div>
        <span className="mcd-readiness-pct">{packetReadiness}%</span>
      </div>

      {/* Expanded: show opportunity context */}
      {expanded && (selected.whyNow || selected.summary) && (
        <div className="mcd-packet-why">
          {selected.whyNow || selected.summary}
        </div>
      )}

      {/* Locked decisions */}
      {decisionEntries.length > 0 ? (
        <div className="mcd-decisions-list">
          {decisionEntries.map(([key, value]) => (
            <div key={key} className="mcd-decision-row">
              <span className="mcd-decision-key">{key}</span>
              <span className="mcd-decision-val">{value as string}</span>
            </div>
          ))}
          {/* Expanded: show bestMove if available */}
          {expanded && selected.bestMove && (
            <div className="mcd-decision-row">
              <span className="mcd-decision-key">BEST MOVE</span>
              <span className="mcd-decision-val">{selected.bestMove}</span>
            </div>
          )}
          {expanded && selected.timing && (
            <div className="mcd-decision-row">
              <span className="mcd-decision-key">TIMING</span>
              <span className="mcd-decision-val">{selected.timing}</span>
            </div>
          )}
        </div>
      ) : (
        <span className="mcd-no-decisions">
          No decisions locked yet. Use the right monitor to build your packet.
        </span>
      )}

      {/* Adaptive CTA — pinned to bottom */}
      <button
        type="button"
        className={`mcd-cta-btn${cta.primary ? ' is-primary' : ''}`}
        onClick={handleCTA}
      >
        <span className="mcd-cta-label">{cta.label}</span>
        <span className="mcd-cta-sub">{cta.sublabel}</span>
      </button>

    </div>
  );
}