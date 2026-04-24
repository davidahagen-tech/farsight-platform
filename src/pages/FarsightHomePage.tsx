import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navigation from '../components/Navigation';
import { supabase } from '../lib/supabase';

const NS_BASE      = 'https://udafklielwqdppnagtwc.supabase.co/storage/v1/object/public/nova-assets';
const EYE_LOOP_URL = `${NS_BASE}/farsight_eye_loop.mp4`;

const FARSIGHT_CHAT_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/farsight-chat';
const VB_ANON_KEY       = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';

const FONT_SYNE = "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif";
const FONT_MONO = "'Space Mono', monospace";

const SPD = { veryslow: 90, slow: 52, normal: 26, fast: 12 } as const;
type Speed = keyof typeof SPD;
type Phase = 'name_ask' | 'platform_ask' | 'niche_ask' | 'pitch' | 'followup';
type VisualPhase = 'idle' | 'qualify' | 'diagnose' | 'opportunity' | 'close';

let _tid = 0;
const nextId = () => String(++_tid);

interface Tok     { id: string; char: string; color: string; bold: boolean; isNl: boolean; }
interface ChatMsg { role: 'user' | 'blaze'; text: string; }

interface OpportunityData {
  topicName: string;
  vieScore: number;
  earningsMin: string;
  earningsMax: string;
  timeWindow: string;
  competition: 'LOW' | 'MEDIUM' | 'HIGH';
  momentum: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function extractPlatform(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('youtube') || t.includes('yt') || t.includes('shorts')) return 'YouTube';
  if (t.includes('tiktok') || t.includes('tik tok'))                      return 'TikTok';
  if (t.includes('instagram') || t.includes('reels') || t.includes('ig')) return 'Instagram';
  if (t.includes('twitch'))                                                 return 'Twitch';
  if (t.includes('twitter') || t.includes('x.com'))                        return 'X';
  if (t.includes('facebook') || t.includes(' fb '))                        return 'Facebook';
  return '';
}

function normalizeVIE(score: number): number {
  if (score > 10) return Math.min(parseFloat((score / 10).toFixed(1)), 10);
  return parseFloat(score.toFixed(1));
}

function getEarningsMin(score: number): string {
  if (score >= 9) return '$15,000';
  if (score >= 8) return '$8,000';
  if (score >= 7) return '$3,000';
  if (score >= 6) return '$1,000';
  return '$500';
}

function getEarningsMax(score: number): string {
  if (score >= 10) return '$50,000';
  if (score >= 9)  return '$30,000';
  if (score >= 8)  return '$15,000';
  if (score >= 7)  return '$8,000';
  return '$3,000';
}

function getTimeWindow(momentum?: string): string {
  const m = (momentum || '').toLowerCase();
  if (m === 'exploding') return '24–48 HRS';
  if (m === 'rising')    return '48–72 HRS';
  if (m === 'fading')    return '96+ HRS';
  return '48–72 HRS';
}

function getCompetition(vol?: number): 'LOW' | 'MEDIUM' | 'HIGH' {
  if (!vol) return 'LOW';
  if (vol > 500000) return 'HIGH';
  if (vol > 100000) return 'MEDIUM';
  return 'LOW';
}

// ── Score Count-Up ────────────────────────────────────────────────────────────
function CountUp({ target, duration = 2200 }: { target: number; duration?: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const current = parseFloat((target * eased).toFixed(1));
      setVal(current);
      if (p < 1) requestAnimationFrame(tick);
      else setVal(target);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return <>{val.toFixed(1)}</>;
}

// ── IDLE PANEL — Flywheel ─────────────────────────────────────────────────────
function IdlePanel() {
  return (
    <motion.div
      key="idle"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 28,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'rgba(6,8,15,0.45)',
      }}
    >
      {/* Ambient center glow */}
      <div style={{
        position: 'absolute',
        width: '320px', height: '320px', borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.07) 0%, transparent 65%)',
        pointerEvents: 'none',
      }} />

      {/* Outer ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        style={{ width: '200px', height: '200px', position: 'absolute' }}
      >
        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
          <circle cx="100" cy="100" r="90" fill="none" stroke="#00D4FF" strokeWidth="0.8"
            strokeDasharray="10 7" strokeOpacity="0.45" />
          <circle cx="100" cy="10"  r="3.5" fill="#00D4FF" fillOpacity="0.8" />
          <circle cx="190" cy="100" r="2.5" fill="#9B1DFF" fillOpacity="0.7" />
          <circle cx="10"  cy="100" r="2.5" fill="#9B1DFF" fillOpacity="0.7" />
          <circle cx="100" cy="190" r="3.5" fill="#00D4FF" fillOpacity="0.8" />
        </svg>
      </motion.div>

      {/* Middle ring */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
        style={{ width: '130px', height: '130px', position: 'absolute' }}
      >
        <svg viewBox="0 0 130 130" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
          <circle cx="65" cy="65" r="58" fill="none" stroke="#9B1DFF" strokeWidth="0.7"
            strokeDasharray="5 9" strokeOpacity="0.5" />
        </svg>
      </motion.div>

      {/* Inner ring — pulsing */}
      <motion.div
        animate={{ scale: [0.92, 1.04, 0.92] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: '64px', height: '64px', position: 'absolute' }}
      >
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
          <circle cx="32" cy="32" r="28" fill="none" stroke="#00D4FF" strokeWidth="1.4" strokeOpacity="0.7" />
        </svg>
      </motion.div>

      {/* Center point */}
      <motion.div
        animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0.3, 0.8] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: '#00D4FF',
          boxShadow: '0 0 16px rgba(0,212,255,1), 0 0 32px rgba(0,212,255,0.5)',
          position: 'absolute',
        }}
      />

      {/* Scanning sweep line */}
      <motion.div
        animate={{ x: ['-120px', '120px'], opacity: [0, 1, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.0 }}
        style={{
          position: 'absolute',
          width: '80px', height: '1px',
          background: 'linear-gradient(to right, transparent, rgba(0,212,255,0.8), transparent)',
          boxShadow: '0 0 6px rgba(0,212,255,0.5)',
        }}
      />

      {/* Label */}
      <motion.p
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 2.4, repeat: Infinity }}
        style={{
          position: 'absolute', bottom: '72px',
          fontFamily: FONT_MONO, fontSize: '9px',
          letterSpacing: '0.24em', color: '#00D4FF',
          textTransform: 'uppercase',
          textShadow: '0 0 10px rgba(0,212,255,0.6)',
        }}
      >
        SCANNING SIGNALS...
      </motion.p>
    </motion.div>
  );
}

