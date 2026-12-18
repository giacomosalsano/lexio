import {
  isPlausibleSpanishInfinitive,
  normalizeInfinitive,
  withCanonicalTenseLabels,
  type VerbSheet,
  type VerbSource,
  type VerbSummary,
} from "@lexio/shared";
import { AppError } from "../errors";
import type { ConjugationProvider, VerbCache, VerbRepository } from "../repositories/types";

export type VerbLookup = {
  source: VerbSource;
  sheet: VerbSheet;
};

export class VerbService {
  private readonly inflight = new Map<string, Promise<VerbLookup>>();

  constructor(
    private readonly cache: VerbCache,
    private readonly repository: VerbRepository,
    private readonly ai: ConjugationProvider,
  ) {}

  async getByInfinitive(raw: string): Promise<VerbLookup> {
    const infinitive = this.requireInfinitive(raw);
    const pending = this.inflight.get(infinitive);
    if (pending) return pending;

    const task = this.load(infinitive).finally(() => {
      this.inflight.delete(infinitive);
    });
    this.inflight.set(infinitive, task);
    return task;
  }

  async list(): Promise<VerbSummary[]> {
    return this.repository.list();
  }

  async remove(raw: string): Promise<boolean> {
    const infinitive = this.requireInfinitive(raw);
    await this.cache.del(infinitive);
    return this.repository.delete(infinitive);
  }

  private requireInfinitive(raw: string): string {
    const infinitive = normalizeInfinitive(raw);
    if (!isPlausibleSpanishInfinitive(infinitive)) {
      throw new AppError(
        400,
        "Enter a Spanish infinitive, letters only.",
        "INVALID_INFINITIVE",
      );
    }
    return infinitive;
  }

  private async load(infinitive: string): Promise<VerbLookup> {
    const cached = await this.cache.get(infinitive);
    if (cached) {
      const sheet = withCanonicalTenseLabels(cached);
      if (formsSignature(cached) !== formsSignature(sheet)) {
        await this.repository.upsert(sheet);
        await this.cache.set(infinitive, sheet);
      }
      return { source: "redis", sheet };
    }

    const stored = await this.repository.findByInfinitive(infinitive);
    if (stored) {
      const sheet = withCanonicalTenseLabels(stored);
      if (formsSignature(stored) !== formsSignature(sheet)) {
        await this.repository.upsert(sheet);
      }
      await this.cache.set(infinitive, sheet);
      return { source: "postgres", sheet };
    }

    // conjugate reviews the forms and the study tip before this sheet is saved.
    const generated = await this.ai.conjugate(infinitive);
    const sheet = withCanonicalTenseLabels(generated);
    await this.repository.upsert(sheet);
    await this.cache.set(infinitive, sheet);
    return { source: "ai", sheet };
  }
}

function formsSignature(sheet: VerbSheet): string {
  return JSON.stringify(
    sheet.tenses.map((tense) =>
      tense.rows.map((row) => [row.person, row.es, row.pt, row.it, row.fr, row.en]),
    ),
  );
}
