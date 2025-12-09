# Multi-stage build optimized for small VM deployments
FROM node:20-slim AS base
WORKDIR /app

# Install dependencies (with dev deps) for building
FROM base AS deps
COPY package.json package.json
COPY server/package.json server/package.json
COPY client/package.json client/package.json
RUN apt-get update \
	&& apt-get install -y --no-install-recommends build-essential python3 \
	&& npm install \
	&& apt-get purge -y --auto-remove build-essential python3 \
	&& rm -rf /var/lib/apt/lists/*

# Build client and server
FROM deps AS build
COPY . .
RUN npm run build

# Install production-only dependencies for the server
FROM base AS prod-deps
COPY package.json package.json
COPY server/package.json server/package.json
RUN apt-get update \
	&& apt-get install -y --no-install-recommends build-essential python3 \
	&& npm install --omit=dev --workspace server \
	&& apt-get purge -y --auto-remove build-essential python3 \
	&& rm -rf /var/lib/apt/lists/*

# Final runtime image
FROM node:20-slim AS production
WORKDIR /app
ENV NODE_ENV=production

# Copy server runtime dependencies
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/server/node_modules ./server/node_modules

# Copy built artifacts
COPY --from=build /app/server/dist ./server/dist
COPY --from=build /app/client/dist ./client/dist
COPY --from=build /app/server/package.json ./server/package.json
COPY --from=build /app/.env.example ./server/.env.example

# Ensure data directory exists for downloads
RUN mkdir -p /app/data/songs

EXPOSE 3000
CMD ["node", "server/dist/server.js"]
