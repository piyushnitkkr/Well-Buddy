# ── Stage 1: Install dependencies ─────────────────────────────────────────────
FROM node:20-alpine AS deps

WORKDIR /app

# Copy package files and install production deps only
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ── Stage 2: Production image ──────────────────────────────────────────────────
FROM node:20-alpine AS runner

WORKDIR /app

# Create a non-root user for security
RUN addgroup -S wellbuddy && adduser -S wellbuddy -G wellbuddy

# Copy installed node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Set ownership to non-root user
RUN chown -R wellbuddy:wellbuddy /app

USER wellbuddy

EXPOSE 5000

ENV NODE_ENV=production

CMD ["node", "server.js"]
