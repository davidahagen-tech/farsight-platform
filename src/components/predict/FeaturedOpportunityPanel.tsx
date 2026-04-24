import React from 'react';
import {
  ArrowRight, Clock3, TrendingUp,
  ShieldAlert, BrainCircuit, BookmarkPlus, Lightbulb,
} from 'lucide-react';

export type PredictOpportunity = {
  id: string;
  topic_name: string;
  category?: string | null;
  trajectory_state?: string | null;
  crowding_risk_band?: string | null;
  time_to_peak_hours?: number | null;
  image_url?: string | null;
  featured_image_url?: string | null;
  modeled_upside_low?: number | null;
  modeled_upside_high?: number | null;
  modeled_upside_label?: string | null;
  prediction_confidence_score?: number | null;
  realization_probability?: number | null;
  timing_urgency_score?: number | null;
  competition_score?: number | null;
  brandability_score?: number | null;
  primary_upside_driver?: string | null;
  primary_risk_factor?: string | null;
  recommended_action?: string | null;
  recommended_hook?: string | null;
  recommended_format?: string | null;
  blaze_summary?: string | null;
  momentum?: string | null;
  // ── v2 intelligence fields ───────────────────────────────────────────
  why_now?: string | null;                  // from opportunity_intelligence / farsight_predict_feed_v2
  blaze_explanation_summary?: string | null; // richer Claude-generated summary from intelligence layer
  opportunity_summary?: string | null;       // concise opportunity framing
};

type Props = {
  opportunity: PredictOpportunity;
  onAskBlaze?: (opportunity: PredictOpportunity) => void;
  onSave?: (opportunity: PredictOpportunity) => void;
  onCreate?: (opportunity: PredictOpportunity) => void;
  onOpenBrief?: (opportunity: PredictOpportunity) => void;
};

function formatMoneyRange(low?: number | null, high?: number | null, label?: string | null) {
  if (label?.trim()) return label;
  if (low == null && high == null) return 'Opportunity forming';
  if (low != null && high != null) return `$${compact(low)}–$${compact(high)}`;
  if (high != null) return `Up to $${compact(high)}`;
  return `$${compact(low ?? 0)}`;
}
function toTitleCase(str: string): string {
  return str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}
function compact(value: number) {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.0', '')}M`;
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return String(Math.round(value));
}
function percent(value?: number | null, fallback?: number) {
  if (value == null) return fallback ?? 0;
  const n = value <= 1 ? value * 100 : value;
  return Math.max(0, Math.min(100, Math.round(n)));
}
function timingLabel(hours?: number | null, urgency?: number | null) {
  if (hours != null) {
    if (hours <= 12) return 'Immediate';
    if (hours <= 24) return 'Today';
    if (hours <= 48) return '48h window';
    if (hours <= 72) return 'This week';
  }
  const score = percent(urgency, 50);
  if (score >= 80) return 'High priority';
  if (score >= 60) return 'Act soon';
  return 'Developing';
}
function getMomentum(m?: string | null) {
  const v = (m || 'steady').toLowerCase();
  if (v === 'exploding') return { emoji: '🔥', text: 'Exploding', color: '#FF6B35', bg: 'rgba(255,107,53,0.18)', border: 'rgba(255,107,53,0.38)' };
  if (v === 'rising')    return { emoji: '📈', text: 'Rising',    color: '#FFB547', bg: 'rgba(255,181,71,0.16)', border: 'rgba(255,181,71,0.34)' };
  if (v === 'fading')    return { emoji: '📉', text: 'Fading',    color: '#9CA3AF', bg: 'rgba(156,163,175,0.14)', border: 'rgba(156,163,175,0.26)' };
  return                        { emoji: '➡️', text: 'Steady',   color: '#67E8F9', bg: 'rgba(6,182,212,0.14)',  border: 'rgba(6,182,212,0.28)' };
}
function getFeaturedLabel(o: PredictOpportunity) {
  const urgency = percent(o.timing_urgency_score, 50);
  const competition = percent(o.competition_score, 50);
  if ((o.time_to_peak_hours ?? 999) <= 24 || urgency >= 85)
    return { text: 'WINDOW CLOSING',         color: '#FCA5A5', bg: 'rgba(239,68,68,0.12)',   border: 'rgba(239,68,68,0.30)'   };
  if (competition <= 35 && urgency >= 60)
    return { text: 'EARLY SIGNAL ADVANTAGE', color: '#6EE7B7', bg: 'rgba(16,185,129,0.10)', border: 'rgba(16,185,129,0.28)' };
  if ((o.modeled_upside_high ?? 0) >= 25000)
    return { text: 'TOP UPSIDE OPPORTUNITY', color: '#FDE68A', bg: 'rgba(245,158,11,0.10)', border: 'rgba(245,158,11,0.28)' };
  return   { text: 'FEATURED OPPORTUNITY NOW', color: '#67E8F9', bg: 'rgba(6,182,212,0.10)', border: 'rgba(6,182,212,0.28)' };
}

