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
import { ProjectsRepository } from './db/repositories/projectsRepository';
import { createComposerRouter } from './routes/composerRouter';
import { createHealthRouter } from './routes/healthRouter';
import { createProjectsRouter } from './routes/projectsRouter';
import { createSettingsRouter } from './routes/settingsRouter';
import { createAuthRouter } from './routes/authRouter';
import { AiIdeationService } from './services/aiIdeationService';
import { GoogleAiService } from './services/googleAiService';
import { OpenAiService } from './services/openaiService';
import { requireAuth } from './middleware/requireAuth';

runMigrations();

const settingsRepository = new SettingsRepository(db);
const projectsRepository = new ProjectsRepository(db);
const openAiService = new OpenAiService(settingsRepository);
const googleAiService = new GoogleAiService(settingsRepository);
const aiIdeationService = new AiIdeationService(settingsRepository, openAiService, googleAiService);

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

app.use('/api/auth', createAuthRouter());
app.use('/api', requireAuth);
app.use('/api/health', createHealthRouter());
app.use('/api/settings', createSettingsRouter(settingsRepository));
app.use('/api/projects', createProjectsRouter(projectsRepository));
app.use('/api/composer', createComposerRouter(aiIdeationService));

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

const shutdown = () => {
  console.log('Shutting down gracefully...');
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
