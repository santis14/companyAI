# ── Backend (Node + LangGraph) ──
# Multi-stage: build TypeScript → runtime liviano.
# El build context es la RAÍZ del repo (ver docker-compose.yml) para poder
# incluir los prompts canónicos de context-engineering/70_agents.

FROM node:20-alpine AS build
WORKDIR /app
COPY packages/backend/package.json ./
RUN npm install
COPY packages/backend/tsconfig.json ./
COPY packages/backend/src ./src
RUN npm run build

FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY packages/backend/package.json ./
RUN npm install --omit=dev
COPY --from=build /app/dist ./dist
# Prompts canónicos (única fuente de verdad, leídos en runtime por prompts.ts)
COPY context-engineering/70_agents ./context-engineering/70_agents
EXPOSE 2024
CMD ["node", "dist/server.js"]
