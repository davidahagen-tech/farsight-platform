import { BarChart3, Clock, Sparkles } from 'lucide-react';

export default function StatsAndTestimonials() {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 bg-dark">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-surface/40 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/30 hover:border-cyan-500/60 transition-all">
            <div className="flex items-center gap-3 mb-2">
              <BarChart3 className="w-8 h-8 text-cyan-400" />
              <h3 className="font-heading font-bold text-2xl text-white">275+</h3>
            </div>
            <p className="text-gray-300 text-sm">Trends Scanned Daily</p>
          </div>

          <div className="bg-surface/40 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/30 hover:border-cyan-500/60 transition-all">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-8 h-8 text-cyan-400" />
              <h3 className="font-heading font-bold text-2xl text-white">Every 6 Hours</h3>
            </div>
            <p className="text-gray-300 text-sm">Updated Every 6 Hours</p>
          </div>

          <div className="bg-surface/40 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/30 hover:border-cyan-500/60 transition-all">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-8 h-8 text-cyan-400" />
              <h3 className="font-heading font-bold text-2xl text-white">AI-Powered</h3>
            </div>
            <p className="text-gray-300 text-sm">AI-Powered Predictions</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-surface/60 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/20 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20 transition-all">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-lg">TH</span>
              </div>
              <div className="text-cyan-400 text-4xl leading-none">"</div>
            </div>
            <p className="text-gray-300 text-sm mb-4 italic leading-relaxed">
              I spotted the trend 3 days before it blew up. My video got 2.1M views.
            </p>
            <div className="text-cyan-400 font-semibold text-sm">
              — @TrendHunterMike
            </div>
            <div className="text-gray-500 text-xs">
              TikTok Creator
            </div>
          </div>

          <div className="bg-surface/60 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/20 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20 transition-all">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-lg">CS</span>
              </div>
              <div className="text-cyan-400 text-4xl leading-none">"</div>
            </div>
            <p className="text-gray-300 text-sm mb-4 italic leading-relaxed">
              Viral Brain replaced my entire research workflow. The predictions are scary accurate.
            </p>
            <div className="text-cyan-400 font-semibold text-sm">
              — @ContentQueenSara
            </div>
            <div className="text-gray-500 text-xs">
              YouTube Shorts
            </div>
          </div>

          <div className="bg-surface/60 backdrop-blur-sm rounded-xl p-6 border border-cyan-500/20 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20 transition-all">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <span className="text-white font-bold text-lg">CK</span>
              </div>
              <div className="text-cyan-400 text-4xl leading-none">"</div>
            </div>
            <p className="text-gray-300 text-sm mb-4 italic leading-relaxed">
              Went from 500 to 50K followers in one month using Viral Brain predictions.
            </p>
            <div className="text-cyan-400 font-semibold text-sm">
              — @ComedyKingJax
            </div>
            <div className="text-gray-500 text-xs">
              Instagram Reels
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
