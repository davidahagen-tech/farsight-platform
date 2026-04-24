// src/features/mission-control/components/BottomMissionStrip.tsx

import React from 'react';
import { motion } from 'framer-motion';
import { Activity, BrainCircuit, Clock3, DollarSign, Orbit, Radar, ShieldCheck, Zap } from 'lucide-react';

function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

type StripTone = 'cyan' | 'amber' | 'fuchsia' | 'emerald' | 'white';

export type StripMetric = {
  label: string;
  value: string;
  icon: any;
  tone?: StripTone;
};

interface BottomMissionStripProps {
  metrics: StripMetric[];
  className?: string;
}

const toneMap: Record<StripTone, string> = {
  cyan: 'text-cyan-200 border-cyan-400/20 bg-cyan-500/10',
  amber: 'text-amber-200 border-amber-400/20 bg-amber-500/10',
  fuchsia: 'text-fuchsia-200 border-fuchsia-400/20 bg-fuchsia-500/10',
  emerald: 'text-emerald-200 border-emerald-400/20 bg-emerald-500/10',
  white: 'text-white/85 border-white/10 bg-white/5',
};

export const defaultBottomMetrics: StripMetric[] = [
  { label: 'Session Score', value: '92', icon: Activity, tone: 'cyan' },
  { label: 'Readiness', value: 'Launch Ready', icon: ShieldCheck, tone: 'emerald' },
  { label: 'Timing', value: '36h Window', icon: Clock3, tone: 'amber' },
  { label: 'Revenue Fit', value: 'High', icon: DollarSign, tone: 'fuchsia' },
  { label: 'AI Status', value: 'Blaze Online', icon: BrainCircuit, tone: 'white' },
  { label: 'Signal Orbit', value: 'Locked', icon: Orbit, tone: 'cyan' },
  { label: 'Radar', value: 'Tracking', icon: Radar, tone: 'white' },
  { label: 'Momentum', value: 'Rising', icon: Zap, tone: 'amber' },
];

export function BottomMissionStrip({ metrics, className }: BottomMissionStripProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[28px] border border-white/10 bg-black/20 p-3 backdrop-blur-xl',
        className
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.05),transparent_38%),linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.01))]" />
      <div className="relative grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          const tone = toneMap[metric.tone ?? 'white'];
          return (
            <motion.div
              key={`${metric.label}-${index}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.32, ease: 'easeOut' }}
              className={cn('rounded-2xl border px-3 py-3', tone)}
            >
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-white/50">
                <Icon className="h-3.5 w-3.5" />
                <span>{metric.label}</span>
              </div>
              <div className="mt-2 text-sm font-semibold">{metric.value}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default BottomMissionStrip;
