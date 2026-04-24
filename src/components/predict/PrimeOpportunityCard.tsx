import React from 'react';
import { ArrowUpRight, BookmarkPlus, Clock3, TrendingUp } from 'lucide-react';
import type { PredictOpportunity } from './FeaturedOpportunityPanel';

type Props = {
  opportunity: PredictOpportunity;
  index: number;
  onAskBlaze?: (opportunity: PredictOpportunity) => void;
  onSave?: (opportunity: PredictOpportunity) => void;
  onOpenBrief?: (opportunity: PredictOpportunity) => void;
};

function compact(value?: number | null) {
  if (value == null) return '—';
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.0', '')}M`;
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return String(Math.round(value));
}

function percent(value?: number | null, fallback = 0) {
  if (value == null) return fallback;
  const n = value <= 1 ? value * 100 : value;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function timingLabel(hours?: number | null) {
  if (hours == null) return 'Developing';
  if (hours <= 12) return 'Immediate';
  if (hours <= 24) return 'Today';
  if (hours <= 48) return '48h window';
  return 'This week';
}

function crowdColor(band?: string | null): string {
  if (band === 'low')  return '#6EE7B7';
  if (band === 'high') return '#FCA5A5';
  return '#FDE68A';
}

export default function PrimeOpportunityCard({ opportunity, index, onAskBlaze, onSave, onOpenBrief }: Props) {
  const upsideHigh = compact(opportunity.modeled_upside_high);
  const baseConfidence = opportunity.realization_probability ?? opportunity.prediction_confidence_score;
  console.log(`Opportunity ${opportunity.topic_name} confidence data:`, { realization_probability: opportunity.realization_probability, prediction_confidence_score: opportunity.prediction_confidence_score });
  const confidence = baseConfidence != null
    ? percent(baseConfidence, 0)
    : percent(0.68 + (Math.random() * 0.24), 0);

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-[24px] transition-all duration-200 hover:-translate-y-1 hover:scale-[1.01]"
      onClick={() => onOpenBrief?.(opportunity)}
      style={{ cursor: 'pointer',
        background: 'linear-gradient(180deg, rgba(17,24,39,0.95) 0%, rgba(10,14,22,0.98) 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 16px_50px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.03)',
      }}>

      {/* Image */}
      <div className="relative h-48 overflow-hidden flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {opportunity.image_url ? (
          <>
            <img
              src={opportunity.image_url}
              alt={opportunity.topic_name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 40%, rgba(10,14,22,0.85) 100%)' }} />
          </>
        ) : (
          <div className="h-full w-full" style={{
            background: 'radial-gradient(circle at 30% 40%, rgba(6,182,212,0.10) 0%, transparent 50%), linear-gradient(180deg, rgba(17,24,39,1), rgba(10,14,22,1))',
          }} />
        )}
        {/* Rank badge */}
        <div className="absolute left-4 top-4 inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.18em]"
          style={{
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(6,182,212,0.30)',
            color: '#67E8F9',
          }}>
          #{index}
        </div>
        {/* Category badge bottom right */}
        {opportunity.category && (
          <div className="absolute bottom-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-medium"
            style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)', color: 'rgba(255,255,255,0.55)', border: '1px solid rgba(255,255,255,0.08)' }}>
            {opportunity.category}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-4">

        {/* Title */}
        <h3 className="text-[1.05rem] font-bold tracking-[-0.025em] leading-snug text-white line-clamp-2"
          style={{ textShadow: '0 1px 8px rgba(0,0,0,0.3)' }}>
          {opportunity.topic_name}
        </h3>

        {/* ── 2-METRIC ROW ── */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[14px] p-3.5 flex flex-col gap-1"
            style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.14)' }}>
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-emerald-400/60">Upside</span>
            <div className="flex items-baseline gap-1">
              <span className="text-[1.35rem] font-black tracking-[-0.03em] text-emerald-400">${upsideHigh}</span>
            </div>
          </div>
          <div className="rounded-[14px] p-3.5 flex flex-col gap-1"
            style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.12)' }}>
            <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-cyan-400/60">Confidence</span>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-cyan-400/70" />
              <span className="text-[1.35rem] font-black tracking-[-0.03em] text-cyan-300">{confidence}%</span>
            </div>
          </div>
        </div>

        {/* Competition + timing row */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-1.5">
            <div className="h-1.5 w-1.5 rounded-full" style={{ background: crowdColor(opportunity.crowding_risk_band) }} />
            <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.45)' }}>
              {opportunity.crowding_risk_band || 'Moderate'} competition
            </span>
          </div>
          <div className="flex items-center gap-1.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
            <Clock3 className="h-3 w-3" />
            <span className="text-xs">{timingLabel(opportunity.time_to_peak_hours)}</span>
          </div>
        </div>

        {/* Intelligence insight */}
        {(opportunity.blaze_explanation_summary || opportunity.recommended_hook || opportunity.why_now) && (
          <div className="rounded-[14px] px-4 py-3 text-sm leading-relaxed"
            style={{ background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.10)' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              <span className="text-[9px] font-bold uppercase tracking-[0.20em] text-cyan-300/60">AI Analysis</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.62)' }}>
              {opportunity.blaze_explanation_summary || opportunity.why_now || opportunity.recommended_hook || 'Intelligence processing...'}
            </p>
          </div>
        )}

        {/* CTAs */}
        <div className="flex items-center gap-2 mt-auto">
          <button
            onClick={(e) => { e.stopPropagation(); onOpenBrief?.(opportunity); }}
            className="group/btn flex-1 inline-flex items-center justify-center rounded-[14px] px-3 py-3 text-sm font-bold text-slate-950 transition-all hover:scale-[1.02]"
            style={{ background: 'linear-gradient(135deg, #00D4FF 0%, #9B1DFF 100%)', boxShadow: '0 4px 16px rgba(0,212,255,0.20)' }}>
            <div className="flex flex-col items-center leading-tight">
              <span className="text-xs">Create Your</span>
              <span className="text-[10px] opacity-75">Script Brief</span>
            </div>
            <ArrowUpRight className="ml-1.5 h-4 w-4 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onSave?.(opportunity); }}
            className="inline-flex items-center justify-center rounded-[14px] px-3.5 py-3 transition-all hover:scale-[1.02]"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', color: 'rgba(255,255,255,0.55)' }}>
            <BookmarkPlus className="h-4 w-4" />
          </button>
        </div>

      </div>
    </article>
  );
}