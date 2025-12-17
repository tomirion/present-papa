export type VocalGender = 'male' | 'female' | 'non-binary';
export type LyricLanguage = 'english' | 'german';

export interface SongBrief {
  subjectName: string;
  subjectDescriptor?: string;
  occasion?: string;
  aboutPerson: string;
  personalityTraits: string[];
  genre: string;
  singerGender: VocalGender;
  language: LyricLanguage;
  extraNotes?: string;
}

export interface SongDraft {
  title: string;
  lyrics: string;
  summary: string;
  hookIdeas: string[];
  vocalDirection: string;
}

export interface SongDraftBundle {
  draft: SongDraft;
  prompt: SunoPromptResult;
}

export interface SunoPromptResult {
  sunoPrompt: string;
  title: string;
  vibeTags: string[];
  vocalDirection: string;
}

export interface SettingsPayload {
  openAiApiKey?: string;
  googleApiKey?: string;
  aiProvider?: 'openai' | 'google';
  appLanguage?: LyricLanguage;
}

export interface SettingsResponse {
  openAiApiKeyStored: boolean;
  googleApiKeyStored: boolean;
  aiProvider: 'openai' | 'google';
  appLanguage: LyricLanguage;
}

export interface ProjectPayload {
  title: string;
  brief: SongBrief;
  lyrics: string;
  draft?: SongDraft;
  prompt?: SunoPromptResult;
}

export interface ProjectSummary {
  id: number;
  title: string;
  recipient: string;
  language: LyricLanguage;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectDetail extends ProjectSummary {
  brief: SongBrief;
  lyrics: string;
  draft?: SongDraft;
  prompt?: SunoPromptResult;
}
