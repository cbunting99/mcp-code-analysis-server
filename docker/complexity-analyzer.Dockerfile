# Multi-stage build for MCP Complexity Analyzer Server
FROM node:18-alpine AS base

# Install system dependencies
RUN apk add --no-cache \
    git \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY packages/complexity-analyzer-server/package*.json ./packages/complexity-analyzer-server/

# Install dependencies
RUN npm ci --only=production --workspace=packages/complexity-analyzer-server

# Production stage
FROM node:18-alpine AS production

# Install system dependencies for runtime
RUN apk add --no-cache \
    python3 \
    git \
    && rm -rf /var/cache/apk/*

# Create app user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S mcp -u 1001

# Set working directory
WORKDIR /app

# Copy installed dependencies from base stage
COPY --from=base --chown=mcp:nodejs /app/node_modules ./node_modules
COPY --from=base --chown=mcp:nodejs /app/packages/complexity-analyzer-server/node_modules ./packages/complexity-analyzer-server/node_modules

# Copy application code
COPY --chown=mcp:nodejs packages/complexity-analyzer-server/dist ./packages/complexity-analyzer-server/dist
COPY --chown=mcp:nodejs packages/shared-*/dist ./packages/shared-*/dist

# Switch to non-root user
USER mcp

# Expose port
EXPOSE 3003

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node --version || exit 1

# Start the server
CMD ["node", "packages/complexity-analyzer-server/dist/index.js"]
