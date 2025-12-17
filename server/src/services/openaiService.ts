import OpenAI from 'openai';

import { SettingsRepository } from '../db/repositories/settingsRepository';
import { config } from '../config';

export class OpenAiService {
  constructor(private readonly settingsRepository: SettingsRepository) { }

  private resolveClient() {
    const record = this.settingsRepository.get('openAiApiKey');
    const apiKey = record?.value?.trim();
    if (!apiKey) {
      throw new Error('OpenAI API key not configured. Add it in Settings.');
    }
    return new OpenAI({ apiKey });
  }

  async generateJson<T>(prompt: string, schemaName: string, schema: Record<string, unknown>): Promise<T> {
    const client = this.resolveClient();

    const response: any = await (client.responses as any).create({
      model: config.openAiModel,
      input: prompt,
      text: {
        format: {
          type: 'json_schema',
          name: schemaName,
          schema
        }
      }
    } as unknown); // SDK typings lag behind the Responses API surface, so cast for now.

    const outputText =
      response.output_text ||
      (response.output?.[0] as { content?: Array<{ text?: string }> } | undefined)?.content?.[0]?.text; // Narrow enough for our usage without depending on unstable SDK unions.
    if (!outputText) {
      throw new Error('Unexpected response from OpenAI');
    }

    try {
      const parsed = JSON.parse(outputText) as T;
      return parsed;
    } catch (error) {
      console.error('[OpenAiService] Failed to parse JSON response', error);
      throw new Error('OpenAI returned an unexpected response format.');
    }
  }
}
