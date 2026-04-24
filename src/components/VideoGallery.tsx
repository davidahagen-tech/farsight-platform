import { Play, X, Loader2, Eye, User } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useState, useEffect, useRef } from 'react';

interface Video {
  title: string;
  animation: any;
  url: string;
  poster: string;
  teaser: string;
  borderColor?: string;
  badge?: string;
  badgeColor?: string;
  views: string;
  creator: string;
}

export default function VideoGallery() {
  const header = useScrollAnimation();
  const video0 = useScrollAnimation(50);
  const video1 = useScrollAnimation(100);
  const video2 = useScrollAnimation(150);
  const video3 = useScrollAnimation(175);
  const video4 = useScrollAnimation(200);
  const video5 = useScrollAnimation(250);
  const video6 = useScrollAnimation(300);
  const video7 = useScrollAnimation(350);
  const video8 = useScrollAnimation(400);
  const video9 = useScrollAnimation(450);
  const video10 = useScrollAnimation(500);
  const video11 = useScrollAnimation(550);

  const [activeVideo, setActiveVideo] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const videos = [
    {
      title: "Bob's Lawn",
      animation: video0,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/Kling30_MultiShot_RBC_Final.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-Kling30_MultiShot_RBC_Final.jpg',
      teaser: "BOB'S LAWN LOOKS LIKE IT GAVE UP ON LIFE…",
      borderColor: '#FFB800',
      views: '45.2K',
      creator: '@RoastKing_42'
    },
    {
      title: '50K Followers',
      animation: video1,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-1-followers.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-1-followers.jpg',
      teaser: 'SHE HAS 50K FOLLOWERS AND 47K ARE BOTS',
      views: '89.7K',
      creator: '@ComedyQueen'
    },
    {
      title: 'Avocado Toast Karen',
      animation: video2,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-2-avocado.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-2-avocado.jpg',
      teaser: 'SHE SAID THE AVOCADO HAS TOO MUCH...',
      views: '23.8K',
      creator: '@ViralVince'
    },
    {
      title: 'The Talking Husband',
      animation: video4,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-4-talking.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-4-talking.jpg',
      teaser: "SHE WON'T STOP TALKING HIS FACE...",
      views: '67.4K',
      creator: '@TrendSlayer'
    },
    {
      title: 'The Lazy Dad',
      animation: video5,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-5-lazydad.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-5-lazydad.jpg',
      teaser: "DAD IS SO LAZY HIS KID THINKS HE'S...",
      views: '12.4K',
      creator: '@FunnyBones_99'
    },
    {
      title: "Bob's Lawn 2",
      animation: video6,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/Kling30_MultiShot_RBC_Final.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-Kling30_MultiShot_RBC_Final.jpg',
      teaser: "THIS GUY'S GRASS IS FAKER THAN...",
      views: '34.1K',
      creator: '@RoastMaster_X'
    },
    {
      title: 'Followers 2',
      animation: video7,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-1-followers.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-1-followers.jpg',
      teaser: 'HER ENGAGEMENT RATE IS LOWER THAN...',
      views: '56.9K',
      creator: '@LOLCreator'
    },
    {
      title: 'Avocado 2',
      animation: video8,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-2-avocado.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-2-avocado.jpg',
      teaser: 'SHE COMPLAINED THE TOAST WAS TOO...',
      views: '19.3K',
      creator: '@BurnNotice_TV'
    },
    {
      title: 'Talking 2',
      animation: video9,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-4-talking.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-4-talking.jpg',
      teaser: "HE HASN'T SPOKEN IN 3 HOURS BECAUSE...",
      views: '41.2K',
      creator: '@RoastKing_42'
    },
    {
      title: 'Lazy 2',
      animation: video10,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-5-lazydad.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-5-lazydad.jpg',
      teaser: 'THIS DAD THINKS PARENTING MEANS...',
      views: '28.7K',
      creator: '@ViralVince'
    },
    {
      title: 'Bob 3',
      animation: video11,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/Kling30_MultiShot_RBC_Final.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-Kling30_MultiShot_RBC_Final.jpg',
      teaser: 'HIS YARD LOOKS LIKE A CEMETERY FOR...',
      views: '73.5K',
      creator: '@TrendSlayer'
    },
    {
      title: 'More Content',
      animation: video3,
      url: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/video-2-avocado.mp4',
      poster: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/thumb-video-2-avocado.jpg',
      teaser: 'THE BRUNCH MENU WAS SO BASIC IT...',
      views: '15.8K',
      creator: '@FunnyBones_99'
    },
  ];

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    let animationFrameId: number;
    let scrollPosition = 0;

    const scroll = () => {
      if (!isPaused && scrollContainer) {
        scrollPosition += 0.5;

        if (scrollPosition >= scrollContainer.scrollWidth / 2) {
          scrollPosition = 0;
        }

        scrollContainer.scrollLeft = scrollPosition;
      }
      animationFrameId = requestAnimationFrame(scroll);
    };

    animationFrameId = requestAnimationFrame(scroll);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPaused]);

  const handlePlayClick = (index: number) => {
    setActiveVideo(index);
    setIsLoading(true);
  };

  const handleCloseModal = () => {
    setActiveVideo(null);
    setIsLoading(false);
  };

  const handleVideoLoad = () => {
    setIsLoading(false);
  };

  return (
    <section id="gallery" className="py-12 px-4 sm:px-6 lg:px-8 bg-surface/30">
      <div className="max-w-7xl mx-auto">
        <div ref={header.ref as any} className={`fade-in-up ${header.isVisible ? 'visible' : ''} text-center mb-12`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 mb-6">
            <span className="text-xs font-semibold tracking-wider">CREATOR VIDEOS</span>
          </div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl">
            From Our Creator Community
          </h2>
        </div>

        <div
          ref={scrollContainerRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide"
          style={{ scrollBehavior: 'auto' }}
        >
          {[...videos, ...videos].map((video, index) => (
            <div
              key={index}
              onClick={() => handlePlayClick(index % videos.length)}
              className="group relative flex-shrink-0 w-[160px] sm:w-[200px] md:w-[240px] h-[280px] sm:h-[340px] md:h-[400px] rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer"
              style={{
                borderColor: video.borderColor || 'rgba(255, 255, 255, 0.1)',
                boxShadow: video.borderColor ? `0 0 20px ${video.borderColor}40` : 'none'
              }}
            >
              <video
                src={video.url}
                poster={video.poster}
                preload="metadata"
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black"></div>

              {video.badge && (
                <div
                  className="absolute top-3 right-3 px-2 py-1 rounded-md text-[10px] font-bold tracking-wider z-10"
                  style={{
                    backgroundColor: `${video.badgeColor}20`,
                    border: `1.5px solid ${video.badgeColor}`,
                    color: video.badgeColor,
                    boxShadow: `0 0 12px ${video.badgeColor}60`
                  }}
                >
                  {video.badge}
                </div>
              )}

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="text-white fill-white" size={24} />
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                <p className="font-bold text-white text-sm md:text-base uppercase leading-tight tracking-wide mb-2">
                  {video.teaser}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-300 mt-2">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    {video.views} views
                  </span>
                  <span className="text-coral font-semibold">
                    {video.creator}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-400 text-sm mt-8">
          Every video made in under 60 seconds · Share to TikTok, Reels & Shorts
        </p>
      </div>

      {activeVideo !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          onClick={handleCloseModal}
        >
          <div
            className="relative w-full max-w-4xl aspect-video bg-black rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X className="text-white" size={24} />
            </button>

            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Loader2 className="text-coral animate-spin" size={48} />
              </div>
            )}

            <video
              src={videos[activeVideo].url}
              controls
              autoPlay
              playsInline
              onLoadedData={handleVideoLoad}
              className="w-full h-full"
              preload="metadata"
            />
          </div>
        </div>
      )}
    </section>
  );
}
