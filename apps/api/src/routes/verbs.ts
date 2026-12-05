import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { AppError } from "../errors";
import type { VerbService } from "../services/verb-service";

const paramsSchema = z.object({
  infinitive: z.string().min(1).max(80),
});

export function registerVerbRoutes(app: FastifyInstance, service: VerbService) {
  app.get("/verbs", async () => {
    const verbs = await service.list();
    return { verbs };
  });

  app.get("/verbs/:infinitive", async (request) => {
    const params = paramsSchema.parse(request.params);
    return service.getByInfinitive(params.infinitive);
  });

  app.delete("/verbs/:infinitive", async (request) => {
    const params = paramsSchema.parse(request.params);
    const deleted = await service.remove(params.infinitive);
    if (!deleted) {
      throw new AppError(404, "Verbo não encontrado.", "NOT_FOUND");
    }
    return { deleted: true as const };
  });
}
