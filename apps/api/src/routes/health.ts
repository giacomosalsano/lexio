import type { FastifyInstance } from "fastify";
import type { PrismaClient } from "@prisma/client";
import type { Redis } from "ioredis";

export function registerHealthRoutes(
  app: FastifyInstance,
  deps: { prisma: PrismaClient; redis: Redis },
) {
  app.get("/health", async (_request, reply) => {
    let postgres: "up" | "down" = "up";
    try {
      await deps.prisma.$queryRaw`SELECT 1`;
    } catch {
      postgres = "down";
    }

    let redis: "up" | "down" = "up";
    try {
      const pong = await deps.redis.ping();
      if (pong !== "PONG") redis = "down";
    } catch {
      redis = "down";
    }

    const ok = postgres === "up" && redis === "up";
    return reply.code(ok ? 200 : 503).send({
      status: ok ? "ok" : "degraded",
      postgres,
      redis,
    });
  });
}
