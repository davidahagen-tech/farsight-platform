import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Flame, TrendingUp, Clock, ChevronRight, ArrowLeft, Zap, Crown, Mic, DollarSign, Check, Loader2, Wand2, Copy, CreditCard, AlertTriangle, Timer, BarChart2, ListVideo, Volume2, VolumeX } from 'lucide-react';
import EarningsDashboard from './EarningsDashboard';
import CreditTopUp from '../components/CreditTopUp';

interface Topic {
  id: string; topic_name: string; virality_score: number; category: string; why_trending: string;
  trajectory: string; trend_age_hours: number; momentum: string; suggested_prompt: string;
  hashtags: string[]; emotional_trigger?: string; velocity_score?: number; creator_density?: number;
}
interface VieInterpretation { overall: string; dimensions: { label: string; score: number; insight: string }[]; opportunity: string; }
interface FalModel {
  id: string; endpoint_id: string; display_name: string; description: string; tier: string;
  quality_score: number; has_audio: boolean; price_per_second: number | null; price_per_video: number | null;
  best_for: string; is_active: boolean;
}
interface GeneratedPrompt { prompt: string; negative_prompt: string; duration_seconds: number; aspect_ratio: string; director_note: string; }
interface BlazeMessage { text: string; delay: number; }

type Stage = 'welcome' | 'intake' | 'select-topic' | 'vie-score' | 'select-model' | 'prompt-questions' | 'generating' | 'content-package';
type BlazeMode = 'mission' | 'brief' | 'debrief';
type PlatformTab = 'tiktok' | 'reels' | 'shorts';

const CATEGORIES = ['All', 'Entertainment', 'Sports', 'Business', 'Gaming', 'Politics', 'Culture', 'Health', 'Other'];
const TIER_CONFIG = {
  economy: { label: 'Economy', color: '#22d3ee', bg: 'rgba(34,211,238,0.05)', border: 'rgba(34,211,238,0.2)', description: 'Fast generation, great for testing concepts', icon: '⚡' },
  pro: { label: 'Pro', color: '#a855f7', bg: 'rgba(168,85,247,0.05)', border: 'rgba(168,85,247,0.2)', description: 'Cinematic quality, ideal for published content', icon: '🎬' },
  supreme: { label: 'Supreme', color: '#f59e0b', bg: 'rgba(245,158,11,0.05)', border: 'rgba(245,158,11,0.2)', description: 'World-class quality with native audio — maximum virality', icon: '👑' },
};
const VISUAL_STYLES = ['Cinematic & dramatic', 'Raw & authentic', 'Funny & exaggerated', 'Fast-cut & energetic', 'Emotional & heartfelt', 'Satirical & deadpan'];
const CONTENT_ANGLES = ['POV — first person experience', 'Reaction & commentary', 'Storytelling & narrative', 'Tutorial & how-to', 'Opinion & hot take', 'Compilation & montage'];
const SUPABASE_URL = 'https://rgwqwhhhsopxfnlzlaer.supabase.co';
const MODEL_CREDIT_COSTS: Record<string, number> = { 'wan-2.5': 3, 'vidu-q3': 2.5, 'kling-2.5-turbo': 4, 'kling-3.0-pro': 9, 'hailuo-2.3-pro': 9.5, 'pixverse-v5.5': 8, 'veo-3.1': 23, 'sora-2-pro': 24.5 };
const TIER_CREDIT_FALLBACK: Record<string, number> = { economy: 3, pro: 9, supreme: 23 };
const STAGE_ORDER: Stage[] = ['select-topic', 'vie-score', 'select-model', 'prompt-questions', 'generating', 'content-package'];
const STAGE_LABELS: Record<Stage, string> = { welcome: 'Welcome', intake: 'Profile', 'select-topic': 'Pick Trend', 'vie-score': 'VIE Score', 'select-model': 'Model', 'prompt-questions': '3 Questions', generating: 'Generating', 'content-package': 'Launch Kit' };

function getCreditCostPerSecond(model: FalModel): number {
  const key = model.endpoint_id?.toLowerCase().replace(/[^a-z0-9.-]/g, '-') || '';
  return MODEL_CREDIT_COSTS[key] || TIER_CREDIT_FALLBACK[model.tier] || 3;
}
function calcCreditCost(model: FalModel, durationSeconds: number, hasAudio: boolean): number {
  const base = Math.round(getCreditCostPerSecond(model) * durationSeconds);
  return hasAudio ? base * 2 : base;
}

