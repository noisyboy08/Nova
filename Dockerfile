FROM node:20-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

FROM base AS backend-deps
COPY package.json package-lock.json* ./
RUN npm install --omit=dev --no-audit --no-fund

FROM node:20-alpine AS dashboard-build
WORKDIR /app/dashboard
COPY dashboard/package.json dashboard/package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY dashboard/ ./
RUN npm run build

FROM base AS runner
RUN addgroup -S claw && adduser -S claw -G claw
COPY --from=backend-deps /app/node_modules ./node_modules
COPY package.json ./
COPY src ./src
COPY prompts ./prompts
COPY scripts ./scripts
COPY SKILL.md README.md ./
COPY --from=dashboard-build /app/dashboard/dist ./dashboard/dist

RUN mkdir -p /app/data && chown -R claw:claw /app
USER claw

ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/health >/dev/null 2>&1 || exit 1

CMD ["node", "src/index.js"]
