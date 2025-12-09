export interface IdeationResult {
  title: string;
  lyrics: string;
  style: string;
  prompt: string;
  summary: string;
}

export interface SettingsPayload {
  sunoApiKey?: string;
  openAiApiKey?: string;
  googleApiKey?: string;
  aiProvider?: 'openai' | 'google';
  publicBaseUrl?: string;
}

export interface SettingsResponse {
  sunoApiKeyStored: boolean;
  openAiApiKeyStored: boolean;
  googleApiKeyStored: boolean;
  aiProvider: 'openai' | 'google';
  publicBaseUrl: string;
}

export interface NewTaskResponse {
  taskId: string;
}

export interface TaskStatusResponse {
  task: {
    suno_task_id: string;
    status: string;
    updated_at: string;
    response_payload?: string | null;
  };
  songs: SongRecord[];
}

export interface SongRecord {
  id: number;
  title: string;
  style: string | null;
  prompt: string | null;
  clip_a_url: string | null;
  clip_b_url: string | null;
  local_clip_a_path: string | null;
  local_clip_b_path: string | null;
  metadata: string | null;
  created_at: string;
  task_id?: number | null;
}
