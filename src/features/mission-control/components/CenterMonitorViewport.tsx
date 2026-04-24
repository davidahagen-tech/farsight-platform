// src/features/mission-control/components/CenterMonitorViewport.tsx
import React from 'react';
import MonitorFrame from './MonitorFrame';
function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}
interface CenterMonitorViewportProps {
  hero: React.ReactNode;
  scorecards?: React.ReactNode;
  lower: React.ReactNode;
  className?: string;
}
export function CenterMonitorViewport({ hero, scorecards, lower, className }: CenterMonitorViewportProps) {
  return (
    <MonitorFrame className={className} innerClassName="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-white/10 p-4 xl:p-5">
        <div className="grid min-h-[300px] gap-4 xl:min-h-[330px] xl:grid-cols-[minmax(320px,0.88fr)_minmax(320px,1.12fr)]">
          {hero}
        </div>
      </div>
      {scorecards ? (
        <div className="shrink-0 border-b border-white/10 p-4 xl:p-5">
          {scorecards}
        </div>
      ) : null}
      <div className={cx('min-h-0 flex-1 overflow-y-auto p-4 xl:p-5', '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden')}>
        {lower}
      </div>
    </MonitorFrame>
  );
}
export default CenterMonitorViewport;
