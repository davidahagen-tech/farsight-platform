// src/features/mission-control-v4/workflowTypes.ts
// Shared types and task configuration for the Mission Workflow.
// Imported by MissionControlStage, CenterMissionScreen, RightBlazeScreen.
// Kept separate to prevent circular dependency between Stage and monitor files.

export type DecisionKey = 'angle' | 'format' | 'tone' | 'length' | 'ctaGoal' | 'monetization';
export type Decisions = Partial<Record<DecisionKey, string>>;

export interface OptionStat {
  option: string;
  recommended: boolean;
  viralityScore: number;
  reachLift: string;
  retentionLift: string;
  reason: string;
}

export interface TaskStats {
  whyMatters: string;
  options: OptionStat[];
}

export interface TaskConfig {
  key: DecisionKey;
  label: string;
  step: number;
  options: string[];
  unlocks: string;
  how: string;
  success: string;
  next: string;
}

export const WORKFLOW_TASKS: TaskConfig[] = [
  {
    key: 'angle',
    label: 'Choose Angle',
    step: 1,
    options: ['Human Story', 'Breaking Update', 'Timeline', 'Myth Check', 'Fast Explainer'],
    unlocks: 'Mission Brief',
    how: 'Consider your platform, the emotional core of this topic, and whether speed or depth serves better.',
    success: 'Strong angle = hook sentence written in 10 seconds.',
    next: 'Format comes next — sets your production path and cost tier.',
  },
  {
    key: 'format',
    label: 'Choose Format',
    step: 2,
    options: ['Talking Head', 'Cinematic Short', 'AI Avatar', 'Meme Remix', 'Documentary'],
    unlocks: 'Outline generation',
    how: 'Match format energy to your angle. Cinematic needs time; Talking Head needs authority.',
    success: 'Right format makes production feel natural, not forced.',
    next: 'Tone calibrates how your audience trusts and shares this content.',
  },
  {
    key: 'tone',
    label: 'Choose Tone',
    step: 3,
    options: ['Urgent', 'Authoritative', 'Emotional', 'Entertaining', 'Neutral'],
    unlocks: 'Script generation',
    how: 'Think about how your audience feels encountering this topic. Match or contrast deliberately.',
    success: 'Correct tone makes your opening feel inevitable, not accidental.',
    next: 'Length follows — algorithm boost and drop-off risk depend on it.',
  },
  {
    key: 'length',
    label: 'Choose Length',
    step: 4,
    options: ['15 sec', '30 sec', '60 sec', 'Long-form'],
    unlocks: 'Scene plan',
    how: 'Let momentum guide this. Exploding signals favor speed. Complex topics need depth.',
    success: 'Right length has a clear stopping point you can name before filming.',
    next: 'CTA goal determines how growth compounds after this content lands.',
  },
  {
    key: 'ctaGoal',
    label: 'Choose CTA Goal',
    step: 5,
    options: ['Followers', 'Shares', 'Comments', 'Leads', 'Brand Authority'],
    unlocks: 'Production brief',
    how: 'Decide what you want audiences to do after watching — this shapes your final 5 seconds.',
    success: 'Strong CTA gives your ending a job. Vague CTAs waste momentum.',
    next: 'Monetization is last — sets ROI ceiling and production investment logic.',
  },
  {
    key: 'monetization',
    label: 'Choose Monetization',
    step: 6,
    options: ['Ad Revenue', 'Sponsorship', 'Affiliate', 'Brand Deal', 'Audience Growth'],
    unlocks: 'Full packet + Create Video',
    how: 'Match your path to your confidence score and the timing window available.',
    success: 'Right path has a clear first action you can take within 48 hours of publishing.',
    next: 'Mission Packet complete — ready to execute.',
  },
];
