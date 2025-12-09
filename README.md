# Suno Song Gift

A full-stack TypeScript web app that helps create AI-generated songs as a heartfelt gift. The project includes a Vite/React client, an Express backend using better-sqlite3, and a Docker setup tuned for small Google Cloud VMs.

## Features

- **Ideation wizard** that calls OpenAI or Google Gemini to brainstorm lyrics, title, and style from a simple theme.
- **Generation pipeline** that submits Suno tasks with configurable options (instrumental toggle, vocal gender, model selection, style/weirdness sliders).
- **Async handling** with polling and optional callback endpoint to capture Suno results, download clips, and store them locally.
- **Settings page** to securely persist API tokens, pick your preferred AI provider, and store the public base URL in SQLite.
- **Music library** with embedded audio players and download links for saved clips stored under `data/songs`.

## Local Development

```bash
# Install dependencies for all workspaces
npm install

# Start the API (port 3000)
npm run dev --workspace server

# In a second terminal start the client (port 5173)
npm run dev --workspace client
```

Copy `server/.env.example` to `server/.env` if you want to override defaults such as the port or data directory. Once both dev servers are running, visit http://localhost:5173/settings and save your Suno token plus either your OpenAI key or Google AI Studio key (you can store both and toggle between them). These credentials are stored in SQLite via the Settings page—environment variables for the API keys are intentionally ignored.

## AI Providers

- OpenAI is the default provider; set `AI_PROVIDER=google` in `server/.env` or pick Google Gemini in the Settings screen to switch.
- Override the OpenAI or Google model IDs with `OPENAI_MODEL` or `GOOGLE_MODEL` if you need a different capability tier.
- The server reads API keys exclusively from SQLite, so make sure to update the Settings page whenever you rotate credentials.

## Docker Deploy

The included Dockerfile uses a multi-stage build to keep the runtime image small and memory friendly.

```bash
# Build the image
npm install
docker build -t suno-song-gift .

# Run the container (port 3000 + persistent song storage)
docker run -d \
	-p 3000:3000 \
	-e PUBLIC_BASE_URL=https://your-server-ip \
	-v ${PWD}/data/songs:/app/data/songs \
	suno-song-gift
```

Inside the container the server listens on `3000`, serves the built React app, and exposes `/songs` for downloaded clips.

After the container is up, open `http://your-server-ip:3000/settings`, paste in your Suno token, and add OpenAI and/or Google API keys so generation requests can succeed.

## Project Structure

```
client/     Vite + React frontend (wizard, settings, library)
server/     Express backend, SQLite repositories, Suno/OpenAI/Google AI services
Dockerfile  Multi-stage build targeting Node 20 slim
```

## Next Steps

- Configure HTTPS for the deployed host so Suno callbacks succeed.
- Add authentication if you plan to share access beyond family.
- Extend the wizard with lyric editing or multi-language support.



