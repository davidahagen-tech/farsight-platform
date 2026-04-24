// src/features/mission-control-v4/MissionControlStage.tsx
// S127 FIXES:
//   1. Removed all desk control board text — DeskXControls no longer rendered,
//      all mcv4-holo-prompt divs removed, all prompt variable definitions removed.
//      Desk zones remain fully clickable to open drawers.
//   2. fetchTaskStats now routes through farsight-task-stats Supabase edge function
//      instead of calling api.anthropic.com directly from the browser (CORS violation + no API key).

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import './MissionControlStage.css';
import LeftPipelineScreen, { type Opportunity } from './LeftPipelineScreen';
import CenterMissionScreen, { type Scorecard } from './CenterMissionScreen';
import RightBlazeScreen, { type ProgressState } from './RightBlazeScreen';
import {
  WORKFLOW_TASKS,
  type DecisionKey,
  type Decisions,
  type TaskStats,
  type TaskConfig,
} from './workflowTypes';
import MissionControlDrawer from './drawer/MissionControlDrawer';
import { useDrawerStore } from './drawer/missionControlDrawerStore';

// Farsight Supabase project — hardcoded per permanent rule (no VITE_ vars)
const SUPABASE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw';

interface WorkflowEntry {
  decisions: Decisions;
  tempKey: DecisionKey | null;
  tempValue: string | null;
  activeTaskIndex: number;
}

function emptyEntry(): WorkflowEntry {
  return { decisions: {}, tempKey: null, tempValue: null, activeTaskIndex: 0 };
}

function findNextTaskIndex(decisions: Decisions): number {
  const idx = WORKFLOW_TASKS.findIndex((t) => !decisions[t.key]);
  return idx >= 0 ? idx : WORKFLOW_TASKS.length;
}

// FIX: Routes through farsight-task-stats edge function instead of calling
// api.anthropic.com directly (was CORS violation + no API key in headers).
async function fetchTaskStats(opp: Opportunity, task: TaskConfig): Promise<TaskStats | null> {
  try {
    const resp = await fetch(`${SUPABASE_URL}/functions/v1/farsight-task-stats`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON,
        'Authorization': `Bearer ${SUPABASE_ANON}`,
      },
      body: JSON.stringify({
        opportunityId: opp.id,
        taskKey: task.key,
        oppData: {
          title: opp.title,
          platform: opp.platform,
          momentum: opp.momentum,
          confidence: opp.confidence,
          whyNow: opp.whyNow,
          options: task.options,
        },
      }),
    });

    if (!resp.ok) return null;
    const data = await resp.json();
    return data as TaskStats;
  } catch {
    return null;
  }
}

type ZoomMode = 'all' | '1' | '2' | '3' | '12' | '23';
type OS =
  | 'tracking'
  | 'evaluating'
  | 'planning'
  | 'creating'
  | 'publishing'
  | 'monetizing'
  | 'won'
  | 'paused'
  | 'dropped';

const ZOOM_MODES: { key: ZoomMode; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: '1', label: '1' },
  { key: '2', label: '2' },
  { key: '3', label: '3' },
  { key: '12', label: '1+2' },
  { key: '23', label: '2+3' },
];

const ZOOM_TOOLTIPS: Record<ZoomMode, string> = {
  all: 'Full mission view',
  '1': 'Research mode',
  '2': 'Build mode',
  '3': 'Guidance mode',
  '12': 'Strategy mode',
  '23': 'Execution mode',
};

const ACTIVE: Record<ZoomMode, number[]> = {
  all: [1, 2, 3],
  '1': [1],
  '2': [2],
  '3': [3],
  '12': [1, 2],
  '23': [2, 3],
};

const SOLO_POS: React.CSSProperties = {
  left: '12%',
  top: '14%',
  width: '76%',
  height: '70%',
  zIndex: 25,
  borderRadius: '5px',
};

const PAIR_POS: Record<ZoomMode, Record<number, React.CSSProperties>> = {
  all: {},
  '1': {},
  '2': {},
  '3': {},
  '12': {
    1: { left: '2%', top: '14%', width: '47%', height: '70%', zIndex: 25, borderRadius: '5px' },
    2: { left: '51%', top: '14%', width: '47%', height: '70%', zIndex: 25, borderRadius: '5px' },
  },
  '23': {
    2: { left: '2%', top: '14%', width: '47%', height: '70%', zIndex: 25, borderRadius: '5px' },
    3: { left: '51%', top: '14%', width: '47%', height: '70%', zIndex: 25, borderRadius: '5px' },
  },
};

function getMonitorStyle(id: 1 | 2 | 3, mode: ZoomMode): React.CSSProperties {
  if (mode === 'all') return {};
  const a = ACTIVE[mode];
  if (!a.includes(id)) return { opacity: 0, pointerEvents: 'none' };
  return a.length === 1 ? SOLO_POS : PAIR_POS[mode]?.[id] ?? {};
}

