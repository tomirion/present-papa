import OpenAI from 'openai';

import { SettingsRepository } from '../db/repositories/settingsRepository';
import { IdeationResult } from '../types/openai';
import { config } from '../config';

const buildPrompt = (theme: string) => `You are an assistant that helps write heartfelt songs as gifts.
Generate a JSON object with the following keys: title, lyrics, style, prompt, summary.
- title: 3-6 words.
- lyrics: multi-line lyrics with verses and chorus.
- style: short genre/style description.
- prompt: short descriptive paragraph that could be passed to a music generation model.
- summary: one sentence summary of the song concept.
Theme: ${theme}.
Return only valid JSON.`;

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

  async ideate(theme: string): Promise<IdeationResult> {
    const prompt = buildPrompt(theme);
    const client = this.resolveClient();

    const response: any = await (client.responses as any).create({
      model: config.openAiModel,
      input: prompt,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'IdeationResult',
          schema: {
            type: 'object',
            required: ['title', 'lyrics', 'style', 'prompt', 'summary'],
            properties: {
              title: { type: 'string' },
              lyrics: { type: 'string' },
              style: { type: 'string' },
              prompt: { type: 'string' },
              summary: { type: 'string' }
            }
          }
        }
      }
    } as unknown); // Upstream OpenAI type defs do not yet expose response_format, so cast for now.

    const outputText =
      response.output_text ||
      (response.output?.[0] as { content?: Array<{ text?: string }> } | undefined)?.content?.[0]?.text; // Narrow enough for our usage without depending on unstable SDK unions.
    if (!outputText) {
      throw new Error('Unexpected response from OpenAI');
    }

    try {
      const parsed = JSON.parse(outputText) as IdeationResult;
      return parsed;
    } catch (error) {
      console.error('[OpenAiService] Failed to parse JSON response', error);
      throw new Error('OpenAI returned an unexpected response format.');
    }
  }
}
