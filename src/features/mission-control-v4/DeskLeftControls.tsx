// src/features/mission-control-v4/DeskLeftControls.tsx
import React from 'react';
import type { Opportunity } from './LeftPipelineScreen';

interface Props {
  items: Opportunity[];
  selected: Opportunity | null;
}

export default function DeskLeftControls({ items }: Props) {
  return (
    <>
      <button className="mcv4-desk-btn" type="button">Filter</button>
      <button className="mcv4-desk-btn" type="button">Sort</button>
      <span style={{ marginLeft: 'auto', fontSize: 7, color: 'rgba(162,246,255,0.28)', letterSpacing: '0.09em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
        {items.length} ops
      </span>
    </>
  );
}