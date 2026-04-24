// src/features/mission-control-v4/CenterMissionScreen.tsx
// Monitor 2 — Mission Commander (Active Workflow Guide)
// Shows: Current Task + Why It Matters + How/Success/Next + Progress + Packet growth
// Completion: Mission Complete with strong CTAs

import React, { useMemo, useState } from 'react';
import type { Opportunity } from './LeftPipelineScreen';
import { WORKFLOW_TASKS, type Decisions, type DecisionKey, type TaskStats } from './workflowTypes';

export interface Scorecard { base:number; exec:number; lift:number; timing:number; mono:number; }

interface Props {
  selected:        Opportunity | null;
  scorecard:       Scorecard   | null;
  studioReadiness: number;
  decisions:       Decisions;
  packetReadiness: number;
  activeTaskIndex: number;
  taskStats:       TaskStats   | null;
  onCreateStudio:  () => void;
  onAskBlaze:      () => void;
}

function rc(pct:number): string {
  if(pct>=70) return '#4ade80'; if(pct>=45) return '#facc15'; return 'rgba(162,246,255,0.65)';
}

function BriefRow({label,value}:{label:string;value?:string}) {
  return (
    <div className="mcv4-brief-row">
      <span className="mcv4-brief-label">{label}</span>
      <span className={`mcv4-brief-value${value?'':' is-empty'}`}>{value??'—'}</span>
    </div>
  );
}

type ActionState = 'idle'|'building'|'done';

const DELIVERABLES = [
  {label:'Mission Brief',    threshold:15},
  {label:'Script Document',  threshold:50},
  {label:'Scene Plan',       threshold:65},
  {label:'Production Brief', threshold:78},
  {label:'Video File',       threshold:90},
];

const GATED_ACTIONS = [
  {label:'Assemble Packet', threshold:35},
  {label:'Generate Script', threshold:50},
  {label:'Build Scene Plan',threshold:65},
  {label:'Create Video',    threshold:78, primary:true},
  {label:'Export Packet',   threshold:90},
];

