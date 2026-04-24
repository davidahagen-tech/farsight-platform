import { useState, useEffect, useCallback } from 'react';
import CreatorBriefModal from '../components/CreatorBriefModal';
import { TrendingUp, Filter, Lock, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import Footer from '../components/Footer';
import { supabase } from '../lib/supabase';
import { useBlazeScrollResolver } from '../hooks/useBlazeScrollResolver';
import { normalizeTopic } from '../utils/blazeScroll';
import FeaturedOpportunityPanel, { PredictOpportunity } from '../components/predict/FeaturedOpportunityPanel';
import PrimeOpportunityCard from '../components/predict/PrimeOpportunityCard';
import WatchlistSection from '../components/predict/WatchlistSection';

// ── Stage 6C: v2 fields added / extended ───────────────────────────────────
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
  blaze_spoken_summary_v2?: string;
  why_now?: string;
  recommended_hook?: string;
  opportunity_score?: number;
  trajectory_state?: string;
  time_to_peak_hours?: number;
  window_duration_hours?: number;
  crowding_risk_band?: string;
  prediction_confidence_score?: number;
  is_narrative_ready?: boolean;
  signal_strength_label?: string;
  signal_maturity_label?: string;
  timing_label?: string;
  value_range_label?: string;
  monetization_type?: string;
  estimated_value_low?: number;
  estimated_value_high?: number;
  monetization_confidence?: number;
  confidence_explanation?: string;
  opportunity_summary?: string;
  projected_views_low?: number;
  projected_views_high?: number;
  projected_views_label?: string;
  modeled_upside_low?: number;
  modeled_upside_high?: number;
  modeled_upside_label?: string;
  realization_probability?: number;
  brandability_score?: number;
  competition_score?: number;
  timing_urgency_score?: number;
  primary_upside_driver?: string;
  primary_risk_factor?: string;
  blaze_explanation_summary?: string;
  featured_image_url?: string;
  platform_revenue_low?: number;
  platform_revenue_high?: number;
  sponsorship_value_low?: number;
  sponsorship_value_high?: number;
}

interface TrendingResponse {
  success: boolean;
  updated_at: string;
  topics: TrendingTopic[];
}

interface SavedOpportunity {
  id?: string;
  topic_name: string;
  category?: string;
  opportunity_score?: number;
  signal_strength_label?: string;
  trajectory_state?: string;
  time_to_peak_hours?: number;
  window_duration_hours?: number;
  crowding_risk_band?: string;
  prediction_confidence_score?: number;
  value_range_label?: string;
  monetization_type?: string;
  why_now?: string;
  recommended_hook?: string;
  blaze_spoken_summary_v2?: string;
  image_url?: string;
  estimated_value_low?: number;
  estimated_value_high?: number;
  monetization_confidence?: number;
  modeled_upside_label?: string;
  projected_views_label?: string;
  realization_probability?: number;
  primary_upside_driver?: string;
  primary_risk_factor?: string;
  blaze_explanation_summary?: string;
  brandability_score?: number;
  saved_at: string;
}

interface PredictionCategory {
  id: string;
  name: string;
  emoji: string;
  sort_order: number;
  is_active: boolean;
  description?: string;
}

const sortOptions = ['virality', 'search_volume', 'momentum'] as const;
type SortOption = typeof sortOptions[number];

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

function getViralityColor(score: number) {
  const normalized = normalizeViralityScore(score);
  if (normalized >= 8) return { bg: 'from-red-500 to-orange-600', text: 'text-red-500', ring: 'stroke-red-500' };
  if (normalized >= 5) return { bg: 'from-orange-500 to-yellow-500', text: 'text-orange-500', ring: 'stroke-orange-500' };
  return { bg: 'from-blue-500 to-cyan-500', text: 'text-blue-500', ring: 'stroke-blue-500' };
}

