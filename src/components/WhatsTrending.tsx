import { useState, useEffect } from 'react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { TrendingUp, Youtube, Instagram, Sparkles, Flame, Zap, ArrowUpRight, ArrowDownRight, ArrowRight, Copy, Check, Play, AlertCircle } from 'lucide-react';
import VideoPlayerModal from './VideoPlayerModal';
import { supabase } from '../lib/supabase';

interface VideoObject {
  video_id: string;
  platform: string;
  url: string;
  embed_url: string;
  description: string;
  view_count: number;
  like_count: number;
  share_count: number;
  comment_count: number;
  author_username: string;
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
  comedy_style?: string;
  platform: string;
  trajectory?: string;
  momentum?: string;
  search_volume?: number;
  content_format?: string;
  emotional_trigger?: string;
  scanned_at?: string;
  is_active?: boolean;
  videos?: VideoObject[];
  created_at?: string;
  updated_at?: string;
  image_url?: string;
}

interface ContentGap {
  topic: string;
  opportunity: string;
  reason: string;
}

interface TrendingResponse {
  success: boolean;
  updated_at: string;
  topics: TrendingTopic[];
  content_gaps?: ContentGap[];
}

function getViralityBadge(score: number) {
  if (score >= 90) {
    return { text: '🔥 NUCLEAR', color: 'from-red-500 to-orange-600', glow: 'shadow-red-500/50' };
  } else if (score >= 70) {
    return { text: '🔥 HOT', color: 'from-orange-500 to-yellow-500', glow: 'shadow-orange-500/50' };
  } else {
    return { text: '⚡ RISING', color: 'from-yellow-500 to-amber-400', glow: 'shadow-yellow-500/50' };
  }
}

function getPlatformIcon(platform?: string) {
  if (!platform) return <Sparkles className="w-4 h-4" />;
  const lower = platform.toLowerCase();
  if (lower.includes('youtube')) {
    return <Youtube className="w-4 h-4" />;
  } else if (lower.includes('instagram')) {
    return <Instagram className="w-4 h-4" />;
  } else if (lower.includes('tiktok')) {
    return <span className="text-sm font-bold">TT</span>;
  } else {
    return <Sparkles className="w-4 h-4" />;
  }
}

function getTrajectoryIcon(trajectory?: string) {
  if (!trajectory) return <TrendingUp className="w-4 h-4" />;
  const lower = trajectory.toLowerCase();
  if (lower.includes('rising') || lower.includes('fast')) {
    return <ArrowUpRight className="w-4 h-4" />;
  } else if (lower.includes('declining') || lower.includes('slow')) {
    return <ArrowDownRight className="w-4 h-4" />;
  } else {
    return <TrendingUp className="w-4 h-4" />;
  }
}

function getTimeSince(dateString: string): string {
  const now = new Date();
  const updated = new Date(dateString);
  const diffMs = now.getTime() - updated.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) {
    const diffMins = Math.floor(diffMs / (1000 * 60));
    return `${diffMins}m`;
  } else if (diffHours < 24) {
    return `${diffHours}h`;
  } else {
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d`;
  }
}

function formatComedyStyle(style?: string): string {
  if (!style) return 'Roast';
  return style.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function formatHashtag(tag: string): string {
  return tag.startsWith('#') ? tag.slice(1) : tag;
}

function getMomentumBadge(momentum?: string) {
  const m = (momentum || 'steady').toLowerCase();
  if (m === 'exploding') {
    return { emoji: '🔥', text: 'Exploding', color: 'text-red-500', bg: 'bg-red-500/20', border: 'border-red-500/50' };
  } else if (m === 'rising') {
    return { emoji: '📈', text: 'Rising', color: 'text-orange-500', bg: 'bg-orange-500/20', border: 'border-orange-500/50' };
  } else if (m === 'fading') {
    return { emoji: '📉', text: 'Fading', color: 'text-gray-500', bg: 'bg-gray-500/20', border: 'border-gray-500/50' };
  }
  return { emoji: '➡️', text: 'Steady', color: 'text-gray-400', bg: 'bg-gray-400/20', border: 'border-gray-400/50' };
}

function formatSearchVolume(volume?: number): string {
  if (!volume) return '0';
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(1)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(0)}K`;
  }
  return volume.toString();
}

