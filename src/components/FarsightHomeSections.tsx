import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://rgwqwhhhsopxfnlzlaer.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw'
);

const STORAGE      = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public';
const FLYWHEEL_VID = `${STORAGE}/nova-assets/farsight_flywheel_loop.mp4`;
const EYE_VID      = `${STORAGE}/nova-assets/farsight_eye_loop.mp4`;
const STUDIO_IMG   = `${STORAGE}/brand-assets/farsight_studio_hero.webp`;
const FOUNDING_IMG = `${STORAGE}/brand-assets/farsight_founding_close.webp`;

interface Prediction {
  id: string;
  topic: string;
  category: string;
  predicted_viral_date: string;
  confidence_score: number;
  prediction_horizon_days: number;
  emotional_trigger: string;
  rationale: string;
  image_url?: string;
  created_at: string;
}

function getDaysUntil(d: string) {
  return Math.max(1, Math.ceil((new Date(d).getTime() - Date.now()) / 86400000));
}
function earningRange(c: number, h: number) {
  if (c >= 85) return h <= 7 ? '$18,000–$42,000' : h <= 14 ? '$22,000–$45,000' : '$25,000–$50,000';
  if (c >= 75) return h <= 7 ? '$10,000–$25,000' : h <= 14 ? '$12,000–$30,000' : '$15,000–$35,000';
  return '$5,000–$15,000';
}
function confColor(s: number) { return s >= 85 ? '#00d4ff' : s >= 75 ? '#00e5b0' : '#f59e0b'; }
function confLabel(s: number) { return s >= 85 ? 'HIGH SIGNAL' : s >= 75 ? 'STRONG SIGNAL' : 'EMERGING'; }
function horizonColor(h: number) { return h <= 7 ? '#ef4444' : h <= 14 ? '#f59e0b' : '#00d4ff'; }
function horizonLabel(h: number) { return h <= 7 ? '7-DAY SIGNAL' : h <= 14 ? '14-DAY SIGNAL' : '30-DAY SIGNAL'; }
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function catIcon(c: string) {
  return ({ Finance:'◈',Tech:'◆',Sports:'◉',Culture:'◇',Entertainment:'▷',Politics:'◎',Lifestyle:'◈',Health:'◉' } as any)[c] || '◆';
}

