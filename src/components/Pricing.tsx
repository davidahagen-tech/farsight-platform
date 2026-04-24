import { Check } from 'lucide-react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';

export default function Pricing() {
  const header = useScrollAnimation();
  const tier1 = useScrollAnimation(100);
  const tier2 = useScrollAnimation(200);
  const tier3 = useScrollAnimation(300);

  const tierIcons = [
    <div key="free" className="w-16 h-16 mx-auto mb-4 bg-cover bg-center" style={{ backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/pricing-tier-icons.png')", backgroundPosition: '0 0', backgroundSize: '300% 100%' }}></div>,
    <div key="quick" className="w-16 h-16 mx-auto mb-4 bg-cover bg-center" style={{ backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/pricing-tier-icons.png')", backgroundPosition: '50% 0', backgroundSize: '300% 100%' }}></div>,
    <div key="pro" className="w-16 h-16 mx-auto mb-4 bg-cover bg-center" style={{ backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/pricing-tier-icons.png')", backgroundPosition: '100% 0', backgroundSize: '300% 100%' }}></div>
  ];

  const isViralBrain = window.location.hostname.includes('viralbrain');

  const tiers = [
    {
      name: 'Free',
      price: '$0.00',
      period: '2 free videos',
      icon: tierIcons[0],
      features: [
        '2 free roast videos',
        'Basic trending topics',
        'Standard voices',
        'RoastViral watermark',
      ],
      cta: 'Start Free',
      popular: false,
      badge: null,
      animation: tier1,
      disabled: false,
      buttonStyle: 'outline',
    },
    {
      name: 'Quick Burn',
      price: '$1.99',
      period: 'per video',
      icon: tierIcons[1],
      features: [
        'Single video purchase',
        'All trending data',
        'Premium voices',
        'No watermark option',
      ],
      cta: 'Buy a Video — $1.99',
      popular: false,
      badge: null,
      animation: tier2,
      disabled: false,
      buttonStyle: 'gradient',
    },
    {
      name: 'Creator Pro',
      price: '$4.99',
      period: 'per month',
      icon: tierIcons[2],
      features: [
        '5 videos per month',
        'Full Viral Brain access',
        'All premium voices',
        'No watermark',
        'Priority generation',
        'Email trend alerts',
      ],
      cta: 'Go Pro — $4.99/mo',
      popular: true,
      badge: 'BEST VALUE',
      animation: tier3,
      disabled: false,
      buttonStyle: 'gradient-large',
    },
  ];

  return (
    <section
      id="pricing"
      className="py-20 px-4 sm:px-6 lg:px-8 relative"
      style={{
        backgroundImage: "url('https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/pricing-bg.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay'
      }}
    >
      <div className="absolute inset-0 bg-dark/90 pointer-events-none"></div>
      <div className="max-w-7xl mx-auto relative z-10">
        <div ref={header.ref as any} className={`fade-in-up ${header.isVisible ? 'visible' : ''} text-center mb-16`}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 mb-6">
            <span className="text-sm font-semibold tracking-wider">PRICING</span>
          </div>
          <h2 className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl">
            Simple, Affordable Roasts
          </h2>
        </div>

        <div className="flex flex-col md:flex-row justify-center items-stretch gap-6 mb-12 max-w-6xl mx-auto">
          {tiers.map((tier, index) => (
            <div
              key={index}
              ref={tier.animation.ref as any}
              className={`fade-in-up ${tier.animation.isVisible ? 'visible' : ''} relative bg-surface border rounded-2xl p-8 transition-all duration-300 flex-1 flex flex-col ${
                tier.disabled
                  ? 'border-white/5 opacity-60'
                  : tier.popular
                  ? 'border-coral shadow-lg shadow-coral/20'
                  : 'border-white/5'
              }`}
              style={{ minHeight: '480px' }}
            >
              {tier.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-white text-xs font-semibold rounded-full bg-gradient-to-r from-coral to-pink-500">
                  {tier.badge}
                </div>
              )}

              {tier.icon}

              <div className="mb-6">
                <h3 className="font-heading font-bold text-xl mb-3">{tier.name}</h3>
                <div className="flex items-baseline gap-2">
                  <span className="font-heading font-bold text-4xl">{tier.price}</span>
                  <span className="text-gray-400 text-base">{tier.period}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8 flex-grow">
                {tier.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check className="text-coral flex-shrink-0 mt-0.5" size={16} />
                    <span className="text-gray-300 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {tier.disabled ? (
                <button
                  disabled
                  className="w-full py-4 rounded-lg font-semibold bg-gray-700 text-gray-400 cursor-not-allowed text-lg mt-auto"
                >
                  {tier.cta}
                </button>
              ) : (
                <a
                  href="/build"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, '', '/build');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                  }}
                  className={`cta-button w-full py-4 rounded-lg font-semibold transition-all block text-center mt-auto ${
                    tier.buttonStyle === 'gradient-large'
                      ? 'bg-gradient-to-r from-coral to-pink-500 text-white hover:scale-105 text-lg'
                      : tier.buttonStyle === 'gradient'
                      ? 'bg-gradient-to-r from-coral to-pink-500 text-white hover:scale-105 text-base'
                      : 'border-2 border-white/20 text-white hover:bg-white/5 text-base'
                  }`}
                >
                  {tier.cta}
                </a>
              )}
            </div>
          ))}
        </div>

        <div className="text-center">
          <p className="text-gray-400 text-sm">
            All plans include our AI-powered Viral Brain trending intelligence. Cancel Pro anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
