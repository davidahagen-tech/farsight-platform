// src/pages/CommandCenterPage.tsx
// Visual authority: command_center_production_uiv_1.jsx
// Unified refinement bundle: Virality Scorecard, Today's Focus, Decision Impact Graph,
// Actionable Monetization Module, What Changed Since Last Visit,
// Best Move Now strip, Create Studio Readiness Strip

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer, ComposedChart, CartesianGrid,
  XAxis, YAxis, Tooltip, Area, Line,
} from 'recharts';
import {
  Flame, Sparkles, ChevronRight, Play, Wand2,
  DollarSign, CheckCircle2, PauseCircle, XCircle, CircleDashed,
  Filter, Search, PanelRightClose, PanelRightOpen, MoreHorizontal,
  ArrowUpRight, Archive, Trash2, Target, AlertTriangle, ChevronDown,
  TrendingUp, Clock3, Gauge, Activity, Eye, TimerReset,
  Briefcase, Mail, ShoppingBag, Layers3, Zap,
} from 'lucide-react';

function navigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

// ══════════════════════════════════════════════════════════════════════════
// INLINE shadcn/ui REPLACEMENTS
// ══════════════════════════════════════════════════════════════════════════

function Card({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`border border-white/10 bg-white/[0.04] backdrop-blur ${className}`} {...props}>{children}</div>;
}
function CardHeader({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-6 pb-4 ${className}`} {...props}>{children}</div>;
}
function CardContent({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-6 pt-0 ${className}`} {...props}>{children}</div>;
}
function CardTitle({ className = '', children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={`font-semibold text-white tracking-tight ${className}`} {...props}>{children}</h3>;
}

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'icon' | 'sm';
}
function Button({ className = '', variant = 'default', size = 'default', children, ...props }: BtnProps) {
  const base = 'inline-flex items-center justify-center font-medium transition-all focus:outline-none disabled:opacity-60';
  const v = {
    default: 'rounded-2xl bg-white text-slate-950 hover:bg-slate-100 px-4 py-2 text-sm',
    outline: 'rounded-2xl border border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/[0.06] px-4 py-2 text-sm',
    ghost:   'rounded-full text-slate-400 hover:bg-white/10 hover:text-white',
  }[variant];
  const s = size === 'icon' ? 'h-8 w-8 p-0' : size === 'sm' ? 'px-3 py-1.5 text-xs rounded-xl' : '';
  return <button className={`${base} ${v} ${s} ${className}`} {...props}>{children}</button>;
}

function Input({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/40 ${className}`}
      {...props}
    />
  );
}

function Badge({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${className}`}>{children}</span>;
}

function Separator({ className = '' }: { className?: string }) {
  return <div className={`h-px w-full bg-white/10 ${className}`} />;
}

function ScrollArea({ className = '', children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`overflow-y-auto ${className}`}
      style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.08) transparent' }}>
      {children}
    </div>
  );
}

