import React, { useEffect } from 'react';
import './MissionControlDrawer.css';
import {
  drawerClose,
  drawerToggleExpanded,
  type DrawerMode,
  type DrawerPosition,
} from './missionControlDrawerStore';
import QueueDrawerPanel   from './QueueDrawerPanel';
import PacketDrawerPanel  from './PacketDrawerPanel';
import AdvisorDrawerPanel from './AdvisorDrawerPanel';
import type { Opportunity } from '../LeftPipelineScreen';
import type { Decisions }   from '../workflowTypes';

const DRAWER_WIDTH_PCT = 62;

const BG_URL      = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/mission_dock_bg.png';
const CAVITY_URL  = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/mission_dock_cavity.png';
const FG_URL      = 'https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/mission_dock_fg.png';

interface Props {
  drawerOpen      : boolean;
  drawerMode      : DrawerMode     | null;
  drawerPosition  : DrawerPosition | null;
  drawerExpanded  : boolean;
  items           : Opportunity[];
  selectedId      : string | null;
  selected        : Opportunity | null;
  decisions       : Decisions;
  packetReadiness : number;
  onSelect        : (id: string) => void;
  onDelete        : (id: string) => void;
  onCreateStudio  : () => void;
  onAskBlaze      : () => void;
  navigate        : (path: string) => void;
}

export default function MissionControlDrawer({
  drawerOpen, drawerMode, drawerPosition, drawerExpanded,
  items, selectedId, selected,
  decisions, packetReadiness,
  onSelect, onDelete, onCreateStudio, onAskBlaze, navigate,
}: Props) {

  // Escape key — collapse first if expanded, then close
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      if (!drawerOpen) return;
      if (drawerExpanded) { drawerToggleExpanded(); } else { drawerClose(); }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawerOpen, drawerExpanded]);

  const containerStyle: React.CSSProperties =
    drawerPosition === 'right'
      ? { right: '-8%', left: 'auto', width: `${DRAWER_WIDTH_PCT}%` }
      : drawerPosition === 'left'
      ? { left: '-7%', width: `${DRAWER_WIDTH_PCT}%` }
      : { left: '19%', width: `${DRAWER_WIDTH_PCT}%` };

  const containerClass = [
    'mcd-container',
    drawerOpen     ? 'is-open'     : '',
    drawerExpanded ? 'is-expanded' : '',
  ].filter(Boolean).join(' ');

  const expandLabel =
    drawerMode === 'queue'   ? (drawerExpanded ? 'COLLAPSE' : 'BROWSE MISSIONS') :
    drawerMode === 'packet'  ? (drawerExpanded ? 'COLLAPSE' : 'FULL PACKET')     :
    drawerMode === 'advisor' ? (drawerExpanded ? 'COLLAPSE' : 'EXPAND CONSOLE')  :
    drawerExpanded ? 'COLLAPSE' : 'EXPAND';

  return (
    <div
      className={containerClass}
      style={containerStyle}
      aria-hidden={!drawerOpen}
    >
      {/* Layer 1 — BG */}
      <img className="mcd-layer mcd-bg" src={BG_URL} alt="" draggable={false} />

      {/* Layer 2 — Cavity */}
      <img className="mcd-layer mcd-cavity" src={CAVITY_URL} alt="" draggable={false} />

      {/* Layer 3 — Content */}
      <div className="mcd-safe-zone">
        <div className="mcd-inner">

          <div className="mcd-mode-bar">
            <span className="mcd-mode-label">
              {drawerMode === 'queue'   && 'MISSION QUEUE'}
              {drawerMode === 'packet'  && 'MISSION PACKET'}
              {drawerMode === 'advisor' && 'ADVISOR CONSOLE'}
            </span>
            <button
              type="button"
              className={`mcd-expand-btn${drawerExpanded ? ' is-expanded' : ''}`}
              onClick={drawerToggleExpanded}
            >
              {drawerExpanded ? '▼' : '▲'} {expandLabel}
            </button>
          </div>

          <div className="mcd-panel-content" key={drawerMode ?? '__none'}>
            {drawerMode === 'queue' && (
              <QueueDrawerPanel
                items={items}
                selectedId={selectedId}
                expanded={drawerExpanded}
                onSelect={onSelect}
                onDelete={onDelete}
                onClose={drawerClose}
              />
            )}
            {drawerMode === 'packet' && (
              <PacketDrawerPanel
                selected={selected}
                decisions={decisions}
                packetReadiness={packetReadiness}
                expanded={drawerExpanded}
                onCreateStudio={onCreateStudio}
                onAskBlaze={onAskBlaze}
              />
            )}
            {drawerMode === 'advisor' && (
              <AdvisorDrawerPanel
                selected={selected}
                expanded={drawerExpanded}
                onAskBlaze={onAskBlaze}
                navigate={navigate}
              />
            )}
          </div>

        </div>
      </div>

      {/* Layer 4 — FG */}
      <img className="mcd-layer mcd-fg" src={FG_URL} alt="" draggable={false} />

      {/* Close — z-index 5, above FG */}
      <button
        className="mcd-drawer-close"
        onClick={drawerClose}
        aria-label="Close drawer"
        type="button"
      >
        ✕
      </button>
    </div>
  );
}