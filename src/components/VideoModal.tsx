import { X, Lock, Film, Heart, Timer, Share2, Maximize } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

interface VideoAnalysis {
  surprise: number;
  emotion: number;
  hookSpeed: number;
  shareability: number;
  formatFit: number;
  whyItWorked: string;
  replicationBlueprint: string;
  trendWindow: string;
  trendDetail: string;
  hashtags: string[];
  bestPostingTime: string;
  competitorCount: number;
}

interface Video {
  id: number;
  title: string;
  views: string;
  platform: string;
  category: string;
  viralScore: number;
  videoEmbedUrl: string;
  analysis: VideoAnalysis;
}

interface VideoModalProps {
  video: Video;
  onClose: () => void;
}

export default function VideoModal({ video, onClose }: VideoModalProps) {
  const [isAnalysisUnlocked, setIsAnalysisUnlocked] = useState(false);
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(true);

  useEffect(() => {
    const checkSubscription = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        console.log('VideoModal - Session check:', {
          hasSession: !!session,
          sessionError,
          userId: session?.user?.id
        });

        if (!session || sessionError) {
          console.log('VideoModal - No active session, showing locked view');
          setIsAnalysisUnlocked(false);
          setIsCheckingSubscription(false);
          return;
        }

        console.log('VideoModal - Calling check-subscription edge function...');

        try {
          const response = await fetch(
            'https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/check-subscription',
            {
              headers: {
                'Authorization': `Bearer ${session.access_token}`,
                'Content-Type': 'application/json',
              },
            }
          );

          console.log('VideoModal - Edge function response status:', response.status);

          const data = await response.json();
          console.log('VideoModal - Edge function response data:', data);

          if (response.ok && data.hasActiveSubscription) {
            console.log('VideoModal - User has active subscription via edge function');
            setIsAnalysisUnlocked(true);
            setIsCheckingSubscription(false);
            return;
          }

          if (response.status === 401 || !response.ok) {
            console.log('VideoModal - Edge function failed, falling back to direct database check');
          }
        } catch (edgeFunctionError) {
          console.error('VideoModal - Edge function error, falling back to direct database check:', edgeFunctionError);
        }

        console.log('VideoModal - Checking subscription directly from database...');
        const { data: subscriptions, error: subError } = await supabase
          .from('user_subscriptions')
          .select('*')
          .eq('user_id', session.user.id)
          .in('status', ['active', 'trialing'])
          .order('created_at', { ascending: false })
          .limit(1);

        console.log('VideoModal - Database subscription check:', {
          hasSubscription: !!subscriptions && subscriptions.length > 0,
          subscription: subscriptions?.[0],
          error: subError
        });

        if (subError) {
          console.error('VideoModal - Database error:', subError);
          setIsAnalysisUnlocked(false);
        } else {
          const hasActive = subscriptions && subscriptions.length > 0;
          console.log('VideoModal - Final decision:', hasActive ? 'UNLOCKED' : 'LOCKED');
          setIsAnalysisUnlocked(hasActive);
        }
      } catch (error) {
        console.error('VideoModal - Unexpected error checking subscription:', error);
        setIsAnalysisUnlocked(false);
      } finally {
        setIsCheckingSubscription(false);
      }
    };

    checkSubscription();
  }, []);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com')) {
      const separator = url.includes('?') ? '&' : '?';
      return `${url}${separator}autoplay=1`;
    }
    return url;
  };

  const getTrendStyle = (window: string) => {
    switch (window) {
      case 'RISING':
        return 'bg-green-600/20 text-green-400 border-green-500/50';
      case 'PEAK':
        return 'bg-amber-600/20 text-amber-400 border-amber-500/50';
      case 'DECLINING':
        return 'bg-red-600/20 text-red-400 border-red-500/50';
      case 'EVERGREEN':
        return 'bg-blue-600/20 text-blue-400 border-blue-500/50';
      default:
        return 'bg-gray-600/20 text-gray-400 border-gray-500/50';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.92)' }}
      onClick={handleOverlayClick}
    >
      <div className="relative w-full max-w-[900px] bg-[#0a0a0a] rounded-2xl overflow-y-auto max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center text-white hover:text-[#D4A843] transition-colors"
          aria-label="Close modal"
        >
          <X className="w-8 h-8" />
        </button>

        <div className="p-6">
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: video.platform === 'TikTok' ? '400px' : '100%',
              margin: video.platform === 'TikTok' ? '0 auto' : '0',
              paddingBottom: video.platform === 'TikTok' ? '0' : '56.25%',
              height: video.platform === 'TikTok' ? '580px' : '0',
              overflow: 'hidden',
              borderRadius: '12px',
              backgroundColor: '#000',
              marginBottom: '12px'
            }}
          >
            <iframe
              src={getEmbedUrl(video.videoEmbedUrl)}
              style={{
                position: video.platform === 'TikTok' ? 'relative' : 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: video.platform === 'TikTok' ? '580px' : '100%',
                border: 'none'
              }}
              allow="autoplay; encrypted-media"
              allowFullScreen
              title={video.title}
            />
          </div>

          <div className="mb-4" style={{ paddingTop: '12px' }}>
            <h2 className="text-white font-bold mb-1" style={{ fontSize: '18px' }}>{video.title}</h2>

            <div className="flex items-center gap-3 flex-wrap mb-2" style={{ gap: '8px' }}>
              <span className="px-3 py-1 rounded-md bg-purple-600 text-white text-sm font-bold">
                {video.platform}
              </span>
              <span className="text-gray-400 text-sm">{video.views}</span>
              <span
                className="px-3 py-1 rounded-full text-white text-sm font-bold"
                style={{
                  background: video.viralScore >= 9
                    ? 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)'
                    : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                }}
              >
                🔥{video.viralScore}
              </span>
            </div>

            <div className="flex items-center gap-2" style={{ marginBottom: '16px' }}>
              <button
                className="w-8 h-8 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:text-[#D4A843] hover:bg-[#D4A843]/10 transition-all"
                title="Copy Link"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </button>
              <button
                className="w-8 h-8 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:text-[#D4A843] hover:bg-[#D4A843]/10 transition-all"
                title="Share to X"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </button>
              <button
                className="w-8 h-8 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:text-[#D4A843] hover:bg-[#D4A843]/10 transition-all"
                title="Share to Facebook"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </button>
              <button
                className="w-8 h-8 rounded-full bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:text-[#D4A843] hover:bg-[#D4A843]/10 transition-all"
                title="Share to WhatsApp"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
              </button>
            </div>
          </div>

          <div className="border-t border-[#D4A843]/20 pt-6">
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-5 h-5 text-white" />
              <h3 className="text-white text-lg font-bold">Why It&apos;s Viral</h3>
            </div>

            {!isAnalysisUnlocked ? (
              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span>🎭</span>
                    <span className="text-white flex-1">Surprise Factor</span>
                    <span className="text-[#D4A843]">{video.analysis.surprise}/10</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span>❤️</span>
                    <span className="text-white flex-1">Emotional Trigger</span>
                    <span className="text-[#D4A843]">{video.analysis.emotion}/10</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span>⏱️</span>
                    <span className="text-white flex-1">Hook Speed</span>
                    <span className="text-[#D4A843]">{video.analysis.hookSpeed}/10</span>
                  </div>
                </div>

                <div className="relative">
                  <div className="space-y-4 overflow-hidden" style={{ maxHeight: '120px', position: 'relative' }}>
                    <div className="bg-[#111111] border-l-4 border-[#D4A843] p-4 rounded-lg">
                      <p className="text-white text-sm leading-relaxed">
                        {video.analysis.whyItWorked}
                      </p>
                    </div>
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '80px',
                      background: 'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, rgba(10, 10, 10, 0.95) 50%, rgba(10, 10, 10, 1) 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                </div>

                <div
                  className="text-center rounded-xl border p-6"
                  style={{
                    backgroundColor: 'rgba(17, 17, 17, 0.95)',
                    borderColor: 'rgba(212, 168, 67, 0.3)',
                  }}
                >
                  <Lock className="w-8 h-8 mx-auto mb-3" style={{ color: '#D4A843' }} />
                  <h4 className="text-white text-xl font-bold mb-2">
                    Unlock Full Viral Analysis
                  </h4>
                  <p className="text-gray-400 text-sm mb-6 leading-relaxed">
                    See exactly why this video went viral — emotional triggers, hook timing, shareability score, and more.
                  </p>
                  <a
                    href="/pricing"
                    onClick={(e) => {
                      e.preventDefault();
                      window.history.pushState({}, '', '/pricing');
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }}
                    className="inline-block w-full max-w-[300px] font-bold rounded-lg mb-3 hover:opacity-90 transition-opacity"
                    style={{
                      backgroundColor: '#D4A843',
                      color: '#000',
                      fontSize: '16px',
                      padding: '12px 24px',
                    }}
                  >
                    Upgrade Now
                  </a>
                  <p className="text-sm">
                    <a
                      href="/auth"
                      onClick={(e) => {
                        e.preventDefault();
                        window.history.pushState({}, '', '/auth');
                        window.dispatchEvent(new PopStateEvent('popstate'));
                      }}
                      className="text-[#D4A843] hover:text-yellow-400 transition-colors"
                    >
                      Sign in
                    </a>
                    <span className="text-gray-500"> if you already have an account</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="text-white font-semibold mb-3">Viral Attribute Breakdown</h4>

                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-300 text-sm flex items-center gap-2">
                          <span>🎭</span>
                          <span>Surprise Factor</span>
                        </span>
                        <span className="text-[#D4A843] font-semibold">{video.analysis.surprise}/10</span>
                      </div>
                      <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4A843] rounded-full"
                          style={{ width: `${(video.analysis.surprise / 10) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-300 text-sm flex items-center gap-2">
                          <span>❤️</span>
                          <span>Emotional Trigger</span>
                        </span>
                        <span className="text-[#D4A843] font-semibold">{video.analysis.emotion}/10</span>
                      </div>
                      <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4A843] rounded-full"
                          style={{ width: `${(video.analysis.emotion / 10) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-300 text-sm flex items-center gap-2">
                          <span>⏱️</span>
                          <span>Hook Speed</span>
                        </span>
                        <span className="text-[#D4A843] font-semibold">{video.analysis.hookSpeed}/10</span>
                      </div>
                      <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4A843] rounded-full"
                          style={{ width: `${(video.analysis.hookSpeed / 10) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-300 text-sm flex items-center gap-2">
                          <Share2 className="w-4 h-4" />
                          <span>Shareability</span>
                        </span>
                        <span className="text-[#D4A843] font-semibold">{video.analysis.shareability}/10</span>
                      </div>
                      <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4A843] rounded-full"
                          style={{ width: `${(video.analysis.shareability / 10) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-300 text-sm flex items-center gap-2">
                          <Maximize className="w-4 h-4" />
                          <span>Format Fit</span>
                        </span>
                        <span className="text-[#D4A843] font-semibold">{video.analysis.formatFit}/10</span>
                      </div>
                      <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#D4A843] rounded-full"
                          style={{ width: `${(video.analysis.formatFit / 10) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#111111] border-l-4 border-[#D4A843] p-4 rounded-lg">
                  <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <span>💡</span>
                    <span>Why It Worked</span>
                  </h4>
                  <p className="text-white text-sm leading-relaxed">
                    {video.analysis.whyItWorked}
                  </p>
                </div>

                <div className="bg-[#111111] border-l-4 border-[#D4A843] p-4 rounded-lg">
                  <h4 className="font-semibold mb-2 flex items-center gap-2" style={{ color: '#D4A843' }}>
                    <Film className="w-4 h-4" />
                    <span>How to Replicate This</span>
                  </h4>
                  <p className="text-white text-sm leading-relaxed">
                    {video.analysis.replicationBlueprint}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getTrendStyle(video.analysis.trendWindow)}`}>
                      {video.analysis.trendWindow}
                    </span>
                  </div>
                  <p className="text-[#9ca3af] text-sm">{video.analysis.trendDetail}</p>
                </div>

                <div>
                  <h4 className="text-white font-semibold mb-3">Creator Extras</h4>

                  <div className="mb-4">
                    <p className="text-gray-400 text-xs mb-2">Recommended Hashtags:</p>
                    <div className="flex flex-wrap gap-2">
                      {video.analysis.hashtags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-[#1a1a1a] border border-[#D4A843] rounded text-xs"
                          style={{ color: '#D4A843' }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-[#9ca3af] text-sm mb-2">
                    <strong className="text-white">Best Posting Time:</strong> {video.analysis.bestPostingTime}
                  </p>

                  <p className="text-[#9ca3af] text-sm mb-4">
                    {video.analysis.competitorCount} creators have posted their version
                  </p>

                  <a
                    href="https://roastbattleclips.com/create"
                    className="inline-block px-6 py-3 border-2 border-[#D4A843] rounded-lg font-semibold hover:bg-[#D4A843]/10 transition-all"
                    style={{ color: '#D4A843' }}
                  >
                    Claim This Trend
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
