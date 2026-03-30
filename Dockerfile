# PowerVision Web - Next.js 14 Multi-stage Dockerfile
# Optimized for production deployment to Azure AKS

# Stage 1: Dependencies
FROM node:24.11.1-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files and postinstall script
# copy-maily-css.mjs must be available before npm ci runs postinstall
COPY package*.json ./
COPY scripts/copy-maily-css.mjs ./scripts/

# Install dependencies (production + dev for build)
RUN npm ci

# Stage 2: Builder
FROM node:24.11.1-alpine AS builder
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build arguments for Next.js environment variables
# These are available at build time only (NEXT_PUBLIC_*)
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_APP_ENV
ARG NEXT_PUBLIC_SIGNALR_URL
ARG NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING

# Set build-time environment variables
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_APP_ENV=${NEXT_PUBLIC_APP_ENV}
ENV NEXT_PUBLIC_SIGNALR_URL=${NEXT_PUBLIC_SIGNALR_URL}
ENV NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING=${NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING}
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Build Next.js application with standalone output
RUN npm run build

# Stage 3: Runner (Production)
FROM node:24.11.1-alpine AS runner
WORKDIR /app

# Patch OS packages to fix known CVEs (CVE-2025-15467 in libcrypto3/libssl3)
RUN apk upgrade --no-cache libcrypto3 libssl3

# Upgrade npm to latest so bundled deps (tar, glob, minimatch) are patched
RUN npm install -g npm@latest

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user (matches K8s securityContext)
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone output from builder
# Next.js standalone output includes only necessary files
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Copy package.json for version info
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./

# Set environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Use dumb-init for proper signal handling (graceful shutdown)
ENTRYPOINT ["dumb-init", "--"]

# Start Next.js server
CMD ["node", "server.js"]
