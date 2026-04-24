import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import ScrollToTop from './components/ScrollToTop';
import Navigation from './components/Navigation';
import BlazeChat from './components/BlazeChat';
import PricingPage from './pages/PricingPage';
import CreatePage from './pages/CreatePage';
import VideoPage from './pages/VideoPage';
import AuthPage from './pages/AuthPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import EarningsDashboard from './pages/EarningsDashboard';
import B2BPage from './pages/B2BPage';
import FarsightHomePage from './pages/FarsightHomePage';
import FarsightBrowsePage from './pages/FarsightBrowsePage';
import CommandCenterPage from './pages/CommandCenterPage';
import MissionControlPage from './pages/MissionControlPage';
import PredictPage from './pages/PredictPage';
import WatchPage from './pages/WatchPage';
import { AuthProvider } from './contexts/AuthContext';
import { useStripeCheckout } from './hooks/useStripeCheckout';

// Supabase client for session detection
const supabase = createClient(
  'https://rgwqwhhhsopxfnlzlaer.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw'
);

type Page =
  | 'farsight-home'
  | 'farsight-browse'
  | 'predict'
  | 'create-studio'
  | 'pricing'
  | 'b2b'
  | 'auth'
  | 'reset-password'
  | 'watch'
  | 'video'
  | 'my-earnings'
  | 'command-center'
  | 'mission-control';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('farsight-home');
  const [videoId, setVideoId] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);

  useStripeCheckout();

  // ── Session detection ─────────────────────────────────────────────────────
  useEffect(() => {
    // ── DEVELOPER BYPASS — ?cinematic=1 ──────────────────────────────────
    const params = new URLSearchParams(window.location.search);
    if (params.get('cinematic') === '1') {
      sessionStorage.removeItem('farsight_visitor_context');
      window.history.replaceState({}, '', window.location.pathname);
      setCurrentPage('farsight-home');
      setSessionChecked(true);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsLoggedIn(true);
        const path = window.location.pathname;
        if (path === '/' || path === '') {
          setCurrentPage('farsight-browse');
        }
      }
      setSessionChecked(true);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ── Page title + favicon ──────────────────────────────────────────────────
  useEffect(() => {
    document.title = 'Farsight™ — Predictive Viral Intelligence Engine';
    const favicon = document.getElementById('favicon') as HTMLLinkElement;
    if (favicon) {
      favicon.href = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/farsight_logo.png';
    }
  }, []);

  // ── Route resolution ──────────────────────────────────────────────────────
  useEffect(() => {
    const determinePageFromPath = (path: string): Page => {
      if (path === '/' || path === '') {
        return isLoggedIn ? 'farsight-browse' : 'farsight-home';
      }
      if (path === '/home') return 'farsight-browse';
      if (path === '/predict') return 'predict';
      if (path === '/create' || path === '/create-studio') return 'create-studio';
      if (path === '/pricing') return 'pricing';
      if (path === '/b2b') return 'b2b';
      if (path === '/auth') return 'auth';
      if (path === '/reset-password') return 'reset-password';
      if (path === '/watch') return 'watch';
      if (path === '/my-earnings') return 'my-earnings';
      if (path === '/command-center') return 'command-center';
      if (path === '/mission-control') return 'mission-control';
      if (path.startsWith('/video/')) {
        setVideoId(path.split('/video/')[1]);
        return 'video';
      }
      return isLoggedIn ? 'farsight-browse' : 'farsight-home';
    };

    const path = window.location.pathname;
    setCurrentPage(determinePageFromPath(path));

    const handlePopState = () => {
      setCurrentPage(determinePageFromPath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isLoggedIn]);

  // ── Loading state while session check completes ──────────────────────────
  if (!sessionChecked) {
    return (
      <div style={{
        background: '#06080F', minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          fontFamily: "'Orbitron', sans-serif",
          fontSize: 11, letterSpacing: '0.3em',
          color: 'rgba(0,212,255,0.5)',
        }}>
          FARSIGHT™
        </div>
      </div>
    );
  }

  // ── Main Farsight application ─────────────────────────────────────────────
  return (
    <div className="overflow-x-hidden">
      <AuthProvider>
        <ScrollToTop />
        {currentPage !== 'auth' && currentPage !== 'reset-password' && currentPage !== 'mission-control' && (
          <Navigation />
        )}
        {currentPage === 'farsight-home' && <FarsightHomePage />}
        {currentPage === 'farsight-browse' && <FarsightBrowsePage />}
        {currentPage === 'predict' && <PredictPage />}
        {currentPage === 'create-studio' && <CreatePage />}
        {currentPage === 'pricing' && <PricingPage />}
        {currentPage === 'b2b' && <B2BPage />}
        {currentPage === 'auth' && <AuthPage />}
        {currentPage === 'reset-password' && <ResetPasswordPage />}
        {currentPage === 'watch' && <WatchPage />}
        {currentPage === 'my-earnings' && <EarningsDashboard />}
        {currentPage === 'command-center' && <CommandCenterPage />}
        {currentPage === 'mission-control' && <MissionControlPage />}
        {currentPage === 'video' && videoId && <VideoPage videoId={videoId} />}
        {currentPage !== 'mission-control' && <BlazeChat />}
      </AuthProvider>
    </div>
  );
}

export default App;
