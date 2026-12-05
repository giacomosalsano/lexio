import { PrismaClient } from "@prisma/client";
import { Redis } from "ioredis";
import { buildApp } from "./app";
import { loadEnv } from "./env";
import { GeminiConjugationProvider } from "./providers/gemini-provider";
import { createPrismaVerbRepository } from "./repositories/prisma-verb-repository";
import { createRedisCache } from "./repositories/redis-cache";
import { VerbService } from "./services/verb-service";

const env = loadEnv();
const prisma = new PrismaClient();
const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: 2,
  lazyConnect: false,
});

redis.on("error", (error: Error) => {
  console.error(`Redis: ${error.message}`);
});

const service = new VerbService(
  createRedisCache(redis, env.REDIS_TTL_SECONDS),
  createPrismaVerbRepository(prisma),
  new GeminiConjugationProvider(env.GEMINI_API_KEY, env.GEMINI_MODEL),
);

const app = buildApp({
  service,
  prisma,
  redis,
  webOrigin: env.WEB_ORIGIN,
});

async function shutdown(signal: string) {
  app.log.info(`Shutting down (${signal})`);
  await app.close();
  await prisma.$disconnect();
  redis.disconnect();
}

process.on("SIGINT", () => {
  void shutdown("SIGINT").then(() => process.exit(0));
});
process.on("SIGTERM", () => {
  void shutdown("SIGTERM").then(() => process.exit(0));
});

try {
  await app.listen({ port: env.PORT, host: "0.0.0.0" });
} catch (error) {
  app.log.error(error);
  await prisma.$disconnect();
  redis.disconnect();
  process.exit(1);
}
