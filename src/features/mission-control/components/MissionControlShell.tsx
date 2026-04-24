// src/features/mission-control/components/MissionControlShell.tsx
// Phase 1b — revised containment
// h-screen locks cockpit to viewport. h-full chain flows through to monitors.
// pt-20 clears nav cleanly. Reduced gap/padding for bridge feel.

import React from 'react';
import { motion } from 'framer-motion';
import SessionEngagedBeacon from './SessionEngagedBeacon';
import TelemetryLightStrip from './TelemetryLightStrip';
import BottomMissionStrip, { defaultBottomMetrics } from './BottomMissionStrip';

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

type ShellState = 'idle' | 'engaged' | 'evaluating' | 'execute' | 'success';

interface MissionControlShellProps {
  children: React.ReactNode;
  shellState?: ShellState;
  missionLabel?: string;
  missionSubtitle?: string;
  topRight?: React.ReactNode;
  bottomMetrics?: Array<{
    label: string;
    value: string;
    icon: any;
    tone?: 'cyan' | 'amber' | 'fuchsia' | 'emerald' | 'white';
  }>;
  className?: string;
}

function StarfieldLayer() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.09),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(232,121,249,0.08),transparent_24%),radial-gradient(circle_at_bottom,rgba(59,130,246,0.08),transparent_30%),linear-gradient(180deg,#04050b_0%,#070b16_45%,#03050a_100%)]" />
      <div className="absolute inset-0 opacity-[0.22] [background-image:radial-gradient(circle_at_center,rgba(255,255,255,0.85)_0.8px,transparent_0.9px)] [background-size:42px_42px]" />
      <motion.div
        className="absolute -left-1/4 top-0 h-[130%] w-[140%] bg-[radial-gradient(circle,rgba(34,211,238,0.08),transparent_42%)]"
        animate={{ x: ['0%', '4%', '0%'], y: ['0%', '2%', '0%'] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-[-10%] top-[8%] h-[60%] w-[55%] rounded-full bg-[radial-gradient(circle,rgba(232,121,249,0.09),transparent_48%)] blur-2xl"
        animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(255,255,255,0.018)_49%,transparent_100%)] [background-size:100%_9px] opacity-35" />
    </div>
  );
}

export function MissionControlShell({
  children,
  shellState = 'engaged',
  missionLabel = 'Mission Control',
  missionSubtitle = 'Creative systems online',
  topRight,
  bottomMetrics = defaultBottomMetrics,
  className,
}: MissionControlShellProps) {
  return (
    <div className={cx('relative h-screen overflow-hidden text-white', className)}>
      <StarfieldLayer />

      <div className="relative z-10 mx-auto flex h-full max-w-[1800px] flex-col gap-4 px-4 pb-4 pt-20 md:px-6 xl:px-8">

        {/* Top status row — shrinks to content */}
        <div className="grid shrink-0 grid-cols-1 gap-3 xl:grid-cols-[1fr_auto] xl:items-center">
          <div className="flex flex-col gap-2">
            <TelemetryLightStrip />
            <SessionEngagedBeacon
              state={shellState}
              missionLabel={missionLabel}
              subtitle={missionSubtitle}
              className="w-full max-w-[890px]"
            />
          </div>
          {topRight ? <div className="justify-self-end">{topRight}</div> : null}
        </div>

        {/* Monitor row — flex-1 min-h-0 hands height to MissionControlViewport */}
        <div className="min-h-0 flex-1">{children}</div>

        {/* Bottom telemetry strip — shrinks to content */}
        <div className="shrink-0">
          <BottomMissionStrip metrics={bottomMetrics} />
        </div>

      </div>
    </div>
  );
}

export default MissionControlShell;