import { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, Send, BrainCircuit,
  BookmarkCheck, Zap, ChevronRight, RotateCcw, Save, Rocket, TrendingUp
} from 'lucide-react';
import type { PredictOpportunity } from './FeaturedOpportunityPanel';

const SUPABASE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co';
const ANON_KEY     = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';
const AUTH_HEADERS = { 'Content-Type':'application/json', 'Authorization':`Bearer ${ANON_KEY}`, 'apikey':ANON_KEY };

// MC-matched easing
const MC_EASE = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
const MC_DUR  = '0.42s';
const MC_TRANSITION = `left ${MC_DUR} ${MC_EASE}, top ${MC_DUR} ${MC_EASE}, width ${MC_DUR} ${MC_EASE}, height ${MC_DUR} ${MC_EASE}, opacity 0.28s ease, border-radius ${MC_DUR} ${MC_EASE}`;

// Vignette light enough that Predict cards show through
const VIGNETTE = 'rgba(2,4,10,0.55)';

const MC_GLOW = 'inset 0 0 0 1px rgba(162,246,255,0.30), inset 0 0 0 3px rgba(12,18,28,0.95), 0 0 40px rgba(162,246,255,0.09), 0 24px 80px rgba(0,0,0,0.60)';

// Nav bar height — panel starts below this
const NAV_H = 72;
// Space to leave at the bottom (~1 inch)
const BOT_GAP = 96;

interface BriefSections { hook:string; angle:string; format:string; audience:string; opening_beat:string; }
interface ChatMessage   { role:'user'|'blaze'; content:string; }
interface Props {
  opportunity: PredictOpportunity;
  onClose:     () => void;
  originRect?: DOMRect | null;
}

function pct(v?:number|null,fb=0){ if(v==null)return fb; return Math.max(0,Math.min(100,Math.round(v<=1?v*100:v))); }
function compact(v?:number|null){ if(v==null)return'—'; if(v>=1e6)return`${(v/1e6).toFixed(1)}M`; if(v>=1e3)return`${Math.round(v/1e3)}K`; return String(Math.round(v)); }
function toTitle(s:string){ return s.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()); }
function crowdColor(b?:string|null){ if(b==='low')return'#6EE7B7'; if(b==='high')return'#FCA5A5'; return'#FDE68A'; }
const emptyBrief=():BriefSections=>({hook:'',angle:'',format:'',audience:'',opening_beat:''});

