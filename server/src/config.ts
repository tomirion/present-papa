import path from 'path';

import dotenv from 'dotenv';

import { AiProvider, isAiProvider } from './types/providers';

dotenv.config();

const resolvePath = (maybePath: string | undefined, fallback: string) =>
  path.isAbsolute(maybePath ?? '') ? maybePath! : path.resolve(process.cwd(), maybePath ?? fallback);

const envProvider = process.env.AI_PROVIDER?.toLowerCase();
const defaultAiProvider: AiProvider = isAiProvider(envProvider)
  ? envProvider
  : 'openai';

export const config = {
  port: Number(process.env.PORT ?? 3000),
  sqlitePath: resolvePath(process.env.SQLITE_DATABASE_PATH, './data/app.db'),
  dataDir: resolvePath(process.env.DATA_DIR, './data/songs'),
  openAiModel: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
  pollingIntervalMs: Number(process.env.POLLING_INTERVAL_MS ?? 15000),
  sunoBaseUrl: process.env.SUNO_BASE_URL ?? 'https://api.sunoapi.org',
  callbackPath: process.env.CALLBACK_PATH ?? '/api/callback',
  defaultNegativeTags: process.env.SUNO_NEGATIVE_TAGS ?? 'Heavy Metal',
  defaultAiProvider,
  googleModel: process.env.GOOGLE_MODEL ?? 'gemini-1.5-flash'
};
