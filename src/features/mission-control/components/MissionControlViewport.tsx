// src/features/mission-control/components/MissionControlViewport.tsx
// h-full fills the flex-1 min-h-0 passthrough from MissionControlShell.
// No explicit calc needed — height flows from h-screen chain above.

import React from 'react';

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}

interface MissionControlViewportProps {
  left: React.ReactNode;
  center: React.ReactNode;
  right: React.ReactNode;
  className?: string;
}

export function MissionControlViewport({ left, center, right, className }: MissionControlViewportProps) {
  return (
    <div
      className={cx(
        'grid h-full min-h-0 gap-4',
        'xl:min-h-[640px] xl:grid-cols-[370px_minmax(720px,1.18fr)_390px]',
        '2xl:grid-cols-[400px_minmax(780px,1.2fr)_420px]',
        className
      )}
    >
      {left}
      {center}
      {right}
    </div>
  );
}

export default MissionControlViewport;