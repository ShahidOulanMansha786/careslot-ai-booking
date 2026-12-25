# Build context is the repo root, so the shared package is available

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --workspace @careslot/backend
COPY tsconfig.base.json ./
COPY shared shared
COPY backend backend
RUN npm run build --workspace @careslot/backend

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --workspace @careslot/backend --omit=dev && npm cache clean --force
COPY --from=build /app/backend/dist backend/dist
COPY backend/db backend/db
WORKDIR /app/backend
USER node
EXPOSE 4000
CMD ["node", "dist/server.js"]
