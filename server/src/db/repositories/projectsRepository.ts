import { Database } from 'better-sqlite3';

import { SongBrief, SongDraft, SunoPromptResult } from '../../types/openai';

export interface ProjectRecord {
    id: number;
    title: string;
    brief: string;
    lyrics: string;
    draft: string | null;
    prompt: string | null;
    created_at: string;
    updated_at: string;
}

export interface ProjectPayload {
    title: string;
    brief: SongBrief;
    lyrics: string;
    draft?: SongDraft | null;
    prompt?: SunoPromptResult | null;
}

const serializeBrief = (brief: SongBrief) => JSON.stringify(brief);
const serializeDraft = (draft?: SongDraft | null) => (draft ? JSON.stringify(draft) : null);
const serializePrompt = (prompt?: SunoPromptResult | null) => (prompt ? JSON.stringify(prompt) : null);

export class ProjectsRepository {
    constructor(private readonly database: Database) { }

    list(): ProjectRecord[] {
        const stmt = this.database.prepare<[], ProjectRecord>(
            `SELECT * FROM projects ORDER BY updated_at DESC`
        );
        return stmt.all();
    }

    findById(id: number): ProjectRecord | undefined {
        const stmt = this.database.prepare<[number], ProjectRecord>(
            `SELECT * FROM projects WHERE id = ?`
        );
        return stmt.get(id);
    }

    create(payload: ProjectPayload): ProjectRecord {
        const stmt = this.database.prepare(
            `INSERT INTO projects (title, brief, lyrics, draft, prompt, updated_at)
       VALUES (@title, @brief, @lyrics, @draft, @prompt, CURRENT_TIMESTAMP)`
        );

        const result = stmt.run({
            title: payload.title.trim(),
            brief: serializeBrief(payload.brief),
            lyrics: payload.lyrics,
            draft: serializeDraft(payload.draft),
            prompt: serializePrompt(payload.prompt)
        });

        const insertedId = Number(result.lastInsertRowid);
        const row = this.findById(insertedId);
        if (!row) {
            throw new Error('Failed to fetch created project');
        }
        return row;
    }

    update(id: number, payload: ProjectPayload): ProjectRecord | undefined {
        const stmt = this.database.prepare(
            `UPDATE projects
         SET title = @title,
             brief = @brief,
             lyrics = @lyrics,
             draft = @draft,
             prompt = @prompt,
             updated_at = CURRENT_TIMESTAMP
       WHERE id = @id`
        );

        stmt.run({
            id,
            title: payload.title.trim(),
            brief: serializeBrief(payload.brief),
            lyrics: payload.lyrics,
            draft: serializeDraft(payload.draft),
            prompt: serializePrompt(payload.prompt)
        });

        return this.findById(id);
    }

    delete(id: number) {
        const stmt = this.database.prepare(`DELETE FROM projects WHERE id = ?`);
        stmt.run(id);
    }
}
