// src/features/mission-control/components/SessionEngagedBeacon.tsx

import React from 'react';
import { motion } from 'framer-motion';
import { Radio, Zap, Rocket, ShieldCheck } from 'lucide-react';

function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

type BeaconState = 'idle' | 'engaged' | 'evaluating' | 'execute' | 'success';

interface SessionEngagedBeaconProps {
  state?: BeaconState;
  missionLabel?: string;
  subtitle?: string;
  className?: string;
}

const stateConfig: Record<BeaconState, {
  label: string;
  dot: string;
  glow: string;
  border: string;
  text: string;
  Icon: any;
}> = {
  idle: {
    label: 'Standby',
    dot: 'bg-white/60',
    glow: 'shadow-[0_0_18px_rgba(255,255,255,0.18)]',
    border: 'border-white/15',
    text: 'text-white/75',
    Icon: Radio,
  },
  engaged: {
    label: 'Session Engaged',
    dot: 'bg-cyan-400',
    glow: 'shadow-[0_0_22px_rgba(34,211,238,0.45)]',
    border: 'border-cyan-400/35',
    text: 'text-cyan-100',
    Icon: Zap,
  },
  evaluating: {
    label: 'Evaluating',
    dot: 'bg-amber-400',
    glow: 'shadow-[0_0_22px_rgba(251,191,36,0.45)]',
    border: 'border-amber-400/35',
    text: 'text-amber-100',
    Icon: Radio,
  },
  execute: {
    label: 'Execute Mode',
    dot: 'bg-fuchsia-400',
    glow: 'shadow-[0_0_22px_rgba(232,121,249,0.45)]',
    border: 'border-fuchsia-400/35',
    text: 'text-fuchsia-100',
    Icon: Rocket,
  },
  success: {
    label: 'Mission Ready',
    dot: 'bg-emerald-400',
    glow: 'shadow-[0_0_22px_rgba(52,211,153,0.45)]',
    border: 'border-emerald-400/35',
    text: 'text-emerald-100',
    Icon: ShieldCheck,
  },
};

export function SessionEngagedBeacon({
  state = 'engaged',
  missionLabel = 'Mission Control',
  subtitle = 'Creative systems online',
  className,
}: SessionEngagedBeaconProps) {
  const cfg = stateConfig[state];
  const Icon = cfg.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={cn(
        'relative overflow-hidden rounded-full border bg-white/5 px-4 py-3 backdrop-blur-xl',
        cfg.border,
        cfg.glow,
        className
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01),rgba(255,255,255,0.04))]" />
      <div className="relative flex items-center gap-4">
        <motion.div
          animate={{ opacity: [0.65, 1, 0.65], scale: [1, 1.08, 1] }}
          transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          className={cn('h-3.5 w-3.5 rounded-full', cfg.dot)}
        />

        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-[0.28em] text-white/45">
            {missionLabel}
          </div>
          <div className={cn('mt-0.5 text-sm font-semibold', cfg.text)}>{cfg.label}</div>
        </div>

        <div className="h-8 w-px bg-white/10" />

        <div className="hidden min-w-0 sm:block">
          <div className="text-[10px] uppercase tracking-[0.24em] text-white/45">Status</div>
          <div className="mt-0.5 text-sm text-white/75">{subtitle}</div>
        </div>

        <div className="ml-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80">
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </motion.div>
  );
}

export default SessionEngagedBeacon;
