import { PrismaClient } from "@prisma/client";
import { SEED_VERBS } from "@lexio/shared/seed";
import { VerbSheetSchema } from "@lexio/shared";

const prisma = new PrismaClient();

async function main() {
  for (const verb of SEED_VERBS) {
    const sheet = VerbSheetSchema.parse(verb);
    await prisma.verb.upsert({
      where: { infinitive: sheet.infinitive },
      create: {
        infinitive: sheet.infinitive,
        data: sheet,
      },
      update: {
        data: sheet,
      },
    });
  }
  console.log(`Seed concluído: ${SEED_VERBS.map((verb) => verb.infinitive).join(", ")}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
