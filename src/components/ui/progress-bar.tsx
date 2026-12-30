import type { HTMLAttributes } from "react";

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Current progress value (clamped between 0 and max). */
  value: number;
  /** Maximum value representing 100% completion. */
  max: number;
  /** Accessible name describing what is progressing (e.g. "Langkah pendaftaran"). */
  label: string;
}

/**
 * Accessible horizontal progress indicator used in onboarding steps and setup
 * flows. Framed with --color-line-strong so track bounds stay >= 3:1 visible.
 */
export function ProgressBar({
  value,
  max,
  label,
  className,
  "aria-label": ariaLabel,
  "aria-valuetext": ariaValuetext,
  ...rest
}: ProgressBarProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 1;
  const clampedValue = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), safeMax)
    : 0;
  const percent = (clampedValue / safeMax) * 100;
  const isComplete = clampedValue >= safeMax;

  return (
    <div
      role="progressbar"
      aria-label={ariaLabel ?? label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clampedValue}
      aria-valuetext={ariaValuetext ?? `${clampedValue} dari ${safeMax}`}
      className={[
        "h-2.5 w-full overflow-hidden rounded-pill border border-line-strong bg-surface-sunken",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <div
        className={[
          "rantang-progress-fill h-full rounded-pill",
          isComplete ? "bg-leaf" : "bg-accent",
        ].join(" ")}
        style={{ width: `${percent.toFixed(2)}%` }}
      />
    </div>
  );
}
