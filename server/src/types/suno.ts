export interface SunoGenerateResponse {
  task_id: string;
  status?: string;
  message?: string;
}

export type SunoTaskStatus =
  | 'submitted'
  | 'pending'
  | 'generating'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface SunoTaskResultClip {
  clip_id: string;
  audio_url: string;
  image_url?: string;
  metadata?: Record<string, unknown>;
  variant?: 'A' | 'B';
}

export interface SunoTaskStatusResponse {
  task_id: string;
  status: SunoTaskStatus;
  created_at?: string;
  updated_at?: string;
  clips?: SunoTaskResultClip[];
  metadata?: Record<string, unknown>;
}
