import type { ReactNode } from "react";

/** Page title block: Alegreya heading, optional subtitle and actions (wrap under the title on mobile). Sits on the kitchen sky, so the text uses the on-sky colours. */
export function PageHeader({ title, subtitle, actions, id }: { title: string; subtitle?: ReactNode; actions?: ReactNode; id?: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 space-y-1">
        <h1 id={id} className="font-heading text-[2.125rem] leading-[1.1] font-semibold text-on-sky md:text-[2.5rem]">
          {title}
        </h1>
        {subtitle && <div className="font-heading text-[1.05rem] leading-snug text-on-sky-muted italic">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
