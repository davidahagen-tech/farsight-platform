// src/features/mission-control-v4/DeskCenterControls.tsx
import React from 'react';
import type { Opportunity } from './LeftPipelineScreen';
import type { Scorecard } from './CenterMissionScreen';

type OS = 'tracking' | 'evaluating' | 'planning' | 'creating' | 'publishing' | 'monetizing' | 'won' | 'paused' | 'dropped';

interface Props {
  selected: Opportunity | null;
  scorecard: Scorecard | null;
  onCreateStudio: () => void;
  onAskBlaze: () => void;
  onStageChange: (id: string, stage: OS) => void;
}

export default function DeskCenterControls({ selected, scorecard, onCreateStudio, onAskBlaze }: Props) {
  return (
    <>
      <button className="mcv4-desk-btn mcv4-desk-btn-primary" type="button" onClick={onCreateStudio} disabled={!selected}>
        Create Studio
      </button>
      <button className="mcv4-desk-btn" type="button" onClick={onAskBlaze} disabled={!selected}>
        Ask Blaze
      </button>
      {selected && scorecard && (
        <span style={{ fontSize: 7, color: 'rgba(162,246,255,0.28)', letterSpacing: '0.07em', whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
          Lift {scorecard.lift}
        </span>
      )}
    </>
  );
}