// Priority chain: v2 intelligence → blaze_summary → synthetic fallback
function buildInsight(o: PredictOpportunity) {
  // 1. Use richest available intelligence summary first
  if (o.blaze_explanation_summary?.trim()) return o.blaze_explanation_summary.trim();
  if (o.why_now?.trim()) return o.why_now.trim();
  if (o.blaze_summary?.trim()) return o.blaze_summary.trim();
  // 2. Synthetic fallback using computed scores
  const confidence  = percent(o.realization_probability ?? o.prediction_confidence_score, 72);
  const competition = percent(o.competition_score, 45);
  const urgency     = percent(o.timing_urgency_score, 60);
  const strength    = confidence >= 80 ? 'strong conviction' : confidence >= 65 ? 'solid probability' : 'emerging promise';
  const comp        = competition <= 35 ? 'lower-than-average competition' : competition <= 60 ? 'manageable competition' : 'meaningful competitive pressure';
  const urg         = urgency >= 80 ? 'a narrow window that rewards speed' : urgency >= 60 ? 'favorable timing for early movers' : 'a developing window worth monitoring';
  return `This leads the board due to ${strength}, ${comp}, and ${urg}. ${
    o.primary_upside_driver
      ? `The strongest upside driver is ${o.primary_upside_driver.toLowerCase()}.`
      : 'It is one of the most actionable opportunities on the board right now.'
  }`;
}

