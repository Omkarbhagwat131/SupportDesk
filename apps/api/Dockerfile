# Stage 1: Build the API
FROM node:22-bookworm-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/apps/api

# Install dependencies using the API lockfile
COPY apps/api/package*.json ./
RUN npm ci

# Copy API source and root Prisma files
COPY apps/api/ ./
COPY prisma/ /app/prisma/

# Generate Prisma Client
RUN DATABASE_URL="postgresql://supportdesk:build_password@localhost:5432/supportdesk" npm run prisma:generate

# Compile TypeScript
RUN npm run build


# Stage 2: Production runtime
FROM node:22-bookworm-slim AS production

ENV NODE_ENV=production

WORKDIR /app/apps/api

# Install production dependencies only
COPY apps/api/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled application and OpenAPI document
COPY --from=build /app/apps/api/dist ./dist
COPY --from=build /app/apps/api/openapi.json ./openapi.json

# Run as non-root user
USER node

EXPOSE 3000

CMD ["node", "dist/server.js"]
