import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

import { config } from '../config';

const ensureDir = (filePath: string) => {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

ensureDir(config.sqlitePath);

export const db = new Database(config.sqlitePath);

db.pragma('journal_mode = WAL');

db.pragma('foreign_keys = ON');
