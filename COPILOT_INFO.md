# Copilot Project Context

**Stack Overview**
- Monolithic TypeScript app with Express backend (`server/`) and Vite React frontend (`client/`).
- SQLite persistence via better-sqlite3; settings/tasks/songs repositories live under `server/src/db/`.
- AI ideation supports OpenAI and Google Gemini through `AiIdeationService`; selection stored in settings.
- Suno integration handles song generation, optional webhook callbacks (`/api/callback`), and local clip storage in `data/songs/`.

**Key Flows**
1. React wizard (`client/src/pages/IdeationWizard.tsx`) gathers a theme, calls `/api/ideation`, then submits `/api/generate` to start Suno tasks.
2. Settings page (`client/src/pages/Settings.tsx`) saves API keys, AI provider choice, and optional public base URL to SQLite.
3. Backend routes under `server/src/routes/` expose health, ideation, generation, library, settings, and callback endpoints.
4. `TaskMonitor` polls Suno unless a callback URL is configured via Settings; completed clips are downloaded to `data/songs/`.

**Environment Notes**
- Defaults configured in `server/.env.example`; copy to `.env` for local overrides (e.g., `AI_PROVIDER`, `GOOGLE_MODEL`, `PUBLIC_BASE_URL`).
- During dev, run `npm run dev --workspace server` and `npm run dev --workspace client` in separate terminals.

**Recent Enhancements (Dec 2025)**
- Added Google Gemini support alongside OpenAI with provider toggle.
- Settings API extended to store `googleApiKey` and `aiProvider` fields.
- Task polling auto-disables when a callback URL is present.
- `client/index.html` restored to ensure Vite serves the React app.

Use this file to prime Copilot on other machines with the project’s architecture and conventions.
