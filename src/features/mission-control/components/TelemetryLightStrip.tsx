// src/features/mission-control/components/TelemetryLightStrip.tsx

import React from 'react';
import { motion } from 'framer-motion';

function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

type TelemetryTone = 'cyan' | 'amber' | 'fuchsia' | 'emerald' | 'white';

interface TelemetryLightStripProps {
  count?: number;
  className?: string;
}

const tones: Record<TelemetryTone, string> = {
  cyan: 'bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.65)]',
  amber: 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.65)]',
  fuchsia: 'bg-fuchsia-400 shadow-[0_0_12px_rgba(232,121,249,0.65)]',
  emerald: 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.65)]',
  white: 'bg-white/70 shadow-[0_0_10px_rgba(255,255,255,0.35)]',
};

function pickTone(index: number): TelemetryTone {
  const ordered: TelemetryTone[] = ['cyan', 'white', 'fuchsia', 'amber', 'white', 'emerald'];
  return ordered[index % ordered.length];
}

export function TelemetryLightStrip({ count = 22, className }: TelemetryLightStripProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-full border border-white/10 bg-black/20 px-3 py-2 backdrop-blur-xl',
        className
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.05),rgba(255,255,255,0.01),rgba(255,255,255,0.05))]" />
      <div className="relative flex items-center gap-2">
        {Array.from({ length: count }).map((_, index) => {
          const tone = pickTone(index);
          const delay = (index % 7) * 0.17;
          return (
            <motion.div
              key={index}
              className={cn('h-2.5 w-2.5 rounded-full', tones[tone])}
              animate={{ opacity: [0.24, 1, 0.3], scale: [1, 1.12, 1] }}
              transition={{
                duration: 1.8 + (index % 5) * 0.12,
                ease: 'easeInOut',
                repeat: Infinity,
                delay,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default TelemetryLightStrip;
