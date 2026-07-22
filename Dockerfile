# ============================================================
# Tradeonn Academy — Monorepo Dockerfile
# Frontend (TanStack Start SSR :3000) + Backend (AdonisJS :3333)
# ============================================================

FROM node:22-alpine AS deps

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY backend/package*.json backend/
RUN cd backend && npm install

# ── Build ───────────────────────────────────────────────────
FROM node:22-alpine AS build

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/backend/node_modules ./backend/node_modules
COPY . .

RUN npm run build
RUN cd backend && node ace build

# ── Production ──────────────────────────────────────────────
FROM node:22-alpine AS production

WORKDIR /app

# Frontend
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./

# Backend
COPY --from=build /app/backend/build ./backend/build
COPY --from=build /app/backend/node_modules ./backend/node_modules
COPY --from=build /app/backend/package.json ./backend/

# Start script
COPY docker/start.sh /app/start.sh
RUN chmod +x /app/start.sh

ENV NODE_ENV=production

EXPOSE 3000 3333

CMD ["/app/start.sh"]
