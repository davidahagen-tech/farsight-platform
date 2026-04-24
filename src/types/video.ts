export type VideoStatus = 'pending' | 'processing' | 'complete' | 'failed';

export type RoastStyle =
  | 'Savage'
  | 'Playful'
  | 'Backhanded Compliment'
  | 'Sports Commentary'
  | 'Reality TV';

export type VoiceStyle =
  | 'Smooth Narrator'
  | 'Excited Host'
  | 'Deadpan Comic'
  | 'Sassy Commentator';

export type Tier = 'free' | 'video';

export interface Video {
  id: string;
  user_email: string;
  subject_name: string;
  roast_style: RoastStyle;
  voice_style: VoiceStyle;
  tier: Tier;
  script_text: string | null;
  audio_url: string | null;
  video_url: string | null;
  status: VideoStatus;
  created_at: string;
}

export interface VideoCreationRequest {
  subject_name: string;
  roast_style: RoastStyle;
  voice_style: VoiceStyle;
  user_email: string;
  tier: Tier;
}

export interface GenerationProgress {
  step: number;
  totalSteps: number;
  message: string;
}
