import { setTimeout as delay } from 'timers/promises';

import { SongsRepository } from '../db/repositories/songsRepository';
import { TasksRepository, TaskRecord } from '../db/repositories/tasksRepository';
import { config } from '../config';
import { SunoService } from './sunoService';
import { SunoTaskStatusResponse } from '../types/suno';
import { downloadToFile } from '../utils/fileStorage';

export class TaskMonitor {
  private running = false;
  private callbackNoticeShown = false;

  constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly songsRepository: SongsRepository,
    private readonly sunoService: SunoService
  ) {}

  start() {
    if (this.running) {
      return;
    }
    this.running = true;
    void this.loop();
  }

  stop() {
    this.running = false;
  }

  private async loop() {
    while (this.running) {
      try {
        if (this.sunoService.hasCallbackEndpoint()) {
          if (!this.callbackNoticeShown) {
            console.log('[TaskMonitor] Callback endpoint detected; skipping Suno polling.');
            this.callbackNoticeShown = true;
          }
          await delay(config.pollingIntervalMs);
          continue;
        }
        this.callbackNoticeShown = false;
        await this.checkPendingTasks();
      } catch (error) {
        console.error('[TaskMonitor] error', error);
      }
      await delay(config.pollingIntervalMs);
    }
  }

  private async checkPendingTasks() {
    const pending = this.tasksRepository.findPending(5);
    for (const task of pending) {
      await this.handleTask(task);
    }
  }

  private async handleTask(task: TaskRecord) {
    try {
      const statusResponse = await this.sunoService.getTaskStatus(task.suno_task_id);
      if (statusResponse.status === 'completed' && statusResponse.clips?.length) {
        await this.handleCompletedTask(task, statusResponse);
      } else if (statusResponse.status === 'failed' || statusResponse.status === 'cancelled') {
        this.tasksRepository.updateStatus(task.suno_task_id, 'failed', statusResponse);
      } else {
        this.tasksRepository.updateStatus(task.suno_task_id, 'generating', statusResponse);
      }
    } catch (error) {
      console.error(`[TaskMonitor] Failed to update task ${task.suno_task_id}`, error);
    }
  }

  private async handleCompletedTask(task: TaskRecord, statusResponse: SunoTaskStatusResponse) {
    try {
      const existing = this.songsRepository.findByTaskId(task.id);
      if (existing.length) {
        this.tasksRepository.updateStatus(task.suno_task_id, 'completed', statusResponse);
        return;
      }

      const clips = statusResponse.clips as
        | Array<{ audio_url: string; variant?: 'A' | 'B'; clip_id?: string }>
        | undefined;
      if (!clips?.length) {
        this.tasksRepository.updateStatus(task.suno_task_id, 'failed', statusResponse);
        return;
      }

      const filenames = await Promise.all(
        clips.map(async (clip, index) => {
          if (!clip.audio_url) {
            return null;
          }
          const variant = clip.variant ?? (index === 0 ? 'A' : 'B');
          const filename = `${task.suno_task_id}_${variant}.mp3`;
          const fileInfo = await downloadToFile(clip.audio_url, filename);
          return { variant, url: clip.audio_url, fileInfo };
        })
      );

      const clipA = filenames.find((clip) => clip?.variant === 'A') ?? filenames[0];
      const clipB = filenames.find((clip) => clip?.variant === 'B');
      const metadata = {
        clips: statusResponse.clips,
        checkedAt: new Date().toISOString()
      };

      this.songsRepository.create({
        taskId: task.id,
        title: task.title ?? 'Untitled',
        style: task.style ?? undefined,
        prompt: task.prompt ?? undefined,
        clipAUrl: clipA?.url,
        clipBUrl: clipB?.url,
        localClipAPath: clipA?.fileInfo.relativePath,
        localClipBPath: clipB?.fileInfo.relativePath,
        metadata
      });

      this.tasksRepository.updateStatus(task.suno_task_id, 'completed', statusResponse);
    } catch (error) {
      console.error(`[TaskMonitor] Failed to persist completed task ${task.suno_task_id}`, error);
    }
  }
}
