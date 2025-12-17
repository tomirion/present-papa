import { GoogleGenerativeAI } from '@google/generative-ai';

import { SettingsRepository } from '../db/repositories/settingsRepository';
import { config } from '../config';

export class GoogleAiService {
  constructor(private readonly settingsRepository: SettingsRepository) { }

  private resolveClient() {
    const record = this.settingsRepository.get('googleApiKey');
    const apiKey = record?.value?.trim();
    if (!apiKey) {
      throw new Error('Google API key not configured. Add it in Settings.');
    }
    return new GoogleGenerativeAI(apiKey);
  }

  async generateJson<T>(prompt: string, schemaName: string, schema: Record<string, unknown>): Promise<T> {
    const client = this.resolveClient();
    const model = client.getGenerativeModel({ model: config.googleModel });

    const result = await model.generateContent({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const text = result.response.text();
    if (!text) {
      throw new Error('Unexpected response from Google Generative AI');
    }

    try {
      const parsed = JSON.parse(text) as T;
      return parsed;
    } catch (error) {
      console.error('[GoogleAiService] Failed to parse JSON response', error);
      throw new Error('Google Generative AI returned an unexpected response format.');
    }
  }
}
