"use client";

import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { formatRupiah } from "@/lib/format";

export interface RupiahSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Current amount in Rupiah. */
  value: number;
  /** Called with the updated Rupiah amount (clamped and stepped). */
  onChange: (value: number) => void;
  /** Minimum Rupiah value (inclusive). */
  min: number;
  /** Maximum Rupiah value (inclusive). */
  max: number;
  /** Step increment in Rupiah (e.g. 10_000). */
  step: number;
  /** Visible and accessible Indonesian label (e.g. "Budget belanja mingguan"). */
  label: string;
  /** Disables both the slider and direct numeric input. */
  disabled?: boolean;
  /** Optional Indonesian helper text displayed below the range bounds. */
  hint?: string;
  /** Optional form field name forwarded to the native range input. */
  name?: string;
  /** Whether to show the synchronized typeable Rupiah input alongside the slider. Defaults to true. */
  allowInput?: boolean;
}

function clamp(n: number, min: number, max: number): number {
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

function snapToStep(n: number, min: number, max: number, step: number): number {
  const safeStep = step > 0 ? step : 1;
  const snapped = min + Math.round((n - min) / safeStep) * safeStep;
  return clamp(snapped, min, max);
}

/**
 * Big, thumb-friendly Rupiah range slider paired with a direct typeable Rupiah input.
 * Supports full keyboard navigation (Arrow keys, PageUp/PageDown for 5x step, Home/End)
 * and renders a high-contrast bordered track that stays readable in market sunlight.
 */
export const RupiahSlider = forwardRef<HTMLInputElement, RupiahSliderProps>(
  function RupiahSlider(
    {
      value,
      onChange,
      min,
      max,
      step,
      label,
      disabled = false,
      hint,
      name,
      allowInput = true,
      id,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...wrapperProps
    },
    ref,
  ) {
    const generatedId = useId();
    const sliderId = id ?? generatedId;
    const inputId = `${sliderId}-input`;
    const boundsId = `${sliderId}-bounds`;
    const hintId = hint ? `${sliderId}-hint` : undefined;

    const safeStep = step > 0 ? step : 1;
    const safeMax = max > min ? max : min + safeStep;
    const clampedValue = clamp(Math.round(value), min, safeMax);
    const percent = ((clampedValue - min) / (safeMax - min)) * 100;

    // Draft holds raw text while the direct Rupiah field is being edited.
    const [draft, setDraft] = useState<string | null>(null);

    const formattedPlainNumber = clampedValue.toLocaleString("id-ID");
    const formattedRupiah = formatRupiah(clampedValue);

    const describedBy =
      [boundsId, hintId, ariaDescribedBy].filter(Boolean).join(" ") || undefined;

    const handleSliderChange = (event: ChangeEvent<HTMLInputElement>) => {
      const next = snapToStep(Number(event.target.value), min, safeMax, safeStep);
      setDraft(null);
      if (next !== value) {
        onChange(next);
      }
    };

    const handleSliderKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (disabled) return;
      if (event.key === "PageUp") {
        event.preventDefault();
        const next = snapToStep(clampedValue + safeStep * 5, min, safeMax, safeStep);
        setDraft(null);
        if (next !== value) onChange(next);
      } else if (event.key === "PageDown") {
        event.preventDefault();
        const next = snapToStep(clampedValue - safeStep * 5, min, safeMax, safeStep);
        setDraft(null);
        if (next !== value) onChange(next);
      }
    };

    const handleInputFocus = () => {
      setDraft(String(clampedValue));
    };

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
      const digitsOnly = event.target.value.replace(/[^\d]/g, "");
      setDraft(digitsOnly);

      if (digitsOnly.length > 0) {
        const parsed = Number(digitsOnly);
        if (Number.isFinite(parsed) && parsed >= min && parsed <= safeMax) {
          onChange(parsed);
        }
      }
    };

    const commitDraft = () => {
      if (draft === null) return;
      const digitsOnly = draft.replace(/[^\d]/g, "");
      setDraft(null);

      if (digitsOnly.length === 0) {
        return;
      }

      const parsed = Number(digitsOnly);
      if (!Number.isFinite(parsed)) {
        return;
      }

      const committed = snapToStep(parsed, min, safeMax, safeStep);
      if (committed !== value) {
        onChange(committed);
      }
    };

    const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitDraft();
      } else if (event.key === "Escape") {
        event.preventDefault();
        setDraft(null);
      }
    };

    const sliderStyle = {
      "--slider-percent": `${percent.toFixed(2)}%`,
    } as CSSProperties;

    return (
      <div
        className={className ? `flex flex-col gap-3 ${className}` : "flex flex-col gap-3"}
        {...wrapperProps}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor={sliderId} className="text-sm font-semibold text-ink">
            {label}
          </label>

          {allowInput ? (
            <div className="relative inline-flex items-center">
              <span
                className={
                  disabled
                    ? "pointer-events-none absolute left-3 text-sm font-semibold text-ink-subtle select-none"
                    : "pointer-events-none absolute left-3 text-sm font-semibold text-ink-muted select-none"
                }
                aria-hidden="true"
              >
                Rp
              </span>
              <input
                id={inputId}
                type="text"
                inputMode="numeric"
                disabled={disabled}
                value={draft !== null ? draft : formattedPlainNumber}
                onFocus={handleInputFocus}
                onChange={handleInputChange}
                onBlur={commitDraft}
                onKeyDown={handleInputKeyDown}
                aria-label={`Ketik nominal ${label} dalam Rupiah`}
                aria-describedby={describedBy}
                aria-invalid={ariaInvalid}
                className={[
                  "rantang-control tabular-rupiah min-h-11 w-40 rounded-sm border py-2 pl-10 pr-3 text-right text-base font-bold",
                  "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
                  disabled
                    ? "bg-surface-sunken border-line-strong text-ink-subtle cursor-not-allowed"
                    : ariaInvalid === true || ariaInvalid === "true"
                      ? "bg-surface border-2 border-danger text-ink hover:border-danger-hover"
                      : "bg-surface border-line-strong text-ink hover:border-ink-muted focus:border-focus",
                ].join(" ")}
              />
            </div>
          ) : (
            <output
              htmlFor={sliderId}
              className="tabular-rupiah text-lg font-bold text-ink"
              aria-live="polite"
            >
              {formattedRupiah}
            </output>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <input
            ref={ref}
            id={sliderId}
            name={name}
            type="range"
            min={min}
            max={safeMax}
            step={safeStep}
            value={clampedValue}
            disabled={disabled}
            onChange={handleSliderChange}
            onKeyDown={handleSliderKeyDown}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={describedBy}
            aria-invalid={ariaInvalid}
            aria-valuetext={formattedRupiah}
            style={sliderStyle}
            className="rantang-slider"
          />

          <div
            id={boundsId}
            className="tabular-rupiah flex items-center justify-between text-xs font-medium text-ink-muted"
          >
            <span>{formatRupiah(min)}</span>
            <span className="sr-only"> sampai </span>
            <span>{formatRupiah(safeMax)}</span>
          </div>
        </div>

        {hint ? (
          <p id={hintId} className="text-xs text-ink-muted">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

RupiahSlider.displayName = "RupiahSlider";