export default function FeaturedOpportunityPanel({ opportunity, onAskBlaze, onSave, onCreate, onOpenBrief }: Props) {
  const upside     = formatMoneyRange(opportunity.modeled_upside_low, opportunity.modeled_upside_high, opportunity.modeled_upside_label);
  const confidence = percent(opportunity.realization_probability ?? opportunity.prediction_confidence_score, 74);
  const timing     = timingLabel(opportunity.time_to_peak_hours, opportunity.timing_urgency_score);
  const featLabel  = getFeaturedLabel(opportunity);
  const insight    = buildInsight(opportunity);
  const momentum   = getMomentum(opportunity.momentum || opportunity.trajectory_state);
  const crowdColor = opportunity.crowding_risk_band === 'low' ? '#6EE7B7'
    : opportunity.crowding_risk_band === 'high' ? '#FCA5A5' : '#FDE68A';

  const displayImage = opportunity.featured_image_url || opportunity.image_url || null;
  const hasImage     = !!displayImage;

  return (
    <section
      className="relative overflow-hidden rounded-[28px]"
      onClick={() => onOpenBrief?.(opportunity)}
      style={{ cursor: 'pointer',
        background: 'linear-gradient(160deg, rgba(14,20,32,0.98) 0%, rgba(9,13,22,0.99) 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 24px 80px rgba(0,0,0,0.50), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}>

      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 15% 0%, rgba(56,189,248,0.07) 0%, transparent 45%), radial-gradient(ellipse at 85% 100%, rgba(94,234,212,0.04) 0%, transparent 35%)',
      }} />

      <div className="relative flex flex-col lg:flex-row">

        {/* ════════════════════════════════════
            LEFT COLUMN — Intelligence ~65%
            ════════════════════════════════════ */}
        <div className="flex flex-col flex-1 p-7 lg:p-10 lg:pr-6">

          {/* ROW 1 — Top Meta Bar */}
          <div className="flex flex-wrap items-center gap-2.5 mb-6">
            <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1"
              style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.30)' }}>
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse"
                style={{ boxShadow: '0 0 5px rgba(34,211,238,0.9)' }} />
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">#1</span>
            </div>
            <span className="inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.18em]"
              style={{ background: featLabel.bg, color: featLabel.color, border: `1px solid ${featLabel.border}` }}>
              {featLabel.text}
            </span>
            <span className="text-[10px] font-mono text-white/25 uppercase tracking-wider ml-auto hidden sm:block">
              Live · Ranked by intelligence layer
            </span>
          </div>

          {/* ROW 2 — Headline */}
          <h1 className="text-[1.75rem] sm:text-[2.2rem] lg:text-[2.6rem] font-bold tracking-[-0.03em] text-white leading-[1.05] mb-5"
            style={{ textShadow: '0 2px 16px rgba(0,0,0,0.35)' }}>
            {toTitleCase(opportunity.topic_name)}
          </h1>

          {/* ROW 3 — Meta Chips */}
          <div className="flex flex-wrap gap-2 mb-7">
            {opportunity.category && (
              <span className="rounded-full px-3 py-1 text-xs font-medium"
                style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.58)', border: '1px solid rgba(255,255,255,0.09)' }}>
                {opportunity.category}
              </span>
            )}
            {opportunity.trajectory_state && (
              <span className="rounded-full px-3 py-1 text-xs font-medium"
                style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.58)', border: '1px solid rgba(255,255,255,0.09)' }}>
                {opportunity.trajectory_state}
              </span>
            )}
            {opportunity.crowding_risk_band && (
              <span className="rounded-full px-3 py-1 text-xs font-medium"
                style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.58)', border: '1px solid rgba(255,255,255,0.09)' }}>
                {opportunity.crowding_risk_band} competition
              </span>
            )}
            <span className="rounded-full px-3 py-1 text-xs font-medium"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.58)', border: '1px solid rgba(255,255,255,0.09)' }}>
              {timing}
            </span>
          </div>

          {/* ROW 4 — Key Metrics */}
          <div className="grid grid-cols-3 gap-3 mb-7">
            <div className="rounded-[18px] p-4 flex flex-col gap-1"
              style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.10) 0%, rgba(16,185,129,0.04) 100%)', border: '1px solid rgba(16,185,129,0.18)' }}>
              <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-emerald-400/60">Modeled Upside</span>
              <span className="text-[1.35rem] font-black tracking-[-0.03em] leading-tight text-emerald-400"
                style={{ textShadow: '0 0 20px rgba(52,211,153,0.20)' }}>{upside}</span>
              {opportunity.realization_probability != null && (
                <span className="text-[10px] text-white/35 mt-0.5">{Math.round(opportunity.realization_probability * 100)}% probability</span>
              )}
            </div>
            <div className="rounded-[18px] p-4 flex flex-col gap-1"
              style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.13)' }}>
              <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-cyan-400/60">Confidence</span>
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-cyan-400/70 flex-shrink-0" />
                <span className="text-[1.35rem] font-black tracking-[-0.03em] leading-tight text-cyan-300">{confidence}%</span>
              </div>
              {opportunity.primary_upside_driver && (
                <span className="text-[10px] text-white/35 mt-0.5 truncate">{opportunity.primary_upside_driver}</span>
              )}
            </div>
            <div className="rounded-[18px] p-4 flex flex-col gap-1"
              style={{ background: 'rgba(255,181,71,0.06)', border: '1px solid rgba(255,181,71,0.14)' }}>
              <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-amber-400/60">Best Move In</span>
              <div className="flex items-center gap-1.5">
                <Clock3 className="h-4 w-4 text-amber-400/70 flex-shrink-0" />
                <span className="text-[1.35rem] font-black tracking-[-0.03em] leading-tight text-amber-300">{timing}</span>
              </div>
              <span className="text-[10px] mt-0.5" style={{ color: crowdColor }}>
                {opportunity.crowding_risk_band || 'moderate'} crowd
              </span>
            </div>
          </div>

          {/* ROW 5 — Intelligence Panel (expanded with hook + why_now) */}
          <div className="rounded-[18px] p-5 mb-7"
            style={{ background: 'linear-gradient(160deg, rgba(6,182,212,0.06) 0%, rgba(139,92,246,0.05) 100%)', border: '1px solid rgba(6,182,212,0.13)' }}>

            {/* Header */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #06B6D4, #7C3AED)', boxShadow: '0 0 10px rgba(6,182,212,0.30)' }}>
                <BrainCircuit className="h-3 w-3 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-300">Intelligence Analysis</span>
            </div>

            {/* Main insight — now uses v2 intelligence priority chain */}
            <blockquote className="text-[14px] leading-[1.72] italic mb-4"
              style={{ color: 'rgba(255,255,255,0.80)' }}>
              "{insight}"
            </blockquote>

            {/* ── NEW: Recommended Hook — the highest-value addition ── */}
            {opportunity.recommended_hook && (
              <div className="rounded-[12px] px-4 py-3 mb-3"
                style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.12) 0%, rgba(6,182,212,0.06) 100%)', border: '1px solid rgba(139,92,246,0.22)' }}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Lightbulb className="h-3 w-3 text-violet-300/80 flex-shrink-0" />
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-violet-300/70">Recommended Hook Angle</p>
                </div>
                <p className="text-[13px] font-medium leading-relaxed" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  {opportunity.recommended_hook}
                </p>
              </div>
            )}

            {/* ── NEW: Why Now strip — surfaces timing intelligence ── */}
            {opportunity.why_now && !opportunity.blaze_explanation_summary && !opportunity.blaze_summary && (
              <div className="rounded-[10px] px-3.5 py-2.5 mb-3"
                style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.16)' }}>
                <p className="text-[9px] font-bold uppercase tracking-[0.20em] text-amber-300/60 mb-1">Why Now</p>
                <p className="text-[12px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.70)' }}>
                  {opportunity.why_now}
                </p>
              </div>
            )}

            {/* Primary Driver + Key Risk grid — unchanged */}
            {(opportunity.primary_upside_driver || opportunity.primary_risk_factor) && (
              <div className="grid grid-cols-2 gap-2.5">
                {opportunity.primary_upside_driver && (
                  <div className="rounded-[12px] px-3.5 py-2.5"
                    style={{ background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.20em] text-white/30 mb-1">Primary Driver</p>
                    <p className="text-xs font-medium text-white/75">{opportunity.primary_upside_driver}</p>
                  </div>
                )}
                {opportunity.primary_risk_factor && (
                  <div className="rounded-[12px] px-3.5 py-2.5"
                    style={{ background: 'rgba(0,0,0,0.22)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.20em] text-white/30 mb-1">Key Risk</p>
                    <div className="flex items-start gap-1">
                      <ShieldAlert className="mt-0.5 h-3 w-3 flex-shrink-0 text-amber-300/70" />
                      <p className="text-xs font-medium text-white/75">{opportunity.primary_risk_factor}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── NEW: Creator Brief prompt — bridges to action ── */}
            <div className="mt-3 pt-3 flex items-center justify-between"
              style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-[10px] text-white/30 italic">
                Tap card to develop this into your Creator Brief →
              </p>
              <div className="flex items-center gap-1 rounded-full px-2.5 py-1"
                style={{ background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.18)' }}>
                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-cyan-400/70">Start Brief</span>
                <ArrowRight className="h-3 w-3 text-cyan-400/70" />
              </div>
            </div>
          </div>

          {/* ROW 6 — CTAs */}
          <div className="flex flex-col sm:flex-row gap-2.5 mt-auto">
            <button onClick={(e) => { e.stopPropagation(); onOpenBrief?.(opportunity); }}
              className="group flex-1 inline-flex items-center justify-center rounded-[14px] px-5 py-3.5 text-sm font-bold text-slate-950 transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #00D4FF 0%, #9B1DFF 100%)', boxShadow: '0 6px 24px rgba(0,212,255,0.28)' }}>
              <BrainCircuit className="mr-2 h-4 w-4" />
              Create Your Script Brief
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); onSave?.(opportunity); }}
              className="inline-flex items-center justify-center rounded-[14px] px-4 py-3.5 text-sm font-semibold transition-all hover:scale-[1.01]"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.11)', color: 'rgba(255,255,255,0.78)' }}>
              <BookmarkPlus className="mr-2 h-4 w-4" />
              Save
            </button>
          </div>
        </div>

        {/* ════════════════════════════════════
            RIGHT COLUMN — Portrait Panel ~35%
            Unchanged from original
            ════════════════════════════════════ */}
        <div className="w-full lg:w-[36%] flex-shrink-0 p-5 pt-0 lg:pt-8 lg:pr-8 lg:pl-2 lg:pb-8
                        order-first lg:order-last">

          <div className="relative w-full overflow-hidden rounded-[20px]"
            style={{
              aspectRatio: '4 / 5',
              border: '1px solid rgba(255,255,255,0.09)',
              boxShadow: '0 8px 36px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.05)',
            }}>

            {hasImage ? (
              <>
                <img src={displayImage!} alt={opportunity.topic_name}
                  className="absolute inset-0 h-full w-full object-cover object-center" />
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.04) 0%, rgba(0,0,0,0.05) 55%, rgba(9,13,22,0.65) 100%)' }} />

                <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
                  style={{ background: 'rgba(0,0,0,0.60)', backdropFilter: 'blur(10px)', color: momentum.color, border: `1px solid ${momentum.border}` }}>
                  <span>{momentum.emoji}</span>
                  <span>{momentum.text}</span>
                </div>

                <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
                  style={{ background: 'rgba(0,0,0,0.60)', backdropFilter: 'blur(10px)', color: '#67E8F9', border: '1px solid rgba(6,182,212,0.28)' }}>
                  <TrendingUp className="h-3 w-3" />
                  <span>{confidence}%</span>
                </div>

                {opportunity.featured_image_url && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2">
                    <div className="rounded-full px-2 py-0.5"
                      style={{ background: 'rgba(0,0,0,0.50)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <span className="text-[8px] font-mono uppercase tracking-[0.18em] text-white/35">Featured</span>
                    </div>
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 px-4 py-4 flex items-end justify-between"
                  style={{ background: 'linear-gradient(to top, rgba(9,13,22,0.88) 0%, transparent 100%)' }}>
                  {opportunity.modeled_upside_label && (
                    <div>
                      <p className="text-[9px] font-mono uppercase tracking-[0.16em] text-white/40 mb-0.5">Upside</p>
                      <p className="text-base font-black text-emerald-400">{opportunity.modeled_upside_label}</p>
                    </div>
                  )}
                  <div className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
                    style={{ background: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,181,71,0.24)' }}>
                    <Clock3 className="h-3 w-3 text-amber-300/75" />
                    <span className="text-[11px] font-semibold text-amber-300">{timing}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-between py-8 px-5"
                style={{ background: 'linear-gradient(160deg, rgba(6,182,212,0.07) 0%, rgba(14,20,32,0.97) 40%, rgba(139,92,246,0.07) 100%)' }}>

                <div className="flex flex-col items-center gap-2 w-full">
                  <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold"
                    style={{ background: momentum.bg, color: momentum.color, border: `1px solid ${momentum.border}` }}>
                    <span>{momentum.emoji}</span>
                    <span>{momentum.text}</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="text-center">
                    <p className="text-[9px] font-mono uppercase tracking-[0.22em] text-emerald-400/50 mb-1">Modeled Upside</p>
                    <p className="text-[2rem] font-black tracking-[-0.03em] text-emerald-400"
                      style={{ textShadow: '0 0 24px rgba(52,211,153,0.22)' }}>
                      {upside}
                    </p>
                  </div>
                  <svg viewBox="0 0 180 60" className="w-44 opacity-50" fill="none">
                    <polyline points="0,50 18,44 32,34 46,38 60,22 74,28 86,14 100,19 113,8 126,13 138,5 152,9 165,2 180,5"
                      stroke="url(#fg)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.10" />
                    <polyline points="0,50 18,44 32,34 46,38 60,22 74,28 86,14 100,19 113,8 126,13 138,5 152,9 165,2 180,5"
                      stroke="url(#fg)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="165" cy="2" r="4" fill="#34D399" opacity="0.90" />
                    <circle cx="165" cy="2" r="8" fill="#34D399" opacity="0.10" />
                    <defs>
                      <linearGradient id="fg" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.5" />
                        <stop offset="55%" stopColor="#06B6D4" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#34D399" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>

                <div className="flex flex-col items-center gap-2.5 w-full">
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"
                      style={{ background: 'rgba(6,182,212,0.10)', border: '1px solid rgba(6,182,212,0.18)', color: '#67E8F9' }}>
                      <TrendingUp className="h-3 w-3" />
                      <span className="text-xs font-bold">{confidence}%</span>
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"
                      style={{ background: 'rgba(255,181,71,0.10)', border: '1px solid rgba(255,181,71,0.20)', color: '#FDE68A' }}>
                      <Clock3 className="h-3 w-3" />
                      <span className="text-xs font-bold">{timing}</span>
                    </div>
                  </div>
                  <p className="text-[9px] font-mono uppercase tracking-[0.22em]" style={{ color: 'rgba(255,255,255,0.18)' }}>
                    Signal Intelligence · Image generating
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}