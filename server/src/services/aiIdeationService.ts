import { SettingsRepository } from '../db/repositories/settingsRepository';
import { IdeationResult } from '../types/openai';
import { AiProvider, isAiProvider } from '../types/providers';
import { config } from '../config';
import { OpenAiService } from './openaiService';
import { GoogleAiService } from './googleAiService';

export class AiIdeationService {
  constructor(
    private readonly settingsRepository: SettingsRepository,
    private readonly openAiService: OpenAiService,
    private readonly googleAiService: GoogleAiService
  ) { }

  private getCurrentProvider(): AiProvider {
    const record = this.settingsRepository.get('aiProvider');
    const rawValue = record?.value?.trim();
    const normalized = rawValue?.toLowerCase();
    if (isAiProvider(normalized)) {
      return normalized;
    }
    return config.defaultAiProvider;
  }

  async ideate(theme: string): Promise<IdeationResult> {
    const provider = this.getCurrentProvider();
    if (provider === 'google') {
      return this.googleAiService.ideate(theme);
    }
    return this.openAiService.ideate(theme);
  }
}
