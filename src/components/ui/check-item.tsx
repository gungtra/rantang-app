"use client";

import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { Pill } from "@/components/ui/pill";

export type CheckItemStatusTone = "success" | "warning";

export interface CheckItemStatus {
  /** Semantic tone rendered as a trailing pill with text + icon. */
  tone: CheckItemStatusTone;
  /** Short Indonesian status copy, e.g. "Ada di dapur" or "Kurang". */
  label: string;
}

export interface CheckItemProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "checked" | "onChange"> {
  /** Whether the item is checked off. */
  checked: boolean;
  /** Callback fired with the next checked state. */
  onCheckedChange: (next: boolean) => void;
  /** Primary item label (e.g. ingredient name or prep action). */
  label: ReactNode;
  /** Secondary metadata such as package quantity, scaled amount, or estimated price. */
  meta?: ReactNode;
  /** Optional leading icon (e.g. `IngredientIcon`). */
  icon?: ReactNode;
  /** Optional trailing status pill (text + icon, never colour alone). */
  status?: CheckItemStatus;
  /**
   * Whether checked labels show strike-through text (shopping-list default).
   * Set to `false` for prep checklists so checked rows dim slightly instead.
   */
  strike?: boolean;
}

/**
 * One-handed shopping-list and prep-checklist row with a >= 52px touch target,
 * high-contrast checkbox border, animated SVG stroke checkmark, optional trailing
 * status pill, and configurable strike-through vs subtle dimming when checked.
 */
export const CheckItem = forwardRef<HTMLInputElement, CheckItemProps>(function CheckItem(
  {
    checked,
    onCheckedChange,
    label,
    meta,
    icon,
    status,
    strike = true,
    disabled = false,
    className,
    id,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const reducedMotion = useReducedMotion();
  const [animateToggle, setAnimateToggle] = useState(false);

  const shouldAnimate = checked && animateToggle && !reducedMotion;
  const isDimmed = checked && !strike;

  return (
    <label
      htmlFor={inputId}
      data-checked={checked ? "true" : "false"}
      data-dimmed={isDimmed ? "true" : undefined}
      className={[
        "rantang-check-row group relative flex min-h-13 w-full items-center gap-3 rounded-md px-3.5 py-2.5 transition-colors select-none",
        disabled
          ? "cursor-not-allowed bg-surface-sunken text-ink-subtle"
          : checked
            ? "cursor-pointer bg-surface-muted text-ink-subtle hover:bg-surface-sunken"
            : "cursor-pointer bg-surface text-ink hover:bg-surface-muted",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => {
          const next = event.target.checked;
          setAnimateToggle(next && !reducedMotion);
          onCheckedChange(next);
        }}
        className="rantang-check-input sr-only"
        {...rest}
      />

      <span
        aria-hidden="true"
        onAnimationEnd={() => setAnimateToggle(false)}
        className={[
          "rantang-check-box inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-xs border-2 transition-colors",
          checked
            ? disabled
              ? "border-line-strong bg-line-strong text-ink-inverse"
              : "border-leaf bg-leaf text-ink-inverse"
            : disabled
              ? "border-line-strong bg-surface-muted text-transparent"
              : "border-line-strong bg-surface text-transparent group-hover:border-accent",
          shouldAnimate ? "animate-check-box-pop" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {checked ? (
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M5 12.5L9.8 17.3L19 7.5"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={shouldAnimate ? "animate-check-draw" : undefined}
            />
          </svg>
        ) : null}
      </span>

      {icon ? (
        <span
          aria-hidden="true"
          className={[
            "rantang-check-icon inline-flex h-7 w-7 shrink-0 items-center justify-center text-lg leading-none transition-opacity",
            isDimmed ? "opacity-75" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {icon}
        </span>
      ) : null}

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={[
            "rantang-check-label text-base font-medium leading-[1.4] transition-colors",
            checked
              ? strike
                ? "line-through text-ink-subtle"
                : "text-ink-subtle"
              : disabled
                ? "text-ink-subtle"
                : "text-ink",
          ].join(" ")}
        >
          {label}
        </span>
        {meta ? (
          <span
            className={[
              "rantang-check-meta text-sm leading-[1.35] tabular-rupiah transition-colors",
              isDimmed || disabled ? "text-ink-subtle" : "text-ink-muted",
            ].join(" ")}
          >
            {meta}
          </span>
        ) : null}
      </span>

      {status ? (
        <Pill
          tone={status.tone}
          className="rantang-check-status shrink-0 whitespace-nowrap"
        >
          {status.label}
        </Pill>
      ) : null}
    </label>
  );
});

CheckItem.displayName = "CheckItem";
