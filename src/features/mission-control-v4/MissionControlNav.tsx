import React, { useState, useEffect } from 'react';
import { TrendingUp, Target, Play, Zap, CreditCard, Star, LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const FARSIGHT_EYE = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/Farsight-eye.jpg';
const FARSIGHT_LOGO = 'https://udafklielwqdppnagtwc.supabase.co/storage/v1/object/public/nova-assets/farsight_logo.png';

const NAV_LINKS = [
  { href: '/predict',         label: 'Predict',         Icon: TrendingUp },
  { href: '/mission-control', label: 'Mission Control', Icon: Target     },
  { href: '/watch',           label: 'Watch',           Icon: Play       },
  { href: '/create-studio',   label: 'Create',          Icon: Zap        },
  { href: '/pricing',         label: 'Pricing',         Icon: CreditCard },
  { href: '/b2b',             label: 'B2B',             Icon: Star       },
];

function navigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export default function MissionControlNav() {
  const { user, signOut } = useAuth();
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [logoErr, setLogoErr] = useState(false);

  useEffect(() => {
    const handler = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  return (
    <nav style={{
      position: 'fixed',
      top: 0, left: 0, right: 0,
      zIndex: 9999,
      height: '48px',
      backgroundColor: 'rgba(4,6,12,0.97)',
      borderBottom: '1px solid rgba(0,212,255,0.08)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 20px',
      gap: '16px',
    }}>

      <a
        href="/home"
        onClick={e => { e.preventDefault(); navigate('/home'); }}
        style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0, marginRight: '12px', textDecoration: 'none' }}
      >
        <img src={FARSIGHT_EYE} alt="Farsight" style={{ height: '46px', width: 'auto', objectFit: 'cover', display: 'block' }} />
        {!logoErr && (
          <img src={FARSIGHT_LOGO} alt="FARSIGHT™" style={{ height: '12px', width: 'auto', objectFit: 'contain' }} onError={() => setLogoErr(true)} />
        )}
      </a>

      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flex: 1 }}>
        {NAV_LINKS.map(({ href, label, Icon }) => {
          const active = currentPath === href;
          return (
            <a
              key={href}
              href={href}
              onClick={e => { e.preventDefault(); navigate(href); }}
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                padding: '4px 8px', borderRadius: '5px',
                fontSize: '10px', fontWeight: active ? 700 : 500,
                letterSpacing: '0.04em',
                color: active ? 'rgba(0,212,255,0.95)' : 'rgba(160,180,200,0.7)',
                background: active ? 'rgba(0,212,255,0.07)' : 'transparent',
                textDecoration: 'none', whiteSpace: 'nowrap',
                transition: 'color 0.14s, background 0.14s',
              }}
            >
              <Icon size={10} />
              {label}
            </a>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'rgba(160,180,200,0.7)' }}>
              <User size={10} />
              <span style={{ maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</span>
            </div>
            <button onClick={() => signOut()} style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '10px', color: 'rgba(160,180,200,0.7)', padding: '3px 6px' }}>
              <LogOut size={10} />
              Sign Out
            </button>
          </>
        ) : (
          <a href="/auth" onClick={e => { e.preventDefault(); navigate('/auth'); }} style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px', color: 'rgba(160,180,200,0.7)', textDecoration: 'none', padding: '3px 6px' }}>
            <LogIn size={10} />
            Sign In
          </a>
        )}
        <a href="/create-studio" onClick={e => { e.preventDefault(); navigate('/create-studio'); }} style={{ padding: '4px 10px', borderRadius: '5px', background: 'linear-gradient(to right, #00d4ff, #9b1dff)', color: '#fff', fontSize: '10px', fontWeight: 700, letterSpacing: '0.04em', textDecoration: 'none', whiteSpace: 'nowrap' }}>
          Create Video
        </a>
      </div>

    </nav>
  );
}
