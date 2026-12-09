import { useLayoutEffect, useRef } from "react";

export function useEqualCardHeight(active: boolean, signature: string) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !active) return;

    let width = -1;
    let cancelled = false;

    const apply = () => {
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
      for (const card of root.querySelectorAll<HTMLElement>(":scope > .tense-card")) {
        card.style.height = "";
      }
    };
  }, [active, signature]);

  return ref;
}
