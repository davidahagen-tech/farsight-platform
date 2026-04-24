// src/features/mission-control-v4/DeskRightControls.tsx
import React from 'react';
import type { Opportunity } from './LeftPipelineScreen';
import type { Scorecard } from './CenterMissionScreen';

interface Props {
  selected: Opportunity | null;
  scorecard: Scorecard | null;
  studioReadiness: number;
  navigate: (path: string) => void;
}

export default function DeskRightControls({ studioReadiness, navigate }: Props) {
  return (
    <>
      <span style={{ fontSize: 7, color: 'rgba(162,246,255,0.28)', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
        Ready {studioReadiness}%
      </span>
      <button className="mcv4-desk-btn" type="button" onClick={() => navigate('/predict')}>
        Predict
      </button>
    </>
  );
}