// ── QUALIFY PANEL — Keyword Nodes ─────────────────────────────────────────────
function QualifyPanel({ keywords }: { keywords: string[] }) {
  const slots = [
    { x: '50%', y: '28%' },
    { x: '26%', y: '46%' },
    { x: '74%', y: '46%' },
    { x: '36%', y: '66%' },
    { x: '64%', y: '66%' },
    { x: '50%', y: '80%' },
  ];
  const displayed = keywords.slice(0, 6);

  return (
    <motion.div
      key="qualify"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 28,
        background: 'rgba(6,8,15,0.82)',
      }}
    >
      {/* Ambient glow at center */}
      <div style={{
        position: 'absolute', top: '28%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '220px', height: '220px', borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Connection lines */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {displayed.slice(1).map((_, i) => (
          <motion.line
            key={`line-${i}`}
            x1={slots[0].x} y1={slots[0].y}
            x2={slots[i + 1].x} y2={slots[i + 1].y}
            stroke="#00D4FF" strokeWidth="0.8" strokeOpacity="0.35"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: i * 0.25 + 0.5, duration: 0.6 }}
          />
        ))}
        {displayed.length > 2 && displayed.slice(2).map((_, i) => (
          <motion.line
            key={`line2-${i}`}
            x1={slots[i + 1].x} y1={slots[i + 1].y}
            x2={slots[i + 2]?.x || slots[1].x} y2={slots[i + 2]?.y || slots[1].y}
            stroke="#9B1DFF" strokeWidth="0.5" strokeOpacity="0.25"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: i * 0.18 + 1.0, duration: 0.45 }}
          />
        ))}
        {/* Pulse dots traveling along main connections */}
        {displayed.slice(1).map((_, i) => (
          <motion.circle
            key={`pulse-${i}`}
            r="2.5" fill="#00D4FF" fillOpacity="0.7"
            initial={{ atPath: 0, opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0] }}
            transition={{ delay: i * 0.3 + 1.4, duration: 1.2, repeat: Infinity, repeatDelay: 2.0 }}
          />
        ))}
      </svg>

      {/* Keyword nodes */}
      {displayed.map((kw, i) => (
        <motion.div
          key={`kw-${kw}-${i}`}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.2, duration: 0.4, type: 'spring', stiffness: 260, damping: 18 }}
          style={{
            position: 'absolute',
            left: slots[i].x, top: slots[i].y,
            transform: 'translate(-50%, -50%)',
            background: i === 0 ? 'rgba(0,212,255,0.16)' : 'rgba(155,29,255,0.12)',
            border: `1px solid ${i === 0 ? 'rgba(0,212,255,0.6)' : 'rgba(155,29,255,0.45)'}`,
            borderRadius: '22px',
            padding: '6px 16px',
            fontFamily: FONT_MONO,
            fontSize: '10px',
            color: i === 0 ? '#00D4FF' : '#C084FF',
            letterSpacing: '0.1em',
            whiteSpace: 'nowrap',
            boxShadow: i === 0
              ? '0 0 20px rgba(0,212,255,0.35), inset 0 0 12px rgba(0,212,255,0.08)'
              : '0 0 12px rgba(155,29,255,0.2)',
          }}
        >
          {kw.toUpperCase().slice(0, 16)}
        </motion.div>
      ))}

      {/* BUILDING PROFILE label */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        style={{
          position: 'absolute', bottom: '48px', left: 0, right: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
        }}
      >
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00D4FF', boxShadow: '0 0 6px rgba(0,212,255,0.8)' }}
        />
        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.0, repeat: Infinity }}
          style={{
            fontFamily: FONT_MONO, fontSize: '9px',
            letterSpacing: '0.22em', color: '#00D4FF',
            textTransform: 'uppercase',
            textShadow: '0 0 10px rgba(0,212,255,0.5)',
          }}
        >
          BUILDING PROFILE...
        </motion.p>
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.4, delay: 0.7, repeat: Infinity }}
          style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#00D4FF', boxShadow: '0 0 6px rgba(0,212,255,0.8)' }}
        />
      </motion.div>
    </motion.div>
  );
}

