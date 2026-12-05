FROM node:22-alpine

RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY packages/shared/package.json ./packages/shared/package.json

RUN npm ci

COPY . .

WORKDIR /app/apps/api

ENV DATABASE_URL="postgresql://lexio:lexio@postgres:5432/lexio?schema=public"

RUN npx prisma generate

EXPOSE 3001

CMD ["sh", "-c", "npx prisma db push && npx tsx prisma/seed.ts && npx tsx watch src/index.ts"]
