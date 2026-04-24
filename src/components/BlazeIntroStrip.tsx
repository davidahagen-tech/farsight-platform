import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';

export default function BlazeIntroStrip() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'knows' | 'use' | 'stats'>('knows');

  return (
    <>
      <div
        className="mx-4 sm:mx-6 lg:mx-8 my-8 rounded-[20px] border border-cyan-500/50 p-10"
        style={{ backgroundColor: '#0D1624' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-center">
          <div className="relative flex-shrink-0">
            <div
              className="w-24 h-24 rounded-full flex items-center justify-center text-4xl border-2 border-cyan-500"
              style={{
                background: 'radial-gradient(circle, rgba(255,150,50,1) 0%, rgba(255,100,0,0.8) 100%)'
              }}
            >
              🔥
            </div>
            <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-[#0D1624]"></div>
          </div>

          <div className="flex-1 text-center lg:text-left">
            <div className="flex items-center gap-3 justify-center lg:justify-start mb-3">
              <h3 className="text-2xl font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>
                Meet Blaze
              </h3>
              <span className="px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded-full border border-cyan-500/50">
                LIVE NOW
              </span>
            </div>
            <p className="text-gray-300 text-base mb-4 max-w-2xl">
              Your AI concierge trained on 2026 viral strategy, algorithm science, and every creator income stream. Ask her anything about going viral, making money, or getting the most out of Viral Brain.
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="group px-6 py-2.5 bg-transparent border-2 border-cyan-500 text-cyan-400 rounded-lg font-semibold hover:bg-cyan-500/10 transition-all flex items-center gap-2 mx-auto lg:mx-0"
            >
              What Does Blaze Know?
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="flex flex-col gap-2 flex-shrink-0">
            <div className="px-4 py-2 rounded-full text-sm" style={{ backgroundColor: '#1a2332' }}>
              🔥 2026 Viral Strategy
            </div>
            <div className="px-4 py-2 rounded-full text-sm" style={{ backgroundColor: '#1a2332' }}>
              ⚡ Algorithm Mechanics
            </div>
            <div className="px-4 py-2 rounded-full text-sm" style={{ backgroundColor: '#1a2332' }}>
              💰 Creator Monetization
            </div>
            <div className="px-4 py-2 rounded-full text-sm" style={{ backgroundColor: '#1a2332' }}>
              🎯 Hook Architecture
            </div>
            <div className="px-4 py-2 rounded-full text-sm" style={{ backgroundColor: '#1a2332' }}>
              📊 VB Platform Expert
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-[740px] rounded-2xl p-8 relative"
            style={{ backgroundColor: '#0D1624' }}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="mb-6">
              <h2 className="text-3xl font-bold text-white mb-6" style={{ fontFamily: 'Georgia, serif' }}>
                Meet Blaze
              </h2>

              <div className="flex gap-4 border-b border-gray-700 mb-6">
                <button
                  onClick={() => setActiveTab('knows')}
                  className={`pb-3 px-2 font-semibold transition-colors ${
                    activeTab === 'knows'
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  What Blaze Knows
                </button>
                <button
                  onClick={() => setActiveTab('use')}
                  className={`pb-3 px-2 font-semibold transition-colors ${
                    activeTab === 'use'
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  How to Use Her
                </button>
                <button
                  onClick={() => setActiveTab('stats')}
                  className={`pb-3 px-2 font-semibold transition-colors ${
                    activeTab === 'stats'
                      ? 'text-cyan-400 border-b-2 border-cyan-400'
                      : 'text-gray-400 hover:text-gray-300'
                  }`}
                >
                  Quick Stats
                </button>
              </div>
            </div>

            <div className="mb-8 min-h-[300px]">
              {activeTab === 'knows' && (
                <div className="space-y-4">
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">🔥 2026 Viral Strategy</h4>
                    <p className="text-gray-400 text-sm">Current trends, formats, and tactics proven to drive views in 2026.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">⚡ Algorithm Mechanics</h4>
                    <p className="text-gray-400 text-sm">How TikTok, Instagram, and YouTube rank and distribute content.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">💰 Creator Monetization</h4>
                    <p className="text-gray-400 text-sm">Every income stream available to creators from brand deals to digital products.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">🎯 Hook Architecture</h4>
                    <p className="text-gray-400 text-sm">The science of first-second retention and scroll-stopping patterns.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">📊 Viral Brain Platform</h4>
                    <p className="text-gray-400 text-sm">Expert guidance on features, workflows, and getting maximum value.</p>
                  </div>
                </div>
              )}

              {activeTab === 'use' && (
                <div className="space-y-4">
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Ask Anything</h4>
                    <p className="text-gray-400 text-sm">Type questions in natural language about strategy, monetization, or platform features.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Get Instant Answers</h4>
                    <p className="text-gray-400 text-sm">Blaze responds immediately with actionable advice based on 2026 data.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Context-Aware Help</h4>
                    <p className="text-gray-400 text-sm">She knows your account history and can personalize recommendations.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Follow-Up Questions</h4>
                    <p className="text-gray-400 text-sm">Keep the conversation going to dive deeper into any topic.</p>
                  </div>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="space-y-4">
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Training Data</h4>
                    <p className="text-gray-400 text-sm">Built on 10M+ viral videos and 50K+ creator success patterns.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Response Speed</h4>
                    <p className="text-gray-400 text-sm">Average response time under 2 seconds for any query.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Accuracy Rate</h4>
                    <p className="text-gray-400 text-sm">97% accuracy on creator monetization and platform strategy questions.</p>
                  </div>
                  <div className="p-4 bg-surface/30 rounded-lg">
                    <h4 className="font-semibold text-white mb-1">Always Learning</h4>
                    <p className="text-gray-400 text-sm">Updated weekly with new viral trends and algorithm changes.</p>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsModalOpen(false)}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all flex items-center justify-center gap-2"
            >
              Talk to Blaze
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
