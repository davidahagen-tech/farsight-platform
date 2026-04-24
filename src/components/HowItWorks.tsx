import { useScrollAnimation } from '../hooks/useScrollAnimation';

export default function HowItWorks() {
  const header = useScrollAnimation();
  const card1 = useScrollAnimation(100);
  const card2 = useScrollAnimation(200);
  const card3 = useScrollAnimation(300);

  const card4 = useScrollAnimation(400);

  const steps = [
    {
      number: '01',
      icon: <div className="w-14 h-14 relative bg-cover bg-center" style={{ backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/steps-icons.png')", backgroundPosition: '0 0', backgroundSize: '400% 100%' }}></div>,
      title: 'Farsight™ Spots the Trend',
      description: 'Our AI scans TikTok, Reels, and Shorts to find what\'s hot in comedy right now',
      animation: card1,
    },
    {
      number: '02',
      icon: <div className="w-14 h-14 relative bg-cover bg-center" style={{ backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/steps-icons.png')", backgroundPosition: '33.33% 0', backgroundSize: '400% 100%' }}></div>,
      title: 'Pick Your Target',
      description: 'Choose who to roast and customize your style, voice, and intensity',
      animation: card2,
    },
    {
      number: '03',
      icon: <div className="w-14 h-14 relative bg-cover bg-center" style={{ backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/steps-icons.png')", backgroundPosition: '66.66% 0', backgroundSize: '400% 100%' }}></div>,
      title: 'Farsight Studio™ Creates Your Video',
      description: 'AI writes your script, generates professional voiceover, and produces your video',
      animation: card3,
    },
    {
      number: '04',
      icon: <div className="w-14 h-14 relative bg-cover bg-center" style={{ backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/steps-icons.png')", backgroundPosition: '100% 0', backgroundSize: '400% 100%' }}></div>,
      title: 'Share & Go Viral',
      description: 'Download your video with built-in watermark and share across all platforms',
      animation: card4,
    },
  ];

  return (
    <section id="how-it-works" className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div ref={header.ref as any} className={`fade-in-up ${header.isVisible ? 'visible' : ''} text-center mb-6`}>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 mb-4">
            <span className="text-xs font-semibold tracking-wider">HOW IT WORKS</span>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl">
            Four Steps to Comedy Gold
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {steps.map((step) => (
            <div
              key={step.number}
              ref={step.animation.ref as any}
              className={`fade-in-up ${step.animation.isVisible ? 'visible' : ''} relative bg-surface border-l-2 border-t border-r border-b border-white/5 hover:border-l-coral rounded-xl p-4 hover:-translate-y-1 transition-all duration-300`}
            >
              <div className="absolute top-4 right-4 text-4xl sm:text-5xl font-heading font-bold text-white/3">
                {step.number}
              </div>
              <div className="relative">
                <div className="mb-3">
                  {step.icon}
                </div>
                <h3 className="font-heading font-bold text-base sm:text-lg mb-2">{step.title}</h3>
                <p className="text-gray-400 leading-relaxed text-sm">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