export default function FarsightHomeSections() {
  const [preds, setPreds]           = useState<Prediction[]>([]);
  const [loading, setLoading]       = useState(true);
  const [foundingLeft, setLeft]     = useState(73);
  const [lastUpdated, setUpdated]   = useState('');
  const [horizon, setHorizon]       = useState<7|14|30>(7);

  useEffect(() => {
    (async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const { data } = await supabase
          .from('farsight_predictions')
          .select('*')
          .eq('status','active')
          .gt('predicted_viral_date', today)
          .order('prediction_horizon_days',{ ascending: true })
          .order('confidence_score',{ ascending: false });
        if (data?.length) {
          setPreds(data);
          const latest = data.reduce((a,b) => new Date(a.created_at) > new Date(b.created_at) ? a : b);
          const hrs = Math.round((Date.now() - new Date(latest.created_at).getTime()) / 3600000);
          setUpdated(hrs === 0 ? 'Updated just now' : `Updated ${hrs}h ago`);
        }
      } catch(e){ console.error(e); }
      finally { setLoading(false); }
    })();
    (async () => {
      try {
        const { count } = await supabase
          .from('founding_applications')
          .select('*',{ count:'exact', head:true })
          .eq('status','approved');
        if (count !== null) setLeft(Math.max(0, 100 - count));
      } catch {}
    })();
  }, []);

  const byH     = (h: number) => preds.filter(p => p.prediction_horizon_days === h);
  const visible = byH(horizon);
  const free    = visible.slice(0, 3);
  const locked  = visible.slice(3);
  const taken   = 100 - foundingLeft;

  return (
    <div style={{ background:'#06080F', fontFamily:'system-ui,sans-serif' }}>

      <section style={{ position:'relative', overflow:'hidden', padding:'100px 24px 80px' }}>
        <video autoPlay muted loop playsInline src={FLYWHEEL_VID} style={{
          position:'absolute', inset:0, width:'100%', height:'100%',
          objectFit:'cover', opacity:0.07, zIndex:0,
        }}/>
        <div style={{
          position:'absolute', inset:0, zIndex:1,
          background:'linear-gradient(180deg,#06080F 0%,transparent 18%,transparent 82%,#06080F 100%)',
        }}/>
        <div style={{ position:'relative', zIndex:2, maxWidth:1100, margin:'0 auto' }}>

          <div style={{ textAlign:'center', marginBottom:72 }}>
            <p style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:12, letterSpacing:'0.35em',
              color:'#00d4ff', textTransform:'uppercase', marginBottom:20, opacity:0.8,
            }}>THE CREATOR ECONOMY REALITY</p>
            <h2 style={{
              fontFamily:"'Orbitron',sans-serif",
              fontSize:'clamp(26px,4vw,52px)', fontWeight:900,
              lineHeight:1.15, color:'#fff', margin:'0 0 24px',
            }}>
              The difference between{' '}
              <span style={{ color:'#f59e0b' }}>$500</span>
              {' '}and{' '}
              <span style={{ color:'#00d4ff' }}>$40,000</span>
              {' '}is 48 hours.
            </h2>
            <p style={{
              fontSize:'clamp(15px,1.8vw,19px)', color:'rgba(255,255,255,0.55)',
              maxWidth:620, margin:'0 auto', lineHeight:1.75,
            }}>
              Every trend has an earning window. Creators who post in the first 20% of that window
              capture 80% of the money. Everyone else posts into silence.
            </p>
          </div>

          <div style={{
            display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(290px,1fr))', gap:20,
          }}>
            <NCard label="PREDICT" color="#00d4ff"
              headline="See the window before it opens."
              body="VIE™ scores 275+ trends every 6 hours across 8 viral dimensions. Score 8+ means the earning window is opening — not open, not closing. That is the moment Farsight surfaces it."
              stat="7–30 days advance signal" videoSrc={EYE_VID}
            />
            <NCard label="ANALYZE" color="#9b1dff"
              headline="Know the exact angle worth $40,000."
              body="Claude AI delivers a complete opportunity brief — emotional trigger, winning angle, optimal format, competitive density. Confidence scores validated against actual trend outcomes."
              stat="Intelligence, not information" isAnalyze
            />
            <NCard label="CREATE" color="#00e5b0"
              headline="Build the video. Capture the window."
              body="One session. Complete output. Claude engineers the production prompt, AI generates the video, Director's Note™ explains every creative decision. Not generic AI video — intelligence-engineered content."
              stat="Trend to video in one session" imgSrc={STUDIO_IMG}
            />
          </div>
        </div>
      </section>

      <section style={{ position:'relative', padding:'100px 24px 80px', overflow:'hidden' }}>
        <div style={{
          position:'absolute', inset:0,
          backgroundImage:`url(${FOUNDING_IMG})`,
          backgroundSize:'cover', backgroundPosition:'center',
          opacity:0.05, zIndex:0,
        }}/>
        <div style={{
          position:'absolute', inset:0, zIndex:1,
          background:'linear-gradient(180deg,#06080F 0%,transparent 15%,transparent 85%,#06080F 100%)',
        }}/>
        <div style={{ position:'relative', zIndex:2, maxWidth:1160, margin:'0 auto' }}>

          <div style={{ textAlign:'center', marginBottom:48 }}>
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, marginBottom:20 }}>
              <div style={{
                width:8, height:8, borderRadius:'50%', background:'#00d4ff',
                boxShadow:'0 0 8px #00d4ff', animation:'pulse 2s ease-in-out infinite',
              }}/>
              <span style={{
                fontFamily:"'Orbitron',sans-serif", fontSize:11, letterSpacing:'0.35em',
                color:'#00d4ff', textTransform:'uppercase',
              }}>
                LIVE FARSIGHT™ PVI · {lastUpdated || 'Loading...'}
              </span>
            </div>
            <h2 style={{
              fontFamily:"'Orbitron',sans-serif",
              fontSize:'clamp(22px,3vw,42px)', fontWeight:900,
              color:'#fff', margin:'0 0 14px',
            }}>
              What's coming in your niche — and when.
            </h2>
            <p style={{ color:'rgba(255,255,255,0.4)', fontSize:16, maxWidth:500, margin:'0 auto' }}>
              Predictions generated daily from live trend signals. Earning windows calculated automatically.
            </p>
          </div>

          <div style={{ display:'flex', justifyContent:'center', gap:12, marginBottom:40 }}>
            {([7,14,30] as const).map(h => (
              <button key={h} onClick={() => setHorizon(h)} style={{
                padding:'10px 24px', borderRadius:8, cursor:'pointer',
                fontFamily:"'Orbitron',sans-serif", fontSize:11, letterSpacing:'0.2em',
                border:`1px solid ${horizon===h ? horizonColor(h) : 'rgba(255,255,255,0.1)'}`,
                background: horizon===h ? `${horizonColor(h)}18` : 'transparent',
                color: horizon===h ? horizonColor(h) : 'rgba(255,255,255,0.38)',
                transition:'all 0.2s ease',
              }}>
                {h===7?'THIS WEEK':h===14?'14 DAYS':'30 DAYS'}
                <span style={{ display:'block', fontSize:9, opacity:0.65, marginTop:2 }}>
                  {byH(h).length} SIGNALS
                </span>
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign:'center', padding:60 }}>
              <p style={{
                fontFamily:"'Orbitron',sans-serif", fontSize:11,
                letterSpacing:'0.3em', color:'rgba(0,212,255,0.55)',
              }}>SCANNING INTELLIGENCE FEED...</p>
            </div>
          ) : (
            <div style={{ position:'relative' }}>
              <div style={{
                display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:20,
              }}>
                {free.map(p => <PCard key={p.id} p={p}/>)}
                {locked.map((_,i) => (
                  <div key={i} style={{
                    borderRadius:12, border:'1px solid rgba(255,255,255,0.05)',
                    background:'rgba(255,255,255,0.01)',
                    filter:'blur(4px)', opacity:0.3,
                    pointerEvents:'none', minHeight:220, padding:20,
                  }}>
                    <div style={{ height:10, width:'55%', background:'rgba(255,255,255,0.1)', borderRadius:4, marginBottom:14 }}/>
                    <div style={{ height:18, width:'85%', background:'rgba(255,255,255,0.07)', borderRadius:4, marginBottom:10 }}/>
                    <div style={{ height:44, width:'38%', background:'rgba(0,212,255,0.12)', borderRadius:6, marginBottom:16 }}/>
                    <div style={{ height:10, width:'95%', background:'rgba(255,255,255,0.05)', borderRadius:4, marginBottom:8 }}/>
                    <div style={{ height:10, width:'70%', background:'rgba(255,255,255,0.04)', borderRadius:4 }}/>
                  </div>
                ))}
              </div>
              {locked.length > 0 && (
                <div style={{
                  position:'absolute', bottom:0, left:0, right:0, height:180,
                  background:'linear-gradient(180deg,transparent 0%,#06080F 65%)',
                  display:'flex', alignItems:'flex-end', justifyContent:'center',
                  paddingBottom:12, zIndex:3,
                }}>
                  <p style={{
                    fontFamily:"'Orbitron',sans-serif", fontSize:11,
                    letterSpacing:'0.25em', color:'rgba(0,212,255,0.6)', textAlign:'center',
                  }}>
                    FOUNDING 100™ MEMBERS SEE ALL PREDICTIONS · EVERY HORIZON · EVERY DAY
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section style={{ position:'relative', padding:'100px 24px 120px', overflow:'hidden' }}>
        <div style={{
          position:'absolute', inset:0,
          backgroundImage:`url(${FOUNDING_IMG})`,
          backgroundSize:'cover', backgroundPosition:'center',
          opacity:0.16, zIndex:0,
        }}/>
        <div style={{
          position:'absolute', inset:0, zIndex:1,
          background:'linear-gradient(180deg,#06080F 0%,rgba(6,8,15,0.45) 40%,rgba(6,8,15,0.45) 60%,#06080F 100%)',
        }}/>
        <div style={{ position:'relative', zIndex:2, maxWidth:1100, margin:'0 auto' }}>

          <div style={{ textAlign:'center', marginBottom:24 }}>
            <p style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:12, letterSpacing:'0.35em',
              color:'#f59e0b', textTransform:'uppercase', marginBottom:20, opacity:0.9,
            }}>FOUNDING 100™</p>
            <h2 style={{
              fontFamily:"'Orbitron',sans-serif",
              fontSize:'clamp(22px,3.5vw,44px)', fontWeight:900,
              color:'#fff', margin:'0 0 16px', lineHeight:1.2,
            }}>
              100 creators get in first.<br/>
              <span style={{ color:'#f59e0b' }}>The rest pay more — or miss the window.</span>
            </h2>
            <p style={{
              color:'rgba(255,255,255,0.5)', fontSize:17,
              maxWidth:520, margin:'0 auto 40px', lineHeight:1.7,
            }}>
              Founding members lock the rate that pays for itself the first time they use it.
            </p>
            <div style={{ maxWidth:480, margin:'0 auto 10px' }}>
              <div style={{ height:6, borderRadius:3, background:'rgba(255,255,255,0.07)', overflow:'hidden' }}>
                <div style={{
                  height:'100%', borderRadius:3, width:`${taken}%`,
                  background:'linear-gradient(90deg,#f59e0b,#ef4444)',
                  transition:'width 1.2s ease', boxShadow:'0 0 14px rgba(245,158,11,0.5)',
                }}/>
              </div>
            </div>
            <p style={{
              fontFamily:"'Orbitron',sans-serif", fontSize:10,
              letterSpacing:'0.2em', color:'#f59e0b', opacity:0.85,
            }}>
              {taken} OF 100 FOUNDING SPOTS CLAIMED · {foundingLeft} REMAINING
            </p>
          </div>

          <div style={{
            display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))',
            gap:24, marginTop:56,
          }}>
            <PCCard tier="PREDICT" color="#00d4ff" price={14} normalPrice={29}
              breakeven="One brand deal covers 12 months."
              tagline="See what's coming before it happens."
              features={['Full PVI™ prediction feed','7 / 14 / 30-day earning windows','Daily intelligence updates','All content categories']}
              foundingLeft={foundingLeft}
            />
            <PCCard tier="CREATE" color="#9b1dff" price={39} normalPrice={79}
              breakeven="One earning window covers a year."
              tagline="Predict it. Build it. Post it. Earn."
              features={['Everything in Predict','Farsight Studio — full access','AI video generation',"Director's Note™ on every video",'Blaze™ strategic concierge']}
              foundingLeft={foundingLeft} featured
            />
            <PCCard tier="ELEVATE" color="#00e5b0" price={79} normalPrice={149}
              breakeven="Full platform. One session pays the year."
              tagline="The complete system. No ceiling."
              features={['Everything in Create','Supreme video tier','Priority trend alerts','Founding rate — locked for life']}
              foundingLeft={foundingLeft}
            />
          </div>

          <p style={{
            textAlign:'center', marginTop:40,
            color:'rgba(255,255,255,0.22)', fontSize:13,
          }}>
            Founding rates locked permanently at signup · No contracts · Cancel anytime
          </p>
        </div>
      </section>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
        @keyframes pulse { 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:1;transform:scale(1.2)} }
        @keyframes scanline { 0%{transform:translateY(0);opacity:0} 5%{opacity:1} 95%{opacity:1} 100%{transform:translateY(380px);opacity:0} }
      `}</style>
    </div>
  );
}

function NCard({ label,color,headline,body,stat,videoSrc,imgSrc,isAnalyze }: {
  label:string; color:string; headline:string; body:string; stat:string;
  videoSrc?:string; imgSrc?:string; isAnalyze?:boolean;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      position:'relative', borderRadius:16, overflow:'hidden',
      border:`1px solid ${color}${hov?'55':'22'}`,
      background:`${color}04`, minHeight:360,
      transform:hov?'translateY(-4px)':'none',
      transition:'transform .3s ease,border-color .3s ease',
      boxShadow:hov?`0 16px 48px ${color}18`:'none',
    }}>
      {videoSrc && <video autoPlay muted loop playsInline src={videoSrc} style={{
        position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.16,
      }}/>}
      {imgSrc && <img src={imgSrc} alt={label} style={{
        position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',opacity:.2,
      }}/>}
      {isAnalyze && <>
        <div style={{
          position:'absolute',inset:0,
          background:`linear-gradient(135deg,rgba(155,29,255,0.12) 0%,rgba(0,212,255,0.04) 100%)`,
        }}/>
        <div style={{
          position:'absolute',inset:0,
          backgroundImage:'linear-gradient(rgba(155,29,255,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(155,29,255,0.08) 1px,transparent 1px)',
          backgroundSize:'38px 38px',
        }}/>
        <div style={{
          position:'absolute',top:0,left:0,right:0,height:2,
          background:`linear-gradient(90deg,transparent,${color}80,transparent)`,
          animation:'scanline 4s linear infinite',
        }}/>
        <div style={{
          position:'absolute',top:20,right:20,
          fontFamily:'monospace',fontSize:9,color:`${color}65`,lineHeight:2,
        }}>
          <div>VIE: 9.1 ████░</div>
          <div>EMO: 8.4 ███░░</div>
          <div>WIN: +7d █████</div>
        </div>
      </>}
      <div style={{
        position:'absolute',inset:0,
        background:'linear-gradient(180deg,transparent 35%,rgba(6,8,15,.97) 100%)',
      }}/>
      <div style={{ position:'relative',zIndex:2,padding:'28px 28px 24px' }}>
        <div style={{
          display:'inline-block', fontFamily:"'Orbitron',sans-serif", fontSize:10,
          letterSpacing:'0.3em', color:color, padding:'5px 12px',
          border:`1px solid ${color}44`, borderRadius:4, marginBottom:120,
        }}>{label}</div>
        <h3 style={{
          fontFamily:"'Orbitron',sans-serif",fontSize:20,fontWeight:800,
          color:'#fff',marginBottom:12,lineHeight:1.3,
        }}>{headline}</h3>
        <p style={{ color:'rgba(255,255,255,0.55)',fontSize:14,lineHeight:1.65,marginBottom:20 }}>{body}</p>
        <div style={{
          background:`${color}0e`,borderRadius:8,padding:'9px 14px',
          border:`1px solid ${color}1e`,display:'inline-block',
        }}>
          <span style={{ fontFamily:"'Orbitron',sans-serif",fontSize:11,color }}>{stat}</span>
        </div>
      </div>
    </div>
  );
}

function PCard({ p }: { p: Prediction }) {
  const [hov, setHov] = useState(false);
  const cc = confColor(p.confidence_score);
  const hc = horizonColor(p.prediction_horizon_days);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      borderRadius:14, overflow:'hidden',
      border:`1px solid ${hov ? cc+'44' : 'rgba(255,255,255,0.07)'}`,
      background:hov?`${cc}05`:'rgba(255,255,255,0.02)',
      backdropFilter:'blur(8px)', transition:'all .25s ease',
      transform:hov?'translateY(-3px)':'none',
      boxShadow:hov?`0 12px 40px ${cc}12`:'none',
    }}>
      {p.image_url && (
        <div style={{ height:110, overflow:'hidden', position:'relative' }}>
          <img src={p.image_url} alt={p.topic} style={{ width:'100%',height:'100%',objectFit:'cover',opacity:.55 }}/>
          <div style={{ position:'absolute',inset:0,background:'linear-gradient(180deg,transparent 30%,rgba(6,8,15,1) 100%)' }}/>
        </div>
      )}
      <div style={{ padding:20 }}>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12 }}>
          <span style={{
            fontFamily:"'Orbitron',sans-serif",fontSize:9,letterSpacing:'0.2em',color:hc,
            background:`${hc}18`,padding:'4px 10px',borderRadius:4,border:`1px solid ${hc}33`,
          }}>{horizonLabel(p.prediction_horizon_days)}</span>
          <span style={{ fontSize:12,color:'rgba(255,255,255,0.35)' }}>
            {catIcon(p.category)} {p.category}
          </span>
        </div>
        <h4 style={{ color:'#fff',fontSize:15,fontWeight:700,lineHeight:1.35,marginBottom:10 }}>
          {p.topic}
        </h4>
        {p.emotional_trigger && (
          <p style={{ fontSize:12,color:'rgba(255,255,255,0.35)',marginBottom:14,fontStyle:'italic' }}>
            Trigger: {p.emotional_trigger}
          </p>
        )}
        <div style={{ display:'flex',alignItems:'baseline',gap:8,marginBottom:16 }}>
          <span style={{
            fontFamily:"'Orbitron',sans-serif",fontSize:38,fontWeight:900,
            color:cc,lineHeight:1,textShadow:`0 0 20px ${cc}55`,
          }}>{p.confidence_score}</span>
          <div>
            <div style={{ fontFamily:"'Orbitron',sans-serif",fontSize:9,letterSpacing:'0.2em',color:cc,opacity:.85 }}>CONFIDENCE</div>
            <div style={{ fontFamily:"'Orbitron',sans-serif",fontSize:8,letterSpacing:'0.15em',color:cc,opacity:.55,marginTop:2 }}>
              {confLabel(p.confidence_score)}
            </div>
          </div>
        </div>
        <div style={{
          display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,
          borderTop:'1px solid rgba(255,255,255,0.06)',paddingTop:14,
        }}>
          <div>
            <div style={{ fontFamily:"'Orbitron',sans-serif",fontSize:8,letterSpacing:'0.15em',color:'rgba(255,255,255,0.28)',marginBottom:5 }}>PEAK DATE</div>
            <div style={{ fontFamily:"'Orbitron',sans-serif",fontSize:12,color:'#f59e0b',fontWeight:700 }}>
              {fmtDate(p.predicted_viral_date)}
            </div>
            <div style={{ fontSize:10,color:'rgba(255,255,255,0.28)',marginTop:2 }}>
              {getDaysUntil(p.predicted_viral_date)} days away
            </div>
          </div>
          <div>
            <div style={{ fontFamily:"'Orbitron',sans-serif",fontSize:8,letterSpacing:'0.15em',color:'rgba(255,255,255,0.28)',marginBottom:5 }}>EST. EARNINGS</div>
            <div style={{ fontFamily:"'Orbitron',sans-serif",fontSize:12,color:'#00d4ff',fontWeight:700 }}>
              {earningRange(p.confidence_score, p.prediction_horizon_days)}
            </div>
            <div style={{ fontSize:10,color:'rgba(255,255,255,0.28)',marginTop:2 }}>brand deal window</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PCCard({ tier,color,price,normalPrice,breakeven,tagline,features,foundingLeft,featured }: {
  tier:string; color:string; price:number; normalPrice:number;
  breakeven:string; tagline:string; features:string[];
  foundingLeft:number; featured?:boolean;
}) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)} style={{
      borderRadius:16, padding:'32px 28px', position:'relative',
      border:`1px solid ${color}${featured?'55':'28'}`,
      background:featured?`linear-gradient(180deg,${color}0a 0%,rgba(6,8,15,.95) 100%)`:'rgba(255,255,255,0.02)',
      backdropFilter:'blur(12px)',
      transform:hov?'translateY(-6px)':featured?'translateY(-4px)':'none',
      transition:'transform .3s ease,box-shadow .3s ease',
      boxShadow:hov?`0 24px 64px ${color}22`:featured?`0 8px 32px ${color}15`:'none',
    }}>
      {featured && (
        <div style={{
          position:'absolute',top:-1,left:'50%',transform:'translateX(-50%)',
          fontFamily:"'Orbitron',sans-serif",fontSize:9,letterSpacing:'0.25em',
          color:'#06080F',background:color,padding:'4px 18px',borderRadius:'0 0 8px 8px',
        }}>MOST POPULAR</div>
      )}
      <div style={{ fontFamily:"'Orbitron',sans-serif",fontSize:11,letterSpacing:'0.3em',color,marginBottom:16 }}>{tier}</div>
      <div style={{ display:'flex',alignItems:'baseline',gap:8,marginBottom:4 }}>
        <span style={{ fontFamily:"'Orbitron',sans-serif",fontSize:50,fontWeight:900,color:'#fff',lineHeight:1 }}>${price}</span>
        <span style={{ color:'rgba(255,255,255,0.35)',fontSize:15 }}>/mo</span>
        <span style={{ fontSize:13,color:'rgba(255,255,255,0.22)',textDecoration:'line-through',marginLeft:4 }}>${normalPrice}</span>
      </div>
      <p style={{
        fontFamily:"'Orbitron',sans-serif",fontSize:9,letterSpacing:'0.15em',
        color:'#f59e0b',opacity:.8,marginBottom:14,lineHeight:1.6,textTransform:'uppercase',
      }}>{breakeven}</p>
      <p style={{ color:'rgba(255,255,255,0.5)',fontSize:14,lineHeight:1.6,marginBottom:24 }}>{tagline}</p>
      <ul style={{ listStyle:'none',padding:0,margin:'0 0 28px' }}>
        {features.map((f,i) => (
          <li key={i} style={{
            display:'flex',alignItems:'center',gap:10,
            color:'rgba(255,255,255,0.65)',fontSize:14,
            padding:'7px 0',borderBottom:'1px solid rgba(255,255,255,0.04)',
          }}>
            <span style={{ color,fontSize:10,flexShrink:0 }}>◆</span>{f}
          </li>
        ))}
      </ul>
      <button
        onClick={() => window.history.pushState({},'','/pricing')}
        style={{
          width:'100%',padding:'14px 0',borderRadius:8,
          border:`1px solid ${color}`,
          background:hov?color:'transparent',
          color:hov?'#06080F':color,
          fontFamily:"'Orbitron',sans-serif",fontSize:12,letterSpacing:'0.2em',
          fontWeight:700,cursor:'pointer',transition:'all .2s ease',
        }}
      >LOCK FOUNDING RATE</button>
      <p style={{
        textAlign:'center',marginTop:12,
        fontFamily:"'Orbitron',sans-serif",fontSize:9,
        letterSpacing:'0.15em',color:'#f59e0b',opacity:.6,
      }}>{foundingLeft} SPOTS REMAINING</p>
    </div>
  );
}
