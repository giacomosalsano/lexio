import { Prisma, type PrismaClient } from "@prisma/client";
import { VerbSheetSchema, type VerbSheet, type VerbSummary } from "@lexio/shared";
import type { VerbRepository } from "./types";

export function createPrismaVerbRepository(prisma: PrismaClient): VerbRepository {
  return {
    async findByInfinitive(infinitive) {
      const row = await prisma.verb.findUnique({ where: { infinitive } });
      if (!row) return null;
      const parsed = VerbSheetSchema.safeParse(row.data);
      return parsed.success ? parsed.data : null;
    },
    async upsert(sheet: VerbSheet) {
      const data = sheet as Prisma.InputJsonValue;
      await prisma.verb.upsert({
        where: { infinitive: sheet.infinitive },
        create: { infinitive: sheet.infinitive, data },
        update: { data },
      });
    },
    async delete(infinitive) {
      const existing = await prisma.verb.findUnique({
        where: { infinitive },
        select: { id: true },
      });
      if (!existing) return false;
      await prisma.verb.delete({ where: { infinitive } });
      return true;
    },
    async list(): Promise<VerbSummary[]> {
      const rows = await prisma.verb.findMany({
        orderBy: { updatedAt: "desc" },
      });
      const summaries: VerbSummary[] = [];
      for (const row of rows) {
        const parsed = VerbSheetSchema.safeParse(row.data);
        if (!parsed.success) continue;
        summaries.push({
          infinitive: parsed.data.infinitive,
          isIrregularVerb: parsed.data.isIrregularVerb,
          verbGroup: parsed.data.verbGroup,
          translations: parsed.data.translations,
          updatedAt: row.updatedAt.toISOString(),
        });
      }
      return summaries;
    },
  };
}
