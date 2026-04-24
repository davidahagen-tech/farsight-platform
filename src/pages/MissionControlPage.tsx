// src/pages/MissionControlPage.tsx
// V4 — immersive stage mount with slim Mission Control nav.

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import MissionControlStage from '../features/mission-control-v4/MissionControlStage';
import MissionControlNav   from '../features/mission-control-v4/MissionControlNav';
import type { Opportunity } from '../features/mission-control-v4/LeftPipelineScreen';
import type { ProgressState } from '../features/mission-control-v4/RightBlazeScreen';

type OS = 'tracking'|'evaluating'|'planning'|'creating'|'publishing'|'monetizing'|'won'|'paused'|'dropped';

function navigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const LS_SOURCE   = 'farsight_saved_opportunities';
const LS_SELECTED = 'farsight_command_center_selected_id';
const LS_STAGES   = 'farsight_command_center_stage_overrides';
const LS_PROGRESS = 'farsight_command_center_progress';
const LS_ARCHIVED = 'farsight_command_center_archived';
const LS_DELETED  = 'farsight_command_center_deleted';
const SS_SEED     = 'farsight_mission_control_seed';

function safeRead<T>(key: string, fb: T): T {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fb; } catch { return fb; }
}
function safeWrite(key: string, val: unknown) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}
function readRaw(): unknown[] {
  try { const r = localStorage.getItem(LS_SOURCE); if (!r) return []; const p = JSON.parse(r); return Array.isArray(p) ? p : []; } catch { return []; }
}

function str(v: unknown): string { return typeof v === 'string' && v.trim() ? v.trim() : ''; }
function first(...vals: unknown[]): string { for (const v of vals) { const s = str(v); if (s) return s; } return ''; }
function tc(s: string) { return s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()); }
function ago(iso?: string | null): string {
  if (!iso) return '';
  try { const d = Date.now() - new Date(iso).getTime(); const m = Math.floor(d/60000), h = Math.floor(d/3600000), day = Math.floor(d/86400000); if (m < 2) return 'just now'; if (m < 60) return `${m}m ago`; if (h < 24) return `${h}h ago`; return `${day}d ago`; } catch { return 'recently'; }
}
function mom(r: Record<string,unknown>) {
  const raw = first(r.momentum, r.trajectory_state).toLowerCase();
  if (raw.includes('explod')) return 'exploding' as const;
  if (raw.includes('ris')||raw.includes('grow')) return 'rising' as const;
  if (raw.includes('cool')||raw.includes('fad')) return 'cooling' as const;
  return 'steady' as const;
}
function urg(m: string, r: Record<string,unknown>) {
  const u = first(r.urgency).toLowerCase();
  if (u==='high') return 'high' as const; if (u==='medium') return 'medium' as const; if (u==='low') return 'low' as const;
  if (m==='exploding') return 'high' as const; if (m==='rising') return 'medium' as const; return 'low' as const;
}
function conf(r: Record<string,unknown>): number {
  for (const f of [r.confidence, r.prediction_confidence_score, r.realization_probability, r.virality_score]) {
    const n = Number(f); if (!isNaN(n)&&n>0) { if (n<=1) return Math.round(n*100); if (n<=10) return Math.round(n*10); return Math.round(Math.min(n,100)); }
  }
  return 0;
}
function upside(r: Record<string,unknown>): string {
  const l = first(r.estimated_upside,r.upside,r.modeled_upside,r.modeled_upside_label,r.estimatedUpside,r.value_range_label); if (l) return l;
  const lo = Number(r.estimated_value_low), hi = Number(r.estimated_value_high);
  if (lo>0&&hi>0) { const fmt = (n:number) => n>=1000?`$${Math.round(n/1000)}K`:`$${Math.round(n)}`; return `${fmt(lo)}–${fmt(hi)}`; }
  return 'Opportunity in review';
}
function timing(r: Record<string,unknown>): string {
  const e = first(r.best_timing,r.timing,r.window,r.bestTiming); if (e) return e;
  const h = Number(r.time_to_peak_hours);
  if (h>0&&h<=12) return 'Immediate'; if (h>0&&h<=24) return 'Today'; if (h>0&&h<=48) return 'Within 48h'; if (h>0) return 'This week';
  return 'As momentum confirms';
}
function makeId(r: Record<string,unknown>): string {
  const id = first(r.id, r.topic_id); if (id) return id;
  const slug = (first(r.title,r.headline,r.topic,r.topic_name)||'unknown').toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'').slice(0,40);
  const date = first(r.saved_at, r.created_at).slice(0,10); return `mc-${slug}-${date||Date.now()}`;
}
function fromRawId(raw: unknown): string {
  if (!raw||typeof raw!=='object') return ''; const r = raw as Record<string,unknown>; return str(r.id)||str(r.topic_id)||'';
}
function normalize(raw: unknown, stageOverride?: OS): Opportunity | null {
  if (!raw||typeof raw!=='object') return null; const r = raw as Record<string,unknown>;
  try {
    const momentum = mom(r);
    return {
      id: makeId(r),
      title: tc(first(r.title,r.headline,r.topic,r.topic_name)||'Untitled'),
      platform: first(r.platform)||'TikTok',
      momentum,
      urgency: urg(momentum, r),
      stage: stageOverride||'tracking',
      confidence: conf(r),
      estimatedUpside: upside(r),
      category: first(r.category,r.vertical,r.topic_type)||'Opportunity',
      savedAgo: ago(first(r.saved_at,r.created_at))||'Recently saved',
      summary: first(r.summary,r.blaze_summary,r.opportunity_summary,r.blaze_explanation_summary,r.why_now)||'This opportunity has been saved for active monitoring.',
      bestMove: first(r.best_move,r.bestMove,r.recommended_hook)||'Review the angle, confirm timing, and prepare a platform-specific draft.',
      format: first(r.format,r.best_format,r.monetization_type)||'Short-form explainer',
      hook: first(r.hook,r.hook_direction,r.recommended_hook)||'What people are missing right now…',
      timing: timing(r),
      monetizationPath: first(r.monetization_path,r.monetizationPath,r.monetization_type)||'Monetization path to be defined.',
      primaryDriver: first(r.primary_driver,r.primaryDriver,r.primary_upside_driver)||'Signal strength being evaluated.',
      keyRisk: first(r.key_risk,r.keyRisk,r.primary_risk_factor)||'Crowding or timing decay.',
      whyNow: first(r.why_now,r.whyNow)||'Timing advantage may still be available.',
      audienceSignal: first(r.audience_signal,r.audienceSignal,r.recommended_hook)||'Audience response pattern needs evaluation.',
      imageUrl: first(r.featured_image_url,r.image_url,r.imageUrl,r.thumbnail_url),
      archived: false,
    };
  } catch { return null; }
}

