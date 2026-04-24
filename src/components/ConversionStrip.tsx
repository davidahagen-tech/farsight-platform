export default function ConversionStrip() {
  const isViralBrain = window.location.hostname.includes('viralbrain');

  const bgClass = isViralBrain
    ? "py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-y border-blue-500/20"
    : "py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-coral/10 to-pink-500/10 border-y border-coral/20";

  const buttonClass = isViralBrain
    ? "inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold text-lg rounded-lg hover:scale-105 transition-transform"
    : "inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-coral to-pink-500 text-white font-bold text-lg rounded-lg hover:scale-105 transition-transform";

  const ctaText = isViralBrain
    ? "Every trending topic above can become YOUR viral content in 60 seconds."
    : "Every trending topic above can become YOUR viral video in 60 seconds.";

  return (
    <section className={bgClass.replace('py-16', 'py-16')}>
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-8">
          {ctaText}
        </p>
        <div className="flex justify-center">
          <a
            href="/build"
            onClick={(e) => {
              e.preventDefault();
              window.history.pushState({}, '', '/build');
              window.dispatchEvent(new PopStateEvent('popstate'));
            }}
            className={buttonClass}
          >
            Start Creating →
          </a>
        </div>
      </div>
    </section>
  );
}
