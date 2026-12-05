import type { ReactNode } from "react";

type Props = {
  kicker: string;
  title: string;
  body: string;
  children?: ReactNode;
};

export function StatusSheet({ kicker, title, body, children }: Props) {
  return (
    <article className="sheet">
      <div className="flex flex-1 flex-col items-center justify-center px-[12mm] text-center">
        <p className="text-[8pt] font-semibold uppercase tracking-[0.22em] text-moss">{kicker}</p>
        <h1 className="mt-[4mm] font-serif text-[28pt] leading-none">{title}</h1>
        <p className="mt-[4mm] max-w-[150mm] text-[11pt] leading-relaxed text-muted">{body}</p>
        {children ? <div className="mt-[6mm] flex flex-wrap justify-center gap-[2mm]">{children}</div> : null}
      </div>
    </article>
  );
}