function buildScorecard(o: Opportunity) {
  const base    = Math.max(35, Math.min(95, o.confidence||55));
  const exec    = o.stage==='creating'?78:o.stage==='planning'?68:o.stage==='publishing'?84:58;
  const timing_ = o.momentum==='exploding'?88:o.momentum==='rising'?74:o.momentum==='steady'?59:42;
  const mono    = o.stage==='monetizing'?86:o.stage==='publishing'?72:o.stage==='creating'?61:45;
  const lift    = Math.min(100, Math.round(base*0.35+exec*0.25+timing_*0.25+mono*0.15));
  return { base, exec, lift, timing: timing_, mono };
}
function buildReadiness(o: Opportunity, p: ProgressState): number {
  let s = 38;
  if (o.stage==='planning') s+=10; if (o.stage==='creating') s+=18;
  if (o.stage==='publishing') s+=24; if (o.stage==='monetizing') s+=12;
  if (o.momentum==='exploding') s+=14; else if (o.momentum==='rising') s+=9; else if (o.momentum==='steady') s+=4;
  if (o.urgency==='high') s+=10; else if (o.urgency==='medium') s+=5;
  if (p.scriptComplete) s+=8; if (p.filmed) s+=6; if (p.edited) s+=6;
  if (o.hook?.trim().length>10) s+=6; if (o.format?.trim().length>10) s+=6;
  return Math.min(96, s);
}

const defaultProgress: ProgressState = {
  scriptComplete:false, filmed:false, edited:false, posted:false,
  first1kViews:false, monetized:false, winConfirmed:false,
};

