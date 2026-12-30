import type { AriaRole, HTMLAttributes, ReactNode } from "react";
import { IconCheck, IconWarning } from "@/components/ui/icons";

export type InlineMessageTone = "info" | "success" | "warning" | "danger";

export interface InlineMessageProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "role" | "children"> {
  /** Semantic tone controlling icon, border accent, and AAA surface/ink pairing. */
  tone: InlineMessageTone;
  children: ReactNode;
  /** Optional explicit ARIA role override (defaults to "alert" for danger, "status" for warning/success). */
  role?: AriaRole;
}

const TONE_CLASSES: Record<InlineMessageTone, string> = {
  info: "bg-info-soft text-info-ink border-info-border border-l-info",
  success: "bg-success-soft text-success-ink border-success-border border-l-success",
  warning: "bg-warning-soft text-warning-ink border-warning-border border-l-warning",
  danger: "bg-danger-soft text-danger-ink border-danger-border border-l-danger",
};

const DEFAULT_ROLES: Record<InlineMessageTone, AriaRole | undefined> = {
  info: undefined,
  success: "status",
  warning: "status",
  danger: "alert",
};

function ToneIcon({ tone }: { tone: InlineMessageTone }) {
  switch (tone) {
    case "success":
      return <IconCheck size={18} className="shrink-0" />;
    case "warning":
      return <IconWarning size={18} className="shrink-0" />;
    case "danger":
      return (
        <svg
          width={18}
          height={18}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
          className="shrink-0"
        >
          <path
            d="M7.86 3H16.14L21 7.86V16.14L16.14 21H7.86L3 16.14V7.86L7.86 3Z"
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
          width={18}
          height={18}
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
  }
}

/**
 * Inline contextual callout for toddler adjustments, price estimates, warnings,
 * confirmations, and form-level error notices.
 */
export function InlineMessage({
  tone,
  children,
  role,
  className,
  ...rest
}: InlineMessageProps) {
  const resolvedRole = role ?? DEFAULT_ROLES[tone];

  return (
    <div
      role={resolvedRole}
      className={[
        "flex items-start gap-3 rounded-md border border-l-4 px-4 py-3 text-sm leading-[1.5]",
        TONE_CLASSES[tone],
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <span aria-hidden="true" className="mt-0.5 inline-flex shrink-0 items-center">
        <ToneIcon tone={tone} />
      </span>
      <div className="min-w-0 flex-1 max-w-[65ch]">{children}</div>
    </div>
  );
}
