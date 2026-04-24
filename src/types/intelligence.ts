// =============================================================================
// S128 STAGE 2 — MASTER INTELLIGENCE LAYER TYPE CONTRACTS
// File: src/types/intelligence.ts
// Project: Farsight (sb1-bhrsugry)
// Rule: NeuralSynch-agnostic — no Farsight-specific logic in these types
// Rule: All monetization low/high fields are ENGINE SCORE UNITS (0-1000), NEVER dollars
// Model: claude-sonnet-4-6 (all edge functions consuming these types)
// =============================================================================


// =============================================================================
// CORE INTELLIGENCE TYPES
// =============================================================================

/**
 * OpportunityIntelligence
 * The canonical single-source-of-truth record for one opportunity.
 * Maps to: ns_opportunity_intelligence table (rgwqwhhhsopxfnlzlaer)
 *
 * All downstream surfaces (Blaze, Mission Control, Create Studio) consume
 * this object. Never derive intelligence in UI — read from this record.
 *
 * FIELD UNITS — monetization / modeled_upside:
 *   All low/high numeric fields are ENGINE SCORE UNITS (0–1000 scale).
 *   They are NEVER dollars. NEVER display as currency. NEVER do UI math.
 *   Translated labels (e.g. "High Upside") live in the *_label fields.
 */
export interface OpportunityIntelligence {
  id: string;                         // uuid — ns_opportunity_intelligence.id
  opportunity_id: string;             // FK to ns_opportunities.id
  intelligence_version: number;       // incremented on each recompute
  formula_version: string | null;     // e.g. 'v2.0'
  input_version: string | null;
  is_current: boolean;                // only one current record per opportunity_id

  // --- Reach projections (engine score units, NOT view counts) ---
  projected_views_low: number | null;
  projected_views_high: number | null;
  projected_views_label: string | null;   // e.g. '50K–200K reach band'

  // --- Monetization potential (engine score units 0–1000, NEVER dollars) ---
  monetization_ad_low: number | null;
  monetization_ad_high: number | null;
  monetization_brand_low: number | null;
  monetization_brand_high: number | null;
  monetization_affiliate_low: number | null;
  monetization_affiliate_high: number | null;

  // --- Modeled upside (engine score units 0–1000, NEVER dollars) ---
  modeled_upside_low: number | null;
  modeled_upside_high: number | null;
  modeled_upside_label: string | null;    // e.g. 'High Upside' | 'Moderate Upside'

  // --- Core deterministic scores ---
  realization_probability: number | null;   // 0–1 probability of the opportunity materializing
  opportunity_strength: number | null;      // 0–100 composite score
  timing_urgency_score: number | null;      // 0–100 (higher = act sooner)
  competition_score: number | null;         // 0–100 (higher = more crowded)
  brandability_score: number | null;        // 0–100 brand-safety and sponsorship fit

  // --- Primary drivers (short text, system-computed) ---
  primary_upside_driver: string | null;     // e.g. 'High virality velocity + low crowding'
  primary_risk_factor: string | null;       // e.g. 'Crowding risk rising rapidly'

  // --- Recommendations (deterministic + Claude-interpreted) ---
  recommended_window: string | null;        // e.g. 'Act within 18 hours'
  recommended_action: string | null;        // e.g. 'Publish short-form video immediately'
  recommended_format: string | null;        // e.g. 'short-form video'
  recommended_hook: string | null;          // opening line / angle

  // --- Claude-generated narrative (Layer 4 output) ---
  blaze_explanation_summary: string | null; // Top of 4-tier Blaze resolver chain
  create_studio_brief: string | null;       // Seed brief for Create Studio

  // --- Structured breakdowns ---
  factor_breakdown: Record<string, unknown> | null;  // score component breakdown
  compute_meta: Record<string, unknown> | null;      // versioning, data freshness info

  // --- Tenant ---
  client_id: string;
  tenant_id: string | null;
  computed_at: string;   // ISO timestamptz
  created_at: string;
}

/**
 * OpportunitySnapshot
 * One time-series record per topic per scan run.
 * Maps to: opportunity_snapshots table
 * Without this table, no velocity/acceleration/stability is possible.
 */
export interface OpportunitySnapshot {
  id: string;
  topic_id: string | null;
  topic_name: string;
  category: string | null;
  search_volume: number | null;
  virality_score: number | null;
  trigger_intensity: number | null;
  emotional_trigger: string | null;
  secondary_trigger: string | null;
  momentum: string | null;           // momentum label at capture time
  confidence: number | null;
  opportunity_score: number | null;  // raw opportunity_score at capture time
  source: string | null;             // e.g. 'generate-farsight'
  source_run_id: string | null;
  captured_at: string;               // ISO timestamptz
}