function getInnerZoom(id: 1 | 2 | 3, mode: ZoomMode): number {
  if (mode === 'all') return 1;
  const a = ACTIVE[mode];
  if (!a.includes(id)) return 1;
  return a.length === 1 ? 1.65 : 1.35;
}

function monitorClass(id: 1 | 2 | 3, base: string, mode: ZoomMode): string {
  return mode !== 'all' && ACTIVE[mode].includes(id) ? `${base} mcv4-monitor-active` : base;
}

interface Props {
  items: Opportunity[];
  selectedId: string | null;
  selected: Opportunity | null;
  scorecard: Scorecard | null;
  studioReadiness: number;
  progress: ProgressState;
  query: string;
  setQuery: (v: string) => void;
  onSelect: (id: string) => void;
  onStageChange: (id: string, stage: OS) => void;
  onDelete: (id: string) => void;
  onCreateStudio: () => void;
  onAskBlaze: () => void;
  navigate: (path: string) => void;
}

export default function MissionControlStage({
  items,
  selectedId,
  selected,
  scorecard,
  studioReadiness,
  progress,
  query,
  setQuery,
  onSelect,
  onStageChange,
  onDelete,
  onCreateStudio,
  onAskBlaze,
  navigate,
}: Props) {
  const [zoomMode, setZoomMode] = useState<ZoomMode>('all');
  const [hoveredZoom, setHoveredZoom] = useState<ZoomMode | null>(null);
  const [workflowMap, setWorkflowMap] = useState<Record<string, WorkflowEntry>>({});
  const [statsCache, setStatsCache] = useState<Record<string, TaskStats | null>>({});
  const [statsLoading, setStatsLoading] = useState(false);
  const fetchingRef = useRef<string | null>(null);

  const { drawerOpen, drawerMode, drawerPosition, drawerExpanded, toggle } = useDrawerStore();

  const isZoomed = zoomMode !== 'all';

  const wf = useMemo(
    () => (selected ? workflowMap[selected.id] ?? emptyEntry() : emptyEntry()),
    [selected, workflowMap]
  );

  const { decisions, tempKey, tempValue, activeTaskIndex } = wf;

  const packetReadiness = useMemo(() => {
    if (!selected) return 0;
    const base = Math.min(15, Math.round((selected.confidence || 50) / 7));
    const dec = Object.keys(decisions).length * 13;
    return Math.min(94, base + dec);
  }, [selected, decisions]);

  const currentTask =
    activeTaskIndex < WORKFLOW_TASKS.length ? WORKFLOW_TASKS[activeTaskIndex] : null;
  const statsKey = selected && currentTask ? `${selected.id}-${currentTask.key}` : '';
  const taskStats = statsKey ? statsCache[statsKey] ?? null : null;

  useEffect(() => {
    if (!selected || !currentTask) return;
    const cacheKey = `${selected.id}-${currentTask.key}`;
    if (statsCache[cacheKey] !== undefined) return;
    if (fetchingRef.current === cacheKey) return;

    fetchingRef.current = cacheKey;
    setStatsLoading(true);

    fetchTaskStats(selected, currentTask).then((result) => {
      setStatsCache((prev) => ({ ...prev, [cacheKey]: result }));
      setStatsLoading(false);
      fetchingRef.current = null;
    });
  }, [selected?.id, activeTaskIndex, currentTask, statsCache]);

  const setWf = useCallback((id: string, patch: Partial<WorkflowEntry>) => {
    setWorkflowMap((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? emptyEntry()), ...patch },
    }));
  }, []);

  const onChipSelect = useCallback(
    (key: DecisionKey, value: string) => {
      if (!selected) return;
      setWf(selected.id, { tempKey: key, tempValue: value });
    },
    [selected, setWf]
  );

  const onSaveDecision = useCallback(() => {
    if (!selected || !tempKey || !tempValue) return;
    const newDecisions = { ...decisions, [tempKey]: tempValue };
    const nextIdx = findNextTaskIndex(newDecisions);

    setWf(selected.id, {
      decisions: newDecisions,
      tempKey: null,
      tempValue: null,
      activeTaskIndex: nextIdx,
    });
  }, [selected, tempKey, tempValue, decisions, setWf]);

  const onChangeDecision = useCallback(
    (key: DecisionKey) => {
      if (!selected) return;
      const taskIdx = WORKFLOW_TASKS.findIndex((t) => t.key === key);
      const newDecisions = { ...decisions };
      const oldValue = newDecisions[key];
      delete newDecisions[key];

      setWf(selected.id, {
        decisions: newDecisions,
        tempKey: key,
        tempValue: oldValue ?? null,
        activeTaskIndex: taskIdx,
      });
    },
    [selected, decisions, setWf]
  );

  const stripStyle: React.CSSProperties = isZoomed
    ? { top: '7%', left: 'auto', right: '2%', transform: 'none' }
    : {};

  return (
    <div className="mcv4-root">
      <div className="mcv4-stage">
        <img
          className="mcv4-bg"
          src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/command_desk_bg.png"
          alt=""
          draggable={false}
        />

        <div className="mcv4-atmosphere" />
        <div className="mcv4-zoom-vignette" style={{ opacity: isZoomed ? 1 : 0 }} />

        <div className="mcv4-zoom-strip" style={stripStyle}>
          {ZOOM_MODES.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className={`mcv4-zoom-btn${zoomMode === key ? ' is-active' : ''}`}
              onClick={() => setZoomMode(key)}
              onMouseEnter={() => setHoveredZoom(key)}
              onMouseLeave={() => setHoveredZoom(null)}
            >
              {label}
            </button>
          ))}
          {hoveredZoom && <div className="mcv4-zoom-tooltip">{ZOOM_TOOLTIPS[hoveredZoom]}</div>}
        </div>

        {/* LEFT monitor */}
        <div
          className={monitorClass(1, 'mcv4-monitor mcv4-left-monitor', zoomMode)}
          style={getMonitorStyle(1, zoomMode)}
        >
          <div
            className="mcv4-monitor-inner"
            style={{
              zoom: getInnerZoom(1, zoomMode),
              paddingTop: isZoomed && ACTIVE[zoomMode].includes(1) ? '24px' : undefined,
            }}
          >
            <LeftPipelineScreen
              items={items}
              selectedId={selectedId}
              onSelect={onSelect}
              query={query}
              setQuery={setQuery}
            />
          </div>
        </div>

        {/* CENTER monitor */}
        <div
          className={monitorClass(2, 'mcv4-monitor mcv4-center-monitor', zoomMode)}
          style={getMonitorStyle(2, zoomMode)}
        >
          <div
            className="mcv4-monitor-inner"
            style={{
              zoom: getInnerZoom(2, zoomMode),
              paddingTop: isZoomed && ACTIVE[zoomMode].includes(2) ? '24px' : undefined,
            }}
          >
            <CenterMissionScreen
              selected={selected}
              scorecard={scorecard}
              studioReadiness={studioReadiness}
              decisions={decisions}
              packetReadiness={packetReadiness}
              activeTaskIndex={activeTaskIndex}
              taskStats={taskStats}
              onCreateStudio={onCreateStudio}
              onAskBlaze={onAskBlaze}
            />
          </div>
        </div>

        {/* RIGHT monitor */}
        <div
          className={monitorClass(3, 'mcv4-monitor mcv4-right-monitor', zoomMode)}
          style={getMonitorStyle(3, zoomMode)}
        >
          <div
            className="mcv4-monitor-inner"
            style={{
              zoom: getInnerZoom(3, zoomMode),
              paddingTop: isZoomed && ACTIVE[zoomMode].includes(3) ? '24px' : undefined,
            }}
          >
            <RightBlazeScreen
              selected={selected}
              progress={progress}
              decisions={decisions}
              tempSelection={tempKey && tempValue ? { key: tempKey, value: tempValue } : null}
              activeTaskIndex={activeTaskIndex}
              taskStats={taskStats}
              taskStatsLoading={statsLoading}
              onChipSelect={onChipSelect}
              onSaveDecision={onSaveDecision}
              onChangeDecision={onChangeDecision}
              onAskBlaze={onAskBlaze}
              onCreateStudio={onCreateStudio}
            />
          </div>
        </div>

        {/* Desk zones — clickable, intentionally empty. Dynamic control board labels
            will be added in a future session once the holographic projection system
            is properly designed. Do NOT add text overlays here until that build. */}
        <div
          className="mcv4-desk-zone mcv4-desk-left"
          style={{
            opacity: isZoomed ? 0 : 1,
            pointerEvents: isZoomed ? 'none' : 'auto',
            cursor: 'pointer',
          }}
          onClick={() => !isZoomed && toggle('queue', 'left')}
        />

        <div
          className="mcv4-desk-zone mcv4-desk-center"
          style={{
            opacity: isZoomed ? 0 : 1,
            pointerEvents: isZoomed ? 'none' : 'auto',
            cursor: 'pointer',
          }}
          onClick={() => !isZoomed && toggle('packet', 'center')}
        />

        <div
          className="mcv4-desk-zone mcv4-desk-right"
          style={{
            opacity: isZoomed ? 0 : 1,
            pointerEvents: isZoomed ? 'none' : 'auto',
            cursor: 'pointer',
          }}
          onClick={() => !isZoomed && toggle('advisor', 'right')}
        />

        <MissionControlDrawer
          drawerOpen={drawerOpen}
          drawerMode={drawerMode}
          drawerPosition={drawerPosition}
          drawerExpanded={drawerExpanded}
          items={items}
          selectedId={selectedId}
          selected={selected}
          decisions={decisions}
          packetReadiness={packetReadiness}
          onSelect={onSelect}
          onDelete={onDelete}
          onCreateStudio={onCreateStudio}
          onAskBlaze={onAskBlaze}
          navigate={navigate}
        />

        <img
          className="mcv4-fg"
          src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/command_desk_fg.png"
          alt=""
          draggable={false}
          style={{ opacity: isZoomed ? 0 : 1 }}
        />
      </div>
    </div>
  );
}