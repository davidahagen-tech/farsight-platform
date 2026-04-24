import { useState, useEffect } from 'react';
import { TrendingUp, ArrowRight, Zap, DollarSign, Clock3 } from 'lucide-react';
import Footer from '../components/Footer';
import ComingSoonStrip from '../components/ComingSoonStrip';

import CreatorEconomyReality from '../components/CreatorEconomyReality';
import { supabase } from '../lib/supabase';

const FLYWHEEL_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/farsight_flywheel_loop.mp4';

// ── Farsight prediction type ───────────────────────────────────────────────
interface FarsightPrediction {
  id: string;
  topic: string;
  category: string;
  predicted_viral_date: string;
  confidence_score: number;
  prediction_horizon_days: number;
  emotional_trigger?: string;
  rationale?: string;
  signals?: any;
  image_url?: string;
  status?: string;
  created_at?: string;
}

interface TrendingTopic {
  id?: string;
  topic_name: string;
  virality_score: number;
  comedy_angle?: string;
  why_trending?: string;
  suggested_prompt?: string;
  roast_prompt?: string;
  hashtags: string[];
  category: string;
  category_id?: string;
  comedy_style?: string;
  momentum?: string;
  search_volume?: number;
  content_format?: string;
  emotional_trigger?: string;
  trigger_intensity?: number;
  secondary_trigger?: string;
  scanned_at?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  image_url?: string;
}

interface TrendingResponse {
  success: boolean;
  updated_at: string;
  topics: TrendingTopic[];
}



// ── Helpers ────────────────────────────────────────────────────────────────
function getTimeSince(dateString: string | null | undefined): string {
  if (!dateString) return 'Checking';
  const now = new Date();
  const updated = new Date(dateString);
  if (isNaN(updated.getTime())) return 'Checking';
  const diffMs = now.getTime() - updated.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''}`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays !== 1 ? 's' : ''}`;
}

function getTimeUntilNextScan(lastScanTime: string | null | undefined): string {
  if (!lastScanTime) return 'Checking';
  const now = new Date();
  const currentHour = now.getUTCHours();
  const scanHours = [0, 6, 12, 18];
  let nextScanHour = scanHours.find(h => h > currentHour);
  if (!nextScanHour) nextScanHour = scanHours[0];
  const nextScan = new Date(now);
  nextScan.setUTCHours(nextScanHour, 0, 0, 0);
  if (nextScanHour <= currentHour) nextScan.setUTCDate(nextScan.getUTCDate() + 1);
  const diffMs = nextScan.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (diffMs <= 0) return 'Soon';
  if (diffHours > 0) return `${diffHours}h ${diffMins}m`;
  return `${diffMins}m`;
}

function toTitleCase(str: string): string {
  return str.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
}

