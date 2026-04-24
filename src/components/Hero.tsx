import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { brandConfig } from '../utils/brandConfig';

export default function Hero() {
  const badge = useScrollAnimation(0);
  const heading = useScrollAnimation(100);
  const description = useScrollAnimation(200);
  const buttons = useScrollAnimation(300);
  const stats = useScrollAnimation(400);

  const isViralBrain = window.location.hostname.includes('viralbrain');

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrimaryClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (brandConfig.ctaLink.startsWith('#')) {
      scrollToSection(brandConfig.ctaLink.slice(1));
    } else {
      window.location.href = brandConfig.ctaLink;
    }
  };

  const handleSecondaryClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (brandConfig.ctaSecondary && brandConfig.ctaSecondaryLink) {
      if (brandConfig.ctaSecondaryLink.startsWith('#')) {
        scrollToSection(brandConfig.ctaSecondaryLink.slice(1));
      } else {
        window.history.pushState({}, '', brandConfig.ctaSecondaryLink);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
    } else {
      scrollToSection('pricing');
    }
  };

  const primaryButtonClass = isViralBrain
    ? "cta-button w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-lg hover:scale-105 text-base sm:text-lg transition-transform text-center"
    : "cta-button w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-coral to-pink-500 text-white font-semibold rounded-lg hover:scale-105 text-base sm:text-lg transition-transform text-center";

  const accentColor = isViralBrain ? "text-cyan-400" : "text-coral";

  const heroBackgroundImage = isViralBrain
    ? 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/studio_hero_v2.jpg'
    : 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/hero-bg.png';

  const overlayOpacity = isViralBrain ? 0.5 : 0.85;

  return (
    <section
      className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-20 overflow-hidden"
      style={{
        backgroundImage: `url('${heroBackgroundImage}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `rgba(0, 0, 0, ${overlayOpacity})`,
          zIndex: 0
        }}
      ></div>

      <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-b from-transparent to-[#0D0D1A] pointer-events-none" style={{ zIndex: 0 }}></div>

      <div className="relative max-w-5xl mx-auto text-center px-4 md:px-0" style={{ zIndex: 1 }}>
        {brandConfig.showHeroLogo && (
          <img src={brandConfig.logoUrl} alt={brandConfig.siteName} className="w-[200px] h-[200px] object-contain mx-auto mb-5" loading="eager" />
        )}

        <div ref={badge.ref as any} className={`fade-in-up ${badge.isVisible ? 'visible' : ''} inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 mb-8`}>
          {brandConfig.logoType === 'video' ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              style={{ mixBlendMode: 'screen' }}
              className="w-5 h-5"
            >
              <source src={brandConfig.logoUrl} type="video/mp4" />
            </video>
          ) : (
            <img src={brandConfig.logoUrl} alt={brandConfig.siteName} className="w-5 h-5 object-contain" />
          )}
          <span className="text-sm font-medium tracking-wide">{brandConfig.tagline.toUpperCase()}</span>
        </div>

        <p className="text-cyan-400 text-sm font-bold tracking-wide mb-3">
          The Bloomberg Terminal for the creator economy.
        </p>

        <h1 ref={heading.ref as any} className={`fade-in-up ${heading.isVisible ? 'visible' : ''} font-heading font-bold text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl mb-6 leading-tight w-full break-words pr-16 md:pr-0`}>
          {brandConfig.heroHeading}
        </h1>

        <p ref={description.ref as any} className={`fade-in-up ${description.isVisible ? 'visible' : ''} text-base sm:text-lg md:text-xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed px-4 pr-16 md:pr-0`}>
          {brandConfig.heroSubtext}
        </p>

        <div ref={buttons.ref as any} className={`fade-in-up ${buttons.isVisible ? 'visible' : ''} flex flex-col items-center justify-center gap-4 mb-12 w-full max-w-md sm:max-w-none mx-auto px-4`}>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full">
            <button
              onClick={handlePrimaryClick}
              className={primaryButtonClass}
            >
              {brandConfig.ctaPrimary}
            </button>
            <button
              onClick={handleSecondaryClick}
              className="w-full sm:w-auto px-8 py-4 border-2 border-white/20 text-white font-semibold rounded-lg hover:bg-white/5 transition-colors text-base sm:text-lg"
            >
              {brandConfig.ctaSecondary || "See Pricing"} ▸
            </button>
          </div>
          <p className="text-gray-400 text-sm">No credit card required</p>
        </div>

        {!isViralBrain && (
          <div ref={stats.ref as any} className={`fade-in-up ${stats.isVisible ? 'visible' : ''} flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 text-sm`}>
            <div className="flex items-center gap-2">
              <span className={`${accentColor} font-bold`}>2</span>
              <span className="text-gray-400">Free Videos</span>
            </div>
            <div className="hidden sm:block w-px h-4 bg-white/20"></div>
            <div className="flex items-center gap-2">
              <span className={`${accentColor} font-bold`}>30 Sec</span>
              <span className="text-gray-400">Roasts</span>
            </div>
            <div className="hidden sm:block w-px h-4 bg-white/20"></div>
            <div className="flex items-center gap-2">
              <span className={`${accentColor} font-bold`}>$1.99</span>
              <span className="text-gray-400">Video Upgrade</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
