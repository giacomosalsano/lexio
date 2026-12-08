export type SheetArrangement = "horizontal" | "vertical";

export function parseSheetArrangement(value: unknown): SheetArrangement | null {
  return value === "horizontal" || value === "vertical" ? value : null;
}
