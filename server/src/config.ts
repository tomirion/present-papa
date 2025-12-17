import path from 'path';

import dotenv from 'dotenv';

import { AiProvider, isAiProvider } from './types/providers';
import { isLyricLanguage, LyricLanguage } from './types/openai';

dotenv.config();

const resolvePath = (maybePath: string | undefined, fallback: string) =>
  path.isAbsolute(maybePath ?? '') ? maybePath! : path.resolve(process.cwd(), maybePath ?? fallback);

const envProvider = process.env.AI_PROVIDER?.toLowerCase();
const defaultAiProvider: AiProvider = isAiProvider(envProvider)
  ? envProvider
  : 'openai';

const envAppLanguage = process.env.APP_LANGUAGE?.toLowerCase();
const defaultAppLanguage: LyricLanguage = isLyricLanguage(envAppLanguage)
  ? envAppLanguage
  : 'english';

const accessHash = process.env.APP_ACCESS_HASH;

if (!accessHash) {
  throw new Error('Missing APP_ACCESS_HASH. Generate a bcrypt hash for your invite-only passphrase and set it in server/.env.');
}

const authTokenSecret = process.env.AUTH_TOKEN_SECRET ?? accessHash;
const authTokenTtlMinutes = Number(process.env.AUTH_TOKEN_TTL_MINUTES ?? 1440);

if (!Number.isFinite(authTokenTtlMinutes) || authTokenTtlMinutes <= 0) {
  throw new Error('AUTH_TOKEN_TTL_MINUTES must be a positive number');
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  sqlitePath: resolvePath(process.env.SQLITE_DATABASE_PATH, './data/app.db'),
  openAiModel: process.env.OPENAI_MODEL ?? 'gpt-4.1-mini',
  defaultAiProvider,
  defaultAppLanguage,
  googleModel: process.env.GOOGLE_MODEL ?? 'gemini-2.5-flash',
  accessHash,
  authTokenSecret,
  authTokenTtlMinutes
};
