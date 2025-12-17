import { Router } from 'express';
import { z } from 'zod';

import { SettingsRepository, SettingKey } from '../db/repositories/settingsRepository';
import { config } from '../config';
import { isAiProvider } from '../types/providers';
import { isLyricLanguage } from '../types/openai';

const updateSchema = z.object({
  openAiApiKey: z.string().min(1).optional(),
  googleApiKey: z.string().min(1).optional(),
  aiProvider: z.enum(['openai', 'google']).optional(),
  appLanguage: z.enum(['english', 'german']).optional()
});

export const createSettingsRouter = (settingsRepository: SettingsRepository) => {
  const router = Router();

  router.get('/', (_req, res) => {
    const openai = settingsRepository.get('openAiApiKey');
    const google = settingsRepository.get('googleApiKey');
    const aiProviderRecord = settingsRepository.get('aiProvider');
    const aiProviderValue = aiProviderRecord?.value?.trim();
    const appLanguageRecord = settingsRepository.get('appLanguage');
    const appLanguageValue = appLanguageRecord?.value?.trim().toLowerCase();
    const aiProvider = isAiProvider(aiProviderValue)
      ? aiProviderValue
      : config.defaultAiProvider;
    const appLanguage = isLyricLanguage(appLanguageValue)
      ? appLanguageValue
      : config.defaultAppLanguage;

    res.json({
      openAiApiKeyStored: Boolean(openai?.value),
      googleApiKeyStored: Boolean(google?.value),
      aiProvider,
      appLanguage
    });
  });

  router.put('/', (req, res) => {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    const values = parsed.data;
    (Object.keys(values) as SettingKey[]).forEach((key) => {
      const value = values[key];
      if (!value) {
        return;
      }

      const normalized = key === 'aiProvider' || key === 'appLanguage'
        ? value.toLowerCase()
        : value;

      settingsRepository.upsert(key, normalized);
    });

    return res.status(204).send();
  });

  return router;
};