export default function MissionControlPage() {
  const [items,       setItems]       = useState<Opportunity[]>([]);
  const [selectedId,  setSelectedId]  = useState<string|null>(null);
  const [progressMap, setProgressMap] = useState<Record<string,ProgressState>>({});
  const [query,       setQuery]       = useState('');
  const [loaded,      setLoaded]      = useState(false);

  useEffect(() => {
    let seededId: string|null = null;
    try { const s = sessionStorage.getItem(SS_SEED); if (s) { const p = JSON.parse(s); if (p?.id) seededId = p.id; sessionStorage.removeItem(SS_SEED); } } catch {}

    const raws     = readRaw();
    const stages   = safeRead<Record<string,OS>>(LS_STAGES, {});
    const archived = safeRead<string[]>(LS_ARCHIVED, []);
    const deleted  = safeRead<string[]>(LS_DELETED, []);
    const progress = safeRead<Record<string,ProgressState>>(LS_PROGRESS, {});
    const savedSel = safeRead<string|null>(LS_SELECTED, null);

    const norm: Opportunity[] = [];
    for (const raw of raws) {
      const id  = str((raw as any)?.id)||str((raw as any)?.topic_id);
      const opp = normalize(raw, stages[id]||stages[fromRawId(raw)]);
      if (!opp) continue;
      if (deleted.includes(opp.id)) continue;
      opp.archived = archived.includes(opp.id);
      if (stages[opp.id]) opp.stage = stages[opp.id];
      norm.push(opp);
    }

    setItems(norm);
    setProgressMap(progress);

    const target = seededId||savedSel;
    const exists = target && norm.some(o => o.id === target);
    if (exists) { setSelectedId(target); if (seededId) safeWrite(LS_SELECTED, seededId); }
    else { const first_ = norm.find(o => !o.archived); setSelectedId(first_?.id ?? null); }
    setLoaded(true);
  }, []);

  useEffect(() => { if (selectedId) safeWrite(LS_SELECTED, selectedId); }, [selectedId]);

  const visibleItems = useMemo(() => {
    let next = items.filter(i => !i.archived);
    if (query.trim()) { const q = query.toLowerCase(); next = next.filter(i => [i.title,i.platform,i.stage,i.momentum].join(' ').toLowerCase().includes(q)); }
    return next;
  }, [items, query]);

  const selected        = visibleItems.find(i => i.id === selectedId) ?? visibleItems[0] ?? null;
  const progress        = selected ? (progressMap[selected.id] ?? defaultProgress) : defaultProgress;
  const scorecard       = useMemo(() => selected ? buildScorecard(selected) : null, [selected]);
  const studioReadiness = useMemo(() => selected ? buildReadiness(selected, progress) : 0, [selected, progress]);

  const onSelect = useCallback((id: string) => {
    setSelectedId(id);
    safeWrite(LS_SELECTED, id);
  }, []);

  const onStageChange = useCallback((id: string, stage: OS) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, stage } : i));
    const c = safeRead<Record<string,OS>>(LS_STAGES, {});
    safeWrite(LS_STAGES, { ...c, [id]: stage });
  }, []);

  const onDelete = useCallback((id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    if (selectedId === id) {
      const remaining = visibleItems.filter(i => i.id !== id);
      const next = remaining[0]?.id ?? null;
      setSelectedId(next);
      safeWrite(LS_SELECTED, next);
    }
    const currentDeleted = safeRead<string[]>(LS_DELETED, []);
    safeWrite(LS_DELETED, [...new Set([...currentDeleted, id])]);
  }, [selectedId, visibleItems]);

  const onCreateStudio = useCallback(() => {
    if (!selected) return;
    safeWrite('farsight_create_studio_seed', {
      id: selected.id, title: selected.title, summary: selected.summary,
      platform: selected.platform, format: selected.format, hook: selected.hook,
      bestMove: selected.bestMove, monetizationPath: selected.monetizationPath,
      timing: selected.timing, urgency: selected.urgency,
    });
    navigate('/create-studio');
  }, [selected]);

  const onAskBlaze = useCallback(() => {
    if (!selected) return;
    try {
      const e = sessionStorage.getItem('farsight_visitor_context');
      const ctx = e ? JSON.parse(e) : {};
      sessionStorage.setItem('farsight_visitor_context', JSON.stringify({
        ...ctx, source: 'mission_control', stage: selected.stage,
        opportunityId: selected.id,
        blazeFirstMessage: `You saved ${selected.title}. Stage: ${selected.stage}. ${selected.summary}`.trim(),
        blazeEvaluation: selected.summary, timestamp: new Date().toISOString(),
      }));
    } catch {}
    window.dispatchEvent(new CustomEvent('blaze:invite', { detail: { autoConnect: false } }));
  }, [selected]);

  if (!loaded) {
    return (
      <div style={{ height: '100vh', overflow: 'hidden', background: '#02040a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 80, height: 2, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '60%', background: 'rgba(34,211,238,0.5)', borderRadius: 2 }} />
        </div>
      </div>
    );
  }

  return (
    /*
     * height: 100vh (not minHeight) — locks the page to exactly the viewport.
     * overflow: hidden — prevents any child from extending the scrollable area.
     * Mission Control is fixed hardware. The page must not scroll.
     */
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      overflow: 'hidden',
      background: '#02040a',
    }}>
      <MissionControlNav />

      {/*
       * flex: 1 fills remaining height after nav (48px).
       * minHeight: 0 — critical: without this, a flex child ignores its
       *   parent's height constraint and can grow to fit content.
       * overflow: hidden — clips any stage overflow at this boundary.
       */}
      <div style={{
        paddingTop: '48px',
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        <MissionControlStage
          items={visibleItems}
          selectedId={selectedId}
          selected={selected}
          scorecard={scorecard}
          studioReadiness={studioReadiness}
          progress={progress}
          query={query}
          setQuery={setQuery}
          onSelect={onSelect}
          onStageChange={onStageChange}
          onDelete={onDelete}
          onCreateStudio={onCreateStudio}
          onAskBlaze={onAskBlaze}
          navigate={navigate}
        />
      </div>
    </div>
  );
}