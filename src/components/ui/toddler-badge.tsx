import type { HTMLAttributes } from "react";
import type { ToddlerStatus } from "@/lib/constants";
import { IconBaby, IconCheck, IconClose, IconWarning } from "@/components/ui/icons";

export interface ToddlerBadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Toddler suitability status from domain constants. */
  status: ToddlerStatus;
  /** Compact mode uses a shorter visible Indonesian label while keeping full text for assistive tech. */
  compact?: boolean;
}

interface StatusConfig {
  fullLabel: string;
  compactLabel: string;
  classes: string;
}

const STATUS_CONFIG: Record<ToddlerStatus, StatusConfig> = {
  aman: {
    fullLabel: "Aman untuk si kecil",
    compactLabel: "Aman",
    classes: "bg-success-soft text-success-ink border-success-border",
  },
  sesuaikan: {
    fullLabel: "Bisa untuk si kecil",
    compactLabel: "Sesuaikan",
    classes: "bg-warning-soft text-warning-ink border-warning-border",
  },
  tidak: {
    fullLabel: "Tidak untuk si kecil",
    compactLabel: "Tidak",
    classes: "bg-danger-soft text-danger-ink border-danger-border",
  },
};

function StatusGlyph({ status }: { status: ToddlerStatus }) {
  switch (status) {
    case "aman":
      return <IconCheck size={12} className="shrink-0" />;
    case "sesuaikan":
      return <IconWarning size={12} className="shrink-0" />;
    case "tidak":
      return <IconClose size={12} className="shrink-0" />;
  }
}

/**
 * Reassuring, scannable badge communicating whether a dish is suitable for a
 * toddler ("versi si kecil"). Combines distinct status icons, text, and AAA
 * contrast surfaces so meaning never relies on colour alone.
 */
export function ToddlerBadge({
  status,
  compact = false,
  className,
  title,
  ...rest
}: ToddlerBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      title={title ?? (compact ? config.fullLabel : undefined)}
      className={[
        "inline-flex items-center gap-1 rounded-pill border text-xs font-semibold leading-[1.35] tracking-[0.01em]",
        compact ? "px-2 py-0.5" : "px-2.5 py-0.5",
        config.classes,
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-0.5">
        <IconBaby size={14} className="shrink-0" />
        <StatusGlyph status={status} />
      </span>
      {compact ? (
        <>
          <span aria-hidden="true">{config.compactLabel}</span>
          <span className="sr-only">{config.fullLabel}</span>
        </>
      ) : (
        <span>{config.fullLabel}</span>
      )}
    </span>
  );
}
