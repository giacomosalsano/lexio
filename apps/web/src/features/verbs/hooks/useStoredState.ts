import { useEffect, useState } from "react";

export function useStoredState<T>(key: string, initial: T, parse: (value: unknown) => T | null) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return initial;
      return parse(JSON.parse(raw) as unknown) ?? initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}

export function useStoredFlag(key: string, initial: boolean) {
  return useStoredState(key, initial, (value) => (typeof value === "boolean" ? value : null));
}
