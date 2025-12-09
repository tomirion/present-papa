import { Router } from 'express';
import { z } from 'zod';

import { SettingsRepository, SettingKey } from '../db/repositories/settingsRepository';
import { config } from '../config';
import { isAiProvider } from '../types/providers';

const updateSchema = z.object({
  sunoApiKey: z.string().min(1).optional(),
  openAiApiKey: z.string().min(1).optional(),
  googleApiKey: z.string().min(1).optional(),
  aiProvider: z.enum(['openai', 'google']).optional(),
  publicBaseUrl: z.string().url().optional()
});

export const createSettingsRouter = (settingsRepository: SettingsRepository) => {
  const router = Router();

  router.get('/', (_req, res) => {
    const suno = settingsRepository.get('sunoApiKey');
    const openai = settingsRepository.get('openAiApiKey');
    const google = settingsRepository.get('googleApiKey');
    const aiProviderRecord = settingsRepository.get('aiProvider');
    const aiProviderValue = aiProviderRecord?.value?.trim();
    const aiProvider = isAiProvider(aiProviderValue)
      ? aiProviderValue
      : config.defaultAiProvider;
    const publicUrl = settingsRepository.get('publicBaseUrl');

    res.json({
      sunoApiKeyStored: Boolean(suno?.value),
      openAiApiKeyStored: Boolean(openai?.value),
      googleApiKeyStored: Boolean(google?.value),
      aiProvider,
      publicBaseUrl: publicUrl?.value ?? ''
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
      if (value) {
        settingsRepository.upsert(key, value);
      }
    });

    return res.status(204).send();
  });

  return router;
};
