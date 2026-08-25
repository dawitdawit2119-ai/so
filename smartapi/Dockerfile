FROM node:22-alpine AS base

ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=false \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium \
    PNPM_HOME="/pnpm" \
    PATH="$PNPM_HOME:$PATH"


RUN apk add --no-cache \
    libreoffice \
    openjdk8-jre \
    ttf-dejavu \
    ttf-freefont \
    ttf-droid \
    ttf-liberation \
    poppler-utils

# Install dependencies for Chromium + Tesseract
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    fontconfig \
    libstdc++ \
    mesa-gl \
    libx11 \
    libxcomposite \
    libxdamage \
    libxrandr \
    libxext \
    libxfixes \
    libxrender \
    libxi \
    libxtst \
    libxcb \
    ttf-freefont \
    nodejs \
    yarn \
    udev \
    bash \
    curl \
    git \
    tesseract-ocr \
    imagemagick

# Download best-accuracy tessdata for English + Amharic.
# -f  fail the build on HTTP 4xx/5xx instead of writing an HTML error page.
# -S  show the error even in silent mode.
# -L  follow redirects (GitHub raw uses them).
# --retry 3  survive transient network hiccups in CI.
RUN curl -fSL --retry 3 \
    "https://github.com/tesseract-ocr/tessdata_best/raw/main/eng.traineddata" \
    -o /usr/share/tessdata/eng.traineddata && \
    curl -fSL --retry 3 \
    "https://github.com/tesseract-ocr/tessdata_best/raw/main/amh.traineddata" \
    -o /usr/share/tessdata/amh.traineddata


WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# Copy only manifest files first so Docker layer cache is invalidated only when dependencies change
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy each workspace package manifest to preserve paths so pnpm can detect workspaces
# DISABLED: Booking service deployment
# COPY apps/server/booking/package.json apps/server/booking/package.json
COPY apps/server/iam/package.json apps/server/iam/package.json
COPY apps/server/record/package.json apps/server/record/package.json
COPY apps/server/chronicle/package.json apps/server/chronicle/package.json
# DISABLED: Performance service deployment
COPY apps/server/performance/package.json apps/server/performance/package.json
# DISABLED: Bot service deployment
# COPY apps/server/bot/package.json apps/server/bot/package.json
COPY apps/server/dms/package.json apps/server/dms/package.json

COPY packages/be/package.json packages/be/package.json
COPY packages/typescript-config/package.json packages/typescript-config/package.json

# Install dependencies once at workspace root
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install

# Install Puppeteer-managed browser so runtime finds the expected version.
ENV PUPPETEER_CACHE_DIR="/tmp/puppeteer"
RUN mkdir -p "$PUPPETEER_CACHE_DIR" && chmod 777 "$PUPPETEER_CACHE_DIR"
RUN pnpm dlx puppeteer@24.12.1 browsers install chrome-headless-shell

# Bust source layer cache on every deploy (compose/CI pass CACHEBUST=$GITHUB_SHA).
# Without this, stale layers can keep old seeders (e.g. TypeORM .save → 23505).
ARG CACHEBUST=local
RUN echo "CACHEBUST=$CACHEBUST"

# Copy rest of repository after deps are installed so source changes don't bust the dep layer
COPY . .

# Build packages (deps are already installed at workspace root)
# DISABLED: Booking service deployment
# WORKDIR /app/apps/server/booking
# RUN pnpm build

WORKDIR /app/apps/server/iam
RUN pnpm build

WORKDIR /app/apps/server/record
RUN pnpm build

WORKDIR /app/apps/server/chronicle
RUN pnpm build

# DISABLED: Performance service deployment
WORKDIR /app/apps/server/performance
RUN pnpm build

# DISABLED: Bot service deployment
# WORKDIR /app/apps/server/bot
# RUN pnpm build

WORKDIR /app/apps/server/dms
RUN pnpm build

# DISABLED: Booking service deployment
# FROM base AS booking
# WORKDIR /app/apps/server/booking
# CMD ["pnpm","run","start"]

FROM base AS iam
WORKDIR /app/apps/server/iam
CMD ["pnpm","run","start"]

FROM base AS record
WORKDIR /app/apps/server/record
CMD ["pnpm","run","start"]

FROM base AS chronicle
WORKDIR /app/apps/server/chronicle
CMD ["pnpm","run","start"]

# DISABLED: Performance service deployment
FROM base AS performance
WORKDIR /app/apps/server/performance
CMD ["pnpm","run","start"]

# DISABLED: Bot service deployment
# FROM base AS bot
# WORKDIR /app/apps/server/bot
# CMD ["pnpm","run","start"]


FROM base AS dms
WORKDIR /app/apps/server/dms
CMD ["pnpm", "run", "start"]
