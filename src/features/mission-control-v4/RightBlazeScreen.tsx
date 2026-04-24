// src/features/mission-control-v4/RightBlazeScreen.tsx
// Monitor 3 — Decision Workspace
// 3-state chips: unselected → temp selected → saved
// Stats only appear AFTER chip click (not before)
// Save to Mission Packet = only commit mechanism
// Decisions list with [Change] link always visible

import React, { useState, useMemo } from 'react';
import type { Opportunity } from './LeftPipelineScreen';
import {
  WORKFLOW_TASKS,
  type DecisionKey, type Decisions, type TaskStats, type OptionStat,
} from './workflowTypes';

export interface ProgressState {
  scriptComplete:boolean; filmed:boolean; edited:boolean; posted:boolean;
  first1kViews:boolean; monetized:boolean; winConfirmed:boolean;
}

interface Props {
  selected:         Opportunity | null;
  progress:         ProgressState;
  decisions:        Decisions;
  tempSelection:    { key:DecisionKey; value:string } | null;
  activeTaskIndex:  number;
  taskStats:        TaskStats | null;
  taskStatsLoading: boolean;
  onChipSelect:     (key:DecisionKey, value:string) => void;
  onSaveDecision:   () => void;
  onChangeDecision: (key:DecisionKey) => void;
  onAskBlaze:       () => void;
  onCreateStudio:   () => void;
}

type BlazeMode = 'text'|'live';

// Score → VIE-palette color (matches Create Studio)
function scoreColor(v:number): string {
  if(v>=80) return '#ef4444';
  if(v>=65) return '#f97316';
  if(v>=50) return '#eab308';
  return 'rgba(162,246,255,0.55)';
}

// VIE-style stat bar — identical visual language to Create Studio
function StatBar({label,pct,display,color}:{label:string;pct:number;display:string;color:string}) {
  return (
    <div className="mcv4-stat-bar-row">
      <span className="mcv4-stat-bar-label">{label}</span>
      <div className="mcv4-stat-bar-track">
        <div className="mcv4-stat-bar-fill" style={{width:`${pct}%`,background:color}}/>
      </div>
      <span className="mcv4-stat-bar-val">{display}</span>
    </div>
  );
}

// Stat panel shown below a temp-selected chip
function OptionStats({stat}:{stat:OptionStat}) {
  const c = scoreColor(stat.viralityScore);
  const reachPct  = Math.min(100, Math.abs(parseInt(stat.reachLift)     || 0) * 2);
  const retPct    = Math.min(100, Math.abs(parseInt(stat.retentionLift) || 0) * 2);
  return (
    <div className="mcv4-stat-panel">
      <StatBar label="Virality"  pct={stat.viralityScore} display={String(stat.viralityScore)} color={c}/>
      <StatBar label="Reach"     pct={reachPct}            display={stat.reachLift}             color="rgba(74,222,128,0.7)"/>
      <StatBar label="Retention" pct={retPct}              display={stat.retentionLift}          color="rgba(162,246,255,0.6)"/>
      <p className="mcv4-stat-reason">{stat.reason}</p>
    </div>
  );
}

