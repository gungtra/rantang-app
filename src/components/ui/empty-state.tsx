import type { HTMLAttributes, ReactNode } from "react";

export interface EmptyStateProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** Friendly inline SVG illustration (e.g. EmptyIllustration). */
  illustration: ReactNode;
  /** Casual Indonesian heading explaining the empty or error state. */
  title: string;
  /** Optional warm helper description. */
  description?: string;
  /** Optional primary or recovery action button/link. */
  action?: ReactNode;
}

/**
 * Centered editorial empty-state or friendly error container pairing an
 * illustration with warm Indonesian copy and a clear next action.
 */
export function EmptyState({
  illustration,
  title,
  description,
  action,
  className,
  ...rest
}: EmptyStateProps) {
  return (
    <div
      className={[
        "flex flex-col items-center justify-center gap-3 px-6 py-10 text-center md:py-12",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <div className="mb-1 flex items-center justify-center">{illustration}</div>
      <h2 className="font-display-soft text-title-sm font-semibold text-ink">{title}</h2>
      {description ? (
        <p className="max-w-[44ch] text-base leading-[1.55] text-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-2 flex flex-wrap items-center justify-center gap-3">{action}</div> : null}
    </div>
  );
}
