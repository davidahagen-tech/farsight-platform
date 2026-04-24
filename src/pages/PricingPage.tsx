import { useState, useEffect } from 'react';
import Footer from '../components/Footer';
import { Check, Lock, Zap, Crown, Building2, Rocket, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

const SUPABASE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co';

export default function PricingPage() {
  const [activeTrack, setActiveTrack] = useState<'vie' | 'pvi' | 'complete'>('vie');
  const [billingCycle] = useState<'monthly'>('monthly');

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const handleCheckout = async (priceId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      window.history.pushState({}, '', '/auth')
      window.dispatchEvent(new PopStateEvent('popstate'))
      return
    }
    try {
      const res = await fetch('https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/stripe-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY || '' },
        body: JSON.stringify({ price_id: priceId, user_id: user.id, email: user.email })
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else console.error('No checkout URL returned', data)
    } catch (err) {
      console.error('Checkout error:', err)
    }
  }

  useEffect(() => {
    const sections = document.querySelectorAll('[data-blaze-section]')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          window.dispatchEvent(new CustomEvent('blaze:section-change', {
            detail: { section: entry.target.getAttribute('data-blaze-section') }
          }))
        }
      })
    }, { threshold: 0.4 })
    sections.forEach(s => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: '#06080F' }}>
 
      {/* ── HERO ── */}
      <div className="relative px-6 pt-24 pb-16 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(34,211,238,0.12) 0%, transparent 70%)'
        }} />
        <div className="relative" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <p className="text-cyan-400 text-xs uppercase tracking-widest font-semibold mb-4">
            PREDICTIVE VIRAL INTELLIGENCE™
          </p>
          <h1 className="font-bold text-5xl md:text-6xl text-white mb-6 leading-tight">
            From Trend Detection<br />to Creator Income
          </h1>
          <p className="text-gray-400 text-lg md:text-xl mb-4 max-w-2xl mx-auto">
            Every credit you spend is an investment in your next viral video. One viral video earns $10,000–$50,000. Choose how much earning power you want this month.
          </p>
          <p className="text-gray-500 text-sm">No credit card required to start · Cancel anytime · Credits refresh monthly</p>
        </div>
      </div>
 
      {/* ── FOUNDING 100 BANNER ── */}
      <div className="px-6 mb-16" style={{ maxWidth: '1000px', margin: '0 auto 64px' }} data-blaze-section="founding-100">
        <div className="rounded-2xl p-8 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(234,88,12,0.08))', border: '1px solid rgba(245,158,11,0.4)' }}>
          <div className="absolute top-0 right-0 w-64 h-64 pointer-events-none"
            style={{ background: 'radial-gradient(circle at top right, rgba(245,158,11,0.08), transparent 70%)' }} />
          <div className="relative flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Crown className="w-5 h-5 text-amber-400" />
                <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">Founding 100™ Program</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                  style={{ backgroundColor: 'rgba(245,158,11,0.2)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.4)' }}>
                  Limited Spots
                </span>
              </div>
              <h2 className="text-2xl font-black text-white mb-2">
                30 Days. Full Supreme Access. No Limits.
              </h2>
              <p className="text-gray-300 text-sm leading-relaxed mb-3">
                The first 100 creators get complete platform access — every model, every feature, no credit caps — for 30 days free. Blaze runs the complete loop on Day 1: top trend in your niche, Supreme-tier video, full launch strategy, Farsight reminder set. Founding Members who subscribe lock in a discounted rate for life.
              </p>
              <div className="flex flex-wrap gap-4 text-xs text-gray-400">
                <span className="flex items-center gap-1"><Check className="w-3 h-3 text-amber-400" />All Supreme models unlocked</span>
                <span className="flex items-center gap-1"><Check className="w-3 h-3 text-amber-400" />Blaze full intelligence from Day 1</span>
                <span className="flex items-center gap-1"><Check className="w-3 h-3 text-amber-400" />Founding Member rate locked for life</span>
                <span className="flex items-center gap-1"><Check className="w-3 h-3 text-amber-400" />200 bonus credits for optional badge</span>
              </div>
            </div>
            <div className="flex-shrink-0 text-center">
              <div className="mb-3">
                <p className="text-gray-500 text-xs mb-1">Founding Member rate</p>
                <div className="flex items-baseline gap-1 justify-center">
                  <span className="text-amber-400 font-black text-3xl">$39</span>
                  <span className="text-gray-500 text-sm">/mo after</span>
                </div>
                <p className="text-gray-600 text-xs line-through">normally $49/mo</p>
              </div>
              <button
                onClick={() => handleCheckout('price_1TDqZGAgy3XQD94ueyOg4JPc')}
                className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 whitespace-nowrap"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)', color: 'white' }}>
                Apply for Founding 100™ →
              </button>
              <p className="text-gray-600 text-xs mt-2">Application takes 2 minutes</p>
            </div>
          </div>
        </div>
      </div>
 
      {/* ── TRACK SELECTOR ── */}
      <div className="px-6 mb-10 text-center" style={{ maxWidth: '1000px', margin: '0 auto 40px' }}>
        <p className="text-gray-400 text-sm mb-4">Choose your track — or go Complete for both PVI™ intelligence and VIE™ production</p>
        <div className="inline-flex rounded-xl p-1 gap-1" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {[
            { key: 'vie', label: '⚡ VIE™ Production', sub: 'Make viral videos' },
            { key: 'complete', label: '🔥 Complete', sub: 'Intelligence + Production' },
            { key: 'pvi', label: '📡 PVI™ Intelligence', sub: 'Trend data only' },
          ].map(t => (
            <button key={t.key} onClick={() => setActiveTrack(t.key as any)}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
              style={{
                backgroundColor: activeTrack === t.key ? 'rgba(34,211,238,0.15)' : 'transparent',
                color: activeTrack === t.key ? '#22d3ee' : '#9ca3af',
                border: activeTrack === t.key ? '1px solid rgba(34,211,238,0.3)' : '1px solid transparent',
              }}>
              <span>{t.label}</span>
              <span className="block text-xs opacity-60 font-normal">{t.sub}</span>
            </button>
          ))}
        </div>
      </div>
 
      {/* ── VIE PRODUCTION TIERS ── */}
      {activeTrack === 'vie' && (
        <div className="px-6 pb-16" style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
 
            {/* FREE TRIAL */}
            <div className="rounded-2xl p-6 flex flex-col"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
              data-blaze-section="free-trial">
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Free Trial</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-black text-white">$0</span>
              </div>
              <p className="text-gray-500 text-xs mb-5">14 days · 150 credits · Economy models</p>
              <div className="space-y-2.5 mb-6 flex-1">
                <Feature text="150 credits (expires in 14 days)" />
                <Feature text="Economy model videos" />
                <Feature text="Full Blaze AI concierge" />
                <Feature text="PVI™ trend intelligence" />
                <Feature text="Complete launch strategy" />
                <LockedFeature text="Pro + Supreme models" />
                <LockedFeature text="Farsight™ forward predictions" />
              </div>
              <button onClick={() => navigate('/auth')}
                className="w-full py-3 rounded-xl font-semibold text-sm transition-all"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.1)' }}>
                Start Free Trial
              </button>
            </div>
 
            {/* CREATOR */}
            <div className="rounded-2xl p-6 flex flex-col"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
              data-blaze-section="creator-tier">
              <p className="text-cyan-400 text-xs uppercase tracking-wider mb-1">Creator</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-black text-white">$19</span>
                <span className="text-gray-500 text-sm">/mo</span>
              </div>
              <p className="text-gray-500 text-xs mb-5">600 credits/month · $0.06/overage credit</p>
              <div className="space-y-2.5 mb-6 flex-1">
                <Feature text="600 credits every month" />
                <Feature text="Economy + Pro models" />
                <Feature text="Full Blaze AI concierge" />
                <Feature text="Real-time PVI™ intelligence" />
                <Feature text="All 8 trend categories" />
                <Feature text="Emotional trigger data" />
                <LockedFeature text="Farsight™ forward predictions" />
                <LockedFeature text="Auto-Placement" />
              </div>
              <EarningsPotential min="$13K" max="$36K" label="monthly potential" />
              <button onClick={() => handleCheckout('price_1TDqQqAgy3XQD94uCSvQ6avi')}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 mt-4"
                style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>
                Get Creator →
              </button>
            </div>
 
            {/* PRO — MOST POPULAR */}
            <div className="rounded-2xl p-6 flex flex-col relative"
              style={{ backgroundColor: 'rgba(34,211,238,0.06)', border: '2px solid rgba(34,211,238,0.4)' }}
              data-blaze-section="pro-tier">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ backgroundColor: '#22d3ee', color: '#0a0a1a' }}>
                  MOST POPULAR
                </span>
              </div>
              <p className="text-cyan-400 text-xs uppercase tracking-wider mb-1">Pro</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-black text-white">$49</span>
                <span className="text-gray-500 text-sm">/mo</span>
              </div>
              <p className="text-gray-500 text-xs mb-5">2,000 credits/month · $0.04/overage credit</p>
              <div className="space-y-2.5 mb-6 flex-1">
                <Feature text="2,000 credits every month" />
                <Feature text="All model tiers including Supreme" />
                <Feature text="Full Blaze AI concierge" />
                <Feature text="Real-time PVI™ intelligence" />
                <Feature text="Emotional trigger data" />
                <Feature text="Farsight™ — see trends 7 days early" highlight />
                <LockedFeature text="Auto-Placement (Studio+)" />
              </div>
              <EarningsPotential min="$44K" max="$132K" label="monthly potential" />
              <button onClick={() => handleCheckout('price_1TDpp1Agy3XQD94u5E8wpBqS')}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 mt-4"
                style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>
                Get Pro →
              </button>
            </div>
 
            {/* STUDIO — BEST VALUE */}
            <div className="rounded-2xl p-6 flex flex-col relative"
              style={{ backgroundColor: 'rgba(168,85,247,0.06)', border: '1px solid rgba(168,85,247,0.3)' }}
              data-blaze-section="studio-tier">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ backgroundColor: '#a855f7', color: '#ffffff' }}>
                  BEST VALUE
                </span>
              </div>
              <p className="text-purple-400 text-xs uppercase tracking-wider mb-1">Studio</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-black text-white">$99</span>
                <span className="text-gray-500 text-sm">/mo</span>
              </div>
              <p className="text-gray-500 text-xs mb-5">5,500 credits/month · $0.03/overage credit</p>
              <div className="space-y-2.5 mb-6 flex-1">
                <Feature text="5,500 credits every month" />
                <Feature text="All model tiers including Supreme" />
                <Feature text="Farsight™ — see trends 14 days early" highlight />
                <Feature text="Auto-Placement — TikTok, Reels, Shorts" highlight />
                <Feature text="Blaze posting schedule management" />
                <Feature text="Platform-native caption generation" />
                <Feature text="Optimal posting time intelligence" />
              </div>
              <EarningsPotential min="$121K" max="$363K" label="monthly potential" />
              <button onClick={() => handleCheckout('price_1TDqLQAgy3XQD94ugfuqxSYC')}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 mt-4"
                style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)', color: '#ffffff' }}>
                Get Studio →
              </button>
            </div>
          </div>
 
          {/* UNLIMITED + AGENCY */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            <div className="rounded-2xl p-6 flex flex-col md:flex-row items-start gap-6"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
              data-blaze-section="unlimited-tier">
              <div className="flex-1">
                <p className="text-amber-400 text-xs uppercase tracking-wider mb-1">Unlimited+</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-black text-white">$299</span>
                  <span className="text-gray-500 text-sm">/mo</span>
                </div>
                <p className="text-gray-500 text-xs mb-3">20,000 credits · $0.02/overage · 3 seats</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <Feature text="20,000 credits/month" small />
                  <Feature text="Farsight™ 30-day forward" small highlight />
                  <Feature text="Auto-Placement all platforms" small />
                  <Feature text="Priority Blaze response" small />
                  <Feature text="Monthly strategy briefing" small />
                  <Feature text="3 user seats" small />
                </div>
              </div>
              <button onClick={() => handleCheckout('price_1TDqTqAgy3XQD94uf12CnpU5')}
                className="flex-shrink-0 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 self-center"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#0a0a1a' }}>
                Get Unlimited+ →
              </button>
            </div>
 
            <div className="rounded-2xl p-6 flex flex-col md:flex-row items-start gap-6"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
              data-blaze-section="agency-tier">
              <div className="flex-1">
                <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Agency</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-black text-white">$599</span>
                  <span className="text-gray-500 text-sm">/mo</span>
                </div>
                <p className="text-gray-500 text-xs mb-3">60,000 credits · $0.015/overage · 10 seats</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <Feature text="60,000 credits/month" small />
                  <Feature text="Farsight™ 30-day forward" small highlight />
                  <Feature text="White-label PDF reports" small />
                  <Feature text="PVI™ API access (1K calls/day)" small />
                  <Feature text="Client account management" small />
                  <Feature text="10 user seats" small />
                </div>
              </div>
              <button onClick={() => handleCheckout('price_1TDqW6Agy3XQD94uCAjsXdug')}
                className="flex-shrink-0 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 self-center"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.15)' }}>
                Get Agency →
              </button>
            </div>
          </div>
 
          {/* CREDIT COST TABLE */}
          <div className="rounded-2xl p-6 mb-10"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="text-white font-bold text-lg mb-1">Credit Cost Per Video</h3>
            <p className="text-gray-500 text-xs mb-5">Audio doubles the credit cost. Credits are consumed per generation.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <th className="text-left text-gray-500 text-xs uppercase pb-3 pr-4">Model</th>
                    <th className="text-left text-gray-500 text-xs uppercase pb-3 pr-4">Tier</th>
                    <th className="text-center text-gray-500 text-xs uppercase pb-3 pr-4">5 sec</th>
                    <th className="text-center text-gray-500 text-xs uppercase pb-3 pr-4">10 sec</th>
                    <th className="text-center text-gray-500 text-xs uppercase pb-3 pr-4">15 sec</th>
                    <th className="text-center text-gray-500 text-xs uppercase pb-3">30 sec</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  {[
                    { name: 'Wan 2.5 / Vidu Q3', tier: 'Economy', color: '#22d3ee', costs: ['15', '25', '35', '60'] },
                    { name: 'Kling 2.5 Turbo Pro', tier: 'Economy', color: '#22d3ee', costs: ['20', '32', '45', '75'] },
                    { name: 'Kling 3.0 Pro', tier: 'Pro', color: '#a855f7', costs: ['55', '90', '130', '220'] },
                    { name: 'Hailuo 2.3 Pro', tier: 'Pro', color: '#a855f7', costs: ['60', '95', '140', '235'] },
                    { name: 'PixVerse v5.5', tier: 'Pro', color: '#a855f7', costs: ['50', '80', '115', '195'] },
                    { name: 'Veo 3.1', tier: 'Supreme', color: '#f59e0b', costs: ['140', '230', '330', '560'] },
                    { name: 'Sora 2 Pro', tier: 'Supreme', color: '#f59e0b', costs: ['150', '245', '350', '590'] },
                  ].map((row, i) => (
                    <tr key={i}>
                      <td className="py-3 pr-4 text-white text-xs font-semibold">{row.name}</td>
                      <td className="py-3 pr-4">
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: `${row.color}18`, color: row.color, border: `1px solid ${row.color}33` }}>
                          {row.tier}
                        </span>
                      </td>
                      {row.costs.map((c, j) => (
                        <td key={j} className="py-3 pr-4 text-center text-gray-300 text-xs">{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
 
          {/* TOP-UP PACKS */}
          <div className="rounded-2xl p-6 mb-4"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <h3 className="text-white font-bold text-lg mb-1">Credit Top-Up Packs</h3>
            <p className="text-gray-500 text-xs mb-5">Add credits to any plan anytime. Expire in 90 days. Subscriber rate applies.</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { name: 'Starter', credits: '300', price: '$18', rate: '$0.06/cr' },
                { name: 'Standard', credits: '1,000', price: '$50', rate: '$0.05/cr' },
                { name: 'Pro Pack', credits: '3,000', price: '$120', rate: '$0.04/cr' },
                { name: 'Volume', credits: '10,000', price: '$350', rate: '$0.035/cr' },
              ].map((pack, i) => (
                <div key={i} className="rounded-xl p-4 text-center"
                  style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-gray-400 text-xs mb-1">{pack.name}</p>
                  <p className="text-white font-black text-xl mb-0.5">{pack.credits}</p>
                  <p className="text-gray-500 text-xs mb-2">credits</p>
                  <p className="text-cyan-400 font-bold text-lg mb-0.5">{pack.price}</p>
                  <p className="text-gray-600 text-xs">{pack.rate}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
 
      {/* ── PVI INTELLIGENCE TIERS ── */}
      {activeTrack === 'pvi' && (
        <div className="px-6 pb-16" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              {
                name: 'PVI™ Free', price: '$0', sub: 'Permanent free tier',
                color: '#6b7280',
                features: ['3 trends/day', 'Single category', '24-hour delay', 'Basic virality scores'],
                locked: ['Real-time intelligence', 'Emotional triggers', 'Earning estimates', 'Farsight™'],
                cta: 'Start Free', ctaStyle: { backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af' },
              },
              {
                name: 'PVI™ Starter', price: '$9', sub: '/month',
                color: '#22d3ee',
                features: ['275+ trends real-time', 'All 8 categories', 'Emotional triggers', 'Momentum signals'],
                locked: ['Earning estimates', '7-day forward calendar', 'Farsight™'],
                cta: 'Get Starter', ctaStyle: { background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' },
              },
              {
                name: 'PVI™ Pro', price: '$29', sub: '/month',
                color: '#22d3ee',
                badge: 'Most Popular',
                features: ['Everything in Starter', 'Earning window estimates', '7-day forward calendar', 'CSV export', 'Blaze intelligence briefings'],
                locked: ['Farsight™ 14-day+ window'],
                cta: 'Get PVI™ Pro', ctaStyle: { background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' },
              },
              {
                name: 'PVI™ Agency', price: '$79', sub: '/month',
                color: '#a855f7',
                features: ['Everything in Pro', '5 user seats', 'White-label PDF reports', 'API read access (100 calls/day)', 'Trend alert emails'],
                locked: [],
                cta: 'Get PVI™ Agency', ctaStyle: { background: 'linear-gradient(135deg, #a855f7, #7c3aed)', color: '#ffffff' },
              },
            ].map((tier, i) => (
              <div key={i} className="rounded-2xl p-6 flex flex-col relative"
                style={{ backgroundColor: tier.badge ? 'rgba(34,211,238,0.06)' : 'rgba(255,255,255,0.04)', border: `1px solid ${tier.badge ? 'rgba(34,211,238,0.4)' : 'rgba(255,255,255,0.1)'}` }}>
                {tier.badge && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: '#22d3ee', color: '#0a0a1a' }}>{tier.badge}</span>
                  </div>
                )}
                <p style={{ color: tier.color }} className="text-xs uppercase tracking-wider mb-1">{tier.name}</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-black text-white">{tier.price}</span>
                  <span className="text-gray-500 text-sm">{tier.sub}</span>
                </div>
                <div className="space-y-2 mb-5 flex-1 mt-4">
                  {tier.features.map((f, j) => <Feature key={j} text={f} />)}
                  {tier.locked.map((f, j) => <LockedFeature key={j} text={f} />)}
                </div>
                <button onClick={() => navigate('/auth')}
                  className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
                  style={tier.ctaStyle as any}>
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>
          <div className="rounded-xl p-4 text-center"
            style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p className="text-gray-500 text-xs">
              PVI™ Free delay: you see trends 24 hours after subscribers act on them. The earning window may already be closing.
            </p>
          </div>
        </div>
      )}
 
      {/* ── COMPLETE TIERS ── */}
      {activeTrack === 'complete' && (
        <div className="px-6 pb-16" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {[
              {
                name: 'Complete Starter', price: '$29', sub: '/month', credits: '800 credits/month',
                color: '#22d3ee', badge: null,
                features: ['800 credits/month', 'PVI™ real-time intelligence', 'All 8 categories + emotional triggers', 'Earning window estimates', 'Economy + Pro models', 'Full Blaze AI concierge'],
                locked: ['Farsight™ forward predictions', 'Auto-Placement'],
                cta: 'Get Complete Starter',
              },
              {
                name: 'Complete Pro', price: '$69', sub: '/month', credits: '3,000 credits/month',
                color: '#22d3ee', badge: 'Best Complete Value',
                features: ['3,000 credits/month', 'All model tiers including Supreme', 'PVI™ + VIE™ full intelligence loop', 'Farsight™ — 7-day forward predictions', 'Emotional trigger data', 'Blaze full creative strategy'],
                locked: ['Auto-Placement (Studio+)'],
                cta: 'Get Complete Pro',
              },
            ].map((tier, i) => (
              <div key={i} className="rounded-2xl p-6 flex flex-col relative"
                style={{ backgroundColor: tier.badge ? 'rgba(34,211,238,0.06)' : 'rgba(255,255,255,0.04)', border: `1px solid ${tier.badge ? 'rgba(34,211,238,0.4)' : 'rgba(255,255,255,0.1)'}` }}>
                {tier.badge && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ backgroundColor: '#22d3ee', color: '#0a0a1a' }}>{tier.badge}</span>
                  </div>
                )}
                <p style={{ color: tier.color }} className="text-xs uppercase tracking-wider mb-1">{tier.name}</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-4xl font-black text-white">{tier.price}</span>
                  <span className="text-gray-500 text-sm">{tier.sub}</span>
                </div>
                <p className="text-gray-500 text-xs mb-4">{tier.credits}</p>
                <div className="space-y-2 mb-6 flex-1">
                  {tier.features.map((f, j) => <Feature key={j} text={f} />)}
                  {tier.locked.map((f, j) => <LockedFeature key={j} text={f} />)}
                </div>
                <button onClick={() => navigate('/auth')}
                  className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>
                  {tier.cta} →
                </button>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl p-6"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Complete Agency</p>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-3xl font-black text-white">$149</span>
                <span className="text-gray-500 text-sm">/month</span>
              </div>
              <p className="text-gray-500 text-xs mb-3">8,000 credits · 5 seats · 500 API calls/day</p>
              <div className="grid grid-cols-2 gap-1.5 mb-4">
                <Feature text="8,000 credits/month" small />
                <Feature text="5 user seats" small />
                <Feature text="PVI™ + VIE™ complete" small />
                <Feature text="Farsight™ 14-day forward" small highlight />
                <Feature text="Auto-Placement included" small />
                <Feature text="500 API calls/day" small />
              </div>
              <button onClick={() => navigate('/auth')}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.15)' }}>
                Get Complete Agency →
              </button>
            </div>
            <div className="rounded-2xl p-6"
              style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Complete Enterprise</p>
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-3xl font-black text-white">Custom</span>
              </div>
              <p className="text-gray-500 text-xs mb-3">Custom credits · Custom seats · Full API + SLA</p>
              <div className="grid grid-cols-2 gap-1.5 mb-4">
                <Feature text="Custom credit volume" small />
                <Feature text="Full PVI™ + VIE™ API" small />
                <Feature text="Farsight™ 30-day forward" small highlight />
                <Feature text="White-label option" small />
                <Feature text="Dedicated Blaze instance" small />
                <Feature text="99.9% SLA uptime" small />
              </div>
              <button onClick={() => navigate('/auth')}
                className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
                style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.15)' }}>
                Contact for Enterprise →
              </button>
            </div>
          </div>
        </div>
      )}
 
      {/* ── FARSIGHT COMING SOON FEATURE BLOCK ── */}
      <div className="px-6 pb-16" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
 
          {/* FARSIGHT */}
          <div className="rounded-2xl p-6 relative overflow-hidden"
            style={{ backgroundColor: 'rgba(34,211,238,0.04)', border: '1px solid rgba(34,211,238,0.2)' }}>
            <div className="absolute top-4 right-4">
              <span className="text-xs font-bold px-2 py-1 rounded-full"
                style={{ backgroundColor: 'rgba(34,211,238,0.15)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.3)' }}>
                Coming Session 65
              </span>
            </div>
            <Zap className="w-8 h-8 text-cyan-400 mb-3" />
            <h3 className="text-white font-black text-xl mb-2">Farsight PVI™</h3>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              The competitive moat. See what will trend 7–30 days before the market recognizes it. A creator with 3 weeks of lead time produces a $40,000 video instead of a $5,000 one.
            </p>
            <div className="space-y-2 mb-4">
              <Feature text="7-day forward window (Pro+)" />
              <Feature text="14-day forward window (Studio+)" />
              <Feature text="30-day forward window (Unlimited+)" />
              <Feature text="Reminder scheduler with Blaze briefings" />
              <Feature text="Cultural calendar integration" />
              <Feature text="Acceleration alerts when trends surge early" />
            </div>
            <div className="rounded-lg p-3" style={{ backgroundColor: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.15)' }}>
              <p className="text-cyan-400 text-xs font-semibold">"See trends before anyone else. That 48-hour head start is the difference between $40,000 and nothing."</p>
            </div>
          </div>
 
          {/* AUTO-PLACEMENT */}
          <div className="rounded-2xl p-6 relative overflow-hidden"
            style={{ backgroundColor: 'rgba(168,85,247,0.04)', border: '1px solid rgba(168,85,247,0.2)' }}>
            <div className="absolute top-4 right-4">
              <span className="text-xs font-bold px-2 py-1 rounded-full"
                style={{ backgroundColor: 'rgba(168,85,247,0.15)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.3)' }}>
                Coming Session 68
              </span>
            </div>
            <Rocket className="w-8 h-8 text-purple-400 mb-3" />
            <h3 className="text-white font-black text-xl mb-2">Auto-Placement</h3>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              The last-mile automation layer. Blaze posts your video to TikTok, Instagram Reels, and YouTube Shorts at the exact moment the algorithm rewards it. You do nothing.
            </p>
            <div className="space-y-2 mb-4">
              <Feature text="TikTok, Instagram Reels, YouTube Shorts" />
              <Feature text="Optimal posting time per platform" />
              <Feature text="Platform-native caption generation" />
              <Feature text="Blaze posting schedule management" />
              <Feature text="Farsight reminder auto-trigger" />
              <Feature text="Available Studio $99/mo and above" />
            </div>
            <div className="rounded-lg p-3" style={{ backgroundColor: 'rgba(168,85,247,0.06)', border: '1px solid rgba(168,85,247,0.15)' }}>
              <p className="text-purple-400 text-xs font-semibold">"Generate the video. Approve the post. Blaze handles the rest. Your earning window never closes while you sleep."</p>
            </div>
          </div>
        </div>
 
        {/* B2B API WAITLIST */}
        <div className="rounded-2xl p-6"
          style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1">
              <Building2 className="w-6 h-6 text-gray-400 mb-2" />
              <h3 className="text-white font-bold text-lg mb-1">B2B API — PVI™ + VIE™</h3>
              <p className="text-gray-400 text-sm mb-2">
                Embed the world's first Predictive Viral Intelligence™ system into your own platform. PVI™ API for trend data. VIE™ API for programmatic video generation. White-label available.
              </p>
              <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                <span>API Starter $99/mo (5K calls)</span>
                <span>·</span>
                <span>API Growth $299/mo (25K calls)</span>
                <span>·</span>
                <span>API Scale $799/mo (100K calls)</span>
                <span>·</span>
                <span>Enterprise custom</span>
              </div>
            </div>
            <button onClick={() => navigate('/auth')}
              className="flex-shrink-0 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
              style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.15)' }}>
              Join API Waitlist →
            </button>
          </div>
        </div>
      </div>
 
      {/* ── FAQ / BOTTOM CTA ── */}
      <div className="px-6 pb-20 text-center" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <h3 className="text-white font-bold text-2xl mb-3">Ready to go viral?</h3>
        <p className="text-gray-400 text-sm mb-6">Apply for the Founding 100™ program and get 30 days of full Supreme access free. Or start with a free trial — 150 credits, no credit card.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => handleCheckout('price_1TDqZGAgy3XQD94ueyOg4JPc')}
            className="px-8 py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)', color: 'white' }}>
            Apply for Founding 100™ →
          </button>
          <button onClick={() => navigate('/auth')}
            className="px-8 py-3 rounded-xl font-semibold text-sm transition-all"
            style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.1)' }}>
            Start Free Trial
          </button>
        </div>
        <p className="text-gray-600 text-xs mt-4">All plans include Blaze AI concierge · Credits refresh monthly · Cancel anytime</p>
      </div>
 
      <Footer />
    </div>
  );
}
 
// ── HELPER COMPONENTS ─────────────────────────────────────────────────────────
function Feature({ text, small, highlight }: { text: string; small?: boolean; highlight?: boolean }) {
  return (
    <div className={`flex items-start gap-2 ${small ? 'text-xs' : 'text-sm'}`}>
      <Check className={`flex-shrink-0 mt-0.5 ${small ? 'w-3 h-3' : 'w-4 h-4'} ${highlight ? 'text-amber-400' : 'text-cyan-400'}`} />
      <span className={highlight ? 'text-amber-300 font-semibold' : 'text-gray-300'}>{text}</span>
    </div>
  );
}
 
function LockedFeature({ text, small }: { text: string; small?: boolean }) {
  return (
    <div className={`flex items-start gap-2 ${small ? 'text-xs' : 'text-sm'} opacity-40`}>
      <Lock className={`flex-shrink-0 mt-0.5 ${small ? 'w-3 h-3' : 'w-4 h-4'} text-gray-500`} />
      <span className="text-gray-500">{text}</span>
    </div>
  );
}
 
function EarningsPotential({ min, max, label }: { min: string; max: string; label: string }) {
  return (
    <div className="rounded-lg p-3 text-center"
      style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.15)' }}>
      <p className="text-gray-500 text-xs mb-0.5">{label}</p>
      <p className="text-cyan-400 font-black text-sm">{min}–{max}</p>
    </div>
  );
}