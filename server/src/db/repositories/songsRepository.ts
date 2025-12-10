import { Database } from 'better-sqlite3';

export interface SongRecord {
  id: number;
  task_id: number | null;
  title: string;
  style: string | null;
  prompt: string | null;
  clip_a_url: string | null;
  clip_b_url: string | null;
  local_clip_a_path: string | null;
  local_clip_b_path: string | null;
  metadata: string | null;
  created_at: string;
}

export class SongsRepository {
  constructor(private readonly database: Database) { }

  create(data: {
    taskId?: number;
    title: string;
    style?: string;
    prompt?: string;
    clipAUrl?: string;
    clipBUrl?: string;
    localClipAPath?: string;
    localClipBPath?: string;
    metadata?: unknown;
  }): number {
    const stmt = this.database.prepare(
      `INSERT INTO songs (
        task_id,
        title,
        style,
        prompt,
        clip_a_url,
        clip_b_url,
        local_clip_a_path,
        local_clip_b_path,
        metadata,
        created_at
      ) VALUES (
        @task_id,
        @title,
        @style,
        @prompt,
        @clip_a_url,
        @clip_b_url,
        @local_clip_a_path,
        @local_clip_b_path,
        @metadata,
        CURRENT_TIMESTAMP
      )`
    );

    const result = stmt.run({
      task_id: data.taskId ?? null,
      title: data.title,
      style: data.style ?? null,
      prompt: data.prompt ?? null,
      clip_a_url: data.clipAUrl ?? null,
      clip_b_url: data.clipBUrl ?? null,
      local_clip_a_path: data.localClipAPath ?? null,
      local_clip_b_path: data.localClipBPath ?? null,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null
    });

    return Number(result.lastInsertRowid);
  }

  list(): SongRecord[] {
    const stmt = this.database.prepare<[], SongRecord>(
      `SELECT * FROM songs ORDER BY created_at DESC`
    );
    return stmt.all();
  }

  findByTaskId(taskId: number): SongRecord[] {
    const stmt = this.database.prepare<[number], SongRecord>(
      `SELECT * FROM songs WHERE task_id = ? ORDER BY created_at DESC`
    );
    return stmt.all(taskId);
  }
}
