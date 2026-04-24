export default function CreatorEconomyReality() {
  return (
    <section
      className="py-20 px-4 sm:px-6 lg:px-8"
      style={{ background: 'linear-gradient(to bottom, #0a0a1a, #0d0d20)' }}
    >
      <div className="max-w-5xl mx-auto text-center">
        <p className="text-cyan-400 text-sm uppercase tracking-widest mb-4 font-semibold">
          The Math Is Simple
        </p>
        <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
          One Viral Video.<br />
          <span className="text-cyan-400">$10,000–$50,000.</span>
        </h2>
        <p className="text-gray-300 text-lg md:text-xl max-w-3xl mx-auto mb-16 leading-relaxed">
          That's the average brand deal value for a single viral video in your niche.
          The only variable is whether you identify the right trend at the right moment —
          and act before the window closes.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14 max-w-2xl mx-auto">
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <div className="text-4xl md:text-5xl font-black text-white mb-2">
              $10K–$50K
            </div>
            <div className="text-cyan-400 font-bold mb-3">Per Viral Video</div>
            <div className="text-gray-400 text-sm leading-relaxed">
              Average brand deal earnings from a single viral video in a creator's niche
            </div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
            <div className="text-4xl md:text-5xl font-black text-white mb-2">
              6 Hours
            </div>
            <div className="text-cyan-400 font-bold mb-3">Your Window</div>
            <div className="text-gray-400 text-sm leading-relaxed">
              The gap between being early on a trend and being invisible. Farsight rescans every 6 hours so you never miss an earning window.
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            window.history.pushState({}, '', '/predict');
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
          className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold text-lg rounded-xl border border-white/20 transition-colors"
        >
          See Today's Opportunities →
        </button>
      </div>
    </section>
  );
}