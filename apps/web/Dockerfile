# Stage 1: Build the React application
FROM node:22-bookworm-slim AS build

WORKDIR /app

# Install API dependencies for shared validation schemas
WORKDIR /app/apps/api
COPY apps/api/package*.json ./
RUN npm ci

# Install Web dependencies
WORKDIR /app/apps/web
ARG VITE_API_BASE_URL=http://localhost:3000
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

COPY apps/web/package*.json ./
RUN npm ci

# Copy application source
COPY apps/web/ ./
COPY apps/api/src/validators/ /app/apps/api/src/validators/

# Build production frontend
RUN npm run build


# Stage 2: Serve with unprivileged Nginx
FROM nginxinc/nginx-unprivileged:stable-alpine AS production

COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html

USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
