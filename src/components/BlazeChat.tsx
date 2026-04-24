import { useState, useEffect, useRef, useCallback } from 'react';
import { requestBlazeScroll, blazeNavigate, normalizeTopic } from '../utils/blazeScroll';

const BLAZE_IDLE_URL  = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4';
const BLAZE_TOKEN_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/blaze-token';
const VB_ANON_KEY     = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';
const FONT_MONO       = "'Space Mono', monospace";

const IDLE_W = 72;
const IDLE_H = 96;
const LIVE_W = 160;
const LIVE_H = 213;

// Page route map for keyword detection and CLIENT_TOOL_CALL
const PAGE_ROUTE_MAP: Record<string, string> = {
  pricing:        '/pricing',
  predict:        '/predict',
  create:         '/create-studio',
  'create-studio':'/create-studio',
  watch:          '/watch',
  earn:           '/opportunity',
  branddeals:     '/brand-deals',
  'brand-deals':  '/brand-deals',
  b2b:            '/b2b',
};

// Keyword → route map for user message detection
const KEYWORD_ROUTE_MAP: Array<{ test: (t: string) => boolean; route: string }> = [
  { test: t => t.includes('brand deal') || t.includes('sponsor'),                    route: '/brand-deals' },
  { test: t => t.includes('agency')     || t.includes('b2b'),                        route: '/b2b' },
  { test: t => t.includes('pric')       || t.includes('founding') || t.includes('plan'), route: '/pricing' },
  { test: t => t.includes('predict')    || t.includes('trend'),                       route: '/predict' },
  { test: t => t.includes('creat')      || t.includes('studio')   || t.includes('video'), route: '/create-studio' },
  { test: t => t.includes('watch')      || t.includes('theater'),                     route: '/watch' },
];

type BlazeStatus = 'idle' | 'invited' | 'connecting' | 'live' | 'error';

let _blazeActive = false;

