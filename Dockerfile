# ==============================================================================
# Gopi's Home — Production Multi-Stage Dockerfile
# Optimized, secure, lightweight container build for Cloud / DevOps Deployment
# ==============================================================================

# Stage 1: Build Environment
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies (cached layer)
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source files
COPY . .

# Build production assets (TypeScript check + Vite bundle)
RUN npm run build

# Stage 2: Production Runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Install production dependencies only
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy compiled frontend assets from builder
COPY --from=builder /app/dist ./dist

# Copy backend server handlers and configurations
COPY server ./server
COPY vite.config.ts ./
COPY tsconfig.json ./

# Create data directories with appropriate permissions
RUN mkdir -p /app/server/data/uploads && chown -R node:node /app

# Run as non-root user for container security
USER node

EXPOSE 3000

# Healthcheck to ensure container availability
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/auth/status || exit 1

CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3000"]