function getEmotionalTriggerBadge(trigger?: string) {
  if (!trigger) return null;
  const map: Record<string, { emoji: string; color: string; bg: string; border: string }> = {
    'Humor':        { emoji: '😂', color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500/40' },
    'Outrage':      { emoji: '😡', color: 'text-red-400',    bg: 'bg-red-500/20',    border: 'border-red-500/40'    },
    'Curiosity':    { emoji: '🤔', color: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/40' },
    'Relatability': { emoji: '🫂', color: 'text-green-400',  bg: 'bg-green-500/20',  border: 'border-green-500/40'  },
    'Cringe':       { emoji: '😬', color: 'text-pink-400',   bg: 'bg-pink-500/20',   border: 'border-pink-500/40'   },
  };
  const style = map[trigger] || { emoji: '⚡', color: 'text-gray-400', bg: 'bg-gray-500/20', border: 'border-gray-500/40' };
  return { ...style, text: trigger };
}

export default function PredictPage() {
  useBlazeScrollResolver();

  const [data, setData] = useState<TrendingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [categories, setCategories] = useState<PredictionCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('virality');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [timeframe, setTimeframe] = useState<'3d' | '7d' | '14d' | '30d'>('7d');
  const [valuePotential, setValuePotential] = useState<'all' | 'high' | 'medium'>('all');
  const [crowdingRisk, setCrowdingRisk] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [difficulty, setDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');

  const SAVED_KEY = 'farsight_saved_opportunities';

  const [savedOpportunityIds, setSavedOpportunityIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      const arr: SavedOpportunity[] = raw ? JSON.parse(raw) : [];
      return new Set(arr.map(o => o.id || o.topic_name));
    } catch { return new Set(); }
  });

  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [briefOpportunity, setBriefOpportunity] = useState<TrendingTopic | null>(null);

  const handleSaveOpportunity = (topic: TrendingTopic) => {
    const key = topic.id || topic.topic_name;
    const payload: SavedOpportunity = {
      id:                       topic.id,
      topic_name:               topic.topic_name,
      category:                 topic.category,
      opportunity_score:        topic.opportunity_score,
      signal_strength_label:    topic.signal_strength_label,
      trajectory_state:         topic.trajectory_state,
      time_to_peak_hours:       topic.time_to_peak_hours,
      window_duration_hours:    topic.window_duration_hours,
      crowding_risk_band:       topic.crowding_risk_band,
      prediction_confidence_score: topic.prediction_confidence_score,
      value_range_label:        topic.value_range_label,
      monetization_type:        topic.monetization_type,
      why_now:                  topic.why_now,
      recommended_hook:         topic.recommended_hook,
      blaze_spoken_summary_v2:  topic.blaze_spoken_summary_v2,
      image_url:                topic.image_url,
      estimated_value_low:       topic.estimated_value_low,
      estimated_value_high:      topic.estimated_value_high,
      monetization_confidence:   topic.monetization_confidence,
      modeled_upside_label:      topic.modeled_upside_label,
      projected_views_label:     topic.projected_views_label,
      realization_probability:   topic.realization_probability,
      primary_upside_driver:     topic.primary_upside_driver,
      primary_risk_factor:       topic.primary_risk_factor,
      blaze_explanation_summary: topic.blaze_explanation_summary,
      brandability_score:        topic.brandability_score,
      saved_at:                  new Date().toISOString(),
    };

    try {
      const raw = localStorage.getItem(SAVED_KEY);
      const existing: SavedOpportunity[] = raw ? JSON.parse(raw) : [];
      const filtered = existing.filter(o => (o.id || o.topic_name) !== key);
      const updated = [payload, ...filtered];
      localStorage.setItem(SAVED_KEY, JSON.stringify(updated));
      setSavedOpportunityIds(prev => new Set([...prev, key]));
      setSaveToast(topic.topic_name);
      setTimeout(() => setSaveToast(null), 2500);
    } catch (e) {
      console.warn('[SaveOpportunity] storage error:', e);
    }
  };

  const toggleCardExpansion = (topicId: string) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('prediction_categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (!categoriesError && categoriesData?.length > 0) {
          setCategories(categoriesData);
        }

        // ── SORT ORDER FIX: rank by modeled_upside_high so highest-value
        // opportunities surface first, not arbitrary opportunity_score clusters ──
        const { data: topics, error: fetchError } = await supabase
          .from('farsight_predict_feed_v2')
          .select(`
            id, topic_name, created_at, updated_at,
            virality_score, momentum, trajectory_state,
            category, hashtags, comedy_angle, emotional_trigger,
            search_volume, image_url,
            opportunity_score, prediction_confidence_score,
            time_to_peak_hours, window_duration_hours,
            crowding_risk_band, crowding_risk_score,
            monetization_type, monetization_confidence,
            why_now, recommended_hook, risk_factors,
            blaze_spoken_summary_v2, opportunity_summary,
            signal_strength_label, signal_maturity_label,
            timing_label, value_range_label, is_narrative_ready,
            estimated_value_low, estimated_value_high,
            modeled_upside_low, modeled_upside_high, modeled_upside_label,
            projected_views_low, projected_views_high, projected_views_label,
            realization_probability, brandability_score,
            competition_score, timing_urgency_score,
            primary_upside_driver, primary_risk_factor,
            blaze_explanation_summary,
            featured_image_url,
            platform_revenue_low, platform_revenue_high,
            sponsorship_value_low, sponsorship_value_high
          `)
          .order('modeled_upside_high', { ascending: false, nullsFirst: false })
          .limit(30);

        if (fetchError) {
          console.error('[ViralBrainHomePage] Supabase error:', fetchError);
          throw fetchError;
        }

        const { data: latestScan } = await supabase
          .from('vie_topics')
          .select('scanned_at')
          .not('scanned_at', 'is', null)
          .order('scanned_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        const mostRecentTimestamp = latestScan?.scanned_at ||
          (topics && topics.length > 0
            ? topics[0].scanned_at || topics[0].updated_at || topics[0].created_at
            : null);

        // Fire-and-forget: generate featured portrait for #1 topic if missing
        if (topics && topics.length > 0) {
          const topTopic = topics[0];
          if (topTopic?.id && !topTopic?.featured_image_url) {
            const FARSIGHT_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';
            fetch('https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/generate-topic-images', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${FARSIGHT_ANON}` },
              body: JSON.stringify({ variant: 'featured_portrait', topic_id: topTopic.id }),
            }).catch(() => {}); // fire and forget — never blocks page load
          }
        }

        setData({
          success: true,
          updated_at: mostRecentTimestamp || new Date().toISOString(),
          topics: topics || []
        });
      } catch (err) {
        console.error('[ViralBrainHomePage] Error fetching data:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!data?.topics?.length) return;
    let visible = [...data.topics];
    if (selectedCategory !== 'All') {
      visible = visible.filter(t => t.category?.toLowerCase() === selectedCategory.toLowerCase());
    }
    const topicNames = visible.slice(0, 20).map(t => t.topic_name);
    sessionStorage.setItem('blaze_page_context', JSON.stringify(topicNames));
    window.dispatchEvent(new CustomEvent('blaze:page-ready', {
      detail: { topics: topicNames, pageName: 'Predict' },
    }));
  }, [data, selectedCategory]);

  const navigateToBuild = (e: React.MouseEvent<HTMLAnchorElement>, topic: TrendingTopic) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.append('topic', topic.topic_name);
    if (topic.comedy_style) params.append('style', topic.comedy_style);
    if (topic.hashtags?.length > 0) params.append('hashtags', topic.hashtags.join(','));
    params.append('confidence', topic.virality_score.toString());
    window.history.pushState({}, '', `/build?${params.toString()}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark text-white">
        <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <div className="h-12 bg-white/5 rounded-lg w-96 mx-auto mb-4 animate-pulse"></div>
              <div className="h-6 bg-white/5 rounded w-64 mx-auto animate-pulse"></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !data || !data.topics || data.topics.length === 0) {
    return (
      <div className="min-h-screen bg-dark text-white">
        <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-surface/50 backdrop-blur-sm rounded-2xl p-12 border border-white/10">
              <TrendingUp className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h2 className="font-heading font-bold text-xl md:text-2xl text-white mb-2">
                The Viral Brain is scanning trends
              </h2>
              <p className="text-gray-400 mb-6">Check back soon for the latest predictions</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const timeSince = getTimeSince(data.updated_at);
  const timeUntilNext = getTimeUntilNextScan(data.updated_at);

  let allTopics = [...data.topics];
  if (selectedCategory !== 'All') {
    allTopics = allTopics.filter(t => t.category?.toLowerCase() === selectedCategory.toLowerCase());
  }

  if (sortBy === 'virality') {
    allTopics.sort((a, b) => b.virality_score - a.virality_score);
  } else if (sortBy === 'search_volume') {
    allTopics.sort((a, b) => (b.search_volume || 0) - (a.search_volume || 0));
  } else if (sortBy === 'momentum') {
    const momentumOrder = { exploding: 4, rising: 3, steady: 2, fading: 1 };
    allTopics.sort((a, b) => {
      const aVal = momentumOrder[a.momentum?.toLowerCase() as keyof typeof momentumOrder] || 0;
      const bVal = momentumOrder[b.momentum?.toLowerCase() as keyof typeof momentumOrder] || 0;
      return bVal - aVal;
    });
  }

  const top20Topics = allTopics.slice(0, 20);

  const featuredOpportunity = (top20Topics[0] as unknown as PredictOpportunity) ?? null;
  const primeOpportunities = top20Topics.slice(1, 5) as unknown as PredictOpportunity[];
  const standardOpportunities = top20Topics.slice(5, 14) as unknown as PredictOpportunity[];
  const watchlistOpportunities = top20Topics.slice(14) as unknown as PredictOpportunity[];

  return (
    <div className="min-h-screen text-white" style={{ background: '#06080F', paddingTop: '80px' }}>

      <div className="pointer-events-none fixed inset-0" style={{
        background: 'radial-gradient(circle at 20% 10%,rgba(0,212,255,0.06),transparent 25%),radial-gradient(circle at 80% 20%,rgba(155,29,255,0.05),transparent 20%)',
        zIndex: 0,
      }} />

      <div className="relative z-10">

        {/* HEADER */}
        <section className="pt-12 pb-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300 mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Live Intelligence Feed
                </div>
                <h1 className="font-bold text-3xl sm:text-4xl text-white tracking-tight mb-2">
                  Opportunities Forming Now
                </h1>
                <p className="text-slate-400 text-base">Ranked by timing, value, and crowding risk.</p>
              </div>
              <div className="flex items-center gap-3 pb-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" style={{ boxShadow: '0 0 6px #34d399' }} />
                <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">
                  Last scan: {timeSince} ago · next in {timeUntilNext}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FILTER BAND */}
        <section className="pb-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="rounded-2xl border border-white/8 bg-white/3 backdrop-blur-xl px-5 py-5"
              style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.02), 0 8px 40px rgba(0,0,0,0.3)' }}>
              <div className="flex flex-col gap-5">
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono text-slate-600 uppercase tracking-wider mr-2 whitespace-nowrap">Window</span>
                    {(['3d','7d','14d','30d'] as const).map(t => (
                      <button key={t} onClick={() => setTimeframe(t)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
                        style={{
                          background: timeframe === t ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.04)',
                          color: timeframe === t ? '#00D4FF' : '#6E7891',
                          border: timeframe === t ? '1px solid rgba(0,212,255,0.35)' : '1px solid rgba(255,255,255,0.06)',
                        }}>{t}</button>
                    ))}
                  </div>
                  <div className="hidden sm:block w-px h-5 bg-white/10" />
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-mono text-slate-600 uppercase tracking-wider mr-2 whitespace-nowrap">Category</span>
                    {['All','Entertainment','Sports','Business','Gaming','Politics','Culture','Health','Other'].map(cat => (
                      <button key={cat} onClick={() => setSelectedCategory(cat)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                        style={{
                          background: selectedCategory === cat ? 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' : 'rgba(255,255,255,0.04)',
                          color: selectedCategory === cat ? '#06080F' : '#6E7891',
                          border: selectedCategory === cat ? 'none' : '1px solid rgba(255,255,255,0.06)',
                        }}>{cat}</button>
                    ))}
                  </div>
                </div>
                <div className="h-px bg-white/6" />
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono text-slate-600 uppercase tracking-wider mr-1 whitespace-nowrap">Sort</span>
                      {[
                        { k: 'virality', l: 'Highest Signal' },
                        { k: 'search_volume', l: 'Most Searched' },
                        { k: 'momentum', l: 'Fastest Rising' },
                      ].map(o => (
                        <button key={o.k} onClick={() => setSortBy(o.k as SortOption)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                          style={{
                            background: sortBy === o.k ? 'rgba(155,29,255,0.15)' : 'transparent',
                            color: sortBy === o.k ? '#C084FF' : '#6E7891',
                            border: sortBy === o.k ? '1px solid rgba(155,29,255,0.3)' : '1px solid transparent',
                          }}>{o.l}</button>
                      ))}
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-white/10" />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono text-slate-600 uppercase tracking-wider mr-1 whitespace-nowrap">Value</span>
                      {[{ k: 'all', l: 'All' }, { k: 'high', l: '$10K+' }, { k: 'medium', l: '$5K+' }].map(o => (
                        <button key={o.k} onClick={() => setValuePotential(o.k as typeof valuePotential)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                          style={{
                            background: valuePotential === o.k ? 'rgba(43,217,127,0.12)' : 'transparent',
                            color: valuePotential === o.k ? '#2BD97F' : '#6E7891',
                            border: valuePotential === o.k ? '1px solid rgba(43,217,127,0.28)' : '1px solid transparent',
                          }}>{o.l}</button>
                      ))}
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-white/10" />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono text-slate-600 uppercase tracking-wider mr-1 whitespace-nowrap">Crowd</span>
                      {[{ k: 'all', l: 'All' }, { k: 'low', l: 'Low' }, { k: 'medium', l: 'Medium' }].map(o => (
                        <button key={o.k} onClick={() => setCrowdingRisk(o.k as typeof crowdingRisk)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                          style={{
                            background: crowdingRisk === o.k ? 'rgba(255,181,71,0.12)' : 'transparent',
                            color: crowdingRisk === o.k ? '#FFB547' : '#6E7891',
                            border: crowdingRisk === o.k ? '1px solid rgba(255,181,71,0.28)' : '1px solid transparent',
                          }}>{o.l}</button>
                      ))}
                    </div>
                    <div className="hidden sm:block w-px h-4 bg-white/10" />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono text-slate-600 uppercase tracking-wider mr-1 whitespace-nowrap">Exec</span>
                      {[{ k: 'all', l: 'All' }, { k: 'easy', l: 'Easy' }, { k: 'medium', l: 'Medium' }].map(o => (
                        <button key={o.k} onClick={() => setDifficulty(o.k as typeof difficulty)}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                          style={{
                            background: difficulty === o.k ? 'rgba(0,212,255,0.10)' : 'transparent',
                            color: difficulty === o.k ? '#00D4FF' : '#6E7891',
                            border: difficulty === o.k ? '1px solid rgba(0,212,255,0.22)' : '1px solid transparent',
                          }}>{o.l}</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-semibold" style={{ color: '#00D4FF' }}>
                      {Math.min(top20Topics.length, 20)} signals
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(['grid', 'list'] as const).map(mode => (
                        <button key={mode} onClick={() => setViewMode(mode)} className="p-2 rounded-lg transition-all"
                          style={{
                            background: viewMode === mode ? 'rgba(0,212,255,0.12)' : 'rgba(255,255,255,0.04)',
                            color: viewMode === mode ? '#00D4FF' : '#6E7891',
                            border: viewMode === mode ? '1px solid rgba(0,212,255,0.25)' : '1px solid rgba(255,255,255,0.06)',
                          }}>
                          {mode === 'grid' ? (
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                          ) : (
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* OPPORTUNITY GRID */}
        {top20Topics.length > 0 ? (
          <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-2 sm:px-6 lg:px-8">
            {featuredOpportunity && (
              <FeaturedOpportunityPanel
                opportunity={featuredOpportunity}
                onAskBlaze={(o) => inviteBlaze(o as any)}
                onSave={(o) => handleSaveOpportunity(o as any)}
                onCreate={() => { window.history.pushState({}, '', '/create-studio'); window.dispatchEvent(new PopStateEvent('popstate')); }}
                onOpenBrief={(o) => setBriefOpportunity(o)}
              />
            )}
            {!!primeOpportunities.length && (
              <section className="mt-8">
                <div className="mb-5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">Prime Opportunities</div>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white">Strong contenders with immediate potential</h2>
                </div>
                <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
                  {primeOpportunities.map((o, idx) => (
                    <PrimeOpportunityCard key={o.id} opportunity={o} index={idx + 2} onAskBlaze={(op) => inviteBlaze(op as any)} onSave={(op) => handleSaveOpportunity(op as any)} onOpenBrief={(o) => setBriefOpportunity(o)} />
                  ))}
                </div>
              </section>
            )}
            {!!standardOpportunities.length && (
              <section className="mt-10">
                <div className="mb-5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40">More Opportunities</div>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white">Ranked opportunities to evaluate next</h2>
                </div>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {standardOpportunities.map((o, idx) => (
                    <PrimeOpportunityCard key={o.id} opportunity={o} index={idx + 6} onAskBlaze={(op) => inviteBlaze(op as any)} onSave={(op) => handleSaveOpportunity(op as any)} onOpenBrief={(o) => setBriefOpportunity(o)} />
                  ))}
                </div>
              </section>
            )}
            <WatchlistSection opportunities={watchlistOpportunities} onSelect={(o) => inviteBlaze(o as any)} />
          </div>
        ) : (
          <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-2 sm:px-6 lg:px-8">
            <div className="text-center py-12 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl">
              <Filter className="w-16 h-16 mx-auto mb-4" style={{ color: '#6E7891' }} />
              <p className="text-slate-400">No signals found for this filter</p>
            </div>
          </div>
        )}


        {briefOpportunity && (
          <CreatorBriefModal
            opportunity={briefOpportunity as unknown as import('../components/predict/FeaturedOpportunityPanel').PredictOpportunity}
            onClose={() => setBriefOpportunity(null)}
          />
        )}

        {saveToast && (
          <div
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold text-[#06080F] pointer-events-none"
            style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#2BD97F 100%)', boxShadow: '0 8px 32px rgba(0,212,255,0.35)' }}>
            ✅ Saved: {saveToast.length > 40 ? saveToast.slice(0, 40) + '…' : saveToast}
          </div>
        )}

        <Footer />
      </div>
    </div>
  );
}

interface IntelligenceCardProps {
  topic: TrendingTopic;
  index: number;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>, topic: TrendingTopic) => void;
  viewMode: 'grid' | 'list';
  cardType: 'unlocked' | 'teaser' | 'locked';
  isFeatured?: boolean;
  isExpanded: boolean;
  onToggleExpansion: () => void;
  onSave?: (topic: TrendingTopic) => void;
  savedId?: string | null;
  onOpenBrief: (topic: TrendingTopic) => void;
}

function getTimingWindow(momentum?: string): string {
  const m = (momentum || '').toLowerCase();
  if (m === 'exploding') return '24–48h';
  if (m === 'rising')    return '3–5 days';
  if (m === 'fading')    return '7–10 days';
  return '5–7 days';
}

function getCrowdingRisk(score: number, searchVolume?: number): { label: string; color: string; bg: string; border: string } {
  const vol = searchVolume || 0;
  const risk = score >= 9 || vol > 500000 ? 'High' : score >= 7 || vol > 150000 ? 'Medium' : 'Low';
  if (risk === 'High')   return { label: 'High',   color: 'text-red-400',     bg: 'bg-red-500/12',     border: 'border-red-500/30'     };
  if (risk === 'Medium') return { label: 'Medium', color: 'text-yellow-400',  bg: 'bg-yellow-500/12',  border: 'border-yellow-500/30'  };
  return                        { label: 'Low',    color: 'text-emerald-400', bg: 'bg-emerald-500/12', border: 'border-emerald-500/30' };
}

function getCrowdingBandStyle(band?: string): { color: string; bg: string; border: string } {
  const b = (band || '').toLowerCase();
  if (b === 'high')   return { color: 'text-red-400',     bg: 'bg-red-500/12',     border: 'border-red-500/30'     };
  if (b === 'medium') return { color: 'text-yellow-400',  bg: 'bg-yellow-500/12',  border: 'border-yellow-500/30'  };
  if (b === 'low')    return { color: 'text-emerald-400', bg: 'bg-emerald-500/12', border: 'border-emerald-500/30' };
  return                     { color: 'text-slate-400',   bg: 'bg-slate-500/10',   border: 'border-slate-500/20'   };
}

function formatTimeToPeak(hours: number): string {
  if (hours <= 12) return '< 12h';
  if (hours <= 48) return `~${Math.round(hours)}h`;
  return `~${Math.round(hours / 24)}d`;
}

function getTimingActionLabel(topic: TrendingTopic): string {
  if (topic.timing_urgency_score != null) {
    if (topic.timing_urgency_score >= 90) return 'Opening Now';
    if (topic.timing_urgency_score >= 75) return 'Move Fast';
    if (topic.timing_urgency_score >= 55) return 'Building Momentum';
    if (topic.timing_urgency_score >= 40) return 'Developing';
    if (topic.timing_urgency_score >= 25) return 'Late Window';
    return 'Forming';
  }
  const hours = topic.time_to_peak_hours;
  const trajectory = (topic.trajectory_state || '').toLowerCase();
  if (hours == null) return 'Forming';
  if (trajectory === 'exploding' && hours <= 24) return 'Opening Now';
  if ((trajectory === 'exploding' || trajectory === 'rising') && hours <= 48) return 'Move Fast';
  if (trajectory === 'rising' && hours <= 120) return 'Building Momentum';
  if (trajectory === 'steady' && hours <= 168) return 'Developing';
  if (trajectory === 'cooling' || trajectory === 'fading') return 'Late Window';
  if (hours <= 72) return 'Emerging';
  return 'Forming';
}

function getOpportunityStrengthLabel(score?: number): string {
  const s = score ?? 0;
  if (s >= 70) return 'Elite';
  if (s >= 58) return 'Strong';
  if (s >= 48) return 'Promising';
  if (s >= 38) return 'Early';
  return 'Watchlist';
}

function getOpportunityStrengthStyle(score?: number): { color: string; bg: string; border: string } {
  const s = score ?? 0;
  if (s >= 70) return { color: 'text-emerald-300', bg: 'bg-emerald-500/12', border: 'border-emerald-500/25' };
  if (s >= 58) return { color: 'text-cyan-300',    bg: 'bg-cyan-500/10',    border: 'border-cyan-500/20'    };
  if (s >= 48) return { color: 'text-amber-300',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20'   };
  if (s >= 38) return { color: 'text-slate-300',   bg: 'bg-slate-500/10',   border: 'border-slate-500/20'   };
  return              { color: 'text-slate-400',   bg: 'bg-slate-500/8',    border: 'border-slate-500/15'   };
}

function getSignalStrengthStyle(label?: string): { color: string; bg: string; border: string } | null {
  if (!label || label === 'No Signal') return null;
  if (label === 'Strong Signal') return { color: 'text-emerald-300', bg: 'bg-emerald-500/12', border: 'border-emerald-500/25' };
  if (label === 'Developing')    return { color: 'text-amber-300',   bg: 'bg-amber-500/12',   border: 'border-amber-500/25'   };
  return { color: 'text-cyan-300', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' };
}

function formatMonetizationType(type?: string): string {
  if (!type) return 'General';
  return type.replace(/_/g, ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

function fallbackWhyNow(trajectory?: string): string {
  const t = (trajectory || '').toLowerCase();
  if (t === 'exploding') return 'Attention is accelerating rapidly — the opportunity window is opening now.';
  if (t === 'rising')    return 'Signals are building and the topic may strengthen before saturation.';
  if (t === 'steady')    return 'Steady interest present — clear positioning may still earn here.';
  if (t === 'cooling')   return 'Signal is cooling but a counter-trend angle could still perform.';
  return 'Signals suggest an emerging topic worth monitoring.';
}

function fallbackHook(): string {
  return 'Lead with a clear, timely angle that explains why this topic matters right now.';
}

function formatDollarRange(low: number, high: number): string {
  const fmt = (n: number) => n >= 1000 ? `$${Math.round(n / 1000)}K` : `$${Math.round(n)}`;
  return `${fmt(low)}–${fmt(high)}`;
}

function getMonetizationBaseRange(type?: string, score?: number): { low: number; high: number } {
  const s = score ?? 42;
  if (!type || type === 'brand_sponsorship') {
    if (s >= 60) return { low: 18000, high: 65000 };
    if (s >= 48) return { low: 10000, high: 40000 };
    return             { low: 5000,  high: 22000  };
  }
  if (type === 'product_placement') {
    if (s >= 60) return { low: 12000, high: 45000 };
    return             { low: 6000,  high: 25000  };
  }
  if (type === 'audience_growth') {
    if (s >= 60) return { low: 8000,  high: 30000 };
    return             { low: 4000,  high: 16000  };
  }
  if (type === 'affiliate') {
    if (s >= 60) return { low: 6000,  high: 22000 };
    return             { low: 3000,  high: 12000  };
  }
  if (type === 'ad_revenue') {
    if (s >= 60) return { low: 5000,  high: 20000 };
    return             { low: 2500,  high: 10000  };
  }
  if (s >= 60) return { low: 12000, high: 45000 };
  if (s >= 48) return { low: 7000,  high: 28000  };
  return             { low: 4000,  high: 15000   };
}

function getHeuristicUpsideFallback(topic: TrendingTopic): string {
  const score = topic.opportunity_score ?? 42;
  const base  = getMonetizationBaseRange(topic.monetization_type, score);
  const traj  = (topic.trajectory_state || '').toLowerCase();
  const crowd = (topic.crowding_risk_band || '').toLowerCase();
  const conf  = topic.prediction_confidence_score ?? 33;
  const trajMult  = traj === 'exploding' ? 1.25 : traj === 'rising' ? 1.10 : traj === 'cooling' || traj === 'fading' ? 0.75 : 0.95;
  const crowdMult = crowd === 'high' ? 0.70 : crowd === 'low' ? 1.05 : 0.88;
  const confMult  = conf >= 70 ? 1.10 : conf >= 50 ? 1.0 : 0.90;
  const mult = trajMult * crowdMult * confMult;
  const low  = Math.max(3000,  Math.round(base.low  * mult / 1000) * 1000);
  const high = Math.max(low + 8000, Math.round(base.high * mult / 1000) * 1000);
  return formatDollarRange(low, high);
}

function getModeledUpside(topic: TrendingTopic): string {
  if (topic.modeled_upside_label?.trim()) return topic.modeled_upside_label.trim();
  if (topic.modeled_upside_low != null && topic.modeled_upside_high != null) {
    return `$${Math.round(topic.modeled_upside_low / 1000)}K–$${Math.round(topic.modeled_upside_high / 1000)}K`;
  }
  return getHeuristicUpsideFallback(topic);
}

function getMomentumStyle(momentum?: string) {
  const m = (momentum || 'steady').toLowerCase();
  if (m === 'exploding') return { emoji: '🔥', text: 'Exploding', color: '#FF6B35', bg: 'rgba(255,107,53,0.15)', border: 'rgba(255,107,53,0.35)' };
  if (m === 'rising')    return { emoji: '📈', text: 'Rising',    color: '#FFB547', bg: 'rgba(255,181,71,0.15)', border: 'rgba(255,181,71,0.35)' };
  if (m === 'fading')    return { emoji: '📉', text: 'Fading',    color: '#6E7891', bg: 'rgba(110,120,145,0.12)', border: 'rgba(110,120,145,0.25)' };
  return                        { emoji: '➡️', text: 'Steady',   color: '#00D4FF', bg: 'rgba(0,212,255,0.10)',  border: 'rgba(0,212,255,0.25)'  };
}

function buildBlazeFallback(topic: TrendingTopic): string {
  const name = toTitleCase(topic.topic_name);
  const traj = topic.trajectory_state || 'steady';
  const peakHours = topic.time_to_peak_hours;
  const score = topic.opportunity_score != null ? Math.round(topic.opportunity_score) : null;
  const crowd = topic.crowding_risk_band || 'medium';
  const timingPhrase = peakHours == null ? 'with timing still forming'
    : peakHours <= 12  ? 'peaking within the next 12 hours'
    : peakHours <= 36  ? `with a likely peak in about ${Math.round(peakHours)} hours`
    : peakHours <= 72  ? `with a window opening in around ${Math.round(peakHours)} hours`
    : `building toward a peak in roughly ${Math.round(peakHours)} hours`;
  const trajLabel = ({ exploding: 'exploding', rising: 'rising', steady: 'steady signal', cooling: 'cooling', volatile: 'volatile' })[traj] || traj;
  const scorePart = score != null ? ` It scores ${score} on opportunity,` : '';
  const closingLine = score != null && score >= 55 ? 'This window is worth moving on now.'
    : score != null && score >= 40 ? 'Worth a serious look given current signals.'
    : 'Proceed thoughtfully — confidence is still building.';
  return `${name} is in a ${trajLabel} phase, ${timingPhrase}.${scorePart} with ${crowd} crowding risk. ${closingLine}`;
}

function resolveBlazeSummary(topic: TrendingTopic): { mode: string; summary: string | null } {
  if (topic.blaze_spoken_summary_v2?.trim()) return { mode: 'v2_narrative', summary: topic.blaze_spoken_summary_v2.trim() };
  if (topic.topic_name && topic.trajectory_state && topic.time_to_peak_hours != null && topic.opportunity_score != null) {
    return { mode: 'v2_fallback', summary: buildBlazeFallback(topic) };
  }
  return { mode: 'legacy', summary: null };
}
function generateBlazeInsight(topic: TrendingTopic): string {
  if (topic.blaze_explanation_summary?.trim()) {
    const sentences = topic.blaze_explanation_summary.trim().match(/[^.!?]+[.!?]+/g) || [];
    if (sentences.length >= 2) return sentences.slice(0, 2).join(' ').trim();
    return topic.blaze_explanation_summary.trim();
  }
  const upside  = getModeledUpside(topic);
  const driver  = topic.primary_upside_driver || 'content monetization';
  const crowd   = (topic.crowding_risk_band  || 'medium').toLowerCase();
  const urgency = getTimingLabel(topic);
  const prob    = topic.realization_probability != null ? Math.round(topic.realization_probability * 100) : null;
  const views   = topic.projected_views_label;
  const crowdLine = crowd === 'low'  ? 'competition is currently low — early movers hold a real edge'
    : crowd === 'high' ? 'competition is elevated — speed and differentiation are critical'
    : 'competition is moderate — a clear angle can still capture significant share';
  const urgencyLine = urgency === 'Opening Now' || urgency === 'Move Fast'
    ? 'This window is forming now and rewards immediate action.'
    : urgency === 'Building Momentum'
    ? 'Momentum is building — early positioning captures the highest upside.'
    : 'The signal is developing — a measured approach fits this window.';
  const upsideLine = `This opportunity models at ${upside}${views ? ` with ${views} in projected reach` : ''}, driven primarily by ${driver}.` + (prob != null ? ` Realization probability: ${prob}%.` : '');
  return `${upsideLine} With ${crowdLine}. ${urgencyLine}`;
}
function IntelligenceCard({ topic, index, onNavigate, viewMode, cardType, isFeatured, isExpanded, onToggleExpansion, onSave, savedId, onOpenBrief }: IntelligenceCardProps) {
  const normalizedScore  = normalizeViralityScore(topic.virality_score);
  const viralityStyle    = getViralityColor(topic.virality_score);
  const emotionalTrigger = getEmotionalTriggerBadge(topic.emotional_trigger);
  const momentumStyle    = getMomentumStyle(topic.momentum);
  const timingWindow     = getTimingWindow(topic.momentum);
  const crowdingRisk     = getCrowdingRisk(normalizedScore, topic.search_volume);
  const signalStrengthStyle = getSignalStrengthStyle(topic.signal_strength_label);
  const v2CrowdStyle        = topic.crowding_risk_band ? getCrowdingBandStyle(topic.crowding_risk_band) : null;

  const displayValue      = getModeledUpside(topic);
  const displayWindow     = getTimingActionLabel(topic);
  const displayCrowd      = topic.crowding_risk_band || crowdingRisk.label;
  const displayCrowdStyle = v2CrowdStyle || { color: crowdingRisk.color, bg: crowdingRisk.bg, border: crowdingRisk.border };

  const showTrajectory = !!(topic.trajectory_state);
  const showTiming     = !!(topic.timing_label && topic.timing_label !== 'Timing Unknown');
  const showMaturity   = !!(topic.signal_maturity_label && topic.signal_maturity_label !== 'Unscored' && topic.signal_maturity_label !== 'Model Warming');
  const hasFooterChips = showTrajectory || showTiming || showMaturity;

  const [isEvaluating, setIsEvaluating] = useState(false);
  const EVALUATE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/evaluate-opportunity';
  const VB_ANON_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';

  const inviteBlaze = useCallback(async (topic: TrendingTopic) => {
    if (isEvaluating) return;
    setIsEvaluating(true);
    const topicTitle = toTitleCase(topic.topic_name);
    const existing = sessionStorage.getItem('farsight_visitor_context');
    const ctx = existing ? JSON.parse(existing) : {};
    const intelligenceSummary = topic.blaze_explanation_summary?.trim();
    const resolution = resolveBlazeSummary(topic);

    sessionStorage.setItem('farsight_visitor_context', JSON.stringify({
      name: ctx.name || 'Creator',
      platform: ctx.platform || 'Farsight Predict',
      niche: '', history: [], blazeEvaluation: null, blazeFirstMessage: null,
      blazeEvaluationSource: resolution.mode,
      source: 'predict_card',
      opportunityId: topic.id || topic.topic_name,
      timestamp: new Date().toISOString(),
    }));
    sessionStorage.setItem('blaze_evaluation_pending', 'true');
    window.dispatchEvent(new CustomEvent('blaze:invite', { detail: { autoConnect: false } }));

    let evaluation = intelligenceSummary || resolution.summary || '';

    if (resolution.mode === 'legacy') {
      try {
        const res = await fetch(EVALUATE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${VB_ANON_KEY}` },
          body: JSON.stringify({
            topic: topic.topic_name, category: topic.category || 'Unknown',
            signal: momentumStyle.text, timingWindow, crowdRisk: crowdingRisk.label,
            estimatedValue: displayValue, confidence: normalizedScore,
            contentAngle: topic.comedy_angle || '',
          }),
        });
        const data = res.ok ? await res.json() : null;
        evaluation = data?.spoken_summary || '';
      } catch (e) {
        console.warn('[evaluate-opportunity] fetch error:', e);
      }
    }

    if (!evaluation) {
      evaluation = `I'm looking at ${topicTitle} right now. Signal is ${momentumStyle.text}, window is ${timingWindow}, crowd risk is ${crowdingRisk.label}. At ${normalizedScore}/10 confidence with ${displayValue} potential — ${normalizedScore >= 8 ? "this one is worth moving on today" : normalizedScore >= 6 ? "worth a serious look" : "proceed with caution"}.`;
    }

    const latest = sessionStorage.getItem('farsight_visitor_context');
    const latestCtx = latest ? JSON.parse(latest) : {};
    sessionStorage.setItem('farsight_visitor_context', JSON.stringify({
      ...latestCtx,
      blazeEvaluation: evaluation, blazeFirstMessage: evaluation,
      blazeEvaluationSource: resolution.mode,
    }));
    sessionStorage.removeItem('blaze_evaluation_pending');
    window.dispatchEvent(new CustomEvent('blaze:evaluation-ready', {
      detail: { evaluation, topicName: topicTitle, source: resolution.mode },
    }));
    setIsEvaluating(false);
  }, [isEvaluating, topic, momentumStyle, timingWindow, crowdingRisk, displayValue, normalizedScore]);

  const buildBrief = () => { onOpenBrief(topic); };

  const isSaved = !!(savedId);
  const ringColor = normalizedScore >= 8 ? '#FF6B35' : normalizedScore >= 6 ? '#FFB547' : '#00D4FF';
  const scrollKey = normalizeTopic(topic.topic_name);

  return (
    <div
      className={`relative ${cardType === 'teaser' ? 'opacity-85' : ''} ${cardType === 'locked' ? 'opacity-60' : ''}`}
      data-scroll-target={scrollKey}
      data-topic={scrollKey}
      style={{ zIndex: isFeatured ? 2 : 1 }}
    >
      <div
        className={`rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-200 ease-out will-change-transform${cardType !== 'locked' ? ' hover:-translate-y-1 hover:scale-[1.015] hover:z-20' : ''}`}
        style={{
          border: isFeatured ? '1px solid rgba(0,212,255,0.28)' : '1px solid rgba(255,255,255,0.10)',
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(8px)',
          boxShadow: isFeatured
            ? '0 0 0 1px rgba(0,212,255,0.10), 0 20px 56px rgba(0,0,0,0.42), 0 0 48px rgba(0,212,255,0.07)'
            : '0 0 0 1px rgba(255,255,255,0.03), 0 16px 48px rgba(0,0,0,0.35)',
          transformOrigin: 'center top',
        }}>

        {isFeatured && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.22em]"
            style={{ background: 'linear-gradient(90deg, rgba(0,212,255,0.14) 0%, rgba(155,29,255,0.10) 100%)', borderBottom: '1px solid rgba(0,212,255,0.18)', color: '#67E8F9' }}>
            ⭐ Featured Opportunity
          </div>
        )}

        {cardType !== 'locked' && (
          <div className={`relative ${isFeatured ? 'h-32' : 'h-28'} overflow-hidden flex-shrink-0`}>
            {topic.image_url ? (
              <>
                <img src={topic.image_url} alt={topic.topic_name} className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #0B1020 0%, transparent 55%)' }} />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, rgba(0,212,255,0.04) 0%, rgba(155,29,255,0.06) 50%, rgba(0,212,255,0.04) 100%)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-2 opacity-50">
                  {[0, 200, 400].map(delay => (
                    <div key={delay} className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" style={{ animationDelay: `${delay}ms` }} />
                  ))}
                </div>
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-600">Visual generating</span>
              </div>
            )}
            <div className="absolute top-2.5 left-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                style={{ background: momentumStyle.bg, color: momentumStyle.color, border: `1px solid ${momentumStyle.border}`, backdropFilter: 'blur(8px)' }}>
                {momentumStyle.emoji} {momentumStyle.text}
              </span>
            </div>
          </div>
        )}

        <div className="p-5 flex flex-col gap-3 flex-grow">

          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 relative w-14 h-14">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                <circle cx="28" cy="28" r="24" fill="none" stroke={ringColor} strokeWidth="5"
                  strokeDasharray={`${(normalizedScore / 10) * 151} 151`} strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 4px ${ringColor}80)` }} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm font-bold" style={{ color: ringColor, lineHeight: 1 }}>{normalizedScore}</span>
                <span className="text-[7px] text-slate-600 font-mono">/10</span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm sm:text-base text-white leading-snug line-clamp-2 mb-1.5">
                {toTitleCase(topic.topic_name)}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {topic.category && (
                  <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-cyan-400/10 text-cyan-300 border border-cyan-400/20">
                    {topic.category}
                  </span>
                )}
                {emotionalTrigger && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${emotionalTrigger.bg} ${emotionalTrigger.color} border ${emotionalTrigger.border}`}>
                    {emotionalTrigger.emoji} {emotionalTrigger.text}
                  </span>
                )}
                {topic.opportunity_score != null && (() => {
                  const oppStyle = getOpportunityStrengthStyle(topic.opportunity_score);
                  return (
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${oppStyle.bg} ${oppStyle.color} border ${oppStyle.border}`}>
                      {getOpportunityStrengthLabel(topic.opportunity_score)}
                      <span className="opacity-50 font-mono text-[9px]">{Math.round(topic.opportunity_score)}</span>
                    </span>
                  );
                })()}
                {signalStrengthStyle && (
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${signalStrengthStyle.bg} ${signalStrengthStyle.color} border ${signalStrengthStyle.border}`}>
                    {topic.signal_strength_label}
                  </span>
                )}
              </div>
            </div>
          </div>

          {cardType === 'unlocked' && (
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border px-2.5 py-2.5 text-center"
                style={{ background: 'rgba(43,217,127,0.07)', border: '1px solid rgba(43,217,127,0.18)' }}>
                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1">Commercial Upside</p>
                <p className="text-xs font-black text-emerald-400 leading-tight" style={{ fontSize: '11px' }}>{displayValue}</p>
              </div>
              <div className="rounded-xl border px-2.5 py-2.5 text-center"
                style={{ background: 'rgba(255,181,71,0.07)', border: '1px solid rgba(255,181,71,0.18)' }}>
                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1">Best Move In</p>
                <p className="text-xs font-black text-amber-300 leading-tight" style={{ fontSize: '11px' }}>{displayWindow}</p>
              </div>
              <div className="rounded-xl border px-2.5 py-2.5 text-center"
                style={{ background: displayCrowdStyle.bg, border: `1px solid ${displayCrowdStyle.border}` }}>
                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1">Competition</p>
                <p className={`text-xs font-black leading-tight ${displayCrowdStyle.color}`} style={{ fontSize: '11px' }}>{displayCrowd}</p>
              </div>
              <div className="rounded-xl border px-2.5 py-2.5 text-center"
                style={{ background: 'rgba(155,29,255,0.07)', border: '1px solid rgba(155,29,255,0.18)' }}>
                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-wider mb-1">Attention Window</p>
                <p className="text-xs font-black leading-tight" style={{ fontSize: '11px', color: '#C084FF' }}>
                  {topic.window_duration_hours != null ? `${Math.round(topic.window_duration_hours)}h` : topic.time_to_peak_hours != null ? `~${Math.round(topic.time_to_peak_hours)}h` : '--'}
                </p>
              </div>
            </div>
          )}

          {cardType === 'unlocked' && (
            <div className="flex items-center justify-between">
              {topic.prediction_confidence_score != null ? (
                <span className="text-[10px] font-mono text-slate-600 uppercase tracking-wider">
                  Confidence: <span style={{ color: '#9B1DFF', fontSize: '11px' }} className="font-black">{Math.round(topic.prediction_confidence_score)}%</span>
                </span>
              ) : (
                <span className="text-[10px] font-mono text-slate-600 uppercase tracking-wider">
                  Signal: <span style={{ color: ringColor, fontSize: '11px' }} className="font-black">{normalizedScore}.0/10</span>
                </span>
              )}
              <span className="text-[10px] text-slate-500 font-mono">{formatMonetizationType(topic.monetization_type)}</span>
            </div>
          )}

          {cardType === 'unlocked' && (
            <div className="rounded-xl border border-violet-400/15 bg-violet-400/5 px-3 py-2.5 flex flex-col gap-1.5">
              {(topic.projected_views_label || topic.primary_upside_driver) && (
                <div className="flex items-center justify-between mb-0.5">
                  {topic.projected_views_label && (
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">
                      📡 {topic.projected_views_label} projected reach
                    </span>
                  )}
                  {topic.primary_upside_driver && (
                    <span className="text-[9px] font-mono text-cyan-600 uppercase tracking-wider">
                      {topic.primary_upside_driver}
                    </span>
                  )}
                </div>
              )}
              <p className="text-slate-300 text-xs leading-relaxed">
                <span className="text-cyan-400 font-semibold text-[10px] uppercase tracking-wider">Why Now · </span>
                {topic.why_now || fallbackWhyNow(topic.trajectory_state)}
              </p>
              <p className="text-slate-400 text-xs leading-relaxed">
                <span className="text-violet-400 font-semibold text-[10px] uppercase tracking-wider">Hook · </span>
                {topic.recommended_hook || fallbackHook()}
              </p>
              {topic.primary_risk_factor && (
                <p className="text-[9px] font-mono text-slate-600 uppercase tracking-wider">
                  ⚠ Risk: {topic.primary_risk_factor}
                </p>
              )}
            </div>
          )}

          {cardType === 'unlocked' && topic.roast_prompt && (
            <div className="border-t border-white/8 pt-2.5">
              <button onClick={onToggleExpansion}
                className="w-full flex items-center justify-between text-left text-xs font-semibold transition-colors"
                style={{ color: isExpanded ? '#9B1DFF' : '#00D4FF' }}>
                <span>📡 Why This Is Trending</span>
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {isExpanded && (
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">{topic.roast_prompt}</p>
              )}
            </div>
          )}

          {cardType === 'teaser' && topic.comedy_angle && (
            <div className="relative">
              <p className="text-slate-400 text-xs italic line-clamp-2 blur-sm select-none">{topic.comedy_angle}</p>
              <div className="absolute inset-0 flex items-center justify-center">
                <Lock className="w-5 h-5" style={{ color: '#00D4FF' }} />
              </div>
            </div>
          )}
          {cardType === 'teaser' && (
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/8 p-3 text-center">
              <p className="text-cyan-300 text-xs font-semibold">🔒 Founding 100™ unlocks full decision brief</p>
            </div>
          )}

          {cardType === 'unlocked' && hasFooterChips && (
            <div className="flex flex-wrap gap-1.5">
              {showTrajectory && (
                <span className="text-[9px] font-mono px-2 py-0.5 rounded border border-white/10 text-slate-500 uppercase tracking-wider">
                  {topic.trajectory_state}
                </span>
              )}
              {showTiming && (
                <span className="text-[9px] font-mono px-2 py-0.5 rounded border border-cyan-400/15 text-cyan-600 uppercase tracking-wider">
                  {topic.timing_label}
                </span>
              )}
              {showMaturity && (
                <span className="text-[9px] font-mono px-2 py-0.5 rounded border border-violet-400/15 text-violet-600 uppercase tracking-wider">
                  {topic.signal_maturity_label}
                </span>
              )}
            </div>
          )}

          <div className="mt-auto pt-1 flex flex-col gap-2">
            {cardType === 'unlocked' ? (
              <>
                <button
                  onClick={() => inviteBlaze(topic)}
                  disabled={isEvaluating}
                  className="w-full rounded-xl px-4 py-2.5 text-xs font-bold text-[#06080F] transition hover:scale-[1.02] disabled:opacity-70 disabled:cursor-wait"
                  style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>
                  {isEvaluating ? '⚡ Evaluating...' : 'Have Blaze Evaluate This'}
                </button>
                <button
                  onClick={() => onSave && onSave(topic)}
                  disabled={isSaved}
                  className="w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition"
                  style={{
                    border: isSaved ? '1px solid rgba(43,217,127,0.35)' : '1px solid rgba(255,255,255,0.12)',
                    background: isSaved ? 'rgba(43,217,127,0.08)' : 'transparent',
                    color: isSaved ? '#2BD97F' : '#94A3B8',
                    cursor: isSaved ? 'default' : 'pointer',
                  }}>
                  {isSaved ? 'Saved to Command Center ✓' : 'Save to Command Center'}
                </button>
              </>
            ) : (
              <button
                onClick={() => { window.history.pushState({}, '', '/pricing'); window.dispatchEvent(new PopStateEvent('popstate')); }}
                className="w-full rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:border-white/25 hover:text-white"
                style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'transparent' }}>
                Apply for Founding Access →
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}