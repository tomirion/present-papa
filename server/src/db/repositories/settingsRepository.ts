import { Database } from 'better-sqlite3';

export type SettingKey =
  | 'sunoApiKey'
  | 'openAiApiKey'
  | 'googleApiKey'
  | 'aiProvider'
  | 'publicBaseUrl';

export interface Setting {
  id: number;
  key: SettingKey;
  value: string;
  updated_at: string;
}

export class SettingsRepository {
  constructor(private readonly database: Database) { }

  upsert(key: SettingKey, value: string) {
    const sanitizedValue = value.trim();

    const stmt = this.database.prepare(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (@key, @value, CURRENT_TIMESTAMP)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP`
    );

    stmt.run({ key, value: sanitizedValue });
  }

  get(key: SettingKey): Setting | undefined {
    const stmt = this.database.prepare<[SettingKey], Setting>(`SELECT * FROM settings WHERE key = ?`);
    return stmt.get(key);
  }

  getAll(): Setting[] {
    const stmt = this.database.prepare<[], Setting>(`SELECT * FROM settings ORDER BY key ASC`);
    return stmt.all();
  }
}
