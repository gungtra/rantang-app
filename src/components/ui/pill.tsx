import type { HTMLAttributes, ReactNode } from "react";
import { IconCheck, IconWarning } from "@/components/ui/icons";

export type PillTone = "success" | "danger" | "warning" | "neutral" | "info";

export interface PillProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Semantic tone driving surface tint, AAA ink, and non-colour status icon. */
  tone: PillTone;
  children: ReactNode;
  /** Optional custom leading icon; pass `null` to suppress the default semantic icon. */
  icon?: ReactNode;
}

const TONE_CLASSES: Record<PillTone, string> = {
  success: "bg-success-soft text-success-ink border-success-border",
  danger: "bg-danger-soft text-danger-ink border-danger-border",
  warning: "bg-warning-soft text-warning-ink border-warning-border",
  info: "bg-info-soft text-info-ink border-info-border",
  neutral: "bg-neutral-soft text-neutral-ink border-line",
};

function DefaultPillIcon({ tone }: { tone: PillTone }) {
  switch (tone) {
    case "success":
      return <IconCheck size={13} className="shrink-0" />;
    case "warning":
      return <IconWarning size={13} className="shrink-0" />;
    case "danger":
      return (
        <svg
          width={13}
          height={13}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className="shrink-0"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="12"
            y1="8"
            x2="12"
            y2="13"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="12" cy="16.5" r="1" fill="currentColor" />
        </svg>
      );
    case "info":
      return (
        <svg
          width={13}
          height={13}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className="shrink-0"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="12"
            y1="11"
            x2="12"
            y2="16"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="12" cy="7.75" r="1" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}

/**
 * Compact status pill for budget deltas ("Hemat Rp...", "Lebih Rp..."),
 * stale-price alerts, estimates, and neutral metadata counts.
 */
export function Pill({ tone, children, icon, className, ...rest }: PillProps) {
  const leadingIcon = icon === undefined ? <DefaultPillIcon tone={tone} /> : icon;

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-semibold leading-[1.4] tracking-[0.01em] tabular-rupiah",
        TONE_CLASSES[tone],
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {leadingIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {leadingIcon}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
