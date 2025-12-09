import { Router } from 'express';
import { z } from 'zod';

import { SongsRepository } from '../db/repositories/songsRepository';
import { TasksRepository } from '../db/repositories/tasksRepository';
import { SunoService } from '../services/sunoService';
import { config } from '../config';

const generateSchema = z.object({
  title: z.string().min(1),
  style: z.string().min(1),
  prompt: z.string().min(1),
  instrumental: z.boolean(),
  vocalGender: z.enum(['m', 'f']),
  model: z.string().min(1),
  styleWeight: z.number().min(0).max(1),
  weirdnessConstraint: z.number().min(0).max(1),
  negativeTags: z.string().min(1).optional()
});

export const createGenerationRouter = (
  tasksRepository: TasksRepository,
  songsRepository: SongsRepository,
  sunoService: SunoService
) => {
  const router = Router();

  router.post('/', async (req, res) => {
    const parsed = generateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }

    try {
      const payload = {
        ...parsed.data,
        negativeTags: parsed.data.negativeTags ?? config.defaultNegativeTags
      };
      const response = await sunoService.generateSong(payload);

      if (!response.task_id) {
        console.error('[GenerationRouter] Suno generate response missing task_id', response);
        return res.status(502).json({
          error: response.message ?? 'Unexpected response from Suno API',
          details: response
        });
      }

      tasksRepository.create({
        sunoTaskId: response.task_id,
        status: 'pending',
        prompt: payload.prompt,
        style: payload.style,
        title: payload.title,
        instrumental: payload.instrumental,
        vocalGender: payload.vocalGender,
        model: payload.model,
        styleWeight: payload.styleWeight,
        weirdnessConstraint: payload.weirdnessConstraint,
        negativeTags: payload.negativeTags
      });

      return res.status(202).json({ taskId: response.task_id });
    } catch (error) {
      console.error('[GenerationRouter] Failed to call Suno', error);
      return res.status(500).json({ error: 'Failed to submit generation task. Check Suno credentials.' });
    }
  });

  router.get('/status/:taskId', (req, res) => {
    const task = tasksRepository.findBySunoTaskId(req.params.taskId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const songs = songsRepository.list().filter((song) => song.task_id === task.id);
    return res.json({ task, songs });
  });

  return router;
};
