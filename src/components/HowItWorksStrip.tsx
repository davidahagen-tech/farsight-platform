export default function HowItWorksStrip() {
  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const steps = [
    {
      number: '01',
      label: 'PREDICT',
      title: 'Predict',
      image: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/ecoystem_predict.png',
      body: 'The VIE™ scans 275+ trends every 6 hours across 8 viral dimensions — scoring every topic by earning potential and emotional trigger. You see exactly which windows are worth $10,000–$50,000 before anyone else knows they exist.',
      cta: 'See What\'s Trending →',
      path: '/predict',
      highlight: false,
      color: '#00D4FF',
    },
    {
      number: '02',
      label: 'ANALYZE',
      title: 'Analyze',
      image: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/ecosystem_create.png',
      body: 'Claude AI delivers a complete opportunity brief — exact emotional trigger driving shares, content angle that captures the most money, optimal format for your platform, and competitive density assessment.',
      cta: 'See How It Works →',
      path: '/predict',
      highlight: true,
      color: '#00D4FF',
    },
    {
      number: '03',
      label: 'CREATE',
      title: 'Create',
      image: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/ecosystem_create.png',
      body: 'One session. AI handles everything — trend analysis, script, model selection, video generation, and a complete launch strategy with captions, posting times, and hashtag stack. You post. The money follows.',
      cta: 'Start Creating Free →',
      path: '/create',
      highlight: false,
      color: '#9B1DFF',
    },
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8" style={{ background: 'rgba(11,16,32,0.6)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-cyan-300 mb-5">
            How It Works
          </div>
          <h2 className="font-bold text-3xl md:text-4xl text-white mb-3 tracking-tight">
            From Trend to Income — In One Flow
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Three steps. One session. The only engine built to turn viral intelligence into creator income.
          </p>
        </div>

        {/* 3-node grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          {steps.map((step) => (
            <div
              key={step.label}
              className="rounded-2xl border backdrop-blur-xl flex flex-col overflow-hidden transition-all hover:-translate-y-1"
              style={{
                background: step.highlight
                  ? 'linear-gradient(135deg,rgba(0,212,255,0.08) 0%,rgba(155,29,255,0.06) 100%)'
                  : 'rgba(255,255,255,0.05)',
                border: step.highlight
                  ? '1px solid rgba(0,212,255,0.3)'
                  : '1px solid rgba(255,255,255,0.10)',
                boxShadow: step.highlight
                  ? '0 0 40px rgba(0,212,255,0.08)'
                  : '0 0 0 1px rgba(255,255,255,0.03),0 20px 80px rgba(0,0,0,0.35)',
              }}
            >
              {/* Image */}
              <div className="flex justify-center pt-8 pb-2">
                <div className="relative">
                  <img
                    src={step.image}
                    alt={step.title}
                    className="w-20 h-20 rounded-full object-cover"
                    style={{ boxShadow: `0 0 20px ${step.color}40` }}
                  />
                  {/* Step number badge */}
                  <div
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold"
                    style={{
                      background: `linear-gradient(135deg,${step.color},${step.color === '#00D4FF' ? '#9B1DFF' : '#00D4FF'})`,
                      color: '#06080F',
                    }}
                  >
                    {step.number}
                  </div>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow text-center">
                {/* Label */}
                <p className="text-xs font-semibold tracking-[0.2em] uppercase mb-2"
                  style={{ color: step.color }}>
                  {step.label}
                </p>

                {/* Title */}
                <h3 className="font-bold text-xl text-white mb-3 tracking-tight">
                  {step.title}
                </h3>

                {/* Body */}
                <p className="text-slate-400 text-sm leading-relaxed flex-grow mb-6">
                  {step.body}
                </p>

                {/* CTA */}
                <a
                  href={step.path}
                  onClick={(e) => handleNavigate(e, step.path)}
                  className="inline-flex items-center justify-center text-sm font-semibold transition-colors"
                  style={{ color: step.color }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '0.8')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                >
                  {step.cta}
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Connector line — desktop only */}
        <div className="hidden md:flex items-center justify-center gap-0 mb-10 -mt-4">
          {['PREDICT', 'ANALYZE', 'CREATE'].map((label, i) => (
            <div key={label} className="flex items-center">
              <div className="rounded-full px-4 py-1.5 text-xs font-semibold tracking-[0.15em]"
                style={{
                  background: i === 1 ? 'linear-gradient(135deg,#00D4FF,#9B1DFF)' : 'rgba(255,255,255,0.06)',
                  color: i === 1 ? '#06080F' : '#6E7891',
                  border: i === 1 ? 'none' : '1px solid rgba(255,255,255,0.1)',
                }}>
                {label}
              </div>
              {i < 2 && (
                <div className="w-16 h-px mx-1" style={{ background: 'linear-gradient(90deg,rgba(0,212,255,0.4),rgba(155,29,255,0.4))' }} />
              )}
            </div>
          ))}
        </div>

        {/* Bottom tagline */}
        <div className="text-center">
          <p className="text-slate-500 text-sm">
            The Only Engine Built to Turn Viral Intelligence Into Creator Income
          </p>
        </div>

      </div>
    </section>
  );
}