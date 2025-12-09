import axios from 'axios';

import { config } from '../config';
import { SettingsRepository } from '../db/repositories/settingsRepository';
import { SunoGenerateResponse, SunoTaskStatusResponse } from '../types/suno';

export interface GenerateSongPayload {
  prompt: string;
  style: string;
  title: string;
  instrumental: boolean;
  vocalGender: 'm' | 'f';
  model: string;
  styleWeight: number;
  weirdnessConstraint: number;
  negativeTags: string;
}

export class SunoService {
  constructor(private readonly settingsRepository: SettingsRepository) {}

  private getApiKey() {
    const record = this.settingsRepository.get('sunoApiKey');
    const apiKey = record?.value?.trim();
    if (!apiKey) {
      throw new Error('Suno API key not configured. Add it in Settings.');
    }
    return apiKey;
  }

  private resolvePublicBaseUrl(): string | undefined {
    const stored = this.settingsRepository.get('publicBaseUrl')?.value?.trim();
    if (stored && stored.startsWith('http')) {
      return stored.replace(/\/$/, '');
    }

    const envFallback = process.env.PUBLIC_BASE_URL?.trim();
    if (envFallback && envFallback.startsWith('http')) {
      return envFallback.replace(/\/$/, '');
    }

    return undefined;
  }

  hasCallbackEndpoint(): boolean {
    return Boolean(this.resolvePublicBaseUrl());
  }

  async generateSong(payload: GenerateSongPayload): Promise<SunoGenerateResponse> {
    const apiKey = this.getApiKey();
    const baseUrl = this.resolvePublicBaseUrl();
    const url = `${config.sunoBaseUrl}/api/v1/generate`;

    const requestBody: {
      customMode: true;
      instrumental: boolean;
      model: string;
      prompt: string;
      style: string;
      title: string;
      negativeTags: string;
      vocalGender: 'm' | 'f';
      styleWeight: number;
      weirdnessConstraint: number;
      callBackUrl?: string;
    } = {
      customMode: true,
      instrumental: payload.instrumental,
      model: payload.model,
      prompt: payload.prompt,
      style: payload.style,
      title: payload.title,
      negativeTags: payload.negativeTags,
      vocalGender: payload.vocalGender,
      styleWeight: payload.styleWeight,
      weirdnessConstraint: payload.weirdnessConstraint
    };

    if (baseUrl) {
      requestBody.callBackUrl = `${baseUrl}${config.callbackPath}`;
    } else {
      console.warn('[SunoService] No public base URL configured; relying on polling only.');
    }

    const response = await axios.post<SunoGenerateResponse>(url, requestBody, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data;
  }

  async getTaskStatus(taskId: string): Promise<SunoTaskStatusResponse> {
    const apiKey = this.getApiKey();
    const url = `${config.sunoBaseUrl}/api/v1/status/${taskId}`;

    const response = await axios.get<SunoTaskStatusResponse>(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });

    return response.data;
  }
}