export default function BlazeChat() {
  const [status,     setStatus]     = useState<BlazeStatus>('idle');
  const [textInput,  setTextInput]  = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const anamClientRef = useRef<any>(null);
  const blazeIdleRef  = useRef<HTMLVideoElement>(null);
  const blazeVideoRef = useRef<HTMLVideoElement>(null);
  const connRef       = useRef(false);
  const autoRouteRef  = useRef<string | null>(null);

  const isLive       = status === 'live';
  const isConnecting = status === 'connecting';
  const widgetW      = isLive ? LIVE_W : IDLE_W;
  const videoH       = isLive ? LIVE_H : IDLE_H;

  const borderColor = {
    idle:       '#00ff88',
    invited:    '#00d4ff',
    connecting: '#00d4ff',
    live:       '#10b981',
    error:      '#ef4444',
  }[status];

  const labelText = {
    idle:       'Connect Live to Blaze',
    invited:    'Connect Now →',
    connecting: 'Connecting...',
    live:       '● Live',
    error:      'Retry',
  }[status];

  const pulseAnim = {
    idle:       'blazeIdlePulse 2s infinite',
    invited:    'blazeInvitePulse 0.9s infinite',
    connecting: 'blazeConnectPulse 1.2s infinite',
    live:       'blazeLivePulse 2.5s infinite',
    error:      'none',
  }[status];

  const startBlaze = useCallback(async () => {
    if (connRef.current) return;
    connRef.current = true;
    setStatus('connecting');

    try {
      const stored = sessionStorage.getItem('farsight_visitor_context');
      const ctx    = stored ? JSON.parse(stored) : null;

      const tokenRes = await fetch(BLAZE_TOKEN_URL, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${VB_ANON_KEY}` },
        body: JSON.stringify({
          visitorName:     ctx?.name     || '',
          visitorPlatform: ctx?.platform || '',
          visitorNiche:    ctx?.niche    || '',
          firstMessage:    ctx?.blazeFirstMessage || '',
        }),
      });
      if (!tokenRes.ok) throw new Error(`Token ${tokenRes.status}`);
      const { sessionToken } = await tokenRes.json();
      if (!sessionToken) throw new Error('No session token');

      const { createClient: createAnamClient, AnamEvent } =
        await import('https://esm.sh/@anam-ai/js-sdk@latest');

      const client = createAnamClient(sessionToken);
      anamClientRef.current = client;

      // ─── Page context injection ───────────────────────────────────────────
      // blaze:page-ready fires from the active page when its topics are ready.
      // We tell Blaze what's on screen so she can reference topics by name.
      const onPageReady = (e: Event) => {
        const topics   = (e as CustomEvent).detail?.topics   as string[];
        const pageName = (e as CustomEvent).detail?.pageName as string;
        if (!topics?.length || !anamClientRef.current) return;
        try {
          anamClientRef.current.addContext(
            `The user is now viewing the Farsight ${pageName || 'Predict'} page. ` +
            `These live trending topics are visible on screen right now, ranked by VIE score: ` +
            `${topics.slice(0, 12).join(', ')}. ` +
            `When you mention any of these topics by name, the page will automatically scroll to it. ` +
            `Use exact topic names when directing the user to a specific opportunity.`
          );
          console.log('[Blaze] page context injected:', topics.length, 'topics');
        } catch (e) { console.warn('[Blaze] page-ready context:', e); }
      };
      window.addEventListener('blaze:page-ready', onPageReady);

      // ─── CONNECTION_ESTABLISHED ───────────────────────────────────────────
      client.addListener('CONNECTION_ESTABLISHED', () => {
        setStatus('live');
        connRef.current = false;
        if (blazeIdleRef.current)  blazeIdleRef.current.style.display  = 'none';
        if (blazeVideoRef.current) blazeVideoRef.current.style.display = 'block';

        // If an auto-route was queued before connect, navigate now via contract
        const route = autoRouteRef.current
          || sessionStorage.getItem('blaze_autoconnect_route')
          || null;
        if (route) {
          autoRouteRef.current = null;
          sessionStorage.removeItem('blaze_autoconnect_route');
          // Navigate only — no scroll target, let the page load naturally
          setTimeout(() => blazeNavigate(route, 0), 2500);
        }
      });

      // ─── SESSION_READY — fires talk() per permanent S103 rule ────────────
      client.addListener(AnamEvent.SESSION_READY, () => {
        const fresh    = sessionStorage.getItem('farsight_visitor_context');
        const freshCtx = fresh ? JSON.parse(fresh) : null;
        const evaluation = freshCtx?.blazeEvaluation || null;

        if (evaluation) {
          console.log('[Blaze] SESSION_READY speaking evaluation');
          try { client.talk(evaluation); } catch (e) { console.warn('[Blaze] talk:', e); }
        } else if (ctx?.history && ctx.history.length > 0) {
          const transcript = ctx.history
            .map((m: { role: string; text: string }) =>
              `${m.role === 'user' ? (ctx.name || 'Visitor') : 'Blaze'}: ${m.text}`
            ).join('\n');
          try { client.addContext(`Prior conversation context:\n${transcript}`); }
          catch (e) { console.warn('[Blaze] addContext:', e); }
        }
      });

      client.addListener('AVATAR_TALKING_STARTED', () => setIsSpeaking(true));
      client.addListener('AVATAR_TALKING_STOPPED', () => setIsSpeaking(false));

      client.addListener('CLIENT_TOOL_CALL', (toolCall: any) => {
        if (toolCall.tool_name === 'navigateTo') {
          const page      = (toolCall.parameters?.page || '').toLowerCase();
          const sectionId = toolCall.parameters?.sectionId || null;
          const topic     = toolCall.parameters?.topic     || null;
          const route     = PAGE_ROUTE_MAP[page];
          if (route) {
            requestBlazeScroll({ route, sectionId, topic });
          }
        }

        if (toolCall.tool_name === 'scrollToTopic') {
          const topic = toolCall.parameters?.topic || null;
          console.log('[Blaze] scrollToTopic called, topic:', topic);
          if (topic) {
            requestBlazeScroll({
              route: window.location.pathname,
              topic,
            });
            console.log('[Blaze] requestBlazeScroll fired, pathname:', window.location.pathname);
          }
        }
      });

      // ─── MESSAGE_HISTORY_UPDATED ──────────────────────────────────────────
      client.addListener('MESSAGE_HISTORY_UPDATED', (messages: any[]) => {

        // ── Scroll-to-topic: Blaze mentions a topic by name ─────────────────
        try {
          const pageCtxRaw = sessionStorage.getItem('blaze_page_context');
          if (pageCtxRaw) {
            const topics = JSON.parse(pageCtxRaw) as string[];
            const lastMessages = [...messages].slice(-4);
            const combined = lastMessages
              .filter((m: any) => typeof m.content === 'string')
              .map((m: any) => (m.content as string).toLowerCase())
              .join(' ');
            if (combined && topics.length > 0) {
              const content = combined;
              const stripPunct = (s: string) => s.replace(/[^a-z0-9\s]/g, '').trim();
              const cleanContent = stripPunct(content);
              const match = topics.find(t => cleanContent.includes(stripPunct(t.toLowerCase())));
              if (match) {
                console.log('[Blaze] speech match scroll:', match);
                requestBlazeScroll({
                  route: window.location.pathname,
                  topic: normalizeTopic(match),
                });
              }
            }
          }
        } catch (e) { console.warn('[Blaze] scroll-to-topic:', e); }

        // ── Keyword navigation: user mentions a page intent ──────────────────
        const lastUser = [...messages].reverse().find((m: any) => m.role === 'user');
        if (!lastUser) return;
        const t = (lastUser.content || '').toLowerCase();
        const found = KEYWORD_ROUTE_MAP.find(entry => entry.test(t));
        if (found) {
          // Navigate via contract — gives resolver a chance to scroll to
          // an optional target if one is set, otherwise just navigates.
          requestBlazeScroll({ route: found.route });
        }
      });

      // ─── CONNECTION_CLOSED ────────────────────────────────────────────────
      client.addListener('CONNECTION_CLOSED', () => {
        setStatus('idle');
        setIsSpeaking(false);
        connRef.current      = false;
        _blazeActive         = false;
        autoRouteRef.current = null;
        window.removeEventListener('blaze:page-ready', onPageReady);
        if (blazeIdleRef.current)  blazeIdleRef.current.style.display  = 'block';
        if (blazeVideoRef.current) blazeVideoRef.current.style.display = 'none';
        sessionStorage.removeItem('farsight_visitor_context');
        sessionStorage.removeItem('blaze_evaluation_pending');
        sessionStorage.removeItem('blaze_pending_scroll');
      });

      if (blazeVideoRef.current) {
        client.streamToVideoElement('blaze-video-stream').catch(console.error);
      }

    } catch (err) {
      console.error('[Blaze]', err);
      setStatus('error');
      connRef.current = false;
      _blazeActive    = false;
    }
  }, []);

  const stopBlaze = useCallback(() => {
    if (anamClientRef.current) {
      try { anamClientRef.current.stopStreaming(); } catch (_) {}
      anamClientRef.current = null;
    }
    setStatus('idle');
    setIsSpeaking(false);
    connRef.current      = false;
    autoRouteRef.current = null;
    _blazeActive         = false;
    if (blazeIdleRef.current)  blazeIdleRef.current.style.display  = 'block';
    if (blazeVideoRef.current) blazeVideoRef.current.style.display = 'none';
  }, []);

  // ─── blaze:evaluation-ready ────────────────────────────────────────────────
  useEffect(() => {
    const onEvaluationReady = (e: Event) => {
      const { evaluation } = (e as CustomEvent).detail || {};
      if (!evaluation) return;

      if (anamClientRef.current) {
        console.log('[Blaze] evaluation-ready: speaking on live session');
        try { anamClientRef.current.talk(evaluation); }
        catch (err) { console.warn('[Blaze] talk evaluation-ready:', err); }
      } else if (!_blazeActive) {
        console.log('[Blaze] evaluation-ready: auto-connecting');
        _blazeActive = true;
        startBlaze();
      }
    };
    window.addEventListener('blaze:evaluation-ready', onEvaluationReady);
    return () => window.removeEventListener('blaze:evaluation-ready', onEvaluationReady);
  }, [startBlaze]);

  // ─── blaze:invite ─────────────────────────────────────────────────────────
  useEffect(() => {
    const onInvite = (e: Event) => {
      const detail = (e as CustomEvent).detail || {};
      const route  = detail.route;
      if (route) {
        autoRouteRef.current = route;
        sessionStorage.setItem('blaze_autoconnect_route', route);
      }
      setStatus(s => s === 'idle' ? 'invited' : s);
      if (detail.autoConnect && !_blazeActive) {
        _blazeActive = true;
        startBlaze();
      }
    };
    window.addEventListener('blaze:invite', onInvite);
    return () => window.removeEventListener('blaze:invite', onInvite);
  }, [startBlaze]);

  // ─── blaze:autoconnect ────────────────────────────────────────────────────
  useEffect(() => {
    const onAutoConnect = (e: Event) => {
      const route = (e as CustomEvent).detail?.route || '/predict';
      autoRouteRef.current = route;
      sessionStorage.setItem('blaze_autoconnect_route', route);
      if (!_blazeActive) { _blazeActive = true; startBlaze(); }
    };
    window.addEventListener('blaze:autoconnect', onAutoConnect);
    return () => window.removeEventListener('blaze:autoconnect', onAutoConnect);
  }, [startBlaze]);

  // ─── blaze:navigate-to ────────────────────────────────────────────────────
  // External components can dispatch this event to trigger nav + optional scroll.
  // e.g. window.dispatchEvent(new CustomEvent('blaze:navigate-to', {
  //        detail: { route: '/predict', topic: 'fitness-trends' }
  //      }))
  useEffect(() => {
    const onNavigateTo = (e: Event) => {
      const { route, sectionId, topic } = (e as CustomEvent).detail || {};
      if (route) requestBlazeScroll({ route, sectionId, topic });
    };
    window.addEventListener('blaze:navigate-to', onNavigateTo);
    return () => window.removeEventListener('blaze:navigate-to', onNavigateTo);
  }, []);

  const handleClick = useCallback(() => {
    if (status === 'live' || status === 'connecting') return;
    if (_blazeActive) return;
    if (sessionStorage.getItem('blaze_evaluation_pending') === 'true') return;
    _blazeActive = true;
    startBlaze();
  }, [status, startBlaze]);

  const sendText = useCallback(() => {
    const t = textInput.trim();
    if (!t || !anamClientRef.current) return;
    try { anamClientRef.current.talk(t); } catch (e) { console.warn('[Blaze] talk:', e); }
    setTextInput('');
  }, [textInput]);

  return (
    <>
      <div
        className="fixed z-50"
        style={{ bottom: '16px', right: '12px', cursor: isLive ? 'default' : 'pointer', userSelect: 'none' }}
        onClick={isLive ? undefined : handleClick}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>

          <div style={{
            width: widgetW, borderRadius: '10px', overflow: 'hidden',
            border: `2px solid ${borderColor}`, animation: pulseAnim,
            transition: 'width 0.4s ease, border-color 0.3s ease', background: '#000',
          }}>

            <div style={{ width: '100%', height: videoH, position: 'relative', transition: 'height 0.4s ease', flexShrink: 0 }}>
              <video ref={blazeIdleRef} src={BLAZE_IDLE_URL} autoPlay loop muted playsInline
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              <video ref={blazeVideoRef} id="blaze-video-stream" autoPlay playsInline
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'none' }} />

              {isConnecting && (
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  padding: '10px 0 8px',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
                  zIndex: 10, pointerEvents: 'none',
                }}>
                  <div style={{
                    color: '#00d4ff', fontSize: '8px', fontFamily: FONT_MONO,
                    letterSpacing: '0.12em', animation: 'connectPulse 1.2s ease infinite',
                  }}>CONNECTING</div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 4, height: 4, borderRadius: '50%', background: '#00d4ff',
                        animation: `blazeDot 1.1s ease-in-out ${i * 0.22}s infinite`,
                      }} />
                    ))}
                  </div>
                </div>
              )}

              {status === 'error' && (
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: '6px', background: 'rgba(0,0,0,0.7)',
                }}>
                  <span style={{ color: '#ef4444', fontSize: '10px', fontFamily: FONT_MONO }}>Failed</span>
                  <button onClick={(e) => { e.stopPropagation(); connRef.current = false; _blazeActive = false; startBlaze(); }}
                    style={{ padding: '4px 10px', borderRadius: '6px', background: '#ef444420', border: '1px solid #ef4444', color: '#ef4444', cursor: 'pointer', fontSize: '10px' }}>
                    Retry
                  </button>
                </div>
              )}
            </div>

            {isLive && (
              <>
                <div style={{
                  height: 40, background: '#06080f', borderTop: '1px solid #ffffff0f',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 10px',
                }}>
                  <div style={{ display: 'flex', gap: '2px', alignItems: 'center', height: '20px' }}>
                    {[0,1,2,3,4].map(i => (
                      <div key={i} style={{
                        width: 3, background: '#10b981', borderRadius: 2,
                        height: isSpeaking ? undefined : '3px',
                        animation: isSpeaking ? `waveBar 0.7s ease-in-out ${i * 0.1}s infinite` : 'none',
                        transition: 'height 0.2s ease',
                      }} />
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <button onClick={(e) => { e.stopPropagation(); stopBlaze(); }} title="End session"
                      style={{
                        width: 26, height: 26, borderRadius: '50%',
                        background: '#ef444418', border: '1px solid #ef4444',
                        color: '#ef4444', fontSize: '15px', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
                      }}>×</button>
                  </div>
                </div>

                <div style={{
                  height: 36, background: '#06080f', borderTop: '1px solid #ffffff0a',
                  display: 'flex', alignItems: 'center', padding: '0 8px', gap: '6px',
                }}>
                  <input
                    value={textInput}
                    onChange={e => setTextInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') sendText(); }}
                    onClick={e => e.stopPropagation()}
                    placeholder="Type to Blaze..."
                    style={{
                      flex: 1, background: 'transparent', border: 'none', outline: 'none',
                      color: '#fff', fontSize: '10px', fontFamily: FONT_MONO, caretColor: '#10b981',
                    }}
                  />
                  {textInput.trim() && (
                    <button onClick={(e) => { e.stopPropagation(); sendText(); }}
                      style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer', fontSize: '12px', padding: 0, lineHeight: 1 }}>↵</button>
                  )}
                </div>
              </>
            )}
          </div>

          <div style={{
            background: 'rgba(0,0,0,0.78)', border: `1px solid ${borderColor}55`,
            borderRadius: '8px', padding: '3px 8px', backdropFilter: 'blur(4px)',
            maxWidth: isLive ? LIVE_W : 130, textAlign: 'center', transition: 'max-width 0.4s ease',
          }}>
            <div style={{
              color: borderColor,
              fontSize: status === 'idle' || status === 'invited' ? '9px' : '10px',
              fontWeight: 700, letterSpacing: '0.3px', whiteSpace: 'nowrap',
              animation: isConnecting ? 'connectPulse 1.2s ease infinite' : 'none',
            }}>
              {labelText}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blazeIdlePulse {
          0%,100% { box-shadow: 0 0 8px #00ff88, 0 0 20px #00ff8844; border-color: #00ff88; }
          50%      { box-shadow: 0 0 16px #00ff88, 0 0 40px #00ff8866; border-color: #44ffaa; }
        }
        @keyframes blazeInvitePulse {
          0%,100% { box-shadow: 0 0 14px #00d4ff, 0 0 36px #00d4ff66; border-color: #00d4ff; }
          50%      { box-shadow: 0 0 28px #00d4ff, 0 0 70px #00d4ff99; border-color: #55eeff; }
        }
        @keyframes blazeConnectPulse {
          0%,100% { box-shadow: 0 0 8px #00d4ff44; border-color: #00d4ff; opacity: 0.7; }
          50%      { box-shadow: 0 0 22px #00d4ff88; border-color: #44e4ff; opacity: 1; }
        }
        @keyframes blazeLivePulse {
          0%,100% { box-shadow: 0 0 8px #10b98144; border-color: #10b981; }
          50%      { box-shadow: 0 0 18px #10b98166; border-color: #34d399; }
        }
        @keyframes connectPulse {
          0%,100% { opacity: 0.35; }
          50%      { opacity: 1; }
        }
        @keyframes blazeDot {
          0%,80%,100% { transform: scale(0); opacity: 0; }
          40%          { transform: scale(1); opacity: 0.85; }
        }
        @keyframes waveBar {
          0%,100% { height: 3px; }
          50%      { height: 18px; }
        }
      `}</style>
    </>
  );
}