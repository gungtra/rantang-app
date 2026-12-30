"use client";

import {
  forwardRef,
  useId,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { IconMinus, IconPlus } from "@/components/ui/icons";

export interface StepperProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Current numeric value. */
  value: number;
  /** Called when the user increments, decrements, or adjusts the value via keyboard. */
  onChange: (next: number) => void;
  /** Optional minimum bound (inclusive). */
  min?: number;
  /** Optional maximum bound (inclusive). */
  max?: number;
  /** Increment/decrement step size. Defaults to 1. */
  step?: number;
  /** Visible and accessible Indonesian label (e.g. "Dewasa", "Porsi"). */
  label: string;
  /** Optional formatter for the displayed value (e.g. n => `${n} porsi`). */
  format?: (value: number) => string;
  /** Disables both buttons and keyboard interaction. */
  disabled?: boolean;
  /** Visually hides the label text while preserving it for assistive technology. */
  hideLabel?: boolean;
  /** Custom aria-label for the decrement button. */
  decrementLabel?: string;
  /** Custom aria-label for the increment button. */
  incrementLabel?: string;
}

function getDecimalPrecision(n: number): number {
  const str = String(n);
  const dotIndex = str.indexOf(".");
  return dotIndex === -1 ? 0 : str.length - dotIndex - 1;
}

function clampAndRound(
  next: number,
  step: number,
  current: number,
  min?: number,
  max?: number,
): number {
  const precision = Math.max(getDecimalPrecision(step), getDecimalPrecision(current));
  let clamped = next;
  if (min !== undefined && clamped < min) clamped = min;
  if (max !== undefined && clamped > max) clamped = max;
  return precision > 0 ? Number(clamped.toFixed(precision)) : Math.round(clamped);
}

/**
 * Tactile numeric stepper with >= 44px decrement/increment buttons and a keyboard-accessible
 * spinbutton readout (ArrowUp/Down/Left/Right, PageUp/PageDown, Home/End).
 */
export const Stepper = forwardRef<HTMLDivElement, StepperProps>(function Stepper(
  {
    value,
    onChange,
    min,
    max,
    step = 1,
    label,
    format,
    disabled = false,
    hideLabel = false,
    decrementLabel,
    incrementLabel,
    id,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const labelId = `${groupId}-label`;

  const safeStep = step > 0 ? step : 1;
  const atMin = min !== undefined && value <= min;
  const atMax = max !== undefined && value >= max;
  const formattedValue = format ? format(value) : String(value);

  const commit = (rawNext: number) => {
    if (disabled) return;
    const next = clampAndRound(rawNext, safeStep, value, min, max);
    if (next !== value) {
      onChange(next);
    }
  };

  const handleDecrement = () => {
    commit(value - safeStep);
  };

  const handleIncrement = () => {
    commit(value + safeStep);
  };

  const handleSpinKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        event.preventDefault();
        commit(value + safeStep);
        break;
      case "ArrowDown":
      case "ArrowLeft":
        event.preventDefault();
        commit(value - safeStep);
        break;
      case "PageUp":
        event.preventDefault();
        commit(value + safeStep * 5);
        break;
      case "PageDown":
        event.preventDefault();
        commit(value - safeStep * 5);
        break;
      case "Home":
        if (min !== undefined) {
          event.preventDefault();
          commit(min);
        }
        break;
      case "End":
        if (max !== undefined) {
          event.preventDefault();
          commit(max);
        }
        break;
      default:
        break;
    }
  };

  const buttonBase =
    "rantang-control rantang-btn inline-flex h-11 w-11 min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm border transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] select-none";

  const activeButtonStyle =
    "bg-surface text-ink border-line-strong shadow-flat hover:bg-surface-muted hover:border-ink-muted active:bg-surface-sunken active:border-ink active:shadow-none";

  const disabledButtonStyle =
    "bg-surface-sunken text-ink-subtle border-line-strong shadow-none cursor-not-allowed";

  const decrementDisabled = disabled || atMin;
  const incrementDisabled = disabled || atMax;

  const groupLabelledBy = ariaLabelledBy ?? (!ariaLabel ? labelId : undefined);

  return (
    <div
      ref={ref}
      id={id}
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={groupLabelledBy}
      aria-disabled={disabled || undefined}
      className={
        className
          ? `inline-flex items-center justify-between gap-3 ${className}`
          : "inline-flex items-center justify-between gap-3"
      }
      {...props}
    >
      <span
        id={labelId}
        className={hideLabel ? "sr-only" : "text-sm font-semibold text-ink"}
      >
        {label}
      </span>

      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={decrementDisabled}
          aria-label={decrementLabel ?? `Kurangi ${label}`}
          className={`${buttonBase} ${decrementDisabled ? disabledButtonStyle : activeButtonStyle}`}
        >
          <IconMinus size={18} />
        </button>

        <div
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={formattedValue}
          aria-disabled={disabled || undefined}
          aria-live="polite"
          aria-atomic="true"
          onKeyDown={handleSpinKeyDown}
          className={[
            "rantang-control tabular-rupiah inline-flex min-h-11 min-w-14 items-center justify-center rounded-sm border px-3 text-center text-base font-bold select-none",
            disabled
              ? "bg-surface-sunken text-ink-subtle border-line-strong cursor-not-allowed"
              : "bg-surface text-ink border-line-strong",
          ].join(" ")}
        >
          {formattedValue}
        </div>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={incrementDisabled}
          aria-label={incrementLabel ?? `Tambah ${label}`}
          className={`${buttonBase} ${incrementDisabled ? disabledButtonStyle : activeButtonStyle}`}
        >
          <IconPlus size={18} />
        </button>
      </div>
    </div>
  );
});

Stepper.displayName = "Stepper";
