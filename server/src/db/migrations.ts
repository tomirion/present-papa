import { db } from './connection';

const createSettingsTable = `
  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const createProjectsTable = `
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    brief TEXT NOT NULL,
    lyrics TEXT NOT NULL,
    draft TEXT,
    prompt TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const addPromptColumn = `
  ALTER TABLE projects ADD COLUMN prompt TEXT;
`;

export const runMigrations = () => {
  db.exec('BEGIN');
  try {
    db.exec(createSettingsTable);
    db.exec(createProjectsTable);
    try {
      db.exec(addPromptColumn);
    } catch (error) {
      const message = String(error ?? '');
      if (!message.includes('duplicate column name')) {
        throw error;
      }
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
};
