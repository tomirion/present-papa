import { db } from './connection';

const createUsersTable = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const createSettingsTable = `
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const createTasksTable = `
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    suno_task_id TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    prompt TEXT,
    style TEXT,
    title TEXT,
    instrumental INTEGER DEFAULT 1,
    vocal_gender TEXT,
    model TEXT,
    style_weight REAL,
    weirdness_constraint REAL,
    negative_tags TEXT,
    last_checked_at DATETIME,
    response_payload TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const createSongsTable = `
  CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task_id INTEGER,
    title TEXT NOT NULL,
    style TEXT,
    prompt TEXT,
    clip_a_url TEXT,
    clip_b_url TEXT,
    local_clip_a_path TEXT,
    local_clip_b_path TEXT,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
  );
`;

export const runMigrations = () => {
  db.exec('BEGIN');
  try {
    db.exec(createUsersTable);
    db.exec(createSettingsTable);
    db.exec(createTasksTable);
    db.exec(createSongsTable);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
};
