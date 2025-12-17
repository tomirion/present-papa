import { Router } from 'express';
import { z } from 'zod';

import { AiIdeationService } from '../services/aiIdeationService';
import { briefSchema } from './validators/briefSchema';

const draftSchema = z.object({
    brief: briefSchema
});

const refineSchema = z.object({
    brief: briefSchema,
    lyrics: z.string().min(40, 'Provide the current lyrics so we can refine them'),
    instruction: z.string().min(5, 'Add at least a short prompt for the edit')
});

const promptSchema = z.object({
    brief: briefSchema,
    lyrics: z.string().min(40, 'Use the finished lyrics to derive the Suno prompt'),
    title: z.string().min(2).max(120).optional()
});

export const createComposerRouter = (aiIdeationService: AiIdeationService) => {
    const router = Router();

    router.post('/draft', async (req, res) => {
        const parsed = draftSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.flatten() });
        }

        try {
            const bundle = await aiIdeationService.composeSongDraft(parsed.data.brief);
            return res.json(bundle);
        } catch (error) {
            console.error('[ComposerRouter] Draft generation failed', error);
            return res.status(500).json({ error: 'Unable to craft the lyric draft. Check AI credentials.' });
        }
    });

    router.post('/refine', async (req, res) => {
        const parsed = refineSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.flatten() });
        }

        try {
            const bundle = await aiIdeationService.refineSongDraft(parsed.data);
            return res.json(bundle);
        } catch (error) {
            console.error('[ComposerRouter] Refinement failed', error);
            return res.status(500).json({ error: 'Unable to refine the lyrics. Please try again.' });
        }
    });

    router.post('/prompt', async (req, res) => {
        const parsed = promptSchema.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: parsed.error.flatten() });
        }

        try {
            const prompt = await aiIdeationService.generateSunoPrompt(parsed.data);
            return res.json(prompt);
        } catch (error) {
            console.error('[ComposerRouter] Prompt creation failed', error);
            return res.status(500).json({ error: 'Unable to summarize the prompt. Please try again.' });
        }
    });

    return router;
};
