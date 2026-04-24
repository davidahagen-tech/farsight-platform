export default function ComingSoonStrip() {
  return (
    <section
      className="py-12 px-4 sm:px-6 lg:px-8"
      style={{
        background: 'rgba(11,16,32,0.6)',
        borderTop: '1px solid rgba(0,212,255,0.15)',
        borderBottom: '1px solid rgba(0,212,255,0.15)',
      }}
    >
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300 mb-4">
            Coming Soon
          </div>
          <p className="text-slate-400 text-sm">More tools to maximize your earning windows</p>
        </div>

        {/* Feature items */}
        <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-start justify-center gap-6 sm:gap-8 mb-10">
          {[
            {
              icon: '📊',
              title: 'Earnings Dashboard',
              desc: 'See exactly what the platform has earned you — per video, per trend, per window.',
            },
            {
              icon: '⚡',
              title: 'One-Click Distribution',
              desc: 'Post to TikTok, Instagram, and YouTube simultaneously from one session.',
            },
            {
              icon: '📈',
              title: 'Performance Tracking',
              desc: 'Watch your views, engagement, and earnings compound in real time.',
            },
            {
              icon: '🤝',
              title: 'Brand Deal Marketplace',
              desc: 'Brands in your niche. Match. Apply. Get paid. BrandDeals™ coming soon.',
            },
          ].map(item => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-5 py-4 max-w-[260px]"
              style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.03)' }}
            >
              <span className="text-xl flex-shrink-0 mt-0.5">{item.icon}</span>
              <div>
                <p className="font-semibold text-white text-sm mb-1">{item.title}</p>
                <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer line */}
        <p className="text-center text-slate-500 text-sm">
          Farsight members get early access to every new feature.{' '}
          <button
            onClick={() => {
              window.history.pushState({}, '', '/pricing');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className="transition-colors"
            style={{ color: '#00D4FF' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#6EE7FF')}
            onMouseLeave={e => (e.currentTarget.style.color = '#00D4FF')}
          >
            See plans →
          </button>
        </p>

      </div>
    </section>
  );
}