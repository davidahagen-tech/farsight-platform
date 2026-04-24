import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { useState } from 'react';

const FARSIGHT_LOGO = 'https://udafklielwqdppnagtwc.supabase.co/storage/v1/object/public/nova-assets/farsight_logo.png';

const QUICK_LINKS = [
  { label: 'Predict',      href: '/predict'       },
  { label: 'Watch',        href: '/watch'         },
  { label: 'Create',       href: '/create-studio' },
  { label: 'Pricing',      href: '/pricing'       },
  { label: 'B2B',          href: '/b2b'           },
  { label: 'Terms',        href: '#'              },
  { label: 'Privacy',      href: '#'              },
  { label: 'Contact',      href: '#'              },
];

export default function Footer() {
  const footer = useScrollAnimation();
  const [logoError, setLogoError] = useState(false);

  const navigateTo = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (path.startsWith('#')) {
      const element = document.getElementById(path.slice(1));
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <footer className="border-t border-white/5 bg-surface/30">
      <div ref={footer.ref as any} className={`fade-in-up ${footer.isVisible ? 'visible' : ''} max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10 md:gap-12 mb-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 sm:gap-3 mb-4">
              {!logoError && (
                <img
                  src={FARSIGHT_LOGO}
                  alt="FARSIGHT™"
                  className="h-8 w-auto object-contain"
                  loading="lazy"
                  onError={() => setLogoError(true)}
                />
              )}
            </div>
            <p className="text-gray-400 text-xs sm:text-sm">
              See what goes viral before it happens. The only predictive platform in the creator economy.
            </p>
            <p className="text-cyan-400/60 text-xs mt-1">Powered by Blaze AI · VIE™ · PVI™</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <div className="space-y-2">
              {QUICK_LINKS.map((link, idx) => (
                <a
                  key={idx}
                  href={link.href}
                  onClick={navigateTo(link.href)}
                  className="block text-gray-400 hover:text-white transition-colors text-sm"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Newsletter + Social */}
          <div>
            <h3 className="font-semibold mb-4">Get Trending Topics Weekly</h3>
            <p className="text-gray-400 text-xs sm:text-sm mb-4">
              Free newsletter. Every Monday. Unsubscribe anytime.
            </p>
            <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="your@email.com"
                className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent"
              />
              <button
                type="submit"
                className="px-4 py-2 text-white font-semibold rounded-lg hover:scale-105 transition-transform text-sm whitespace-nowrap"
                style={{ background: 'linear-gradient(to right, #00d4ff, #9b1dff)' }}
              >
                Subscribe
              </button>
            </form>
            <div className="mt-6">
              <h3 className="font-semibold mb-4">Social</h3>
              <div className="flex gap-4">
                <a href="https://tiktok.com/@farsight.video" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors" aria-label="TikTok">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
                </a>
                <a href="https://instagram.com/farsight.video" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors" aria-label="Instagram">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
                <a href="https://youtube.com/@farsightvideo" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors" aria-label="YouTube">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
                <a href="https://x.com/farsightvideo" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors" aria-label="X">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500 text-center sm:text-left">
            <p>&copy; 2026 Ascension 1 Capital LLC. All Rights Reserved.</p>
            <p>Farsight&trade; &mdash; An Ascension 1 Capital LLC Platform</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
