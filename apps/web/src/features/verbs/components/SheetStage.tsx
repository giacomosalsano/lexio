import type { ReactNode } from "react";
import { SheetFrame } from "./SheetFrame";

type Props = {
  preview: boolean;
  onClosePreview: () => void;
  screen: ReactNode;
  printSheet: ReactNode;
};

export function SheetStage({ preview, onClosePreview, screen, printSheet }: Props) {
  const page = <div className="print-page">{printSheet}</div>;

  if (preview) {
    return (
      <div className="preview-stage">
        <div className="preview-chrome">
          <p>
            <span className="font-semibold text-ink">Preview</span>
            <span className="text-muted"> · A4 landscape, 8 mm margin. Close to return to screen reading.</span>
          </p>
          <button type="button" onClick={onClosePreview} className="preview-close">
            Close preview
          </button>
        </div>
        <SheetFrame>{page}</SheetFrame>
      </div>
    );
  }

  return (
    <>
      <div className="screen-reading">{screen}</div>
      <div className="print-slot" aria-hidden="true" inert>
        {page}
      </div>
    </>
  );
}
