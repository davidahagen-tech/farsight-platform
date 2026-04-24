import { useState, useEffect } from 'react';
import { X, Flame, ArrowRight, ChevronRight, Copy, Check } from 'lucide-react';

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
  topic_name: string;
  virality_score: number;
  comedy_angle: string;
  why_trending: string;
  suggested_prompt: string;
  hashtags: string[];
  category: string;
  comedy_style: string;
  platform: string;
  trajectory: string;
  videos?: VideoObject[];
}

interface VideoPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic: TrendingTopic;
  allTopics?: TrendingTopic[];
  onNavigateToBuild?: (topic: TrendingTopic) => void;
}

function formatHashtag(tag: string): string {
  return tag.startsWith('#') ? tag.slice(1) : tag;
}

function getViralityColor(score: number) {
  if (score >= 80) {
    return 'from-green-500 to-emerald-600';
  } else if (score >= 50) {
    return 'from-amber-500 to-orange-600';
  } else {
    return 'from-red-500 to-pink-600';
  }
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

export default function VideoPlayerModal({
  isOpen,
  onClose,
  topic,
  allTopics = [],
  onNavigateToBuild
}: VideoPlayerModalProps) {
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0);
  const [currentTopic, setCurrentTopic] = useState(topic);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedHashtag, setCopiedHashtag] = useState<string | null>(null);

  useEffect(() => {
    if (allTopics.length > 0) {
      const index = allTopics.findIndex(t => t.topic_name === topic.topic_name);
      if (index !== -1) {
        setCurrentTopicIndex(index);
      }
    }
    setCurrentTopic(topic);
    setCopiedPrompt(false);
    setCopiedHashtag(null);
  }, [topic, allTopics]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleWatchNext = () => {
    if (allTopics.length > 0) {
      const nextIndex = (currentTopicIndex + 1) % allTopics.length;
      setCurrentTopicIndex(nextIndex);
      setCurrentTopic(allTopics[nextIndex]);
      setCopiedPrompt(false);
      setCopiedHashtag(null);
    }
  };

  const copyToClipboard = (text: string, type: 'prompt' | 'hashtag') => {
    navigator.clipboard.writeText(text);
    if (type === 'prompt') {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    } else {
      setCopiedHashtag(text);
      setTimeout(() => setCopiedHashtag(null), 2000);
    }
  };

  const handleMakeYourOwn = () => {
    if (onNavigateToBuild) {
      onNavigateToBuild(currentTopic);
    } else {
      const params = new URLSearchParams();
      params.append('topic', currentTopic.topic_name);
      if (currentTopic.hashtags && currentTopic.hashtags.length > 0) {
        params.append('hashtags', currentTopic.hashtags.join(','));
      }
      params.append('confidence', currentTopic.virality_score.toString());
      window.history.pushState({}, '', `/build?${params.toString()}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const viralityColor = getViralityColor(currentTopic.virality_score);
  const firstVideo = currentTopic.videos?.[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm animate-fade-in"
      onClick={handleBackdropClick}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slide-up {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>

      <div className="relative w-full max-w-[600px] bg-gradient-to-br from-surface/95 to-dark/95 backdrop-blur-xl rounded-2xl border border-white/20 shadow-2xl animate-slide-up overflow-hidden max-h-[90vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-full text-white hover:bg-black/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            <div className="text-center">
              <div className="inline-flex px-3 py-1.5 rounded-full text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 mb-3">
                TREND BRIEFING
              </div>
              <h2 className="font-heading font-bold text-3xl text-white mb-3">
                {currentTopic.topic_name}
              </h2>
              <div className={`inline-flex px-4 py-2 rounded-full text-sm font-bold bg-gradient-to-r ${viralityColor} text-white shadow-lg`}>
                🔥 Virality Score: {currentTopic.virality_score}
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/40 via-pink-900/40 to-coral/40 rounded-xl p-6 border border-white/10 space-y-4">
              <div>
                <p className="text-white/60 text-xs uppercase tracking-wide mb-2">Comedy Angle</p>
                <p className="text-white text-lg italic leading-relaxed">{currentTopic.comedy_angle}</p>
              </div>

              <div>
                <p className="text-white/60 text-xs uppercase tracking-wide mb-2">Why It's Trending</p>
                <p className="text-white/90 text-sm leading-relaxed">{currentTopic.why_trending}</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/60 text-xs uppercase tracking-wide">Suggested Prompt</p>
                  <button
                    onClick={() => copyToClipboard(currentTopic.suggested_prompt, 'prompt')}
                    className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded text-xs text-white flex items-center gap-1 transition-colors"
                  >
                    {copiedPrompt ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedPrompt ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="text-white/90 text-sm leading-relaxed bg-black/30 p-3 rounded-lg border border-white/5">
                  {currentTopic.suggested_prompt}
                </p>
              </div>

              {firstVideo && (
                <div className="pt-3 border-t border-white/10">
                  <p className="text-white/60 text-xs uppercase tracking-wide mb-2">Example Performance</p>
                  <div className="flex items-center justify-between text-white/90 text-sm">
                    <div>
                      <span className="font-semibold">{formatNumber(firstVideo.view_count)}</span>
                      <span className="text-white/60 ml-1">views</span>
                    </div>
                    <div>
                      <span className="font-semibold">{formatNumber(firstVideo.like_count)}</span>
                      <span className="text-white/60 ml-1">likes</span>
                    </div>
                    {firstVideo.author_username && (
                      <div className="text-white/60">
                        @{firstVideo.author_username}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {currentTopic.hashtags && currentTopic.hashtags.length > 0 && (
              <div>
                <p className="text-white/60 text-xs uppercase tracking-wide mb-3">Trending Hashtags</p>
                <div className="flex flex-wrap gap-2">
                  {currentTopic.hashtags.slice(0, 6).map((tag, idx) => {
                    const formattedTag = `#${formatHashtag(tag)}`;
                    return (
                      <button
                        key={idx}
                        onClick={() => copyToClipboard(formattedTag, 'hashtag')}
                        className="group px-3 py-2 rounded-full text-sm bg-gradient-to-r from-coral to-pink-500 text-white border border-coral/50 font-medium hover:scale-105 transition-transform flex items-center gap-2"
                      >
                        {formattedTag}
                        {copiedHashtag === formattedTag ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white/5 rounded-lg p-3 text-center border border-white/10">
              <p className="text-white/80 text-sm">
                ⏰ Optimal posting time: <span className="font-semibold text-white">7-9 PM EST</span>
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleMakeYourOwn}
                className="w-full px-6 py-4 bg-gradient-to-r from-coral to-pink-500 text-white font-bold rounded-xl hover:scale-105 transition-transform shadow-lg hover:shadow-coral/50 flex items-center justify-center gap-2"
              >
                <Flame className="w-5 h-5" />
                MAKE YOUR OWN VERSION
                <ArrowRight className="w-5 h-5" />
              </button>

              {allTopics.length > 1 && (
                <button
                  onClick={handleWatchNext}
                  className="w-full px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 border border-white/20"
                >
                  Watch Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