export default function CreatePage() {
  const { user } = useAuth();
  const navigate = (path: string) => { window.history.pushState({}, '', path); window.dispatchEvent(new PopStateEvent('popstate')); };

  const [stage, setStage] = useState<Stage>('select-topic');
  const [activeTab, setActiveTab] = useState<'create' | 'earnings'>('create');
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [vieInterpretation, setVieInterpretation] = useState<VieInterpretation | null>(null);
  const [vieLoading, setVieLoading] = useState(false);
  const [models, setModels] = useState<FalModel[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [selectedModel, setSelectedModel] = useState<FalModel | null>(null);
  const [contentAngle, setContentAngle] = useState('');
  const [visualStyle, setVisualStyle] = useState('');
  const [openingHook, setOpeningHook] = useState('');
  const [selectedDuration, setSelectedDuration] = useState<number>(8);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<GeneratedPrompt | null>(null);
  const [promptLoading, setPromptLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [blazeMessages, setBlazeMessages] = useState<string[]>([]);
  const [blazeMode, setBlazeMode] = useState<BlazeMode>('mission');
  const [generationComplete, setGenerationComplete] = useState(false);
  const [statusUrl, setStatusUrl] = useState<string | null>(null);
  const [responseUrl, setResponseUrl] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const blazeTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [contentPackage, setContentPackage] = useState<any>(null);
  const [contentPackageLoading, setContentPackageLoading] = useState(false);
  const [copiedCard, setCopiedCard] = useState<string | null>(null);
  const [userTier, setUserTier] = useState<string | null>(null);
  const [generationStillProcessing, setGenerationStillProcessing] = useState(false);
  const [creditBalance, setCreditBalance] = useState<number | null>(null);
  const [creditTier, setCreditTier] = useState<string>('free_trial');
  const [insufficientCredits, setInsufficientCredits] = useState(false);
  const [creditCostForGeneration, setCreditCostForGeneration] = useState<number | null>(null);
  const [aiOptions, setAiOptions] = useState<{ angles: {label: string; matchPct: number; reason: string}[]; styles: {label: string; matchPct: number; reason: string}[]; hooks: {label: string; matchPct: number; reason: string}[]; } | null>(null);
  const [aiOptionsLoading, setAiOptionsLoading] = useState(false);
  const [anglePushback, setAnglePushback] = useState('');
  const [stylePushback, setStylePushback] = useState('');
  const [showAnglePushback, setShowAnglePushback] = useState(false);
  const [showStylePushback, setShowStylePushback] = useState(false);
  const [showHookPushback, setShowHookPushback] = useState(false);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false);
  const [intakeStep, setIntakeStep] = useState(0);
  const [intakeAnswers, setIntakeAnswers] = useState({ niche: '', platform: '', audienceSize: '', avgViews: '', creatorVoice: '' });
  const [intakeSaving, setIntakeSaving] = useState(false);
  const [creatorMemory, setCreatorMemory] = useState<{
    content_niche: string | null; trigger_performance: Record<string, { avg_views: number; avg_earnings: number; count: number }> | null;
    avg_views_30d: number | null; best_performing_trigger: string | null; creator_voice: string | null;
    session_count: number | null; last_topic: string | null; last_vie_score: number | null; primary_platform: string | null;
  } | null>(null);
  const [sessionMatchScore, setSessionMatchScore] = useState<number | null>(null);
  const [showSeriesMode, setShowSeriesMode] = useState(false);
  const [activePlatformTab, setActivePlatformTab] = useState<PlatformTab>('tiktok');
  const [showGenerateConfirm, setShowGenerateConfirm] = useState(false);
  const [nextTopic, setNextTopic] = useState<Topic | null>(null);

  const getAuthHeader = () => ({ 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY ?? import.meta.env.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' });
  const getEstimatedDuration = (tier: string) => tier === 'supreme' ? 90 : tier === 'pro' ? 60 : 40;
  const getScoreColor = (score: number) => score >= 9 ? '#ef4444' : score >= 7 ? '#f97316' : '#eab308';
  const getEarningOpportunity = (vieScore: number): string => {
    if (vieScore >= 9) return '$28,000–$47,000'; if (vieScore >= 8) return '$14,000–$28,000';
    if (vieScore >= 7) return '$6,000–$14,000'; if (vieScore >= 6) return '$2,000–$6,000';
    return '$500–$2,000';
  };

  const getDurationRecommendation = (topic: Topic, platform: string | null): { min: number; max: number; ideal: number; rationale: string } => {
    const trigger = (topic.emotional_trigger || '').toLowerCase(); const p = (platform || 'tiktok').toLowerCase();
    let min = 15, max = 60, ideal = 30; let rationale = 'Standard short-form duration for broad platform reach.';
    if (trigger.includes('curiosity') || trigger.includes('mystery')) { min = 45; max = 75; ideal = 60; rationale = 'Curiosity content needs build-up — 45–75s lets the reveal land.'; }
    else if (trigger.includes('humor') || trigger.includes('comedy') || trigger.includes('funny')) { min = 15; max = 45; ideal = 30; rationale = 'Comedy works best short — hook fast, land the punchline under 45s.'; }
    else if (trigger.includes('outrage') || trigger.includes('controversy') || trigger.includes('anger')) { min = 60; max = 90; ideal = 75; rationale = 'Outrage content needs context — 60–90s builds the emotional arc.'; }
    else if (trigger.includes('fear') || trigger.includes('awe') || trigger.includes('shock')) { min = 30; max = 60; ideal = 45; rationale = 'Fear/awe content works best at 30–60s — intense, immediate, no filler.'; }
    else if (trigger.includes('inspiration') || trigger.includes('nostalgia') || trigger.includes('emotion')) { min = 45; max = 75; ideal = 60; rationale = 'Emotional content rewards patience — give the story room to breathe.'; }
    else if (trigger.includes('breaking') || trigger.includes('news') || trigger.includes('urgent')) { min = 15; max = 30; ideal = 20; rationale = 'Breaking news: be first and fast. Under 30s for maximum early reach.'; }
    if (p.includes('youtube')) { min = Math.max(min, 60); max = Math.max(max, 120); ideal = Math.max(ideal, 90); rationale += ' YouTube rewards longer content.'; }
    else if (p.includes('instagram') || p.includes('reels')) { max = Math.min(max, 60); ideal = Math.min(ideal, 45); }
    return { min, max, ideal, rationale };
  };

  const getAspectRatioRec = (platform: string | null): { ratio: string; label: string } => {
    const p = (platform || '').toLowerCase();
    if (p.includes('youtube')) return { ratio: '16:9', label: 'Landscape (YouTube)' };
    return { ratio: '9:16', label: 'Vertical (TikTok / Reels / Shorts)' };
  };

  const getDurationPresetsForTier = (tier: string): number[] => {
    if (tier === 'supreme') return [5, 8, 15, 20, 25];
    if (tier === 'pro') return [5, 8, 15, 30];
    return [5, 8, 15];
  };

  const calcLaunchProbability = (topic: Topic, model: FalModel, matchScore: number | null): { score: number; label: string; color: string; icon: string } => {
    const vieContrib = (topic.virality_score / 10) * 30; const modelContrib = (model.quality_score / 100) * 20;
    const traj = (topic.trajectory || '').toLowerCase(); const mom = (topic.momentum || '').toLowerCase();
    const trajScore = (traj.includes('peak') || mom.includes('explod')) ? 1.0 : (traj.includes('rising') || mom.includes('rising')) ? 0.8 : 0.5;
    const trajContrib = trajScore * 20; const matchContrib = matchScore !== null ? (matchScore / 100) * 20 : 10;
    const velContrib = ((topic.velocity_score ?? 0) > 6) ? 10 : (topic.velocity_score ?? 0) > 3 ? 5 : 2;
    const raw = Math.min(98, Math.round(vieContrib + modelContrib + trajContrib + matchContrib + velContrib));
    if (raw >= 85) return { score: raw, label: 'Viral Probability: High', color: '#22d3ee', icon: '🔥' };
    if (raw >= 70) return { score: raw, label: 'Strong Launch', color: '#a855f7', icon: '✅' };
    if (raw >= 55) return { score: raw, label: 'Good Momentum', color: '#f59e0b', icon: '📈' };
    return { score: raw, label: 'Building', color: '#9ca3af', icon: '→' };
  };

  const getVieFactorBreakdown = (topic: Topic, angle: string, style: string, hook: string): { label: string; covered: boolean; reason: string }[] => {
    const a = angle.toLowerCase(); const s = style.toLowerCase(); const h = hook.toLowerCase();
    const trigger = (topic.emotional_trigger || '').toLowerCase();
    return [
      { label: 'Emotional Charge', covered: trigger.length > 0 || a.includes('pov') || a.includes('reaction') || a.includes('opinion') || h.length > 20, reason: trigger.length > 0 ? `${topic.emotional_trigger} trigger selected — high emotional resonance built in.` : 'Strong hook activates viewer emotion immediately.' },
      { label: 'Audience Size', covered: a.includes('compilation') || a.includes('storytelling') || s.includes('cinematic') || s.includes('energetic'), reason: 'Your angle and style maximize cross-platform audience appeal.' },
      { label: 'Content Gap', covered: a.includes('pov') || a.includes('opinion') || a.includes('hot take') || a.includes('tutorial'), reason: 'Unique perspective angles exploit the current gap in creator supply.' },
      { label: 'Timing Window', covered: topic.virality_score >= 7 || (topic.velocity_score ?? 0) > 5, reason: topic.virality_score >= 7 ? `VIE ${topic.virality_score}/10 — trend window is open now.` : 'Trend is in active deployment window.' },
      { label: 'Comedy Potential', covered: s.includes('funny') || s.includes('exaggerated') || s.includes('satirical') || a.includes('hot take'), reason: 'Visual style or angle incorporates comedic/satirical elements for shareability.' },
      { label: 'Platform Fit', covered: s.includes('fast-cut') || s.includes('energetic') || s.includes('raw') || s.includes('cinematic'), reason: 'Visual style is optimized for short-form algorithm pickup.' },
    ];
  };

  const getSeriesSuggestions = (topic: Topic, angle: string): { title: string; description: string; angle: string }[] => {
    const trigger = topic.emotional_trigger || 'curiosity'; const cat = topic.category || 'General'; const name = topic.topic_name;
    return [
      { title: `Video 2: The Other Side of ${name}`, description: `Counter-narrative angle — what mainstream coverage is missing. Builds on your first video's reach.`, angle: 'Opinion & hot take' },
      { title: `Video 3: What Happens Next — ${cat} Deep Dive`, description: `Follow-up analysis as the story evolves. Your audience is primed, the algorithm recognizes your authority.`, angle: 'Storytelling & narrative' },
      { title: `Video 4: What This Means for ${trigger.charAt(0).toUpperCase() + trigger.slice(1)} Creators`, description: `Niche-specific angle connecting the trend to your audience's direct interests. Retention gold.`, angle: 'Tutorial & how-to' },
    ];
  };

  // S79 Task 1 — Platform-specific launch strategy (client-side)
  const getPlatformPackage = (platform: PlatformTab, topic: Topic, captionA: string, captionB: string): {
    posting: string; hashtags: string; firstComment: string; tip: string;
  } => {
    const name = topic.topic_name;
    const cat = (topic.category || '').toLowerCase();
    const tag = name.replace(/\s+/g, '');
    const traj = (topic.trajectory || '').toLowerCase();
    const urgency = traj.includes('peak') ? 'Post immediately — peak window.' : traj.includes('rising') ? 'Post within 12 hours.' : 'Post within 24 hours.';

    if (platform === 'tiktok') {
      return {
        posting: `Best times: 7–9 AM or 7–10 PM local time.\n${urgency}\nFor For You Page pickup: post, then re-open the app and watch your own video to completion twice.`,
        hashtags: `🔥 Trending: #${tag} #viral #fyp\n🎯 Niche: #${cat} #creator\n🌍 Broad: #foryou #foryoupage #trending`,
        firstComment: `What's your take on ${name}? Drop it below 👇`,
        tip: 'TikTok rewards first movers. Every hour you wait, competitors take your reach.',
      };
    } else if (platform === 'reels') {
      return {
        posting: `Best times: 9–11 AM or 8–10 PM local time.\n${urgency}\nShare to your Story immediately after posting for 2× algorithm signal.`,
        hashtags: `#${tag} #reels #reelsvirals\n#${cat}reels #explore #instareels\n#viral #trending #newpost`,
        firstComment: `Save this if you needed to see it 🔖`,
        tip: 'Instagram saves count more than likes. Write your caption to drive saves, not just views.',
      };
    } else {
      return {
        posting: `Best times: 12–3 PM or 7–9 PM local time.\n${urgency}\nYouTube Shorts get search traffic — add this to a Shorts playlist after posting.`,
        hashtags: `#Shorts #${tag} #${cat}\n#YouTubeShorts #viral #trending`,
        firstComment: `Subscribe for more ${cat} content like this 🔔`,
        tip: 'Shorts with a strong retention curve (watch to completion) get pushed to long-form recommendations.',
      };
    }
  };

  // S79 Task 2 — Caption C: Brand/Agency format (client-side)
  const generateCaptionC = (topic: Topic, angle: string): string => {
    const name = topic.topic_name.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    const cat = topic.category || 'trending';
    const angleClean = angle ? angle.replace(/[—–]/g, '-').split('-')[0].trim() : 'analysis';
    return `${name} is generating significant ${cat.toLowerCase()} conversation right now.\n\nOur ${angleClean.toLowerCase()} of this trend and what it means for the space.\n\nFollow for more timely ${cat.toLowerCase()} insights.`;
  };

  // S78 Task 1 — Personalized Blaze Script
  const getBlazeScript = (topic: Topic, model: FalModel): BlazeMessage[] => {
    const mem = creatorMemory;
    const platform = (mem?.primary_platform || 'tiktok').toLowerCase();
    const niche = mem?.content_niche || null;
    const voice = (mem?.creator_voice || '').toLowerCase();
    const avgViews = mem?.avg_views_30d || null;
    const isReturning = (mem?.session_count || 0) > 1;
    const traj = (topic.trajectory || '').toLowerCase();
    const isPeaking = traj.includes('peak'); const isRising = traj.includes('rising') || traj.includes('up');
    const deployWindow = isPeaking ? '6-12 hours' : isRising ? '12-24 hours' : '24-48 hours';
    const urgency = isPeaking ? 'This trend is peaking — post the moment your video is ready.' : isRising ? 'This trend is rising fast — every hour matters.' : 'This trend has a solid window — optimize before posting.';

    const opener = voice.includes('educat')
      ? `Your ${model.display_name} video is generating. As an educator, your authority on ${topic.topic_name} is your biggest advantage — viewers trust analysis from established creators far more than reactors right now.`
      : voice.includes('entertain')
      ? `Your ${model.display_name} video is generating. Entertainers who move first on trends like this compound their following fastest — your audience expects you to be ahead of the curve.`
      : voice.includes('opinion') || voice.includes('opinion-maker')
      ? `Your ${model.display_name} video is generating. Opinion-makers own trend cycles — a strong take on ${topic.topic_name} will drive 3× more shares than any other content format right now.`
      : `Your ${model.display_name} video is generating now. While we wait — let's make sure it goes viral the moment it's ready.`;

    const timingMsg = avgViews
      ? `${topic.topic_name} has a ${deployWindow} deployment window. ${urgency} Creators at your view level who post in the first ${isPeaking ? '6' : '12'} hours typically see 3–8× their baseline on trending content.`
      : `${topic.topic_name} has a ${deployWindow} deployment window. ${urgency} Post between 7-9 AM or 7-10 PM local time for maximum algorithm pickup.`;

    const platformMsg = platform.includes('youtube')
      ? `For ${niche ? niche + ' content' : 'this topic'}, upload to YouTube Shorts first with a strong thumbnail — then cross-post to TikTok within 2 hours. YouTube rewards early momentum with search visibility that compounds for weeks.`
      : platform.includes('instagram') || platform.includes('reels')
      ? `For ${niche ? niche + ' content' : 'this topic'}, post to Reels first — Instagram's algorithm is rewarding first movers on trending topics harder than ever. Then TikTok within 2 hours, Shorts third.`
      : niche
      ? `For ${niche} creators, ${topic.topic_name} is a rare crossover opportunity — your existing audience will engage immediately while new viewers discover you through the trend algorithm. Post TikTok first, Reels within 2 hours.`
      : `For this content type, prioritize TikTok first — post there, then cross-post to Reels within 2 hours. Shorts third. TikTok's algorithm rewards first movers on trending topics faster than any other platform right now.`;

    const captionMsg = isReturning
      ? `Caption strategy: open with a pattern-break from your recent content — your audience has seen your style, so surprise them. Lead with something unexpected. Then 3 hashtag groups — one trending (#${(topic.hashtags?.[0] || topic.category || 'viral').replace(/\s/g, '')}), one from your niche${niche ? ` (#${niche.replace(/\s+/g, '').toLowerCase().substring(0, 20)})` : ''}, one broad. Test two caption variants in your first 30 minutes.`
      : `Caption strategy: open with a question or bold statement that forces a reaction. Example: "Nobody talks about this part of ${topic.topic_name}..." Then 3 hashtag groups — one trending (#${(topic.hashtags?.[0] || topic.category || 'viral').replace(/\s/g, '')}), one niche, one broad. Test two captions in your first 30 minutes.`;

    return [
      { text: opener, delay: 2000 },
      { text: timingMsg, delay: 18000 },
      { text: platformMsg, delay: 42000 },
      { text: captionMsg, delay: 68000 },
    ];
  };

  const getBlazeBrief = (): string => {
    if (!selectedTopic || !selectedModel) return '';
    const platform = creatorMemory?.primary_platform || 'TikTok';
    const traj = (selectedTopic.trajectory || '').toLowerCase();
    const deployWindow = traj.includes('peak') ? '6–12h' : traj.includes('rising') ? '12–24h' : '24–48h';
    const postOrder = platform.toLowerCase().includes('youtube') ? 'YouTube Shorts → TikTok → Reels' : platform.toLowerCase().includes('instagram') ? 'Reels → TikTok → Shorts' : 'TikTok → Reels → Shorts';
    const tierLabel = selectedModel.tier === 'supreme' ? 'Supreme' : selectedModel.tier === 'pro' ? 'Pro' : 'Economy';
    return `${selectedTopic.topic_name.toUpperCase()} · VIE ${selectedTopic.virality_score} · ${deployWindow} window · ${tierLabel}\n\n▸ Post order: ${postOrder}\n▸ Best times: 7–9 AM or 7–10 PM local\n▸ Caption: Lead with shock/question hook. 3 hashtag groups.\n▸ First 30 min: Test 2 caption variants. Track saves over likes.\n▸ Cross-post within 2 hours for algorithm credit.`;
  };

  const getBlazeDebrief = (): string => {
    if (!selectedTopic || !selectedModel) return '';
    const niche = creatorMemory?.content_niche || 'your space';
    const voice = creatorMemory?.creator_voice || null;
    const voiceStr = voice ? `As a ${voice.toLowerCase()},` : 'Based on your choices,';
    const hookPreview = openingHook ? `"${openingHook.substring(0, 55)}${openingHook.length > 55 ? '...' : ''}"` : 'your hook';
    const tierDetail = selectedModel.tier === 'supreme' ? 'Supreme-tier render — maximum quality output.' : selectedModel.tier === 'pro' ? 'Pro-tier render — cinematic quality for published content.' : 'Economy-tier render — fast concept test.';
    const angleDisplay = contentAngle || 'your chosen angle';
    const styleDisplay = visualStyle || 'your visual style';
    return `${voiceStr} your ${angleDisplay.toLowerCase()} approach to ${selectedTopic.topic_name} targets the ${selectedTopic.emotional_trigger || selectedTopic.category} audience at peak momentum.\n\n${tierDetail} ${selectedModel.display_name} · ${selectedDuration}s · ${getAspectRatioRec(creatorMemory?.primary_platform || null).ratio}\n\n${hookPreview} + ${styleDisplay.toLowerCase()} aesthetic = engineered scroll-stop in ${niche}.\n\nDeployment is everything now. Post the moment this is ready.`;
  };

  const fetchCreditBalance = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) return;
    if (!user) return;
    try { const { data, error } = await supabase.from('credit_balance').select('balance, tier').eq('user_id', user.id).single(); if (!error && data) { setCreditBalance(data.balance); setCreditTier(data.tier); } }
    catch (err) { console.error('[CreatePage] credit balance fetch error:', err); }
  };

  const saveIntake = async () => {
    if (!user) return; setIntakeSaving(true);
    const platformKeywords = ['tiktok', 'youtube', 'instagram', 'reels', 'shorts', 'linkedin'];
    const detectedPlatform = platformKeywords.find(p => intakeAnswers.platform.toLowerCase().includes(p)) || intakeAnswers.platform;
    await supabase.from('blaze_memory').upsert({ user_id: user.id, content_niche: intakeAnswers.niche, primary_platform: detectedPlatform, audience_size: parseInt(intakeAnswers.audienceSize.replace(/[^0-9]/g, '')) || null, avg_views_30d: parseInt(intakeAnswers.avgViews.replace(/[^0-9]/g, '')) || null, creator_voice: intakeAnswers.creatorVoice, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    setCreatorMemory({ content_niche: intakeAnswers.niche, trigger_performance: null, avg_views_30d: parseInt(intakeAnswers.avgViews.replace(/[^0-9]/g, '')) || null, best_performing_trigger: null, creator_voice: intakeAnswers.creatorVoice, session_count: null, last_topic: null, last_vie_score: null, primary_platform: detectedPlatform });
    setIntakeSaving(false); setIsFirstTimeUser(false); loadTopics(); setStage('select-topic'); window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getVelocityDisplay = (score: number): { color: string } => { if (score >= 9) return { color: '#ef4444' }; if (score >= 7) return { color: '#f97316' }; return { color: '#eab308' }; };

  const calculatePersonalMatchScore = (topic: Topic): number => {
    if (!creatorMemory) return 0;
    const vieNorm = Math.min(topic.virality_score / 10, 10); const trigger = topic.emotional_trigger || '';
    const hasHistory = creatorMemory.trigger_performance && Object.keys(creatorMemory.trigger_performance).length > 0;
    const momentum = topic.momentum?.toLowerCase() || '';
    const momentumScore = momentum.includes('peak') || momentum.includes('explod') ? 1.0 : momentum.includes('rising') ? 0.8 : 0.5;
    const nicheMatch = creatorMemory.content_niche ? (topic.category?.toLowerCase().includes(creatorMemory.content_niche.toLowerCase()) || creatorMemory.content_niche.toLowerCase().includes(topic.category?.toLowerCase() || '') ? 1.0 : 0.5) : 0.5;
    if (!hasHistory) return Math.min(100, Math.round((vieNorm / 10) * 50 + nicheMatch * 35 + momentumScore * 15));
    let triggerScore = 0.5;
    if (trigger && creatorMemory.trigger_performance?.[trigger]) { const td = creatorMemory.trigger_performance[trigger]; const base = creatorMemory.avg_views_30d || 100000; triggerScore = Math.min(1.0, td.avg_views / (base * 2)); }
    return Math.min(100, Math.round((vieNorm / 10) * 25 + triggerScore * 30 + nicheMatch * 20 + momentumScore * 10 + 5));
  };

  const getMatchScoreDisplay = (score: number): { emoji: string; label: string; color: string } => {
    if (score >= 90) return { emoji: '🎯', label: 'Your sweet spot', color: '#22d3ee' };
    if (score >= 75) return { emoji: '✅', label: 'Strong match', color: '#22d3ee' };
    if (score >= 60) return { emoji: '📈', label: 'Good opportunity', color: '#f59e0b' };
    return { emoji: '🔍', label: 'Outside your pattern', color: '#9ca3af' };
  };

  const getPersonalVieInsight = (topic: Topic): string | null => {
    if (!creatorMemory) return null; const trigger = topic.emotional_trigger || ''; if (!trigger) return null;
    const tp = creatorMemory.trigger_performance; const base = creatorMemory.avg_views_30d;
    if (tp && tp[trigger] && base && base > 0) {
      const triggerAvg = tp[trigger].avg_views; const pct = Math.round(((triggerAvg - base) / base) * 100);
      if (pct > 0) return `Your ${trigger} content averages ${triggerAvg.toLocaleString()} views — ${pct}% above your baseline. This trigger is in your sweet spot.`;
      if (pct < 0) return `Your ${trigger} content averages ${triggerAvg.toLocaleString()} views — try a fresh angle to beat your baseline.`;
      return `Your ${trigger} content is performing at your baseline. This is familiar territory.`;
    }
    if (creatorMemory.best_performing_trigger && creatorMemory.best_performing_trigger.toLowerCase() === trigger.toLowerCase()) return `${trigger} is your best-performing trigger type. This trend plays directly to your strength.`;
    return null;
  };

  const clearAllTimers = () => { if (pollRef.current) clearInterval(pollRef.current); if (timerRef.current) clearInterval(timerRef.current); blazeTimersRef.current.forEach(t => clearTimeout(t)); blazeTimersRef.current = []; };
  useEffect(() => { return () => clearAllTimers(); }, []);

  // Auto-set duration and audio when model changes
  useEffect(() => {
    if (selectedModel && selectedTopic) {
      const rec = getDurationRecommendation(selectedTopic, creatorMemory?.primary_platform || null);
      const presets = getDurationPresetsForTier(selectedModel.tier);
      const closest = presets.reduce((prev, curr) => Math.abs(curr - rec.ideal) < Math.abs(prev - rec.ideal) ? curr : prev);
      setSelectedDuration(closest);
      // Audio defaults to OFF for all models — creator makes explicit choice
      setAudioEnabled(false);
    }
  }, [selectedModel]);

  // Auto-set platform tab from creator memory
  useEffect(() => {
    if (creatorMemory?.primary_platform) {
      const p = creatorMemory.primary_platform.toLowerCase();
      if (p.includes('instagram') || p.includes('reels')) setActivePlatformTab('reels');
      else if (p.includes('youtube')) setActivePlatformTab('shorts');
      else setActivePlatformTab('tiktok');
    }
  }, [creatorMemory]);

  useEffect(() => {
    const checkFirstTimeUser = async () => {
      const params = new URLSearchParams(window.location.search); const topicName = params.get('topic_name');
      if (user) {
        const { data: memory } = await supabase.from('blaze_memory').select('content_niche, trigger_performance, avg_views_30d, best_performing_trigger, creator_voice, session_count, last_topic, last_vie_score, primary_platform').eq('user_id', user.id).maybeSingle();
        if (memory && memory.content_niche) {
          setCreatorMemory({ content_niche: memory.content_niche, trigger_performance: memory.trigger_performance || null, avg_views_30d: memory.avg_views_30d || null, best_performing_trigger: memory.best_performing_trigger || null, creator_voice: memory.creator_voice || null, session_count: memory.session_count || 0, last_topic: memory.last_topic || null, last_vie_score: memory.last_vie_score || null, primary_platform: memory.primary_platform || null });
          await supabase.from('blaze_memory').upsert({ user_id: user.id, session_count: (memory.session_count || 0) + 1, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        }
        if (!memory || !memory.content_niche) { setIsFirstTimeUser(true); if (!topicName) { setStage('welcome'); setLoadingTopics(false); return; } }
      }
      if (topicName) loadTopicByName(topicName); else loadTopics();
    };
    checkFirstTimeUser();
  }, [user]);

  useEffect(() => {
    const fetchUserTier = async () => { const { data: { session } } = await supabase.auth.getSession(); if (!session?.user) return; if (!user) { setUserTier(null); return; } const { data, error } = await supabase.from('user_subscriptions').select('plan_tier').eq('user_id', user.id).maybeSingle(); if (!error && data) setUserTier(data.plan_tier); else setUserTier(null); };
    fetchUserTier(); fetchCreditBalance();
  }, [user]);

  useEffect(() => {
    if (selectedModel && generatedPrompt) { const cost = calcCreditCost(selectedModel, selectedDuration, audioEnabled); setCreditCostForGeneration(cost); setInsufficientCredits(creditBalance !== null && creditBalance < cost); }
    else if (selectedModel) { const previewCost = calcCreditCost(selectedModel, selectedDuration, audioEnabled); setCreditCostForGeneration(previewCost); setInsufficientCredits(creditBalance !== null && creditBalance < previewCost); }
  }, [selectedModel, generatedPrompt, creditBalance, selectedDuration, audioEnabled]);

  const loadTopics = async () => { setLoadingTopics(true); const { data, error } = await supabase.from('vie_topics').select('id, topic_name, virality_score, category, why_trending, trajectory, trend_age_hours, momentum, suggested_prompt, hashtags, image_url, emotional_trigger, velocity_score, creator_density').eq('is_active', true).order('virality_score', { ascending: false }).limit(20); if (!error && data) setTopics(data); setLoadingTopics(false); };
  const loadTopicByName = async (name: string) => { setLoadingTopics(true); const { data, error } = await supabase.from('vie_topics').select('id, topic_name, virality_score, category, why_trending, trajectory, trend_age_hours, momentum, suggested_prompt, hashtags, image_url, emotional_trigger, velocity_score, creator_density').ilike('topic_name', name).limit(1).single(); if (!error && data) { setSelectedTopic(data); setStage('vie-score'); loadVieInterpretation(data); } else loadTopics(); setLoadingTopics(false); };
  const loadModels = async () => { setLoadingModels(true); const { data, error } = await supabase.from('fal_models').select('id, endpoint_id, display_name, description, tier, quality_score, has_audio, price_per_second, price_per_video, best_for, is_active').eq('is_active', true).order('quality_score', { ascending: false }); if (!error && data) setModels(data); setLoadingModels(false); };

  const getSortedTopics = (topicList: Topic[]): Topic[] => { if (!creatorMemory) return topicList; return [...topicList].sort((a, b) => calculatePersonalMatchScore(b) - calculatePersonalMatchScore(a)); };
  const filteredTopics = activeCategory === 'All' ? topics : topics.filter(t => t.category?.toLowerCase() === activeCategory.toLowerCase());
  const sortedTopics = getSortedTopics(filteredTopics); const SHORTLIST_COUNT = 8;
  const displayTopics = creatorMemory && !showAllTopics ? sortedTopics.slice(0, SHORTLIST_COUNT) : sortedTopics;
  const hasMoreTopics = creatorMemory && sortedTopics.length > SHORTLIST_COUNT;

  const getTrajectoryLabel = (t: string) => { if (!t) return '→ Steady'; const lower = t.toLowerCase(); if (lower.includes('peak')) return '⚡ Peaking'; if (lower.includes('rising') || lower.includes('up')) return '↑ Rising'; return '→ Steady'; };
  const getDensityDisplay = (density: number): { label: string; color: string; bg: string } | null => {
    if (!density || density === 0) return null; if (density < 500) return { label: '✅ Room to grow', color: '#22d3ee', bg: 'rgba(34,211,238,0.08)' };
    if (density < 2000) return { label: '🔥 Rising competition', color: '#f97316', bg: 'rgba(249,115,22,0.08)' }; return { label: '⚠️ High competition', color: '#ef4444', bg: 'rgba(239,68,68,0.08)' };
  };

  const handleSelectTopic = (topic: Topic) => { setSelectedTopic(topic); setStage('vie-score'); loadVieInterpretation(topic); if (creatorMemory) setSessionMatchScore(calculatePersonalMatchScore(topic)); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleGoToModels = () => { setStage('select-model'); loadModels(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const handleGoToPrompt = () => { setStage('prompt-questions'); setGeneratedPrompt(null); if (selectedTopic) fetchAIOptions(selectedTopic); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const loadVieInterpretation = async (topic: Topic) => {
    setVieLoading(true); setVieInterpretation(null);
    try { const response = await fetch(`${SUPABASE_URL}/functions/v1/vie-analysis`, { method: 'POST', headers: getAuthHeader(), body: JSON.stringify({ topic_name: topic.topic_name, category: topic.category, virality_score: topic.virality_score, why_trending: topic.why_trending, momentum: topic.momentum || 'unknown', trajectory: topic.trajectory || 'steady' }) }); const parsed = await response.json(); if (parsed.error) throw new Error(parsed.error); setVieInterpretation(parsed); }
    catch (e) { setVieInterpretation({ overall: `${topic.topic_name} is scoring ${topic.virality_score}/10 — strong viral potential in the ${topic.category} space right now.`, dimensions: [{ label: 'Emotional Charge', score: Math.min(10, topic.virality_score), insight: 'High engagement potential' }, { label: 'Audience Size', score: Math.min(10, Math.round(topic.virality_score * 0.9)), insight: 'Broad cross-platform appeal' }, { label: 'Content Gap', score: Math.min(10, topic.virality_score), insight: 'Early mover advantage' }, { label: 'Timing Window', score: Math.min(10, topic.virality_score), insight: 'Act in next 12 hours' }, { label: 'Comedy Potential', score: Math.min(10, Math.round(topic.virality_score * 0.7)), insight: 'Creative angle available' }, { label: 'Platform Fit', score: Math.min(10, Math.round(topic.virality_score * 0.9)), insight: 'Strong TikTok and Reels fit' }], opportunity: topic.suggested_prompt || 'Strong opportunity to create first-mover content on this trend.' }); }
    setVieLoading(false);
  };

  const generatePrompt = async () => {
    if (!selectedTopic || !selectedModel || !contentAngle || !visualStyle || !openingHook) return;
    setPromptLoading(true); setGeneratedPrompt(null);
    try { const response = await fetch(`${SUPABASE_URL}/functions/v1/generate-fal-prompt`, { method: 'POST', headers: getAuthHeader(), body: JSON.stringify({ topic_name: selectedTopic.topic_name, category: selectedTopic.category, virality_score: selectedTopic.virality_score, why_trending: selectedTopic.why_trending, suggested_prompt: selectedTopic.suggested_prompt, model_name: selectedModel.display_name, model_tier: selectedModel.tier, has_audio: audioEnabled, content_angle: contentAngle, visual_style: visualStyle, opening_hook: openingHook, vie_opportunity: vieInterpretation?.opportunity || '', duration_seconds: selectedDuration }) }); const parsed = await response.json(); if (parsed.error) throw new Error(parsed.error); setGeneratedPrompt({ ...parsed, duration_seconds: selectedDuration }); }
    catch (e) { setGeneratedPrompt({ prompt: `A ${visualStyle.toLowerCase()} vertical video about ${selectedTopic.topic_name}. ${openingHook}. Shot in 9:16 format optimized for TikTok and Reels.`, negative_prompt: 'Blurry, low quality, horizontal framing, watermarks', duration_seconds: selectedDuration, aspect_ratio: '9:16', director_note: 'Optimized for maximum social media engagement.' }); }
    setPromptLoading(false);
  };

  const fetchAIOptions = async (topic: Topic, pushbackAngle?: string, pushbackStyle?: string) => {
    setAiOptionsLoading(true); setAiOptions(null);
    try { const response = await fetch(`${SUPABASE_URL}/functions/v1/get-ai-options`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw' }, body: JSON.stringify({ topic_name: topic.topic_name, category: topic.category, virality_score: topic.virality_score, why_trending: topic.why_trending, momentum: topic.momentum, pushback_angle: pushbackAngle || '', pushback_style: pushbackStyle || '' }) }); const parsed = await response.json(); if (parsed.error) throw new Error(parsed.error); setAiOptions(parsed); }
    catch (e) { console.error('fetchAIOptions error:', e); setAiOptions(null); }
    setAiOptionsLoading(false);
  };

  const startGeneration = async () => {
    if (!selectedTopic || !selectedModel || !generatedPrompt) return;
    const cost = calcCreditCost(selectedModel, selectedDuration, audioEnabled);
    if (creditBalance !== null && creditBalance < cost) { setInsufficientCredits(true); return; }
    setShowGenerateConfirm(false);
    clearAllTimers(); setStage('generating'); setVideoUrl(null); setGenerationError(null);
    setElapsed(0); setBlazeMessages([]); setBlazeMode('mission'); setGenerationComplete(false); setGenerationStillProcessing(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    timerRef.current = setInterval(() => { setElapsed(prev => prev + 1); }, 1000);
    const script = getBlazeScript(selectedTopic, selectedModel);
    script.forEach(msg => { const t = setTimeout(() => { setBlazeMessages(prev => [...prev, msg.text]); }, msg.delay); blazeTimersRef.current.push(t); });
    try {
      const submitRes = await fetch(`${SUPABASE_URL}/functions/v1/generate-video-fal`, { method: 'POST', headers: getAuthHeader(), body: JSON.stringify({ endpoint_id: selectedModel.endpoint_id, prompt: generatedPrompt.prompt, negative_prompt: generatedPrompt.negative_prompt, duration_seconds: selectedDuration, aspect_ratio: generatedPrompt.aspect_ratio }) });
      const submitData = await submitRes.json();
      if (!submitData.status_url || !submitData.response_url) throw new Error(submitData.error || 'Failed to queue video generation');
      setStatusUrl(submitData.status_url); setResponseUrl(submitData.response_url);
      const capturedEndpointId = selectedModel.endpoint_id;
      const pollStartTime = Date.now(); const STILL_PROCESSING_THRESHOLD = 300000; const MAX_POLL_DURATION = 900000; let stillProcessingFired = false;
      pollRef.current = setInterval(async () => {
        try {
          const elapsed = Date.now() - pollStartTime;
          if (!stillProcessingFired && elapsed >= STILL_PROCESSING_THRESHOLD) { stillProcessingFired = true; setGenerationStillProcessing(true); }
          if (elapsed > MAX_POLL_DURATION) { if (pollRef.current) clearInterval(pollRef.current); clearAllTimers(); setGenerationError('Generation is taking longer than expected. Please try again.'); return; }
          const statusRes = await fetch(`${SUPABASE_URL}/functions/v1/check-video-status`, { method: 'POST', headers: getAuthHeader(), body: JSON.stringify({ status_url: submitData.status_url, endpoint_id: capturedEndpointId }) });
          const statusData = await statusRes.json();
          if (statusData.status === 'COMPLETED' && statusData.videoUrl) {
            if (pollRef.current) clearInterval(pollRef.current);
            clearAllTimers(); setVideoUrl(statusData.videoUrl); setGenerationComplete(true); setGenerationStillProcessing(false);
            const remaining = topics.filter((t: Topic) => t.id !== selectedTopic?.id);
            if (remaining.length > 0) {
              const sortedNext = creatorMemory ? [...remaining].sort((a: Topic, b: Topic) => calculatePersonalMatchScore(b) - calculatePersonalMatchScore(a)) : remaining;
              setNextTopic(sortedNext[0]);
            }
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              await supabase.from('blaze_memory').upsert({ user_id: user.id, topic_category: selectedTopic?.category || null, model_tier_used: selectedModel?.tier || null, model_name: selectedModel?.display_name || null, style_preference: visualStyle || null, content_angle: contentAngle || null, last_topic: selectedTopic?.topic_name || null, last_vie_score: selectedTopic?.virality_score || null, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
              const { data: genRow } = await supabase.from('studio_generations').insert({ user_id: user.id, topic_name: selectedTopic?.topic_name || null, category: selectedTopic?.category || null, vie_score_at_generation: selectedTopic?.virality_score || null, model_name: selectedModel?.display_name || null, model_tier: selectedModel?.tier || null, content_angle: contentAngle || null, visual_style: visualStyle || null, hook_text: openingHook || null, platform_target: activePlatformTab, video_url: statusData.videoUrl || null, created_at: new Date().toISOString() }).select('id').single();
              try {
                const { data: { session } } = await supabase.auth.getSession();
                const authToken = session?.access_token || import.meta.env.VITE_SUPABASE_ANON_KEY;
                const deductRes = await fetch(`${SUPABASE_URL}/functions/v1/credit-deduct`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${authToken}` }, body: JSON.stringify({ action: 'deduct', model: selectedModel.endpoint_id, duration_seconds: selectedDuration, has_audio: audioEnabled, generation_id: genRow?.id || null }) });
                const deductData = await deductRes.json(); if (deductData.success) setCreditBalance(deductData.balance_after);
              } catch (deductErr) { console.error('[CreatePage] credit deduct error:', deductErr); }
            }
          } else if (statusData.status === 'FAILED') { if (pollRef.current) clearInterval(pollRef.current); clearAllTimers(); setGenerationError(statusData.error || 'Generation failed. Please try again.'); }
        } catch (pollError) { console.error('Poll error:', pollError); }
      }, 5000);
    } catch (err) { clearAllTimers(); setGenerationError(err instanceof Error ? err.message : 'Generation failed. Please try again.'); }
  };

  const formatPrice = (model: FalModel) => { if (model.price_per_video) return `$${model.price_per_video.toFixed(2)}/video`; if (model.price_per_second) return `$${model.price_per_second.toFixed(3)}/sec`; return 'Included'; };

  const loadContentPackage = async () => {
    if (!selectedTopic || !selectedModel) return; setContentPackageLoading(true); setContentPackage(null);
    try { const response = await fetch(`${SUPABASE_URL}/functions/v1/blaze-chat`, { method: 'POST', headers: getAuthHeader(), body: JSON.stringify({ message: 'Generate a launch strategy package for this video', context: { topic: selectedTopic.topic_name, vie_score: selectedTopic.virality_score, model: selectedModel.display_name, mode: 'content_package', platform: activePlatformTab }, sessionId: 'content-package' }) }); const data = await response.json(); if (data.error) throw new Error(data.error); setContentPackage(data); }
    catch (e) { setContentPackage({ reply: JSON.stringify({ captionA: `Nobody talks about this part of ${selectedTopic.topic_name}... 🔥\n\nThis is exactly what everyone's missing. Drop a 💯 if you felt this.\n\n#${selectedTopic.topic_name.replace(/\s/g, '')} #viral #fyp`, captionB: `Wait... ${selectedTopic.topic_name} just got real.\n\nTag someone who needs to see this NOW.\n\n#trending #${selectedTopic.topic_name.replace(/\s/g, '')} #foryoupage`, postingTimes: `Best times to post:\n• Morning: 7-9 AM (commute scrolling)\n• Evening: 7-10 PM (peak engagement)\n\nPost on TikTok first, then Reels within 2 hours, Shorts last.`, hashtagStack: `🔥 Trending: #${selectedTopic.topic_name.replace(/\s/g, '')} #viral #trending\n\n🎯 Niche: #${selectedTopic.category?.toLowerCase()} #creator #contentcreator\n\n🌍 Broad: #fyp #foryou #foryoupage` }) }); }
    setContentPackageLoading(false);
  };

  const copyToClipboard = (text: string, cardName: string) => { navigator.clipboard.writeText(text); setCopiedCard(cardName); setTimeout(() => setCopiedCard(null), 2000); };
  useEffect(() => { if (stage === 'content-package' && !contentPackage && !contentPackageLoading) loadContentPackage(); }, [stage]);

  useEffect(() => {
    const sections = document.querySelectorAll('[data-blaze-section]')
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          window.dispatchEvent(new CustomEvent('blaze:section-change', {
            detail: { section: entry.target.getAttribute('data-blaze-section') }
          }))
        }
      })
    }, { threshold: 0.4 })
    sections.forEach(s => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  const getRecommendedModel = () => { if (!selectedTopic || models.length === 0) return null; if (selectedTopic.virality_score >= 9) return models.find(m => m.tier === 'supreme') || null; if (selectedTopic.virality_score >= 7) return models.find(m => m.tier === 'pro') || null; return models.find(m => m.tier === 'economy') || null; };
  const isProOrAbove = () => ['pro', 'studio', 'unlimited_plus', 'agency', 'pro_founding', 'studio_founding'].includes(userTier || '');
  const modelsByTier = (tier: string) => models.filter(m => m.tier === tier);
  const canGeneratePrompt = contentAngle && visualStyle && openingHook.trim().length > 10;
  const estimatedDuration = selectedModel ? getEstimatedDuration(selectedModel.tier) : 60;

  const StageProgress = () => {
    if (['welcome', 'intake', 'select-topic'].includes(stage)) return null;
    const currentIdx = STAGE_ORDER.indexOf(stage);
    return (
      <div className="px-4 py-3 flex items-center gap-1 overflow-x-auto" style={{ backgroundColor: 'rgba(10,10,26,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        {STAGE_ORDER.map((s, idx) => {
          const isComplete = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const color = isComplete ? '#22d3ee' : isCurrent ? '#f59e0b' : 'rgba(255,255,255,0.2)';
          return (
            <div key={s} className="flex items-center gap-1 flex-shrink-0">
              <div className="flex flex-col items-center">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-black" style={{ backgroundColor: isComplete ? 'rgba(34,211,238,0.2)' : isCurrent ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)', border: `1.5px solid ${color}`, color }}>{isComplete ? '✓' : idx + 1}</div>
                <span className="mt-0.5 whitespace-nowrap" style={{ color: isCurrent ? '#f59e0b' : isComplete ? '#22d3ee' : 'rgba(255,255,255,0.3)', fontWeight: isCurrent ? 700 : 400, fontSize: '10px' }}>{STAGE_LABELS[s]}</span>
              </div>
              {idx < STAGE_ORDER.length - 1 && <div className="w-6 h-px mb-4 flex-shrink-0" style={{ backgroundColor: idx < currentIdx ? '#22d3ee' : 'rgba(255,255,255,0.1)' }} />}
            </div>
          );
        })}
      </div>
    );
  };

  const SessionThread = () => {
    if (!selectedTopic || stage === 'select-topic' || stage === 'welcome' || stage === 'intake') return null;
    return (
      <div className="sticky top-0 z-20 px-4 py-2 flex items-center gap-3 text-xs" style={{ backgroundColor: 'rgba(10,10,26,0.92)', borderBottom: '1px solid rgba(34,211,238,0.12)', backdropFilter: 'blur(8px)' }}>
        <span className="text-gray-500">Session:</span>
        <span className="text-white font-semibold truncate max-w-[180px]">{selectedTopic.topic_name}</span>
        <span className="text-gray-600">·</span>
        <span className="font-bold" style={{ color: getScoreColor(selectedTopic.virality_score) }}>VIE {selectedTopic.virality_score}</span>
        {sessionMatchScore !== null && creatorMemory && (<><span className="text-gray-600">·</span><span className="font-bold" style={{ color: getMatchScoreDisplay(sessionMatchScore).color }}>{sessionMatchScore}% match</span></>)}
        {selectedModel && (stage === 'prompt-questions' || stage === 'generating' || stage === 'content-package') && (<><span className="text-gray-600">·</span><span className="text-gray-400">{selectedModel.display_name}</span><span className="text-gray-600">·</span><span className="text-gray-400">{selectedDuration}s</span></>)}
        <button onClick={() => { setStage('select-topic'); setSelectedTopic(null); setVieInterpretation(null); setSessionMatchScore(null); setSelectedModel(null); }} className="ml-auto text-gray-600 hover:text-gray-400 transition-colors text-xs">✕ End session</button>
      </div>
    );
  };

  return (
    <div className="min-h-screen" style={{ background: '#06080F' }}>

      <div className="relative w-full flex flex-col items-center justify-center text-center px-6 pt-16 md:pt-20" style={{ backgroundImage: 'url(https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/viral_brain_studio_hero.jpg)', backgroundSize: 'cover', backgroundPosition: 'center', minHeight: '280px' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} />
        <div className="relative z-10" style={{ background: 'rgba(0,0,0,0.45)', padding: '24px 32px', borderRadius: '12px' }}>
          <p className="text-cyan-400 text-xs uppercase tracking-widest mb-3 font-semibold">Farsight Studio™</p>
          <h1 className="font-heading font-bold text-5xl md:text-6xl text-white mb-4 leading-tight">Pick a Trend. Build the Video.<br />Launch With a Strategy.</h1>
          <p className="text-gray-300 text-lg md:text-xl max-w-2xl text-center mx-auto">Pick a trend. Get the AI score. Generate a cinematic video. Launch with a complete strategy. All in one session.</p>
        </div>
      </div>

      <SessionThread />
      <StageProgress />

      {stage === 'welcome' && (
        <div className="px-6 py-10" style={{ maxWidth: '680px', margin: '0 auto' }}>
          <div className="rounded-2xl p-8 text-center" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(34,211,238,0.2)' }}>
            <div className="flex justify-center mb-6">
              <video src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4" autoPlay loop muted playsInline className="w-20 h-20 rounded-full object-cover" style={{ border: '2px solid rgba(34,211,238,0.4)' }} />
            </div>
            <p className="text-cyan-400 text-xs uppercase tracking-widest font-semibold mb-3">Blaze · Your Creative Intelligence Partner</p>
            <h2 className="text-3xl font-black text-white mb-4 leading-tight">Welcome to Viral Brain Studio</h2>
            <p className="text-gray-300 text-base mb-2 leading-relaxed">Every session ends with a finished video, a launch strategy, and a clear path to $10,000–$50,000.</p>
            <p className="text-gray-500 text-sm mb-8">The more you share about yourself, the more personal every recommendation becomes. But you can start right now with no setup — Blaze learns as we go.</p>
            <div className="space-y-3">
              <button onClick={() => { loadTopics(); setStage('select-topic'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>Start My First Session →</button>
              <button onClick={() => { setIntakeStep(0); setStage('intake'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="w-full py-4 rounded-xl font-semibold text-sm transition-all hover:bg-white/10" style={{ backgroundColor: 'rgba(255,255,255,0.06)', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.1)' }}>Tell Blaze about me first (2 min)</button>
            </div>
            <p className="text-gray-600 text-xs mt-4">No forms. No obligations. You can skip any question.</p>
          </div>
        </div>
      )}

      {stage === 'intake' && (
        <div className="px-6 py-10" style={{ maxWidth: '640px', margin: '0 auto' }}>
          <div className="flex items-center justify-between mb-8">
            <button onClick={() => setStage('welcome')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-sm"><ArrowLeft className="w-4 h-4" /> Back</button>
            <span className="text-gray-500 text-xs">{intakeStep + 1} of 4</span>
            <div className="flex gap-1.5">{[0,1,2,3].map(i => (<div key={i} className="w-6 h-1 rounded-full transition-all" style={{ backgroundColor: i <= intakeStep ? '#22d3ee' : 'rgba(255,255,255,0.1)' }} />))}</div>
          </div>
          <div className="flex items-start gap-4 mb-8">
            <video src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4" autoPlay loop muted playsInline className="w-12 h-12 rounded-full object-cover flex-shrink-0 mt-1" style={{ border: '2px solid rgba(34,211,238,0.3)' }} />
            <div className="flex-1 rounded-2xl rounded-tl-none px-5 py-4" style={{ backgroundColor: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.15)' }}>
              <p className="text-gray-200 text-base leading-relaxed">{["What kind of content do you make? Tell me your niche — and which platform is your main focus.", "How big is your current following? A rough number is fine — I just want to understand your stage.", "What's your best-performing content done so far? Roughly how many views did it hit?", "How would you describe yourself as a creator — educator, entertainer, opinion-maker, or something else entirely?"][intakeStep]}</p>
            </div>
          </div>
          <div className="mb-6">
            {intakeStep === 0 && (
              <div className="space-y-3">
                <input value={intakeAnswers.niche} onChange={e => setIntakeAnswers(prev => ({ ...prev, niche: e.target.value }))} placeholder="e.g. True crime, personal finance, cooking..." className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }} autoFocus />
                <input value={intakeAnswers.platform} onChange={e => setIntakeAnswers(prev => ({ ...prev, platform: e.target.value }))} placeholder="Main platform: TikTok, YouTube, Instagram..." className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }} />
              </div>
            )}
            {intakeStep === 1 && <input value={intakeAnswers.audienceSize} onChange={e => setIntakeAnswers(prev => ({ ...prev, audienceSize: e.target.value }))} placeholder="e.g. 12,000 or 'just starting out'..." className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }} autoFocus />}
            {intakeStep === 2 && <input value={intakeAnswers.avgViews} onChange={e => setIntakeAnswers(prev => ({ ...prev, avgViews: e.target.value }))} placeholder="e.g. 400,000 views or 'nothing big yet'..." className="w-full px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }} autoFocus />}
            {intakeStep === 3 && (
              <div className="grid grid-cols-2 gap-3">
                {['Educator', 'Entertainer', 'Opinion-maker', 'Storyteller'].map(v => (
                  <button key={v} onClick={() => setIntakeAnswers(prev => ({ ...prev, creatorVoice: v }))} className="py-3 px-4 rounded-xl text-sm font-semibold transition-all" style={{ backgroundColor: intakeAnswers.creatorVoice === v ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.05)', border: intakeAnswers.creatorVoice === v ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.1)', color: intakeAnswers.creatorVoice === v ? '#22d3ee' : '#9ca3af' }}>{v}</button>
                ))}
                <input value={intakeAnswers.creatorVoice && !['Educator', 'Entertainer', 'Opinion-maker', 'Storyteller'].includes(intakeAnswers.creatorVoice) ? intakeAnswers.creatorVoice : ''} onChange={e => setIntakeAnswers(prev => ({ ...prev, creatorVoice: e.target.value }))} placeholder="Something else..." className="col-span-2 px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
              </div>
            )}
          </div>
          <div className="space-y-3">
            {intakeStep < 3 ? (
              <button onClick={() => setIntakeStep(prev => prev + 1)} className="w-full py-4 rounded-xl font-bold text-white text-base transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>Next →</button>
            ) : (
              <button onClick={saveIntake} disabled={intakeSaving} className="w-full py-4 rounded-xl font-bold text-white text-base transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>
                {intakeSaving ? <><Loader2 className="w-5 h-5 animate-spin" />Saving...</> : 'Start My Intelligence Session →'}
              </button>
            )}
            <button onClick={() => { if (intakeStep < 3) { setIntakeStep(prev => prev + 1); } else { loadTopics(); setStage('select-topic'); } }} className="w-full py-2 text-gray-600 text-xs hover:text-gray-400 transition-colors">Skip this question</button>
          </div>
        </div>
      )}

      {stage === 'select-topic' && (
        <div className="px-6 py-10" style={{ maxWidth: '1100px', margin: '0 auto' }} data-blaze-section="topic-selection">
          <div className="flex justify-center gap-3 mb-8">
            <button onClick={() => setActiveTab('create')} className="px-6 py-3 rounded-lg font-semibold text-sm transition-all" style={{ backgroundColor: activeTab === 'create' ? '#22d3ee' : 'rgba(255,255,255,0.08)', color: activeTab === 'create' ? '#0a0a1a' : '#9ca3af', border: activeTab === 'create' ? 'none' : '1px solid rgba(255,255,255,0.1)' }}>Create Video</button>
            <button onClick={() => setActiveTab('earnings')} className="px-6 py-3 rounded-lg font-semibold text-sm transition-all" style={{ backgroundColor: activeTab === 'earnings' ? '#22d3ee' : 'rgba(255,255,255,0.08)', color: activeTab === 'earnings' ? '#0a0a1a' : '#9ca3af', border: activeTab === 'earnings' ? 'none' : '1px solid rgba(255,255,255,0.1)' }}>My Earnings</button>
          </div>
          {activeTab === 'earnings' ? <EarningsDashboard /> : (
            <>
              {creatorMemory && creatorMemory.content_niche && (
                <div className="mb-6 flex items-center gap-3 px-4 py-3 rounded-xl" style={{ borderLeft: '3px solid #22d3ee', backgroundColor: 'rgba(34,211,238,0.04)', border: '1px solid rgba(34,211,238,0.15)', borderLeftColor: '#22d3ee', borderLeftWidth: '3px' }}>
                  <video src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4" autoPlay loop muted playsInline className="rounded-full object-cover flex-shrink-0" style={{ width: '40px', height: '40px', border: '1px solid rgba(34,211,238,0.3)' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold leading-snug">
                      Welcome back{user?.user_metadata?.full_name ? `, ${user.user_metadata.full_name.split(' ')[0]}` : user?.email ? `, ${user.email.split('@')[0]}` : ''}. You're building in{' '}
                      <span className="text-cyan-400">{creatorMemory.content_niche}</span>
                      {creatorMemory.primary_platform ? ` on ${creatorMemory.primary_platform}` : ''} — here are today's highest-match opportunities.
                    </p>
                    {(creatorMemory.session_count ?? 0) > 0 && creatorMemory.last_topic && (
                      <p className="text-gray-500 text-xs mt-0.5">Last session: <span className="text-gray-400">{creatorMemory.last_topic}</span>{creatorMemory.last_vie_score ? <span className="ml-2 text-cyan-600">· VIE {creatorMemory.last_vie_score}</span> : null}</p>
                    )}
                  </div>
                  <button onClick={() => { setIntakeStep(0); setStage('intake'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-xs whitespace-nowrap transition-colors hover:text-cyan-300 flex-shrink-0" style={{ color: '#9ca3af' }}>Update my profile →</button>
                </div>
              )}
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">Choose Your Trending Topic</h2>
                <p className="text-gray-400">These are real trends scored by Viral Brain's AI right now</p>
                {creatorMemory ? <p className="text-cyan-400 text-xs mt-2">✦ Sorted by your Personal Match Score — highest opportunities first</p> : <p className="text-gray-500 text-xs mt-2">Complete your profile to get Personal Match Scores</p>}
              </div>
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                {CATEGORIES.map(cat => (<button key={cat} onClick={() => { setActiveCategory(cat); setShowAllTopics(false); }} className="px-4 py-2 rounded-full text-sm font-medium transition-all" style={{ backgroundColor: activeCategory === cat ? '#22d3ee' : 'rgba(255,255,255,0.08)', color: activeCategory === cat ? '#0a0a1a' : '#9ca3af', border: activeCategory === cat ? 'none' : '1px solid rgba(255,255,255,0.1)' }}>{cat}</button>))}
              </div>
              {loadingTopics ? (
                <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {displayTopics.map(topic => {
                      const densityInfo = getDensityDisplay(topic.creator_density ?? 0);
                      return (
                        <div key={topic.id} className="rounded-xl cursor-pointer transition-all hover:scale-[1.02] overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} onClick={() => handleSelectTopic(topic)}>
                          {(topic as any).image_url && (
                            <div className="relative h-28 overflow-hidden">
                              <img src={(topic as any).image_url} alt={topic.topic_name} className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-transparent to-transparent" />
                            </div>
                          )}
                          <div className="p-5">
                            <div className="flex items-start gap-4">
                              <div className="flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center font-black text-xl" style={{ border: `3px solid ${getScoreColor(topic.virality_score)}`, color: getScoreColor(topic.virality_score) }}>{topic.virality_score}</div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-white font-bold text-base mb-1">{topic.topic_name.toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase())}</h3>
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af' }}>{getTrajectoryLabel(topic.trajectory)}</span>
                                  {(topic.velocity_score ?? 0) > 6 && (<span className="text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1" style={{ backgroundColor: 'rgba(0,0,0,0.3)', color: getVelocityDisplay(topic.velocity_score!).color, border: `1px solid ${getVelocityDisplay(topic.velocity_score!).color}40` }}>⚡ Velocity: {topic.velocity_score}/10</span>)}
                                  {densityInfo && (<span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: densityInfo.bg, color: densityInfo.color, border: `1px solid ${densityInfo.color}30` }}>{densityInfo.label}</span>)}
                                  {topic.category && <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af' }}>{topic.category}</span>}
                                  {topic.trend_age_hours && <span className="text-xs text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" />{topic.trend_age_hours}h ago</span>}
                                </div>
                                <p className="text-gray-400 text-sm line-clamp-2">{topic.why_trending}</p>
                              </div>
                            </div>
                            {creatorMemory && (() => {
                              const score = calculatePersonalMatchScore(topic);
                              const { emoji, label, color } = getMatchScoreDisplay(score);
                              return (
                                <div className="mt-3 flex items-center gap-2 px-1">
                                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: `1px solid ${color}40` }}>
                                    <span className="text-xs">{emoji}</span>
                                    <span className="text-xs font-bold" style={{ color }}>{score}%</span>
                                    <span className="text-xs" style={{ color: '#9ca3af' }}>{label}</span>
                                  </div>
                                </div>
                              );
                            })()}
                            <button className="mt-4 w-full py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>
                              <Flame className="w-4 h-4" />Create This Trend<ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {hasMoreTopics && (
                    <div className="mt-6 text-center">
                      <button onClick={() => setShowAllTopics(prev => !prev)} className="px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:opacity-90" style={{ backgroundColor: 'rgba(255,255,255,0.06)', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.12)' }}>
                        {showAllTopics ? '↑ Show top matches only' : `Show all ${sortedTopics.length} trends →`}
                      </button>
                    </div>
                  )}
                </>
              )}
              {filteredTopics.length === 0 && !loadingTopics && <div className="text-center py-16 text-gray-500">No topics in this category right now.</div>}
            </>
          )}
        </div>
      )}

      {stage === 'vie-score' && selectedTopic && (
        <div className="px-6 py-10" style={{ maxWidth: '800px', margin: '0 auto' }} data-blaze-section="vie-analysis">
          <button onClick={() => { setStage('select-topic'); setSelectedTopic(null); setVieInterpretation(null); setSessionMatchScore(null); }} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"><ArrowLeft className="w-4 h-4" />Back to topics</button>
          <div className="rounded-xl p-6 mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl flex-shrink-0" style={{ border: `3px solid ${getScoreColor(selectedTopic.virality_score)}`, color: getScoreColor(selectedTopic.virality_score) }}>{selectedTopic.virality_score}</div>
              <div>
                <h2 className="text-2xl font-bold text-white">{selectedTopic.topic_name}</h2>
                <p className="text-cyan-400 text-sm">Virality Score {selectedTopic.virality_score}/10 · {selectedTopic.category}</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4">{selectedTopic.why_trending}</p>
            <div className="flex flex-wrap gap-3">
              {selectedTopic.momentum && <span className="text-xs px-3 py-1 rounded-full" style={{ backgroundColor: 'rgba(34,211,238,0.1)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.2)' }}>Momentum: {selectedTopic.momentum}</span>}
              {selectedTopic.trend_age_hours && <span className="text-xs px-3 py-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af' }}>Trending {selectedTopic.trend_age_hours}h</span>}
              {selectedTopic.trajectory && <span className="text-xs px-3 py-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: '#9ca3af' }}>{getTrajectoryLabel(selectedTopic.trajectory)}</span>}
              {(selectedTopic.velocity_score ?? 0) > 6 && (<span className="text-xs px-3 py-1 rounded-full font-bold" style={{ backgroundColor: 'rgba(0,0,0,0.3)', color: getVelocityDisplay(selectedTopic.velocity_score!).color, border: `1px solid ${getVelocityDisplay(selectedTopic.velocity_score!).color}40` }}>⚡ Velocity: {selectedTopic.velocity_score}/10</span>)}
              {(() => { const d = getDensityDisplay(selectedTopic.creator_density ?? 0); return d ? (<span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ backgroundColor: d.bg, color: d.color, border: `1px solid ${d.color}30` }}>{d.label}</span>) : null; })()}
            </div>
          </div>
          {(() => {
            const insight = getPersonalVieInsight(selectedTopic);
            return insight ? (
              <div className="rounded-xl p-4 mb-6 flex items-start gap-3" style={{ backgroundColor: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.2)' }}>
                <video src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4" autoPlay loop muted playsInline className="w-8 h-8 rounded-full object-cover flex-shrink-0" style={{ border: '1px solid rgba(34,211,238,0.3)' }} />
                <div><p className="text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1">Your Performance Intel</p><p className="text-gray-200 text-sm leading-relaxed">{insight}</p></div>
              </div>
            ) : null;
          })()}
          <div className="rounded-xl p-6 mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="flex items-center gap-2 mb-5"><TrendingUp className="w-5 h-5 text-cyan-400" /><h3 className="text-white font-bold text-lg">Viral Intelligence Analysis</h3><span className="ml-auto text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(34,211,238,0.1)', color: '#22d3ee' }}>Powered by Claude AI</span></div>
            {vieLoading && <div className="flex flex-col items-center py-10 gap-3"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /><p className="text-gray-400 text-sm">Analyzing viral potential...</p></div>}
            {vieInterpretation && !vieLoading && (
              <div className="space-y-5">
                <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.15)' }}>
                  <p className="text-cyan-300 font-semibold text-xs uppercase tracking-wider mb-2">Overall Assessment</p>
                  <p className="text-gray-200 text-sm leading-relaxed">{vieInterpretation.overall}</p>
                </div>
                <div className="space-y-3">
                  {vieInterpretation.dimensions?.map((dim, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="text-gray-400 text-xs flex-shrink-0" style={{ width: '120px' }}>{dim.label}</div>
                      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                        <div className="h-full rounded-full" style={{ width: `${dim.score * 10}%`, background: dim.score >= 8 ? '#ef4444' : dim.score >= 6 ? '#f97316' : '#eab308', transition: 'width 0.8s ease' }} />
                      </div>
                      <div className="text-xs font-black flex-shrink-0" style={{ width: '24px', textAlign: 'right', color: dim.score >= 8 ? '#ef4444' : dim.score >= 6 ? '#f97316' : '#eab308' }}>{dim.score}</div>
                      <div className="text-xs text-gray-500 hidden md:block flex-shrink-0" style={{ width: '180px' }}>{dim.insight}</div>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(249,115,22,0.05)', border: '1px solid rgba(249,115,22,0.15)' }}>
                  <p className="text-orange-400 font-semibold text-xs uppercase tracking-wider mb-2">Your Creator Opportunity</p>
                  <p className="text-gray-200 text-sm leading-relaxed">{vieInterpretation.opportunity}</p>
                </div>
                {selectedTopic.suggested_prompt && (
                  <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <p className="text-gray-400 font-semibold text-xs uppercase tracking-wider mb-2 flex items-center gap-1"><Zap className="w-3 h-3" />Suggested Angle</p>
                    <p className="text-gray-200 text-sm italic">"{selectedTopic.suggested_prompt}"</p>
                  </div>
                )}
              </div>
            )}
          </div>
          <button onClick={handleGoToModels} disabled={vieLoading} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>Choose Your Video Model →</button>
        </div>
      )}

      {stage === 'select-model' && selectedTopic && (
        <div className="px-6 py-10" style={{ maxWidth: '900px', margin: '0 auto' }} data-blaze-section="model-selection">
          <button onClick={() => setStage('vie-score')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"><ArrowLeft className="w-4 h-4" />Back to VIE analysis</button>
          {(() => {
            const rec = getDurationRecommendation(selectedTopic, creatorMemory?.primary_platform || null);
            const arRec = getAspectRatioRec(creatorMemory?.primary_platform || null);
            const earning = getEarningOpportunity(selectedTopic.virality_score);
            return (
              <div className="rounded-xl p-5 mb-6" style={{ backgroundColor: 'rgba(34,211,238,0.04)', border: '1px solid rgba(34,211,238,0.2)' }}>
                <div className="flex items-center gap-2 mb-4"><Timer className="w-4 h-4 text-cyan-400" /><p className="text-cyan-400 text-xs font-semibold uppercase tracking-wider">Video Intelligence Specification</p></div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <p className="text-gray-500 text-xs mb-1">⏱ Recommended Duration</p>
                    <p className="text-white font-bold text-lg">{rec.min}–{rec.max}s</p>
                    <p className="text-gray-500 text-xs mt-1 leading-relaxed">{rec.rationale}</p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <p className="text-gray-500 text-xs mb-1">📐 Aspect Ratio</p>
                    <p className="text-white font-bold text-lg">{arRec.ratio}</p>
                    <p className="text-gray-500 text-xs mt-1">{arRec.label}</p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <p className="text-gray-500 text-xs mb-1">💰 Earning Opportunity</p>
                    <p className="font-bold text-lg" style={{ color: '#f59e0b' }}>{earning}</p>
                    <p className="text-gray-500 text-xs mt-1">VIE {selectedTopic.virality_score} · {selectedTopic.category}</p>
                  </div>
                </div>
              </div>
            );
          })()}
          {creditBalance !== null && (
            <div className="flex items-center justify-between gap-4 mb-6" style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.08), rgba(168,85,247,0.06))', border: '1px solid rgba(34,211,238,0.35)', borderRadius: '12px', padding: '14px 18px' }}>
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <div>
                  <p style={{ color: '#22d3ee', fontWeight: 800, fontSize: '16px' }}>{creditBalance.toLocaleString()} credits available</p>
                  <p className="text-gray-500 text-xs capitalize">{creditTier.replace('_', ' ')} plan</p>
                </div>
              </div>
              <button onClick={() => navigate('/pricing')} className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all" style={{ backgroundColor: 'rgba(34,211,238,0.1)', color: '#22d3ee', border: '1px solid rgba(34,211,238,0.3)' }}>Get More Credits</button>
            </div>
          )}
          <div className="rounded-xl p-4 mb-8 flex items-center gap-4" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0" style={{ border: `2px solid ${getScoreColor(selectedTopic.virality_score)}`, color: getScoreColor(selectedTopic.virality_score) }}>{selectedTopic.virality_score}</div>
            <div>
              <p className="text-white font-semibold text-sm">{selectedTopic.topic_name}</p>
              <p className="text-gray-500 text-xs">{selectedTopic.category} · Select a model to generate your video</p>
            </div>
          </div>
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Choose Your Video Model</h2>
            <p className="text-gray-400 text-sm">Each tier delivers different quality and cost. Higher virality scores benefit from higher tiers.</p>
          </div>
          {loadingModels ? <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /></div> : (
            <div className="space-y-8">
              {(['economy', 'pro', 'supreme'] as const).map(tier => {
                const tierModels = modelsByTier(tier);
                if (tierModels.length === 0) return null;
                const config = TIER_CONFIG[tier];
                const recommended = getRecommendedModel();
                return (
                  <div key={tier}>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-xl">{config.icon}</span>
                      <h3 className="text-white font-bold text-lg">{config.label}</h3>
                      <div className="flex-1 h-px" style={{ backgroundColor: config.border }} />
                      <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: config.bg, color: config.color, border: `1px solid ${config.border}` }}>{config.description}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {tierModels.map(model => {
                        const isSelected = selectedModel?.id === model.id;
                        const isRecommended = recommended?.id === model.id;
                        const previewCost = calcCreditCost(model, selectedDuration, audioEnabled);
                        const canAfford = creditBalance === null || creditBalance >= previewCost;
                        return (
                          <div key={model.id} onClick={() => setSelectedModel(model)} className="rounded-xl p-4 cursor-pointer transition-all hover:scale-[1.02] relative" style={{ backgroundColor: isSelected ? config.bg : 'rgba(255,255,255,0.04)', border: isSelected ? `2px solid ${config.color}` : '1px solid rgba(255,255,255,0.1)', opacity: canAfford ? 1 : 0.6 }}>
                            {isRecommended && <div className="absolute -top-2 left-4 text-xs px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: config.color, color: '#0a0a1a' }}>Recommended</div>}
                            {isSelected && <div className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center" style={{ backgroundColor: config.color }}><Check className="w-3 h-3 text-black" /></div>}
                            <p className="text-white font-bold text-sm mb-1 pr-6">{model.display_name}</p>
                            <p className="text-gray-400 text-xs mb-3 line-clamp-2">{model.best_for}</p>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1"><CreditCard className="w-3 h-3" style={{ color: canAfford ? config.color : '#ef4444' }} /><span className="text-xs font-bold" style={{ color: canAfford ? config.color : '#ef4444' }}>~{previewCost} credits / {selectedDuration}s</span></div>
                              {!canAfford && <span className="text-xs text-red-400 font-semibold">Low credits</span>}
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1"><DollarSign className="w-3 h-3 text-gray-500" /><span className="text-xs font-semibold" style={{ color: config.color }}>{formatPrice(model)}</span></div>
                              {model.has_audio && <div className="flex items-center gap-1 text-xs text-amber-400"><Mic className="w-3 h-3" /><span>Audio capable</span></div>}
                            </div>
                            <div className="mt-3">
                              <div className="flex justify-between text-xs text-gray-600 mb-1"><span>Quality</span><span>{model.quality_score}/100</span></div>
                              <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}><div className="h-full rounded-full" style={{ width: `${model.quality_score}%`, backgroundColor: config.color }} /></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="mt-10">
            <button onClick={handleGoToPrompt} disabled={!selectedModel} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed" style={{ background: selectedModel ? 'linear-gradient(135deg, #ec4899, #f97316)' : 'rgba(255,255,255,0.1)' }}>
              {selectedModel ? `Continue with ${selectedModel.display_name} →` : 'Select a model to continue'}
            </button>
          </div>
        </div>
      )}

      {stage === 'prompt-questions' && selectedTopic && selectedModel && (
        <div className="px-6 py-10" style={{ maxWidth: '800px', margin: '0 auto' }} data-blaze-section="questions">
          <button onClick={() => setStage('select-model')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"><ArrowLeft className="w-4 h-4" />Back to model selection</button>
          <div className="rounded-xl p-4 mb-8 flex items-center gap-4" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0" style={{ border: `2px solid ${getScoreColor(selectedTopic.virality_score)}`, color: getScoreColor(selectedTopic.virality_score) }}>{selectedTopic.virality_score}</div>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">{selectedTopic.topic_name}</p>
              <p className="text-gray-500 text-xs">{selectedModel.display_name} · {selectedModel.tier} tier</p>
            </div>
            <div className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: TIER_CONFIG[selectedModel.tier as keyof typeof TIER_CONFIG]?.bg || 'rgba(255,255,255,0.05)', color: TIER_CONFIG[selectedModel.tier as keyof typeof TIER_CONFIG]?.color || '#9ca3af', border: `1px solid ${TIER_CONFIG[selectedModel.tier as keyof typeof TIER_CONFIG]?.border || 'rgba(255,255,255,0.1)'}` }}>
              {TIER_CONFIG[selectedModel.tier as keyof typeof TIER_CONFIG]?.icon} {selectedModel.display_name}
            </div>
          </div>
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">4 Questions → Your Video Prompt</h2>
            <p className="text-gray-400 text-sm">Claude will engineer a production-grade fal.ai prompt from your answers</p>
          </div>
          <div className="space-y-6 mb-8">

            {/* Q1 — Content Angle */}
            <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <p className="text-white font-semibold mb-1">1. What's your content angle?</p>
              <p className="text-gray-500 text-xs mb-4">How you'll approach this topic</p>
              {aiOptionsLoading && <div className="flex items-center gap-2 py-4"><div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /><span className="text-gray-400 text-xs">Claude is ranking options for this topic...</span></div>}
              {!aiOptionsLoading && aiOptions?.angles && (
                <div className="space-y-2 mb-4">
                  {aiOptions.angles.map((option, idx) => (
                    <button key={option.label} onClick={() => { setContentAngle(option.label); setShowAnglePushback(false); }} className="w-full p-3 rounded-lg text-left transition-all" style={{ backgroundColor: contentAngle === option.label ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.04)', border: contentAngle === option.label ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.08)' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white text-xs font-semibold">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '  '} {option.label}</span>
                        <span className="text-cyan-400 text-xs font-bold">{option.matchPct}% viral match</span>
                      </div>
                      <p className="text-gray-500 text-xs">{option.reason}</p>
                    </button>
                  ))}
                </div>
              )}
              {!aiOptionsLoading && !aiOptions?.angles && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                  {CONTENT_ANGLES.map(angle => (<button key={angle} onClick={() => setContentAngle(angle)} className="p-3 rounded-lg text-xs text-left transition-all" style={{ backgroundColor: contentAngle === angle ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.04)', border: contentAngle === angle ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.08)', color: contentAngle === angle ? '#22d3ee' : '#9ca3af' }}>{angle}</button>))}
                </div>
              )}
              {!showAnglePushback ? (
                <button onClick={() => setShowAnglePushback(true)} className="text-xs text-gray-500 hover:text-gray-300 transition-colors underline">None of these feel right — tell Claude your thinking →</button>
              ) : (
                <div className="mt-3 space-y-2">
                  <textarea value={anglePushback} onChange={(e) => setAnglePushback(e.target.value)} placeholder="e.g. I want to approach this from a parent's perspective..." rows={2} className="w-full px-3 py-2 rounded-lg text-xs text-white placeholder-gray-600 resize-none focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <div className="flex gap-2">
                    <button onClick={() => { if (selectedTopic) fetchAIOptions(selectedTopic, anglePushback, ''); }} disabled={anglePushback.trim().length < 5} className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>Refine Options →</button>
                    <button onClick={() => { setShowAnglePushback(false); setContentAngle(''); }} className="px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white transition-colors" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button>
                  </div>
                  <p className="text-gray-600 text-xs">Or write your own below — no AI required.</p>
                  <input value={contentAngle} onChange={(e) => setContentAngle(e.target.value)} placeholder="Type your own angle..." className="w-full px-3 py-2 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                </div>
              )}
            </div>

            {/* Q2 — Visual Style */}
            <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <p className="text-white font-semibold mb-1">2. What's the visual style?</p>
              <p className="text-gray-500 text-xs mb-4">The look and feel of your video</p>
              {aiOptionsLoading && <div className="flex items-center gap-2 py-4"><div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" /><span className="text-gray-400 text-xs">Analyzing best styles for this topic...</span></div>}
              {!aiOptionsLoading && aiOptions?.styles && (
                <div className="space-y-2 mb-4">
                  {aiOptions.styles.map((option, idx) => (
                    <button key={option.label} onClick={() => { setVisualStyle(option.label); setShowStylePushback(false); }} className="w-full p-3 rounded-lg text-left transition-all" style={{ backgroundColor: visualStyle === option.label ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.04)', border: visualStyle === option.label ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.08)' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white text-xs font-semibold">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '  '} {option.label}</span>
                        <span className="text-purple-400 text-xs font-bold">{option.matchPct}% viral match</span>
                      </div>
                      <p className="text-gray-500 text-xs">{option.reason}</p>
                    </button>
                  ))}
                </div>
              )}
              {!aiOptionsLoading && !aiOptions?.styles && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-4">
                  {VISUAL_STYLES.map(style => (<button key={style} onClick={() => setVisualStyle(style)} className="p-3 rounded-lg text-xs text-left transition-all" style={{ backgroundColor: visualStyle === style ? 'rgba(168,85,247,0.15)' : 'rgba(255,255,255,0.04)', border: visualStyle === style ? '1px solid #a855f7' : '1px solid rgba(255,255,255,0.08)', color: visualStyle === style ? '#a855f7' : '#9ca3af' }}>{style}</button>))}
                </div>
              )}
              {!showStylePushback ? (
                <button onClick={() => setShowStylePushback(true)} className="text-xs text-gray-500 hover:text-gray-300 transition-colors underline">None of these feel right — tell Claude your thinking →</button>
              ) : (
                <div className="mt-3 space-y-2">
                  <textarea value={stylePushback} onChange={(e) => setStylePushback(e.target.value)} placeholder="e.g. I want something more lo-fi and authentic..." rows={2} className="w-full px-3 py-2 rounded-lg text-xs text-white placeholder-gray-600 resize-none focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <div className="flex gap-2">
                    <button onClick={() => { if (selectedTopic) fetchAIOptions(selectedTopic, '', stylePushback); }} disabled={stylePushback.trim().length < 5} className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>Refine Options →</button>
                    <button onClick={() => { setShowStylePushback(false); setVisualStyle(''); }} className="px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white transition-colors" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>Cancel</button>
                  </div>
                  <p className="text-gray-600 text-xs">Or write your own below — no AI required.</p>
                  <input value={visualStyle} onChange={(e) => setVisualStyle(e.target.value)} placeholder="Type your own style..." className="w-full px-3 py-2 rounded-lg text-xs text-white placeholder-gray-600 focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                </div>
              )}
            </div>

            {/* Q3 — Opening Hook */}
            <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <p className="text-white font-semibold mb-1">3. What happens in the first 3 seconds?</p>
              <p className="text-gray-500 text-xs mb-4">Your opening hook — the most important moment</p>
              {aiOptionsLoading && <div className="flex items-center gap-2 py-4"><div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" /><span className="text-gray-400 text-xs">Claude is writing hooks for this topic...</span></div>}
              {!aiOptionsLoading && aiOptions?.hooks && (
                <div className="space-y-2 mb-4">
                  {aiOptions.hooks.map((option, idx) => (
                    <button key={option.label} onClick={() => { setOpeningHook(option.label); setShowHookPushback(false); }} className="w-full p-3 rounded-lg text-left transition-all" style={{ backgroundColor: openingHook === option.label ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.04)', border: openingHook === option.label ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.08)' }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-white text-xs font-semibold">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} Hook {idx + 1}</span>
                        <span className="text-amber-400 text-xs font-bold">{option.matchPct}% scroll-stop rate</span>
                      </div>
                      <p className="text-gray-200 text-xs italic mb-1">"{option.label}"</p>
                      <p className="text-gray-500 text-xs">{option.reason}</p>
                    </button>
                  ))}
                </div>
              )}
              {!showHookPushback ? <button onClick={() => setShowHookPushback(true)} className="text-xs text-gray-500 hover:text-gray-300 transition-colors underline mb-3 block">Write your own hook instead →</button> : null}
              <div className={!aiOptions?.hooks || showHookPushback ? 'block' : 'mt-3'}>
                {showHookPushback && <p className="text-gray-500 text-xs mb-2">Write your own opening hook:</p>}
                <textarea value={openingHook} onChange={(e) => setOpeningHook(e.target.value)} placeholder={aiOptions?.hooks ? 'Or type your own opening hook here...' : `e.g. "Close-up of a phone screen showing a message..."`} rows={3} className="w-full px-4 py-3 rounded-lg text-sm text-white placeholder-gray-600 resize-none focus:outline-none" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
                <p className="text-xs text-gray-600 mt-2">{openingHook.length} characters</p>
              </div>
            </div>

            {/* Q4 — Duration + Audio Decision (S79 Task 3) */}
            <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-white font-semibold">4. Video Duration & Audio</p>
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(34,211,238,0.1)', color: '#22d3ee' }}>{selectedDuration}s · {audioEnabled ? 'Audio ON' : 'No audio'}</span>
              </div>
              <p className="text-gray-500 text-xs mb-4">How long should your video be, and do you want native audio?</p>
              {(() => {
                const rec = getDurationRecommendation(selectedTopic, creatorMemory?.primary_platform || null);
                const presets = getDurationPresetsForTier(selectedModel.tier);
                const costNoAudio = calcCreditCost(selectedModel, selectedDuration, false);
                const costWithAudio = calcCreditCost(selectedModel, selectedDuration, true);
                return (
                  <>
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {presets.map(d => {
                        const isSelected = selectedDuration === d;
                        const isRecommended = d === presets.reduce((prev, curr) => Math.abs(curr - rec.ideal) < Math.abs(prev - rec.ideal) ? curr : prev);
                        return (
                          <button key={d} onClick={() => setSelectedDuration(d)} className="relative px-4 py-2 rounded-lg text-sm font-bold transition-all" style={{ backgroundColor: isSelected ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.05)', border: isSelected ? '1px solid #22d3ee' : '1px solid rgba(255,255,255,0.1)', color: isSelected ? '#22d3ee' : '#9ca3af' }}>
                            {d}s
                            {isRecommended && <span className="absolute -top-1.5 -right-1.5 text-xs px-1 rounded-full font-bold" style={{ backgroundColor: '#22d3ee', color: '#0a0a1a', fontSize: '9px' }}>✓</span>}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-gray-600 text-xs mb-4">✓ = Best available duration for {selectedModel.tier} tier · {rec.rationale}</p>
                    {rec.ideal > Math.max(...presets) && (
                      <p className="text-amber-400 text-xs mb-4">⚠ This content performs best at {rec.min}–{rec.max}s — available on Pro and Supreme models.</p>
                    )}

                    {/* S79 Task 3 — Audio Decision Card */}
                    {selectedModel.has_audio && (
                      <div className="rounded-lg p-4 mt-2" style={{ backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)' }} data-blaze-section="audio-decision">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Mic className="w-4 h-4 text-amber-400" />
                            <p className="text-white text-sm font-semibold">Native Audio</p>
                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>{selectedModel.display_name} supports audio</span>
                          </div>
                          <button
                            onClick={() => setAudioEnabled(prev => !prev)}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                            style={{ backgroundColor: audioEnabled ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.06)', border: audioEnabled ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.12)', color: audioEnabled ? '#f59e0b' : '#9ca3af' }}
                          >
                            {audioEnabled ? <><Volume2 className="w-3 h-3" />Audio ON</> : <><VolumeX className="w-3 h-3" />Audio OFF</>}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 rounded-lg" style={{ backgroundColor: audioEnabled ? 'rgba(255,255,255,0.03)' : 'rgba(34,211,238,0.08)', border: audioEnabled ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(34,211,238,0.2)' }}>
                            <p className="text-xs font-semibold mb-1" style={{ color: audioEnabled ? '#6b7280' : '#22d3ee' }}>🔇 No Audio</p>
                            <p className="text-white font-black text-lg">{costNoAudio} credits</p>
                            <p className="text-gray-500 text-xs">Video only · faster render</p>
                          </div>
                          <div className="p-3 rounded-lg" style={{ backgroundColor: audioEnabled ? 'rgba(245,158,11,0.08)' : 'rgba(255,255,255,0.03)', border: audioEnabled ? '1px solid rgba(245,158,11,0.2)' : '1px solid rgba(255,255,255,0.06)' }}>
                            <p className="text-xs font-semibold mb-1" style={{ color: audioEnabled ? '#f59e0b' : '#6b7280' }}>🎵 With Audio</p>
                            <p className="text-white font-black text-lg">{costWithAudio} credits</p>
                            <p className="text-gray-500 text-xs">Native sound · max virality</p>
                          </div>
                        </div>
                        {audioEnabled && <p className="text-amber-400 text-xs mt-2">✓ Audio enabled — {costWithAudio - costNoAudio} additional credits for native sound.</p>}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

          </div>

          <button onClick={generatePrompt} disabled={!canGeneratePrompt || promptLoading} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3" style={{ background: canGeneratePrompt ? 'linear-gradient(135deg, #ec4899, #f97316)' : 'rgba(255,255,255,0.1)' }}>
            {promptLoading ? <><Loader2 className="w-5 h-5 animate-spin" />Engineering your prompt...</> : <><Wand2 className="w-5 h-5" />Generate My Video Prompt →</>}
          </button>

          {generatedPrompt && !promptLoading && (
            <div className="mt-8 space-y-4">
              <div className="rounded-xl p-6" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)' }}>
                <div className="flex items-center gap-2 mb-4"><Wand2 className="w-5 h-5 text-amber-400" /><h3 className="text-white font-bold">Your Production Prompt</h3><span className="ml-auto text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>Powered by Claude AI</span></div>
                <div className="p-4 rounded-lg mb-4" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-gray-300 text-sm leading-relaxed">{generatedPrompt.prompt}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}><p className="text-gray-500 text-xs mb-1">Negative Prompt</p><p className="text-gray-400 text-xs">{generatedPrompt.negative_prompt}</p></div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}><p className="text-gray-500 text-xs mb-1">Specs</p><p className="text-gray-400 text-xs">{generatedPrompt.aspect_ratio} · {selectedDuration}s · {audioEnabled ? '🎵 Audio' : '🔇 No audio'}</p></div>
                </div>
                {generatedPrompt.director_note && (
                  <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)' }}>
                    <p className="text-amber-400 text-xs font-semibold mb-1">Director's Note</p>
                    <p className="text-gray-300 text-xs italic">{generatedPrompt.director_note}</p>
                  </div>
                )}
              </div>
              {creditCostForGeneration !== null && (
                <div className="rounded-xl p-4 flex items-center justify-between gap-4" style={{ backgroundColor: insufficientCredits ? 'rgba(239,68,68,0.05)' : 'rgba(34,211,238,0.05)', border: `1px solid ${insufficientCredits ? 'rgba(239,68,68,0.3)' : 'rgba(34,211,238,0.2)'}` }}>
                  <div className="flex items-center gap-3">
                    {insufficientCredits ? <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" /> : <CreditCard className="w-5 h-5 text-cyan-400 flex-shrink-0" />}
                    <div>
                      <p className="text-white text-sm font-semibold">{insufficientCredits ? `Insufficient credits — need ${creditCostForGeneration}, have ${creditBalance}` : `This video will cost ${creditCostForGeneration} credits`}</p>
                      <p className="text-gray-500 text-xs">{insufficientCredits ? 'Top up credits or upgrade your plan to generate this video' : `${creditBalance !== null ? creditBalance - creditCostForGeneration : '—'} credits remaining after generation`}</p>
                    </div>
                  </div>
                  {insufficientCredits && <button onClick={() => navigate('/pricing')} className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>Get Credits →</button>}
                </div>
              )}
              {creditBalance !== null && creditBalance < 200 && user?.id && (
                <CreditTopUp currentCredits={creditBalance} userId={user.id} />
              )}
              <button onClick={() => setShowGenerateConfirm(true)} disabled={insufficientCredits} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed" style={{ background: insufficientCredits ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, #ec4899, #f97316)' }}>
                {insufficientCredits ? 'Insufficient Credits' : 'Generate My Video →'}
              </button>
              {showGenerateConfirm && selectedTopic && selectedModel && generatedPrompt && (
                <div className="rounded-2xl overflow-hidden mt-4" style={{ border: '2px solid rgba(34,211,238,0.4)', backgroundColor: 'rgba(10,10,26,0.98)' }}>
                  <div className="flex items-center gap-3 px-5 py-4" style={{ backgroundColor: 'rgba(34,211,238,0.08)', borderBottom: '1px solid rgba(34,211,238,0.15)' }}>
                    <video src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4" autoPlay loop muted playsInline className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                    <div><p className="text-cyan-400 font-bold text-sm">Blaze · Mission Confirmation</p><p className="text-gray-500 text-xs">Review before credits are spent</p></div>
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <p className="text-gray-500 text-xs mb-1">Trend</p>
                        <p className="text-white text-sm font-semibold leading-tight">{selectedTopic.topic_name}</p>
                        <p className="text-xs mt-1" style={{ color: getScoreColor(selectedTopic.virality_score) }}>VIE {selectedTopic.virality_score}/10</p>
                      </div>
                      <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <p className="text-gray-500 text-xs mb-1">Model</p>
                        <p className="text-white text-sm font-semibold">{selectedModel.display_name}</p>
                        <p className="text-gray-500 text-xs mt-1 capitalize">{selectedModel.tier} tier</p>
                      </div>
                      <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <p className="text-gray-500 text-xs mb-1">Duration & Audio</p>
                        <p className="text-white text-sm font-semibold">{selectedDuration}s · {audioEnabled ? '🎵 Audio' : '🔇 Silent'}</p>
                        <p className="text-gray-500 text-xs mt-1">{generatedPrompt.aspect_ratio} format</p>
                      </div>
                      <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.2)' }}>
                        <p className="text-gray-500 text-xs mb-1">Credit Cost</p>
                        <p className="text-white text-xl font-black">{creditCostForGeneration} <span className="text-sm font-normal text-gray-400">credits</span></p>
                        <p className="text-cyan-400 text-xs mt-1">{creditBalance !== null ? `${creditBalance - (creditCostForGeneration || 0)} remaining` : '—'}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)' }}>
                      <p className="text-amber-400 text-xs font-semibold mb-1">Angle · Style · Hook</p>
                      <p className="text-gray-300 text-xs">{contentAngle} · {visualStyle}</p>
                      <p className="text-gray-400 text-xs mt-1 italic">"{openingHook.substring(0, 80)}{openingHook.length > 80 ? '...' : ''}"</p>
                    </div>
                    {generatedPrompt.director_note && (
                      <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.2)' }}>
                        <p className="text-purple-400 text-xs font-semibold mb-1">🎬 Director's Note</p>
                        <p className="text-gray-200 text-xs italic leading-relaxed">{generatedPrompt.director_note}</p>
                      </div>
                    )}
                    <div className="flex gap-3 pt-1">
                      <button onClick={() => setShowGenerateConfirm(false)} className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all hover:bg-white/10" style={{ backgroundColor: 'rgba(255,255,255,0.06)', color: '#9ca3af', border: '1px solid rgba(255,255,255,0.1)' }}>← Go Back</button>
                      <button onClick={startGeneration} className="flex-1 py-3 px-8 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>Confirm — Generate Now 🔥</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {stage === 'generating' && selectedTopic && selectedModel && generatedPrompt && (
        <div className="px-6 py-10" style={{ maxWidth: '800px', margin: '0 auto' }} data-blaze-section="generation-progress">
          {generationError && (
            <div className="rounded-xl p-6 mb-6 text-center" style={{ backgroundColor: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <p className="text-red-400 font-semibold mb-2">Generation Failed</p>
              <p className="text-gray-400 text-sm mb-4">{generationError}</p>
              <button onClick={() => setStage('prompt-questions')} className="px-6 py-2 rounded-lg text-sm font-semibold text-white" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>Try Again</button>
            </div>
          )}
          {generationComplete && videoUrl && (
            <div className="space-y-6">
              <div className="text-center mb-4">
                <p className="text-cyan-400 text-xs uppercase tracking-widest mb-2 font-semibold">Your Video Is Ready</p>
                <h2 className="text-3xl font-black text-white">{selectedTopic.topic_name}</h2>
                {creditBalance !== null && <p className="text-gray-500 text-xs mt-2">{creditBalance.toLocaleString()} credits remaining</p>}
              </div>
              <div className="rounded-xl overflow-hidden mx-auto relative" style={{ maxWidth: '360px', border: '2px solid rgba(34,211,238,0.3)' }}>
                <video src={videoUrl} controls autoPlay loop playsInline className="w-full" style={{ aspectRatio: '9/16' }} />
                {(!userTier || userTier === 'free') && <div className="absolute bottom-4 right-4 px-3 py-2 rounded-lg text-white text-xs font-semibold pointer-events-none" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>viralbrain.video</div>}
              </div>
              {(!userTier || userTier === 'free') && (
                <div className="rounded-xl p-4 flex items-center justify-between gap-4" style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.2)' }}>
                  <div className="flex-1"><p className="text-white text-sm font-semibold mb-1">Upgrade to remove watermark and get more credits</p><p className="text-gray-400 text-xs">Creator plan — $19/mo, 600 credits/month</p></div>
                  <button onClick={() => navigate('/pricing')} className="px-6 py-2.5 rounded-lg font-semibold text-sm whitespace-nowrap transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>Upgrade Now</button>
                </div>
              )}
              {nextTopic && (
                <div className="rounded-xl p-4 flex items-center gap-4" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-black text-lg" style={{ border: `2px solid ${getScoreColor(nextTopic.virality_score)}`, color: getScoreColor(nextTopic.virality_score) }}>{nextTopic.virality_score}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-0.5">Blaze · Your Next Opportunity</p>
                    <p className="text-white font-bold text-sm truncate">{nextTopic.topic_name}</p>
                    <p className="text-gray-500 text-xs">{nextTopic.category} · {getTrajectoryLabel(nextTopic.trajectory)}</p>
                  </div>
                  <button onClick={() => { handleSelectTopic(nextTopic); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all hover:opacity-90 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #22d3ee, #a855f7)', color: 'white' }}>Create This →</button>
                </div>
              )}
              <button onClick={() => setStage('content-package')} className="w-full py-4 rounded-xl font-bold text-white text-lg transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)' }}>Get Your Launch Strategy →</button>
            </div>
          )}
          {!generationComplete && !generationError && (
            <div className="space-y-6">
              <div className="rounded-xl p-4 flex items-center gap-4" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0" style={{ border: `2px solid ${getScoreColor(selectedTopic.virality_score)}`, color: getScoreColor(selectedTopic.virality_score) }}>{selectedTopic.virality_score}</div>
                <div className="flex-1">
                  <p className="text-white font-semibold text-sm">{selectedTopic.topic_name}</p>
                  <p className="text-gray-500 text-xs">{selectedModel.display_name} · {selectedDuration}s{audioEnabled ? ' · 🎵 Audio' : ''} · generating now</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-mono text-sm">{elapsed}s</p>
                  <p className="text-gray-600 text-xs">~{Math.max(0, estimatedDuration - elapsed)}s left</p>
                </div>
              </div>
              {generationStillProcessing && (
                <div className="rounded-xl p-4 flex items-center gap-3" style={{ backgroundColor: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.25)' }}>
                  <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0 animate-pulse" />
                  <div>
                    <p className="text-amber-400 font-semibold text-sm">Still rendering — hang tight</p>
                    <p className="text-gray-500 text-xs">{selectedModel.display_name} is processing a complex scene. High-quality renders can take 5–8 minutes.</p>
                  </div>
                </div>
              )}
              <div className="flex flex-col items-center py-6">
                <div className="relative w-16 h-16 mb-4">
                  <div className="absolute inset-0 rounded-full bg-cyan-400 opacity-20 animate-ping" />
                  <div className="relative w-16 h-16 rounded-full bg-cyan-400 opacity-60 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                </div>
                <p className="text-cyan-400 text-sm font-semibold mb-2">{selectedModel.display_name} is rendering your video</p>
                <p className="text-gray-400 text-xs italic mb-2 text-center px-4" style={{ minHeight: '40px' }}>{
                  elapsed < 18
                    ? `Act I — ${selectedTopic.topic_name} is in the render queue. ${selectedModel.display_name} is building your video frame by frame. Every second you wait here is a second your competitors haven't started.`
                    : elapsed < 40
                    ? `Act II — Timing intelligence: ${(selectedTopic.trajectory || '').toLowerCase().includes('peak') ? 'This trend is peaking — you have a 6–12 hour window to be a first mover.' : (selectedTopic.trajectory || '').toLowerCase().includes('rising') ? 'This trend is rising fast — post within 12 hours for maximum algorithm reach.' : 'This trend has a 24–48 hour deployment window — optimize before you post.'}`
                    : elapsed < 68
                    ? `Act III — Platform strategy: Post ${(creatorMemory?.primary_platform || '').toLowerCase().includes('youtube') ? 'YouTube Shorts first, then TikTok within 2 hours — YouTube compounds search traffic for weeks.' : (creatorMemory?.primary_platform || '').toLowerCase().includes('instagram') ? 'Reels first, then TikTok within 2 hours — Instagram is rewarding first movers harder than ever.' : 'TikTok first, then Reels within 2 hours, Shorts third — first-mover creators capture 80% of total trend views.'}`
                    : `Act IV — Final frames rendering. Your Launch Strategy is ready: 3 caption variants, platform-specific hashtag stacks, and optimal posting times. Post the moment this video is in your camera roll.`
                }</p>
                <p className="text-gray-500 text-xs">Rendering for {elapsed}s</p>
              </div>

              {/* Blaze Modes Panel */}
              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(34,211,238,0.2)' }}>
                <div className="flex items-center gap-3 px-4 py-3" style={{ backgroundColor: 'rgba(34,211,238,0.08)', borderBottom: '1px solid rgba(34,211,238,0.15)' }}>
                  <video src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4" autoPlay loop muted playsInline className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                  <div>
                    <p className="text-cyan-400 font-bold text-sm">Blaze</p>
                    <p className="text-gray-500 text-xs">Creator's Concierge · Strategy Session</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    <span className="text-cyan-400 text-xs">Live</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 px-3 py-2" style={{ backgroundColor: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  {(['mission', 'brief', 'debrief'] as const).map(mode => (
                    <button key={mode} onClick={() => setBlazeMode(mode)} className="px-3 py-1.5 rounded-md text-xs font-semibold transition-all" style={{ backgroundColor: blazeMode === mode ? 'rgba(34,211,238,0.15)' : 'transparent', color: blazeMode === mode ? '#22d3ee' : '#6b7280' }}>
                      {mode === 'mission' ? '🎯 Mission' : mode === 'brief' ? '📋 Brief' : '🎬 Debrief'}
                    </button>
                  ))}
                  <span className="ml-auto text-gray-600 text-xs">{blazeMode === 'mission' ? 'Live strategy' : blazeMode === 'brief' ? 'Quick reference' : 'Session summary'}</span>
                </div>
                <div className="p-4 space-y-3" style={{ backgroundColor: 'rgba(0,0,0,0.3)', minHeight: '180px' }}>
                  {blazeMode === 'mission' && (
                    <>
                      {blazeMessages.length === 0 && (
                        <div className="flex items-center gap-2 py-4">
                          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      )}
                      {blazeMessages.map((msg, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold" style={{ backgroundColor: 'rgba(34,211,238,0.2)', color: '#22d3ee' }}>B</div>
                          <div className="flex-1 rounded-xl rounded-tl-none px-4 py-3 text-sm text-gray-200 leading-relaxed" style={{ backgroundColor: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.12)' }}>{msg}</div>
                        </div>
                      ))}
                    </>
                  )}
                  {blazeMode === 'brief' && (
                    <div className="py-1">
                      <p className="text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-3">Deployment Brief</p>
                      <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.15)' }}>
                        <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">{getBlazeBrief()}</p>
                      </div>
                    </div>
                  )}
                  {blazeMode === 'debrief' && (
                    <div className="py-1">
                      <p className="text-purple-400 text-xs font-semibold uppercase tracking-wider mb-3">Session Debrief</p>
                      {!generationComplete && <p className="text-gray-600 text-xs italic mb-3">Full debrief available once your video renders...</p>}
                      <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.15)' }}>
                        <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">{getBlazeDebrief()}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {stage === 'content-package' && selectedTopic && selectedModel && (
        <div className="px-6 py-10" style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div className="text-center mb-6">
            <Crown className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <h2 className="text-3xl font-black text-white mb-2">Launch Strategy Package</h2>
            <p className="text-gray-400">Your complete content deployment blueprint</p>
          </div>

          {/* Launch Probability Score */}
          {(() => {
            const prob = calcLaunchProbability(selectedTopic, selectedModel, sessionMatchScore);
            return (
              <div className="rounded-xl p-5 mb-6 flex items-center gap-5" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: `1px solid ${prob.color}40` }}>
                <div className="flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center font-black text-xl" style={{ border: `3px solid ${prob.color}`, color: prob.color, backgroundColor: `${prob.color}10` }}>{prob.score}%</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1"><span className="text-lg">{prob.icon}</span><p className="text-white font-bold text-sm">{prob.label}</p></div>
                  <div className="w-full h-2 rounded-full overflow-hidden mb-1" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${prob.score}%`, backgroundColor: prob.color }} />
                  </div>
                  <p className="text-gray-500 text-xs">Based on VIE score, model quality, trend trajectory{sessionMatchScore !== null ? ', and your personal match' : ''}.</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0"><BarChart2 className="w-4 h-4 text-gray-600" /><p className="text-gray-600 text-xs uppercase tracking-wider">Launch Score</p></div>
              </div>
            );
          })()}

          {isFirstTimeUser && (
            <div className="mb-6 rounded-xl p-5 flex items-start gap-4" style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.2)' }}>
              <video src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/blaze_idle.mp4" autoPlay loop muted playsInline className="w-10 h-10 rounded-full object-cover flex-shrink-0" style={{ border: '1px solid rgba(34,211,238,0.3)' }} />
              <div className="flex-1">
                <p className="text-white text-sm font-semibold mb-1">Want your next session to be 3× more personal?</p>
                <p className="text-gray-400 text-xs mb-3">Tell Blaze about yourself — 2 minutes, 4 questions. Every recommendation gets sharper immediately.</p>
                <button onClick={() => { setIntakeStep(0); setStage('intake'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="px-4 py-2 rounded-lg text-xs font-semibold transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>Tell Blaze about me →</button>
              </div>
            </div>
          )}

          {videoUrl && (
            <div className="mb-8" data-blaze-section="results">
              <div className="rounded-xl overflow-hidden mx-auto relative" style={{ maxWidth: '320px', border: '2px solid rgba(34,211,238,0.3)' }}>
                <video src={videoUrl} controls loop playsInline className="w-full" style={{ aspectRatio: '9/16' }} />
                {(!userTier || userTier === 'free') && <div className="absolute bottom-4 right-4 px-3 py-2 rounded-lg text-white text-xs font-semibold pointer-events-none" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>viralbrain.video</div>}
              </div>
              {(!userTier || userTier === 'free') && (
                <div className="mt-4 rounded-xl p-4 flex items-center justify-between gap-4" style={{ backgroundColor: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.2)' }}>
                  <div className="flex-1"><p className="text-white text-sm font-semibold mb-1">Upgrade to remove watermark and get more credits</p><p className="text-gray-400 text-xs">Creator plan — $19/mo, 600 credits/month</p></div>
                  <button onClick={() => navigate('/pricing')} className="px-6 py-2.5 rounded-lg font-semibold text-sm whitespace-nowrap transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg,#00D4FF 0%,#9B1DFF 100%)', color: '#06080F' }}>Upgrade Now</button>
                </div>
              )}
            </div>
          )}

          {contentPackageLoading && <div className="flex flex-col items-center py-16 gap-4"><div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /><p className="text-gray-400">Generating your launch strategy...</p></div>}

          {/* S79 Task 1 — Platform-Specific Launch Packages */}
          {contentPackage && !contentPackageLoading && (() => {
            let parsed;
            try { parsed = typeof contentPackage.reply === 'string' ? JSON.parse(contentPackage.reply) : contentPackage.reply; }
            catch { parsed = { captionA: `Nobody talks about this part of ${selectedTopic.topic_name}... 🔥\n\nThis is exactly what everyone's missing. Drop a 💯 if you felt this.\n\n#${selectedTopic.topic_name.replace(/\s/g, '')} #viral #fyp`, captionB: `Wait... ${selectedTopic.topic_name} just got real.\n\nTag someone who needs to see this NOW.\n\n#trending #${selectedTopic.topic_name.replace(/\s/g, '')} #foryoupage` }; }

            const platformData = getPlatformPackage(activePlatformTab, selectedTopic, parsed.captionA, parsed.captionB);
            const captionC = generateCaptionC(selectedTopic, contentAngle);

            return (
              <div className="mb-8" data-blaze-section="launch-packages">
                {/* Platform Tab Selector */}
                <div className="flex items-center gap-1 mb-4 p-1 rounded-xl" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  {([
                    { id: 'tiktok' as PlatformTab, label: '🎵 TikTok', color: '#22d3ee' },
                    { id: 'reels' as PlatformTab, label: '📸 Reels', color: '#a855f7' },
                    { id: 'shorts' as PlatformTab, label: '▶ Shorts', color: '#ef4444' },
                  ]).map(platform => (
                    <button
                      key={platform.id}
                      onClick={() => setActivePlatformTab(platform.id)}
                      className="flex-1 py-2.5 rounded-lg text-xs font-bold transition-all"
                      style={{
                        backgroundColor: activePlatformTab === platform.id ? `${platform.color}20` : 'transparent',
                        color: activePlatformTab === platform.id ? platform.color : '#6b7280',
                        border: activePlatformTab === platform.id ? `1px solid ${platform.color}40` : '1px solid transparent',
                      }}
                    >
                      {platform.label}
                    </button>
                  ))}
                </div>

                {/* Captions: A, B, C */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {/* Caption A */}
                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white font-bold">Caption A</h3>
                      <button onClick={() => copyToClipboard(parsed.captionA || '', 'captionA')} className="p-2 rounded-lg transition-all hover:bg-white/10" style={{ color: copiedCard === 'captionA' ? '#22d3ee' : '#9ca3af' }}>
                        {copiedCard === 'captionA' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{parsed.captionA || '—'}</p>
                  </div>

                  {/* Caption B */}
                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white font-bold">Caption B</h3>
                      <button onClick={() => copyToClipboard(parsed.captionB || '', 'captionB')} className="p-2 rounded-lg transition-all hover:bg-white/10" style={{ color: copiedCard === 'captionB' ? '#22d3ee' : '#9ca3af' }}>
                        {copiedCard === 'captionB' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{parsed.captionB || '—'}</p>
                  </div>

                  {/* S79 Task 2 — Caption C: Brand/Agency */}
                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h3 className="text-white font-bold">Caption C</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(168,85,247,0.1)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.2)' }}>Brand / Agency</span>
                      </div>
                      <button onClick={() => copyToClipboard(captionC, 'captionC')} className="p-2 rounded-lg transition-all hover:bg-white/10" style={{ color: copiedCard === 'captionC' ? '#22d3ee' : '#9ca3af' }}>
                        {copiedCard === 'captionC' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{captionC}</p>
                    <p className="text-gray-600 text-xs mt-2">Professional tone — no emojis. Suitable for brand accounts and agency clients.</p>
                  </div>

                  {/* Platform-specific: Posting Strategy */}
                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white font-bold">Posting Strategy</h3>
                      <button onClick={() => copyToClipboard(platformData.posting, 'posting')} className="p-2 rounded-lg transition-all hover:bg-white/10" style={{ color: copiedCard === 'posting' ? '#22d3ee' : '#9ca3af' }}>
                        {copiedCard === 'posting' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{platformData.posting}</p>
                    <p className="text-amber-400 text-xs mt-2">💡 {platformData.tip}</p>
                  </div>
                </div>

                {/* Platform-specific: Hashtags + First Comment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white font-bold">Hashtag Stack</h3>
                      <button onClick={() => copyToClipboard(platformData.hashtags, 'hashtags')} className="p-2 rounded-lg transition-all hover:bg-white/10" style={{ color: copiedCard === 'hashtags' ? '#22d3ee' : '#9ca3af' }}>
                        {copiedCard === 'hashtags' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{platformData.hashtags}</p>
                  </div>

                  <div className="rounded-xl p-5" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-white font-bold">First Comment</h3>
                      <button onClick={() => copyToClipboard(platformData.firstComment, 'firstComment')} className="p-2 rounded-lg transition-all hover:bg-white/10" style={{ color: copiedCard === 'firstComment' ? '#22d3ee' : '#9ca3af' }}>
                        {copiedCard === 'firstComment' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">{platformData.firstComment}</p>
                    <p className="text-gray-500 text-xs mt-2">Post as your first comment immediately after publishing.</p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* VIE Factor Engineering Breakdown */}
          {contentAngle && visualStyle && openingHook && (
            <div className="rounded-xl p-5 mb-6" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-4 h-4 text-amber-400" />
                <p className="text-white font-bold text-sm">Why Your Video Is Engineered to Go Viral</p>
                <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(245,158,11,0.1)', color: '#f59e0b' }}>VIE Factor Analysis</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {getVieFactorBreakdown(selectedTopic, contentAngle, visualStyle, openingHook).map((factor, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg" style={{ backgroundColor: factor.covered ? 'rgba(34,211,238,0.04)' : 'rgba(255,255,255,0.02)', border: `1px solid ${factor.covered ? 'rgba(34,211,238,0.15)' : 'rgba(255,255,255,0.06)'}` }}>
                    <span className="text-sm flex-shrink-0 mt-0.5">{factor.covered ? '✅' : '○'}</span>
                    <div>
                      <p className="text-white text-xs font-semibold mb-0.5">{factor.label}</p>
                      <p className="text-gray-500 text-xs leading-relaxed">{factor.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Series Mode */}
          {isProOrAbove() ? (
            <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(168,85,247,0.2)' }}>
              <button onClick={() => setShowSeriesMode(prev => !prev)} className="w-full flex items-center gap-3 px-5 py-4 text-left transition-all hover:bg-white/5" style={{ backgroundColor: 'rgba(168,85,247,0.05)' }}>
                <ListVideo className="w-4 h-4 text-purple-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-white font-bold text-sm">🎬 Build a 3-Video Series from This Trend</p>
                  <p className="text-gray-500 text-xs">Compound your reach — series creators get 3–5× more follows per video</p>
                </div>
                <span className="text-gray-500 text-xs">{showSeriesMode ? '↑ Collapse' : '↓ Expand'}</span>
              </button>
              {showSeriesMode && (
                <div className="p-5 space-y-3" style={{ backgroundColor: 'rgba(168,85,247,0.03)' }}>
                  <p className="text-gray-500 text-xs mb-4">You've built Video 1. Here are the next 3 content angles that capitalize on the same trend wave — each one builds on your first video's audience.</p>
                  {getSeriesSuggestions(selectedTopic, contentAngle).map((s, i) => (
                    <div key={i} className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(168,85,247,0.15)' }}>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <p className="text-white text-sm font-semibold">{s.title}</p>
                        <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0" style={{ backgroundColor: 'rgba(168,85,247,0.12)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.2)' }}>{s.angle}</span>
                      </div>
                      <p className="text-gray-400 text-xs leading-relaxed">{s.description}</p>
                    </div>
                  ))}
                  <p className="text-gray-600 text-xs pt-2">Post Video 2 within 48 hours of Video 1 for maximum algorithm carry-over.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl p-5 flex items-center justify-between gap-4" style={{ backgroundColor: 'rgba(168,85,247,0.04)', border: '1px solid rgba(168,85,247,0.15)' }}>
              <div className="flex items-center gap-3">
                <ListVideo className="w-5 h-5 text-purple-400 flex-shrink-0" />
                <div>
                  <p className="text-white text-sm font-semibold">🎬 3-Video Series Mode</p>
                  <p className="text-gray-500 text-xs">Compound your reach with a series arc — available on Pro and above.</p>
                </div>
              </div>
              <button onClick={() => navigate('/pricing')} className="px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all hover:opacity-90" style={{ background: 'linear-gradient(135deg, #a855f7, #ec4899)', color: 'white' }}>Upgrade to Pro →</button>
            </div>
          )}

        </div>
      )}

    </div>
  );
}