// ── Completion screen ─────────────────────────────────────────────────────────
function CompletionScreen({decisions,onCreateStudio,onAskBlaze}:{decisions:Decisions;onCreateStudio:()=>void;onAskBlaze:()=>void}) {
  return (
    <div className="mcv4-scroll">
      {/* Mission Complete header */}
      <div style={{marginBottom:8,padding:'8px 9px',background:'rgba(74,222,128,0.07)',border:'1px solid rgba(74,222,128,0.22)',borderRadius:7,textAlign:'center'}}>
        <div style={{fontSize:11,fontWeight:800,color:'rgba(74,222,128,0.95)',letterSpacing:'0.04em',marginBottom:2}}>
          ✓ Mission Complete
        </div>
        <div style={{fontSize:8,color:'rgba(74,222,128,0.6)'}}>All 6 decisions saved · Packet ready</div>
      </div>

      {/* Confirmed decisions summary */}
      <div style={{marginBottom:8}}>
        <span className="mcv4-kicker" style={{marginBottom:4}}>Confirmed Decisions</span>
        {WORKFLOW_TASKS.map(t=>(
          <div key={t.key} style={{display:'flex',alignItems:'center',gap:5,marginBottom:2,padding:'2px 0'}}>
            <span style={{fontSize:7,color:'rgba(74,222,128,0.5)',width:58,flexShrink:0,textTransform:'uppercase',letterSpacing:'0.06em'}}>
              {t.label.replace('Choose ','')}
            </span>
            <span style={{fontSize:8,fontWeight:600,color:'rgba(236,245,247,0.85)',flex:1}}>
              {decisions[t.key as DecisionKey]??'—'}
            </span>
            <span style={{fontSize:8,color:'rgba(74,222,128,0.6)'}}>✓</span>
          </div>
        ))}
      </div>

      {/* Strong CTAs */}
      <div style={{display:'flex',flexDirection:'column',gap:5}}>
        <button type="button" onClick={onCreateStudio}
          style={{width:'100%',padding:'7px',borderRadius:7,border:'none',
            background:'linear-gradient(135deg,rgba(162,246,255,0.9),rgba(120,200,255,0.8))',
            color:'#020810',fontSize:9,fontWeight:800,letterSpacing:'0.05em',cursor:'pointer'}}>
          Open Create Studio →
        </button>
        <button type="button" onClick={onAskBlaze}
          style={{width:'100%',padding:'6px',borderRadius:7,border:'1px solid rgba(162,246,255,0.25)',
            background:'rgba(162,246,255,0.08)',color:'rgba(162,246,255,0.9)',fontSize:9,fontWeight:700,cursor:'pointer',fontFamily:'inherit'}}>
          Build Video with Blaze
        </button>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:4}}>
          <button type="button"
            style={{padding:'5px',borderRadius:6,border:'1px solid rgba(162,246,255,0.12)',
              background:'rgba(162,246,255,0.04)',color:'rgba(162,246,255,0.65)',fontSize:8,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>
            Export Packet
          </button>
          <button type="button"
            style={{padding:'5px',borderRadius:6,border:'1px solid rgba(162,246,255,0.12)',
              background:'rgba(162,246,255,0.04)',color:'rgba(162,246,255,0.65)',fontSize:8,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>
            Packet Ready ✓
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function CenterMissionScreen({
  selected,scorecard,decisions,packetReadiness,activeTaskIndex,taskStats,onCreateStudio,onAskBlaze,
}:Props) {
  const [actionStates,setActionStates] = useState<Record<string,ActionState>>({});
  const color = rc(packetReadiness);
  const confirmedCount = Object.keys(decisions).length;
  const isComplete = confirmedCount >= WORKFLOW_TASKS.length;
  const currentTask = !isComplete ? WORKFLOW_TASKS[Math.min(activeTaskIndex,WORKFLOW_TASKS.length-1)] : null;

  // Latest saved (most recent task in sequence that has a value)
  const latestSaved = useMemo(()=>
    WORKFLOW_TASKS.slice().reverse().find(t=>decisions[t.key as DecisionKey])
  ,[decisions]);

  const whyText = taskStats?.whyMatters || currentTask?.how || '';

  function handleAction(label:string) {
    setActionStates(p=>({...p,[label]:'building'}));
    setTimeout(()=>setActionStates(p=>({...p,[label]:'done'})),1300);
  }

  if(!selected) {
    return (
      <div className="mcv4-panel" style={{alignItems:'center',justifyContent:'center'}}>
        <div style={{textAlign:'center',color:'rgba(162,246,255,0.22)',fontSize:9,lineHeight:1.7}}>
          Select an opportunity<br/>to begin your mission
        </div>
      </div>
    );
  }

  return (
    <div className="mcv4-panel">

      {/* Header */}
      <div className="mcv4-panel-header">
        <span>Mission Commander</span>
        <div style={{display:'flex',alignItems:'center',gap:4}}>
          <div style={{width:32,height:2,background:'rgba(162,246,255,0.08)',borderRadius:999,overflow:'hidden'}}>
            <div style={{height:'100%',width:`${packetReadiness}%`,background:color,borderRadius:999,transition:'width 0.45s ease',opacity:0.75}}/>
          </div>
          <span className="mcv4-pill" style={{background:`${color}18`,borderColor:`${color}44`,color}}>
            {packetReadiness}%
          </span>
        </div>
      </div>

      {isComplete ? (
        <CompletionScreen decisions={decisions} onCreateStudio={onCreateStudio} onAskBlaze={onAskBlaze}/>
      ) : (
        <div className="mcv4-scroll">

          {/* ── CURRENT TASK — Primary focus ── */}
          <div className="mcv4-current-task" style={{marginBottom:8}} key={currentTask?.key}>
            {/* Task name + step */}
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:4}}>
              <span style={{fontSize:11,fontWeight:800,color:'rgba(236,245,247,0.96)',lineHeight:1.2}}>
                {currentTask?.label}
              </span>
              <span style={{fontSize:7,color:'rgba(162,246,255,0.38)',letterSpacing:'0.09em',textTransform:'uppercase',flexShrink:0,marginLeft:6,paddingTop:1}}>
                Step {currentTask?.step}/{WORKFLOW_TASKS.length}
              </span>
            </div>

            {/* Why it matters — Claude-generated or task description */}
            {whyText && (
              <p style={{margin:'0 0 6px',fontSize:8,color:'rgba(162,246,255,0.62)',lineHeight:1.45,fontStyle:'italic'}}>
                {whyText}
              </p>
            )}

            {/* How / Success / Next — compact 3-row guide */}
            <div style={{display:'flex',flexDirection:'column',gap:3,padding:'5px 6px',background:'rgba(162,246,255,0.025)',borderRadius:5}}>
              {currentTask && [
                {tag:'HOW',   text:currentTask.how},
                {tag:'WIN',   text:currentTask.success},
                {tag:'NEXT',  text:currentTask.next},
              ].map(({tag,text})=>(
                <div key={tag} style={{display:'flex',gap:5,alignItems:'baseline'}}>
                  <span style={{fontSize:6,fontWeight:800,color:'rgba(162,246,255,0.3)',letterSpacing:'0.1em',width:24,flexShrink:0}}>{tag}</span>
                  <span style={{fontSize:7,color:'rgba(162,246,255,0.55)',lineHeight:1.4}}>{text}</span>
                </div>
              ))}
            </div>

            {/* Progress dots + count */}
            <div style={{display:'flex',alignItems:'center',gap:6,marginTop:7}}>
              <div className="mcv4-progress-dots">
                {WORKFLOW_TASKS.map((t,i)=>(
                  <div key={t.key} className={`mcv4-dot${decisions[t.key as DecisionKey]?' is-done':i===activeTaskIndex?' is-active':''}`}/>
                ))}
              </div>
              <span style={{fontSize:7,color:'rgba(162,246,255,0.3)',letterSpacing:'0.05em'}}>
                {confirmedCount} of {WORKFLOW_TASKS.length}
              </span>
            </div>

            {/* Latest saved */}
            {latestSaved && (
              <div style={{marginTop:5,paddingTop:5,borderTop:'1px solid rgba(162,246,255,0.07)',display:'flex',alignItems:'center',gap:4}}>
                <span style={{fontSize:7,color:'rgba(162,246,255,0.3)',textTransform:'uppercase',letterSpacing:'0.07em'}}>Latest</span>
                <span style={{fontSize:8,color:'rgba(74,222,128,0.7)',fontWeight:600}}>
                  {latestSaved.label.replace('Choose ','')} →{' '}
                  <strong style={{color:'rgba(74,222,128,0.9)'}}>{decisions[latestSaved.key as DecisionKey]}</strong>
                </span>
              </div>
            )}
          </div>

          {/* ── MISSION PACKET BRIEF ──────────────────────────────────────────
              SHELL SWAP POINT for Fiverr Mission Packet asset.
              Replace this div with: <MissionPacketShell decisions={decisions} selected={selected} packetReadiness={packetReadiness} />
              Props: { decisions: Decisions, selected: Opportunity, packetReadiness: number }
          ──────────────────────────────────────────────────────────────────── */}
          <div key={JSON.stringify(decisions)} className="mcv4-update-fade"
            style={{marginBottom:8,padding:'5px 7px',background:'rgba(162,246,255,0.02)',border:'1px solid rgba(162,246,255,0.07)',borderRadius:6}}>
            <div style={{fontSize:8,fontWeight:700,color:'rgba(162,246,255,0.4)',letterSpacing:'0.07em',textTransform:'uppercase',marginBottom:4}}>
              Packet
            </div>
            {WORKFLOW_TASKS.map(t=>(
              <BriefRow key={t.key} label={t.label.replace('Choose ','')} value={decisions[t.key as DecisionKey]}/>
            ))}
          </div>
          {/* END SHELL SWAP POINT */}

          {/* Deliverables (compact) */}
          <div style={{marginBottom:8}}>
            <span className="mcv4-kicker" style={{marginBottom:3}}>Deliverables</span>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:2}}>
              {DELIVERABLES.map(({label,threshold})=>{
                const ready=packetReadiness>=threshold;
                return (
                  <div key={label} style={{display:'flex',alignItems:'center',gap:3,fontSize:7,
                    color:ready?'rgba(74,222,128,0.7)':'rgba(162,246,255,0.22)'}}>
                    <span style={{flexShrink:0}}>{ready?'✓':'○'}</span>{label}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gated actions */}
          <div>
            <span className="mcv4-kicker" style={{marginBottom:4}}>Actions</span>
            <div style={{display:'flex',flexDirection:'column',gap:3}}>
              {GATED_ACTIONS.map(({label,threshold,primary})=>{
                const unlocked=packetReadiness>=threshold;
                const state=actionStates[label]??'idle';
                return (
                  <button key={label} type="button"
                    className={`mcv4-gated-action${unlocked?' is-unlocked':''}${unlocked&&primary&&state==='idle'?' is-primary':''}`}
                    onClick={unlocked&&state==='idle'?(label==='Create Video'?onCreateStudio:()=>handleAction(label)):undefined}
                    disabled={!unlocked||state==='building'}
                    style={state==='done'?{borderColor:'rgba(74,222,128,0.3)',color:'rgba(74,222,128,0.8)'}:undefined}>
                    <span style={{fontSize:8,opacity:unlocked?0.6:0.2,flexShrink:0}}>
                      {state==='done'?'✓':state==='building'?'…':unlocked?'▸':'·'}
                    </span>
                    {state==='building'?'Building…':state==='done'?`${label} ready`:label}
                    {!unlocked&&<span style={{marginLeft:'auto',fontSize:7,opacity:0.28}}>{threshold}%</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Signal check — quiet */}
          {scorecard && (
            <div style={{marginTop:8,padding:'4px 6px',background:'rgba(255,255,255,0.01)',border:'1px solid rgba(162,246,255,0.04)',borderRadius:5}}>
              <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'2px'}}>
                {[
                  {l:'Sig', v:scorecard.base,   c:'rgba(162,246,255,0.45)'},
                  {l:'Tim', v:scorecard.timing, c:'rgba(251,191,36,0.45)'},
                  {l:'Exe', v:scorecard.exec,   c:'rgba(74,222,128,0.45)'},
                  {l:'Lft', v:scorecard.lift,   c:'rgba(192,132,252,0.45)'},
                ].map(({l,v,c})=>(
                  <div key={l} style={{textAlign:'center'}}>
                    <div style={{fontSize:6,color:'rgba(162,246,255,0.2)',letterSpacing:'0.07em',textTransform:'uppercase'}}>{l}</div>
                    <div style={{fontSize:8,fontWeight:700,color:c}}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}