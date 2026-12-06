import { SEED_VERBS } from "@lexio/shared/seed";
import type { VerbSheet, VerbSummary } from "@lexio/shared";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "../errors";
import type { ConjugationProvider, VerbCache, VerbRepository } from "../repositories/types";
import { VerbService } from "./verb-service";

function hacer(): VerbSheet {
  return structuredClone(SEED_VERBS[0]) as VerbSheet;
}

describe("VerbService", () => {
  let cache: VerbCache;
  let repository: VerbRepository;
  let ai: ConjugationProvider;

  beforeEach(() => {
    cache = {
      get: vi.fn<(infinitive: string) => Promise<VerbSheet | null>>().mockResolvedValue(null),
      set: vi.fn<(infinitive: string, sheet: VerbSheet) => Promise<void>>().mockResolvedValue(),
      del: vi.fn<(infinitive: string) => Promise<void>>().mockResolvedValue(),
    };
    repository = {
      findByInfinitive: vi.fn<(infinitive: string) => Promise<VerbSheet | null>>().mockResolvedValue(null),
      upsert: vi.fn<(sheet: VerbSheet) => Promise<void>>().mockResolvedValue(),
      delete: vi.fn<(infinitive: string) => Promise<boolean>>().mockResolvedValue(true),
      list: vi.fn<() => Promise<VerbSummary[]>>().mockResolvedValue([]),
    };
    ai = {
      conjugate: vi.fn<(infinitive: string) => Promise<VerbSheet>>(),
    };
  });

  function service() {
    return new VerbService(cache, repository, ai);
  }

  it("repairs a glued form found in Redis and saves the sheet", async () => {
    const broken = hacer();
    const present = broken.tenses[0];
    const vosotros = present?.rows[4];
    if (!present || !vosotros) throw new Error("incomplete seed");
    present.rows[4] = { ...vosotros, pt: "fazeistrides" };
    vi.mocked(cache.get).mockResolvedValue(broken);

    const result = await service().getByInfinitive("hacer");

    expect(result.sheet.tenses[0]?.rows[4]?.pt).toBe("fazeis");
    expect(repository.upsert).toHaveBeenCalledOnce();
    expect(cache.set).toHaveBeenCalledOnce();
    expect(ai.conjugate).not.toHaveBeenCalled();
  });

  it("returns Redis without querying the database or the AI", async () => {
    vi.mocked(cache.get).mockResolvedValue(hacer());
    const result = await service().getByInfinitive("  HACER ");

    expect(result.source).toBe("redis");
    expect(result.sheet.infinitive).toBe("hacer");
    expect(cache.get).toHaveBeenCalledWith("hacer");
    expect(repository.findByInfinitive).not.toHaveBeenCalled();
    expect(repository.upsert).not.toHaveBeenCalled();
    expect(ai.conjugate).not.toHaveBeenCalled();
  });

  it("falls through to Postgres, warms Redis, and does not call the AI", async () => {
    vi.mocked(repository.findByInfinitive).mockResolvedValue(hacer());
    const result = await service().getByInfinitive("hacer");

    expect(result.source).toBe("postgres");
    expect(cache.set).toHaveBeenCalledWith("hacer", expect.objectContaining({ infinitive: "hacer" }));
    expect(ai.conjugate).not.toHaveBeenCalled();
  });

  it("generates with the AI, persists, and writes the cache when both layers miss", async () => {
    vi.mocked(ai.conjugate).mockResolvedValue(hacer());
    const result = await service().getByInfinitive("hacer");

    expect(result.source).toBe("ai");
    expect(ai.conjugate).toHaveBeenCalledWith("hacer");
    expect(repository.upsert).toHaveBeenCalledOnce();
    expect(cache.set).toHaveBeenCalledOnce();
  });

  it("writes nothing when the AI rejects the term", async () => {
    vi.mocked(ai.conjugate).mockRejectedValue(
      new AppError(422, "Casa is not a verb.", "NOT_A_VERB"),
    );

    await expect(service().getByInfinitive("casa")).rejects.toMatchObject({
      statusCode: 422,
      code: "NOT_A_VERB",
    });
    expect(repository.upsert).not.toHaveBeenCalled();
    expect(cache.set).not.toHaveBeenCalled();
  });

  it("rejects an invalid term before any lookup", async () => {
    await expect(service().getByInfinitive("hacer!")).rejects.toMatchObject({
      statusCode: 400,
      code: "INVALID_INFINITIVE",
    });
    expect(cache.get).not.toHaveBeenCalled();
    expect(ai.conjugate).not.toHaveBeenCalled();
  });

  it("deduplicates simultaneous generations of the same verb", async () => {
    let resolveAi: (sheet: VerbSheet) => void = () => undefined;
    let markStarted: () => void = () => undefined;
    const started = new Promise<void>((resolve) => {
      markStarted = resolve;
    });
    vi.mocked(ai.conjugate).mockImplementation(
      () =>
        new Promise<VerbSheet>((resolve) => {
          resolveAi = resolve;
          markStarted();
        }),
    );

    const pending = service();
    const first = pending.getByInfinitive("comer");
    const second = pending.getByInfinitive(" Comer ");
    await started;
    resolveAi(hacer());

    const [left, right] = await Promise.all([first, second]);
    expect(ai.conjugate).toHaveBeenCalledTimes(1);
    expect(left.source).toBe("ai");
    expect(right.source).toBe("ai");
    expect(repository.upsert).toHaveBeenCalledOnce();
  });
});