function getViralityColor(score: number) {
  if (score >= 80) return 'text-red-500';
  if (score >= 50) return 'text-orange-500';
  return 'text-blue-500';
}

function getViralityBarColor(score: number) {
  if (score >= 80) return 'bg-gradient-to-r from-red-500 to-orange-600';
  if (score >= 50) return 'bg-gradient-to-r from-orange-500 to-yellow-500';
  return 'bg-gradient-to-r from-blue-500 to-cyan-500';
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

export default function WhatsTrending() {
  const [data, setData] = useState<TrendingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<TrendingTopic | null>(null);
  const [videoError, setVideoError] = useState(false);

  const isViralBrain = window.location.hostname.includes('viralbrain');
  const sectionRef = useScrollAnimation(0);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(id);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  useEffect(() => {
    console.log('[WhatsTrending] Component mounted, starting fetch...');

    const fetchTrending = async () => {
      try {
        console.log('[WhatsTrending] Fetching from production Supabase...');

        const { data: topics, error: fetchError } = await supabase
          .from('vie_topics')
          .select('*')
          .eq('is_active', true)
          .order('virality_score', { ascending: false })
          .limit(10);

        const { data: reportData } = await supabase
          .from('vie_reports')
          .select('report_data')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (fetchError) {
          console.error('[WhatsTrending] Supabase error:', fetchError);
          throw fetchError;
        }

        console.log('[WhatsTrending] Data received:', topics);
        console.log('[WhatsTrending] Topics count:', topics?.length || 0);
        console.log('[WhatsTrending] Report data:', reportData);

        const contentGaps = reportData?.report_data?.content_gaps || [];

        const mostRecentTimestamp = topics && topics.length > 0
          ? topics[0].scanned_at || topics[0].updated_at || topics[0].created_at
          : null;

        const result = {
          success: true,
          updated_at: mostRecentTimestamp || null,
          topics: topics || [],
          content_gaps: contentGaps
        };

        setData(result);
      } catch (err) {
        console.error('[WhatsTrending] Error fetching trending data:', err);
        setError(true);
      } finally {
        setLoading(false);
        console.log('[WhatsTrending] Loading complete');
      }
    };

    fetchTrending();
  }, []);

  const navigateToBuild = (e: React.MouseEvent<HTMLAnchorElement>, topic?: TrendingTopic) => {
    e.preventDefault();
    let url = '/build';
    if (topic) {
      const params = new URLSearchParams();
      params.append('topic', topic.topic_name);
      if (topic.hashtags && topic.hashtags.length > 0) {
        params.append('hashtags', topic.hashtags.join(','));
      }
      url = `/build?${params.toString()}`;
    }
    window.history.pushState({}, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const navigateToViralBrain = (e: React.MouseEvent<HTMLAnchorElement>, topicName: string) => {
    e.preventDefault();
    const url = `/viral-brain?topic=${encodeURIComponent(topicName)}`;
    window.history.pushState({}, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const handleWatchVideos = (e: React.MouseEvent<HTMLAnchorElement>, topic: TrendingTopic) => {
    e.preventDefault();
    setSelectedTopic(topic);
    setModalOpen(true);
  };

  const handleModalNavigateToBuild = (topic: TrendingTopic) => {
    const params = new URLSearchParams();
    params.append('topic', topic.topic_name);
    if (topic.hashtags && topic.hashtags.length > 0) {
      params.append('hashtags', topic.hashtags.join(','));
    }
    params.append('confidence', topic.virality_score.toString());
    const url = `/build?${params.toString()}`;
    window.history.pushState({}, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  console.log('[WhatsTrending] Render - loading:', loading, 'error:', error, 'topics:', data?.topics?.length || 0);

  if (loading) {
    return (
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-dark">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-gray-400 text-lg mb-4">Loading trending topics...</p>
            <div className="h-10 bg-white/5 rounded-lg w-64 mx-auto mb-4 animate-pulse"></div>
            <div className="h-4 bg-white/5 rounded w-48 mx-auto animate-pulse"></div>
          </div>
          <div className="space-y-6">
            <div className="h-64 bg-white/5 rounded-xl animate-pulse"></div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="h-48 bg-white/5 rounded-xl animate-pulse"></div>
              <div className="h-48 bg-white/5 rounded-xl animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error || !data || !data.topics || data.topics.length === 0) {
    console.log('[WhatsTrending] Error/empty state - error:', error, 'data:', data);
    return null;
  }

  const topTopic = data.topics[0];
  const trendingNow = data.topics.slice(1, 5);
  const moreTrending = data.topics.slice(5, 10);
  const topBadge = getViralityBadge(topTopic.virality_score);
  const timeSince = data.topics.length > 0 && data.updated_at ? getTimeSince(data.updated_at) : 'Syncing...';

  const youtubeVideo = topTopic.videos?.find(
    v => v.platform.toLowerCase() === 'youtube' && v.video_id
  );

  const primaryButtonClass = isViralBrain
    ? "bg-gradient-to-r from-blue-500 to-cyan-500"
    : "bg-gradient-to-r from-coral to-pink-500";

  const secondaryButtonClass = isViralBrain
    ? "bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-cyan-400 border-blue-500/30"
    : "bg-coral/20 hover:bg-coral/30 text-coral hover:text-pink-400 border-coral/30";

  const hashtagBorderClass = isViralBrain
    ? "from-blue-500/20 to-cyan-500/20 text-cyan-400 border-cyan-400/30 hover:border-cyan-400"
    : "from-coral/20 to-pink-500/20 text-coral border-coral/30 hover:border-coral";

  const actionButtonText = isViralBrain ? "Create This →" : "Roast This →";

  const contentGapButtonClass = isViralBrain
    ? "bg-gradient-to-r from-blue-500 to-cyan-500 hover:shadow-blue-500/50"
    : "bg-gradient-to-r from-amber-500 to-orange-600 hover:shadow-amber-500/50";

  return (
    <section
      id="trending"
      ref={sectionRef.ref as any}
      className="py-6 px-4 sm:px-6 lg:px-8 bg-dark"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-[150px] h-[150px] sm:w-[200px] sm:h-[200px] rounded-full overflow-hidden border-2 border-transparent" style={{
              animation: 'pulse-ring 2.5s ease-in-out infinite',
              boxShadow: '0 0 15px 3px rgba(255, 107, 157, 0.6)'
            }}>
              {!videoError ? (
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  onError={() => setVideoError(true)}
                  style={{ mixBlendMode: 'screen' }}
                  className="w-full h-full object-cover"
                >
                  <source src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/logos/viral-brain-animated.mp4" type="video/mp4" />
                </video>
              ) : (
                <img
                  src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/viral-brain-icon.png"
                  alt="Viral Brain"
                  className="w-full h-full object-cover"
                  style={{ mixBlendMode: 'screen' }}
                />
              )}
            </div>
          </div>
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-semibold text-red-500 uppercase tracking-wider">LIVE</span>
            </div>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl mb-3">
            WHAT'S TRENDING NOW
          </h2>
          <p className="text-gray-400 text-sm mb-3">
            Powered by Viral Brain™ — {timeSince === 'Syncing...' ? `Updated: ${timeSince}` : `Updated ${timeSince} ago`}
          </p>
          <a
            href="/viral-brain"
            onClick={(e) => {
              e.preventDefault();
              window.history.pushState({}, '', '/viral-brain');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-coral hover:text-teal transition-colors duration-200"
          >
            🎬 See All Trending Videos <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="space-y-8">
          {/* ── FEATURED TOP CARD ── */}
          <div className="relative bg-gradient-to-br from-surface/80 to-surface/40 rounded-2xl p-6 md:p-8 border-l-4 border-[#D4A843] backdrop-blur-sm shadow-2xl">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/40 border border-white/20">
                    <span className={`text-lg font-bold ${getViralityColor(topTopic.virality_score)}`}>
                      {topTopic.virality_score}
                    </span>
                    <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getViralityBarColor(topTopic.virality_score)}`}
                        style={{ width: `${topTopic.virality_score}%` }}
                      ></div>
                    </div>
                  </div>
                  {topTopic.momentum && (() => {
                    const badge = getMomentumBadge(topTopic.momentum);
                    return (
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.color} border ${badge.border}`}>
                        <span>{badge.emoji}</span>
                        <span>{badge.text}</span>
                      </span>
                    );
                  })()}
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/20">
                    {getPlatformIcon(topTopic.platform)}
                    <span className="capitalize">{topTopic.platform}</span>
                  </span>
                  {topTopic.category && (
                    <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-coral/20 text-coral border border-coral/30">
                      {topTopic.category}
                    </span>
                  )}
                  {topTopic.search_volume && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      🔍 {formatSearchVolume(topTopic.search_volume)} searches
                    </span>
                  )}
                  {topTopic.content_format && (
                    <span className="inline-flex px-2 py-1 rounded text-xs font-medium bg-white/5 text-gray-300 border border-white/10">
                      {topTopic.content_format}
                    </span>
                  )}
                  {/* EMOTIONAL TRIGGER BADGE — featured card */}
                  {topTopic.emotional_trigger && (() => {
                    const etb = getEmotionalTriggerBadge(topTopic.emotional_trigger);
                    return etb ? (
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${etb.bg} ${etb.color} border ${etb.border}`}>
                        <span>{etb.emoji}</span>
                        <span>{etb.text}</span>
                      </span>
                    ) : null;
                  })()}
                </div>

                <h3 className="font-heading font-bold text-xl md:text-2xl text-white">
                  {topTopic.topic_name}
                </h3>

                {(topTopic.why_trending || topTopic.comedy_angle) && (
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-300 mb-1">Why It's Trending:</p>
                      <p className="text-gray-400 text-sm leading-relaxed">{topTopic.why_trending || topTopic.comedy_angle}</p>
                    </div>
                  </div>
                )}

                {topTopic.roast_prompt && (
                  <div className="bg-gradient-to-r from-coral/10 to-pink-500/10 rounded-lg p-4 border border-coral/30">
                    <p className="text-xs font-semibold text-coral mb-1.5">💡 Suggested Roast Angle:</p>
                    <p className="text-white text-sm leading-relaxed italic">"{topTopic.roast_prompt}"</p>
                  </div>
                )}

                <div className="space-y-4 mt-6">

                  {topTopic.hashtags && topTopic.hashtags.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-semibold text-[#D4A843] flex items-center gap-1">
                          # Trending Hashtags
                        </p>
                        <button
                          onClick={() => copyToClipboard(topTopic.hashtags.map(t => formatHashtag(t)).join(' '), 'top-hashtags-all')}
                          className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1"
                        >
                          {copiedItem === 'top-hashtags-all' ? (
                            <>
                              <Check className="w-3 h-3 text-green-500" />
                              <span className="text-green-500">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy All
                            </>
                          )}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {topTopic.hashtags.map((tag, idx) => (
                          <button
                            key={idx}
                            onClick={() => copyToClipboard(formatHashtag(tag), `top-tag-${idx}`)}
                            className={`group px-3 py-1.5 rounded-full bg-gradient-to-r ${hashtagBorderClass} text-xs font-medium border transition-all flex items-center gap-1.5`}
                          >
                            {formatHashtag(tag)}
                            {copiedItem === `top-tag-${idx}` ? (
                              <Check className="w-3 h-3 text-green-500" />
                            ) : (
                              <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-3 pt-2">
                    <div className="bg-black/30 rounded-lg p-3 border border-white/10 text-center">
                      <div className="flex items-center justify-center gap-1.5 text-xs">
                        {getPlatformIcon(topTopic.platform)}
                        <span className="text-white font-medium capitalize">{topTopic.platform}</span>
                      </div>
                    </div>
                    {topTopic.trajectory && (
                      <div className="bg-black/30 rounded-lg p-3 border border-white/10 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs">
                          {getTrajectoryIcon(topTopic.trajectory)}
                          <span className="text-white font-medium capitalize">{topTopic.trajectory}</span>
                        </div>
                      </div>
                    )}
                    {topTopic.comedy_style && (
                      <div className="bg-black/30 rounded-lg p-3 border border-white/10 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs">
                          <span className="text-white font-medium">{formatComedyStyle(topTopic.comedy_style)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href="#"
                      onClick={(e) => handleWatchVideos(e, topTopic)}
                      className={`flex-1 px-6 py-3 ${primaryButtonClass} text-white font-semibold rounded-lg hover:scale-105 transition-transform text-center flex items-center justify-center gap-2`}
                    >
                      <Play className="w-4 h-4" />
                      Watch Trending Videos
                    </a>
                    <a
                      href={`/build?topic=${encodeURIComponent(topTopic.topic_name)}&hashtags=${topTopic.hashtags?.join(',') || ''}`}
                      onClick={(e) => navigateToBuild(e, topTopic)}
                      className={`flex-1 px-6 py-3 ${secondaryButtonClass} font-semibold rounded-lg hover:scale-105 transition-transform text-center flex items-center justify-center gap-2 border`}
                    >
                      <Flame className="w-4 h-4" />
                      {actionButtonText}
                    </a>
                  </div>
                </div>
              </div>

              {youtubeVideo && (
                <div className="lg:w-96 flex-shrink-0">
                  <div className="relative rounded-lg overflow-hidden aspect-video bg-black/50">
                    <iframe
                      src={`https://www.youtube.com/embed/${youtubeVideo.video_id}`}
                      title="Trending video"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    ></iframe>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── TRENDING NOW GRID ── */}
          {trendingNow.length > 0 && (
            <div>
              <h3 className="font-heading font-bold text-lg md:text-xl mb-6 text-white">
                <Zap className="inline-block w-5 h-5 text-yellow-500 mr-2 -mt-1" />
                Trending Now
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                {trendingNow.map((topic, idx) => {
                  const badge = getViralityBadge(topic.virality_score);
                  const displayHashtags = topic.hashtags?.slice(0, 3) || [];
                  const remainingCount = (topic.hashtags?.length || 0) - 3;
                  return (
                    <div
                      key={idx}
                      className="bg-surface/60 backdrop-blur-sm rounded-xl border border-white/10 hover:border-coral/50 transition-all hover:shadow-lg hover:shadow-coral/20 flex flex-col overflow-hidden"
                      style={{ minHeight: '280px' }}
                    >
                      {topic.image_url && (
                        <div style={{
                          backgroundImage: `url(${topic.image_url})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          height: '80px',
                          borderRadius: '8px 8px 0 0',
                          marginBottom: '8px'
                        }} />
                      )}
                      <div className="p-4">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-black/40 border border-white/20">
                          <span className={`text-sm font-bold ${getViralityColor(topic.virality_score)}`}>
                            {topic.virality_score}
                          </span>
                        </div>
                        {topic.momentum && (() => {
                          const momentumBadge = getMomentumBadge(topic.momentum);
                          return (
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${momentumBadge.bg} ${momentumBadge.color}`}>
                              <span>{momentumBadge.emoji}</span>
                            </span>
                          );
                        })()}
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold bg-white/10 text-white" style={{ padding: '4px 12px', fontSize: '13px' }}>
                          {getPlatformIcon(topic.platform)}
                          <span className="capitalize">{topic.platform}</span>
                        </span>
                        {topic.content_format && (
                          <span className="inline-flex px-2 py-0.5 rounded text-xs bg-white/5 text-gray-400 border border-white/10">
                            {topic.content_format}
                          </span>
                        )}
                        {/* EMOTIONAL TRIGGER BADGE — trending now grid */}
                        {topic.emotional_trigger && (() => {
                          const etb = getEmotionalTriggerBadge(topic.emotional_trigger);
                          return etb ? (
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${etb.bg} ${etb.color} border ${etb.border}`}>
                              <span>{etb.emoji}</span>
                              <span>{etb.text}</span>
                            </span>
                          ) : null;
                        })()}
                      </div>

                      <h4 className="font-heading font-bold text-lg text-white mb-2">
                        {topic.topic_name}
                      </h4>

                      <p className="text-gray-300 text-sm mb-2 line-clamp-2 italic flex-grow">
                        {topic.why_trending || topic.comedy_angle || `${topic.topic_name} is blowing up on ${topic.platform}. Here's your chance to roast it.`}
                      </p>

                      {topic.search_volume && (
                        <p className="text-xs text-purple-400 mb-2">
                          🔍 {formatSearchVolume(topic.search_volume)} searches
                        </p>
                      )}

                      {topic.roast_prompt && (
                        <div className="bg-coral/10 rounded p-2 mb-2 border border-coral/20">
                          <p className="text-xs text-gray-400 italic line-clamp-2">"{topic.roast_prompt}"</p>
                        </div>
                      )}

                      {displayHashtags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {displayHashtags.map((tag, tagIdx) => (
                            <span key={tagIdx} className={`rounded-full bg-gradient-to-r ${hashtagBorderClass} border`} style={{ padding: '4px 12px', fontSize: '13px' }}>
                              #{formatHashtag(tag)}
                            </span>
                          ))}
                          {remainingCount > 0 && (
                            <span className="rounded-full bg-white/5 text-gray-400" style={{ padding: '4px 12px', fontSize: '13px' }}>
                              +{remainingCount} more
                            </span>
                          )}
                        </div>
                      )}

                      <div className="space-y-2 mt-auto">
                        <a
                          href={`/build?topic=${encodeURIComponent(topic.topic_name)}&hashtags=${topic.hashtags?.join(',') || ''}`}
                          onClick={(e) => navigateToBuild(e, topic)}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 ${primaryButtonClass} text-white font-bold text-sm transition-all rounded-lg hover:scale-105 shadow-lg`}
                        >
                          <Flame className="w-4 h-4" />
                          {actionButtonText}
                        </a>
                        <a
                          href="#"
                          onClick={(e) => handleWatchVideos(e, topic)}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 ${secondaryButtonClass} font-semibold text-sm transition-colors rounded-lg border`}
                        >
                          <Play className="w-3 h-3" />
                          Watch Trending Videos
                        </a>
                      </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── MORE TRENDING LIST ── */}
          {moreTrending.length > 0 && (
            <div>
              <h3 className="font-heading font-bold text-lg md:text-xl mb-6 text-white">
                More Trending
              </h3>
              <div className="space-y-3">
                {moreTrending.map((topic, idx) => {
                  const badge = getViralityBadge(topic.virality_score);
                  const displayHashtags = topic.hashtags?.slice(0, 2) || [];
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-4 bg-surface/40 rounded-lg p-4 border border-white/5 hover:border-white/10 transition-colors min-h-[60px]"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className={`inline-flex rounded-full bg-gradient-to-r ${badge.color} text-white flex-shrink-0 font-bold`} style={{ padding: '4px 12px', fontSize: '13px' }}>
                          {badge.text.replace('🔥 ', '').replace('⚡ ', '')}
                        </span>
                        <span className="font-semibold text-white truncate">{topic.topic_name}</span>
                        {displayHashtags.length > 0 && (
                          <div className="flex gap-1.5 flex-shrink-0">
                            {displayHashtags.map((tag, tagIdx) => (
                              <span key={tagIdx} className={`rounded-full bg-gradient-to-r ${hashtagBorderClass} border`} style={{ padding: '4px 12px', fontSize: '13px' }}>
                                #{formatHashtag(tag)}
                              </span>
                            ))}
                          </div>
                        )}
                        <span className="rounded-full bg-white/5 text-gray-400 flex-shrink-0" style={{ padding: '4px 12px', fontSize: '13px' }}>
                          {topic.category}
                        </span>
                        {/* EMOTIONAL TRIGGER BADGE — more trending list */}
                        {topic.emotional_trigger && (() => {
                          const etb = getEmotionalTriggerBadge(topic.emotional_trigger);
                          return etb ? (
                            <span className={`rounded-full ${etb.bg} ${etb.color} border ${etb.border} flex-shrink-0`} style={{ padding: '4px 10px', fontSize: '12px' }}>
                              {etb.emoji} {etb.text}
                            </span>
                          ) : null;
                        })()}
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <a
                          href={`/build?topic=${encodeURIComponent(topic.topic_name)}&hashtags=${topic.hashtags?.join(',') || ''}`}
                          onClick={(e) => navigateToBuild(e, topic)}
                          className={`inline-flex items-center gap-1 px-4 py-1.5 ${primaryButtonClass} text-white hover:opacity-90 font-bold text-xs transition-all rounded shadow-md`}
                        >
                          <Flame className="w-3 h-3" />
                          {isViralBrain ? "Create" : "Roast"}
                        </a>
                        <a
                          href="#"
                          onClick={(e) => handleWatchVideos(e, topic)}
                          className={`inline-flex items-center gap-1 px-4 py-1.5 ${secondaryButtonClass} font-semibold text-xs transition-colors rounded border`}
                        >
                          <Play className="w-3 h-3" />
                          Watch
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {data.content_gaps && data.content_gaps.length > 0 && (
            <div className="mt-12">
              <div className="bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-red-500/20 rounded-2xl p-6 md:p-8 border-2 border-amber-500/50 shadow-2xl shadow-amber-500/20">
                <div className="mb-6 text-center">
                  <h3 className="font-heading font-bold text-2xl md:text-3xl text-white mb-2 flex items-center justify-center gap-2">
                    <span className="text-3xl">🎯</span>
                    Content Gap Alert
                  </h3>
                  <p className="text-gray-400 text-base">
                    High-opportunity topics with low competition. Strike while they're hot!
                  </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {data.content_gaps.slice(0, 2).map((gap, idx) => (
                    <div
                      key={idx}
                      className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-amber-500/30 hover:border-amber-500/60 transition-all flex flex-col"
                      style={{ minHeight: '240px' }}
                    >
                      <div className="flex items-start gap-3 mb-3 flex-grow">
                        <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center font-bold text-white">
                          {idx + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-heading font-bold text-lg text-white mb-2">
                            {gap.topic}
                          </h4>
                          <p className="text-amber-200/90 text-sm mb-3 leading-relaxed">
                            {gap.opportunity}
                          </p>
                          <p className="text-gray-400 text-xs italic mb-4">
                            {gap.reason}
                          </p>
                        </div>
                      </div>
                      <a
                        href={`/build?topic=${encodeURIComponent(gap.topic)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          const url = `/build?topic=${encodeURIComponent(gap.topic)}`;
                          window.history.pushState({}, '', url);
                          window.dispatchEvent(new PopStateEvent('popstate'));
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:shadow-amber-500/50 text-white font-bold rounded-lg hover:scale-105 transition-transform shadow-lg mt-auto"
                      >
                        Create This Now →
                      </a>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-3 bg-amber-500/5 rounded-lg border border-amber-500/10">
                  <p className="text-gray-400 text-xs text-center">
                    💡 <strong className="text-amber-200">Pro Tip:</strong> Content gaps represent topics with high search interest but few creators.
                    Being first gives you a massive advantage in views and engagement.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedTopic && (
        <VideoPlayerModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          topic={selectedTopic}
          allTopics={data?.topics || []}
          onNavigateToBuild={handleModalNavigateToBuild}
        />
      )}
    </section>
  );
}