/**
 * OpportunityFeatures
 * Deterministic derived features computed from snapshot history.
 * Maps to: opportunity_features table
 * Computed by: compute-opportunity-features edge function (Stage 3).
 * RULE: No Claude API calls in this layer. Math only.
 */
export interface OpportunityFeatures {
  id: string;
  topic_id: string | null;
  topic_name: string;
  velocity_6h: number | null;         // (current - prev_6h) / 6
  velocity_24h: number | null;        // (current - prev_24h) / 24
  acceleration_24h: number | null;    // velocity_now - velocity_previous
  stability_score: number | null;     // inverse of variance across last N snapshots
  trajectory_state: TrajectoryState | null;
  crowding_score: number | null;      // composite crowding pressure 0–100
  crowding_risk_band: CrowdingRiskBand | null;
  seasonality_score: number | null;   // 0–100
  recurrence_type: RecurrenceType | null;
  computed_at: string;
}

/**
 * OpportunityPrediction
 * Forecast output from the deterministic prediction engine.
 * Maps to: opportunity_predictions table
 * Computed by: generate-opportunity-predictions-v2 edge function (Stage 4).
 * RULE: No Claude API calls in this layer. Structured scoring only.
 */
export interface OpportunityPrediction {
  id: string;
  topic_id: string | null;
  topic_name: string;
  virality_probability: number | null;   // 0–1
  predicted_peak_start: string | null;   // ISO timestamptz
  predicted_peak_end: string | null;
  time_to_peak_hours: number | null;
  window_duration_hours: number | null;
  crowding_risk: CrowdingRiskBand | null;
  creator_fit_score: number | null;      // 0–100
  estimated_value_low: number | null;    // ENGINE SCORE UNITS (0–1000), NOT dollars
  estimated_value_high: number | null;   // ENGINE SCORE UNITS (0–1000), NOT dollars
  confidence_score: number | null;       // 0–100 model certainty
  model_version: string | null;
  created_at: string;
}


// =============================================================================
// SESSION CONTEXT TYPES
// =============================================================================

/**
 * SessionContextPacket
 * Assembled context for session start — replaces manual file uploads.
 * Maps to: ns_session_context_packets table
 * Produced by: retrieve-context-packet edge function (Stage 9).
 *
 * When this is live, Claude fetches this at session open instead of
 * receiving 50-page handoff documents.
 */
export interface SessionContextPacket {
  id: string;
  objective: string | null;
  session_id: string | null;
  project: string;                          // 'farsight' | 'neuralsynch'
  subsystem: string | null;                 // e.g. 'mission-control' | 'predict'

  // Structured knowledge sections
  canonical_contracts: Record<string, unknown>;    // locked architectural decisions
  relevant_decisions: SessionDecision[];            // decisions made in recent sessions
  relevant_patterns: SessionPattern[];              // recurring patterns / solutions
  relevant_bugs: SessionBug[];                      // known bugs and their fixes
  related_files: RelatedFile[];                     // active file versions
  constraints: string[];                            // hard rules — never violate
  do_not_repeat: string[];                          // mistakes / anti-patterns to avoid
  active_versions: Record<string, string>;          // component → version map
  next_step: string | null;                         // where to start this session

  client_id: string;
  tenant_id: string | null;
  created_at: string;
}

/**
 * SessionWriteback
 * Session close capture — every serious session stores one of these.
 * Maps to: ns_session_writebacks table
 * Written by: write-session-back edge function (Stage 10).
 *
 * Feeds ns_memory_records → embeddings → future session context packets.
 * This is the compounding intelligence loop.
 */
export interface SessionWriteback {
  id?: string;                    // assigned by DB
  session_id: string;             // e.g. 'S128'
  session_number: number | null;
  objective: string | null;

  // What happened
  outcome_summary: string | null;
  decisions_made: SessionDecision[];
  bugs_found: SessionBug[];
  changes_made: SessionChange[];
  files_touched: RelatedFile[];
  next_steps: string[];
  risks: string[];

  // Full handoff for the next session (markdown)
  markdown_handoff: string | null;

  client_id: string;
  tenant_id: string | null;
  created_at?: string;
}


// =============================================================================
// BLAZE ADVISORY TYPES
// =============================================================================

/**
 * BlazeAdvisoryInput
 * What goes into Blaze advisory calls.
 * Blaze ONLY advises from real intelligence-layer data — never from UI math.
 * RULE: No business logic in the Claude prompt. Claude interprets, code computes.
 */
export interface BlazeAdvisoryInput {
  // Core intelligence (from OpportunityIntelligence)
  opportunity_id: string;
  topic_name: string;
  opportunity_strength: number | null;
  realization_probability: number | null;
  timing_urgency_score: number | null;
  competition_score: number | null;
  brandability_score: number | null;
  primary_upside_driver: string | null;
  primary_risk_factor: string | null;

