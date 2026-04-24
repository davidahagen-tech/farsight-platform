import { useState } from 'react';
import { supabase } from '../lib/supabase';

const SUPABASE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';

const IMG = {
  platformHero: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-platform-hero.webp',
  agentHero: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-agent-hero.webp',
  pviGlobe: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-pvi-globe.webp',
  agentFace: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-agent-face.webp',
  foundingKey: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-founding-key.webp',
  agentNetwork: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-agent-network.webp',
  platformCampus: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-platform-campus.webp',
  farsightHero: 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/b2b-farsight-hero.webp',
};

type Tab = 'platform' | 'agent';
type TeamSize = '2-5' | '6-15' | '16-50' | '50+' | '';
type UseCase = 'Agency — creating for clients' | 'Brand — internal content team' | 'Media company' | 'Creator network' | 'Other' | '';

export default function B2BPage() {
  const [activeTab, setActiveTab] = useState<Tab>('platform');
  const [platformForm, setPlatformForm] = useState({ name: '', company: '', email: '', teamSize: '' as TeamSize, useCase: '' as UseCase });
  const [platformSubmitting, setPlatformSubmitting] = useState(false);
  const [platformSubmitted, setPlatformSubmitted] = useState(false);
  const [agentForm, setAgentForm] = useState({ name: '', company: '', email: '', teamSize: '' as TeamSize, useCase: '' as UseCase, currentTools: '', monthlyVolume: '', goals: '' });
  const [agentSubmitting, setAgentSubmitting] = useState(false);
  const [agentSubmitted, setAgentSubmitted] = useState(false);

  const submitApplication = async (type: 'platform' | 'agent') => {
    const form = type === 'platform' ? platformForm : agentForm;
    if (!form.name || !form.company || !form.email) return;
    type === 'platform' ? setPlatformSubmitting(true) : setAgentSubmitting(true);
    try {
      await fetch(`${SUPABASE_URL}/functions/v1/send-b2b-application`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ANON_KEY}` },
        body: JSON.stringify({
          name: form.name, company: form.company, email: form.email,
          team_size: form.teamSize, use_case: form.useCase,
          current_tools: type === 'agent' ? agentForm.currentTools : '',
          monthly_content_volume: type === 'agent' ? agentForm.monthlyVolume : '',
          goals: type === 'agent' ? agentForm.goals : '',
          application_type: type,
        }),
      });
      type === 'platform' ? setPlatformSubmitted(true) : setAgentSubmitted(true);
    } catch (err) {
      console.error('Application submit error:', err);
    } finally {
      type === 'platform' ? setPlatformSubmitting(false) : setAgentSubmitting(false);
    }
  };

  const inp = { backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' };

  const BgSection = ({ img, overlay, children, className = '', style = {} }: {
    img: string; overlay: string; children: React.ReactNode; className?: string; style?: React.CSSProperties;
  }) => (
    <div style={{ position: 'relative', ...style }} className={className}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0 }} />
      <div style={{ position: 'absolute', inset: 0, background: overlay, zIndex: 1 }} />
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#06080F', color: 'white' }}>

      {/* SHARED HERO */}
      <BgSection
        img={IMG.platformHero}
        overlay="linear-gradient(180deg, rgba(10,10,26,0.48) 0%, rgba(10,10,26,0.85) 100%)"
        style={{ textAlign: 'center', padding: '96px 24px 64px', borderBottom: '1px solid rgba(34,211,238,0.1)' }}
      >
        <p className="text-cyan-400 text-xs uppercase tracking-widest font-semibold mb-4">Farsight for Business</p>
        <h1 className="font-bold text-5xl md:text-6xl text-white mb-6 leading-tight" style={{ maxWidth: '900px', margin: '0 auto 24px' }}>
          Your Competitors Are About to{' '}
          <span style={{ background: 'linear-gradient(135deg, #22d3ee, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Fall Behind.</span>
        </h1>
        <p className="text-gray-300 text-xl leading-relaxed" style={{ maxWidth: '800px', margin: '0 auto 16px' }}>
          Farsight gives agencies, brands, and media companies the AI that predicts what goes viral before it trends — plus a custom-built AI agent that sells, serves, and scales your operation around the clock.
        </p>
        <p className="text-gray-400 text-sm" style={{ marginBottom: '40px' }}>There is no comparable platform. Early access is limited.</p>
        <div className="inline-flex items-center gap-1 p-1 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <button onClick={() => setActiveTab('platform')} className="px-8 py-3 rounded-lg font-bold text-sm transition-all" style={{ backgroundColor: activeTab === 'platform' ? '#22d3ee' : 'transparent', color: activeTab === 'platform' ? '#0a0a1a' : '#9ca3af' }}>
            📊 Platform Access
          </button>
          <button onClick={() => setActiveTab('agent')} className="px-8 py-3 rounded-lg font-bold text-sm transition-all" style={{ backgroundColor: activeTab === 'agent' ? '#a855f7' : 'transparent', color: activeTab === 'agent' ? 'white' : '#9ca3af' }}>
            🤖 AI Agent Deployment
          </button>
        </div>
      </BgSection>

      {/* PLATFORM TAB */}
      {activeTab === 'platform' && (
        <div data-blaze-section="b2b-platform">

          {/* Feature Cards */}
          <BgSection img={IMG.platformCampus} overlay="linear-gradient(180deg, rgba(10,10,26,0.82) 0%, rgba(10,10,26,0.93) 100%)" className="px-6 py-16">
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
              <div className="text-center mb-12">
                <h2 className="font-bold text-3xl text-white mb-3">Four Proprietary AI Services. Zero Comparable Alternatives.</h2>
                <p className="text-gray-400 max-w-2xl mx-auto">Each service delivers a genuine competitive advantage on its own. Together, they make your organization untouchable in your market.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    icon: '🎯',
                    title: 'Predictive Viral Intelligence™',
                    color: '#22d3ee',
                    desc: 'Know what content will go viral 24–72 hours before it peaks. Your creative team stops guessing and starts winning — every single cycle. Built on real-time signals across every major platform.',
                    cta: null,
                  },
                  {
                    icon: '🔭',
                    title: 'Custom Farsight™',
                    color: '#f59e0b',
                    desc: 'Every other intelligence tool tells you what\'s happening now. Custom Farsight™ tells you what\'s about to happen — in your specific industry, for your specific market. A private forward-prediction system no competitor has access to. Ask us about building yours.',
                    cta: { label: 'Ask about Custom Farsight™ →', scroll: 'b2b-application' },
                    badge: 'Exclusive — Custom Built',
                  },
                  {
                    icon: '⚡',
                    title: 'Your Own AI Brand Agent',
                    color: '#a855f7',
                    desc: 'We build, install, and maintain a custom AI agent trained on your brand voice. It handles sales inquiries, customer service, onboarding, and retention — 24/7, at scale.',
                    cta: { label: 'Learn about Agent Deployment →', tab: 'agent' },
                  },
                  {
                    icon: '🏷️',
                    title: 'White-Label Ready',
                    color: '#22d3ee',
                    desc: 'Your logo. Your domain. Your platform. Remove all Viral Brain branding and deploy the full system as your own proprietary technology — a genuine competitive moat your clients cannot get anywhere else.',
                    cta: null,
                  },
                ].map((card) => (
                  <div key={card.title} className="rounded-2xl p-6 transition-all hover:scale-[1.01]" style={{ backgroundColor: 'rgba(10,10,26,0.72)', border: `1px solid ${card.color}25`, backdropFilter: 'blur(8px)' }}>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-3xl">{card.icon}</span>
                      {card.badge && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: 'rgba(245,158,11,0.2)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.4)' }}>{card.badge}</span>
                      )}
                    </div>
                    <h3 className="font-bold text-lg text-white mb-2">{card.title}</h3>
                    <p className="text-gray-300 text-sm leading-relaxed mb-4">{card.desc}</p>
                    {card.cta && (
                      <button
                        onClick={() => {
                          if (card.cta?.tab) setActiveTab(card.cta.tab as Tab);
                          if (card.cta?.scroll) {
                            const el = document.querySelector(`[data-blaze-section="${card.cta.scroll}"]`);
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                          }
                        }}
                        className="text-xs font-bold px-4 py-2 rounded-lg transition-all"
                        style={{ backgroundColor: `rgba(${card.color === '#f59e0b' ? '245,158,11' : '168,85,247'},0.15)`, color: card.color, border: `1px solid ${card.color}50` }}
                      >
                        {card.cta.label}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </BgSection>

          {/* CUSTOM FARSIGHT SECTION */}
          <div className="px-6 py-16 max-w-5xl mx-auto">
            <BgSection
              img={IMG.farsightHero}
              overlay="linear-gradient(135deg, rgba(10,10,26,0.28) 0%, rgba(20,10,40,0.52) 100%)"
              className="rounded-2xl overflow-hidden"
              style={{ border: '1px solid rgba(245,158,11,0.4)' }}
            >
              {/* Farsight Header */}
              <div className="px-8 pt-10 pb-8" style={{ borderBottom: '1px solid rgba(245,158,11,0.2)' }}>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">🔭</span>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider" style={{ backgroundColor: 'rgba(245,158,11,0.2)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.4)' }}>Exclusive Custom Service — First 5 Clients Only</div>
                </div>
                <h2 className="font-bold text-4xl text-white mb-2">Custom Farsight™</h2>
                <p className="text-amber-400 text-lg font-semibold mb-4">The Only Forward Intelligence System Built Exclusively for Your Industry.</p>
                <p className="text-gray-200 text-base leading-relaxed max-w-3xl">Every competitive intelligence tool on the market tells you what's happening now. Google Trends. Brandwatch. Semrush. All backward-looking. All reactive. All telling you about trends that have already peaked.</p>
                <p className="text-gray-200 text-base leading-relaxed max-w-3xl mt-3">Custom Farsight™ is different in a way that cannot be replicated. It tells you what's about to happen in your specific industry — 24, 48, 72 hours before it breaks. Trained exclusively on your competitors, your market signals, your audience. No other organization in your space sees it. No other platform builds this.</p>
              </div>

              {/* Why It's Different */}
              <div className="px-8 py-8" style={{ borderBottom: '1px solid rgba(245,158,11,0.15)', backgroundColor: 'rgba(10,10,26,0.6)' }}>
                <p className="text-amber-400 text-xs uppercase tracking-wider font-semibold mb-6">Why Custom Farsight™ Is Unlike Anything Else</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {[
                    {
                      icon: '⏰',
                      title: 'Forward-Looking by Design',
                      desc: 'Every other tool is reactive — it reports what already happened. Custom Farsight™ uses emotional trigger classification, velocity scoring, and momentum tracking to predict what\'s about to happen. Your team acts before competitors even see the trend.',
                    },
                    {
                      icon: '🔒',
                      title: 'Exclusively Yours',
                      desc: 'Your Custom Farsight™ is trained on your industry signals, your competitor landscape, and your specific market. No other organization — not even another Viral Brain client — sees your predictions. It is proprietary intelligence you own.',
                    },
                    {
                      icon: '📈',
                      title: 'Self-Improving Intelligence',
                      desc: 'Every prediction your team acts on feeds back into the system. Every result you record makes the next prediction sharper. Custom Farsight™ learns your market the way no static tool ever could — it gets smarter every month you use it.',
                    },
                  ].map((item) => (
                    <div key={item.title} className="rounded-xl p-5" style={{ backgroundColor: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
                      <div className="text-2xl mb-3">{item.icon}</div>
                      <h4 className="text-white font-bold text-sm mb-2">{item.title}</h4>
                      <p className="text-gray-300 text-xs leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Industry Examples */}
              <div className="px-8 py-8" style={{ borderBottom: '1px solid rgba(245,158,11,0.15)', backgroundColor: 'rgba(10,10,26,0.6)' }}>
                <p className="text-amber-400 text-xs uppercase tracking-wider font-semibold mb-2">What Custom Farsight™ Sees — By Industry</p>
                <p className="text-gray-500 text-xs mb-6">Your competitors are reacting to trends that peaked 48 hours ago. Here's what your team would know instead:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      icon: '🏆',
                      industry: 'Sports Agency',
                      before: 'Competitor posts about the athlete story after it goes viral',
                      after: 'Your team had content ready 72 hours before it broke — first mover in every major sports cycle',
                    },
                    {
                      icon: '🛍️',
                      industry: 'Retail Brand',
                      before: 'Marketing team scrambles to react to trending product category',
                      after: 'Campaign was live before the trend peaked — captured demand at maximum intent, minimum competition',
                    },
                    {
                      icon: '📺',
                      industry: 'Media Company',
                      before: 'Editorial team covers stories everyone else is already covering',
                      after: 'Editors assigned the story 48 hours early — exclusive coverage, maximum search traffic, audience authority',
                    },
                    {
                      icon: '🎯',
                      industry: 'Marketing Agency',
                      before: 'Client asks why competitors are winning the news cycle again',
                      after: 'You walk into every pitch with documented trend predictions — proof your agency sees what others miss',
                    },
                  ].map((item) => (
                    <div key={item.industry} className="rounded-xl p-5" style={{ backgroundColor: 'rgba(10,10,26,0.5)', border: '1px solid rgba(245,158,11,0.1)' }}>
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl">{item.icon}</span>
                        <p className="text-amber-400 font-bold text-sm">{item.industry}</p>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          <span className="text-red-400 text-xs font-bold flex-shrink-0 mt-0.5">WITHOUT</span>
                          <p className="text-gray-400 text-xs leading-relaxed">{item.before}</p>
                        </div>
                        <div className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
                          <span className="text-amber-400 text-xs font-bold flex-shrink-0 mt-0.5">WITH</span>
                          <p className="text-gray-200 text-xs leading-relaxed">{item.after}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* What's Included */}
              <div className="px-8 py-8" style={{ borderBottom: '1px solid rgba(245,158,11,0.15)', backgroundColor: 'rgba(10,10,26,0.6)' }}>
                <p className="text-amber-400 text-xs uppercase tracking-wider font-semibold mb-5">What's Included in Every Custom Farsight™ Deployment</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { icon: '⚙️', title: 'Industry Signal Configuration', desc: 'We define your trend categories, competitor signals, keyword universe, and scoring weights. Your Farsight™ thinks exactly like your market.' },
                    { icon: '📡', title: 'Custom Prediction Horizons', desc: 'Standard is 7/14/30-day. Yours can be 48-hour sprint predictions, 90-day planning horizons, or any configuration your operation requires.' },
                    { icon: '🔔', title: 'Farsight™ Alerts', desc: 'Automated notifications the moment a trend in your industry crosses a threshold score. Your team is alerted before they even open the dashboard.' },
                    { icon: '🏷️', title: 'Private White-Label Dashboard', desc: 'Your team accesses a filtered Farsight™ view showing only your industry predictions. No creator noise. Your logo, your domain, your intelligence.' },
                    { icon: '🔄', title: 'Monthly Calibration Sessions', desc: 'We review prediction accuracy, update signal sources, refine scoring weights, and calibrate against your actual market outcomes every month.' },
                    { icon: '⚡', title: 'Full Platform Access', desc: 'Every Custom Farsight™ deployment includes full Viral Brain platform access — Studio, PVI™, VIE™, and everything we build next.' },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(245,158,11,0.08)' }}>
                      <span className="text-lg flex-shrink-0">{item.icon}</span>
                      <div>
                        <p className="text-white font-semibold text-sm mb-1">{item.title}</p>
                        <p className="text-gray-400 text-xs leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Farsight Pricing */}
              <div className="px-8 py-8" style={{ backgroundColor: 'rgba(10,10,26,0.75)' }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-3">Standard Pricing</p>
                    <p className="text-white font-bold text-3xl mb-1">$997<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                    <p className="text-gray-500 text-xs mb-4">+ $3,500 one-time setup fee</p>
                    <ul className="space-y-1.5 text-xs text-gray-400">
                      {['Full industry signal configuration', 'Custom prediction horizons', 'Farsight™ Alerts', 'Private white-label dashboard', 'Monthly calibration session', 'Full platform access'].map(f => (
                        <li key={f} className="flex items-center gap-2"><span className="text-gray-600">✓</span>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <BgSection
                    img={IMG.foundingKey}
                    overlay="linear-gradient(135deg, rgba(10,10,26,0.82) 0%, rgba(20,10,30,0.9) 100%)"
                    className="rounded-xl p-5 relative"
                    style={{ border: '2px solid rgba(245,158,11,0.5)' }}
                  >
                    <div className="absolute -top-3 left-6 text-xs px-3 py-1 rounded-full font-bold" style={{ backgroundColor: '#f59e0b', color: '#0a0a1a' }}>Founding Client — 5 Only</div>
                    <p className="text-amber-400 text-xs uppercase tracking-wider mb-3 mt-2">Early Access Pricing</p>
                    <p className="text-white font-bold text-3xl mb-1">$597<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                    <p className="text-amber-400 text-xs mb-4 font-semibold">Setup $1,750 (50% off) · Rate locked for life</p>
                    <ul className="space-y-1.5 text-xs text-gray-200">
                      {['Everything in standard', 'Setup fee 50% off — save $1,750', '$400/mo less than standard forever', 'Quarterly strategy session with David', '6-month minimum commitment', 'First priority for new Farsight™ capabilities'].map(f => (
                        <li key={f} className="flex items-center gap-2"><span className="text-amber-400">✓</span>{f}</li>
                      ))}
                    </ul>
                    <div className="mt-4 p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>
                      <p className="text-amber-300 text-xs font-semibold">You save $1,750 upfront + $4,800/year vs standard pricing</p>
                    </div>
                  </BgSection>
                </div>
                <p className="text-gray-600 text-xs text-center">Custom Farsight™ deployments are scoped individually. Contact us to discuss your industry and prediction requirements.</p>
              </div>
            </BgSection>
          </div>

          {/* CUSTOM PVI SECTION */}
          <div className="px-6 pb-16 max-w-5xl mx-auto">
            <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(168,85,247,0.3)', background: 'linear-gradient(135deg, rgba(168,85,247,0.04) 0%, rgba(10,10,26,0.98) 100%)' }}>
              <div className="px-8 pt-8 pb-6" style={{ borderBottom: '1px solid rgba(168,85,247,0.15)' }}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">🌐</span>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider" style={{ backgroundColor: 'rgba(168,85,247,0.15)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.3)' }}>Premium — First 5 Clients Only</div>
                </div>
                <h2 className="font-bold text-3xl text-white mb-3">Custom PVI™ Platform</h2>
                <p className="text-gray-300 text-lg leading-relaxed max-w-3xl">A private white-labeled Predictive Viral Intelligence™ system trained exclusively on your industry — your competitors, your signals, your trends. No other organization in your space has access to it.</p>
              </div>
              <div className="px-8 py-6" style={{ borderBottom: '1px solid rgba(168,85,247,0.1)' }}>
                <p className="text-purple-400 text-xs uppercase tracking-wider font-semibold mb-5">What Your Custom PVI™ Watches — Examples by Industry</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { icon: '🏆', industry: 'Sports Agency', desc: 'Athlete culture, contract drama, game moments — predicting which stories go viral before your competitors book them.' },
                    { icon: '🛍️', industry: 'Retail Brand', desc: 'Product trends, consumer sentiment shifts — predicting which stories drive purchase intent before the market moves.' },
                    { icon: '📺', industry: 'Media Company', desc: 'Editorial intelligence — predicting which stories to cover, which angles will perform, before the news cycle peaks.' },
                    { icon: '🎯', industry: 'Marketing Agency', desc: 'Your secret pitch weapon — trend predictions 48 hours before they peak, content ready before competitors see the wave.' },
                  ].map((item) => (
                    <div key={item.industry} className="rounded-xl p-4" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(168,85,247,0.12)' }}>
                      <div className="text-2xl mb-2">{item.icon}</div>
                      <p className="text-purple-400 font-bold text-sm mb-2">{item.industry}</p>
                      <p className="text-gray-400 text-xs leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="px-8 py-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <p className="text-gray-400 text-xs uppercase tracking-wider mb-3">Standard Pricing</p>
                    <p className="text-white font-bold text-3xl mb-1">$1,497<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                    <p className="text-gray-500 text-xs mb-4">+ $5,000 one-time setup fee</p>
                    <ul className="space-y-1.5 text-xs text-gray-400">
                      {['Full industry configuration', 'Custom Blaze persona', 'Private white-label dashboard', 'Monthly calibration session', 'Performance reporting', 'Full platform access'].map(f => (
                        <li key={f} className="flex items-center gap-2"><span className="text-gray-600">✓</span>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <BgSection
                    img={IMG.foundingKey}
                    overlay="linear-gradient(135deg, rgba(10,10,26,0.82) 0%, rgba(15,5,35,0.9) 100%)"
                    className="rounded-xl p-5 relative"
                    style={{ border: '2px solid rgba(168,85,247,0.4)' }}
                  >
                    <div className="absolute -top-3 left-6 text-xs px-3 py-1 rounded-full font-bold" style={{ backgroundColor: '#a855f7', color: 'white' }}>Founding Client — 5 Only</div>
                    <p className="text-purple-400 text-xs uppercase tracking-wider mb-3 mt-2">Early Access Pricing</p>
                    <p className="text-white font-bold text-3xl mb-1">$997<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                    <p className="text-purple-400 text-xs mb-4 font-semibold">Setup $2,500 (50% off) · Rate locked for life</p>
                    <ul className="space-y-1.5 text-xs text-gray-200">
                      {['Everything in standard', 'Setup 50% off — save $2,500', '$500/mo less than standard forever', 'Quarterly strategy session with David', '6-month minimum commitment', 'First priority for all new capabilities'].map(f => (
                        <li key={f} className="flex items-center gap-2"><span className="text-purple-400">✓</span>{f}</li>
                      ))}
                    </ul>
                    <div className="mt-4 p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)' }}>
                      <p className="text-purple-200 text-xs font-semibold">You save $2,500 upfront + $6,000/year vs standard pricing</p>
                    </div>
                  </BgSection>
                </div>
              </div>
            </div>
          </div>

          {/* FULL STACK BUNDLE CALLOUT */}
          <div className="px-6 pb-16 max-w-5xl mx-auto">
            <div className="rounded-2xl p-8" style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.06) 0%, rgba(168,85,247,0.06) 50%, rgba(245,158,11,0.06) 100%)', border: '1px solid rgba(245,158,11,0.3)' }}>
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4 text-xs font-bold uppercase tracking-wider" style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                  🚀 The Complete Stack — Most Powerful Option
                </div>
                <h2 className="font-bold text-3xl text-white mb-3">The Full Competitive Intelligence Operation</h2>
                <p className="text-gray-300 text-lg max-w-2xl mx-auto">AI Agent + Custom PVI™ + Custom Farsight™. Three capabilities no competitor has. One organization that sees the future, understands the present, and acts before anyone else.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {[
                  { icon: '🤖', name: 'AI Agent', desc: 'Sells and serves 24/7', color: '#a855f7' },
                  { icon: '🌐', name: 'Custom PVI™', desc: 'Owns your industry intelligence', color: '#22d3ee' },
                  { icon: '🔭', name: 'Custom Farsight™', desc: 'Sees what\'s coming before anyone else', color: '#f59e0b' },
                ].map((item) => (
                  <div key={item.name} className="rounded-xl p-4 text-center" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: `1px solid ${item.color}30` }}>
                    <div className="text-3xl mb-2">{item.icon}</div>
                    <p className="font-bold text-white text-sm mb-1">{item.name}</p>
                    <p className="text-xs" style={{ color: item.color }}>{item.desc}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-gray-400 text-xs uppercase tracking-wider mb-3">Standard Full Stack</p>
                  <p className="text-white font-bold text-3xl mb-1">$2,497<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                  <p className="text-gray-500 text-xs mt-1 mb-3">+ $9,500 setup (save $2,500 vs separate)</p>
                  <p className="text-gray-500 text-xs">Agent $997 + PVI $1,497 + Farsight $997 = $3,491 separately → $2,497 bundled</p>
                </div>
                <div className="rounded-xl p-5 relative" style={{ backgroundColor: 'rgba(245,158,11,0.06)', border: '2px solid rgba(245,158,11,0.4)' }}>
                  <div className="absolute -top-3 left-6 text-xs px-3 py-1 rounded-full font-bold" style={{ backgroundColor: '#f59e0b', color: '#0a0a1a' }}>Founding Full Stack — 3 Only</div>
                  <p className="text-amber-400 text-xs uppercase tracking-wider mb-3 mt-2">Early Access</p>
                  <p className="text-white font-bold text-3xl mb-1">$1,497<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                  <p className="text-amber-400 text-xs font-semibold mb-3">Setup $4,750 (50% off) · All rates locked for life</p>
                  <p className="text-gray-400 text-xs">Save $12,000/year vs standard full stack · $23,928/year vs buying all three separately</p>
                </div>
              </div>
              <button
                onClick={() => { const el = document.querySelector('[data-blaze-section="b2b-application"]'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }}
                className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #22d3ee, #a855f7, #f59e0b)' }}
              >
                Apply for Full Stack Founding Program →
              </button>
            </div>
          </div>

          {/* Standard Platform Pricing Tiers */}
          <div className="px-6 pb-16 max-w-5xl mx-auto" data-blaze-section="b2b-pricing">
            <div className="rounded-2xl p-8" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p className="text-cyan-400 text-xs uppercase tracking-widest font-semibold mb-2">Team Platform Access — Early Access Pricing</p>
              <p className="text-gray-500 text-sm mb-8">Standard platform access for teams who want shared credit pools and organizational intelligence without custom deployments.</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {[
                  { name: 'Studio Team', price: '$249', period: '/mo', seats: '3 seats', credits: '20,000 cr/mo', note: 'Shared pool', color: '#22d3ee', popular: false },
                  { name: 'Agency', price: '$799', period: '/mo', seats: '10 seats', credits: '80,000 cr/mo', note: 'Priority support', color: '#a855f7', popular: true },
                  { name: 'Enterprise', price: 'Custom', period: '', seats: 'Unlimited', credits: 'Custom volume', note: 'White-label + dedicated CSM', color: '#f59e0b', popular: false },
                ].map((tier) => (
                  <div key={tier.name} className="rounded-xl p-5 relative" style={{ backgroundColor: tier.popular ? 'rgba(168,85,247,0.06)' : 'rgba(255,255,255,0.03)', border: `1px solid ${tier.popular ? 'rgba(168,85,247,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
                    {tier.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs px-3 py-1 rounded-full font-bold" style={{ backgroundColor: '#a855f7', color: 'white' }}>Most Popular</div>}
                    <p className="text-white font-bold mb-2">{tier.name}</p>
                    <p className="font-bold text-3xl mb-1" style={{ color: tier.color }}>{tier.price}<span className="text-sm font-normal text-gray-500">{tier.period}</span></p>
                    <p className="text-gray-400 text-xs mb-1">{tier.seats} · {tier.credits}</p>
                    <p className="text-gray-600 text-xs">{tier.note}</p>
                  </div>
                ))}
              </div>
              <p className="text-gray-600 text-xs text-center">Pricing finalized with account managers. All plans include full platform access.</p>
            </div>
          </div>

          {/* Platform Application Form */}
          <div className="px-6 pb-20 max-w-3xl mx-auto" data-blaze-section="b2b-application">
            <div className="rounded-2xl p-8" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(34,211,238,0.2)' }}>
              {platformSubmitted ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">✅</div>
                  <h3 className="text-white font-bold text-2xl mb-2">Application Received</h3>
                  <p className="text-gray-400">We review every application personally. Expect to hear from us within 2 business days with a private strategy session invitation.</p>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-white mb-1">Apply for a Strategy Call</h2>
                  <p className="text-cyan-400 text-sm font-semibold mb-2">Tell us which service interests you — we'll design it specifically for your organization.</p>
                  <p className="text-gray-400 text-sm mb-8">We review every application personally. Qualifying organizations receive a private strategy session at no cost and no commitment — we'll map exactly how Viral Brain's services would integrate into your operation.</p>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Your Name *</label>
                        <input value={platformForm.name} onChange={e => setPlatformForm(p => ({ ...p, name: e.target.value }))} placeholder="First Last" className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={inp} />
                      </div>
                      <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Company *</label>
                        <input value={platformForm.company} onChange={e => setPlatformForm(p => ({ ...p, company: e.target.value }))} placeholder="Your company or agency name" className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={inp} />
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Work Email *</label>
                      <input value={platformForm.email} onChange={e => setPlatformForm(p => ({ ...p, email: e.target.value }))} placeholder="you@company.com" type="email" className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={inp} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Team Size</label>
                        <div className="flex gap-2 flex-wrap">
                          {(['2-5', '6-15', '16-50', '50+'] as TeamSize[]).map(s => (
                            <button key={s} onClick={() => setPlatformForm(p => ({ ...p, teamSize: s }))} className="px-3 py-2 rounded-lg text-xs font-semibold transition-all" style={{ backgroundColor: platformForm.teamSize === s ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.05)', border: platformForm.teamSize === s ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.1)', color: platformForm.teamSize === s ? '#22d3ee' : '#9ca3af' }}>{s}</button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Primary Use Case</label>
                        <div className="space-y-1">
                          {(['Agency — creating for clients', 'Brand — internal content team', 'Media company', 'Creator network', 'Other'] as UseCase[]).map(u => (
                            <button key={u} onClick={() => setPlatformForm(p => ({ ...p, useCase: u }))} className="w-full px-3 py-2 rounded-lg text-xs text-left transition-all" style={{ backgroundColor: platformForm.useCase === u ? 'rgba(34,211,238,0.1)' : 'rgba(255,255,255,0.03)', border: platformForm.useCase === u ? '1px solid rgba(34,211,238,0.3)' : '1px solid rgba(255,255,255,0.07)', color: platformForm.useCase === u ? '#22d3ee' : '#9ca3af' }}>{u}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button onClick={() => submitApplication('platform')} disabled={!platformForm.name || !platformForm.company || !platformForm.email || platformSubmitting} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed" style={{ background: 'linear-gradient(135deg, #22d3ee, #a855f7)' }}>
                      {platformSubmitting ? 'Submitting...' : 'Apply for Strategy Call →'}
                    </button>
                    <p className="text-gray-600 text-xs text-center">No commitments. We'll follow up within 2 business days.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AGENT TAB */}
      {activeTab === 'agent' && (
        <div data-blaze-section="b2b-agent-offer">

          {/* Agent Hero */}
          <BgSection
            img={IMG.agentHero}
            overlay="linear-gradient(180deg, rgba(10,10,26,0.42) 0%, rgba(10,10,26,0.88) 100%)"
            className="px-6 py-16 text-center"
          >
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-bold uppercase tracking-wider" style={{ backgroundColor: 'rgba(168,85,247,0.15)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.3)' }}>
                🤖 Founding Partner Program — 10 Organizations Only
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                We'll Build Your Organization<br />
                <span style={{ background: 'linear-gradient(135deg, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Its Own AI Sales &amp; Service Agent.</span>
              </h2>
              <p className="text-gray-200 text-lg leading-relaxed mb-4 max-w-3xl mx-auto">Built on the same engine as Blaze — trained on your products, your brand voice, your customer journey. It handles inbound leads, answers support questions, qualifies prospects, and closes sales while your team sleeps.</p>
              <p className="text-gray-400 text-sm">This is not a chatbot. It's a revenue-generating team member that costs less than one salary and works every hour of every day.</p>
            </div>
          </BgSection>

          {/* You're Already Talking to One */}
          <div className="px-6 pt-12 pb-8 max-w-3xl mx-auto">
            <BgSection
              img={IMG.agentFace}
              overlay="linear-gradient(135deg, rgba(10,10,26,0.78) 0%, rgba(20,5,45,0.88) 100%)"
              className="rounded-2xl p-6 text-center"
              style={{ border: '1px solid rgba(168,85,247,0.25)' }}
            >
              <p className="text-purple-400 font-bold text-sm uppercase tracking-wider mb-3">You're Already Talking to One</p>
              <p className="text-white text-lg font-semibold mb-2">See the Blaze widget in the bottom-right corner?</p>
              <p className="text-gray-300 text-sm leading-relaxed">That's exactly what we build for your organization — except trained on your products, your pricing, your customers. Open it. Ask it anything. You're already experiencing the product firsthand.</p>
            </BgSection>
          </div>

          {/* What's Included */}
          <BgSection
            img={IMG.agentNetwork}
            overlay="linear-gradient(180deg, rgba(10,10,26,0.85) 0%, rgba(10,10,26,0.92) 100%)"
            className="px-6 pb-16"
          >
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
              <h3 className="text-2xl font-bold text-white text-center mb-10 pt-8">What's Included in Every Agent Deployment</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  { icon: '🧠', title: 'Brand Training', desc: 'We train your agent on your products, services, pricing, FAQs, tone of voice, and sales process. It knows your business as well as your best employee.' },
                  { icon: '🚀', title: 'Full Deployment', desc: 'We install and configure your agent on your website, landing pages, or internal tools. You\'re live within 7 business days of onboarding.' },
                  { icon: '🔄', title: 'Ongoing Maintenance', desc: 'Monthly performance reports, one retraining session per month, and a direct line to our team for urgent updates. We manage everything.' },
                  { icon: '💬', title: 'Sales & Service Capability', desc: 'Qualifies inbound leads, answers support questions, handles objections, books calls, and escalates complex issues to your human team automatically.' },
                  { icon: '📊', title: 'Performance Intelligence', desc: 'Monthly reports showing conversations handled, leads qualified, questions resolved, and estimated revenue impact.' },
                  { icon: '⚡', title: 'Full Platform Access', desc: 'Every Agent Deployment includes full Viral Brain platform access — PVI™, Studio, Farsight™, and everything we build next.' },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl p-5" style={{ backgroundColor: 'rgba(10,10,26,0.75)', border: '1px solid rgba(168,85,247,0.2)', backdropFilter: 'blur(8px)' }}>
                    <div className="text-2xl mb-3">{item.icon}</div>
                    <h4 className="text-white font-bold text-sm mb-2">{item.title}</h4>
                    <p className="text-gray-300 text-xs leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </BgSection>

          {/* Agent Pricing */}
          <div className="px-6 pb-10 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-2xl p-6" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <p className="text-gray-400 text-xs uppercase tracking-wider mb-3">Standard Pricing</p>
                <p className="text-white font-bold text-4xl mb-1">$997<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                <p className="text-gray-500 text-xs mt-1 mb-4">+ $2,500 one-time setup fee</p>
                <ul className="space-y-2 text-sm text-gray-400">
                  {['Custom agent built on your brand', 'Deployed within 7 business days', 'Monthly retraining + performance report', 'Full Viral Brain platform access', 'Priority support'].map(f => (
                    <li key={f} className="flex items-center gap-2"><span className="text-gray-600">✓</span>{f}</li>
                  ))}
                </ul>
              </div>
              <BgSection
                img={IMG.foundingKey}
                overlay="linear-gradient(135deg, rgba(10,10,26,0.8) 0%, rgba(20,5,40,0.9) 100%)"
                className="rounded-2xl p-6 relative"
                style={{ border: '2px solid rgba(168,85,247,0.4)' }}
              >
                <div className="absolute -top-3 left-6 text-xs px-3 py-1 rounded-full font-bold" style={{ backgroundColor: '#a855f7', color: 'white' }}>Founding Partner — 10 Only</div>
                <p className="text-purple-400 text-xs uppercase tracking-wider mb-3 mt-2">Early Access Pricing</p>
                <p className="text-white font-bold text-4xl mb-1">$597<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                <p className="text-purple-400 text-xs mt-1 mb-4 font-semibold">Setup fee waived · Rate locked for life</p>
                <ul className="space-y-2 text-sm text-gray-200">
                  {['Everything in standard', 'Setup fee completely waived ($2,500 saved)', '$400/mo less than standard forever', 'Quarterly strategy call with our team', '6-month minimum commitment', 'First priority for new features'].map(f => (
                    <li key={f} className="flex items-center gap-2"><span className="text-purple-400">✓</span>{f}</li>
                  ))}
                </ul>
                <div className="mt-4 p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)' }}>
                  <p className="text-purple-200 text-xs font-semibold">You save $2,500 upfront + $4,800/year vs standard pricing</p>
                </div>
              </BgSection>
            </div>
          </div>

          {/* Bundle Callout */}
          <div className="px-6 pb-10 max-w-4xl mx-auto">
            <div className="rounded-2xl p-6" style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.08) 0%, rgba(245,158,11,0.08) 100%)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">⚡</span>
                <div>
                  <p className="text-white font-bold text-lg">Bundle: AI Agent + Custom PVI™ + Custom Farsight™</p>
                  <p className="text-amber-400 text-sm font-semibold">The complete AI-powered organization — best value</p>
                </div>
                <div className="ml-auto px-3 py-1 rounded-full text-xs font-bold flex-shrink-0" style={{ backgroundColor: 'rgba(245,158,11,0.2)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>Save up to $1,000/mo</div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-5">Your own AI agent running sales and service 24/7, a private intelligence system watching your market, and forward predictions telling you what's coming before it arrives. Three capabilities no competitor has. One monthly investment.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div className="rounded-xl p-4" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-gray-400 text-xs uppercase tracking-wider mb-2">Standard Full Stack</p>
                  <p className="text-white font-bold text-2xl mb-1">$2,497<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                  <p className="text-gray-500 text-xs mt-1">+ $9,500 setup · saves $2,500 vs separate</p>
                </div>
                <div className="rounded-xl p-4" style={{ backgroundColor: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.3)' }}>
                  <p className="text-amber-400 text-xs uppercase tracking-wider mb-2">Founding Full Stack — 3 Only</p>
                  <p className="text-white font-bold text-2xl mb-1">$1,497<span className="text-gray-500 text-sm font-normal">/mo</span></p>
                  <p className="text-amber-400 text-xs mt-1 font-semibold">Setup $4,750 · All rates locked for life</p>
                </div>
              </div>
              <button
                onClick={() => { const el = document.querySelector('[data-blaze-section="b2b-application"]'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }}
                className="w-full py-3 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90"
                style={{ background: 'linear-gradient(135deg, #a855f7, #f59e0b)' }}
              >
                Apply for Founding Bundle Program →
              </button>
            </div>
          </div>

          {/* Agent Application Form */}
          <div className="px-6 pb-20 max-w-3xl mx-auto" data-blaze-section="b2b-application">
            <div className="rounded-2xl p-8" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(168,85,247,0.3)' }}>
              {agentSubmitted ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🤖</div>
                  <h3 className="text-white font-bold text-2xl mb-2">Founding Partner Application Received</h3>
                  <p className="text-gray-400">We personally review every agent application. You'll hear from us within 48 hours with next steps for your custom deployment.</p>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-white mb-1">Apply for Founding Partner Program</h2>
                  <p className="text-purple-400 text-sm font-semibold mb-2">10 organizations only · Setup fee waived · $597/mo locked for life</p>
                  <p className="text-gray-400 text-sm mb-8">Tell us about your organization. We'll review your application personally and reach out within 48 hours to design your agent together.</p>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Your Name *</label>
                        <input value={agentForm.name} onChange={e => setAgentForm(p => ({ ...p, name: e.target.value }))} placeholder="First Last" className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={inp} />
                      </div>
                      <div>
                        <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Company *</label>
                        <input value={agentForm.company} onChange={e => setAgentForm(p => ({ ...p, company: e.target.value }))} placeholder="Your company or agency name" className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={inp} />
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Work Email *</label>
                      <input value={agentForm.email} onChange={e => setAgentForm(p => ({ ...p, email: e.target.value }))} placeholder="you@company.com" type="email" className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={inp} />
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Team Size</label>
                      <div className="flex gap-2 flex-wrap">
                        {(['2-5', '6-15', '16-50', '50+'] as TeamSize[]).map(s => (
                          <button key={s} onClick={() => setAgentForm(p => ({ ...p, teamSize: s }))} className="px-3 py-2 rounded-lg text-xs font-semibold transition-all" style={{ backgroundColor: agentForm.teamSize === s ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.05)', border: agentForm.teamSize === s ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.1)', color: agentForm.teamSize === s ? '#a855f7' : '#9ca3af' }}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Primary Use Case</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {(['Agency — creating for clients', 'Brand — internal content team', 'Media company', 'Creator network', 'Other'] as UseCase[]).map(u => (
                          <button key={u} onClick={() => setAgentForm(p => ({ ...p, useCase: u }))} className="px-3 py-2 rounded-lg text-xs text-left transition-all" style={{ backgroundColor: agentForm.useCase === u ? 'rgba(168,85,247,0.1)' : 'rgba(255,255,255,0.03)', border: agentForm.useCase === u ? '1px solid rgba(168,85,247,0.4)' : '1px solid rgba(255,255,255,0.07)', color: agentForm.useCase === u ? '#a855f7' : '#9ca3af' }}>{u}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">What tools do you currently use for sales & customer service?</label>
                      <input value={agentForm.currentTools} onChange={e => setAgentForm(p => ({ ...p, currentTools: e.target.value }))} placeholder="e.g. HubSpot, Intercom, email, phone..." className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={inp} />
                    </div>
                    <div>
                      <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">What's your biggest goal for the agent?</label>
                      <textarea value={agentForm.goals} onChange={e => setAgentForm(p => ({ ...p, goals: e.target.value }))} placeholder="e.g. Handle after-hours inquiries, qualify leads before they reach our sales team, reduce support ticket volume..." rows={3} className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none resize-none" style={inp} />
                    </div>
                    <button onClick={() => submitApplication('agent')} disabled={!agentForm.name || !agentForm.company || !agentForm.email || agentSubmitting} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed" style={{ background: 'linear-gradient(135deg, #a855f7, #ec4899)' }}>
                      {agentSubmitting ? 'Submitting Application...' : 'Apply for Founding Partner Program →'}
                    </button>
                    <p className="text-gray-600 text-xs text-center">6-month minimum commitment. We personally review every application within 48 hours.</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
