# Build context is the repo root, so the shared package is available

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --workspace @careslot/frontend
COPY tsconfig.base.json ./
COPY shared shared
COPY frontend frontend
# Rewrites are fixed at build time. Caddy sends /api to the backend first, this is the fallback.
ENV API_ORIGIN=http://api:4000 NEXT_TELEMETRY_DISABLED=1
RUN npm run build --workspace @careslot/frontend

FROM node:22-alpine
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build --chown=node:node /app/frontend/.next/standalone ./
COPY --from=build --chown=node:node /app/frontend/.next/static frontend/.next/static
COPY --from=build --chown=node:node /app/frontend/public frontend/public
USER node
EXPOSE 3000
CMD ["node", "frontend/server.js"]
