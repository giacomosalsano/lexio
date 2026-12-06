import cors from "@fastify/cors";
import { PrismaClient } from "@prisma/client";
import Fastify, { type FastifyInstance } from "fastify";
import { Redis } from "ioredis";
import {
  AI_UNAVAILABLE_MESSAGE,
  INPUT_PROBLEM_MESSAGE,
  cleanSuggestedInfinitive,
  sanitizePublicMessage,
  suggestedInfinitiveFromMessage,
} from "@lexio/shared";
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
      const fallback = error.statusCode >= 500 ? AI_UNAVAILABLE_MESSAGE : INPUT_PROBLEM_MESSAGE;
      if (error.statusCode >= 500) {
        request.log.error(
          { code: error.code, detail: error.detail ?? error.message },
          "failed to handle the request",
        );
      }
      const suggestion =
        cleanSuggestedInfinitive(error.suggestion ?? "") ??
        suggestedInfinitiveFromMessage(error.message);
      return reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: sanitizePublicMessage(error.message, fallback),
          ...(suggestion ? { suggestion } : {}),
        },
      });
    }

    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: { code: "VALIDATION", message: INPUT_PROBLEM_MESSAGE },
      });
    }

    request.log.error({ err: error }, "unexpected failure");
    return reply.status(500).send({
      error: { code: "INTERNAL", message: AI_UNAVAILABLE_MESSAGE },
    });
  });

  app.setNotFoundHandler((_request, reply) => {
    return reply.status(404).send({
      error: { code: "NOT_FOUND", message: "Route not found." },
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