function Checkbox({ checked, onCheckedChange }: { checked: boolean; onCheckedChange: () => void }) {
  return (
    <button onClick={onCheckedChange} type="button"
      className="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border transition-all"
      style={{ background: checked ? 'rgba(52,211,153,0.80)' : 'transparent', borderColor: checked ? 'rgba(52,211,153,0.80)' : 'rgba(255,255,255,0.25)' }}>
      {checked && <svg viewBox="0 0 12 12" className="h-3 w-3 text-slate-950" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
    </button>
  );
}

function NativeSelect({ value, onChange, options, className = '' }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) {
  return (
    <div className="relative">
      <select value={value} onChange={e => onChange(e.target.value)}
        className={`w-full appearance-none rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2 pr-7 text-sm text-slate-100 focus:outline-none focus:border-cyan-400/30 ${className}`}
        style={{ background: 'rgba(255,255,255,0.03)' }}>
        {options.map(o => <option key={o.value} value={o.value} style={{ background: '#020617' }}>{o.label}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
    </div>
  );
}

function DropdownMenu({ trigger, items }: { trigger: React.ReactNode; items: { label?: string; onClick?: () => void; icon?: React.ReactNode; danger?: boolean; separator?: boolean }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <div onClick={e => { e.stopPropagation(); setOpen(o => !o); }}>{trigger}</div>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-1 min-w-[168px] overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-2xl shadow-black/60" onClick={e => e.stopPropagation()}>
            {items.map((item, i) => item.separator
              ? <div key={i} className="mx-3 my-1 h-px bg-white/08" />
              : <button key={i} onClick={() => { item.onClick?.(); setOpen(false); }}
                  className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm transition hover:bg-white/08"
                  style={{ color: item.danger ? '#fca5a5' : '#cbd5e1' }}>
                  {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                  {item.label}
                </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// TYPES
// ══════════════════════════════════════════════════════════════════════════

type OpportunityStage = 'tracking' | 'evaluating' | 'planning' | 'creating' | 'publishing' | 'monetizing' | 'won' | 'paused' | 'dropped';
type Momentum = 'exploding' | 'rising' | 'steady' | 'cooling';
type Urgency  = 'high' | 'medium' | 'low';

type Opportunity = {
  id: string; title: string; platform: string;
  momentum: Momentum; urgency: Urgency; stage: OpportunityStage;
  confidence: number; estimatedUpside: string; category: string;
  savedAgo: string; lastUpdated: string; summary: string;
  whyNow: string; audienceSignal: string; bestMove: string;
  format: string; hook: string; timing: string;
  monetizationPath: string; primaryDriver: string; keyRisk: string;
  imageUrl: string; archived?: boolean;
};

type ProgressState = {
  scriptComplete: boolean; filmed: boolean; edited: boolean;
  posted: boolean; first1kViews: boolean; monetized: boolean; winConfirmed: boolean;
};

// ══════════════════════════════════════════════════════════════════════════
// STORAGE
// ══════════════════════════════════════════════════════════════════════════

const LS_SOURCE   = 'farsight_saved_opportunities';
const LS_SELECTED = 'farsight_command_center_selected_id';
const LS_STAGES   = 'farsight_command_center_stage_overrides';
const LS_PROGRESS = 'farsight_command_center_progress';
const LS_ARCHIVED = 'farsight_command_center_archived';
const LS_DELETED  = 'farsight_command_center_deleted';

function safeRead<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; }
}
function safeWrite(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function readSavedOpportunitiesRaw(): unknown[] {
  try { const r = localStorage.getItem(LS_SOURCE); if (!r) return []; const p = JSON.parse(r); return Array.isArray(p) ? p : []; } catch { return []; }
}

// ══════════════════════════════════════════════════════════════════════════
// NORMALIZATION
// ══════════════════════════════════════════════════════════════════════════

const defaultProgress: ProgressState = { scriptComplete: false, filmed: false, edited: false, posted: false, first1kViews: false, monetized: false, winConfirmed: false };

function str(v: unknown): string { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function firstStr(...vals: unknown[]): string { for (const v of vals) { const s = str(v); if (s) return s; } return ''; }
function titleCase(s: string): string { return s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); }
function timeAgo(iso?: string | null): string {
  if (!iso) return ''; try { const d = Date.now() - new Date(iso).getTime(); const m = Math.floor(d/60000), h = Math.floor(d/3600000), day = Math.floor(d/86400000); if (m<2) return 'just now'; if (m<60) return `${m}m ago`; if (h<24) return `${h}h ago`; return `${day}d ago`; } catch { return 'recently'; }
}
function deriveMomentum(r: Record<string,unknown>): Momentum {
  const raw = firstStr(r.momentum, r.trajectory_state).toLowerCase();
  if (raw.includes('explod')) return 'exploding'; if (raw.includes('ris')||raw.includes('grow')) return 'rising'; if (raw.includes('cool')||raw.includes('fad')) return 'cooling'; return 'steady';
}
function deriveUrgency(mom: Momentum, r: Record<string,unknown>): Urgency {
  const u = firstStr(r.urgency).toLowerCase(); if (u==='high') return 'high'; if (u==='medium') return 'medium'; if (u==='low') return 'low';
  if (mom==='exploding') return 'high'; if (mom==='rising') return 'medium'; return 'low';
}
function deriveConfidence(r: Record<string,unknown>): number {
  for (const f of [r.confidence, r.prediction_confidence_score, r.realization_probability, r.virality_score]) { const n=Number(f); if (!isNaN(n)&&n>0) { if (n<=1) return Math.round(n*100); if (n<=10) return Math.round(n*10); return Math.round(Math.min(n,100)); } } return 0;
}
function deriveUpside(r: Record<string,unknown>): string {
  const label = firstStr(r.estimated_upside, r.upside, r.modeled_upside, r.modeled_upside_label, r.estimatedUpside, r.value_range_label); if (label) return label;
  const lo=Number(r.estimated_value_low), hi=Number(r.estimated_value_high); if (lo>0&&hi>0) { const fmt=(n:number)=>n>=1000?`$${Math.round(n/1000)}K`:`$${Math.round(n)}`; return `${fmt(lo)}–${fmt(hi)}`; } return 'Opportunity in review';
}
function deriveTiming(r: Record<string,unknown>): string {
  const e=firstStr(r.best_timing,r.timing,r.window,r.bestTiming); if(e) return e;
  const h=Number(r.time_to_peak_hours); if(h>0&&h<=12) return 'Immediate'; if(h>0&&h<=24) return 'Today'; if(h>0&&h<=48) return 'Within 48 hours'; if(h>0) return 'This week'; return 'As soon as momentum confirms';
}
function deriveId(r: Record<string,unknown>): string {
  const id=firstStr(r.id,r.topic_id); if(id) return id;
  const slug=(firstStr(r.title,r.headline,r.topic,r.topic_name)||'unknown').toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'').slice(0,40);
  const date=firstStr(r.saved_at,r.created_at).slice(0,10); return `cc-${slug}-${date||Date.now()}`;
}
function normalizeRawToOpportunity(raw: unknown, stageOverride?: OpportunityStage): Opportunity | null {
  if (!raw||typeof raw!=='object') return null; const r=raw as Record<string,unknown>;
  try {
    const momentum=deriveMomentum(r);
    return {
      id: deriveId(r), title: titleCase(firstStr(r.title,r.headline,r.topic,r.topic_name)||'Untitled Opportunity'),
      platform: firstStr(r.platform)||'TikTok', momentum, urgency: deriveUrgency(momentum,r),
      stage: stageOverride||'tracking', confidence: deriveConfidence(r), estimatedUpside: deriveUpside(r),
      category: firstStr(r.category,r.vertical,r.topic_type)||'Opportunity',
      savedAgo: timeAgo(firstStr(r.saved_at,r.created_at))||'Recently saved',
      lastUpdated: timeAgo(firstStr(r.updated_at,r.saved_at))||'Just now',
      summary: firstStr(r.summary,r.blaze_summary,r.opportunity_summary,r.blaze_explanation_summary,r.why_now)||'This opportunity has been saved for active monitoring.',
      whyNow: firstStr(r.why_now,r.whyNow)||'Timing advantage may still be available if execution starts quickly.',
      audienceSignal: firstStr(r.audience_signal,r.audienceSignal,r.recommended_hook)||'Audience response pattern still needs deeper evaluation.',
      bestMove: firstStr(r.best_move,r.bestMove,r.recommended_hook)||'Review the angle, confirm timing, and prepare a platform-specific draft.',
      format: firstStr(r.format,r.best_format,r.monetization_type)||'Short-form explainer',
      hook: firstStr(r.hook,r.hook_direction,r.recommended_hook)||'What people are missing right now…',
      timing: deriveTiming(r),
      monetizationPath: firstStr(r.monetization_path,r.monetizationPath,r.monetization_type)||'Monetization path to be defined as execution planning advances.',
      primaryDriver: firstStr(r.primary_driver,r.primaryDriver,r.primary_upside_driver)||'Signal strength still being evaluated.',
      keyRisk: firstStr(r.key_risk,r.keyRisk,r.primary_risk_factor)||'Crowding or timing decay may reduce upside.',
      imageUrl: firstStr(r.featured_image_url,r.image_url,r.imageUrl,r.thumbnail_url),
      archived: false,
    };
  } catch { return null; }
}

// ══════════════════════════════════════════════════════════════════════════
// UI CONSTANTS
// ══════════════════════════════════════════════════════════════════════════

const stageOrder: OpportunityStage[] = ['tracking','evaluating','planning','creating','publishing','monetizing','won','paused','dropped'];
const stageLabel: Record<OpportunityStage,string> = { tracking:'Tracking',evaluating:'Evaluating',planning:'Planning',creating:'Creating',publishing:'Publishing',monetizing:'Monetizing',won:'Won',paused:'Paused',dropped:'Dropped' };
const momentumTone: Record<Momentum,string> = { exploding:'text-orange-300 border-orange-400/30 bg-orange-500/10', rising:'text-cyan-300 border-cyan-400/30 bg-cyan-500/10', steady:'text-violet-300 border-violet-400/30 bg-violet-500/10', cooling:'text-slate-300 border-slate-400/30 bg-slate-500/10' };
const urgencyTone: Record<Urgency,string> = { high:'bg-red-400 shadow-[0_0_16px_rgba(248,113,113,0.8)]', medium:'bg-amber-300 shadow-[0_0_16px_rgba(252,211,77,0.8)]', low:'bg-emerald-300 shadow-[0_0_16px_rgba(110,231,183,0.8)]' };
const stageTone: Record<OpportunityStage,string> = { tracking:'text-slate-300 border-slate-500/30 bg-slate-500/10', evaluating:'text-cyan-300 border-cyan-400/30 bg-cyan-500/10', planning:'text-violet-300 border-violet-400/30 bg-violet-500/10', creating:'text-fuchsia-300 border-fuchsia-400/30 bg-fuchsia-500/10', publishing:'text-orange-300 border-orange-400/30 bg-orange-500/10', monetizing:'text-emerald-300 border-emerald-400/30 bg-emerald-500/10', won:'text-green-300 border-green-400/30 bg-green-500/10', paused:'text-amber-300 border-amber-400/30 bg-amber-500/10', dropped:'text-rose-300 border-rose-400/30 bg-rose-500/10' };

function stageIcon(stage: OpportunityStage) {
  switch(stage) { case 'tracking': return <CircleDashed className="h-4 w-4"/>; case 'evaluating': return <Sparkles className="h-4 w-4"/>; case 'planning': return <Target className="h-4 w-4"/>; case 'creating': return <Wand2 className="h-4 w-4"/>; case 'publishing': return <Play className="h-4 w-4"/>; case 'monetizing': return <DollarSign className="h-4 w-4"/>; case 'won': return <CheckCircle2 className="h-4 w-4"/>; case 'paused': return <PauseCircle className="h-4 w-4"/>; case 'dropped': return <XCircle className="h-4 w-4"/>; }
}

// ══════════════════════════════════════════════════════════════════════════
// INTELLIGENCE MODEL HELPERS
// ══════════════════════════════════════════════════════════════════════════

function buildScorecardModel(o: Opportunity) {
  const baseStrength = Math.max(35, Math.min(95, o.confidence||55));
  const executionScore = o.stage==='creating'?78:o.stage==='planning'?68:o.stage==='publishing'?84:58;
  const timingStrength = o.momentum==='exploding'?88:o.momentum==='rising'?74:o.momentum==='steady'?59:42;
  const monetizationReadiness = o.stage==='monetizing'?86:o.stage==='publishing'?72:o.stage==='creating'?61:45;
  const projectedLift = Math.min(100, Math.round(baseStrength*0.35+executionScore*0.25+timingStrength*0.25+monetizationReadiness*0.15));
  return { baseStrength, executionScore, projectedLift, timingStrength, monetizationReadiness };
}

function buildDecisionImpactData(o: Opportunity) {
  const base = Math.max(35, Math.min(95, o.confidence||55));
  const hookLift = o.momentum==='exploding'?8:o.momentum==='rising'?6:4;
  const formatLift = o.urgency==='high'?7:o.urgency==='medium'?5:3;
  const timingLift = o.momentum==='exploding'?10:o.momentum==='rising'?7:4;
  const monetizationLift = (o.stage==='planning'||o.stage==='creating')?5:3;
  const recommended = Math.min(100, base+hookLift+formatLift+timingLift+monetizationLift);
  return [
    { stage:'Raw',         score: base },
    { stage:'Hook',        score: Math.min(100,base+hookLift) },
    { stage:'Format',      score: Math.min(100,base+hookLift+formatLift) },
    { stage:'Timing',      score: Math.min(100,base+hookLift+formatLift+timingLift) },
    { stage:'Monetize',    score: Math.min(100,base+hookLift+formatLift+timingLift+monetizationLift) },
    { stage:'Recommended', score: recommended },
  ];
}

function buildCreateStudioReadiness(o: Opportunity, p: ProgressState) {
  let score = 38;
  if (o.stage==='planning') score+=10; if (o.stage==='creating') score+=18; if (o.stage==='publishing') score+=24; if (o.stage==='monetizing') score+=12;
  if (o.momentum==='exploding') score+=14; else if (o.momentum==='rising') score+=9; else if (o.momentum==='steady') score+=4;
  if (o.urgency==='high') score+=10; else if (o.urgency==='medium') score+=5;
  if (p.scriptComplete) score+=8; if (p.filmed) score+=6; if (p.edited) score+=6;
  if (o.hook?.trim().length>10) score+=6; if (o.format?.trim().length>10) score+=6;
  score = Math.min(96, score);
  if (score>=80) return { score, label:'Ready for Create Studio', detail:'This opportunity is structured enough to move directly into generation. Speed now matters more than additional refinement.', tone:'border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-50', cta:'Generate in Create Studio' };
  if (score>=62) return { score, label:'Almost ready', detail:'The execution path is strong. One more packaging pass should make this ready for automatic generation.', tone:'border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-50', cta:'Prepare for Create Studio' };
  return { score, label:'Not ready yet', detail:'This opportunity still needs a clearer execution package before automatic generation is the best move.', tone:'border-amber-300/20 bg-amber-300/[0.07] text-amber-50', cta:'Refine with Blaze first' };
}

function buildLastVisitChanges(o: Opportunity, p: ProgressState): { label: string; detail: string; tone: 'cyan'|'emerald'|'amber' }[] {
  const changes: { label: string; detail: string; tone: 'cyan'|'emerald'|'amber' }[] = [];
  if (o.momentum==='exploding') changes.push({ label:'Momentum increased', detail:'Signal strength is accelerating and the window favors faster execution.', tone:'cyan' });
  else if (o.momentum==='rising') changes.push({ label:'Momentum still building', detail:'The opportunity remains active, with room to improve packaging before release.', tone:'cyan' });
  else if (o.momentum==='cooling') changes.push({ label:'Momentum softened', detail:'The idea may still work, but timing advantage is weaker than before.', tone:'amber' });
  if (o.stage==='publishing') changes.push({ label:'Execution reached publish stage', detail:'This play is close to release. Small packaging decisions now matter more.', tone:'emerald' });
  else if (o.stage==='creating') changes.push({ label:'Execution moved forward', detail:'The opportunity has moved beyond planning and is now in build mode.', tone:'emerald' });
  else if (o.stage==='planning') changes.push({ label:'Still in planning', detail:'The concept is active, but the next step is to lock the angle and move.', tone:'amber' });
  if (p.posted) changes.push({ label:'Content has been posted', detail:'Focus should shift from creation to packaging response and traction signals.', tone:'emerald' });
  else if (p.edited) changes.push({ label:'Edit phase completed', detail:'This is now close enough to release that delay becomes costly.', tone:'emerald' });
  else if (p.scriptComplete) changes.push({ label:'Script is ready', detail:'You have enough momentum to stop refining and start production.', tone:'cyan' });
  if (!changes.length) changes.push({ label:'No major execution change yet', detail:'This opportunity is still live, but it needs a concrete next step to gain value.', tone:'amber' });
  return changes.slice(0,3);
}

function buildBestMoveNow(o: Opportunity, p: ProgressState) {
  if (p.posted) return { title:'Optimize the live post', detail:'The content is already out. Shift from production to packaging response, comments, and traction amplification.', primaryLabel:'Ask Blaze for optimization', secondaryA:'Build follow-up angle', secondaryB:'Create monetization version' };
  if (o.stage==='publishing') return { title:'Publish with final packaging pass', detail:'This play is close enough to release that title, hook, and timing now matter more than adding complexity.', primaryLabel:'Finalize in Create Studio', secondaryA:'Ask Blaze for title', secondaryB:'Ask Blaze for timing' };
  if (o.stage==='creating') return { title:'Finish the first executable version', detail:'The concept is already moving. Push to a clean first publish instead of over-refining.', primaryLabel:'Continue in Create Studio', secondaryA:'Ask Blaze for hook', secondaryB:'Create monetization angle' };
  if (o.stage==='planning') return { title:'Lock the angle and start execution', detail:'The signal is strong enough that forward motion now matters more than additional browsing.', primaryLabel:'Start in Create Studio', secondaryA:'Ask Blaze for best move', secondaryB:'Ask Blaze for hook' };
  if (o.stage==='evaluating') return { title:'Decide whether to commit', detail:'This opportunity still needs a sharper execution path before it deserves full production effort.', primaryLabel:'Ask Blaze for evaluation', secondaryA:'Build draft format', secondaryB:'Check monetization fit' };
  if (o.stage==='monetizing') return { title:'Turn traction into value', detail:'The opportunity has moved beyond content creation. Focus now on conversion path and monetization packaging.', primaryLabel:'Build monetization version', secondaryA:'Ask Blaze for sponsor angle', secondaryB:'Create lead funnel version' };
  return { title:'Move from tracking into planning', detail:'The opportunity is live inside Command Center, but it needs a defined execution direction to create value.', primaryLabel:'Promote to planning', secondaryA:'Ask Blaze for angle', secondaryB:'Test best format' };
}

function buildMonetizationActions(o: Opportunity) {
  const lp = o.monetizationPath.toLowerCase();
  const actions: { label: string; detail: string; icon: React.ElementType }[] = [];
  if (lp.includes('newsletter')) actions.push({ label:'Build newsletter funnel version', detail:'Turn this play into an email-capture asset with a stronger lead hook.', icon: Mail });
  if (lp.includes('sponsor')) actions.push({ label:'Create sponsor angle', detail:'Package the concept in a way that signals brand-fit and repeatability.', icon: Briefcase });
  if (lp.includes('affiliate')) actions.push({ label:'Generate affiliate version', detail:'Frame the content around buyer intent and clear conversion moments.', icon: ShoppingBag });
  if (lp.includes('consulting')||lp.includes('lead')) actions.push({ label:'Build lead funnel version', detail:'Shift the content toward authority, trust, and inbound conversion.', icon: Layers3 });
  if (!actions.length) { actions.push({ label:'Create sponsor angle', detail:'Position this opportunity as a repeatable brand-friendly content lane.', icon: Briefcase }, { label:'Build lead funnel version', detail:'Turn attention into inquiries, email capture, or strategic follow-up.', icon: Layers3 }); }
  return actions.slice(0,3);
}

function buildMonetizationReadiness(o: Opportunity) {
  let s=42; if (o.stage==='creating') s+=10; if (o.stage==='publishing') s+=18; if (o.stage==='monetizing') s+=24; if (o.momentum==='exploding') s+=14; else if (o.momentum==='rising') s+=9; else if (o.momentum==='steady') s+=4; if (o.urgency==='high') s+=8; else if (o.urgency==='medium') s+=4; return Math.min(96,s);
}

// ══════════════════════════════════════════════════════════════════════════
// INTELLIGENCE UI COMPONENTS
// ══════════════════════════════════════════════════════════════════════════

function scoreTone(score: number) {
  if (score>=80) return 'text-emerald-200 border-emerald-400/20 bg-emerald-400/10';
  if (score>=60) return 'text-cyan-100 border-cyan-400/20 bg-cyan-400/10';
  if (score>=40) return 'text-amber-100 border-amber-400/20 bg-amber-400/10';
  return 'text-rose-100 border-rose-400/20 bg-rose-400/10';
}
function scoreLabel(score: number) {
  if (score>=85) return 'Elite'; if (score>=70) return 'Strong'; if (score>=55) return 'Promising'; if (score>=40) return 'Moderate'; return 'Weak';
}

function ScoreCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className={`rounded-2xl border p-4 ${scoreTone(value)}`}>
      <div className="flex items-center justify-between">
        <div className="text-[11px] uppercase tracking-[0.24em] opacity-80">{label}</div>
        <div className="opacity-90">{icon}</div>
      </div>
      <div className="mt-3 flex items-end justify-between">
        <div className="text-2xl font-semibold">{value}</div>
        <div className="text-xs opacity-80">{scoreLabel(value)}</div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-current opacity-90 transition-all" style={{ width: `${Math.max(0,Math.min(100,value))}%` }} />
      </div>
    </div>
  );
}

function ViralityScorecard({ item }: { item: Opportunity }) {
  const sc = buildScorecardModel(item);
  return (
    <div className="rounded-[30px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
      <div className="mb-4">
        <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Modeled decision scorecard</div>
        <div className="mt-2 text-xl font-semibold text-white">Virality Scorecard</div>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">Internal modeling view of how this opportunity improves based on execution quality, timing, and monetization alignment.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <ScoreCard icon={<Sparkles className="h-4 w-4"/>} label="Base Opportunity" value={sc.baseStrength} />
        <ScoreCard icon={<Gauge className="h-4 w-4"/>} label="Execution Score" value={sc.executionScore} />
        <ScoreCard icon={<TrendingUp className="h-4 w-4"/>} label="Virality Lift" value={sc.projectedLift} />
        <ScoreCard icon={<Clock3 className="h-4 w-4"/>} label="Timing Strength" value={sc.timingStrength} />
        <ScoreCard icon={<DollarSign className="h-4 w-4"/>} label="Monetization Fit" value={sc.monetizationReadiness} />
      </div>
    </div>
  );
}

function DecisionImpactGraph({ item }: { item: Opportunity }) {
  const data = buildDecisionImpactData(item);
  return (
    <div className="rounded-[30px] border border-white/10 bg-white/[0.04] p-5 backdrop-blur">
      <div className="mb-4">
        <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Modeled execution advantage</div>
        <div className="mt-2 text-xl font-semibold text-white">Decision Impact</div>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">This graph shows how stronger execution choices can improve relative breakout potential.</p>
      </div>
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
            <XAxis dataKey="stage" tick={{ fill:'#94a3b8', fontSize:12 }} axisLine={{ stroke:'rgba(255,255,255,0.1)' }} tickLine={false} />
            <YAxis domain={[0,100]} tick={{ fill:'#94a3b8', fontSize:12 }} axisLine={{ stroke:'rgba(255,255,255,0.1)' }} tickLine={false} />
            <Tooltip contentStyle={{ background:'rgba(2,6,23,0.95)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'16px', color:'#fff' }} />
            <Area type="monotone" dataKey="score" fill="rgba(34,211,238,0.12)" stroke="none" />
            <Line type="monotone" dataKey="score" stroke="#22d3ee" strokeWidth={3} dot={{ r:4, fill:'#22d3ee' }} activeDot={{ r:6 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 text-xs text-slate-400">Modeled from internal opportunity scoring and execution-path assumptions. This is directional guidance, not guaranteed outcome prediction.</div>
    </div>
  );
}

function CreateStudioReadinessStrip({ item, progress }: { item: Opportunity; progress: ProgressState }) {
  const r = buildCreateStudioReadiness(item, progress);
  return (
    <div className={`rounded-[24px] border p-4 shadow-[0_0_24px_rgba(34,211,238,0.06)] ${r.tone}`}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] uppercase tracking-[0.24em] opacity-80">Create Studio readiness</div>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <div className="text-base font-semibold">{r.label}</div>
            <div className="rounded-full border border-white/10 bg-black/10 px-3 py-1 text-xs font-medium">{r.score} / 100</div>
          </div>
          <div className="mt-2 max-w-3xl text-sm leading-6 opacity-90">{r.detail}</div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-current opacity-90 transition-all" style={{ width:`${r.score}%` }} />
          </div>
        </div>
        <div className="flex flex-col gap-2 lg:min-w-[260px]">
          <Button className="justify-start rounded-2xl px-4"><Wand2 className="mr-2 h-4 w-4"/>{r.cta}</Button>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-2xl border border-white/10 bg-black/10 px-3 py-2 text-xs leading-5"><span className="font-medium">Format:</span> {item.format}</div>
            <div className="rounded-2xl border border-white/10 bg-black/10 px-3 py-2 text-xs leading-5"><span className="font-medium">Hook:</span> {item.hook}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonetizationModule({ item, onAskBlaze, onCreateStudio }: { item: Opportunity; onAskBlaze: () => void; onCreateStudio: () => void }) {
  const actions = buildMonetizationActions(item);
  const readiness = buildMonetizationReadiness(item);
  const readinessLabel = readiness>=85?'Very strong':readiness>=70?'Strong':readiness>=55?'Developing':'Early';
  return (
    <Card className="rounded-[30px]">
      <CardHeader>
        <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Monetization path</div>
        <CardTitle className="text-xl">Actionable value path</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-[26px] border border-emerald-300/20 bg-emerald-300/[0.07] p-5 text-base leading-7 text-emerald-50 shadow-[0_0_30px_rgba(52,211,153,0.08)]">{item.monetizationPath}</div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between gap-3">
            <div><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Monetization readiness</div><div className="mt-2 text-sm text-white">{readinessLabel}</div></div>
            <div className="text-right"><div className="text-2xl font-semibold text-white">{readiness}</div><div className="text-xs text-slate-400">modeled fit</div></div>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-emerald-300 transition-all" style={{ width:`${readiness}%` }} /></div>
        </div>
        <div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.06] p-4">
          <div className="text-[11px] uppercase tracking-[0.24em] text-cyan-200/80">Best current play</div>
          <div className="mt-2 text-sm leading-6 text-cyan-50">The strongest immediate monetization path is to align this opportunity with <span className="font-medium">the fastest conversion-friendly format</span> before the signal cools.</div>
        </div>
        <div className="space-y-3">
          <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Monetization actions</div>
          <div className="grid gap-3">
            {actions.map(action => { const Icon=action.icon; return (
              <button key={action.label} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:border-white/20 hover:bg-white/[0.05]">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-emerald-200"><Icon className="h-4 w-4"/></div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3"><div className="text-sm font-medium text-white">{action.label}</div><ArrowUpRight className="h-4 w-4 text-slate-500 transition group-hover:text-white"/></div>
                    <div className="mt-1 text-sm leading-6 text-slate-300">{action.detail}</div>
                  </div>
                </div>
              </button>
            ); })}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onCreateStudio}><Wand2 className="mr-2 h-4 w-4"/>Execute in Create Studio</Button>
          <Button variant="outline" onClick={onAskBlaze}><Flame className="mr-2 h-4 w-4"/>Ask Blaze for monetization angle</Button>
        </div>
        <div className="text-xs leading-5 text-slate-400">Stronger monetization paths can be generated automatically when the execution format, hook direction, and audience intent are aligned.</div>
      </CardContent>
    </Card>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// ORIGINAL COMPONENTS (preserved)
// ══════════════════════════════════════════════════════════════════════════

function StatPill({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">{label}</div>
      <div className="mt-1 text-sm font-medium text-white">{value}</div>
    </div>
  );
}

function StageProgress({ stage, onChange }: { stage: OpportunityStage; onChange: (s: OpportunityStage) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {stageOrder.map(item => { const active=item===stage; return (
        <button key={item} onClick={() => onChange(item)}
          className={['inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium transition', active?'border-cyan-300/50 bg-cyan-400/15 text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.15)]':'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]'].join(' ')}>
          {stageIcon(item)}{stageLabel[item]}
        </button>
      ); })}
    </div>
  );
}

function RailItem({ item, selected, onSelect, onStageChange, onArchive, onDelete }: { item: Opportunity; selected: boolean; onSelect: () => void; onStageChange: (s: OpportunityStage) => void; onArchive: () => void; onDelete: () => void }) {
  return (
    <motion.button layout onClick={onSelect}
      className={['group w-full rounded-3xl border p-3 text-left transition', selected?'border-cyan-300/40 bg-cyan-400/[0.08] shadow-[0_0_24px_rgba(34,211,238,0.10)]':'border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]'].join(' ')}>
      <div className="flex items-start gap-3">
        <div className="relative h-16 w-16 flex-none overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
          {item.imageUrl?<img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover"/>:<div className="flex h-full w-full items-center justify-center text-xs font-bold text-white/20" style={{ background:'linear-gradient(135deg,rgba(6,182,212,0.12),rgba(139,92,246,0.10))' }}>{item.title.charAt(0)}</div>}
          <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/60 to-transparent"/>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="line-clamp-2 flex-1 text-sm font-medium leading-5 text-white">{item.title}</div>
            <div className={['mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full', urgencyTone[item.urgency]].join(' ')}/>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge className="border-white/10 bg-white/[0.04] text-[10px] text-slate-300">{item.platform}</Badge>
            <Badge className={['text-[10px]',momentumTone[item.momentum]].join(' ')}>{item.momentum}</Badge>
            <Badge className={['text-[10px]',stageTone[item.stage]].join(' ')}>{stageLabel[item.stage]}</Badge>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400"><span>{item.savedAgo}</span><span>{item.lastUpdated}</span></div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="text-[11px] uppercase tracking-[0.2em] text-slate-500">{item.estimatedUpside}</div>
        <DropdownMenu
          trigger={<Button variant="ghost" size="icon" onClick={(e: React.MouseEvent)=>e.stopPropagation()}><MoreHorizontal className="h-4 w-4"/></Button>}
          items={[...stageOrder.map(s=>({ label:stageLabel[s], onClick:()=>onStageChange(s), icon:stageIcon(s) })),{separator:true},{ label:'Archive', onClick:onArchive, icon:<Archive className="h-4 w-4"/> },{ label:'Delete', onClick:onDelete, icon:<Trash2 className="h-4 w-4"/>, danger:true }]}
        />
      </div>
    </motion.button>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// BLAZE RAIL — with all new blocks integrated
// ══════════════════════════════════════════════════════════════════════════

function BlazeRail({ item, progress, onAskBlaze, onCreateStudio }: { item: Opportunity; progress: ProgressState; onAskBlaze: () => void; onCreateStudio: () => void }) {
  const continuity = useMemo(() => {
    if (item.stage==='planning')   return `You saved this ${item.savedAgo}. Momentum is still ${item.momentum}. The next move is to lock the angle and package speed.`;
    if (item.stage==='creating')   return 'This play is already in motion. Keep execution tight and avoid overdeveloping the concept.';
    if (item.stage==='publishing') return 'You are at the release edge. Title, hook, and timing matter more than adding complexity.';
    if (item.stage==='paused')     return 'This opportunity is paused. Reopen it only if signal strength or a new angle returns.';
    if (progress.winConfirmed)     return 'This is no longer just an opportunity. It is a repeatable signal worth turning into a system.';
    return 'This opportunity is active inside your Command Center. The goal now is forward motion, not more browsing.';
  }, [item, progress]);

  const lastVisitChanges = useMemo(() => buildLastVisitChanges(item, progress), [item, progress]);
  const bestMove = useMemo(() => buildBestMoveNow(item, progress), [item, progress]);

  function changeToneClass(tone: 'cyan'|'emerald'|'amber') {
    if (tone==='emerald') return 'border-emerald-300/20 bg-emerald-300/[0.07] text-emerald-50';
    if (tone==='amber')   return 'border-amber-300/20 bg-amber-300/[0.07] text-amber-50';
    return 'border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-50';
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <Card className="overflow-hidden rounded-[28px] bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.16),_transparent_40%),rgba(2,6,23,0.88)] shadow-2xl shadow-cyan-950/20">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div><div className="text-[11px] uppercase tracking-[0.28em] text-cyan-300/80">Blaze Continuity</div><CardTitle className="mt-2 text-xl">Stay in motion</CardTitle></div>
            <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-2 text-cyan-200"><Flame className="h-5 w-5"/></div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">

          {/* What Changed Since Last Visit */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="rounded-xl border border-white/10 bg-white/[0.05] p-2 text-cyan-200"><Activity className="h-4 w-4"/></div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">What changed since last visit</div>
                <div className="mt-1 text-sm font-medium text-white">Live intelligence updates</div>
              </div>
            </div>
            <div className="space-y-2">
              {lastVisitChanges.map(change => (
                <div key={change.label} className={['rounded-2xl border p-3 text-sm leading-6', changeToneClass(change.tone)].join(' ')}>
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-lg border border-white/10 bg-black/10 p-1.5">
                      {change.tone==='emerald'?<Eye className="h-3.5 w-3.5"/>:change.tone==='amber'?<TimerReset className="h-3.5 w-3.5"/>:<Zap className="h-3.5 w-3.5"/>}
                    </div>
                    <div><div className="font-medium">{change.label}</div><div className="mt-1 opacity-90">{change.detail}</div></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Best Move Now */}
          <div className="rounded-[24px] border border-cyan-300/20 bg-cyan-300/[0.08] p-4 shadow-[0_0_28px_rgba(34,211,238,0.08)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] uppercase tracking-[0.24em] text-cyan-200/80">Best move now</div>
                <div className="mt-2 text-base font-semibold text-cyan-50">{bestMove.title}</div>
                <div className="mt-2 text-sm leading-6 text-cyan-50/90">{bestMove.detail}</div>
              </div>
              <div className="rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-2 text-cyan-100"><Zap className="h-4 w-4"/></div>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Button onClick={onCreateStudio} className="justify-start rounded-2xl px-4"><Wand2 className="mr-2 h-4 w-4"/>{bestMove.primaryLabel}</Button>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button variant="outline" onClick={onAskBlaze} className="justify-start rounded-2xl border-white/10 bg-white/[0.04] text-slate-100 hover:bg-white/[0.08]"><Flame className="mr-2 h-4 w-4"/>{bestMove.secondaryA}</Button>
                <Button variant="outline" onClick={onCreateStudio} className="justify-start rounded-2xl border-white/10 bg-white/[0.04] text-slate-100 hover:bg-white/[0.08]"><ArrowUpRight className="mr-2 h-4 w-4"/>{bestMove.secondaryB}</Button>
              </div>
            </div>
          </div>

          {/* Continuity paragraph */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-slate-200">{continuity}</div>

          {/* Recommended next actions */}
          <div className="space-y-3">
            <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Recommended next actions</div>
            <div className="space-y-2">
              {['Tighten the opening hook before production.','Match the format to the platform-native pacing.','Keep the first version simple enough to publish fast.'].map(action=>(
                <div key={action} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-200">
                  <ChevronRight className="mt-0.5 h-4 w-4 flex-none text-cyan-300"/><span>{action}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick prompts */}
          <div className="space-y-3">
            <div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Quick prompts</div>
            <div className="grid gap-2">
              {['Ask Blaze for a Hook','Ask Blaze for Best Timing','Ask Blaze for Monetization Angle'].map(prompt=>(
                <button key={prompt} onClick={onAskBlaze} className="flex w-full items-center justify-start rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-200 transition hover:bg-white/[0.06]">
                  <Sparkles className="mr-2 h-4 w-4"/>{prompt}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-[28px]">
        <CardHeader className="pb-3"><CardTitle className="text-base">Control notes</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm text-slate-300">
          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"><Target className="mt-0.5 h-4 w-4 flex-shrink-0 text-cyan-300"/><span>The Command Center is for execution. Keep this page operational and calm.</span></div>
          <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3"><AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300"/><span>Avoid feature creep. Better guidance and stronger action beats more dashboard chrome.</span></div>
        </CardContent>
      </Card>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ══════════════════════════════════════════════════════════════════════════

export default function CommandCenterPage() {
  const [query,         setQuery]         = useState('');
  const [sortMode,      setSortMode]      = useState('recent');
  const [filterMode,    setFilterMode]    = useState('all');
  const [rightRailOpen, setRightRailOpen] = useState(true);
  const [items,         setItems]         = useState<Opportunity[]>([]);
  const [selectedId,    setSelectedId]    = useState<string | null>(null);
  const [progressMap,   setProgressMap]   = useState<Record<string, ProgressState>>({});
  const [loaded,        setLoaded]        = useState(false);

  useEffect(() => {
    const raws     = readSavedOpportunitiesRaw();
    const stages   = safeRead<Record<string,OpportunityStage>>(LS_STAGES, {});
    const archived = safeRead<string[]>(LS_ARCHIVED, []);
    const deleted  = safeRead<string[]>(LS_DELETED, []);
    const progress = safeRead<Record<string,ProgressState>>(LS_PROGRESS, {});
    const savedSel = safeRead<string|null>(LS_SELECTED, null);

    const normalized: Opportunity[] = [];
    for (const raw of raws) {
      const id = str((raw as any)?.id) || str((raw as any)?.topic_id);
      const opp = normalizeRawToOpportunity(raw, stages[id] || stages[deriveIdFromRaw(raw)]);
      if (!opp) continue;
      if (deleted.includes(opp.id)) continue;
      opp.archived = archived.includes(opp.id);
      if (stages[opp.id]) opp.stage = stages[opp.id];
      normalized.push(opp);
    }

    setItems(normalized);
    setProgressMap(progress);
    const stillExists = savedSel && normalized.some(o => o.id === savedSel);
    if (stillExists) { setSelectedId(savedSel); } else { const first = normalized.find(o => !o.archived); setSelectedId(first?.id ?? null); }
    setLoaded(true);
  }, []);

  useEffect(() => { if (selectedId) safeWrite(LS_SELECTED, selectedId); }, [selectedId]);

  const visibleItems = useMemo(() => {
    let next = [...items];
    if (filterMode==='in-progress') next=next.filter(i=>!['won','paused','dropped'].includes(i.stage)&&!i.archived);
    else if (filterMode==='won') next=next.filter(i=>i.stage==='won');
    else if (filterMode==='archived') next=next.filter(i=>i.archived);
    else next=next.filter(i=>!i.archived);
    if (query.trim()) { const q=query.toLowerCase(); next=next.filter(i=>[i.title,i.platform,i.category,i.stage,i.momentum].join(' ').toLowerCase().includes(q)); }
    if (sortMode==='recent') next.sort((a,b)=>a.savedAgo.localeCompare(b.savedAgo));
    if (sortMode==='upside') next.sort((a,b)=>b.confidence-a.confidence);
    if (sortMode==='needs-action') { const rank=(s:OpportunityStage)=>stageOrder.indexOf(s); next.sort((a,b)=>rank(a.stage)-rank(b.stage)); }
    return next;
  }, [items, query, sortMode, filterMode]);

  const selected  = visibleItems.find(i=>i.id===selectedId) ?? visibleItems[0] ?? null;
  const progress  = selected ? (progressMap[selected.id] ?? defaultProgress) : defaultProgress;
  const scorecard = useMemo(() => selected ? buildScorecardModel(selected) : null, [selected]);

  const updateStage = useCallback((id: string, stage: OpportunityStage) => {
    setItems(prev=>prev.map(i=>i.id===id?{...i,stage}:i));
    const current=safeRead<Record<string,OpportunityStage>>(LS_STAGES,{}); safeWrite(LS_STAGES,{...current,[id]:stage});
  }, []);

  const archiveItem = useCallback((id: string) => {
    setItems(prev=>prev.map(i=>i.id===id?{...i,archived:true}:i));
    const c=safeRead<string[]>(LS_ARCHIVED,[]); if(!c.includes(id)) safeWrite(LS_ARCHIVED,[...c,id]);
  }, []);

  const deleteItem = useCallback((id: string) => {
    const next=items.filter(i=>i.id!==id); setItems(next);
    const c=safeRead<string[]>(LS_DELETED,[]); if(!c.includes(id)) safeWrite(LS_DELETED,[...c,id]);
    if (selectedId===id) { const first=next.find(i=>!i.archived); setSelectedId(first?.id??null); }
  }, [items, selectedId]);

  const toggleProgress = useCallback((key: keyof ProgressState) => {
    if (!selected) return;
    setProgressMap(prev => {
      const current=prev[selected.id]??{...defaultProgress};
      const updated={...current,[key]:!current[key]};
      const next={...prev,[selected.id]:updated};
      safeWrite(LS_PROGRESS,next); return next;
    });
  }, [selected]);

  const handleSelect = useCallback((id: string) => { setSelectedId(id); safeWrite(LS_SELECTED,id); }, []);

  const handleCreateStudio = useCallback(() => {
    if (!selected) return;
    safeWrite('farsight_create_studio_seed', { id:selected.id, title:selected.title, summary:selected.summary, platform:selected.platform, format:selected.format, hook:selected.hook, bestMove:selected.bestMove, monetizationPath:selected.monetizationPath, timing:selected.timing, urgency:selected.urgency });
    navigate('/create-studio');
  }, [selected]);

  const handleAskBlaze = useCallback(() => {
    if (!selected) return;
    try { const e=sessionStorage.getItem('farsight_visitor_context'); const ctx=e?JSON.parse(e):{};
      sessionStorage.setItem('farsight_visitor_context', JSON.stringify({ ...ctx, source:'command_center', stage:selected.stage, opportunityId:selected.id, blazeFirstMessage:`You saved ${selected.title}. Stage: ${selected.stage}. ${selected.summary}`.trim(), blazeEvaluation:selected.summary, timestamp:new Date().toISOString() }));
    } catch {}
    window.dispatchEvent(new CustomEvent('blaze:invite',{detail:{autoConnect:false}}));
  }, [selected]);

  if (!loaded) {
    return <div className="min-h-screen flex items-center justify-center" style={{ background:'linear-gradient(180deg,#020617,#020817 42%,#030712)', paddingTop:'80px' }}><div className="h-1 w-24 overflow-hidden rounded-full" style={{ background:'rgba(255,255,255,0.06)' }}><div className="h-full w-3/5 rounded-full animate-pulse" style={{ background:'rgba(34,211,238,0.40)' }}/></div></div>;
  }

  if (!visibleItems.length && !selected) {
    return (
      <div className="min-h-screen p-6 text-white" style={{ background:'radial-gradient(circle at top,rgba(34,211,238,0.12),transparent 28%),linear-gradient(180deg,#020617,#020817 42%,#030712)', paddingTop:'6rem' }}>
        <div className="mx-auto flex min-h-[85vh] max-w-7xl items-center justify-center">
          <Card className="w-full max-w-2xl rounded-[36px] p-6 text-center shadow-2xl">
            <CardContent className="pt-6">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[28px] border border-cyan-300/20 bg-cyan-300/10 text-cyan-200"><Target className="h-10 w-10"/></div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">No Active Plays Yet</h1>
              <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-300">Save opportunities from Predict to turn signal into action. This is where momentum becomes execution.</p>
              <div className="mt-8 flex items-center justify-center gap-3">
                <Button onClick={() => navigate('/predict')} className="rounded-2xl px-5">Go to Predict</Button>
                <Button variant="outline" className="rounded-2xl">Learn the workflow</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!selected) return null;

  return (
    <div className="min-h-screen text-white" style={{ background:'radial-gradient(circle at top,rgba(34,211,238,0.12),transparent 25%),radial-gradient(circle at 80% 0%,rgba(168,85,247,0.10),transparent 20%),linear-gradient(180deg,#020617,#020817 42%,#030712)', paddingTop:'80px' }}>
      <div className="mx-auto max-w-[1680px] p-4 md:p-6 xl:p-8">

        {/* Page header */}
        <div className="mb-6 flex flex-col gap-4 rounded-[34px] border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-cyan-950/10 backdrop-blur md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.34em] text-cyan-300/80">Farsight Command Center</div>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">Execution room for active plays</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300 md:text-base">Predict finds the signal. Command Center converts it into output, timing, and monetization.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatPill label="Active plays" value={items.filter(i=>!i.archived&&!['won','dropped'].includes(i.stage)).length}/>
            <StatPill label="Publishing" value={items.filter(i=>i.stage==='publishing').length}/>
            <StatPill label="Won" value={items.filter(i=>i.stage==='won').length}/>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)_340px]">

          {/* ── LEFT RAIL ── */}
          <Card className="overflow-hidden rounded-[32px] shadow-xl">
            <CardHeader className="space-y-4 pb-4">
              <div className="flex items-center justify-between">
                <div><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Opportunity pipeline</div><CardTitle className="mt-2 text-xl">Saved plays</CardTitle></div>
                <Button variant="ghost" size="icon"><Filter className="h-4 w-4"/></Button>
              </div>
              <div className="grid gap-3">
                <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"/><Input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search saved opportunities" className="pl-10"/></div>
                <div className="grid grid-cols-2 gap-3">
                  <NativeSelect value={sortMode} onChange={setSortMode} options={[{value:'recent',label:'Recently Saved'},{value:'upside',label:'Highest Upside'},{value:'needs-action',label:'Needs Action'}]}/>
                  <NativeSelect value={filterMode} onChange={setFilterMode} options={[{value:'all',label:'All'},{value:'in-progress',label:'In Progress'},{value:'won',label:'Won'},{value:'archived',label:'Archived'}]}/>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <ScrollArea className="h-[calc(100vh-280px)] pr-2">
                <div className="space-y-3">
                  {visibleItems.map(item=>(
                    <RailItem key={item.id} item={item} selected={item.id===selected.id} onSelect={()=>handleSelect(item.id)} onStageChange={stage=>updateStage(item.id,stage)} onArchive={()=>archiveItem(item.id)} onDelete={()=>deleteItem(item.id)}/>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* ── CENTER WORKSPACE ── */}
          <div className="space-y-6">

            {/* Active play header */}
            <Card className="overflow-hidden rounded-[32px] shadow-xl">
              <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="p-6 md:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className="border-cyan-300/20 bg-cyan-300/10 text-cyan-100">Active Play</Badge>
                        <Badge className={momentumTone[selected.momentum]}>{selected.momentum}</Badge>
                        <Badge className={stageTone[selected.stage]}>{stageLabel[selected.stage]}</Badge>
                      </div>
                      <h2 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-white md:text-[2rem]">{selected.title}</h2>
                      <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-300">
                        <span>{selected.category}</span><span className="text-slate-600">•</span><span>{selected.platform}</span><span className="text-slate-600">•</span><span>Saved {selected.savedAgo}</span><span className="text-slate-600">•</span><span>Updated {selected.lastUpdated}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={handleCreateStudio} className="rounded-2xl px-4"><Wand2 className="mr-2 h-4 w-4"/>Start Create Studio</Button>
                      <Button variant="outline" onClick={handleAskBlaze} className="rounded-2xl"><Flame className="mr-2 h-4 w-4"/>Ask Blaze</Button>
                      <DropdownMenu trigger={<Button variant="outline" className="rounded-2xl">More</Button>} items={[{label:'Archive',onClick:()=>archiveItem(selected.id),icon:<Archive className="h-4 w-4"/>},{label:'Delete',onClick:()=>deleteItem(selected.id),icon:<Trash2 className="h-4 w-4"/>,danger:true}]}/>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <StatPill label="Confidence" value={selected.confidence?`${selected.confidence}%`:'—'}/>
                    <StatPill label="Estimated upside" value={selected.estimatedUpside}/>
                    <StatPill label="Urgency" value={selected.urgency}/>
                    <StatPill label="Best timing" value={selected.timing}/>
                  </div>

                  {/* Today's Focus banner */}
                  {scorecard && (
                    <div className="mt-6 rounded-[24px] border border-cyan-300/20 bg-cyan-300/[0.07] p-4 text-sm leading-6 text-cyan-50 shadow-[0_0_24px_rgba(34,211,238,0.08)]">
                      <div className="text-[11px] uppercase tracking-[0.24em] text-cyan-200/80">Today's Focus</div>
                      <div className="mt-2">{selected.title} currently has the strongest modeled move window because timing strength is {scorecard.timingStrength} and projected virality lift is {scorecard.projectedLift}.</div>
                    </div>
                  )}

                  <Separator className="my-6"/>
                  <div><div className="mb-3 text-[11px] uppercase tracking-[0.24em] text-slate-400">Pipeline stage</div><StageProgress stage={selected.stage} onChange={stage=>updateStage(selected.id,stage)}/></div>
                </div>

                <div className="relative min-h-[320px] overflow-hidden border-t border-white/10 lg:border-l lg:border-t-0">
                  {selected.imageUrl?<img src={selected.imageUrl} alt={selected.title} className="absolute inset-0 h-full w-full object-cover"/>:<div className="absolute inset-0" style={{ background:'linear-gradient(160deg,rgba(6,182,212,0.08),rgba(139,92,246,0.06),rgba(2,6,23,0.95))' }}/>}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/10"/>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.30),_transparent_35%)]"/>
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-black/35 p-4 backdrop-blur"><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Primary driver</div><div className="mt-2 text-sm leading-6 text-white">{selected.primaryDriver}</div></div>
                      <div className="rounded-2xl border border-white/10 bg-black/35 p-4 backdrop-blur"><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Key risk</div><div className="mt-2 text-sm leading-6 text-white">{selected.keyRisk}</div></div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Virality Scorecard */}
            <ViralityScorecard item={selected}/>

            {/* Create Studio Readiness */}
            <CreateStudioReadinessStrip item={selected} progress={progress}/>

            {/* Why This Matters + Recommended Move */}
            <div className="grid gap-6 xl:grid-cols-2">
              <Card className="rounded-[30px]">
                <CardHeader><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Why this matters</div><CardTitle className="text-xl">Strategic context</CardTitle></CardHeader>
                <CardContent className="space-y-4 text-sm leading-7 text-slate-300">
                  <p>{selected.summary}</p>
                  {selected.whyNow&&<p>{selected.whyNow}</p>}
                  {selected.audienceSignal&&<div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Audience signal</div><div className="mt-2 text-slate-200">{selected.audienceSignal}</div></div>}
                </CardContent>
              </Card>
              <Card className="rounded-[30px]">
                <CardHeader><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Recommended move</div><CardTitle className="text-xl">What to do next</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-[26px] border border-cyan-300/20 bg-cyan-300/[0.07] p-5 text-base leading-7 text-cyan-50 shadow-[0_0_30px_rgba(34,211,238,0.08)]">{selected.bestMove}</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Best timing</div><div className="mt-2 text-sm text-white">{selected.timing}</div></div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Platform focus</div><div className="mt-2 text-sm text-white">{selected.platform}</div></div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Decision Impact Graph */}
            <DecisionImpactGraph item={selected}/>

            {/* Best Format + Monetization Module */}
            <div className="grid gap-6 xl:grid-cols-2">
              <Card className="rounded-[30px]">
                <CardHeader><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Best format engine</div><CardTitle className="text-xl">Packaging guidance</CardTitle></CardHeader>
                <CardContent className="grid gap-4">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Format</div><div className="mt-2 text-sm leading-6 text-white">{selected.format}</div></div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Hook direction</div><div className="mt-2 text-sm leading-6 text-white">{selected.hook}</div></div>
                </CardContent>
              </Card>
              <MonetizationModule item={selected} onAskBlaze={handleAskBlaze} onCreateStudio={handleCreateStudio}/>
            </div>

            {/* Progress Tracker */}
            <Card className="rounded-[30px]">
              <CardHeader><div className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Progress tracker</div><CardTitle className="text-xl">Move this play forward</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  {([['scriptComplete','Script Complete'],['filmed','Filmed'],['edited','Edited'],['posted','Posted'],['first1kViews','First 1K Views'],['monetized','Monetized'],['winConfirmed','Win Confirmed']] as [keyof ProgressState,string][]).map(([key,label]) => {
                    const checked=progress[key];
                    return (
                      <label key={key} className={['flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition',checked?'border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-50':'border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/[0.05]'].join(' ')}>
                        <Checkbox checked={checked} onCheckedChange={()=>toggleProgress(key)}/>
                        <span className="text-sm font-medium">{label}</span>
                      </label>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Right rail toggle (mobile/tablet) */}
            <div className="space-y-4">
              <div className="flex justify-end xl:hidden">
                <Button variant="outline" className="rounded-2xl" onClick={()=>setRightRailOpen(v=>!v)}>
                  {rightRailOpen?<><PanelRightClose className="mr-2 h-4 w-4"/>Hide Blaze rail</>:<><PanelRightOpen className="mr-2 h-4 w-4"/>Show Blaze rail</>}
                </Button>
              </div>
              <div className={rightRailOpen?'block':'hidden xl:block'}>
                <BlazeRail item={selected} progress={progress} onAskBlaze={handleAskBlaze} onCreateStudio={handleCreateStudio}/>
              </div>
            </div>
          </div>

          {/* ── RIGHT RAIL (desktop) ── */}
          <div className="hidden xl:block">
            <BlazeRail item={selected} progress={progress} onAskBlaze={handleAskBlaze} onCreateStudio={handleCreateStudio}/>
          </div>

        </div>
      </div>
    </div>
  );
}

function deriveIdFromRaw(raw: unknown): string {
  if (!raw||typeof raw!=='object') return '';
  const r=raw as Record<string,unknown>; return str(r.id)||str(r.topic_id)||'';
}