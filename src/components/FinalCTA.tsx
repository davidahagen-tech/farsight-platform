import { useScrollAnimation } from '../hooks/useScrollAnimation';

export default function FinalCTA() {
  const heading = useScrollAnimation();
  const description = useScrollAnimation(100);
  const button = useScrollAnimation(200);

  return (
    <section className="py-20 lg:py-32 pb-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-coral/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative max-w-4xl mx-auto text-center">
        <h2 ref={heading.ref as any} className={`fade-in-up ${heading.isVisible ? 'visible' : ''} font-heading font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl mb-6 px-4`}>
          Two AI Superpowers. One Viral Video.
        </h2>
        <p ref={description.ref as any} className={`fade-in-up ${description.isVisible ? 'visible' : ''} text-base sm:text-lg md:text-xl text-gray-400 mb-10 px-4`}>
          Viral Brain™ tells you what to roast. Viral Brain Studio™ makes it happen.
        </p>

        <div ref={button.ref as any} className={`fade-in-up ${button.isVisible ? 'visible' : ''} px-4 flex flex-col sm:flex-row gap-4 justify-center items-stretch sm:items-center`}>
          <button
            onClick={() => {
              const element = document.getElementById('whats-trending');
              if (element) {
                const navHeight = 80;
                const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
                const offsetPosition = elementPosition - navHeight;
                window.scrollTo({
                  top: offsetPosition,
                  behavior: 'smooth'
                });
              }
            }}
            className="px-8 sm:px-10 py-4 lg:py-5 bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold rounded-lg hover:scale-105 text-base sm:text-lg lg:text-xl transition-transform flex items-center justify-center gap-2"
          >
            <video autoPlay loop muted playsInline style={{ mixBlendMode: 'screen' }} className="w-8 h-8"><source src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/logos/viral-brain-animated.mp4" type="video/mp4" /></video>
            Explore Viral Brain™
          </button>

          <a
            href="/build"
            onClick={(e) => {
              e.preventDefault();
              window.history.pushState({}, '', '/build');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className="cta-button px-8 sm:px-10 py-4 lg:py-5 bg-gradient-to-r from-coral to-pink-500 text-white font-semibold rounded-lg hover:scale-105 text-base sm:text-lg lg:text-xl transition-transform inline-flex items-center justify-center gap-2"
          >
            <img src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/logos/roast-wizard-nav.png" alt="Viral Brain Studio" className="w-8 h-8 object-contain" loading="lazy" />
            Launch Viral Brain Studio™
          </a>
        </div>

        <p className="text-gray-500 text-xs sm:text-sm mt-6">
          2 free videos. No account required.
        </p>
      </div>
    </section>
  );
}