// ── DIAGNOSE PANEL — Timeline ─────────────────────────────────────────────────
function DiagnosePanel({ platform, niche }: { platform: string; niche: string }) {
  return (
    <motion.div
      key="diagnose"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 28,
        background: 'rgba(6,8,15,0.82)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '40px 28px',
      }}
    >
      {/* Header label */}
      <motion.p
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        style={{
          fontFamily: FONT_MONO, fontSize: '9px', letterSpacing: '0.22em',
          color: '#00D4FF', marginBottom: '52px', textTransform: 'uppercase',
          textShadow: '0 0 12px rgba(0,212,255,0.6)',
        }}
      >
        EARNING WINDOW DETECTED
      </motion.p>

      {/* Timeline container */}
      <div style={{ width: '100%', position: 'relative', height: '120px' }}>

        {/* Zone backgrounds */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          style={{
            position: 'absolute', inset: '20px 0 40px 0',
            display: 'flex', borderRadius: '4px', overflow: 'hidden',
          }}
        >
          <div style={{ flex: '0 0 26%', background: 'rgba(0,212,255,0.07)', borderLeft: '1px solid rgba(0,212,255,0.2)' }} />
          <div style={{ flex: '0 0 44%', background: 'rgba(155,29,255,0.04)' }} />
          <div style={{ flex: '0 0 30%', background: 'rgba(255,181,71,0.04)', borderRight: '1px solid rgba(255,181,71,0.12)' }} />
        </motion.div>

        {/* Dollar amount + YOU ARE HERE above beam */}
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1, duration: 0.4 }}
          style={{
            position: 'absolute', top: '-4px', left: '18%',
            transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
          }}
        >
          <motion.p
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 2.0, repeat: Infinity }}
            style={{
              fontFamily: FONT_MONO, fontSize: '11px', fontWeight: 700,
              color: '#2BD97F', letterSpacing: '0.05em', whiteSpace: 'nowrap',
              textShadow: '0 0 14px rgba(43,217,127,0.7)',
            }}
          >
            $10K–$40K
          </motion.p>
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            style={{
              fontFamily: FONT_MONO, fontSize: '8px', color: '#00D4FF',
              letterSpacing: '0.14em', whiteSpace: 'nowrap',
            }}
          >
            ▼ YOU ARE HERE
          </motion.p>
        </motion.div>

        {/* Track bar */}
        <motion.div
          initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={{ duration: 1.4, ease: 'easeOut', delay: 0.35 }}
          style={{
            position: 'absolute', top: '50%', left: 0, right: 0,
            height: '2px', transformOrigin: 'left',
            background: 'linear-gradient(to right, #00D4FF 0%, #00D4FF 22%, #9B1DFF 55%, rgba(255,181,71,0.3) 100%)',
            borderRadius: '1px',
          }}
        />

        {/* Full-height beam at YOU ARE HERE */}
        <motion.div
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.45, ease: 'easeOut' }}
          style={{
            position: 'absolute', top: '16px', bottom: '36px',
            left: '18%', transform: 'translateX(-50%)',
            width: '2px', transformOrigin: 'top',
            background: '#00D4FF',
            boxShadow: '0 0 12px rgba(0,212,255,0.9), 0 0 24px rgba(0,212,255,0.5)',
          }}
        />

        {/* Pulse dot on beam intersection */}
        <motion.div
          animate={{ scale: [1, 2.8, 1], opacity: [1, 0.15, 1] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: 1.5 }}
          style={{
            position: 'absolute', top: '50%', left: '18%',
            transform: 'translate(-50%, -50%)',
            width: '11px', height: '11px', borderRadius: '50%',
            background: '#00D4FF',
            boxShadow: '0 0 16px rgba(0,212,255,1)',
            zIndex: 3,
          }}
        />

        {/* Competitor dots — amber, drifting left toward beam */}
        {[{ left: '62%', delay: 1.7 }, { left: '70%', delay: 2.0 }, { left: '78%', delay: 2.3 }].map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0.85, 0] }}
            transition={{ delay: c.delay, duration: 3.5, repeat: Infinity, ease: 'linear' }}
            style={{
              position: 'absolute', top: '50%',
              left: c.left,
              transform: 'translate(-50%, -50%)',
              width: '10px', height: '10px', borderRadius: '50%',
              background: '#FFB547',
              boxShadow: '0 0 10px rgba(255,181,71,0.7)',
              zIndex: 2,
            }}
          />
        ))}

        {/* Stage labels */}
        <div style={{
          position: 'absolute', bottom: '0px', left: 0, right: 0,
          display: 'flex',
        }}>
          {[
            { label: 'EARLY SIGNAL', flex: '0 0 26%', active: true },
            { label: 'PEAK',         flex: '0 0 44%', active: false },
            { label: 'SATURATION',   flex: '0 0 30%', active: false },
          ].map((stage, i) => (
            <motion.div
              key={stage.label}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.25 }}
              style={{ flex: stage.flex, textAlign: 'center' }}
            >
              <p style={{
                fontFamily: FONT_MONO, fontSize: '8px', letterSpacing: '0.1em',
                color: stage.active ? '#ffffff' : 'rgba(255,255,255,0.22)',
                fontWeight: stage.active ? 700 : 400,
                textTransform: 'uppercase',
                textShadow: stage.active ? '0 0 10px rgba(255,255,255,0.4)' : 'none',
              }}>
                {stage.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Competitor warning pill */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 2.2 }}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          marginTop: '40px', padding: '7px 16px',
          background: 'rgba(255,181,71,0.06)',
          border: '1px solid rgba(255,181,71,0.18)',
          borderRadius: '20px',
        }}
      >
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 0.9, 0.3] }}
            transition={{ duration: 1.8, delay: i * 0.35, repeat: Infinity }}
            style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#FFB547' }}
          />
        ))}
        <p style={{
          fontFamily: FONT_MONO, fontSize: '8px', color: 'rgba(255,181,71,0.75)',
          letterSpacing: '0.14em', textTransform: 'uppercase',
        }}>
          COMPETITORS APPROACHING
        </p>
      </motion.div>

      {/* Niche tag */}
      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 0.35 }}
        transition={{ delay: 2.0 }}
        style={{
          fontFamily: FONT_MONO, fontSize: '9px',
          color: 'rgba(255,255,255,0.35)', marginTop: '24px',
          letterSpacing: '0.1em', textAlign: 'center',
        }}
      >
        {niche.toUpperCase().slice(0, 22)} · {platform.toUpperCase()}
      </motion.p>
    </motion.div>
  );
}

