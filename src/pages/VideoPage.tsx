import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Video } from '../types/video';
import { Download, Share2, Copy, Loader2, AlertCircle } from 'lucide-react';

interface VideoPageProps {
  videoId: string;
}

export default function VideoPage({ videoId }: VideoPageProps) {
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    loadVideo();
    const interval = setInterval(() => {
      if (video?.status === 'processing' || video?.status === 'pending') {
        loadVideo();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [videoId]);

  const loadVideo = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('id', videoId)
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('Video not found');

      setVideo(data);
      if (data.video_url) {
        setVideoUrl(data.video_url);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error loading video:', err);
      setError(err instanceof Error ? err.message : 'Failed to load video');
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    const downloadUrl = video?.audio_url || video?.video_url;
    if (!downloadUrl) return;

    try {
      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const extension = video?.audio_url ? 'mp3' : 'mp4';
      a.download = `roast-${video.subject_name.replace(/\s+/g, '-')}.${extension}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  const handleCopyLink = () => {
    const url = `${window.location.origin}/video/${videoId}`;
    navigator.clipboard.writeText(url);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleShareTwitter = () => {
    const url = `${window.location.origin}/video/${videoId}`;
    const text = `Check out this epic roast! 🔥`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
  };

  const handleShareFacebook = () => {
    const url = `${window.location.origin}/video/${videoId}`;
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
  };

  const handleUpgradeToVideo = async () => {
    if (!video) return;

    setGeneratingVideo(true);
    setError(null);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-roast`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoId: video.id,
          subject_name: video.subject_name,
          roast_style: video.roast_style,
          voice_style: video.voice_style,
          user_email: video.user_email,
          tier: 'video'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate video');
      }

      const { falRequestId } = await response.json();

      await supabase
        .from('videos')
        .update({ status: 'processing', fal_request_id: falRequestId })
        .eq('id', videoId);

      pollFalStatus(falRequestId);
    } catch (err) {
      console.error('Error upgrading to video:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate video');
      setGeneratingVideo(false);
    }
  };

  const pollFalStatus = async (falRequestId: string) => {
    const maxAttempts = 36;
    let attempts = 0;

    console.log(`Starting polling for fal.ai request_id: ${falRequestId}`);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return prev + (100 / 90);
      });
    }, 1000);

    const checkStatus = async () => {
      try {
        attempts++;

        const statusResponse = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/check-video-status`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({ request_id: falRequestId, video_id: videoId }),
          }
        );

        const statusData = await statusResponse.json();
        console.log(`Poll attempt ${attempts}/${maxAttempts} for request_id ${falRequestId}:`, statusData);

        if (statusData.status === 'COMPLETED' && statusData.videoUrl) {
          clearInterval(progressInterval);
          setProgress(100);

          setVideoUrl(statusData.videoUrl);
          setGeneratingVideo(false);

          await supabase
            .from('videos')
            .update({
              video_url: statusData.videoUrl,
              status: 'complete',
            })
            .eq('id', videoId);

          await loadVideo();
        } else if (statusData.status === 'FAILED') {
          clearInterval(progressInterval);
          console.error('Video generation failed:', statusData);
          throw new Error('Video generation failed');
        } else if (attempts < maxAttempts) {
          setTimeout(checkStatus, 5000);
        } else {
          clearInterval(progressInterval);
          console.error(`Video generation timed out after ${attempts} attempts (3 minutes)`);
          throw new Error('Video generation timed out. Please try again.');
        }
      } catch (err) {
        clearInterval(progressInterval);
        console.error('Error polling video status:', err);
        setError(err instanceof Error ? err.message : 'Failed to generate video');
        setGeneratingVideo(false);

        await supabase
          .from('videos')
          .update({ status: 'failed' })
          .eq('id', videoId);
      }
    };

    checkStatus();
  };

  const handleRetryVideo = async () => {
    setError(null);
    setProgress(0);
    await handleUpgradeToVideo();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-pink-500 animate-spin mx-auto mb-4" />
          <p className="text-white text-xl">Loading your roast...</p>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-4">Video Not Found</h1>
          <p className="text-gray-400 mb-6">{error || 'The video you are looking for does not exist.'}</p>
          <a
            href="/"
            className="inline-block bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all"
          >
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  if ((video.status === 'processing' || video.status === 'pending') && !videoUrl) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-center max-w-md">
          <Loader2 className="w-16 h-16 text-pink-500 animate-spin mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-white mb-4">Generating Your Roast</h1>
          <p className="text-gray-300 mb-2">This usually takes 1-2 minutes...</p>
          <p className="text-gray-400 text-sm">Feel free to close this tab. We'll email you when it's ready!</p>
          <div className="mt-8 bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-bold">✓</div>
                <span className="text-white">Script written</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-pink-500 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-white animate-spin" />
                </div>
                <span className="text-white">Generating audio & video</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (video.status === 'failed') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-4">Generation Failed</h1>
          <p className="text-gray-400 mb-6">Something went wrong while generating your video. Please try again.</p>
          <a
            href="/create"
            className="inline-block bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all"
          >
            Create Another Roast
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-black text-white mb-2">
              {video.tier === 'free' && video.audio_url ? 'Your Free Roast is Ready!' : video.tier === 'video' ? 'Your Video Roast is Ready!' : 'Your Roast is Ready!'}
            </h1>
            <p className="text-xl text-gray-300">
              Roasting: {video.subject_name}
            </p>
          </div>

          {video.tier === 'free' && video.audio_url && !video.video_url ? (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 mb-8">
              <div className="max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-white mb-6 text-center">Listen to Your Roast</h2>
                <div className="bg-gradient-to-br from-pink-500/20 to-purple-600/20 rounded-xl p-6 border border-pink-500/30 mb-6">
                  <audio
                    src={video.audio_url}
                    controls
                    className="w-full"
                    style={{ filter: 'invert(1) hue-rotate(180deg)' }}
                  />
                </div>
                {video.script_text && (
                  <div className="bg-black/40 rounded-xl p-6 border border-white/10">
                    <h3 className="text-lg font-bold text-white mb-3">The Script</h3>
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{video.script_text}</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl overflow-hidden border border-white/20 mb-8">
              <div className="aspect-[9/16] max-w-md mx-auto bg-black">
                {videoUrl || video.video_url ? (
                  <video
                    src={videoUrl || video.video_url}
                    controls
                    autoPlay
                    className="w-full h-full"
                    playsInline
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <p className="text-white">Video processing...</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {video.tier === 'free' && video.audio_url && !videoUrl && !video.video_url && !generatingVideo && (
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-lg rounded-2xl p-8 border-2 border-yellow-500/50 mb-8">
              <h2 className="text-3xl font-bold text-white mb-3 text-center">Love Your Roast?</h2>
              <p className="text-gray-200 text-center mb-6 text-lg">
                Turn this into a full video with AI-generated visuals synced to your voiceover
              </p>
              <button
                onClick={handleUpgradeToVideo}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-4 px-8 rounded-xl hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105 text-lg shadow-lg"
              >
                Turn This Into a Video — $4.99
              </button>
            </div>
          )}

          {generatingVideo && !error && (
            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-lg rounded-2xl p-8 border-2 border-purple-500/50 mb-8">
              <h2 className="text-2xl font-bold text-white text-center mb-4">Your video is being created!</h2>
              <p className="text-gray-200 text-center text-lg mb-6">
                This usually takes about 60-90 seconds.
              </p>

              <div className="w-full bg-gray-700/50 rounded-full h-4 mb-6 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-1000 ease-linear"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>

              <div className="text-center">
                <p className="text-white text-lg mb-2">While you wait:</p>
                <a
                  href="https://www.tiktok.com/@roastbattleclips"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-pink-400 hover:text-pink-300 font-semibold text-lg underline"
                >
                  Follow @roastbattleclips on TikTok for the funniest roasts
                </a>
              </div>
            </div>
          )}

          {error && generatingVideo && (
            <div className="bg-red-500/20 backdrop-blur-lg rounded-2xl p-8 border-2 border-red-500/50 mb-8">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-3">{error}</h2>
                <button
                  onClick={handleRetryVideo}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-3 px-8 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all"
                >
                  Retry Video Generation
                </button>
              </div>
            </div>
          )}

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-bold text-white mb-4">Share Your Roast</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {(videoUrl || video.video_url) && (
                <button
                  onClick={handleDownload}
                  className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/20"
                >
                  <Download className="w-6 h-6 text-pink-500" />
                  <span className="text-white text-sm font-semibold">Download</span>
                </button>
              )}

              <button
                onClick={handleCopyLink}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/20"
              >
                {copySuccess ? (
                  <>
                    <div className="w-6 h-6 text-green-500 flex items-center justify-center">✓</div>
                    <span className="text-green-500 text-sm font-semibold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-6 h-6 text-pink-500" />
                    <span className="text-white text-sm font-semibold">Copy Link</span>
                  </>
                )}
              </button>

              <button
                onClick={handleShareTwitter}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/20"
              >
                <Share2 className="w-6 h-6 text-pink-500" />
                <span className="text-white text-sm font-semibold">Twitter</span>
              </button>

              <button
                onClick={handleShareFacebook}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/20"
              >
                <Share2 className="w-6 h-6 text-pink-500" />
                <span className="text-white text-sm font-semibold">Facebook</span>
              </button>
            </div>
          </div>

          {video.script_text && (videoUrl || video.video_url) && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 mb-8">
              <h2 className="text-xl font-bold text-white mb-4">The Script</h2>
              <p className="text-gray-300 leading-relaxed">{video.script_text}</p>
            </div>
          )}

          <div className="text-center">
            <a
              href="/create"
              className="inline-block bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-3 px-8 rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all"
            >
              Create Another Roast
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
