import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { TrendingUp, DollarSign, Video, Star, ArrowLeft, Zap, ChevronDown, ChevronUp, Check } from 'lucide-react';

const SUPABASE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co';

interface EarningsSummary {
  total_videos: number;
  total_earnings_min: number;
  total_earnings_max: number;
  best_topic: string | null;
  best_score: number;
  subscription_value_statement: string | null;
  blaze_insight: string;
  generations: Generation[];
}

interface Generation {
  id: string;
  topic_name: string;
  category: string;
  vie_score_at_generation: number;
  model_name: string;
  model_tier: string;
  emotional_trigger: string;
  content_angle: string;
  video_url: string;
  earnings_min: number;
  earnings_max: number;
  earnings_label: string;
  created_at: string;
  views_7day: number | null;
  shares_7day: number | null;
  earnings_actual: number | null;
}

interface PerformanceFormState {
  views_7day: string;
  shares_7day: string;
  earnings_actual: string;
}

const TIER_COLORS: Record<string, string> = {
  supreme: '#f59e0b',
  pro: '#a855f7',
  economy: '#22d3ee',
};

export default function EarningsDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [performanceForms, setPerformanceForms] = useState<Record<string, PerformanceFormState>>({});
  const [savingRow, setSavingRow] = useState<string | null>(null);
  const [savedRows, setSavedRows] = useState<Set<string>>(new Set());

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  useEffect(() => {
    const fetchEarnings = async () => {
      if (!user) { navigate('/auth'); return; }
      setLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { navigate('/auth'); return; }
        const res = await fetch(`${SUPABASE_URL}/functions/v1/get-earnings-summary`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setSummary(data);
        // Pre-populate forms with existing performance data
        const forms: Record<string, PerformanceFormState> = {};
        (data.generations || []).forEach((gen: Generation) => {
          forms[gen.id] = {
            views_7day: gen.views_7day != null ? String(gen.views_7day) : '',
            shares_7day: gen.shares_7day != null ? String(gen.shares_7day) : '',
            earnings_actual: gen.earnings_actual != null ? String(gen.earnings_actual) : '',
          };
        });
        setPerformanceForms(forms);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load earnings');
      } finally {
        setLoading(false);
      }
    };
    fetchEarnings();
  }, [user]);

  const handleFormChange = (genId: string, field: keyof PerformanceFormState, value: string) => {
    setPerformanceForms(prev => ({
      ...prev,
      [genId]: { ...prev[genId], [field]: value },
    }));
  };

  const handleSavePerformance = async (genId: string) => {
    const form = performanceForms[genId];
    if (!form) return;
    setSavingRow(genId);
    try {
      const updates: Record<string, number | null> = {
        views_7day: form.views_7day !== '' ? Number(form.views_7day) : null,
        shares_7day: form.shares_7day !== '' ? Number(form.shares_7day) : null,
        earnings_actual: form.earnings_actual !== '' ? Number(form.earnings_actual) : null,
      };
      const { error: updateError } = await supabase
        .from('studio_generations')
        .update(updates)
        .eq('id', genId);
      if (updateError) throw updateError;
      // Update local summary state
      setSummary(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          generations: prev.generations.map(g =>
            g.id === genId
              ? { ...g, ...updates }
              : g
          ),
        };
      });
      setSavedRows(prev => new Set(prev).add(genId));
      setTimeout(() => {
        setSavedRows(prev => { const s = new Set(prev); s.delete(genId); return s; });
        setExpandedRow(null);
      }, 1800);
    } catch (err) {
      console.error('Performance save error:', err);
    } finally {
      setSavingRow(null);
    }
  };

  const toggleRow = (genId: string) => {
    setExpandedRow(prev => prev === genId ? null : genId);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0a1a' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400">Loading your earnings intelligence...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0a0a1a' }}>
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button onClick={() => navigate('/create-studio')}
            className="px-6 py-3 rounded-lg text-white font-semibold"
            style={{ background: 'linear-gradient(135deg, #ec4899, #f97316)' }}>
            Create Your First Video
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a1a' }}>

      {/* Header */}
      <div className="px-6 py-8 border-b border-white/10">
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <button onClick={() => navigate('/create-studio')}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />Back to Studio
          </button>
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-8 h-8 text-cyan-400" />
            <h1 className="text-3xl font-black text-white">Creator Earnings Dashboard</h1>
          </div>
          <p className="text-gray-400">Your Predictive Viral Intelligence™ earning potential — tracked in real time.</p>
        </div>
      </div>

      <div className="px-6 py-8" style={{ maxWidth: '1000px', margin: '0 auto' }}>

        {summary?.total_videos === 0 ? (
          <div className="text-center py-20">
            <Video className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-3">Your earnings story starts with your first video</h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">Every video you generate gets an earnings potential attached to it. Pick a high-scoring trend and the platform does the rest.</p>
            <button onClick={() => navigate('/create-studio')}
              className="px-8 py-4 rounded-xl font-bold text-white text-lg"
              style={{ background: 'linear-gradient(135deg, #ec4899, #f97316)' }}>
              Create Your First Video →
            </button>
          </div>
        ) : (
          <div className="space-y-8">

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Video className="w-4 h-4 text-cyan-400" />
                  <p className="text-gray-400 text-xs uppercase tracking-wider">Videos Generated</p>
                </div>
                <p className="text-4xl font-black text-white">{summary?.total_videos}</p>
              </div>
              <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-cyan-400" />
                  <p className="text-gray-400 text-xs uppercase tracking-wider">Earning Potential</p>
                </div>
                <p className="text-2xl font-black text-cyan-400">
                  ${summary?.total_earnings_min.toLocaleString()}–${summary?.total_earnings_max.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <Star className="w-4 h-4 text-amber-400" />
                  <p className="text-gray-400 text-xs uppercase tracking-wider">Best VIE Score</p>
                </div>
                <p className="text-4xl font-black text-amber-400">{summary?.best_score}</p>
              </div>
              <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.2)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  <p className="text-gray-400 text-xs uppercase tracking-wider">Best Topic</p>
                </div>
                <p className="text-sm font-bold text-purple-400 line-clamp-2">{summary?.best_topic || '—'}</p>
              </div>
            </div>

            {/* Subscription Value Statement */}
            {summary?.subscription_value_statement && (
              <div className="rounded-xl p-5 flex items-start gap-4"
                style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.2)' }}>
                <Zap className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <p className="text-cyan-300 font-semibold">{summary.subscription_value_statement}</p>
              </div>
            )}

            {/* Blaze Insight */}
            {summary?.blaze_insight && (
              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(34,211,238,0.2)' }}>
                <div className="flex items-center gap-3 px-5 py-3"
                  style={{ backgroundColor: 'rgba(34,211,238,0.08)', borderBottom: '1px solid rgba(34,211,238,0.15)' }}>
                  <video
                    src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4"
                    autoPlay loop muted playsInline
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                  <p className="text-cyan-400 font-bold text-sm">Blaze — Earnings Intelligence</p>
                </div>
                <div className="px-5 py-4" style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}>
                  <p className="text-gray-200 text-sm leading-relaxed">{summary.blaze_insight}</p>
                </div>
              </div>
            )}

            {/* Generations List */}
            <div>
              <h2 className="text-white font-bold text-lg mb-1">Your Videos — Predicted vs. Actual Earnings</h2>
              <p className="text-gray-500 text-xs mb-4">Update your real performance data after posting. Blaze uses this to sharpen future predictions.</p>
              <div className="space-y-3">
                {summary?.generations.map((gen) => {
                  const isOpen = expandedRow === gen.id;
                  const isSaving = savingRow === gen.id;
                  const isSaved = savedRows.has(gen.id);
                  const form = performanceForms[gen.id] || { views_7day: '', shares_7day: '', earnings_actual: '' };
                  const hasActual = gen.earnings_actual != null;

                  return (
                    <div key={gen.id} className="rounded-xl overflow-hidden"
                      style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: `1px solid ${isOpen ? 'rgba(34,211,238,0.3)' : 'rgba(255,255,255,0.08)'}`, transition: 'border-color 0.2s ease' }}>

                      {/* Main Row */}
                      <div className="p-5 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-lg flex-shrink-0"
                          style={{ border: `2px solid ${TIER_COLORS[gen.model_tier] || '#22d3ee'}`, color: TIER_COLORS[gen.model_tier] || '#22d3ee' }}>
                          {gen.vie_score_at_generation > 10
                            ? Math.min(Math.round(gen.vie_score_at_generation / 10), 10)
                            : Math.round(gen.vie_score_at_generation)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-bold text-sm mb-1">{gen.topic_name}</p>
                          <div className="flex flex-wrap gap-2 mb-2">
                            {gen.model_name && (
                              <span className="text-xs px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: `${TIER_COLORS[gen.model_tier]}20`, color: TIER_COLORS[gen.model_tier] || '#22d3ee', border: `1px solid ${TIER_COLORS[gen.model_tier]}40` }}>
                                {gen.model_name}
                              </span>
                            )}
                            {gen.emotional_trigger && (
                              <span className="text-xs px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: 'rgba(168,85,247,0.1)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.2)' }}>
                                {gen.emotional_trigger}
                              </span>
                            )}
                            <span className="text-xs px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: 'rgba(34,211,238,0.1)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.2)' }}>
                              {gen.earnings_label}
                            </span>
                          </div>
                          {gen.content_angle && (
                            <p className="text-gray-500 text-xs italic">{gen.content_angle}</p>
                          )}
                        </div>

                        {/* Earnings: Predicted vs Actual */}
                        <div className="text-right flex-shrink-0 min-w-[120px]">
                          <p className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">Predicted</p>
                          <p className="text-cyan-400 font-black text-sm">
                            ${gen.earnings_min.toLocaleString()}–${gen.earnings_max.toLocaleString()}
                          </p>
                          {hasActual ? (
                            <>
                              <p className="text-gray-500 text-xs uppercase tracking-wider mt-2 mb-0.5">Actual</p>
                              <p className="text-emerald-400 font-black text-sm">
                                ${gen.earnings_actual!.toLocaleString()}
                              </p>
                            </>
                          ) : (
                            <p className="text-gray-600 text-xs mt-1 italic">No actuals yet</p>
                          )}
                          <p className="text-gray-600 text-xs mt-1">
                            {new Date(gen.created_at).toLocaleDateString()}
                          </p>
                        </div>

                        {/* Toggle Button */}
                        <button
                          onClick={() => toggleRow(gen.id)}
                          className="flex-shrink-0 flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                          style={{
                            backgroundColor: isOpen ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.06)',
                            color: isOpen ? '#22d3ee' : '#666',
                            border: `1px solid ${isOpen ? 'rgba(34,211,238,0.3)' : 'rgba(255,255,255,0.1)'}`,
                          }}
                        >
                          {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          {hasActual ? 'Edit' : 'Update'}
                        </button>
                      </div>

                      {/* Inline Update Performance Form */}
                      {isOpen && (
                        <div className="px-5 pb-5 pt-1" style={{ borderTop: '1px solid rgba(34,211,238,0.1)', backgroundColor: 'rgba(34,211,238,0.03)' }}>
                          <p className="text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">Update Performance — 7-Day Results</p>
                          <div className="grid grid-cols-3 gap-3 mb-3">
                            <div>
                              <label className="text-gray-500 text-xs mb-1 block">Views (7-day)</label>
                              <input
                                type="number"
                                value={form.views_7day}
                                onChange={(e) => handleFormChange(gen.id, 'views_7day', e.target.value)}
                                placeholder="e.g. 125000"
                                className="w-full rounded-lg px-3 py-2 text-sm text-white"
                                style={{ backgroundColor: '#0a0a14', border: '1px solid rgba(34,211,238,0.2)', outline: 'none' }}
                              />
                            </div>
                            <div>
                              <label className="text-gray-500 text-xs mb-1 block">Shares (7-day)</label>
                              <input
                                type="number"
                                value={form.shares_7day}
                                onChange={(e) => handleFormChange(gen.id, 'shares_7day', e.target.value)}
                                placeholder="e.g. 3200"
                                className="w-full rounded-lg px-3 py-2 text-sm text-white"
                                style={{ backgroundColor: '#0a0a14', border: '1px solid rgba(34,211,238,0.2)', outline: 'none' }}
                              />
                            </div>
                            <div>
                              <label className="text-gray-500 text-xs mb-1 block">Actual Earnings ($)</label>
                              <input
                                type="number"
                                value={form.earnings_actual}
                                onChange={(e) => handleFormChange(gen.id, 'earnings_actual', e.target.value)}
                                placeholder="e.g. 4800"
                                className="w-full rounded-lg px-3 py-2 text-sm text-white"
                                style={{ backgroundColor: '#0a0a14', border: '1px solid rgba(34,211,238,0.2)', outline: 'none' }}
                              />
                            </div>
                          </div>
                          <button
                            onClick={() => handleSavePerformance(gen.id)}
                            disabled={isSaving || isSaved}
                            className="flex items-center gap-2 px-5 py-2 rounded-lg font-bold text-sm transition-all"
                            style={{
                              backgroundColor: isSaved ? 'rgba(16,185,129,0.2)' : 'rgba(34,211,238,0.15)',
                              color: isSaved ? '#10b981' : '#22d3ee',
                              border: `1px solid ${isSaved ? 'rgba(16,185,129,0.4)' : 'rgba(34,211,238,0.3)'}`,
                              cursor: isSaving || isSaved ? 'default' : 'pointer',
                            }}
                          >
                            {isSaved ? (
                              <><Check className="w-4 h-4" />Saved — Blaze is learning</>
                            ) : isSaving ? (
                              <>Saving...</>
                            ) : (
                              <>Save Performance Data</>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CTA */}
            <div className="rounded-xl p-6 text-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p className="text-gray-400 text-sm mb-4">Every new video adds to your earning potential. Pick a score-9 topic and unlock the $15K–$30K window.</p>
              <button onClick={() => navigate('/create-studio')}
                className="px-8 py-3 rounded-xl font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #ec4899, #f97316)' }}>
                Generate Another Video →
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}