// ── OPPORTUNITY PANEL — VIE Card (Real Data) ──────────────────────────────────
function OpportunityPanel({ data }: { data: OpportunityData }) {
  const compColor = data.competition === 'LOW' ? '#2BD97F' : data.competition === 'MEDIUM' ? '#FFB547' : '#FF4D6D';

  return (
    <motion.div
      key="opportunity"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 28,
        background: 'rgba(6,8,15,0.88)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px 24px',
      }}
    >
      {/* Radar burst behind card */}
      {[1, 2, 3].map(i => (
        <motion.div
          key={i}
          initial={{ scale: 0.6, opacity: 0.18 }}
          animate={{ scale: 1.8, opacity: 0 }}
          transition={{ delay: i * 1.1, duration: 3.0, repeat: Infinity, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: '260px', height: '260px',
            borderRadius: '50%',
            border: '1px solid rgba(0,212,255,0.35)',
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* The card */}
      <motion.div
        initial={{ scale: 0.82, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 200, damping: 20 }}
        style={{
          width: '70%', maxWidth: '300px',
          background: 'rgba(8,12,28,0.97)',
          border: '1px solid rgba(0,212,255,0.45)',
          borderRadius: '20px',
          padding: '24px 20px',
          boxShadow: '0 0 0 1px rgba(0,212,255,0.08), 0 0 50px rgba(0,212,255,0.22), 0 40px 80px rgba(0,0,0,0.85)',
          position: 'relative', zIndex: 2,
        }}
      >
        {/* CLASSIFIED header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <p style={{
            fontFamily: FONT_MONO, fontSize: '7px', letterSpacing: '0.22em',
            color: 'rgba(0,212,255,0.6)', textTransform: 'uppercase',
          }}>
            INTELLIGENCE BRIEF
          </p>
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{
              width: '6px', height: '6px', borderRadius: '50%',
              background: '#2BD97F', boxShadow: '0 0 8px rgba(43,217,127,1)',
            }}
          />
        </div>

        {/* Topic name */}
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            fontFamily: FONT_SYNE, fontSize: '11px',
            color: 'rgba(255,255,255,0.5)',
            marginBottom: '18px', lineHeight: 1.5,
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            paddingBottom: '14px',
          }}
        >
          {data.topicName}
        </motion.p>

        {/* VIE Score — dominant element */}
        <div style={{ marginBottom: '16px', textAlign: 'center' }}>
          <p style={{
            fontFamily: FONT_MONO, fontSize: '7px',
            color: 'rgba(0,212,255,0.45)', letterSpacing: '0.16em',
            marginBottom: '4px', textTransform: 'uppercase',
          }}>
            VIE SCORE
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '4px' }}>
            <span style={{
              fontFamily: FONT_MONO, fontSize: '64px', fontWeight: 700,
              color: '#00D4FF', lineHeight: 1,
              filter: 'drop-shadow(0 0 18px rgba(0,212,255,0.85)) drop-shadow(0 0 40px rgba(0,212,255,0.35))',
            }}>
              <CountUp target={data.vieScore} duration={2600} />
            </span>
            <span style={{
              fontFamily: FONT_MONO, fontSize: '20px',
              color: 'rgba(0,212,255,0.3)', lineHeight: 1,
            }}>/10</span>
          </div>
          {/* Progress bar with moving glow */}
          <div style={{
            height: '3px', background: 'rgba(255,255,255,0.05)',
            borderRadius: '2px', marginTop: '10px', overflow: 'hidden',
            position: 'relative',
          }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(data.vieScore / 10) * 100}%` }}
              transition={{ delay: 0.5, duration: 2.4, ease: 'easeOut' }}
              style={{
                height: '100%',
                background: 'linear-gradient(to right, #00D4FF, #9B1DFF)',
                borderRadius: '2px',
                boxShadow: '0 0 8px rgba(0,212,255,0.6)',
              }}
            />
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', marginBottom: '16px' }} />

        {/* Earnings — second most prominent */}
        <motion.div
          initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          style={{ marginBottom: '12px', textAlign: 'center' }}
        >
          <p style={{
            fontFamily: FONT_MONO, fontSize: '7px',
            color: 'rgba(255,255,255,0.25)', letterSpacing: '0.12em',
            marginBottom: '4px', textTransform: 'uppercase',
          }}>EARNING RANGE</p>
          <p style={{
            fontFamily: FONT_MONO, fontSize: '20px', fontWeight: 700,
            color: '#2BD97F',
            textShadow: '0 0 16px rgba(43,217,127,0.65)',
          }}>
            {data.earningsMin}–{data.earningsMax}
          </p>
        </motion.div>

        {/* Time + Competition row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
          {[
            { label: 'TIME WINDOW',  value: data.timeWindow,                           color: '#FFB547' },
            { label: 'COMPETITION',  value: data.competition,                          color: compColor  },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 + i * 0.12 }}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '10px', padding: '9px 10px', textAlign: 'center',
              }}
            >
              <p style={{
                fontFamily: FONT_MONO, fontSize: '7px',
                color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em',
                marginBottom: '4px', textTransform: 'uppercase',
              }}>{stat.label}</p>
              <p style={{
                fontFamily: FONT_MONO, fontSize: '11px',
                color: stat.color, fontWeight: 700,
              }}>{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Founding rate lock — bottom CTA hint */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          style={{
            background: 'rgba(0,212,255,0.05)',
            border: '1px solid rgba(0,212,255,0.18)',
            borderRadius: '10px', padding: '10px 14px', textAlign: 'center',
          }}
        >
          <p style={{
            fontFamily: FONT_MONO, fontSize: '7px',
            color: 'rgba(0,212,255,0.5)', letterSpacing: '0.12em',
            marginBottom: '4px', textTransform: 'uppercase',
          }}>FOUNDING 100™ RATE LOCKS AT</p>
          <p style={{
            fontFamily: FONT_MONO, fontSize: '15px',
            color: '#00D4FF', fontWeight: 700, letterSpacing: '0.06em',
            textShadow: '0 0 12px rgba(0,212,255,0.5)',
          }}>
            $14 · $39 · $79 /mo
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// ── CLOSE PANEL — Lock-In State ───────────────────────────────────────────────
function ClosePanel({ data }: { data: OpportunityData | null }) {
  return (
    <motion.div
      key="close"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'absolute', inset: 0, zIndex: 28,
        background: 'rgba(6,8,15,0.96)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '30px',
      }}
    >
      {/* Spotlight behind card */}
      <div style={{
        position: 'absolute',
        width: '400px', height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,212,255,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {data && (
        <motion.div
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, type: 'spring', stiffness: 220, damping: 22 }}
          style={{
            width: '70%', maxWidth: '290px',
            background: 'rgba(6,10,24,0.99)',
            border: '1px solid rgba(0,212,255,0.7)',
            borderRadius: '18px', padding: '26px 20px',
            boxShadow: '0 0 0 1px rgba(0,212,255,0.12), 0 0 60px rgba(0,212,255,0.28), 0 0 120px rgba(0,212,255,0.1)',
            marginBottom: '20px', textAlign: 'center',
            position: 'relative', zIndex: 2,
          }}
        >
          {/* Breathing float */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.8, repeat: Infinity }}
              style={{
                fontFamily: FONT_MONO, fontSize: '8px', color: '#00D4FF',
                letterSpacing: '0.22em', marginBottom: '16px',
                textTransform: 'uppercase',
                textShadow: '0 0 10px rgba(0,212,255,0.7)',
              }}
            >
              YOUR WINDOW IS OPEN
            </motion.p>

            {/* Score */}
            <p style={{
              fontFamily: FONT_MONO, fontSize: '56px', fontWeight: 700,
              color: '#00D4FF', lineHeight: 1,
              filter: 'drop-shadow(0 0 22px rgba(0,212,255,0.9)) drop-shadow(0 0 50px rgba(0,212,255,0.4))',
            }}>
              {data.vieScore.toFixed(1)}
            </p>
            <p style={{
              fontFamily: FONT_MONO, fontSize: '8px',
              color: 'rgba(0,212,255,0.4)', marginTop: '4px', marginBottom: '20px',
              letterSpacing: '0.12em',
            }}>
              VIE SCORE / 10
            </p>

            {/* Earnings */}
            <p style={{
              fontFamily: FONT_MONO, fontSize: '17px', fontWeight: 700,
              color: '#2BD97F',
              textShadow: '0 0 18px rgba(43,217,127,0.6)',
            }}>
              {data.earningsMin}–{data.earningsMax}
            </p>
            <p style={{
              fontFamily: FONT_MONO, fontSize: '10px',
              color: '#FFB547', marginTop: '6px',
              letterSpacing: '0.08em',
            }}>
              {data.timeWindow} remaining
            </p>
          </motion.div>
        </motion.div>
      )}

      {/* Directional CTA — clickable, navigates to predict with topic */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', zIndex: 2 }}
      >
        <motion.button
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          onClick={() => {
            const params = new URLSearchParams();
            if (data?.topicName) params.append('topic', data.topicName);
            const url = `/predict${params.toString() ? '?' + params.toString() : ''}`;
            window.history.pushState({}, '', url);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
          style={{
            background: 'none', border: '1px solid rgba(0,212,255,0.35)',
            borderRadius: '20px', padding: '8px 20px',
            fontFamily: FONT_MONO, fontSize: '9px', color: '#00D4FF',
            letterSpacing: '0.22em', textTransform: 'uppercase',
            textShadow: '0 0 10px rgba(0,212,255,0.5)',
            cursor: 'pointer',
            boxShadow: '0 0 16px rgba(0,212,255,0.12)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(0,212,255,0.1)';
            e.currentTarget.style.borderColor = 'rgba(0,212,255,0.7)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'none';
            e.currentTarget.style.borderColor = 'rgba(0,212,255,0.35)';
          }}
        >
          CONNECT TO CLAIM WINDOW
        </motion.button>
        {/* Arrow pointing down-right toward Blaze widget */}
        <motion.p
          animate={{ opacity: [0.3, 0.8, 0.3], y: [0, 4, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          style={{
            fontFamily: FONT_MONO, fontSize: '16px', color: 'rgba(0,212,255,0.6)',
          }}
        >
          ↘
        </motion.p>
      </motion.div>
    </motion.div>
  );
}


// ── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function FarsightHomePage() {
  // ── existing state ───────────────────────────────────────────────────────
  const [tokens,        setTokens]        = useState<Tok[]>([]);
  const [blazeTokens,   setBlazeTokens]   = useState<Tok[]>([]);
  const [chatMsgs,      setChatMsgs]      = useState<ChatMsg[]>([]);
  const [showInput,     setShowInput]     = useState(false);
  const [inputVal,      setInputVal]      = useState('');
  const [isFetching,    setIsFetching]    = useState(false);
  const [isTypingBlaze, setIsTypingBlaze] = useState(false);
  const [cursorOn,      setCursorOn]      = useState(true);

  const [sceneImage,   setSceneImage]   = useState('');
  const [sceneOpacity, setSceneOpacity] = useState(0);
  const [scenePhase,   setScenePhase]   = useState<Phase | null>(null);

  const [phase,           setPhase]           = useState<Phase>('name_ask');
  const [visitorName,     setVisitorName]     = useState('');
  const [visitorPlatform, setVisitorPlatform] = useState('');
  const [visitorNiche,    setVisitorNiche]    = useState('');

  // ── NEW: visualization state ─────────────────────────────────────────────
  const [visualPhase,      setVisualPhase]      = useState<VisualPhase>('idle');
  const [opportunityData,  setOpportunityData]  = useState<OpportunityData | null>(null);
  const [qualifyKeywords,  setQualifyKeywords]  = useState<string[]>([]);
  const opportunityDataRef = useRef<OpportunityData | null>(null);

  // ── existing refs ────────────────────────────────────────────────────────
  const phaseRef           = useRef<Phase>('name_ask');
  const visitorNameRef     = useRef('');
  const visitorPlatformRef = useRef('');
  const visitorNicheRef    = useRef('');
  const historyRef         = useRef<{ role: string; content: string }[]>([]);

  const cancelRef   = useRef(false);
  const hasRunRef   = useRef(false);
  const inputRef    = useRef<HTMLInputElement>(null);
  const bottomRef   = useRef<HTMLDivElement>(null);
  const chatMsgsRef = useRef<ChatMsg[]>([]);

  useEffect(() => { phaseRef.current           = phase;           }, [phase]);
  useEffect(() => { visitorNameRef.current     = visitorName;     }, [visitorName]);
  useEffect(() => { visitorPlatformRef.current = visitorPlatform; }, [visitorPlatform]);
  useEffect(() => { visitorNicheRef.current    = visitorNiche;    }, [visitorNiche]);
  useEffect(() => { chatMsgsRef.current        = chatMsgs;        }, [chatMsgs]);

  useEffect(() => {
    if (visitorName) {
      sessionStorage.setItem('farsight_visitor_context', JSON.stringify({
        name: visitorName, platform: visitorPlatform,
        niche: visitorNiche, history: chatMsgsRef.current,
      }));
    }
  }, [visitorName, visitorPlatform, visitorNiche, chatMsgs]);

  useEffect(() => {
    const t = setInterval(() => setCursorOn(v => !v), 530);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [tokens, blazeTokens, chatMsgs, showInput]);

  const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

  const revealImage = useCallback(async (url: string, ph: Phase) => {
    setSceneOpacity(0);
    await sleep(300);
    setSceneImage(url);
    setScenePhase(ph);
    await sleep(60);
    setSceneOpacity(1);
  }, []);

  const addTok = useCallback((tok: Omit<Tok, 'id'>) =>
    setTokens(prev => [...prev, { ...tok, id: nextId() }]), []);

  const addBlazeTok = useCallback((tok: Omit<Tok, 'id'>) =>
    setBlazeTokens(prev => [...prev, { ...tok, id: nextId() }]), []);

  const typeText = useCallback(async (
    text: string, color = '#ffffff', bold = false, speed: Speed = 'normal'
  ) => {
    const spd = SPD[speed];
    for (const ch of text) {
      if (cancelRef.current) return;
      addTok({ char: ch, color, bold, isNl: false });
      await sleep(Math.max(10, spd + Math.random() * 14 - 7));
    }
  }, [addTok]);

  const typeNl = useCallback(() =>
    addTok({ char: '', color: '', bold: false, isNl: true }), [addTok]);

  const typeBlazeReply = useCallback(async (text: string) => {
    setIsTypingBlaze(true);
    const spd = SPD['normal'];
    for (const ch of text) {
      if (cancelRef.current) break;
      addBlazeTok({ char: ch, color: '#ffffff', bold: false, isNl: false });
      await sleep(Math.max(10, spd + Math.random() * 10 - 5));
    }
    setIsTypingBlaze(false);
    const msg: ChatMsg = { role: 'blaze', text };
    setChatMsgs(prev => [...prev, msg]);
    chatMsgsRef.current = [...chatMsgsRef.current, msg];
    historyRef.current.push({ role: 'assistant', content: text });
    setBlazeTokens([]);
  }, [addBlazeTok]);

  const callChat = useCallback(async (
    message: string, ph: Phase, name: string, platform: string, niche: string
  ) => {
    const res = await fetch(FARSIGHT_CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: VB_ANON_KEY },
      body: JSON.stringify({
        message, phase: ph,
        visitorName: name, visitorPlatform: platform, visitorNiche: niche,
        history: historyRef.current.slice(-12),
      }),
    });
    const d = await res.json();
    return {
      reply:    d.response || d.reply || '',
      imageUrl: d.imageUrl || d.nicheImageUrl || null,
      beat6:    d.beat6    || false,
    };
  }, []);

  // ── NEW: fetch real VIE data ─────────────────────────────────────────────
  const fetchOpportunityData = useCallback(async (niche: string, platform: string) => {
    try {
      const nicheWords = niche.toLowerCase()
        .split(/\s+/)
        .filter(w => w.length > 3 && !['with', 'that', 'this', 'from', 'have', 'your'].includes(w));

      const { data: topics } = await supabase
        .from('vie_topics')
        .select('topic_name, virality_score, momentum, search_volume, category')
        .eq('is_active', true)
        .order('virality_score', { ascending: false })
        .limit(25);

      if (!topics || topics.length === 0) return;

      // Try to find a topic matching the niche
      let match = topics.find(t =>
        nicheWords.some(word =>
          t.topic_name?.toLowerCase().includes(word) ||
          t.category?.toLowerCase().includes(word)
        )
      );

      // Fallback: highest score topic
      if (!match) match = topics[0];

      const score = normalizeVIE(match.virality_score);
      const data: OpportunityData = {
        topicName:    match.topic_name,
        vieScore:     score,
        earningsMin:  getEarningsMin(score),
        earningsMax:  getEarningsMax(score),
        timeWindow:   getTimeWindow(match.momentum),
        competition:  getCompetition(match.search_volume),
        momentum:     match.momentum || 'Rising',
      };

      opportunityDataRef.current = data;
      setOpportunityData(data);
    } catch (err) {
      console.error('[fetchOpportunityData]', err);
    }
  }, []);

  // ── Opening sequence (unchanged) ────────────────────────────────────────
  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;
    cancelRef.current = false;
    sessionStorage.removeItem('farsight_visitor_context');

    (async () => {
      await sleep(600);
      await typeText('Hi.', '#ffffff', false, 'veryslow');
      await sleep(300);
      await typeText(" I'm Blaze.", '#00d4ff', false, 'veryslow');
      await sleep(900);
      typeNl(); typeNl();
      await typeText('Before we begin —', 'rgba(255,255,255,0.65)', false, 'slow');
      await sleep(700);
      typeNl(); typeNl();
      await typeText("may I ask who I'm speaking with?", '#ffffff', false, 'slow');
      await sleep(500);
      setShowInput(true);
      phaseRef.current = 'name_ask';
      setTimeout(() => inputRef.current?.focus(), 80);
    })();
    return () => { cancelRef.current = true; };
  }, []);

  // ── Submit handler ───────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const val = inputVal.trim();
    if (!val || isFetching || isTypingBlaze) return;
    setInputVal('');
    setShowInput(false);

    const ph  = phaseRef.current;
    const msg: ChatMsg = { role: 'user', text: val };
    setChatMsgs(p => [...p, msg]);
    chatMsgsRef.current = [...chatMsgsRef.current, msg];
    historyRef.current.push({ role: 'user', content: val });

    // ── name_ask ─────────────────────────────────────────────────────────
    if (ph === 'name_ask') {
      const name = val.split(' ')[0];
      setVisitorName(name); visitorNameRef.current = name;
      setIsFetching(true);
      let reply = ''; let imageUrl: string | null = null; let beat6 = false;
      try { ({ reply, imageUrl, beat6 } = await callChat(val, 'name_ask', name, '', '')); } catch {}
      if (!reply) reply = `${name} — right now a trend is forming. The first creator to post on it will earn $40,000 in brand deals, and Farsight already sees it 7 to 30 days before anyone else. How long have you been creating content?`;
      if (imageUrl) revealImage(imageUrl, 'name_ask');
      setIsFetching(false);
      await typeBlazeReply(reply);
      setPhase('platform_ask'); phaseRef.current = 'platform_ask';
      setShowInput(true); setTimeout(() => inputRef.current?.focus(), 80);
      return;
    }

    // ── platform_ask ──────────────────────────────────────────────────────
    if (ph === 'platform_ask') {
      // Extract platform for visualization
      const detectedPlatform = extractPlatform(val) || val.split(' ')[0];
      setQualifyKeywords([detectedPlatform]);

      setIsFetching(true);
      let reply = ''; let imageUrl: string | null = null; let beat6 = false;
      try { ({ reply, imageUrl, beat6 } = await callChat(val, 'platform_ask', visitorNameRef.current, '', '')); } catch {}
      if (!reply) reply = `That's real runway. What kind of content are you making — and where?`;
      if (imageUrl) revealImage(imageUrl, 'platform_ask');
      setIsFetching(false);
      await typeBlazeReply(reply);
      setPhase('niche_ask'); phaseRef.current = 'niche_ask';
      setShowInput(true); setTimeout(() => inputRef.current?.focus(), 80);
      return;
    }

    // ── niche_ask ─────────────────────────────────────────────────────────
    if (ph === 'niche_ask') {
      const detectedPlatform = extractPlatform(val);
      const platform         = detectedPlatform || 'your platform';
      setVisitorPlatform(platform); visitorPlatformRef.current = platform;
      setVisitorNiche(val);         visitorNicheRef.current    = val;

      // Build qualify keywords and transition to qualify panel
      const nicheKws = val.split(/\s+/).slice(0, 4).filter(w => w.length > 2);
      setQualifyKeywords(prev => {
        const combined = [...prev, ...nicheKws];
        return [...new Set(combined)].slice(0, 6);
      });
      setVisualPhase('qualify');

      // Background fetch — non-blocking, data ready before pitch response needed
      fetchOpportunityData(val, platform);

      setIsFetching(true); setBlazeTokens([]);
      let reply = ''; let imageUrl: string | null = null; let beat6 = false;
      try {
        ({ reply, imageUrl, beat6 } = await callChat(val, 'niche_ask', visitorNameRef.current, platform, val));
      } catch {}
      if (!reply) reply = `That space has real earning potential when the timing is right. What does a great month look like for you — views, income, brand deals?`;
      if (imageUrl) revealImage(imageUrl, 'niche_ask');
      setIsFetching(false);
      await typeBlazeReply(reply);
      setPhase('pitch'); phaseRef.current = 'pitch';
      setShowInput(true); setTimeout(() => inputRef.current?.focus(), 80);
      return;
    }

    // ── pitch ─────────────────────────────────────────────────────────────
    if (ph === 'pitch') {
      setIsFetching(true); setBlazeTokens([]);
      let reply = ''; let imageUrl: string | null = null; let beat6 = false;
      try {
        ({ reply, imageUrl, beat6 } = await callChat(
          val, 'pitch',
          visitorNameRef.current, visitorPlatformRef.current, visitorNicheRef.current
        ));
      } catch {}
      if (!reply) reply = `So the content isn't the problem — it's the timing. You're creating great content but you're guessing which topics will peak instead of knowing. If Farsight showed you exactly which topics were about to go viral — 7 to 30 days before they peaked — would that change what you posted this week?`;
      if (imageUrl) revealImage(imageUrl, 'pitch');
      setIsFetching(false);
      await typeBlazeReply(reply);

      // Transition to diagnose AFTER reply is typed
      setVisualPhase('diagnose');

      setPhase('followup'); phaseRef.current = 'followup';
      setShowInput(true); setTimeout(() => inputRef.current?.focus(), 80);
      return;
    }

    // ── followup — Beat 4+5+6 ─────────────────────────────────────────────
    setIsFetching(true); setBlazeTokens([]);
    let reply = ''; let imageUrl: string | null = null; let beat6 = false;
    try {
      ({ reply, imageUrl, beat6 } = await callChat(
        val, 'followup',
        visitorNameRef.current, visitorPlatformRef.current, visitorNicheRef.current
      ));
    } catch {}
    if (!reply) reply = `Right now in your niche a topic is scoring 9.1 on the VIE with an earning window opening in 5 days, and the Founding 100™ rate locks your access permanently at $14, $39, or $79 a month. The creators who move first don't just earn views — they're the ones brands pay $20,000 to $40,000 because they own the trend before anyone else. Click on my window and let me show you exactly how to capture it.`;
    if (imageUrl) revealImage(imageUrl, 'followup');
    setIsFetching(false);
    await typeBlazeReply(reply);

    // Transition to opportunity card after reply (use ref for immediate data check)
    setVisualPhase(opportunityDataRef.current ? 'opportunity' : 'diagnose');

    if (beat6) {
      await sleep(400);
      setVisualPhase('close');
      window.dispatchEvent(new CustomEvent('blaze:invite', {
        detail: { route: '/predict' }
      }));
      return;
    }

    setShowInput(true); setTimeout(() => inputRef.current?.focus(), 80);
  };

  const placeholder = ({
    name_ask:     'Your name...',
    platform_ask: '2 years, just starting, since 2020...',
    niche_ask:    'Fitness on YouTube, gaming on TikTok...',
    pitch:        'More views, income, brand deals...',
    followup:     'Tell me more...',
  } as Record<string, string>)[phaseRef.current] ?? 'Your response...';

  const showNarrativeCursor = tokens.length > 0 && !showInput
    && blazeTokens.length === 0 && !isTypingBlaze;

  return (
    <div style={{ minHeight: '100vh', background: '#06080F', display: 'flex', overflow: 'hidden' }}>
      <Navigation />

      {/* ── LEFT PANEL (unchanged) ────────────────────────────────────── */}
      <div style={{
        width: '60%', minHeight: '100vh',
        padding: 'clamp(88px,12vh,120px) 5% 220px 8%',
        position: 'relative', zIndex: 10, overflowY: 'auto', flexShrink: 0,
      }}>
        <div style={{
          fontSize: 'clamp(20px, 2.8vw, 32px)', lineHeight: 1.65,
          fontFamily: FONT_SYNE, letterSpacing: '-0.01em',
        }}>
          {tokens.map(tok =>
            tok.isNl ? <br key={tok.id} /> : (
              <span key={tok.id} style={{ color: tok.color, fontWeight: tok.bold ? 700 : 400 }}>
                {tok.char}
              </span>
            )
          )}
          {showNarrativeCursor && (
            <span style={{ color: '#00d4ff', opacity: cursorOn ? 1 : 0, transition: 'opacity 0.1s', marginLeft: '2px' }}>|</span>
          )}
        </div>

        {chatMsgs.length > 0 && (
          <div style={{ marginTop: '48px' }}>
            {chatMsgs.map((msg, i) =>
              msg.role === 'user' ? (
                <div key={i} style={{
                  textAlign: 'right', marginBottom: '8px',
                  color: 'rgba(255,255,255,0.45)',
                  fontSize: 'clamp(15px, 1.9vw, 22px)',
                  fontFamily: FONT_SYNE, fontStyle: 'italic', lineHeight: 1.5,
                }}>{msg.text}</div>
              ) : (
                <div key={i} style={{
                  marginTop: '32px', marginBottom: '8px', color: '#ffffff',
                  fontSize: 'clamp(18px, 2.4vw, 28px)',
                  fontFamily: FONT_SYNE, lineHeight: 1.65,
                }}>{msg.text}</div>
              )
            )}

            {(isTypingBlaze || isFetching) && (
              <div style={{
                marginTop: '32px', color: '#ffffff',
                fontSize: 'clamp(18px, 2.4vw, 28px)',
                fontFamily: FONT_SYNE, lineHeight: 1.65,
              }}>
                {blazeTokens.map(tok => (
                  <span key={tok.id} style={{ color: tok.color }}>{tok.char}</span>
                ))}
                {isFetching && blazeTokens.length === 0 && (
                  <span style={{ display: 'inline-flex', gap: '5px', marginLeft: '4px', verticalAlign: 'middle' }}>
                    {[0,1,2].map(i => (
                      <span key={i} style={{
                        display: 'inline-block', width: '7px', height: '7px',
                        borderRadius: '50%', background: '#00d4ff', opacity: 0.6,
                        animation: `blazeThink 1.1s ease-in-out ${i * 0.22}s infinite`,
                      }} />
                    ))}
                  </span>
                )}
                {isTypingBlaze && (
                  <span style={{ opacity: cursorOn ? 1 : 0, color: '#00d4ff', transition: 'opacity 0.1s' }}>|</span>
                )}
              </div>
            )}

            {isFetching && (
              <div style={{
                marginTop: '16px', color: 'rgba(0,212,255,0.5)',
                fontSize: '11px', fontFamily: FONT_MONO,
                letterSpacing: '0.12em', animation: 'fadeUp 0.4s ease both',
              }}>
                {phaseRef.current === 'niche_ask'    && 'BLAZE IS SCANNING YOUR NICHE...'}
                {phaseRef.current === 'platform_ask' && 'BLAZE IS ANALYZING...'}
                {phaseRef.current === 'pitch'        && 'BLAZE IS CALCULATING WINDOWS...'}
                {phaseRef.current === 'followup'     && 'LOADING INTELLIGENCE FEED...'}
              </div>
            )}
          </div>
        )}

        {showInput && (
          <div style={{ marginTop: '44px', animation: 'fadeUp 0.5s ease both' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '14px',
              borderBottom: '1px solid rgba(255,255,255,0.18)',
              paddingBottom: '10px', maxWidth: '560px',
            }}>
              <span style={{ color: 'rgba(255,255,255,0.28)', fontFamily: FONT_MONO, fontSize: '14px', flexShrink: 0 }}>↳</span>
              <input
                ref={inputRef}
                type="text" value={inputVal}
                onChange={e => setInputVal(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder={placeholder}
                disabled={isFetching || isTypingBlaze}
                autoFocus
                style={{
                  flex: 1, background: 'transparent', border: 'none', outline: 'none',
                  color: '#ffffff', fontSize: 'clamp(17px, 2.3vw, 26px)',
                  fontFamily: FONT_SYNE, caretColor: '#00d4ff',
                  opacity: isFetching || isTypingBlaze ? 0.35 : 1,
                }}
              />
            </div>
            <div style={{
              marginTop: '8px', color: 'rgba(255,255,255,0.15)',
              fontSize: '10px', fontFamily: FONT_MONO, letterSpacing: '0.1em',
            }}>ENTER TO SEND</div>
          </div>
        )}

        <div ref={bottomRef} style={{ height: '1px' }} />
      </div>

      {/* ── RIGHT PANEL — Opportunity Engine ─────────────────────────── */}
      <div style={{
        width: '40%', position: 'fixed', right: 0, top: 0, bottom: 0,
        zIndex: 5, overflow: 'hidden', background: '#000',
      }}>
        {/* Left edge blend */}
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: '120px',
          background: 'linear-gradient(to right, #06080F 0%, rgba(6,8,15,0.8) 50%, transparent 100%)',
          pointerEvents: 'none', zIndex: 35,
        }} />

        {/* Eye loop — base atmosphere */}
        <video src={EYE_LOOP_URL} autoPlay loop muted playsInline
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', objectPosition: 'center',
            opacity: visualPhase === 'idle' ? 0.06 : 0.03,
            transition: 'opacity 1.5s ease',
          }}
        />

        {/* Scene image — atmospheric layer, dims as viz takes over */}
        {sceneImage && (
          <img src={sceneImage} alt=""
            style={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              objectFit: 'cover', objectPosition: 'center',
              opacity: visualPhase === 'idle' || visualPhase === 'qualify'
                ? sceneOpacity * 0.5
                : sceneOpacity * 0.12,
              transition: 'opacity 2s ease',
            }}
          />
        )}

        {/* ── VISUALIZATION LAYER ── */}
        <AnimatePresence mode="wait">
          {visualPhase === 'idle' && <IdlePanel key="idle" />}

          {visualPhase === 'qualify' && (
            <QualifyPanel key="qualify" keywords={qualifyKeywords} />
          )}

          {visualPhase === 'diagnose' && (
            <DiagnosePanel
              key="diagnose"
              platform={visitorPlatform}
              niche={visitorNiche}
            />
          )}

          {visualPhase === 'opportunity' && opportunityData && (
            <OpportunityPanel key="opportunity" data={opportunityData} />
          )}

          {visualPhase === 'close' && (
            <ClosePanel key="close" data={opportunityData} />
          )}
        </AnimatePresence>

        {/* Name glow overlay (name_ask phase only) */}
        {scenePhase === 'name_ask' && visitorName && sceneOpacity > 0 && (
          <div style={{
            position: 'absolute', top: '50%', left: '120px', right: '20px',
            transform: 'translateY(-50%)',
            zIndex: 30, textAlign: 'center',
            opacity: sceneOpacity, transition: 'opacity 2s ease', pointerEvents: 'none',
          }}>
            <span style={{
              color: '#ffffff', fontSize: 'clamp(32px, 4vw, 56px)',
              fontFamily: FONT_SYNE, fontWeight: 300,
              letterSpacing: '0.25em', textTransform: 'uppercase',
              textShadow: '0 0 40px rgba(0,212,255,0.9), 0 0 80px rgba(0,212,255,0.4), 0 2px 4px rgba(0,0,0,0.8)',
            }}>{visitorName}</span>
          </div>
        )}

        {/* Phase badge */}
        {scenePhase && sceneImage && sceneOpacity > 0 && visualPhase === 'idle' && (
          <div style={{
            position: 'absolute', top: '72px', right: '20px', zIndex: 30,
            background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)',
            borderRadius: '20px', padding: '3px 10px',
            color: 'rgba(0,212,255,0.5)', fontSize: '9px',
            fontFamily: FONT_MONO, letterSpacing: '0.1em',
          }}>
            {scenePhase === 'name_ask'     && 'AI-GENERATED · CREATOR'}
            {scenePhase === 'platform_ask' && 'AI-GENERATED · CREATOR'}
            {scenePhase === 'niche_ask'    && `AI-GENERATED · ${visitorNiche.toUpperCase().slice(0, 20)}`}
            {scenePhase === 'pitch'        && 'FARSIGHT™'}
            {scenePhase === 'followup'     && 'FARSIGHT™'}
          </div>
        )}

        {/* Bottom vignette */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(6,8,15,0.25) 0%, transparent 25%, transparent 75%, rgba(6,8,15,0.45) 100%)',
          pointerEvents: 'none', zIndex: 10,
        }} />
      </div>

      <style>{`
        @keyframes blazeThink { 0%,80%,100%{transform:scale(0);opacity:0}40%{transform:scale(1);opacity:0.7} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}