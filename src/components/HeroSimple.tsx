import React from "react";
import { ArrowRight, TrendingUp } from "lucide-react";

const FLYWHEEL_SRC =
  "https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/farsight_flywheel_loop.mp4";

function HeroFlywheel() {
  return (
    <div className="relative w-full max-w-[580px]">
      <div className="absolute inset-0 rounded-[28px] bg-[radial-gradient(circle_at_50%_40%,rgba(0,212,255,0.13),transparent_30%),radial-gradient(circle_at_70%_60%,rgba(155,29,255,0.11),transparent_28%)] blur-2xl" />
      <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0B1020]/85 p-4 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:36px_36px]" />
        <div className="relative rounded-[22px] border border-white/10 bg-[linear-gradient(180deg,rgba(16,23,42,0.9)_0%,rgba(11,16,32,0.96)_100%)] p-4">

          {/* Header row */}
          <div className="mb-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-[10px] uppercase tracking-[0.28em] text-[#00D4FF]">Predictive Viral Intelligence™</div>
              <div className="mt-0.5 text-sm font-medium text-white">Opportunity Engine</div>
            </div>
            <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-medium text-emerald-300">Live</div>
          </div>

          {/* Flywheel video */}
          <div className="relative overflow-hidden rounded-[18px] border border-white/10 bg-[#06080F]" style={{ aspectRatio: '1.06/1' }}>
            <video
              src={FLYWHEEL_SRC}
              autoPlay muted loop playsInline
              className="absolute inset-0 h-full w-full object-contain opacity-95"
            />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(6,8,15,0.16)_72%,rgba(6,8,15,0.5)_100%)]" />
            <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[10px] uppercase tracking-[0.22em] text-[#AAB4C5] backdrop-blur-sm">7–30 day window</div>
            <div className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#00D4FF]/20 bg-[#00D4FF]/10 px-3 py-1 text-[10px] font-medium text-[#00D4FF] backdrop-blur-sm">Early signal</div>
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 grid grid-cols-3 gap-2">
              {[["PREDICT","Find the window"],["ANALYZE","Rank what pays"],["CREATE","Build before peak"]].map(([label, text]) => (
                <div key={label} className="rounded-xl border border-white/10 bg-black/25 px-2 py-2 text-center backdrop-blur-md">
                  <div className="text-[10px] font-semibold tracking-[0.2em] text-white">{label}</div>
                  <div className="mt-0.5 text-[10px] leading-3 text-[#AAB4C5]">{text}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[["272+","opportunities this week"],["48–72h","peak earning window"],["$10K–$50K","typical winning range"]].map(([value, label]) => (
              <div key={value} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                <div className="text-base font-semibold text-white">{value}</div>
                <div className="mt-0.5 text-[10px] text-[#AAB4C5]">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroSimple() {
  return (
    <section className="relative overflow-hidden bg-[#06080F] text-white" style={{ paddingTop: '96px', paddingBottom: '64px' }}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(0,212,255,0.09),transparent_24%),radial-gradient(circle_at_78%_20%,rgba(155,29,255,0.09),transparent_22%)]" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-6 md:px-10 xl:grid-cols-12 xl:gap-14 xl:px-16">

        {/* LEFT — Conversion */}
        <div className="xl:col-span-6 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#00D4FF]/20 bg-[#00D4FF]/10 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.24em] text-[#00D4FF] w-fit">
            <TrendingUp className="h-3.5 w-3.5" />
            Predictive Viral Intelligence™
          </div>

          <h1 className="mt-5 max-w-[640px] text-[40px] font-semibold leading-[1.03] tracking-[-0.04em] text-[#F5F7FB] md:text-[54px] xl:text-[60px]">
            See What's Going to Go Viral Before Anyone Else Does
          </h1>

          <p className="mt-5 max-w-[580px] text-[18px] leading-7 text-[#AAB4C5] md:text-[20px] md:leading-8">
            Farsight identifies the viral opportunities forming 7–30 days early,
            shows you where the earning window opens, and helps you build before
            the market gets crowded.
          </p>

          <div className="mt-4 text-sm font-medium text-[#00D4FF]">272+ opportunities identified this week</div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => document.getElementById('live-dashboard')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center justify-center rounded-xl bg-[#00D4FF] px-7 py-3.5 text-sm font-semibold text-[#06080F] transition hover:scale-[1.02] hover:bg-[#6EE7FF]"
            >
              <span className="inline-flex items-center gap-2">See Today's Predictions <ArrowRight className="h-4 w-4" /></span>
            </button>
            <button
              onClick={() => { window.history.pushState({}, '', '/pricing'); window.dispatchEvent(new PopStateEvent('popstate')); }}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-6 py-3.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/5"
            >
              Apply for Founding 100™
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#6E7891]">
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">7–30 day signal horizon</span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">Peak windows often 48–72 hours</span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">Built for creators, not analysts</span>
          </div>
        </div>

        {/* RIGHT — Flywheel */}
        <div className="xl:col-span-6 flex items-center justify-center xl:justify-end">
          <HeroFlywheel />
        </div>

      </div>
    </section>
  );
}