// ── Decision Workspace (TEXT mode) ────────────────────────────────────────────
function DecisionWorkspace({
  selected,decisions,tempSelection,activeTaskIndex,
  taskStats,taskStatsLoading,onChipSelect,onSaveDecision,onChangeDecision,onAskBlaze,
}:{
  selected:Opportunity; decisions:Decisions;
  tempSelection:{key:DecisionKey;value:string}|null;
  activeTaskIndex:number; taskStats:TaskStats|null; taskStatsLoading:boolean;
  onChipSelect:(k:DecisionKey,v:string)=>void; onSaveDecision:()=>void;
  onChangeDecision:(k:DecisionKey)=>void; onAskBlaze:()=>void;
}) {
  const [confirmVisible, setConfirmVisible] = useState(false);
  const isComplete = Object.keys(decisions).length >= WORKFLOW_TASKS.length;
  const currentTask = !isComplete ? WORKFLOW_TASKS[Math.min(activeTaskIndex,WORKFLOW_TASKS.length-1)] : null;

  const selectedStat = useMemo(()=>{
    if(!tempSelection||!taskStats) return null;
    return taskStats.options.find(o=>o.option===tempSelection.value)??null;
  },[tempSelection,taskStats]);

  function handleSave() {
    onSaveDecision();
    setConfirmVisible(true);
    setTimeout(()=>setConfirmVisible(false),1600);
  }

  return (
    <>
      <div className="mcv4-scroll" style={{flex:1}}>

        {/* Mission context */}
        <div style={{marginBottom:6,padding:'4px 7px',background:'rgba(162,246,255,0.04)',border:'1px solid rgba(162,246,255,0.09)',borderRadius:6}}>
          <span className="mcv4-kicker">Active Mission</span>
          <div style={{fontSize:9,fontWeight:600,color:'rgba(236,245,247,0.88)',marginTop:1,lineHeight:1.3}}>
            {selected.title}
          </div>
          <div style={{fontSize:7,color:'rgba(162,246,255,0.38)',marginTop:1}}>
            {selected.platform} · {selected.urgency} urgency · {selected.confidence}% conf
          </div>
        </div>

        {/* Completion state */}
        {isComplete && (
          <div className="mcv4-packet-complete" style={{marginBottom:8}}>
            <div style={{fontSize:9,fontWeight:800,color:'rgba(74,222,128,0.9)',marginBottom:3}}>
              ✓ All Decisions Saved
            </div>
            <div style={{fontSize:8,color:'rgba(74,222,128,0.6)',lineHeight:1.4,marginBottom:6}}>
              Mission Packet complete. Use Monitor 2 to execute.
            </div>
            <button className="mcv4-soft-btn" onClick={onAskBlaze} type="button" style={{width:'100%',fontSize:8}}>
              Ask Blaze for Guidance
            </button>
          </div>
        )}

        {/* Active task + chips */}
        {currentTask && !isComplete && (
          <div style={{marginBottom:6}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:3}}>
              <span style={{fontSize:9,fontWeight:800,color:'rgba(236,245,247,0.9)'}}>{currentTask.label}</span>
              <span style={{fontSize:7,color:'rgba(162,246,255,0.35)'}}>{currentTask.step}/{WORKFLOW_TASKS.length}</span>
            </div>

            {/* Why it matters — same text as Monitor 2 */}
            {taskStats?.whyMatters && (
              <p style={{margin:'0 0 5px',fontSize:8,color:'rgba(162,246,255,0.5)',lineHeight:1.4,fontStyle:'italic'}}>
                {taskStats.whyMatters}
              </p>
            )}

            {/* Stats loading indicator */}
            {taskStatsLoading && !taskStats && (
              <div style={{marginBottom:5,display:'flex',alignItems:'center',gap:5}}>
                <div className="mcv4-stats-loading" style={{flex:1}}/>
                <span style={{fontSize:7,color:'rgba(162,246,255,0.3)'}}>Analyzing…</span>
              </div>
            )}

            {/* Chips — stats appear only AFTER click */}
            <div style={{display:'flex',flexWrap:'wrap',gap:4,marginBottom:5}}>
              {currentTask.options.map(opt => {
                const optStat   = taskStats?.options.find(o=>o.option===opt);
                const isTemp    = tempSelection?.key===currentTask.key && tempSelection.value===opt;
                const isRec     = optStat?.recommended && !isTemp;
                return (
                  <button key={opt} type="button"
                    className={`mcv4-decision-chip${isTemp?' is-temp':''}`}
                    onClick={()=>onChipSelect(currentTask.key,opt)}>
                    {isRec && <span className="mcv4-chip-rec"/>}
                    {opt}
                    {/* Score badge — only shows once stats are loaded */}
                    {optStat && !isTemp && (
                      <span className="mcv4-chip-score" style={{color:scoreColor(optStat.viralityScore)}}>
                        {optStat.viralityScore}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Temp selected: stats + Save button */}
            {tempSelection?.key===currentTask.key && (
              <div style={{marginBottom:6}}>
                {/* Selected label */}
                <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:5,
                  padding:'3px 7px',background:'rgba(162,246,255,0.07)',border:'1px solid rgba(162,246,255,0.2)',borderRadius:5}}>
                  <span style={{fontSize:7,color:'rgba(162,246,255,0.45)',textTransform:'uppercase',letterSpacing:'0.07em'}}>Selected</span>
                  <span style={{fontSize:9,fontWeight:700,color:'rgba(236,245,247,0.95)',flex:1}}>{tempSelection.value}</span>
                </div>

                {/* Stats — VIE-style bars matching Create Studio */}
                {selectedStat && <OptionStats stat={selectedStat}/>}
                {taskStatsLoading && !selectedStat && (
                  <div style={{marginBottom:5}}>
                    <div className="mcv4-stats-loading" style={{marginBottom:4}}/>
                    <div className="mcv4-stats-loading" style={{marginBottom:4,width:'80%'}}/>
                    <div className="mcv4-stats-loading" style={{width:'60%'}}/>
                  </div>
                )}

                {/* THE commit button — only way to save */}
                <button className="mcv4-save-packet-btn" type="button" onClick={handleSave} style={{marginTop:6}}>
                  ✦ Save to Mission Packet
                </button>
              </div>
            )}

            {/* Confirmation flash */}
            {confirmVisible && (
              <div className="mcv4-confirm-flash" style={{marginBottom:4}}>
                <span style={{fontSize:10}}>✓</span>
                Saved to Mission Packet
              </div>
            )}
          </div>
        )}

        {/* Saved decisions list — always visible */}
        <div>
          <span className="mcv4-kicker" style={{marginBottom:4}}>Saved Decisions</span>
          {WORKFLOW_TASKS.map(task => {
            const saved = decisions[task.key as DecisionKey];
            return (
              <div key={task.key} style={{display:'flex',alignItems:'center',gap:5,marginBottom:3,
                padding:'3px 6px',borderRadius:4,
                background:saved?'rgba(74,222,128,0.04)':'transparent',
                border:`1px solid ${saved?'rgba(74,222,128,0.12)':'rgba(162,246,255,0.04)'}`,
              }}>
                <span style={{fontSize:7,color:'rgba(162,246,255,0.3)',width:58,flexShrink:0,
                  textTransform:'uppercase',letterSpacing:'0.06em'}}>
                  {task.label.replace('Choose ','')}
                </span>
                {saved ? (
                  <>
                    <span style={{fontSize:8,fontWeight:600,color:'rgba(74,222,128,0.8)',flex:1}}>{saved}</span>
                    <button className="mcv4-change-link" type="button"
                      onClick={()=>onChangeDecision(task.key as DecisionKey)}>
                      Change
                    </button>
                  </>
                ) : (
                  <span style={{fontSize:7,color:'rgba(162,246,255,0.18)',fontStyle:'italic',flex:1}}>—</span>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </>
  );
}

// ── LIVE mode ─────────────────────────────────────────────────────────────────
function LiveContent({selected,liveActive,liveMuted,transcript,onStart,onMute,onEnd,onReturnToText}:{
  selected:Opportunity;liveActive:boolean;liveMuted:boolean;transcript:string[];
  onStart:()=>void;onMute:()=>void;onEnd:()=>void;onReturnToText:()=>void;
}) {
  return (
    <>
      <div className="mcv4-scroll" style={{flex:1}}>
        <div style={{marginBottom:6,padding:'4px 7px',background:'rgba(162,246,255,0.04)',border:'1px solid rgba(162,246,255,0.09)',borderRadius:6}}>
          <span className="mcv4-kicker">Active Mission</span>
          <div style={{fontSize:9,fontWeight:600,color:'rgba(236,245,247,0.88)',marginTop:1}}>{selected.title}</div>
        </div>
        <div style={{marginBottom:7,padding:'7px 8px',
          background:liveActive?'rgba(74,222,128,0.05)':'rgba(162,246,255,0.03)',
          border:`1px solid ${liveActive?'rgba(74,222,128,0.18)':'rgba(162,246,255,0.09)'}`,borderRadius:6}}>
          <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:liveActive?4:0}}>
            {liveActive?<div className="mcv4-live-dot"/>:<div className="mcv4-live-idle-dot"/>}
            <span style={{fontSize:8,fontWeight:700,letterSpacing:'0.08em',textTransform:'uppercase',
              color:liveActive?'rgba(74,222,128,0.9)':'rgba(162,246,255,0.4)'}}>
              {liveActive?'Listening':'Ready to Connect'}
            </span>
          </div>
          {liveActive&&<div style={{fontSize:8,color:'rgba(236,245,247,0.55)',lineHeight:1.5}}>Mission context loaded. Speak naturally.</div>}
        </div>
        {liveActive&&transcript.length>0&&(
          <div style={{marginBottom:7}}>
            <span className="mcv4-kicker">Session Transcript</span>
            <div style={{marginTop:3,padding:'5px 7px',background:'rgba(0,0,0,0.25)',border:'1px solid rgba(162,246,255,0.07)',borderRadius:6,maxHeight:80,overflowY:'auto'}}>
              {transcript.map((l,i)=><div key={i} style={{fontSize:7,color:'rgba(236,245,247,0.6)',lineHeight:1.6}}>{l}</div>)}
            </div>
          </div>
        )}
        {liveActive&&(
          <div style={{marginBottom:7,padding:'10px 8px',background:'rgba(0,0,0,0.3)',border:'1px solid rgba(162,246,255,0.07)',borderRadius:6,textAlign:'center'}}>
            <div style={{fontSize:7,color:'rgba(162,246,255,0.25)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6}}>Voice Active</div>
            <div style={{display:'flex',justifyContent:'center',gap:'3px'}}>
              {[...Array(8)].map((_,i)=>(
                <div key={i} style={{width:'2px',height:`${6+Math.sin(i*0.9)*5}px`,background:'rgba(74,222,128,0.4)',borderRadius:'1px',animation:`mcv4LivePulse ${0.8+i*0.1}s ease-in-out infinite`}}/>
              ))}
            </div>
          </div>
        )}
      </div>
      <div style={{flexShrink:0,marginTop:5}}>
        {!liveActive?(
          <button className="mcv4-primary-btn" onClick={onStart} type="button" style={{width:'100%',padding:'6px',fontSize:8,textAlign:'center'}}>
            Start Live Session
          </button>
        ):(
          <div style={{display:'flex',gap:4}}>
            <button className="mcv4-soft-btn" onClick={onMute} type="button"
              style={{flex:1,padding:'5px 4px',fontSize:7,color:liveMuted?'rgba(248,113,113,0.8)':undefined,borderColor:liveMuted?'rgba(248,113,113,0.25)':undefined}}>
              {liveMuted?'🔇 Muted':'🎤 Mute'}
            </button>
            <button className="mcv4-soft-btn" onClick={onEnd} type="button"
              style={{flex:1,padding:'5px 4px',fontSize:7,color:'rgba(248,113,113,0.75)',borderColor:'rgba(248,113,113,0.18)'}}>End</button>
            <button className="mcv4-soft-btn" onClick={onReturnToText} type="button"
              style={{flex:1,padding:'5px 4px',fontSize:7}}>← Text</button>
          </div>
        )}
      </div>
    </>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function RightBlazeScreen({
  selected,progress,decisions,tempSelection,activeTaskIndex,
  taskStats,taskStatsLoading,onChipSelect,onSaveDecision,onChangeDecision,
  onAskBlaze,onCreateStudio,
}:Props) {
  const [mode,      setMode]      = useState<BlazeMode>('text');
  const [tooltip,   setTooltip]   = useState<BlazeMode|null>(null);
  const [liveActive,setLiveActive]= useState(false);
  const [liveMuted, setLiveMuted] = useState(false);
  const [transcript,setTranscript]= useState<string[]>([]);

  if(!selected) {
    return (
      <div className="mcv4-panel" style={{alignItems:'center',justifyContent:'center'}}>
        <div style={{textAlign:'center',color:'rgba(162,246,255,0.22)',fontSize:9,lineHeight:1.7}}>
          Decision Workspace<br/>Select a mission to begin.
        </div>
      </div>
    );
  }

  return (
    <div style={{position:'relative',width:'100%',height:'100%',display:'flex',flexDirection:'column',overflow:'hidden'}}>
      <div className="mcv4-panel">

        <div className="mcv4-panel-header" style={{position:'relative',flexShrink:0}}>
          <span>Decision Workspace</span>
          <div style={{display:'flex',alignItems:'center',gap:4}}>
            <div className="mcv4-mode-seg">
              <button type="button" className={`mcv4-mode-btn${mode==='text'?' is-active':''}`}
                onClick={()=>setMode('text')} onMouseEnter={()=>setTooltip('text')} onMouseLeave={()=>setTooltip(null)}>
                Text
              </button>
              <button type="button" className={`mcv4-mode-btn mcv4-mode-btn-live${mode==='live'?' is-active':''}`}
                onClick={()=>setMode('live')} onMouseEnter={()=>setTooltip('live')} onMouseLeave={()=>setTooltip(null)}>
                {liveActive&&mode==='live'?<><span className="mcv4-live-dot" style={{width:5,height:5,display:'inline-block',marginRight:3}}/>Live</>:'Live'}
              </button>
            </div>
            <span className="mcv4-pill" style={mode==='live'&&liveActive?{background:'rgba(74,222,128,0.1)',borderColor:'rgba(74,222,128,0.3)',color:'rgba(74,222,128,0.9)'}:{}}>
              {mode==='live'&&liveActive?'On':mode==='text'?'Decisions':'Ready'}
            </span>
          </div>
          {tooltip&&<div className="mcv4-mode-tooltip">{tooltip==='text'?'Choose and save strategic decisions.':'Talk with Blaze in real time.'}</div>}
        </div>

        {mode==='text'?(
          <DecisionWorkspace
            selected={selected} decisions={decisions} tempSelection={tempSelection}
            activeTaskIndex={activeTaskIndex} taskStats={taskStats} taskStatsLoading={taskStatsLoading}
            onChipSelect={onChipSelect} onSaveDecision={onSaveDecision}
            onChangeDecision={onChangeDecision} onAskBlaze={onAskBlaze}/>
        ):(
          <LiveContent selected={selected} liveActive={liveActive} liveMuted={liveMuted}
            transcript={transcript}
            onStart={()=>{setLiveActive(true);setTranscript([`Mission: ${selected.title}`,`Platform: ${selected.platform}·Urgency: ${selected.urgency}`,'Blaze listening.']);}}
            onMute={()=>setLiveMuted(m=>!m)}
            onEnd={()=>{setLiveActive(false);setLiveMuted(false);}}
            onReturnToText={()=>setMode('text')}/>
        )}

      </div>
    </div>
  );
}