  // Timing (from OpportunityPrediction / features)
  trajectory_state: TrajectoryState | null;
  time_to_peak_hours: number | null;
  window_duration_hours: number | null;
  crowding_risk: CrowdingRiskBand | null;

  // Creator context (personalization layer)
  creator_fit_score: number | null;
  recommended_format: string | null;
  recommended_hook: string | null;
  recommended_window: string | null;

  // Blaze explanation seed (4-tier resolver output)
  blaze_explanation_summary: string | null;

  // Advisory mode
  advisory_mode: BlazeAdvisoryMode;

  // Optional context packet (from Session Context Engine)
  context_packet?: Partial<SessionContextPacket>;
}

/**
 * BlazeAdvisoryOutput
 * What Blaze returns from advisory calls.
 * Structured JSON — never free-form from Claude.
 */
export interface BlazeAdvisoryOutput {
  summary: string;                  // 1–2 sentence opportunity summary
  strongest_case: string;           // why this is a strong opportunity
  main_risk: string;                // primary risk or concern
  recommended_next_action: string;  // concrete immediate next step
  monetization_angle: string;       // specific monetization path
  execution_guidance: string;       // how to execute well
  sales_talking_points: string[];   // 2–3 creator-facing selling points
  urgency_statement: string;        // e.g. 'Act within 18 hours before saturation'
}


// =============================================================================
// MISSION CONTROL / COMMAND CENTER TYPES
// =============================================================================

/**
 * CommandCenterPlayCard
 * Display model for play cards in the Mission Control queue.
 * Maps to: ns_tracked_plays table (display fields)
 * Denormalized at save time for fast rendering — source of truth is ns_opportunity_intelligence.
 */
export interface CommandCenterPlayCard {
  id: string;                           // ns_tracked_plays.id
  opportunity_id: string;
  intelligence_id: string | null;       // intelligence snapshot at save time
  topic_name: string;
  status: TrackedPlayStatus;
  priority_score: number | null;        // 0–100 for queue ordering
  opportunity_strength: number | null;
  projected_reach_label: string | null; // e.g. '50K–200K'
  modeled_upside_label: string | null;  // e.g. 'High Upside'
  primary_upside_driver: string | null;
  primary_risk_factor: string | null;
  recommended_next_move: string | null;
  linked_brief_id: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * CommandCenterPlayDetail
 * Full play detail model for the Mission Control expanded view.
 * Composed from: CommandCenterPlayCard + OpportunityIntelligence + linked Blaze state.
 */
export interface CommandCenterPlayDetail extends CommandCenterPlayCard {
  // Full intelligence record (fetched on expand)
  intelligence: OpportunityIntelligence | null;

  // Linked Blaze conversation state
  linked_blaze_state: BlazeConversationState | null;

  // Linked Create Studio brief (if generated)
  linked_brief: CreateStudioBrief | null;
}


// =============================================================================
// CREATE STUDIO TYPES
// =============================================================================

/**
 * CreateStudioBrief
 * Execution brief handed to Create Studio from a tracked play.
 * Maps to: ns_create_briefs table
 * Generated by: generate-create-brief edge function.
 * RULE: Create Studio executes from intelligence payloads, not independent scoring.
 */
export interface CreateStudioBrief {
  id: string;
  tracked_play_id: string;
  intelligence_id: string | null;
  client_id: string;
  tenant_id: string | null;

  // Creative direction
  audience_angle: string | null;            // who this content is for
  content_goal: string | null;              // what it should achieve
  hook_options: string[];                   // 2–3 opening hook options
  title_options: string[];                  // 2–3 title options

  // Format guidance
  format_recommendation: string | null;     // e.g. 'short-form video'
  length_recommendation: string | null;     // e.g. '45–60 seconds'

  // Execution structure
  beat_outline: ContentBeat[];              // ordered content beats
  monetization_angle: string | null;        // specific path to revenue
  cta_direction: string | null;             // call-to-action guidance
  asset_suggestions: string[];              // visual / b-roll suggestions
  execution_notes: string | null;           // additional production guidance

