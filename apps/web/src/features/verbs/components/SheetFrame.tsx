import { useEffect, useRef, useState, type ReactNode } from "react";

const MM_TO_PX = 96 / 25.4;
const SHEET_WIDTH = 297 * MM_TO_PX;
const SHEET_HEIGHT = 210 * MM_TO_PX;

export function SheetFrame({ children }: { children: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;

    const update = () => {
      const available = element.clientWidth;
      const next = Math.min(1, (available - 2) / SHEET_WIDTH);
      setScale(next > 0.2 ? next : 0.2);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} className="sheet-stage w-full">
      <div
        className="sheet-spacer"
        style={{ width: SHEET_WIDTH * scale, height: SHEET_HEIGHT * scale }}
      >
        <div className="sheet-scaler" style={{ transform: `scale(${scale})` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
