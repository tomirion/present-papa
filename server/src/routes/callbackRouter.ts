import { Router } from 'express';

import { SongsRepository } from '../db/repositories/songsRepository';
import { TasksRepository } from '../db/repositories/tasksRepository';
import { downloadToFile } from '../utils/fileStorage';
import { SunoTaskStatusResponse } from '../types/suno';

export const createCallbackRouter = (
  tasksRepository: TasksRepository,
  songsRepository: SongsRepository
) => {
  const router = Router();

  router.post('/', async (req, res) => {
    const payload = req.body as SunoTaskStatusResponse & { task_id?: string };
    const taskId = payload.task_id ?? (req.body?.taskId as string | undefined);

    if (!taskId) {
      return res.status(400).json({ error: 'task_id missing in callback payload' });
    }

    const task = tasksRepository.findBySunoTaskId(taskId);
    if (!task) {
      // Task might have been cleaned up already; acknowledge to avoid retries.
      return res.status(202).json({ accepted: true });
    }

    try {
      if (payload.status === 'completed' && payload.clips?.length) {
        const existing = songsRepository.findByTaskId(task.id);
        if (existing.length) {
          tasksRepository.updateFromCallback(taskId, payload, 'completed');
          return res.json({ accepted: true });
        }

        const files = await Promise.all(
          payload.clips.map(async (clip, index) => {
            if (!clip.audio_url) {
              return null;
            }
            const variant = clip.variant ?? (index === 0 ? 'A' : 'B');
            const filename = `${taskId}_${variant}.mp3`;
            const fileInfo = await downloadToFile(clip.audio_url, filename);
            return { variant, url: clip.audio_url, fileInfo };
          })
        );

        const clipA = files.find((clip) => clip?.variant === 'A') ?? files[0];
        const clipB = files.find((clip) => clip?.variant === 'B');

        songsRepository.create({
          taskId: task.id,
          title: task.title ?? 'Untitled',
          style: task.style ?? undefined,
          prompt: task.prompt ?? undefined,
          clipAUrl: clipA?.url,
          clipBUrl: clipB?.url,
          localClipAPath: clipA?.fileInfo.relativePath,
          localClipBPath: clipB?.fileInfo.relativePath,
          metadata: payload
        });

        tasksRepository.updateFromCallback(taskId, payload, 'completed');
      } else if (payload.status === 'failed' || payload.status === 'cancelled') {
        tasksRepository.updateFromCallback(taskId, payload, 'failed');
      } else {
        tasksRepository.updateFromCallback(taskId, payload, 'generating');
      }
    } catch (error) {
      console.error('[CallbackRouter] Failed to persist callback payload', error);
      return res.status(500).json({ error: 'Failed to persist callback payload' });
    }

    return res.json({ accepted: true });
  });

  return router;
};