  model_version: string | null;
  created_at: string;
}


// =============================================================================
// SUPPORTING TYPES (shared across multiple interfaces)
// =============================================================================

/** Trajectory state of an opportunity based on velocity/acceleration */
export type TrajectoryState =
  | 'emerging'
  | 'accelerating'
  | 'peaking'
  | 'plateauing'
  | 'decaying'
  | 'volatile'
  | 'steady';

/** Crowding risk level — how saturated the opportunity space is */
export type CrowdingRiskBand = 'low' | 'medium' | 'high' | 'severe';

/** Topic recurrence classification */
export type RecurrenceType = 'recurring' | 'seasonal' | 'one-time' | 'unknown';

/** Tracked play lifecycle status */
export type TrackedPlayStatus =
  | 'saved'
  | 'evaluating'
  | 'scripting'
  | 'producing'
  | 'published'
  | 'monetizing'
  | 'archived';

/** Blaze advisory mode — controls the framing of Blaze's response */
export type BlazeAdvisoryMode =
  | 'evaluate'   // assess the opportunity
  | 'sell'       // persuade creator to act
  | 'optimize'   // improve the execution plan
  | 'compare'    // compare against alternatives
  | 'execution'; // guide through production

/** One decision captured in a session */
export interface SessionDecision {
  decision: string;          // what was decided
  rationale: string | null;  // why
  locked: boolean;           // true = do not revisit
  session_id: string | null;
}

/** One pattern captured in a session */
export interface SessionPattern {
  title: string;
  description: string;
  applies_to: string[];      // e.g. ['edge-functions', 'bolt']
  session_id: string | null;
}

/** One bug captured in a session */
export interface SessionBug {
  description: string;
  root_cause: string | null;
  fix_applied: string | null;
  files_affected: string[];
  session_id: string | null;
}

/** A file tracked in a session */
export interface RelatedFile {
  path: string;              // e.g. 'src/features/mission-control-v4/MissionControlStage.tsx'
  description: string | null;
  version: string | null;
  last_modified_session: string | null;
}

/** A session change record */
export interface SessionChange {
  what: string;              // what was changed
  where: string;             // which file or system
  why: string | null;        // reason for change
}

/** A content beat in a Create Studio brief */
export interface ContentBeat {
  index: number;
  beat_type: string;         // e.g. 'hook' | 'context' | 'proof' | 'cta'
  description: string;       // what happens in this beat
  duration_seconds: number | null;
}

/** Blaze conversation state stored on a tracked play */
export interface BlazeConversationState {
  last_advisory_mode: BlazeAdvisoryMode | null;
  last_response: BlazeAdvisoryOutput | null;
  conversation_history: Array<{ role: 'user' | 'assistant'; content: string }>;
  updated_at: string;
}

/**
 * MissionPacket
 * The locked contract passed from Mission Control to Create Studio.
 * Source of truth: workflowTypes.ts (already live in codebase).
 * Repeated here for cross-system reference only — do not redefine in workflowTypes.ts.
 */
export interface MissionPacket {
  topic: string;
  summary: string;
  angle: string;
  platform: string;
  idealLength: string;
  monetizationPath: string;
  visualStyle: string;
  urgency: number;       // 0–100
  readiness: number;     // 0–100
  hooks: string[];
  warnings: string[];
}


// =============================================================================
// FEED / API RESPONSE TYPES
// =============================================================================

/**
 * PredictFeedItem
 * Shape of one row from farsight_predict_feed_v2 view.
 * Used by the Predict page and Mission Control opportunity list.
 * All v2 fields may be populated (if computed) or fallback values (if not yet computed).
 */
export interface PredictFeedItem {
  id: string;
  topic_name: string;
  virality_score: number | null;
  momentum: string | null;
  category: string | null;
  emotional_trigger: string | null;

  // v2 computed (or fallback) fields
  trajectory_state: TrajectoryState;
  time_to_peak_hours: number;
  window_duration_hours: number;
  crowding_risk_score: number;
  crowding_risk_band: CrowdingRiskBand;
  prediction_confidence_score: number;
  estimated_value_low: number;         // ENGINE SCORE UNITS, not dollars
  estimated_value_high: number;        // ENGINE SCORE UNITS, not dollars
  monetization_type: string;
  opportunity_score_v2: number;

  // Narrative fields (may be from Claude or fallback)
  why_now: string;
  recommended_hook: string;
  recommended_format_v2: string;
  blaze_spoken_summary_v2: string;

  // Optional enrichments (null until computed)
  opportunity_summary: string | null;
  risk_factors: string | null;
  creator_fit_score: number | null;
  search_velocity_6h: number | null;
  virality_velocity_6h: number | null;

  v2_last_computed_at: string | null;
  v2_last_analyzed_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * IntelligenceApiResponse
 * Standard wrapper for all intelligence edge function responses.
 */
export interface IntelligenceApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  meta: {
    computed_at: string;
    model_version: string;
    client_id: string;
  } | null;
}

// =============================================================================
// END OF INTELLIGENCE.TS
// S128 Stage 2 complete.
// Next: Stage 3+ = Edge functions (future sessions)
// =============================================================================
