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

  it("devolve o Redis sem consultar banco nem IA", async () => {
    vi.mocked(cache.get).mockResolvedValue(hacer());
    const result = await service().getByInfinitive("  HACER ");

    expect(result.source).toBe("redis");
    expect(result.sheet.infinitive).toBe("hacer");
    expect(cache.get).toHaveBeenCalledWith("hacer");
    expect(repository.findByInfinitive).not.toHaveBeenCalled();
    expect(ai.conjugate).not.toHaveBeenCalled();
  });

  it("cai no Postgres, aquece o Redis e não chama a IA", async () => {
    vi.mocked(repository.findByInfinitive).mockResolvedValue(hacer());
    const result = await service().getByInfinitive("hacer");

    expect(result.source).toBe("postgres");
    expect(cache.set).toHaveBeenCalledWith("hacer", expect.objectContaining({ infinitive: "hacer" }));
    expect(ai.conjugate).not.toHaveBeenCalled();
  });

  it("gera pela IA, persiste e grava no cache quando as duas camadas falham", async () => {
    vi.mocked(ai.conjugate).mockResolvedValue(hacer());
    const result = await service().getByInfinitive("hacer");

    expect(result.source).toBe("ai");
    expect(ai.conjugate).toHaveBeenCalledWith("hacer");
    expect(repository.upsert).toHaveBeenCalledOnce();
    expect(cache.set).toHaveBeenCalledOnce();
  });

  it("não grava nada quando a IA rejeita o termo", async () => {
    vi.mocked(ai.conjugate).mockRejectedValue(
      new AppError(422, "Casa não é um verbo.", "NOT_A_VERB"),
    );

    await expect(service().getByInfinitive("casa")).rejects.toMatchObject({
      statusCode: 422,
      code: "NOT_A_VERB",
    });
    expect(repository.upsert).not.toHaveBeenCalled();
    expect(cache.set).not.toHaveBeenCalled();
  });

  it("rejeita termo inválido antes de qualquer consulta", async () => {
    await expect(service().getByInfinitive("hacer!")).rejects.toMatchObject({
      statusCode: 400,
      code: "INVALID_INFINITIVE",
    });
    expect(cache.get).not.toHaveBeenCalled();
    expect(ai.conjugate).not.toHaveBeenCalled();
  });

  it("deduplica gerações simultâneas do mesmo verbo", async () => {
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
