import type { HTMLAttributes } from "react";
import { IconCheck, IconTimer } from "@/components/ui/icons";

export interface TimerDisplayProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Remaining countdown time in seconds. */
  secondsLeft: number;
  /** Total initial duration of the timer in seconds. */
  totalSeconds: number;
  /** Whether the countdown is actively ticking. */
  running: boolean;
  /** Whether the timer has finished counting down. */
  done: boolean;
}

const RING_SIZE = 204;
const RING_STROKE = 9;
const RING_RADIUS = (RING_SIZE - RING_STROKE * 2) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatSpokenDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const parts: string[] = [];

  if (hours > 0) parts.push(`${hours} jam`);
  if (minutes > 0) parts.push(`${minutes} menit`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds} detik`);
  return parts.join(" ");
}

/**
 * Large, across-the-kitchen countdown display for Cook Mode (/masak/[id]).
 * Purely presentational; timer state and controls live in the calling page.
 */
export function TimerDisplay({
  secondsLeft,
  totalSeconds,
  running,
  done,
  className,
  "aria-label": ariaLabel,
  ...rest
}: TimerDisplayProps) {
  const safeTotal = Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 1;
  const safeLeft = Math.max(0, Number.isFinite(secondsLeft) ? secondsLeft : 0);
  const remainingFraction = done ? 1 : Math.min(safeLeft / safeTotal, 1);
  const dashOffset = RING_CIRCUMFERENCE * (1 - remainingFraction);

  const isReady = !running && !done && safeLeft >= safeTotal && totalSeconds > 0;

  const statusLabel = done
    ? "Waktu habis!"
    : running
      ? "Berjalan"
      : isReady
        ? "Siap"
        : "Dijeda";

  const statusClasses = done
    ? "bg-success-soft text-success-ink border-success-border"
    : running
      ? "bg-accent-soft text-accent-ink border-accent-border"
      : isReady
        ? "bg-neutral-soft text-neutral-ink border-line"
        : "bg-info-soft text-info-ink border-info-border";

  const ringStrokeColor = done
    ? "var(--color-leaf)"
    : running
      ? "var(--color-accent)"
      : "var(--color-info)";

  const formattedRemaining = formatClock(done ? 0 : safeLeft);
  const formattedTotal = formatClock(totalSeconds);

  const computedAriaLabel =
    ariaLabel ??
    (done
      ? "Timer memasak: waktu habis"
      : `Timer memasak: ${formatSpokenDuration(safeLeft)} tersisa, ${statusLabel.toLowerCase()}`);

  return (
    <div
      role="timer"
      aria-label={computedAriaLabel}
      className={[
        "inline-flex flex-col items-center justify-center gap-3 rounded-xl border border-line-strong bg-surface px-6 py-5 shadow-card",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <div className="relative flex h-[204px] w-[204px] items-center justify-center">
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          fill="none"
          aria-hidden="true"
          focusable="false"
          className="-rotate-90"
        >
          {/* Crisp outer boundary ring for >= 3:1 visibility against surface */}
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS + RING_STROKE / 2}
            stroke="var(--color-line-strong)"
            strokeWidth={1.25}
          />
          {/* Base unfilled track */}
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke="var(--color-surface-sunken)"
            strokeWidth={RING_STROKE}
          />
          {/* Active remaining or completed arc */}
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RING_RADIUS}
            stroke={ringStrokeColor}
            strokeWidth={RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="rantang-timer-ring-progress"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">
          <span
            className={[
              "font-bold tracking-[-0.03em] text-ink tabular-rupiah",
              formattedRemaining.length > 5 ? "text-title-lg" : "text-cook-timer",
            ].join(" ")}
            aria-hidden="true"
          >
            {formattedRemaining}
          </span>
          <span className="sr-only">
            {done ? "0 detik tersisa" : `${formatSpokenDuration(safeLeft)} tersisa`}
          </span>
          {totalSeconds > 0 ? (
            <span className="text-xs font-medium text-ink-muted tabular-rupiah">
              dari {formattedTotal}
            </span>
          ) : null}
        </div>
      </div>

      <span
        className={[
          "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1 text-xs font-semibold leading-[1.35]",
          statusClasses,
        ].join(" ")}
      >
        <span aria-hidden="true" className="inline-flex shrink-0 items-center gap-1">
          {done ? (
            <IconCheck size={14} />
          ) : running ? (
            <>
              <span className="rantang-timer-dot-running inline-block h-2 w-2 rounded-pill bg-accent" />
              <IconTimer size={14} />
            </>
          ) : (
            <IconTimer size={14} />
          )}
        </span>
        <span>{statusLabel}</span>
      </span>

      {/* Politely announce completion to assistive tech without announcing every tick */}
      <span role="status" aria-live="polite" className="sr-only">
        {done ? "Timer memasak selesai, waktu habis!" : ""}
      </span>
    </div>
  );
}
