import type { HTMLAttributes } from "react";
import { MiniRantang } from "@/components/illustrations/rantang-loader";

export type SkeletonVariant = "line" | "card" | "dish-row";

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Layout shape matching lines, recipe/day cards, or meal dish rows. Defaults to "line". */
  variant?: SkeletonVariant;
  /** Optional Indonesian loading label when rendered as a standalone status region. */
  label?: string;
}

/**
 * Warm linen loading placeholder reusing the calm shimmer keyframe from
 * motion.css and using the MiniRantang motif sparingly inside card skeletons.
 */
export function Skeleton({
  variant = "line",
  label,
  className,
  "aria-label": ariaLabel,
  ...rest
}: SkeletonProps) {
  const computedLabel = ariaLabel?.trim() || label?.trim();
  const isAnnounced = Boolean(computedLabel);

  const a11yProps = isAnnounced
    ? {
        role: "status" as const,
        "aria-busy": true,
        "aria-label": computedLabel,
      }
    : {
        "aria-hidden": true as const,
      };

  if (variant === "card") {
    return (
      <div
        {...a11yProps}
        className={[
          "rounded-lg border border-line-strong bg-surface p-4 shadow-flat md:p-5",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        <div
          aria-hidden="true"
          className="mb-4 flex h-28 w-full items-center justify-center rounded-md bg-surface-muted text-ink-subtle"
        >
          <MiniRantang size={28} />
        </div>
        <div aria-hidden="true" className="space-y-2.5">
          <div className="animate-rantang-shimmer h-5 w-2/3 rounded-pill bg-surface-sunken" />
          <div className="animate-rantang-shimmer h-3.5 w-full rounded-pill bg-surface-sunken" />
          <div className="animate-rantang-shimmer h-3.5 w-4/5 rounded-pill bg-surface-sunken" />
        </div>
        <div aria-hidden="true" className="mt-4 flex items-center gap-2">
          <div className="animate-rantang-shimmer h-6 w-20 rounded-pill bg-surface-sunken" />
          <div className="animate-rantang-shimmer h-6 w-24 rounded-pill bg-surface-sunken" />
        </div>
      </div>
    );
  }

  if (variant === "dish-row") {
    return (
      <div
        {...a11yProps}
        className={[
          "flex min-h-16 items-center gap-3 rounded-md border border-line-strong bg-surface p-3.5",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        <div
          aria-hidden="true"
          className="animate-rantang-shimmer h-11 w-11 shrink-0 rounded-sm bg-surface-sunken"
        />
        <div aria-hidden="true" className="min-w-0 flex-1 space-y-2">
          <div className="animate-rantang-shimmer h-4 w-3/5 rounded-pill bg-surface-sunken" />
          <div className="animate-rantang-shimmer h-3 w-2/5 rounded-pill bg-surface-sunken" />
        </div>
        <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
          <div className="animate-rantang-shimmer h-9 w-9 rounded-sm bg-surface-sunken" />
          <div className="animate-rantang-shimmer h-9 w-9 rounded-sm bg-surface-sunken" />
        </div>
      </div>
    );
  }

  return (
    <div
      {...a11yProps}
      className={[
        "animate-rantang-shimmer h-4 w-full rounded-pill bg-surface-sunken",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    />
  );
}
