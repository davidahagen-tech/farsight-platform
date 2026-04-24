import { useState } from 'react';
import { Check } from 'lucide-react';

export default function PlatformPostingGuide() {
  const [activeTab, setActiveTab] = useState<'tiktok' | 'youtube' | 'instagram' | 'facebook'>('tiktok');

  const platformData = {
    tiktok: {
      name: 'TikTok',
      color: 'text-white',
      bgColor: 'bg-black',
      borderColor: 'border-white/30',
      hoverColor: 'hover:border-white',
      times: "6–10am, 7–9pm your audience's timezone. Tuesday, Thursday, Friday peak."
    },
    youtube: {
      name: 'YouTube Shorts',
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/30',
      hoverColor: 'hover:border-red-500',
      times: '12–3pm, 8–11pm. Thursday, Friday, Saturday peak.'
    },
    instagram: {
      name: 'Instagram Reels',
      color: 'text-pink-500',
      bgColor: 'bg-gradient-to-br from-purple-500/10 to-pink-500/10',
      borderColor: 'border-pink-500/30',
      hoverColor: 'hover:border-pink-500',
      times: '6–9am, 11am–1pm, 7–9pm. Monday, Wednesday, Friday peak.'
    },
    facebook: {
      name: 'Facebook Reels',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      hoverColor: 'hover:border-blue-500',
      times: '1–4pm, 7–9pm. Wednesday, Thursday peak.'
    }
  };

  const currentPlatform = platformData[activeTab];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-dark to-surface/20">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-white">
          We Show You Exactly How to Post — On Every Platform
        </h2>
        <p className="text-gray-400 text-center mb-12 max-w-3xl mx-auto">
          Viral Brain doesn't just tell you what to post. We hand you the complete playbook.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <button
            onClick={() => setActiveTab('tiktok')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'tiktok'
                ? 'bg-black text-white border-2 border-white'
                : 'bg-black/30 text-gray-400 border-2 border-white/20 hover:border-white/50'
            }`}
          >
            TikTok
          </button>
          <button
            onClick={() => setActiveTab('youtube')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'youtube'
                ? 'bg-red-500 text-white border-2 border-red-500'
                : 'bg-red-500/20 text-gray-400 border-2 border-red-500/30 hover:border-red-500/60'
            }`}
          >
            YouTube Shorts
          </button>
          <button
            onClick={() => setActiveTab('instagram')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'instagram'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-2 border-pink-500'
                : 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-gray-400 border-2 border-pink-500/30 hover:border-pink-500/60'
            }`}
          >
            Instagram Reels
          </button>
          <button
            onClick={() => setActiveTab('facebook')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'facebook'
                ? 'bg-blue-500 text-white border-2 border-blue-500'
                : 'bg-blue-500/20 text-gray-400 border-2 border-blue-500/30 hover:border-blue-500/60'
            }`}
          >
            Facebook Reels
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-surface/60 to-surface/30 rounded-2xl p-6 border border-white/10">
            <h3 className={`text-xl font-bold mb-6 ${currentPlatform.color}`}>
              How to Post
            </h3>
            <ol className="space-y-3 text-gray-300">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold min-w-[28px]">1.</span>
                <span>Open app, tap + to create</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold min-w-[28px]">2.</span>
                <span>Upload your Viral Brain Studio video</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold min-w-[28px]">3.</span>
                <span>Paste your VB-generated caption</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold min-w-[28px]">4.</span>
                <span>Add your VB-generated hashtags</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold min-w-[28px]">5.</span>
                <span>Set posting time from VB Optimal Timing Engine</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold min-w-[28px]">6.</span>
                <span>Hit publish</span>
              </li>
            </ol>
          </div>

          <div className="bg-gradient-to-br from-surface/60 to-surface/30 rounded-2xl p-6 border border-white/10">
            <h3 className={`text-xl font-bold mb-6 ${currentPlatform.color}`}>
              Optimal Posting Times
            </h3>
            <p className="text-gray-300 leading-relaxed">
              {currentPlatform.times}
            </p>
          </div>

          <div className="bg-gradient-to-br from-surface/60 to-surface/30 rounded-2xl p-6 border border-white/10">
            <h3 className={`text-xl font-bold mb-6 ${currentPlatform.color}`}>
              VB Gives You
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">Ready-to-paste caption</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">15–30 platform-optimized hashtags</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">Trending audio recommendations</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">Optimal posting schedule</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">Thumbnail text suggestion</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">First-comment engagement hook</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="bg-gradient-to-br from-cyan-950/30 to-blue-950/30 backdrop-blur-sm rounded-2xl p-8 border-2 border-cyan-500/40">
          <p className="text-center text-gray-200 text-lg leading-relaxed">
            Every piece of content you post with Viral Brain comes fully loaded — caption, hashtags, timing, thumbnail, and hook. You just copy, paste, and publish.
          </p>
        </div>
      </div>
    </section>
  );
}
