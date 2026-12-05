import type { VerbSheet, VerbSummary } from "@lexio/shared";

export interface VerbCache {
  get(infinitive: string): Promise<VerbSheet | null>;
  set(infinitive: string, sheet: VerbSheet): Promise<void>;
  del(infinitive: string): Promise<void>;
}

export interface VerbRepository {
  findByInfinitive(infinitive: string): Promise<VerbSheet | null>;
  upsert(sheet: VerbSheet): Promise<void>;
  delete(infinitive: string): Promise<boolean>;
  list(): Promise<VerbSummary[]>;
}

export interface ConjugationProvider {
  conjugate(infinitive: string): Promise<VerbSheet>;
}
