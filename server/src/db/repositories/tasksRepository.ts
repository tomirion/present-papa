import { Database } from 'better-sqlite3';

export type TaskStatus = 'pending' | 'generating' | 'completed' | 'failed';

export interface TaskRecord {
  id: number;
  suno_task_id: string;
  status: TaskStatus;
  prompt: string | null;
  style: string | null;
  title: string | null;
  instrumental: number;
  vocal_gender: string | null;
  model: string | null;
  style_weight: number | null;
  weirdness_constraint: number | null;
  negative_tags: string | null;
  last_checked_at: string | null;
  response_payload: string | null;
  created_at: string;
  updated_at: string;
}

export class TasksRepository {
  constructor(private readonly database: Database) { }

  create(payload: {
    sunoTaskId: string;
    status: TaskStatus;
    prompt: string;
    style: string;
    title: string;
    instrumental: boolean;
    vocalGender: string;
    model: string;
    styleWeight: number;
    weirdnessConstraint: number;
    negativeTags: string;
  }) {
    const stmt = this.database.prepare(
      `INSERT INTO tasks (
        suno_task_id,
        status,
        prompt,
        style,
        title,
        instrumental,
        vocal_gender,
        model,
        style_weight,
        weirdness_constraint,
        negative_tags,
        created_at,
        updated_at
      ) VALUES (
        @suno_task_id,
        @status,
        @prompt,
        @style,
        @title,
        @instrumental,
        @vocal_gender,
        @model,
        @style_weight,
        @weirdness_constraint,
        @negative_tags,
        CURRENT_TIMESTAMP,
        CURRENT_TIMESTAMP
      )`
    );

    stmt.run({
      suno_task_id: payload.sunoTaskId,
      status: payload.status,
      prompt: payload.prompt,
      style: payload.style,
      title: payload.title,
      instrumental: payload.instrumental ? 1 : 0,
      vocal_gender: payload.vocalGender,
      model: payload.model,
      style_weight: payload.styleWeight,
      weirdness_constraint: payload.weirdnessConstraint,
      negative_tags: payload.negativeTags
    });
  }

  updateStatus(taskId: string, status: TaskStatus, responsePayload?: unknown) {
    const stmt = this.database.prepare(
      `UPDATE tasks
       SET status = @status,
           response_payload = coalesce(@response_payload, response_payload),
           updated_at = CURRENT_TIMESTAMP,
           last_checked_at = CURRENT_TIMESTAMP
       WHERE suno_task_id = @suno_task_id`
    );

    stmt.run({
      suno_task_id: taskId,
      status,
      response_payload: responsePayload ? JSON.stringify(responsePayload) : null
    });
  }

  updateFromCallback(taskId: string, responsePayload: unknown, status: TaskStatus) {
    this.updateStatus(taskId, status, responsePayload);
  }

  findBySunoTaskId(taskId: string): TaskRecord | undefined {
    const stmt = this.database.prepare<[string], TaskRecord>(
      `SELECT * FROM tasks WHERE suno_task_id = ?`
    );
    return stmt.get(taskId);
  }

  findPending(limit = 10): TaskRecord[] {
    const stmt = this.database.prepare<[number], TaskRecord>(
      `SELECT * FROM tasks WHERE status IN ('pending', 'generating') ORDER BY updated_at ASC LIMIT ?`
    );
    return stmt.all(limit);
  }
}
