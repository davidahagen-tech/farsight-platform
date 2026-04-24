import { ArrowUp } from 'lucide-react';

export default function FinalCTAStrip() {
  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-6 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-cyan-500/10 to-blue-600/10">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="font-heading font-bold text-2xl md:text-3xl text-white mb-3">
          Every Hour You Wait, the Algorithm Gives Your Views to Someone Else.
        </h2>
        <p className="text-gray-400 text-sm md:text-base mb-4">
          Viral Brain's AI is scanning right now. See what's about to blow up.
        </p>
        <a
          href="#top"
          onClick={scrollToTop}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-base rounded-lg hover:scale-105 transition-transform shadow-lg shadow-cyan-500/30"
        >
          See Live Predictions
          <ArrowUp className="w-4 h-4" />
        </a>
      </div>
    </section>
  );
}