export default function CreatorBriefModal({ opportunity, onClose, originRect }: Props) {
  const [brief,        setBrief]        = useState<BriefSections>(emptyBrief());
  const [briefLoading, setBriefLoading] = useState(true);
  const [scriptBeats,  setScriptBeats]  = useState<string[]>([]);
  const [savedBrief,   setSavedBrief]   = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput,    setChatInput]    = useState('');
  const [chatLoading,  setChatLoading]  = useState(false);
  const [mounted,      setMounted]      = useState(false);
  const [activeSection,setActiveSection]= useState<string>('hook');
  const [nextStepPrompt, setNextStepPrompt] = useState('What creative direction would you like to take with the hook?');
  const [confirmedSections, setConfirmedSections] = useState<Set<keyof BriefSections>>(new Set());

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLTextAreaElement>(null);

  const confidence = pct(opportunity.realization_probability ?? opportunity.prediction_confidence_score, 74);
  const upside = opportunity.modeled_upside_label
    || (opportunity.modeled_upside_high ? `$${compact(opportunity.modeled_upside_low)}–$${compact(opportunity.modeled_upside_high)}` : 'Opportunity forming');

  // ── Compute panel geometry in px so MC transition works cleanly ───────
  const vw = typeof window !== 'undefined' ? window.innerWidth  : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;

  // Final resting position — 82% wide, below nav, ~1 inch above bottom
  const F = {
    left:   Math.round(vw * 0.09),          // 9% from left  → 82% wide → 9% right margin
    top:    NAV_H,
    width:  Math.round(vw * 0.82),
    height: vh - NAV_H - BOT_GAP,
  };

  // Origin — starts at card rect, or card-sized center
  const O = originRect ? {
    left:   Math.round(originRect.left),
    top:    Math.round(originRect.top),
    width:  Math.round(originRect.width),
    height: Math.round(originRect.height),
  } : {
    left:   Math.round(vw * 0.30),
    top:    Math.round(vh * 0.36),
    width:  Math.round(vw * 0.40),
    height: Math.round(vh * 0.22),
  };

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 16);
    document.body.style.overflow = 'hidden';
    return () => { clearTimeout(t); document.body.style.overflow = ''; };
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior:'smooth' }); }, [chatMessages, chatLoading]);

  // ── Brief generation ──────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      setBriefLoading(true);
      try {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/generate-create-brief`, {
          method:'POST', headers:AUTH_HEADERS,
          body: JSON.stringify({
            client_id:'farsight', topic:opportunity.topic_name,
            category:opportunity.category||'', trajectory_state:opportunity.trajectory_state||'',
            crowding_risk_band:opportunity.crowding_risk_band||'',
            time_to_peak_hours:opportunity.time_to_peak_hours||null,
            modeled_upside_label:opportunity.modeled_upside_label||upside,
            realization_probability:opportunity.realization_probability||null,
            primary_upside_driver:opportunity.primary_upside_driver||'',
            primary_risk_factor:opportunity.primary_risk_factor||'',
            recommended_hook:opportunity.recommended_hook||'',
            blaze_summary:opportunity.blaze_summary||'',
          }),
        });
        const data = await res.json();
        if (data?.hook_options?.length || data?.audience_angle) {
          setBrief({ hook:data.hook_options?.[0]||'', angle:data.audience_angle||'', format:data.format_recommendation||'', audience:data.execution_notes||'', opening_beat:data.beat_outline?.[0]?.description||'' });
          setChatMessages([{ role:'blaze', content:`Your Creator Brief for "${toTitle(opportunity.topic_name)}" is ready. Modeled upside: ${upside} at ${confidence}% confidence. Want me to sharpen the hook, try a different angle, or explain the format recommendation?` }]);
        } else throw new Error('empty');
      } catch {
        setBrief({ hook:opportunity.recommended_hook||`Why ${toTitle(opportunity.topic_name)} is the opportunity right now`, angle:opportunity.primary_upside_driver||'First-mover authority content', format:opportunity.recommended_format||'Short-form video', audience:'Audiences seeking timely expert perspective on this developing story', opening_beat:opportunity.blaze_summary?.split('.')[0]||'Open with the most surprising fact about this topic' });
        setChatMessages([{ role:'blaze', content:`I've pulled the intelligence for "${toTitle(opportunity.topic_name)}". Ask me to refine any section — hooks, angles, format, audience targeting, or script beats.` }]);
      } finally { setBriefLoading(false); }
    })();
  }, []);

  const sendMessage = useCallback(async () => {
    const msg = chatInput.trim();
    if (!msg || chatLoading) return;
    setChatInput('');
    setChatMessages(prev => [...prev, { role:'user', content:msg }]);
    setChatLoading(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/farsight-chat`, {
        method:'POST', headers:AUTH_HEADERS,
        body: JSON.stringify({
          message: msg,
          phase: 'creator_brief',
          visitorName: 'Creator',
          visitorPlatform: 'Farsight Predict',
          visitorNiche: opportunity.topic_name,
          history: chatMessages.slice(-8).map(m => ({
            role: m.role === 'blaze' ? 'assistant' : 'user',
            content: m.content,
          })),
          briefContext: {
            topic:             opportunity.topic_name,
            upside,
            confidence,
            currentHook:       brief.hook,
            currentAngle:      brief.angle,
            currentFormat:     brief.format,
            why_now:           opportunity.why_now           || null,
            recommended_hook:  opportunity.recommended_hook  || null,
            blaze_analysis:    opportunity.blaze_explanation_summary
                                 || opportunity.blaze_summary
                                 || null,
            intelligence_note: opportunity.primary_upside_driver
                                 ? `Primary upside driver: ${opportunity.primary_upside_driver}`
                                 : null,
          },
        }),
      });
      const data = await res.json();
      const reply = data?.response||data?.reply||"Can you give me a bit more context about the direction you want?";
      setChatMessages(prev => [...prev, { role:'blaze', content:reply }]);
      const hookMatch = reply.match(/hook[:\s]+["']?([^"'\n]{12,})["']?/i);
      if (hookMatch?.[1]) { setBrief(prev => ({ ...prev, hook:hookMatch[1].trim() })); setActiveSection('hook'); }

      const scriptSections: string[] = [];
      const numberedMatches = reply.match(/(\d+\.\s*[^\n]+)/g);
      const bulletMatches = reply.match(/([•*-]\s*[^\n]+)/g);

      if (numberedMatches && numberedMatches.length >= 3) {
        scriptSections.push(...numberedMatches.map(m => m.replace(/^\d+\.\s*/, '').trim()));
      } else if (bulletMatches && bulletMatches.length >= 3) {
        scriptSections.push(...bulletMatches.map(m => m.replace(/^[•*-]\s*/, '').trim()));
      }

      if (scriptSections.length >= 3) {
        setScriptBeats(scriptSections);
      }
    } catch {
      setChatMessages(prev => [...prev, { role:'blaze', content:"Connection issue — try again in a moment." }]);
    } finally { setChatLoading(false); }
  }, [chatInput, chatLoading, chatMessages, brief, opportunity, upside, confidence]);

  const generateNextStepPrompt = useCallback(async () => {
    const filledSections = Object.entries(brief).filter(([, v]) => v.trim()).map(([k]) => k);
    const missingSections = Object.entries(brief).filter(([, v]) => !v.trim()).map(([k]) => k);
    if (missingSections.length === 0) {
      setNextStepPrompt('Ask Blaze to build your script beats, or refine any section above.');
      return;
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/farsight-chat`, {
        method: 'POST',
        headers: AUTH_HEADERS,
        body: JSON.stringify({
          message: `The creator is building a script brief for "${opportunity.topic_name}". Completed sections: ${filledSections.join(', ') || 'none'}. Next section to work on: ${missingSections[0]}. Write ONE short conversational question (under 12 words) to prompt the creator to work on their ${missingSections[0].replace('_', ' ')}. Return only the question, nothing else.`,
          phase: 'creator_brief',
          visitorName: 'Creator',
          visitorPlatform: 'Farsight Predict',
          visitorNiche: opportunity.topic_name,
          history: [],
          briefContext: {
            topic: opportunity.topic_name,
            upside,
            confidence,
            currentHook: brief.hook,
            currentAngle: brief.angle,
            currentFormat: brief.format,
            why_now: opportunity.why_now || null,
            recommended_hook: opportunity.recommended_hook || null,
            blaze_analysis: opportunity.blaze_explanation_summary || opportunity.blaze_summary || null,
          },
        }),
      });
      const data = await res.json();
      if (data?.response?.trim()) setNextStepPrompt(data.response.trim());
    } catch { /* keep current prompt */ }
  }, [brief, opportunity, upside, confidence]);

  useEffect(() => {
    if (!briefLoading) generateNextStepPrompt();
  }, [brief, briefLoading]);

  const launchMissionControl = () => {
    window.history.pushState({},'',(window as any).location.pathname.includes('mission') ? '/predict' : '/mission-control');
    window.dispatchEvent(new PopStateEvent('popstate'));
    onClose();
  };
  const saveDraft = () => {
    try { localStorage.setItem(`cb_${opportunity.id}`, JSON.stringify({ brief, savedAt:new Date().toISOString() })); setSavedBrief(true); setTimeout(()=>setSavedBrief(false),2500); } catch {}
  };

  const sections: { key:keyof BriefSections; label:string; placeholder:string }[] = [
    { key:'hook',         label:'Your Hook',         placeholder:'The opening line that stops the scroll...' },
    { key:'angle',        label:'Your Angle',        placeholder:'The unique perspective that makes this yours...' },
    { key:'format',       label:'Your Format',       placeholder:'Short-form, explainer, reaction, hot take...' },
    { key:'audience',     label:'Your Audience',     placeholder:'Who this content is engineered for...' },
    { key:'opening_beat', label:'Your Opening Beat', placeholder:'First 5 seconds — what the viewer experiences...' },
  ];

  // ── Styles computed once ──────────────────────────────────────────────
  const panelStyle: React.CSSProperties = {
    position:'fixed', zIndex:200,
    left:   mounted ? F.left   : O.left,
    top:    mounted ? F.top + 8 : O.top,
    width:  mounted ? F.width  : O.width,
    height: mounted ? F.height - 8 : O.height,
    transition: MC_TRANSITION,
    opacity: mounted ? 1 : 0,
    borderRadius: mounted ? '18px' : '10px',
    boxShadow: MC_GLOW,
    background: 'linear-gradient(180deg,rgba(6,10,20,0.99) 0%,rgba(3,6,14,1) 100%)',
    border: '1px solid rgba(162,246,255,0.13)',
    overflow:'hidden',
    display:'flex', flexDirection:'column',
  };

  const stepsComplete = [
    confirmedSections.has('hook'),
    confirmedSections.has('angle'),
    confirmedSections.has('format'),
    confirmedSections.has('audience'),
    confirmedSections.has('opening_beat'),
  ].filter(Boolean).length;
  const progressPct = Math.round((stepsComplete / 5) * 100);

  return (
    <>
      {/* Vignette — Predict cards visible through it */}
      <div onClick={onClose} style={{
        position:'fixed', inset:0, zIndex:199,
        background: mounted ? VIGNETTE : 'rgba(2,4,10,0)',
        backdropFilter: 'blur(2px)', WebkitBackdropFilter:'blur(2px)',
        transition:`background ${MC_DUR} ease`, cursor:'pointer',
      }} />

      <div style={panelStyle}>
        {/* Top highlight */}
        <div style={{ position:'absolute',top:0,left:0,right:0,height:'20%',background:'linear-gradient(180deg,rgba(255,255,255,0.035) 0%,transparent 100%)',pointerEvents:'none',zIndex:1,borderRadius:'18px 18px 0 0',mixBlendMode:'screen' }} />

        {/* ── HEADER ── */}
        <div style={{ position:'relative',zIndex:2,flexShrink:0,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 22px',borderBottom:'1px solid rgba(162,246,255,0.09)',background:'rgba(0,0,0,0.30)' }}>
          <div style={{ display:'flex',alignItems:'center',gap:12 }}>
            <div style={{ width:34,height:34,borderRadius:'50%',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#00D4FF,#9B1DFF)',boxShadow:'0 0 14px rgba(162,246,255,0.25)' }}>
              <BrainCircuit style={{ width:16,height:16,color:'#fff' }} />
            </div>
            <div>
              <p style={{ margin:0,fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.26em',color:'rgba(162,246,255,0.6)' }}>Creator Brief™</p>
              <h2 style={{ margin:0,fontSize:15,fontWeight:700,color:'#fff',lineHeight:1.2 }}>{toTitle(opportunity.topic_name)}</h2>
            </div>
          </div>

          <div style={{ display:'flex',alignItems:'center',gap:12 }}>
            {/* Progress */}
            <div style={{ display:'flex',alignItems:'center',gap:8,padding:'5px 13px',borderRadius:999,background:'rgba(162,246,255,0.05)',border:'1px solid rgba(162,246,255,0.12)' }}>
              <div style={{ width:88,height:4,borderRadius:999,overflow:'hidden',background:'rgba(255,255,255,0.07)' }}>
                <div style={{ height:'100%',borderRadius:999,background:'linear-gradient(90deg,#00D4FF,#9B1DFF)',transition:'width 0.6s ease',width:briefLoading?'10%':`${Math.min(100,progressPct)}%` }} />
              </div>
              <span style={{ fontSize:10,fontFamily:'monospace',color:'rgba(162,246,255,0.5)' }}>
                {briefLoading?'Generating…':`${progressPct}% — Step ${stepsComplete} of 5`}
              </span>
            </div>

            {/* RED X CLOSE BUTTON */}
            <button onClick={onClose} title="Close" style={{
              width:34,height:34,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',
              background:'rgba(239,68,68,0.18)',border:'1px solid rgba(239,68,68,0.45)',cursor:'pointer',
              transition:'background 0.15s ease',flexShrink:0,
            }}
            onMouseEnter={e=>(e.currentTarget.style.background='rgba(239,68,68,0.35)')}
            onMouseLeave={e=>(e.currentTarget.style.background='rgba(239,68,68,0.18)')}>
              <X style={{ width:15,height:15,color:'#FCA5A5' }} />
            </button>
          </div>
        </div>

        {/* ── BODY — flex row, both columns scroll independently ── */}
        <div style={{ position:'relative',zIndex:2,flex:1,minHeight:0,display:'flex',overflow:'hidden' }}>

          {/* ══ LEFT 42% — Opportunity + Chat ══ */}
          <div style={{ width:'42%',flexShrink:0,display:'flex',flexDirection:'column',minHeight:0,borderRight:'1px solid rgba(162,246,255,0.07)' }}>

            {/* Opportunity card — fixed height */}
            <div style={{ flexShrink:0,padding:'18px 20px 14px',borderBottom:'1px solid rgba(255,255,255,0.05)',background:'rgba(0,0,0,0.18)' }}>
              <div style={{ display:'flex',gap:14,marginBottom:14 }}>
                {(opportunity.featured_image_url||opportunity.image_url) && (
                  <div style={{ width:72,height:72,borderRadius:12,overflow:'hidden',flexShrink:0,border:'1px solid rgba(255,255,255,0.08)' }}>
                    <img src={opportunity.featured_image_url||opportunity.image_url!} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} />
                  </div>
                )}
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ display:'flex',flexWrap:'wrap',gap:5,marginBottom:6 }}>
                    {opportunity.category&&<span style={{ fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.13em',padding:'3px 9px',borderRadius:999,background:'rgba(162,246,255,0.08)',color:'rgba(162,246,255,0.85)',border:'1px solid rgba(162,246,255,0.14)' }}>{opportunity.category}</span>}
                    {opportunity.trajectory_state&&<span style={{ fontSize:10,fontWeight:600,textTransform:'uppercase',letterSpacing:'0.13em',padding:'3px 9px',borderRadius:999,background:'rgba(255,255,255,0.04)',color:'rgba(255,255,255,0.4)',border:'1px solid rgba(255,255,255,0.07)' }}>{opportunity.trajectory_state}</span>}
                  </div>
                </div>
              </div>

              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8 }}>
                {[
                  { label:'Upside',      value:upside,                                      color:'#6EE7B7',                       bg:'rgba(16,185,129,0.07)', border:'rgba(16,185,129,0.13)' },
                  { label:'Confidence',  value:`${confidence}%`,                            color:'rgba(162,246,255,0.9)',          bg:'rgba(162,246,255,0.05)',border:'rgba(162,246,255,0.11)' },
                  { label:'Competition', value:opportunity.crowding_risk_band||'Moderate',  color:crowdColor(opportunity.crowding_risk_band), bg:'rgba(255,181,71,0.06)',border:'rgba(255,181,71,0.10)' },
                ].map(m=>(
                  <div key={m.label} style={{ borderRadius:10,padding:'9px 12px',textAlign:'center',background:m.bg,border:`1px solid ${m.border}` }}>
                    <p style={{ margin:'0 0 3px',fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.14em',color:'rgba(255,255,255,0.3)' }}>{m.label}</p>
                    <p style={{ margin:0,fontSize:14,fontWeight:900,color:m.color }}>{m.value}</p>
                  </div>
                ))}
              </div>

              {opportunity.blaze_summary&&(
                <div style={{ marginTop:10,borderRadius:10,padding:'9px 12px',background:'rgba(155,29,255,0.05)',border:'1px solid rgba(155,29,255,0.10)' }}>
                  <p style={{ margin:'0 0 3px',fontSize:9,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.14em',color:'rgba(155,29,255,0.55)' }}>Why Now</p>
                  <p style={{ margin:0,fontSize:12,color:'rgba(255,255,255,0.6)',lineHeight:1.55 }}>{opportunity.blaze_summary}</p>
                </div>
              )}
            </div>

            {/* Chat — takes remaining left column height, scrolls */}
            <div style={{ flex:1,minHeight:0,display:'flex',flexDirection:'column' }}>
              <div style={{ flexShrink:0,display:'flex',alignItems:'center',gap:7,padding:'10px 16px',borderBottom:'1px solid rgba(255,255,255,0.04)',background:'rgba(0,0,0,0.12)' }}>
                <div style={{ width:6,height:6,borderRadius:'50%',background:'rgba(162,246,255,0.85)',boxShadow:'0 0 5px rgba(162,246,255,0.8)' }} />
                <span style={{ fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.18em',color:'rgba(162,246,255,0.6)' }}>Blaze — Creator Brief Advisor</span>
              </div>

              {/* SCROLLABLE messages */}
              <div style={{ flex:1,minHeight:0,overflowY:'auto',padding:'14px 16px',display:'flex',flexDirection:'column',gap:10,scrollbarWidth:'thin',scrollbarColor:'rgba(162,246,255,0.35) rgba(255,255,255,0.04)' }}>
                {chatMessages.map((msg,i)=>(
                  <div key={i} style={{ display:'flex',justifyContent:msg.role==='user'?'flex-end':'flex-start' }}>
                    <div style={{ maxWidth:'88%',borderRadius:13,padding:'10px 13px',fontSize:13,lineHeight:1.6,
                      ...(msg.role==='user'
                        ?{ background:'rgba(162,246,255,0.10)',border:'1px solid rgba(162,246,255,0.18)',color:'rgba(255,255,255,0.85)',borderBottomRightRadius:3 }
                        :{ background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',color:'rgba(255,255,255,0.75)',borderBottomLeftRadius:3 }),
                    }}>{msg.content}</div>
                  </div>
                ))}
                {chatLoading&&(
                  <div style={{ display:'flex' }}>
                    <div style={{ borderRadius:13,padding:'10px 13px',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',borderBottomLeftRadius:3,display:'flex',gap:5,alignItems:'center' }}>
                      {[0,1,2].map(i=><div key={i} style={{ width:6,height:6,borderRadius:'50%',background:'rgba(162,246,255,0.55)',animation:`bounce 1s ${i*0.15}s infinite` }} />)}
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div style={{ flexShrink:0,padding:'10px 14px 12px',borderTop:'1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display:'flex',alignItems:'flex-end',gap:8,borderRadius:14,padding:'7px 7px 7px 13px',background:'rgba(255,255,255,0.03)',border:'1px solid rgba(162,246,255,0.11)' }}>
                  <textarea ref={inputRef} value={chatInput} onChange={e=>setChatInput(e.target.value)}
                    onKeyDown={e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMessage(); } }}
                    placeholder={nextStepPrompt}
                    rows={2}
                    style={{ flex:1,background:'transparent',border:'none',outline:'none',fontSize:13,color:'rgba(255,255,255,0.75)',resize:'none',lineHeight:1.55,minHeight:36,maxHeight:88,fontFamily:'inherit' }}
                  />
                  <button onClick={sendMessage} disabled={!chatInput.trim()||chatLoading} style={{ width:32,height:32,borderRadius:9,display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#00D4FF,#9B1DFF)',border:'none',cursor:'pointer',opacity:chatInput.trim()?1:0.3,flexShrink:0 }}>
                    <Send style={{ width:13,height:13,color:'#fff' }} />
                  </button>
                </div>
                <p style={{ textAlign:'center',fontSize:9,color:'rgba(255,255,255,0.18)',marginTop:5,fontFamily:'monospace',letterSpacing:'0.09em' }}>ENTER TO SEND · SHIFT+ENTER FOR NEW LINE</p>
              </div>
            </div>
          </div>

          {/* ══ RIGHT 58% — Brief editor, SCROLLABLE ══ */}
          <div style={{ flex:1,minWidth:0,display:'flex',flexDirection:'column',minHeight:0 }}>

            <div style={{ flexShrink:0,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 20px',borderBottom:'1px solid rgba(255,255,255,0.05)',background:'rgba(0,0,0,0.16)' }}>
              <div style={{ display:'flex',alignItems:'center',gap:7 }}>
                <Zap style={{ width:14,height:14,color:'rgba(162,246,255,0.65)' }} />
                <span style={{ fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.20em',color:'rgba(162,246,255,0.65)' }}>Your Creator Brief</span>
              </div>
              {briefLoading&&<span style={{ fontSize:10,fontFamily:'monospace',color:'rgba(155,29,255,0.55)' }}>Generating…</span>}
            </div>

            {/* Section tabs */}
            <div style={{ flexShrink:0, position:'relative' }}>
            <div style={{ display:'flex',gap:4,padding:'11px 18px 9px',overflowX:'auto',scrollbarWidth:'none' }}>
              {sections.map(s=>(
                <button key={s.key} onClick={()=>setActiveSection(s.key)} style={{
                  flexShrink:0,whiteSpace:'nowrap',borderRadius:8,padding:'6px 10px',fontSize:10,fontWeight:700,
                  textTransform:'uppercase',letterSpacing:'0.04em',cursor:'pointer',fontFamily:'inherit',
                  display:'flex',alignItems:'center',gap:4,border:'none',
                  ...(activeSection===s.key
                    ?{ background:'linear-gradient(135deg,rgba(162,246,255,0.14),rgba(155,29,255,0.10))',color:'rgba(162,246,255,1)',boxShadow:'0 0 0 1px rgba(162,246,255,0.22)' }
                    :{ background:'rgba(255,255,255,0.04)',color:'rgba(255,255,255,0.32)',boxShadow:'0 0 0 1px rgba(255,255,255,0.06)' }),
                }}>
                  {s.label.replace('Your ','')}
                  {brief[s.key].trim()&&<span style={{ width:6,height:6,borderRadius:'50%',background:'#6EE7B7',display:'inline-block',marginLeft:4 }} />}
                </button>
              ))}
              <button
                onClick={() => setActiveSection('framework')}
                style={{
                  flexShrink:0, whiteSpace:'nowrap', borderRadius:8, padding:'6px 10px', fontSize:10, fontWeight:700,
                  textTransform:'uppercase', letterSpacing:'0.04em', cursor:'pointer', fontFamily:'inherit',
                  display:'flex', alignItems:'center', gap:4, border:'none',
                  ...(activeSection==='framework'
                    ? { background:'linear-gradient(135deg,rgba(74,222,128,0.18),rgba(162,246,255,0.10))', color:'rgba(74,222,128,1)', boxShadow:'0 0 0 1px rgba(74,222,128,0.28)' }
                    : { background:'rgba(255,255,255,0.04)', color:'rgba(255,255,255,0.32)', boxShadow:'0 0 0 1px rgba(255,255,255,0.06)' }),
                }}>
                Script
                {(brief.hook.trim() || brief.angle.trim() || brief.format.trim() || brief.audience.trim() || brief.opening_beat.trim()) && <span style={{ width:6, height:6, borderRadius:'50%', background:'#6EE7B7', display:'inline-block', marginLeft:4 }} />}
              </button>
            </div>
            <div style={{ position:'absolute',top:0,right:0,bottom:0,width:48,background:'linear-gradient(to right, transparent, rgba(3,6,14,0.95))',pointerEvents:'none' }} />
            </div>

            {/* SCROLLABLE section content */}
            <div style={{ flex:1,minHeight:0,overflowY:'auto',padding:'16px 18px 20px',scrollbarWidth:'thin',scrollbarColor:'rgba(162,246,255,0.35) rgba(255,255,255,0.04)' }}>
              {activeSection === 'framework' && (
                <div style={{ display:'flex', flexDirection:'column', gap:0, paddingTop:4 }}>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
                    <p style={{ margin:0, fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.20em', color:'rgba(74,222,128,0.85)' }}>Your Script Framework</p>
                    <span style={{ fontSize:9, fontFamily:'monospace', color:'rgba(255,255,255,0.25)' }}>
                      {stepsComplete === 5 && scriptBeats.length > 0 ? 'COMPLETE' : `DRAFT — ${stepsComplete} of 5 sections locked`}
                    </span>
                  </div>

                  {[
                    { label:'HOOK', value: brief.hook, color:'rgba(162,246,255,0.9)', accent:'rgba(162,246,255,0.15)' },
                    { label:'ANGLE', value: brief.angle, color:'rgba(192,132,252,0.9)', accent:'rgba(155,29,255,0.12)' },
                    { label:'FORMAT', value: brief.format, color:'rgba(255,181,71,0.9)', accent:'rgba(255,181,71,0.10)' },
                    { label:'AUDIENCE', value: brief.audience, color:'rgba(162,246,255,0.9)', accent:'rgba(162,246,255,0.08)' },
                    { label:'OPENING BEAT', value: brief.opening_beat, color:'rgba(74,222,128,0.9)', accent:'rgba(74,222,128,0.10)' },
                  ].map((item, i) => (
                    <div key={i} style={{ borderRadius:14, padding:'16px 18px', marginBottom:10, background:item.accent, border:`1px solid ${item.color.replace('0.9','0.18')}` }}>
                      <p style={{ margin:'0 0 6px', fontSize:8, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.22em', color:item.color.replace('0.9','0.55') }}>{item.label}</p>
                      <p style={{ margin:0, fontSize:14, lineHeight:1.65, color: item.value.trim() ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.22)', fontStyle: item.value.trim() ? 'normal' : 'italic' }}>
                        {item.value.trim() || 'Not yet defined — lock this section in'}
                      </p>
                    </div>
                  ))}

                  {scriptBeats.length > 0 && (
                    <>
                      <div style={{ margin:'20px 0 12px', borderTop:'1px solid rgba(74,222,128,0.12)', paddingTop:20 }}>
                        <p style={{ margin:0, fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.20em', color:'rgba(74,222,128,0.65)' }}>Script Structure</p>
                      </div>
                      {scriptBeats.map((beat, i) => (
                        <div key={i} style={{ borderRadius:14, padding:'16px 18px', marginBottom:10, background:'rgba(74,222,128,0.08)', border:'1px solid rgba(74,222,128,0.18)' }}>
                          <p style={{ margin:'0 0 6px', fontSize:8, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.22em', color:'rgba(74,222,128,0.55)' }}>SECTION {i + 1}</p>
                          <p style={{ margin:0, fontSize:14, lineHeight:1.65, color:'rgba(255,255,255,0.88)' }}>{beat}</p>
                        </div>
                      ))}
                    </>
                  )}

                  <div style={{ marginTop:12, borderRadius:14, padding:'14px 18px', background:'rgba(0,0,0,0.25)', border:'1px solid rgba(255,255,255,0.06)', textAlign:'center' }}>
                    <p style={{ margin:'0 0 4px', fontSize:11, color:'rgba(255,255,255,0.45)' }}>
                      {scriptBeats.length > 0
                        ? 'This is your complete script framework — ready for production.'
                        : 'This is your script skeleton — the foundation of your video.'
                      }
                    </p>
                    <p style={{ margin:0, fontSize:11, color:'rgba(162,246,255,0.55)' }}>Launch in Script Studio to write the full script and production plan.</p>
                  </div>
                </div>
              )}
              {sections.map(s=>s.key===activeSection&&(
                <div key={s.key} style={{ display:'flex',flexDirection:'column',gap:12 }}>
                  <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',paddingTop:4 }}>
                    <p style={{ margin:0,fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.20em',color:'rgba(162,246,255,0.85)' }}>{s.label}</p>
                    {brief[s.key].trim()&&<span style={{ fontSize:9,fontFamily:'monospace',color:'rgba(74,222,128,0.65)' }}>✓ FILLED</span>}
                  </div>

                  {briefLoading&&!brief[s.key]?(
                    <div style={{ borderRadius:16,padding:'28px 20px',display:'flex',flexDirection:'column',alignItems:'center',gap:10,background:'rgba(162,246,255,0.03)',border:'1px solid rgba(162,246,255,0.08)' }}>
                      {['55%','78%','42%'].map((w,i)=><div key={i} style={{ height:7,borderRadius:4,background:'rgba(162,246,255,0.10)',width:w }} />)}
                      <p style={{ margin:'6px 0 0',fontSize:9,fontFamily:'monospace',color:'rgba(162,246,255,0.35)',letterSpacing:'0.12em' }}>GENERATING…</p>
                    </div>
                  ):(
                    <>
                      <textarea
                        value={brief[s.key]}
                        onChange={e=>{
                          setBrief(prev=>({ ...prev,[s.key]:e.target.value }));
                          setConfirmedSections(prev=>new Set([...prev,s.key]));
                        }}
                        placeholder={s.placeholder}
                        style={{ borderRadius:16,padding:'16px 18px',fontSize:14,lineHeight:1.65,resize:'none',outline:'none',fontFamily:'inherit',minHeight:160,background:'rgba(255,255,255,0.03)',border:'1px solid rgba(162,246,255,0.11)',color:'rgba(255,255,255,0.82)',transition:'border-color 0.15s ease',width:'100%',boxSizing:'border-box' }}
                        onFocus={e=>e.target.style.borderColor='rgba(162,246,255,0.30)'}
                        onBlur={e=>e.target.style.borderColor='rgba(162,246,255,0.11)'}
                      />
                      {brief[s.key].trim()&&!confirmedSections.has(s.key)&&(
                        <button
                          onClick={()=>setConfirmedSections(prev=>new Set([...prev,s.key]))}
                          style={{ marginTop:8,fontSize:11,padding:'5px 14px',borderRadius:999,cursor:'pointer',fontFamily:'inherit',background:'rgba(162,246,255,0.08)',border:'1px solid rgba(162,246,255,0.22)',color:'rgba(162,246,255,0.8)' }}>
                          ✓ Lock this in
                        </button>
                      )}
                    </>
                  )}

                  {!briefLoading&&(
                    <div style={{ display:'flex',flexWrap:'wrap',gap:8 }}>
                      {[
                        s.key==='hook'&&'Make more provocative',
                        s.key==='hook'&&'Try a question format',
                        s.key==='angle'&&'Find a contrarian angle',
                        s.key==='format'&&'Best for TikTok',
                        s.key==='opening_beat'&&'More dramatic opening',
                      ].filter(Boolean).map((suggestion,i)=>(
                        <button key={i} onClick={()=>{ setChatInput(String(suggestion)); setTimeout(()=>inputRef.current?.focus(),50); }}
                          style={{ borderRadius:999,padding:'5px 12px',fontSize:11,fontWeight:600,cursor:'pointer',fontFamily:'inherit',background:'rgba(155,29,255,0.07)',color:'rgba(192,132,252,0.72)',border:'1px solid rgba(155,29,255,0.14)' }}>
                          {String(suggestion)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* ── Earnings Path panel — always visible below sections ── */}
              <div style={{ marginTop:18, borderRadius:16, overflow:'hidden', border:'1px solid rgba(74,222,128,0.14)' }}>
                <div style={{ padding:'11px 16px', background:'rgba(74,222,128,0.07)', borderBottom:'1px solid rgba(74,222,128,0.10)', display:'flex', alignItems:'center', gap:8 }}>
                  <TrendingUp style={{ width:13, height:13, color:'rgba(74,222,128,0.75)' }} />
                  <span style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.22em', color:'rgba(74,222,128,0.75)' }}>Your Earnings Path</span>
                </div>
                <div style={{ padding:'14px 16px', background:'rgba(0,0,0,0.22)', display:'flex', flexDirection:'column', gap:12 }}>

                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <span style={{ fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.12em', color:'rgba(255,255,255,0.40)' }}>Estimated Opportunity Range</span>
                    <span style={{ fontSize:15, fontWeight:900, color:'#6EE7B7' }}>{upside}</span>
                  </div>

                  {opportunity.recommended_format && (
                    <div style={{ borderRadius:10, padding:'8px 12px', background:'rgba(162,246,255,0.05)', border:'1px solid rgba(162,246,255,0.09)' }}>
                      <p style={{ margin:'0 0 2px', fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.16em', color:'rgba(162,246,255,0.45)' }}>Recommended Monetization Path</p>
                      <p style={{ margin:0, fontSize:12, color:'rgba(255,255,255,0.72)' }}>{opportunity.recommended_format}</p>
                    </div>
                  )}

                  {opportunity.primary_upside_driver && (
                    <div style={{ borderRadius:10, padding:'8px 12px', background:'rgba(74,222,128,0.05)', border:'1px solid rgba(74,222,128,0.10)' }}>
                      <p style={{ margin:'0 0 2px', fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.16em', color:'rgba(74,222,128,0.50)' }}>↑ What increases your upside</p>
                      <p style={{ margin:0, fontSize:12, color:'rgba(255,255,255,0.72)' }}>{opportunity.primary_upside_driver}</p>
                    </div>
                  )}

                  {opportunity.primary_risk_factor && (
                    <div style={{ borderRadius:10, padding:'8px 12px', background:'rgba(239,68,68,0.05)', border:'1px solid rgba(239,68,68,0.10)' }}>
                      <p style={{ margin:'0 0 2px', fontSize:9, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.16em', color:'rgba(239,68,68,0.50)' }}>↓ What weakens your upside</p>
                      <p style={{ margin:0, fontSize:12, color:'rgba(255,255,255,0.72)' }}>{opportunity.primary_risk_factor}</p>
                    </div>
                  )}

                  <p style={{ margin:0, fontSize:9, lineHeight:1.55, color:'rgba(255,255,255,0.22)', fontStyle:'italic' }}>
                    Estimates reflect modeled scenarios based on trend strength, competition, and execution quality. Results vary. This is not financial advice.
                  </p>
                </div>
              </div>
            </div>

            {/* Action bar — fixed at bottom of right column */}
            <div style={{ flexShrink:0,display:'flex',alignItems:'center',gap:10,padding:'13px 18px',borderTop:'1px solid rgba(162,246,255,0.08)',background:'rgba(0,0,0,0.22)' }}>
              <button onClick={()=>{ setBrief(emptyBrief()); setSavedBrief(false); }}
                style={{ display:'flex',alignItems:'center',gap:6,borderRadius:11,padding:'9px 13px',fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'inherit',background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.08)',color:'rgba(255,255,255,0.35)' }}>
                <RotateCcw style={{ width:12,height:12 }} /> Clear
              </button>
              <button onClick={saveDraft}
                style={{ display:'flex',alignItems:'center',gap:6,borderRadius:11,padding:'9px 13px',fontSize:12,fontWeight:600,cursor:'pointer',fontFamily:'inherit',background:savedBrief?'rgba(74,222,128,0.10)':'rgba(255,255,255,0.04)',border:`1px solid ${savedBrief?'rgba(74,222,128,0.22)':'rgba(255,255,255,0.08)'}`,color:savedBrief?'#6EE7B7':'rgba(255,255,255,0.45)' }}>
                {savedBrief?<BookmarkCheck style={{ width:12,height:12 }} />:<Save style={{ width:12,height:12 }} />}
                {savedBrief?'Saved':'Save Draft'}
              </button>
              <button onClick={launchMissionControl}
                style={{ flex:1,display:'flex',alignItems:'center',justifyContent:'center',gap:8,borderRadius:13,padding:'11px 18px',fontSize:13,fontWeight:800,cursor:'pointer',fontFamily:'inherit',color:'#020810',border:'none',background:'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)',boxShadow:'0 5px 22px rgba(162,246,255,0.20)' }}>
                <Rocket style={{ width:15,height:15 }} />
                Launch in Mission Control
                <ChevronRight style={{ width:15,height:15 }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}