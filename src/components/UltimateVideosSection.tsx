export default function UltimateVideosSection() {
  const handleNavigate = () => {
    window.history.pushState({}, '', '/pricing');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8" style={{ background: '#06080F' }}>
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-violet-300 mb-5">
            Farsight Studio™ Supreme
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Movie-Quality Videos. Viral Results.
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-8">
            Farsight Studio™ generates cinematic-quality content engineered to command $40,000 brand deals.
          </p>
        </div>

        {/* Two-column layout */}
        <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden"
          style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.03),0 20px_80px rgba(0,0,0,0.35)' }}>
          <div className="flex flex-col md:flex-row">

            {/* Image */}
            <div className="md:w-1/2">
              <img
                src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/studio_model_tiers.jpg"
                alt="Farsight Studio Tiers"
                className="w-full h-full object-cover"
                style={{ minHeight: '320px' }}
              />
            </div>

            {/* Content */}
            <div className="md:w-1/2 p-8 md:p-10 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-3" style={{ color: '#9B1DFF' }}>
                Studio / Unlimited+ Plans
              </p>
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-4 tracking-tight">
                The videos that command $40,000 brand deals.
              </h3>
              <p className="text-slate-300 mb-8 leading-relaxed text-sm">
                Ultimate Videos use cinematic AI — Kling 3.0, Hailuo 2.3 Pro, and Veo 3.1 — to produce
                professional-grade content with synchronized audio, dramatic editing, and viral-optimized
                pacing. Included in Studio and Unlimited+ tiers.
              </p>

              <div className="space-y-4 mb-10">
                {[
                  { icon: '✨', text: 'Cinematic AI generation — Kling 3.0, Hailuo 2.3 Pro, Veo 3.1' },
                  { icon: '🎵', text: 'Synchronized audio and dramatic pacing built in' },
                  { icon: '📱', text: 'Platform-optimized formats for TikTok, Reels, and Shorts' },
                  { icon: '🔥', text: 'Viral structure engineered into every frame' },
                ].map(item => (
                  <div key={item.text} className="flex items-start gap-3">
                    <span className="text-lg flex-shrink-0 mt-0.5">{item.icon}</span>
                    <span className="text-slate-300 text-sm leading-relaxed">{item.text}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleNavigate}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-sm text-[#06080F] transition hover:scale-[1.02] self-start"
                style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}
              >
                Upgrade to Studio →
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}