FROM node:24.22.2-bookworm-slim
WORKDIR /app

# O schema engine do Prisma precisa do OpenSSL
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY prisma.config.ts ./
COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

USER node
EXPOSE 3333
CMD ["node_modules/.bin/tsx", "src/server.ts"]
