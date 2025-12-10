import path from 'path';
import fs from 'fs';

import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { config } from './config';
import { db } from './db/connection';
import { runMigrations } from './db/migrations';
import { SettingsRepository } from './db/repositories/settingsRepository';
import { SongsRepository } from './db/repositories/songsRepository';
import { TasksRepository } from './db/repositories/tasksRepository';
import { createCallbackRouter } from './routes/callbackRouter';
import { createGenerationRouter } from './routes/generationRouter';
import { createHealthRouter } from './routes/healthRouter';
import { createIdeationRouter } from './routes/ideationRouter';
import { createLibraryRouter } from './routes/libraryRouter';
import { createSettingsRouter } from './routes/settingsRouter';
import { AiIdeationService } from './services/aiIdeationService';
import { GoogleAiService } from './services/googleAiService';
import { OpenAiService } from './services/openaiService';
import { SunoService } from './services/sunoService';
import { TaskMonitor } from './services/taskMonitor';
import { ensureDataDir } from './utils/fileStorage';

runMigrations();
ensureDataDir();

const settingsRepository = new SettingsRepository(db);
const tasksRepository = new TasksRepository(db);
const songsRepository = new SongsRepository(db);
const openAiService = new OpenAiService(settingsRepository);
const googleAiService = new GoogleAiService(settingsRepository);
const aiIdeationService = new AiIdeationService(settingsRepository, openAiService, googleAiService);
const sunoService = new SunoService(settingsRepository);
const taskMonitor = new TaskMonitor(tasksRepository, songsRepository, sunoService);

const app = express();

app.use(
  helmet({
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
    contentSecurityPolicy: false,
  })
);
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('combined'));

app.use('/api/health', createHealthRouter());
app.use('/api/settings', createSettingsRouter(settingsRepository));
app.use('/api/ideation', createIdeationRouter(aiIdeationService));
app.use('/api/generate', createGenerationRouter(tasksRepository, songsRepository, sunoService));
app.use('/api/library', createLibraryRouter(songsRepository));
app.use('/api/callback', createCallbackRouter(tasksRepository, songsRepository));
app.use('/songs', express.static(config.dataDir));

const clientDistCandidates = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(__dirname, './client')
];
const clientDistPath = clientDistCandidates.find((candidate) => fs.existsSync(candidate));
if (clientDistPath) {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

const server = app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
});

taskMonitor.start();

const shutdown = () => {
  console.log('Shutting down gracefully...');
  taskMonitor.stop();
  server.close(() => {
    db.close();
    process.exit(0);
  });

  setTimeout(() => {
    console.warn('Forcing shutdown.');
    process.exit(1);
  }, 10000).unref();
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