function formatSearchVolume(volume?: number): string {
  if (!volume) return '0';
  if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(0)}K`;
  return volume.toString();
}

function normalizeViralityScore(score: number): number {
  if (score > 10) return Math.min(Math.round(score / 10), 10);
  return Math.round(score);
}

function getViralityIcon(score: number) {
  const n = normalizeViralityScore(score);
  if (n >= 8) return '🔥';
  if (n >= 5) return '⚡';
  return '❄️';
}

function getViralityColor(score: number) {
  const n = normalizeViralityScore(score);
  if (n >= 8) return { text: 'text-cyan-300',   ring: '#00D4FF' };
  if (n >= 5) return { text: 'text-violet-300',  ring: '#9B1DFF' };
  return              { text: 'text-slate-400',   ring: '#6E7891' };
}

function getMomentumBadge(momentum?: string) {
  const m = (momentum || 'steady').toLowerCase();
  if (m === 'exploding') return { emoji: '🔥', text: 'Exploding', color: 'text-orange-300', bg: 'bg-orange-500/15', border: 'border-orange-500/30' };
  if (m === 'rising')    return { emoji: '📈', text: 'Rising',    color: 'text-yellow-300', bg: 'bg-yellow-500/15', border: 'border-yellow-500/30' };
  if (m === 'fading')    return { emoji: '📉', text: 'Fading',    color: 'text-slate-400',  bg: 'bg-slate-500/15',  border: 'border-slate-500/30'  };
  return                        { emoji: '➡️', text: 'Steady',    color: 'text-cyan-300',   bg: 'bg-cyan-500/10',   border: 'border-cyan-500/20'   };
}

function getContentFormatDisplay(format?: string) {
  if (!format) return null;
  const map: Record<string, string> = {
    reaction: '🎬 Reaction', skit: '🎭 Skit', commentary: '🎙️ Commentary',
    explainer: '📚 Explainer', duet: '🎵 Duet', greenscreen: '🟩 Greenscreen',
  };
  return map[format.toLowerCase()] || `🎬 ${format}`;
}

function getRecommendedFormat(category?: string): string {
  if (!category) return 'Trending Content';
  const c = category.toLowerCase();
  if (c === 'celebrity' || c === 'entertainment') return 'Viral Video';
  if (c === 'technology' || c === 'science' || c === 'tech') return 'Explainer';
  if (c === 'sports') return 'Hot Take';
  if (c === 'finance') return 'Explainer';
  return 'Trending Content';
}

function getEmotionalTriggerBadge(trigger?: string) {
  if (!trigger) return null;
  const map: Record<string, { emoji: string; color: string; bg: string; border: string }> = {
    'Humor':       { emoji: '😂', color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500/40' },
    'Outrage':     { emoji: '😡', color: 'text-red-400',    bg: 'bg-red-500/20',    border: 'border-red-500/40'    },
    'Curiosity':   { emoji: '🤔', color: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/40' },
    'Inspiration': { emoji: '✨', color: 'text-yellow-300', bg: 'bg-yellow-400/20', border: 'border-yellow-400/40' },
    'Fear':        { emoji: '😨', color: 'text-blue-400',   bg: 'bg-blue-500/20',   border: 'border-blue-500/40'   },
    'Nostalgia':   { emoji: '🕰️', color: 'text-amber-400',  bg: 'bg-amber-500/20',  border: 'border-amber-500/40'  },
    'Awe':         { emoji: '😮', color: 'text-cyan-400',   bg: 'bg-cyan-500/20',   border: 'border-cyan-500/40'   },
    'Empathy':     { emoji: '💙', color: 'text-blue-300',   bg: 'bg-blue-400/20',   border: 'border-blue-400/40'   },
  };
  const style = map[trigger] || { emoji: '⚡', color: 'text-slate-400', bg: 'bg-slate-500/20', border: 'border-slate-500/40' };
  return { ...style, text: trigger };
}

function getEarningEstimate(confidence: number, horizon: number): string {
  if (confidence >= 85) return horizon <= 7 ? '$18,000–$42,000' : horizon <= 14 ? '$22,000–$45,000' : '$25,000–$50,000';
  if (confidence >= 75) return horizon <= 7 ? '$10,000–$25,000' : horizon <= 14 ? '$12,000–$30,000' : '$15,000–$35,000';
  return '$5,000–$15,000';
}

function predictionToTopic(p: FarsightPrediction): TrendingTopic {
  const peakDate = new Date(p.predicted_viral_date).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
  const earning = getEarningEstimate(p.confidence_score, p.prediction_horizon_days);
  const viralityScore = Math.round(p.confidence_score / 10);
  const momentum = p.confidence_score >= 85 ? 'exploding'
    : p.confidence_score >= 75 ? 'rising' : 'steady';
  return {
    id:               p.id,
    topic_name:       p.topic,
    virality_score:   viralityScore,
    comedy_angle:     p.rationale || '',
    roast_prompt:     `Predicted peak: ${peakDate} · Est. earnings: ${earning} · ${p.prediction_horizon_days}-day forward signal`,
    hashtags:         [],
    category:         p.category || 'Other',
    emotional_trigger: p.emotional_trigger || '',
    momentum,
    image_url:        p.image_url || '',
    created_at:       p.created_at,
  };
}

// ── Hero sub-components ────────────────────────────────────────────────────
function SignalCard({ title, value, accent }: { title: string; value: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#0B1020]/90 px-3 py-3 backdrop-blur-md"
      style={{ boxShadow: '0 8px 30px rgba(0,0,0,0.28)' }}>
      <div className="text-xs text-slate-400">{title}</div>
      <div className={`mt-1 text-base font-semibold ${accent || 'text-white'}`}>{value}</div>
    </div>
  );
}

function ActionCell({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#06080F]/70 px-3 py-3 text-center">
      <div className="text-xs font-bold uppercase tracking-[0.18em] text-white">{title}</div>
      <div className="mt-1 text-[11px] text-slate-400">{subtitle}</div>
    </div>
  );
}

function MetricPill({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0B1020]/85 px-4 py-2 text-sm text-slate-300">
      <span style={{ color: '#00D4FF' }}>{icon}</span>
      {text}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export default function FarsightBrowsePage() {
  const [data, setData]   = useState<TrendingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);

  const goToPredict = () => {
    window.history.pushState({}, '', '/predict');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const inviteBlaze = () => {
    window.dispatchEvent(new CustomEvent('blaze:invite'));
  };

  useEffect(() => {
    (async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const { data: predictions, error: fetchError } = await supabase
          .from('farsight_predictions')
          .select('*')
          .eq('status', 'active')
          .gt('predicted_viral_date', today)
          .order('confidence_score', { ascending: false })
          .limit(30);

        if (fetchError) throw fetchError;

        const mapped: TrendingTopic[] = (predictions || []).map(predictionToTopic);
        const latestCreated = mapped.length > 0
          ? (predictions as FarsightPrediction[]).reduce((a, b) =>
              new Date(a.created_at || 0) > new Date(b.created_at || 0) ? a : b
            ).created_at || new Date().toISOString()
          : new Date().toISOString();

        setData({ success: true, updated_at: latestCreated, topics: mapped });
      } catch (err) {
        console.error('[FarsightBrowsePage]', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);


  if (loading) {
    return (
      <div className="min-h-screen text-white" style={{ background: '#06080F' }}>
        <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center mb-12">
            <div className="h-12 bg-white/5 rounded-2xl w-96 mx-auto mb-4 animate-pulse" />
            <div className="h-6 bg-white/5 rounded-xl w-64 mx-auto animate-pulse" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !data || !data.topics || data.topics.length === 0) {
    return (
      <div className="min-h-screen text-white" style={{ background: '#06080F' }}>
        <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-12">
              <TrendingUp className="w-16 h-16 mx-auto mb-4" style={{ color: '#6E7891' }} />
              <h2 className="font-bold text-xl md:text-2xl text-white mb-2">
                Farsight is scanning the intelligence feed
              </h2>
              <p className="text-slate-400 mb-6">Check back soon for the latest predictions</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const top20 = data.topics.slice(0, 20);

  return (
    <div className="min-h-screen text-white" style={{ background: '#06080F' }}>

      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0" style={{
        background: 'radial-gradient(circle at 20% 10%,rgba(0,212,255,0.08),transparent 25%),radial-gradient(circle at 80% 20%,rgba(155,29,255,0.06),transparent 20%)',
        zIndex: 0,
      }} />

      <div className="relative z-10">

        {/* ── HERO — Opportunity-First ── */}
        <section className="relative overflow-hidden border-b border-white/8" style={{ background: '#06080F' }}>

          {/* Grid texture */}
          <div className="pointer-events-none absolute inset-0"
            style={{
              opacity: 0.04,
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.15) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.15) 1px,transparent 1px)',
              backgroundSize: '64px 64px',
            }} />

          <div className="relative mx-auto px-8 sm:px-12 lg:px-16 pt-28 pb-20 lg:pt-36 lg:pb-28" style={{ maxWidth: '1600px' }}>
            <div className="grid lg:grid-cols-2 gap-24 lg:gap-32 items-center">

              {/* LEFT — Copy */}
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.22em] text-cyan-300 mb-6"
                  style={{ boxShadow: '0 0 30px rgba(0,212,255,0.08)' }}>
                  <TrendingUp className="w-3.5 h-3.5" />
                  Predictive Viral Intelligence™
                </div>

                <h1 className="font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.0] tracking-tight mb-6">
                  See What Will Make Money Before Everyone Else
                </h1>

                <p className="text-lg text-slate-300 leading-relaxed mb-3 max-w-xl">
                  Farsight surfaces emerging opportunities before they peak — while most creators are still unaware they exist.
                </p>
                <p className="text-base text-slate-400 leading-relaxed mb-3 max-w-xl">
                  Most high-value windows close within days.
                </p>
                <p className="text-base font-semibold mb-6 max-w-xl" style={{ color: '#00D4FF' }}>
                  Most creators arrive after the opportunity peaks.
                </p>

                <div className="mb-8">
                  <div className="text-xl font-bold mb-2" style={{ color: '#00D4FF' }}>
                    $10,000–$50,000 opportunity windows — identified early
                  </div>
                  <div className="text-base text-slate-400">
                    272+ opportunities identified this week — subscribers are already acting on them
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                  <button
                    onClick={goToPredict}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl font-bold text-base text-[#06080F] transition hover:scale-[1.02]"
                    style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', boxShadow: '0 16px 48px rgba(0,212,255,0.22)' }}>
                    See Opportunities Forming Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={inviteBlaze}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl font-bold text-base text-white transition hover:border-cyan-400/40 hover:bg-cyan-400/5"
                    style={{ border: '1px solid rgba(255,255,255,0.14)', background: 'transparent' }}>
                    Connect Live to Blaze
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <MetricPill icon={<Clock3 className="w-3.5 h-3.5" />} text="7–30 day signal horizon" />
                  <MetricPill icon={<Zap className="w-3.5 h-3.5" />} text="Peak windows: 48–72 hours" />
                  <MetricPill icon={<DollarSign className="w-3.5 h-3.5" />} text="Ranked by earning potential" />
                </div>
              </div>

              {/* RIGHT — Live Signal Panel */}
              <div className="relative w-full">
                <div className="rounded-[32px] border border-[#1B2540] p-6"
                  style={{
                    background: 'linear-gradient(180deg,rgba(13,19,36,0.98) 0%,rgba(8,12,24,0.98) 100%)',
                    boxShadow: '0 0 0 1px rgba(255,255,255,0.03),0 40px 120px rgba(0,0,0,0.6),0 0 100px rgba(0,212,255,0.09)',
                  }}>

                  <div className="rounded-[24px] border border-white/8 bg-[#0A0F1E]/90 p-6">

                    {/* Panel header */}
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div>
                        <div className="text-xs font-medium uppercase tracking-[0.26em] mb-2" style={{ color: '#00D4FF' }}>
                          Predictive Viral Intelligence™
                        </div>
                        <div className="text-lg font-bold text-white tracking-tight">
                          Opportunity Engine — Live
                        </div>
                      </div>
                      <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300 whitespace-nowrap">
                        ● Live
                      </span>
                    </div>

                    {/* Status chips */}
                    <div className="flex items-center gap-3 mb-5">
                      <span className="rounded-full border border-white/10 bg-[#06080F] px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-white">
                        7–30 Day Window
                      </span>
                      <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-1.5 text-xs font-medium text-cyan-300">
                        Early Signal Detected
                      </span>
                    </div>

                    {/* Flywheel + signal overlay */}
                    <div className="relative rounded-[20px] border border-white/8 bg-[#04070E] overflow-hidden mb-4">
                      <div className="pointer-events-none absolute inset-0"
                        style={{ background: 'radial-gradient(circle at 50% 50%,rgba(0,212,255,0.10),transparent 30%),radial-gradient(circle at 50% 50%,rgba(155,29,255,0.12),transparent 44%)' }} />

                      <div className="relative" style={{ aspectRatio: '16/11' }}>
                        <video
                          className="w-full h-full object-cover"
                          src={FLYWHEEL_URL}
                          autoPlay muted loop playsInline
                        />

                        {/* Floating signal cards */}
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-2 w-36">
                          <SignalCard title="Est. Earnings"  value="$18K–$42K"   accent="text-emerald-300" />
                          <SignalCard title="Peak Window"    value="6 Days"       accent="text-white"       />
                          <SignalCard title="Confidence"     value="87%"          accent="text-cyan-300"    />
                          <SignalCard title="Velocity"       value="Rising Fast"  accent="text-yellow-300"  />
                        </div>
                      </div>

                      {/* Action cells */}
                      <div className="grid grid-cols-3 gap-2 border-t border-white/8 p-3">
                        <ActionCell title="PREDICT" subtitle="Find the window" />
                        <ActionCell title="ANALYZE" subtitle="Rank what pays"  />
                        <ActionCell title="CREATE"  subtitle="Build before peak" />
                      </div>
                    </div>

                    {/* Bottom metrics */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: '272+',     label: 'opportunities this week'    },
                        { value: '48–72h',   label: 'peak monetization window'  },
                        { value: '$10K–$50K', label: 'per video opportunity'    },
                      ].map(m => (
                        <div key={m.value} className="rounded-xl border border-white/8 bg-[#0B1020]/85 px-3 py-3">
                          <div className="text-lg font-bold text-white tracking-tight">{m.value}</div>
                          <div className="text-[11px] text-slate-400 mt-1 leading-tight">{m.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ── OPPORTUNITY PREVIEW ── */}
        <section className="py-14 px-4 sm:px-6 lg:px-8" style={{ background: 'rgba(6,8,15,0.95)' }}>
          <div className="max-w-7xl mx-auto">

            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-violet-300 mb-4">
                <div className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
                Top Opportunities Right Now
              </div>
              <h2 className="font-bold text-2xl sm:text-3xl text-white tracking-tight">
                What's Going to Go Viral in the Next 7–30 Days
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                Ranked by earning potential · Last prediction run · Updated every 6 hours
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {top20.slice(0, 3).map((topic, idx) => {
                const mb = getMomentumBadge(topic.momentum);
                const earning = topic.roast_prompt?.match(/Est\. earnings: ([^·]+)/)?.[1]?.trim() || '$10K–$50K';
                const peak = topic.roast_prompt?.match(/Predicted peak: ([^·]+)/)?.[1]?.trim() || 'Soon';
                return (
                  <div key={topic.id || idx}
                    className="rounded-2xl border border-white/8 overflow-hidden flex flex-col transition-all hover:border-cyan-400/25 cursor-pointer"
                    style={{ background: 'rgba(11,16,32,0.8)', boxShadow: '0 8px 40px rgba(0,0,0,0.3)' }}
                    onClick={goToPredict}>

                    {/* Image header with rank overlay */}
                    {topic.image_url ? (
                      <div className="relative h-36 overflow-hidden">
                        <img src={topic.image_url} alt={topic.topic_name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #0B1020 0%, transparent 55%)' }} />
                        <span className="absolute top-3 left-3 text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center"
                          style={{ background: 'linear-gradient(135deg,#00D4FF,#9B1DFF)', color: '#06080F' }}>
                          {idx + 1}
                        </span>
                      </div>
                    ) : (
                      <div className="h-2" />
                    )}

                    <div className="p-5 flex flex-col gap-4 flex-grow">
                    <div className="flex items-start gap-3">
                      {!topic.image_url && (
                        <span className="text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ background: 'linear-gradient(135deg,#00D4FF,#9B1DFF)', color: '#06080F' }}>
                          {idx + 1}
                        </span>
                      )}
                      <h3 className="font-bold text-sm sm:text-base text-white leading-snug line-clamp-2">
                        {toTitleCase(topic.topic_name)}
                      </h3>
                    </div>

                    {/* Earnings + timing */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/8 px-3 py-2.5">
                        <div className="text-[10px] text-slate-400 mb-0.5 uppercase tracking-wider">Est. Earnings</div>
                        <div className="text-sm font-bold text-emerald-300">{earning}</div>
                      </div>
                      <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/8 px-3 py-2.5">
                        <div className="text-[10px] text-slate-400 mb-0.5 uppercase tracking-wider">Peak Date</div>
                        <div className="text-sm font-bold text-cyan-300">{peak}</div>
                      </div>
                    </div>

                    {/* Momentum + category */}
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${mb.bg} ${mb.color} border ${mb.border}`}>
                        {mb.emoji} {mb.text}
                      </span>
                      {topic.category && (
                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-white/5 text-slate-400 border border-white/10">
                          {topic.category}
                        </span>
                      )}
                    </div>
                    </div>{/* end p-5 */}
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <button
                onClick={goToPredict}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-sm border border-cyan-400/25 text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-400/5">
                View All {top20.length} Predictions →
              </button>
            </div>

          </div>
        </section>

        {/* ── URGENCY — Most Creators Arrive Too Late ── */}
        <section className="py-20 px-4 sm:px-6 lg:px-8" style={{ background: 'rgba(6,8,15,0.99)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-bold text-3xl sm:text-4xl text-white tracking-tight">
                Most Creators Arrive Too Late
              </h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-5 mb-12">

              {/* ── CARD 1 — Saturated ── */}
              <div className="rounded-2xl overflow-hidden relative flex flex-col"
                style={{
                  background: 'rgba(8,10,20,0.97)',
                  border: '1px solid rgba(255,80,40,0.22)',
                  boxShadow: '0 0 0 1px rgba(255,255,255,0.03), 0 0 40px rgba(255,60,30,0.08), 0 24px 60px rgba(0,0,0,0.5)',
                  minHeight: '200px',
                }}>
                {/* Signal layer — dense pulsing node grid */}
                <div className="absolute inset-0 overflow-hidden" style={{ opacity: 0.45 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: '10px', padding: '12px', animation: 'pulse 3s ease-in-out infinite' }}>
                    {Array.from({ length: 64 }).map((_, i) => (
                      <div key={i} style={{
                        width: i < 16 ? '5px' : '4px',
                        height: i < 16 ? '5px' : '4px',
                        borderRadius: '50%',
                        background: i < 8 ? '#FF7040' : '#FF5030',
                        opacity: [0.95,0.5,0.8,0.3,0.7,0.9,0.4,0.6][i % 8],
                        boxShadow: i < 8 ? '0 0 7px 2px #FF5030' : i % 5 === 0 ? '0 0 4px #FF5030' : 'none',
                      }} />
                    ))}
                  </div>
                  {/* Congestion bloom top-left */}
                  <div style={{
                    position: 'absolute', top: '-10px', left: '-10px',
                    width: '160px', height: '160px', borderRadius: '50%',
                    background: 'radial-gradient(ellipse at center, rgba(255,80,30,0.45) 0%, rgba(255,60,20,0.15) 40%, transparent 70%)',
                    filter: 'blur(14px)',
                  }} />
                </div>
                {/* Overlay */}
                <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 40%, rgba(255,60,20,0.13) 0%, transparent 60%), linear-gradient(to bottom, rgba(8,10,20,0.3) 0%, rgba(8,10,20,0.88) 100%)' }} />
                <div className="relative z-10 p-6 flex flex-col gap-4 flex-grow">
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255,80,40,0.15)', border: '1px solid rgba(255,80,40,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF6030', boxShadow: '0 0 6px #FF6030' }} />
                  </div>
                  <div>
                    <p className="font-bold text-white text-base mb-2 tracking-tight">Saturated</p>
                    <p className="text-slate-400 text-sm leading-relaxed">By the time something trends, the easy upside is already gone.</p>
                  </div>
                </div>
              </div>

              {/* ── CARD 2 — Crowded ── */}
              <div className="rounded-2xl overflow-hidden relative flex flex-col"
                style={{
                  background: 'rgba(8,10,20,0.97)',
                  border: '1px solid rgba(155,29,255,0.25)',
                  boxShadow: '0 0 0 1px rgba(255,255,255,0.03), 0 0 40px rgba(130,20,255,0.1), 0 24px 60px rgba(0,0,0,0.5)',
                  minHeight: '200px',
                }}>
                {/* Signal layer — SVG lines converging to center */}
                <div className="absolute inset-0 overflow-hidden" style={{ opacity: 0.5 }}>
                  <svg width="100%" height="100%" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
                    {[
                      [0,0],[150,0],[300,0],[300,100],[300,200],[150,200],[0,200],[0,100],
                      [60,40],[240,40],[240,160],[60,160],
                      [30,70],[270,70],[30,130],[270,130],
                    ].map(([x,y],i) => (
                      <line key={i} x1={x} y1={y} x2="150" y2="100"
                        stroke={i < 8 ? '#B040FF' : '#9B1DFF'}
                        strokeWidth={i < 4 ? '1.2' : '0.9'}
                        strokeOpacity={i < 4 ? '0.75' : '0.55'} />
                    ))}
                    {/* Purple radial glow at convergence */}
                    <circle cx="150" cy="100" r="28" fill="rgba(155,29,255,0.18)" />
                    <circle cx="150" cy="100" r="14" fill="rgba(180,60,255,0.35)" />
                    <circle cx="150" cy="100" r="7"  fill="#C060FF" fillOpacity="0.95" style={{ filter: 'drop-shadow(0 0 8px #9B1DFF)' }} />
                    <circle cx="150" cy="100" r="20" fill="none" stroke="#9B1DFF" strokeWidth="1.4" strokeOpacity="0.65" />
                    <circle cx="150" cy="100" r="40" fill="none" stroke="#7B0DDF" strokeWidth="0.8" strokeOpacity="0.35" />
                  </svg>
                </div>
                <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(130,20,255,0.15) 0%, transparent 60%), linear-gradient(to bottom, rgba(8,10,20,0.3) 0%, rgba(8,10,20,0.88) 100%)' }} />
                <div className="relative z-10 p-6 flex flex-col gap-4 flex-grow">
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(155,29,255,0.15)', border: '1px solid rgba(155,29,255,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#9B1DFF', boxShadow: '0 0 6px #9B1DFF' }} />
                  </div>
                  <div>
                    <p className="font-bold text-white text-base mb-2 tracking-tight">Crowded</p>
                    <p className="text-slate-400 text-sm leading-relaxed">Hundreds of creators rush into the same format at once.</p>
                  </div>
                </div>
              </div>

              {/* ── CARD 3 — Collapsed ── */}
              <div className="rounded-2xl overflow-hidden relative flex flex-col"
                style={{
                  background: 'rgba(8,10,20,0.97)',
                  border: '1px solid rgba(60,100,180,0.2)',
                  boxShadow: '0 0 0 1px rgba(255,255,255,0.03), 0 0 30px rgba(40,80,160,0.07), 0 24px 60px rgba(0,0,0,0.5)',
                  minHeight: '200px',
                }}>
                {/* Signal layer — blurred radial fade + descending waveform */}
                <div className="absolute inset-0 flex items-center justify-start" style={{ paddingLeft: '8%', opacity: 0.45 }}>
                  <div style={{
                    width: '180px', height: '180px', borderRadius: '50%',
                    background: 'radial-gradient(ellipse at center, rgba(60,140,255,0.55) 0%, rgba(40,90,200,0.2) 40%, transparent 70%)',
                    filter: 'blur(22px)',
                    animation: 'pulse 4s ease-in-out infinite',
                  }} />
                </div>
                {/* Descending signal trail */}
                <div className="absolute inset-0 overflow-hidden" style={{ opacity: 0.55 }}>
                  <svg width="100%" height="100%" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
                    {/* Main decaying arc */}
                    <path d="M 10,80 Q 60,50 100,90 Q 140,130 180,110 Q 220,90 260,130 Q 280,145 300,155"
                      fill="none" stroke="#4090D0" strokeWidth="1.8" strokeOpacity="0.7" />
                    <path d="M 10,90 Q 60,62 100,102 Q 140,142 180,120 Q 220,100 260,140 Q 280,154 300,164"
                      fill="none" stroke="#3070B0" strokeWidth="1.0" strokeOpacity="0.4" />
                    {/* Fading particle trail */}
                    {[0,1,2,3,4,5,6,7].map(i => (
                      <circle key={i}
                        cx={15 + i * 36}
                        cy={85 + Math.sin(i * 0.9) * 22 + i * 4}
                        r={4.5 - i * 0.45}
                        fill="#5090D0"
                        fillOpacity={0.85 - i * 0.1}
                      />
                    ))}
                  </svg>
                </div>
                <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 25% 50%, rgba(40,80,180,0.1) 0%, transparent 55%), linear-gradient(to bottom, rgba(8,10,20,0.3) 0%, rgba(8,10,20,0.92) 100%)' }} />
                <div className="relative z-10 p-6 flex flex-col gap-4 flex-grow">
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(60,100,200,0.15)', border: '1px solid rgba(60,100,200,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4080C0', boxShadow: '0 0 6px #4080C0' }} />
                  </div>
                  <div>
                    <p className="font-bold text-white text-base mb-2 tracking-tight">Collapsed</p>
                    <p className="text-slate-400 text-sm leading-relaxed">Margins shrink fast when the window has already closed.</p>
                  </div>
                </div>
              </div>

            </div>

            <p className="text-center text-base font-semibold tracking-wide" style={{ color: '#00D4FF' }}>
              Farsight identifies opportunity before that happens.
            </p>
          </div>
        </section>

        {/* ── SECTION 3 — Stats Ticker ── */}
        <section className="py-5 px-4 sm:px-6 lg:px-8" style={{ background: 'rgba(11,16,32,0.6)', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="max-w-7xl mx-auto">
            <p className="text-center text-slate-500 text-xs sm:text-sm leading-relaxed tracking-wide">
              <span style={{ color: '#00D4FF' }}>⚡ PVI™</span> finds the money &nbsp;·&nbsp;
              <span style={{ color: '#9B1DFF' }}>🔥 VIE™</span> captures it &nbsp;·&nbsp;
              275+ farsight_predictions scored every 6 hours &nbsp;·&nbsp;
              <span className="text-slate-300 font-semibold">💰 $10K–$50K per viral video</span> &nbsp;·&nbsp;
              AI-scored 1–10
            </p>
          </div>
        </section>

        {/* ── SECTION 8 — Farsight PVI ── */}
        <section className="relative py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <img src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/farsight_banner.webp"
            alt="" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.35 }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(6,8,15,0.7) 0%, transparent 40%, rgba(6,8,15,0.7) 100%)' }} />
          <div className="relative z-10 max-w-5xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300 mb-5">
              Farsight PVI™ — Forward Trend Intelligence
            </div>
            <h2 className="font-bold text-3xl sm:text-4xl md:text-5xl text-white mb-4 leading-tight tracking-tight">
              Profit From Viral Trends Before the Market Wakes Up
            </h2>
            <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto mb-10">
              See what goes viral 7–30 days early. Founding 100™ members are acting on tomorrow's trends today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-10">
              {[
                { days: '7 Days',  tier: 'Creator', price: '$14/mo Founding', credits: '600 credits'   },
                { days: '14 Days', tier: 'Pro',     price: '$39/mo Founding', credits: '2,000 credits' },
                { days: '30 Days', tier: 'Studio',  price: '$79/mo Founding', credits: '5,500 credits' },
              ].map(({ days, tier, price, credits }) => (
                <div key={days} className="flex flex-col items-center gap-2 rounded-2xl border border-cyan-400/20 bg-cyan-400/8 px-8 py-5">
                  <span className="font-bold text-2xl" style={{ color: '#00D4FF' }}>{days}</span>
                  <span className="text-white font-semibold text-sm">{tier}</span>
                  <span className="text-slate-400 text-xs">{price}</span>
                  <span className="text-slate-500 text-xs">{credits}</span>
                </div>
              ))}
            </div>
            <button
              onClick={goToPredict}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-lg text-[#06080F] transition hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>
              🔭 See Farsight Predictions →
            </button>
          </div>
        </section>

        <ComingSoonStrip />
        <CreatorEconomyReality />
        <Footer />
      </div>
    </div>
  );
}