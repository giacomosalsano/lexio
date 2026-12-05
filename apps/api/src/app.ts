import cors from "@fastify/cors";
import { PrismaClient } from "@prisma/client";
import Fastify, { type FastifyInstance } from "fastify";
import { Redis } from "ioredis";
import { ZodError } from "zod";
import { AppError } from "./errors";
import { registerHealthRoutes } from "./routes/health";
import { registerVerbRoutes } from "./routes/verbs";
import type { VerbService } from "./services/verb-service";

export type AppDeps = {
  service: VerbService;
  prisma: PrismaClient;
  redis: Redis;
  webOrigin: string;
};

export function buildApp(deps: AppDeps): FastifyInstance {
  const app = Fastify({
    logger: {
      level: process.env.NODE_ENV === "test" ? "silent" : "info",
    },
  });

  app.register(cors, {
    origin: deps.webOrigin,
    methods: ["GET", "DELETE", "OPTIONS"],
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: { code: error.code, message: error.message },
      });
    }

    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: { code: "VALIDATION", message: "Dados inválidos." },
      });
    }

    request.log.error(error);
    return reply.status(500).send({
      error: { code: "INTERNAL", message: "Erro interno." },
    });
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.status(404).send({
      error: { code: "NOT_FOUND", message: "Rota não encontrada." },
    });
  });

  registerHealthRoutes(app, { prisma: deps.prisma, redis: deps.redis });
  app.register(
    (scoped, _options, done) => {
      registerVerbRoutes(scoped, deps.service);
      done();
    },
    { prefix: "/api" },
  );

  return app;
}
