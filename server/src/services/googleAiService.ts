import { GoogleGenerativeAI } from '@google/generative-ai';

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

export class GoogleAiService {
  constructor(private readonly settingsRepository: SettingsRepository) {}

  private resolveClient() {
    const record = this.settingsRepository.get('googleApiKey');
    const apiKey = record?.value?.trim();
    if (!apiKey) {
      throw new Error('Google API key not configured. Add it in Settings.');
    }
    return new GoogleGenerativeAI(apiKey);
  }

  async ideate(theme: string): Promise<IdeationResult> {
    const prompt = buildPrompt(theme);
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
      const parsed = JSON.parse(text) as IdeationResult;
      return parsed;
    } catch (error) {
      console.error('[GoogleAiService] Failed to parse JSON response', error);
      throw new Error('Google Generative AI returned an unexpected response format.');
    }
  }
}
