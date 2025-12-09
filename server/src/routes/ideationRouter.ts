import { Router } from 'express';
import { z } from 'zod';

import { AiIdeationService } from '../services/aiIdeationService';

const ideationSchema = z.object({
  theme: z.string().min(3)
});

export const createIdeationRouter = (aiIdeationService: AiIdeationService) => {
  const router = Router();

  router.post('/', async (req, res) => {
    const parsed = ideationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    try {
      const result = await aiIdeationService.ideate(parsed.data.theme);
      return res.json(result);
    } catch (error) {
      console.error('[IdeationRouter] Failed to ideate', error);
      return res.status(500).json({ error: 'Failed to generate draft. Check AI provider credentials.' });
    }
  });

  return router;
};
