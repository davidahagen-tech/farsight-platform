import { useState, useEffect } from 'react';
import { Menu, X, TrendingUp, Target, Play, Zap, CreditCard, Star, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NotificationCenter from './NotificationCenter';

const FARSIGHT_LOGO    = 'https://udafklielwqdppnagtwc.supabase.co/storage/v1/object/public/nova-assets/farsight_logo.png';
const FARSIGHT_EYE_JPG = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/Farsight-eye.jpg';

const NAV_LINKS = [
  { href: '/predict',         label: 'Predict',          Icon: TrendingUp },
  { href: '/mission-control', label: 'Mission Control',  Icon: Target     },
  { href: '/watch',           label: 'Watch',            Icon: Play       },
  { href: '/create-studio',   label: 'Create',           Icon: Zap        },
  { href: '/pricing',         label: 'Pricing',          Icon: CreditCard },
  { href: '/b2b',             label: 'B2B',              Icon: Star       },
];

export default function Navigation() {
  const [isMenuOpen,  setIsMenuOpen]  = useState(false);
  const [logoError,   setLogoError]   = useState(false);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const { user, signOut } = useAuth();

  useEffect(() => {
    const onNav = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', onNav);
    return () => window.removeEventListener('popstate', onNav);
  }, []);

  const showSkipChat = currentPath === '/' || currentPath === '';

  const navigateTo = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (path.startsWith('#')) {
      const element = document.getElementById(path.slice(1));
      if (element) { element.scrollIntoView({ behavior: 'smooth' }); setIsMenuOpen(false); }
    } else {
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      setIsMenuOpen(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes skipChatPulse {
          0%,100% { opacity: 0.7; text-shadow: 0 0 8px rgba(0,212,255,0.4); }
          50%      { opacity: 1;   text-shadow: 0 0 16px rgba(0,212,255,0.9), 0 0 30px rgba(0,212,255,0.4); }
        }
      `}</style>
      <nav
        className="fixed top-0 left-0 right-0 border-b border-cyan-500/10"
        style={{
          zIndex: 9999,
          backgroundColor: 'rgba(6,8,15,0.96)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', '/home');
                window.dispatchEvent(new PopStateEvent('popstate'));
              }}
              className="flex items-center gap-2 sm:gap-3 cursor-pointer flex-shrink-0 mr-8"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <img
                  src={FARSIGHT_EYE_JPG}
                  alt="Farsight"
                  style={{ height: '53px', width: 'auto', objectFit: 'cover', display: 'block', flexShrink: 0 }}
                />
                {!logoError && (
                  <img src={FARSIGHT_LOGO} alt="FARSIGHT™"
                    style={{ height: '20px', width: 'auto', objectFit: 'contain' }}
                    onError={() => setLogoError(true)} />
                )}
              </div>
            </a>

            {/* Desktop nav links */}
            <div className="hidden md:flex items-center gap-3 flex-1">
              {NAV_LINKS.map(({ href, label, Icon }) => (
                <a key={href} href={href} onClick={navigateTo(href)}
                  className="transition-colors flex items-center text-xs whitespace-nowrap text-gray-400 hover:text-cyan-400">
                  <Icon className="w-4 h-4 mr-1 inline" />
                  {label}
                </a>
              ))}
            </div>

            {/* Desktop right */}
            <div className="hidden md:flex items-center gap-3">

              {showSkipChat && (
                <>
                  <span style={{ color: 'rgba(255,255,255,0.12)', fontSize: '14px', userSelect: 'none' }}>|</span>
                  <button
                    onClick={() => {
                      window.history.pushState({}, '', '/home');
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }}
                    style={{
                      background:    'none',
                      border:        'none',
                      color:         '#00d4ff',
                      fontSize:      '14px',
                      fontFamily:    "'Space Mono', monospace",
                      fontWeight:    700,
                      letterSpacing: '0.05em',
                      cursor:        'pointer',
                      padding:       '0',
                      whiteSpace:    'nowrap',
                      animation:     'skipChatPulse 2.2s ease-in-out infinite',
                    }}
                  >
                    Skip Chat — Explore Platform
                  </button>
                  <span style={{ color: 'rgba(255,255,255,0.12)', fontSize: '14px', userSelect: 'none' }}>|</span>
                </>
              )}

              {user ? (
                <>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <User className="w-4 h-4" />
                    <span className="max-w-[150px] truncate">{user.email}</span>
                  </div>
                  <NotificationCenter />
                  <button onClick={() => signOut()}
                    className="flex items-center gap-1 text-sm text-gray-300 transition-colors hover:text-cyan-400">
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <a href="/auth" onClick={navigateTo('/auth')}
                  className="flex items-center gap-1 text-sm text-gray-300 transition-colors hover:text-cyan-400">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </a>
              )}
              <a href="/create-studio" onClick={navigateTo('/create-studio')}
                className="inline-block rounded-lg hover:scale-105"
                style={{ padding:'8px 16px', backgroundColor:'#1F2937', color:'#9CA3AF', border:'1px solid #374151', fontWeight:'normal', fontSize:14 }}>
                Create Video
              </a>
            </div>

            {/* Mobile hamburger */}
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-white p-2">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden glass-effect border-t border-white/5">
            <div className="px-4 pt-2 pb-4 space-y-3">
              {NAV_LINKS.map(({ href, label, Icon }) => (
                <a key={href} href={href} onClick={navigateTo(href)}
                  className="block w-full text-left py-2 transition-colors flex items-center text-gray-400 hover:text-cyan-400">
                  <Icon className="w-4 h-4 mr-1 inline" />
                  {label}
                </a>
              ))}
              {user ? (
                <>
                  <div className="flex items-center gap-2 text-sm text-gray-300 py-2">
                    <User className="w-4 h-4" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <button onClick={() => signOut()}
                    className="w-full text-left py-2 flex items-center gap-2 text-gray-300 transition-colors hover:text-cyan-400">
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <a href="/auth" onClick={navigateTo('/auth')}
                  className="block w-full text-left py-2 flex items-center gap-2 text-gray-300 transition-colors hover:text-cyan-400">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </a>
              )}
              <a href="/create-studio" onClick={navigateTo('/create-studio')}
                className="w-full mt-3 rounded-lg block text-center"
                style={{ padding:'8px 16px', backgroundColor:'#1F2937', color:'#9CA3AF', border:'1px solid #374151', fontWeight:'normal', fontSize:14 }}>
                Create Video
              </a>
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
