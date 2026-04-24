// src/features/mission-control/components/LeftMonitorViewport.tsx
import React from 'react';
import MonitorFrame from './MonitorFrame';
function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}
interface LeftMonitorViewportProps {
  header?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}
export function LeftMonitorViewport({ header, children, footer, className }: LeftMonitorViewportProps) {
  return (
    <MonitorFrame className={className} innerClassName="flex h-full min-h-0 flex-col">
      {header ? <div className="shrink-0 border-b border-white/10 px-5 py-4">{header}</div> : null}
      <div className={cx('min-h-0 flex-1 overflow-y-auto px-4 py-4 xl:px-5 xl:py-5', '[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden')}>
        {children}
      </div>
      {footer ? <div className="shrink-0 border-t border-white/10 px-5 py-4">{footer}</div> : null}
    </MonitorFrame>
  );
}
export default LeftMonitorViewport;
