import type { ReactNode } from "react";

type Props = {
  kicker: string;
  title: string;
  body: string;
  children?: ReactNode;
};

export function StatusSheet({ kicker, title, body, children }: Props) {
  return (
    <article className="status-panel">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">{kicker}</p>
      <h1 className="mt-4 font-serif text-4xl leading-none">{title}</h1>
      <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">{body}</p>
      {children ? <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div> : null}
    </article>
  );
}
