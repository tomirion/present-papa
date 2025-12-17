export type VocalGender = 'male' | 'female' | 'non-binary';
export type LyricLanguage = 'english' | 'german';

export const isLyricLanguage = (value: string | undefined | null): value is LyricLanguage =>
  value === 'english' || value === 'german';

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

export interface SongRefinePayload {
  brief: SongBrief;
  lyrics: string;
  instruction: string;
}

export interface SunoPromptPayload {
  brief: SongBrief;
  lyrics: string;
  title?: string;
}

export interface SunoPromptResult {
  sunoPrompt: string;
  title: string;
  vibeTags: string[];
  vocalDirection: string;
}
