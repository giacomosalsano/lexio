import { VerbSheetSchema, type VerbSheet } from "@lexio/shared";
import type { Redis } from "ioredis";
import type { VerbCache } from "./types";

function cacheKey(infinitive: string): string {
  return `verb:${infinitive}`;
}

export function createRedisCache(redis: Redis, ttlSeconds: number): VerbCache {
  return {
    async get(infinitive) {
      const raw = await redis.get(cacheKey(infinitive));
      if (!raw) return null;
      try {
        const parsed = VerbSheetSchema.safeParse(JSON.parse(raw));
        if (!parsed.success) {
          await redis.del(cacheKey(infinitive));
          return null;
        }
        return parsed.data;
      } catch {
        await redis.del(cacheKey(infinitive));
        return null;
      }
    },
    async set(infinitive, sheet: VerbSheet) {
      await redis.set(cacheKey(infinitive), JSON.stringify(sheet), "EX", ttlSeconds);
    },
    async del(infinitive) {
      await redis.del(cacheKey(infinitive));
    },
  };
}
