import { useLayoutEffect, useRef } from "react";

function lineRects(node: HTMLElement): DOMRect[] {
  const range = document.createRange();
  range.selectNodeContents(node);
  return [...range.getClientRects()].filter((rect) => rect.width > 1 && rect.height > 1);
}

function hasOrphan(node: HTMLElement): boolean {
  const rects = lineRects(node);
  if (rects.length <= 1) return false;
  const widest = Math.max(...rects.map((rect) => rect.width));
  const last = rects[rects.length - 1];
  return last !== undefined && last.width < widest * 0.45;
}

function fitForm(node: HTMLElement) {
  node.style.fontSize = "";
  const base = Number.parseFloat(getComputedStyle(node).fontSize);
  if (!Number.isFinite(base) || base <= 0) return;
  const min = base * 0.84;
  let size = base;
  while (size > min && hasOrphan(node)) {
    size = Math.round((size - 0.5) * 10) / 10;
    node.style.fontSize = `${size}px`;
  }
  if (hasOrphan(node)) node.style.fontSize = "";
}

export function useSheetLayout(equalize: boolean, signature: string) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    let width = -1;
    let cancelled = false;

    const apply = () => {
      if (root.offsetWidth === 0) return;
      for (const node of root.querySelectorAll<HTMLElement>(".conj-form")) fitForm(node);
      if (!equalize) return;
      const cards = [...root.querySelectorAll<HTMLElement>(":scope > .tense-card")];
      if (cards.length === 0) return;
      for (const card of cards) card.style.height = "auto";
      const max = cards.reduce((tallest, card) => Math.max(tallest, card.offsetHeight), 0);
      for (const card of cards) card.style.height = `${max}px`;
    };

    const onResize = () => {
      if (root.clientWidth === width) return;
      width = root.clientWidth;
      apply();
    };

    onResize();
    const observer = new ResizeObserver(onResize);
    observer.observe(root);
    void document.fonts?.ready.then(() => {
      if (cancelled) return;
      width = -1;
      onResize();
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      for (const node of root.querySelectorAll<HTMLElement>(".conj-form")) node.style.fontSize = "";
      for (const card of root.querySelectorAll<HTMLElement>(":scope > .tense-card")) card.style.height = "";
    };
  }, [equalize, signature]);

  return ref;
}
