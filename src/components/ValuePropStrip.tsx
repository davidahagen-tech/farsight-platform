export default function ValuePropStrip() {
  return (
    <section className="py-6 px-4 sm:px-6 lg:px-8 bg-dark">
      <div className="max-w-5xl mx-auto">
        <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-xl p-6 md:p-8 border-2 border-cyan-500/60 shadow-2xl shadow-cyan-500/20">
          <div className="text-center mb-5">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-white mb-3">
              One Viral Video Can Be Worth $50,000+
            </h2>
            <p className="text-gray-300 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
              Brand deals, creator fund payouts, follower growth, merchandise sales — a single viral video can generate $10,000 to $50,000+ in revenue. The difference between a viral hit and a buried post? <span className="text-cyan-400 font-bold">Timing.</span> Viral Brain's predictive intelligence gives you the timing edge.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-dark/60 backdrop-blur-sm rounded-lg p-4 border border-cyan-500/30 text-center shadow-lg shadow-cyan-500/10">
              <div className="text-3xl mb-2">💰</div>
              <p className="text-cyan-400 font-bold text-base mb-1">$10K-$50K+</p>
              <p className="text-gray-400 text-xs">per viral video</p>
            </div>
            <div className="bg-dark/60 backdrop-blur-sm rounded-lg p-4 border border-cyan-500/30 text-center shadow-lg shadow-cyan-500/10">
              <div className="text-3xl mb-2">⏱️</div>
              <p className="text-cyan-400 font-bold text-base mb-1">6-12 hour</p>
              <p className="text-gray-400 text-xs">head start over others</p>
            </div>
            <div className="bg-dark/60 backdrop-blur-sm rounded-lg p-4 border border-cyan-500/30 text-center shadow-lg shadow-cyan-500/10">
              <div className="text-3xl mb-2">📈</div>
              <p className="text-cyan-400 font-bold text-base mb-1">10x more</p>
              <p className="text-gray-400 text-xs">algorithm distribution</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
