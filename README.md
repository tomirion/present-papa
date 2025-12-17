# Suno Prompt Studio

A full-stack TypeScript workspace for crafting heartfelt lyrics and distilling them into Suno-ready prompts. The project pairs a Vite/React client with an Express backend powered by better-sqlite3, so you can run everything locally or inside a tiny container without relying on Suno's generation API.

## Features

- **Song brief builder** &mdash; capture the honoree, occasion, genre, singer voice, and personality traits with curated defaults.
- **Lyric workspace** &mdash; generate a first draft via OpenAI or Google Gemini, edit it manually, then refine it with follow-up KI prompts.
- **Prompt distiller** &mdash; transform the finished lyrics into a structured Suno prompt plus vibe tags and vocal direction, copied to your clipboard in one click.
- **Secure settings** &mdash; store OpenAI/Google API keys and your preferred provider in SQLite via the UI; no `.env` secrets required beyond model defaults.

## Local Development

```bash
# Install dependencies for all workspaces
npm install

# Start the API (port 3000)
npm run dev --workspace server

# In a second terminal start the client (port 5173)
npm run dev --workspace client
```

Copy `server/.env.example` to `server/.env`, generate a bcrypt hash for your invite-only passphrase (see instructions in the sample file), and set it as `APP_ACCESS_HASH`. After both dev servers are running, open http://localhost:5173/settings and paste either an OpenAI key, a Google AI Studio key, or both. Credentials live in SQLite and can be rotated from the UI at any time.
docker build -t suno-prompt-studio .
## AI Providers
# Run the container (server listens on 3000)

	-p 3000:3000 \
	suno-prompt-studio
The Dockerfile performs a multi-stage build to keep the runtime image lean.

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

Once the container is running, visit `http://your-server-ip:3000/settings`, add your AI keys, and the bundled client will be ready at the same origin.

## Project Structure

```
client/     Vite + React frontend (prompt studio + settings)
server/     Express backend, SQLite settings store, OpenAI/Google services
Dockerfile  Multi-stage build targeting Node 20 slim
```

## Authentication

- Generate a hash with `node -e "import('bcryptjs').then(({default:b})=>b.hash('your-pass',12).then(console.log))"` and place it in `APP_ACCESS_HASH`.
- The login screen compares submissions against that hash only; plaintext passphrases are never stored.
- Optionally override `AUTH_TOKEN_SECRET` and `AUTH_TOKEN_TTL_MINUTES` to tune session lifetime and signing secrets.
- Remember to restart the server (or container) whenever you rotate the hash so it picks up the new value.

## Next Steps

- Experiment with multilingual lyric templates or arrangement toggles.
- Explore additional AI providers once they support JSON schema outputs.



