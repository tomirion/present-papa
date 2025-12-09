export type AiProvider = 'openai' | 'google';

export const isAiProvider = (value: string | undefined | null): value is AiProvider =>
  value === 'openai' || value === 'google';
