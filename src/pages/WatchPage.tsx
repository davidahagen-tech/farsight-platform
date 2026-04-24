import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

const styles = `
  .trending-row-bg {
    background-image: url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/vvt_trending_now_bg.jpg') !important;
    background-size: cover !important;
    background-position: center !important;
  }
  .scroll-row::-webkit-scrollbar { display: none; }
`;

const PROOF_IMAGES = [
  'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/farsight-assets/proof_01.webp',
  'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/farsight-assets/proof_02.webp',
  'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/farsight-assets/proof_03.webp',
  'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/farsight-assets/proof_04.webp',
];

interface VideoData {
  id: string;
  topic_name: string;
  title: string;
  channel_title: string;
  thumbnail_url: string;
  embed_url: string;
  url: string;
  view_count: number;
  platform: string;
  virality_score?: number;
  momentum?: string;
  comedy_angle?: string;
  roast_prompt?: string;
  why_trending?: string;
  search_volume?: number;
  suggested_prompt?: string;
  hashtags?: string[];
  content_format?: string;
  category?: string;
}

function ScrollableRow({ children }: { children: React.ReactNode }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll);
    checkScroll();
    return () => el.removeEventListener('scroll', checkScroll);
  }, []);

  const scroll = (dir: 'left' | 'right') => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -660 : 660, behavior: 'smooth' });
  };

  return (
    <div style={{ position: 'relative' }}>
      {canScrollLeft && (
        <button onClick={() => scroll('left')} style={{ position: 'absolute', left: '-16px', top: '50%', transform: 'translateY(-50%)', zIndex: 10, width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#00e5ff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 12px rgba(0,229,255,0.4)' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
      )}
      <div ref={rowRef} className="scroll-row" style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '16px', scrollbarWidth: 'none' }}>
        {children}
      </div>
      {canScrollRight && (
        <button onClick={() => scroll('right')} style={{ position: 'absolute', right: '-16px', top: '50%', transform: 'translateY(-50%)', zIndex: 10, width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#00e5ff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 12px rgba(0,229,255,0.4)' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      )}
    </div>
  );
}

function VideoCard({ video, onClick, index = 0 }: { video: VideoData; onClick: () => void; index?: number }) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);

  const decodeHtmlEntities = (text: string) => {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    return doc.documentElement.textContent || '';
  };

  const isTikTok = video.platform === 'tiktok';
  const placeholderColor = isTikTok ? '#ff0044' : '#ff0000';
  const placeholderIcon = isTikTok ? '♪' : '▶';

  return (
    <div
      className="flex-shrink-0 min-w-[200px] rounded-lg cursor-pointer transition-transform hover:scale-105 overflow-hidden"
      style={{ backgroundColor: '#0B1020' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <div className="relative h-[140px] overflow-hidden">
        <img
          src={!imageError && video.thumbnail_url ? video.thumbnail_url : PROOF_IMAGES[index % 4]}
          alt={video.title}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={() => setImageError(true)}
        />
        <div className="absolute top-2 right-2 px-2 py-1 rounded-md text-xs font-bold" style={{ backgroundColor: '#00e5ff', color: '#000' }}>
          {video.view_count?.toLocaleString() || '0'}
        </div>
        {isHovered && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-60">
            <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="black"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <div className="absolute bottom-3 left-0 right-0 flex justify-center">
              <span className="px-3 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: '#00e5ff', color: '#000' }}>{video.topic_name}</span>
            </div>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-2" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }}>
          <p className="text-white font-medium text-sm line-clamp-2">{decodeHtmlEntities(video.title)}</p>
        </div>
      </div>
      <div className="p-3">
        <p className="text-gray-400 text-xs truncate">{decodeHtmlEntities(video.channel_title)}</p>
      </div>
    </div>
  );
}

function getEarningsRange(score?: number): string {
  if (!score) return '';
  if (score >= 10) return '$30,000 – $50,000';
  if (score >= 9) return '$15,000 – $30,000';
  if (score >= 8) return '$8,000 – $15,000';
  if (score >= 7) return '$3,000 – $8,000';
  return '$500 – $3,000';
}

function getMomentumStyle(momentum?: string) {
  const m = (momentum || '').toLowerCase();
  if (m === 'exploding') return { bg: '#ff444422', border: '#ff4444', color: '#ff4444', label: '🔥 Exploding' };
  if (m === 'rising') return { bg: '#ff880022', border: '#ff8800', color: '#ff8800', label: '📈 Rising' };
  if (m === 'fading') return { bg: '#66666622', border: '#666666', color: '#888888', label: '📉 Fading' };
  return { bg: '#00e5ff22', border: '#00e5ff', color: '#00e5ff', label: '➡️ Steady' };
}

function formatSearchVolume(volume?: number): string {
  if (!volume) return '0';
  if (volume >= 1000000) return `${(volume / 1000000).toFixed(1)}M`;
  if (volume >= 1000) return `${(volume / 1000).toFixed(0)}K`;
  return volume.toString();
}

function VideoModal({ video, onClose }: { video: VideoData | null; onClose: () => void }) {
  if (!video) return null;

  const decodeHtmlEntities = (text: string) => {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    return doc.documentElement.textContent || '';
  };

  const momentumStyle = getMomentumStyle(video.momentum);
  const earningsRange = getEarningsRange(video.virality_score);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.92)', zIndex: 9999 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-lg" onClick={(e) => e.stopPropagation()}>
        <div className="bg-[#0d0d1a] rounded-lg">

          {/* Close button */}
          <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: '#0B1020', display: 'flex', justifyContent: 'flex-end', padding: '12px' }}>
            <button onClick={onClose} className="w-11 h-11 flex items-center justify-center rounded-full bg-white hover:bg-gray-100 transition-colors shadow-lg" aria-label="Close modal">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Video embed */}
          <div className="aspect-video">
            <iframe src={video.embed_url} className="w-full h-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>

          <div className="p-6 space-y-5">

            {/* Title and platform */}
            <div>
              <h3 className="text-white text-xl font-bold mb-1">{decodeHtmlEntities(video.title)}</h3>
              <p className="text-gray-400 text-sm">{decodeHtmlEntities(video.channel_title)}</p>
              <div className="flex items-center gap-3 flex-wrap mt-3">
                <span className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: '#00e5ff', color: '#000' }}>
                  🔥 Trending: {video.topic_name}
                </span>
                <span className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: '#1a1a2e', color: '#00e5ff', border: '1px solid #00e5ff' }}>
                  {video.platform?.toUpperCase() || 'YOUTUBE'}
                </span>
                {video.category && (
                  <span className="px-3 py-1 rounded-full text-sm font-semibold" style={{ backgroundColor: '#1a1a2e', color: '#a78bfa', border: '1px solid #a78bfa' }}>
                    {video.category}
                  </span>
                )}
              </div>
            </div>

            {/* VIE Intelligence Panel */}
            {video.virality_score && (
              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #00e5ff33', backgroundColor: '#080818' }}>

                {/* Panel header */}
                <div className="px-5 py-3" style={{ backgroundColor: '#00e5ff11', borderBottom: '1px solid #00e5ff22' }}>
                  <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#00e5ff' }}>⚡ Viral Intelligence Report</p>
                </div>

                <div className="p-5 space-y-4">

                  {/* Score + Momentum + Earnings row */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#0B1020', border: '1px solid #1a1a2e' }}>
                      <p className="text-xs text-gray-500 mb-1">VIE Score</p>
                      <p className="text-3xl font-bold" style={{ color: '#00e5ff' }}>{video.virality_score}</p>
                      <p className="text-xs text-gray-500">/10</p>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ backgroundColor: momentumStyle.bg, border: `1px solid ${momentumStyle.border}` }}>
                      <p className="text-xs text-gray-500 mb-1">Momentum</p>
                      <p className="text-sm font-bold" style={{ color: momentumStyle.color }}>{momentumStyle.label}</p>
                    </div>
                    {video.search_volume ? (
                      <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#0B1020', border: '1px solid #1a1a2e' }}>
                        <p className="text-xs text-gray-500 mb-1">Searches</p>
                        <p className="text-2xl font-bold text-purple-400">{formatSearchVolume(video.search_volume)}</p>
                      </div>
                    ) : (
                      <div className="rounded-lg p-3 text-center" style={{ backgroundColor: '#0B1020', border: '1px solid #1a1a2e' }}>
                        <p className="text-xs text-gray-500 mb-1">Earnings Est.</p>
                        <p className="text-xs font-bold text-green-400">{earningsRange}</p>
                      </div>
                    )}
                  </div>

                  {/* Earnings highlight if search volume shown above */}
                  {video.search_volume && earningsRange && (
                    <div className="rounded-lg p-4" style={{ backgroundColor: '#00ff8811', border: '1px solid #00ff8833' }}>
                      <p className="text-xs text-gray-400 mb-1">💰 Estimated Creator Earnings</p>
                      <p className="text-xl font-bold text-green-400">{earningsRange}</p>
                      <p className="text-xs text-gray-500 mt-1">Based on VIE score {video.virality_score}/10 — creators who moved first on this trend</p>
                    </div>
                  )}

                  {/* Why it's trending */}
                  {video.why_trending && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-400">📡 Why It's Trending Right Now</p>
                      <p className="text-gray-200 text-sm leading-relaxed">{video.why_trending}</p>
                    </div>
                  )}

                  {/* Content angle */}
                  {video.comedy_angle && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-400">🎯 Content Angle</p>
                      <p className="text-gray-200 text-sm leading-relaxed">{video.comedy_angle}</p>
                    </div>
                  )}

                  {/* Content hook */}
                  {video.roast_prompt && (
                    <div className="rounded-lg p-4" style={{ backgroundColor: '#00e5ff0d', border: '1px solid #00e5ff33' }}>
                      <p className="text-xs font-bold uppercase tracking-wide mb-2" style={{ color: '#00e5ff' }}>🎬 Your Opening Hook</p>
                      <p className="text-gray-200 text-sm leading-relaxed italic">"{video.roast_prompt}"</p>
                    </div>
                  )}

                  {/* Suggested prompt */}
                  {video.suggested_prompt && (
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-400">📋 Creator Brief</p>
                      <p className="text-gray-300 text-sm leading-relaxed">{video.suggested_prompt}</p>
                    </div>
                  )}

                  {/* Content format + hashtags */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {video.content_format && (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#ffffff11', color: '#ccc', border: '1px solid #ffffff22' }}>
                        🎬 {video.content_format}
                      </span>
                    )}
                    {video.hashtags && video.hashtags.slice(0, 5).map((tag, i) => (
                      <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#a78bfa22', color: '#a78bfa', border: '1px solid #a78bfa44' }}>
                        #{tag.replace('#', '')}
                      </span>
                    ))}
                  </div>

                </div>
              </div>
            )}

            {/* CTA buttons */}
            <div className="space-y-3 pt-1">
              <button
                onClick={() => { window.history.pushState({}, '', '/create-studio'); window.dispatchEvent(new PopStateEvent('popstate')); }}
                className="w-full py-4 rounded-lg font-bold text-base hover:opacity-90 transition-opacity"
                style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}
              >
                🎬 Build This Video with Blaze — Start Free
              </button>
              <button
                onClick={() => {
                  onClose();
                  window.history.pushState({}, '', '/create-studio');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="w-full py-3 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#1a1a2e', color: '#00D4FF', border: '1px solid #00D4FF44' }}
              >
                🎬 Build a Video Like This in Studio →
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default function WatchPage() {
  const [loading, setLoading] = useState(true);
  const [trendingVideos, setTrendingVideos] = useState<VideoData[]>([]);
  const [tiktokVideos, setTiktokVideos] = useState<VideoData[]>([]);
  const [youtubeVideos, setYoutubeVideos] = useState<VideoData[]>([]);
  const [comedyVideos, setComedyVideos] = useState<VideoData[]>([]);
  const [viralVideos, setViralVideos] = useState<VideoData[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);

  useEffect(() => { fetchVideos(); }, []);

  const fetchVideos = async () => {
    try {
      const { data: allTopics } = await supabase
        .from('vie_topics')
        .select('topic_name, virality_score, momentum, comedy_angle, roast_prompt, why_trending, search_volume, suggested_prompt, hashtags, content_format, category');

      const topicsMap: Record<string, any> = {};
      if (allTopics) allTopics.forEach(t => { topicsMap[t.topic_name] = t; });

      const enrich = (videos: any[]) =>
        (videos || []).map(v => ({
          ...v,
          virality_score: topicsMap[v.topic_name]?.virality_score,
          momentum: topicsMap[v.topic_name]?.momentum,
          comedy_angle: topicsMap[v.topic_name]?.comedy_angle,
          roast_prompt: topicsMap[v.topic_name]?.roast_prompt,
          why_trending: topicsMap[v.topic_name]?.why_trending,
          search_volume: topicsMap[v.topic_name]?.search_volume,
          suggested_prompt: topicsMap[v.topic_name]?.suggested_prompt,
          hashtags: topicsMap[v.topic_name]?.hashtags,
          content_format: topicsMap[v.topic_name]?.content_format,
          category: topicsMap[v.topic_name]?.category,
        }));

      const [tiktokRes, youtubeRes] = await Promise.all([
        supabase
          .from('vie_source_videos')
          .select('id, topic_name, title, channel_title, thumbnail_url, embed_url, url, view_count, platform')
          .eq('platform', 'tiktok')
          .gt('view_count', 0)
          .order('view_count', { ascending: false })
          .limit(12),
        supabase
          .from('vie_source_videos')
          .select('id, topic_name, title, channel_title, thumbnail_url, embed_url, url, view_count, platform')
          .eq('platform', 'youtube')
          .gt('view_count', 1000)
          .order('view_count', { ascending: false })
          .limit(12),
      ]);

      const tiktokEnriched = enrich(tiktokRes.data || []);
      const youtubeEnriched = enrich(youtubeRes.data || []);

      setTiktokVideos(tiktokEnriched);
      setYoutubeVideos(youtubeEnriched);

      const tiktokTop4 = tiktokEnriched.slice(0, 4);
      const youtubeTop4 = youtubeEnriched.slice(0, 4);
      const interleaved: VideoData[] = [];
      for (let i = 0; i < 4; i++) {
        if (tiktokTop4[i]) interleaved.push(tiktokTop4[i]);
        if (youtubeTop4[i]) interleaved.push(youtubeTop4[i]);
      }
      setTrendingVideos(interleaved);

      const shownIds = new Set(interleaved.map(v => v.id));
      const allEnriched = [...tiktokEnriched, ...youtubeEnriched];
      const viral = allEnriched
        .filter(v => !shownIds.has(v.id) && v.virality_score)
        .sort((a, b) => (b.virality_score || 0) - (a.virality_score || 0))
        .slice(0, 8);
      setViralVideos(viral);

      const viralIds = new Set(viral.map(v => v.id));
      const comedy = allEnriched.filter(v => {
        if (shownIds.has(v.id) || viralIds.has(v.id)) return false;
        const t = v.topic_name?.toLowerCase() || '';
        return t.includes('comedy') || t.includes('corporate') || t.includes('meeting') || t.includes('office') || t.includes('humor') || t.includes('funny') || t.includes('prank') || t.includes('fail');
      }).slice(0, 8);
      setComedyVideos(comedy);

    } catch (err) {
      console.error('Error fetching videos:', err);
    } finally {
      setLoading(false);
    }
  };

  const LoadingSkeleton = () => (
    <div style={{ display: 'flex', gap: '16px', overflowX: 'auto', paddingBottom: '16px' }}>
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="flex-shrink-0 animate-pulse" style={{ minWidth: '200px', height: '220px', borderRadius: '8px', backgroundColor: '#1a1a2e' }} />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen" style={{ background: '#06080F' }}>
      <style>{styles}</style>
      <div className="relative w-full h-[500px]" style={{ backgroundImage: 'url(https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/vvt_netflix_hero.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 0%, transparent 50%, rgba(10, 10, 26, 0.8) 80%, rgba(10, 10, 26, 1) 100%)' }} />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-4 drop-shadow-lg">Why Did This Go Viral?</h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-2xl drop-shadow-md">Understand the formula behind every viral hit</p>
          <button className="px-8 py-4 rounded-lg font-bold text-lg hover:opacity-90 transition-opacity shadow-lg" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>Start Watching</button>
        </div>
      </div>

      <div className="px-8 md:px-12 lg:px-20 py-12 space-y-12">

        {tiktokVideos.length > 0 && (
          <div className="rounded-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1a0a2e 0%, #0d0d1a 100%)', border: '1px solid #ff004433', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 0 }} />
            <div style={{ position: 'relative', zIndex: 1 }} className="p-6">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2"><span style={{ color: '#ff0044' }}>TikTok</span> — Trending Now</h2>
              <p className="text-gray-400 text-sm mb-6">Where creators are making money right now</p>
              {loading ? <LoadingSkeleton /> : <ScrollableRow>{tiktokVideos.map(v => <VideoCard key={`tiktok-${v.id}`} video={v} onClick={() => setSelectedVideo(v)} index={tiktokVideos.indexOf(v)} />)}</ScrollableRow>}
            </div>
          </div>
        )}

        {trendingVideos.length > 0 && (
          <div className="trending-row-bg" style={{ position: 'relative', padding: '24px', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 0 }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">🔥 Trending Right Now</h2>
              <p className="text-gray-400 text-sm mb-6">Top creators from every platform, right now</p>
              {loading ? <LoadingSkeleton /> : <ScrollableRow>{trendingVideos.map(v => <VideoCard key={`trending-${v.id}`} video={v} onClick={() => setSelectedVideo(v)} index={trendingVideos.indexOf(v)} />)}</ScrollableRow>}
            </div>
          </div>
        )}

        {youtubeVideos.length > 0 && (
          <div className="p-6 rounded-xl" style={{ backgroundColor: '#0B1020', border: '1px solid #ff000022' }}>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2"><span style={{ color: '#ff0000' }}>YouTube</span> — Viral Picks</h2>
            <p className="text-gray-400 text-sm mb-6">Top performing videos across trending topics</p>
            {loading ? <LoadingSkeleton /> : <ScrollableRow>{youtubeVideos.map(v => <VideoCard key={`youtube-${v.id}`} video={v} onClick={() => setSelectedVideo(v)} index={youtubeVideos.indexOf(v)} />)}</ScrollableRow>}
          </div>
        )}

        {viralVideos.length > 0 && (
          <div className="p-6 rounded-xl" style={{ backgroundColor: '#0B1020', border: '1px solid #00e5ff22' }}>
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">🎯 Most Viral This Week</h2>
            <p className="text-gray-400 text-sm mb-6">Ranked by VIE virality score — the highest-opportunity content right now</p>
            {loading ? <LoadingSkeleton /> : <ScrollableRow>{viralVideos.map(v => <VideoCard key={`viral-${v.id}`} video={v} onClick={() => setSelectedVideo(v)} index={viralVideos.indexOf(v)} />)}</ScrollableRow>}
          </div>
        )}

        {comedyVideos.length > 0 && (
          <div className="rounded-xl overflow-hidden" style={{ backgroundImage: 'url(https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/vvt_comedy_row_bg.jpg)', backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 0 }} />
            <div style={{ position: 'relative', zIndex: 1 }} className="p-6">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">😂 Trending Comedy</h2>
              {loading ? <LoadingSkeleton /> : <ScrollableRow>{comedyVideos.map(v => <VideoCard key={`comedy-${v.id}`} video={v} onClick={() => setSelectedVideo(v)} index={comedyVideos.indexOf(v)} />)}</ScrollableRow>}
            </div>
          </div>
        )}

      </div>
      <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
    </div>
  );
}
