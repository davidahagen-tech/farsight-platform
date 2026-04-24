// src/features/mission-control/components/MonitorFrame.tsx
import React from 'react';
function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}
interface MonitorFrameProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}
export function MonitorFrame({ children, className, innerClassName }: MonitorFrameProps) {
  return (
    <section
      className={cx(
        'relative h-full min-h-0 overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.045] backdrop-blur-2xl',
        'shadow-[0_20px_80px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]',
        className
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.015))]" />
      <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.18),transparent)]" />
      <div className="absolute left-0 top-10 bottom-10 w-px bg-[linear-gradient(180deg,transparent,rgba(34,211,238,0.12),transparent)]" />
      <div className="absolute right-0 top-10 bottom-10 w-px bg-[linear-gradient(180deg,transparent,rgba(232,121,249,0.12),transparent)]" />
      <div className={cx('relative h-full min-h-0', innerClassName)}>{children}</div>
    </section>
  );
}
export default MonitorFrame;
