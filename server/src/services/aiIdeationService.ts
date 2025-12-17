import { SettingsRepository } from '../db/repositories/settingsRepository';
import {
  SongBrief,
  SongDraft,
  SongDraftBundle,
  SongRefinePayload,
  SunoPromptPayload,
  SunoPromptResult
} from '../types/openai';
import { AiProvider, isAiProvider } from '../types/providers';
import { config } from '../config';
import { OpenAiService } from './openaiService';
import { GoogleAiService } from './googleAiService';

const describeLanguage = (language: SongBrief['language']) => (language === 'german' ? 'German' : 'English');

const formatTraits = (traits: string[]) => (traits.length ? traits.join(', ') : 'Not specified');

const formatGenre = (genre: string) => {
  if (!genre || !genre.trim()) {
    return 'Not specified';
  }
  return genre.trim();
};

const formatSingerVoice = (value: SongBrief['singerGender']) => {
  if (!value || value === 'non-binary') {
    return null;
  }
  return value === 'female' ? 'Female vocal' : 'Male vocal';
};

const briefToContext = (brief: SongBrief) =>
  [
    `Recipient: ${brief.subjectName}`,
    `Recipient summary: ${brief.subjectDescriptor ?? 'Not specified'}`,
    `Occasion or relationship: ${brief.occasion ?? 'Not specified'}`,
    `Story focus: ${brief.aboutPerson}`,
    `Music traits: ${formatTraits(brief.personalityTraits)}`,
    `Preferred genre: ${formatGenre(brief.genre)}`,
    formatSingerVoice(brief.singerGender) ? `Singer voice: ${formatSingerVoice(brief.singerGender)}` : null,
    `Language preference: ${describeLanguage(brief.language)}`,
    `Extra notes: ${brief.extraNotes ?? 'None provided'}`
  ]
    .filter(Boolean)
    .join('\n');

const songDraftSchema: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: ['title', 'lyrics', 'summary', 'hookIdeas', 'vocalDirection'],
  properties: {
    title: { type: 'string' },
    lyrics: { type: 'string' },
    summary: { type: 'string' },
    hookIdeas: {
      type: 'array',
      minItems: 1,
      maxItems: 4,
      items: { type: 'string' }
    },
    vocalDirection: { type: 'string' }
  }
};

const sunoPromptSchema: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: ['sunoPrompt', 'title', 'vibeTags', 'vocalDirection'],
  properties: {
    sunoPrompt: { type: 'string' },
    title: { type: 'string' },
    vibeTags: {
      type: 'array',
      minItems: 2,
      maxItems: 6,
      items: { type: 'string' }
    },
    vocalDirection: { type: 'string' }
  }
};

const songDraftBundleSchema: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: ['draft', 'prompt'],
  properties: {
    draft: songDraftSchema,
    prompt: sunoPromptSchema
  }
};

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

  private getProviderClient() {
    const provider = this.getCurrentProvider();
    return provider === 'google' ? this.googleAiService : this.openAiService;
  }

  async composeSongDraft(brief: SongBrief): Promise<SongDraftBundle> {
    const languageLabel = describeLanguage(brief.language);
    const prompt = `You are a seasoned songwriter crafting bespoke lyrics as a gift.
Use the recipient context to write heartfelt lyrics with verses, chorus, and optional bridge.
Blend the requested genre aesthetics with the described music traits and textures.
Always write the lyrics in ${languageLabel}.

Context:
${briefToContext(brief)}

Return JSON with two sections:
- draft: {
    title: evocative 3-6 words,
    lyrics: multi-line text with stanza labels when helpful,
    summary: single sentence describing the emotional arc,
    hookIdeas: array (1-4) of short hooks or imagery to emphasize,
    vocalDirection: guidance for the vocalist (tone, energy, cadence)
  }
- prompt: {
    sunoPrompt: flowing paragraph summarizing vibe, instrumentation, tempo, imagery,
    title: reuse the same title as draft.title,
    vibeTags: 2-6 concise mood/genre tags,
    vocalDirection: mirror the draft.vocalDirection
  }
All strings must be written in ${languageLabel}.`;

    const client = this.getProviderClient();
    console.log('[AiIdeationService] composeSongDraft prompt:\n', prompt);
    return client.generateJson<SongDraftBundle>(prompt, 'SongDraftBundle', songDraftBundleSchema);
  }

  async refineSongDraft(payload: SongRefinePayload): Promise<SongDraftBundle> {
    const languageLabel = describeLanguage(payload.brief.language);
    const prompt = `You are refining song lyrics based on new guidance.
Reference the original brief and improve or rewrite the lyrics according to the instruction.
Respond entirely in ${languageLabel}.

Brief:
${briefToContext(payload.brief)}

Instruction: ${payload.instruction}

Existing lyrics:
"""
${payload.lyrics}
"""

Return JSON with the same structure as earlier (draft + prompt) so the new lyrics and Suno-ready description stay in sync.
Ensure the prompt.title mirrors the final draft title and use ${languageLabel} throughout.`;

    const client = this.getProviderClient();
    console.log('[AiIdeationService] refineSongDraft prompt:\n', prompt);
    return client.generateJson<SongDraftBundle>(prompt, 'SongDraftBundle', songDraftBundleSchema);
  }

  async generateSunoPrompt(payload: SunoPromptPayload): Promise<SunoPromptResult> {
    const languageLabel = describeLanguage(payload.brief.language);
    const providedTitle = payload.title?.trim();
    const prompt = `You translate finished lyrics into a crisp Suno prompt.
Summarize the sonic direction in <= 4 sentences so another model can recreate the vibe.
Write the descriptive prompt in ${languageLabel}.

Brief:
${briefToContext(payload.brief)}

Final lyrics:
"""
${payload.lyrics}
"""

Return JSON with:
- sunoPrompt: flowing paragraph referencing key imagery, emotions, genre details, tempo, and instrumentation.
- title: ${providedTitle ? `use this exact title -> ${providedTitle}` : 'memorable 2-5 word title suggestion'}.
- vibeTags: array of mood/genre tags such as "neon pop", "warm acoustic", "uplifting".
- vocalDirection: short reminder for the voice model (e.g., "gentle female alto narrating a toast").`;

    const client = this.getProviderClient();
    console.log('[AiIdeationService] generateSunoPrompt prompt:\n', prompt);
    const rawResult = await client.generateJson<SunoPromptResult>(prompt, 'SunoPrompt', sunoPromptSchema);
    const mergedTitle = providedTitle ?? rawResult.title;
    return {
      ...rawResult,
      title: mergedTitle,
      sunoPrompt: rawResult.sunoPrompt.trim()
    };
  }
}
