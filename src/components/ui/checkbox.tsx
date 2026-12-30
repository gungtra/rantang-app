"use client";

import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "checked" | "onChange"> {
  /** Whether the setting checkbox is currently checked. */
  checked: boolean;
  /** Callback fired with the next checked state when toggled. */
  onCheckedChange: (next: boolean) => void;
  /** Primary setting label (stays crisp and active when checked — never struck through). */
  label: ReactNode;
  /** Optional supporting explanation linked to the input via aria-describedby. */
  hint?: ReactNode;
}

/**
 * Settings-style toggle checkbox for household preferences, toddler rules,
 * and recipe flags (e.g. "Mau dicoba"). Enforces a >= 44px touch target,
 * dual-contrast :focus-visible ring, WCAG AA contrast in every state,
 * reduced-motion compliance, and zero strike-through when checked.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    checked,
    onCheckedChange,
    label,
    hint,
    disabled = false,
    className,
    id,
    "aria-describedby": ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const describedBy =
    [hintId, ariaDescribedBy].filter(Boolean).join(" ") || undefined;

  const reducedMotion = useReducedMotion();
  const [animateToggle, setAnimateToggle] = useState(false);

  const shouldAnimate = checked && animateToggle && !reducedMotion;

  return (
    <label
      htmlFor={inputId}
      data-checked={checked ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
      className={[
        "rantang-checkbox group relative flex min-h-11 w-full items-start gap-3 rounded-md px-3 py-2.5 select-none",
        disabled
          ? "cursor-not-allowed bg-surface-sunken text-ink-subtle"
          : "cursor-pointer text-ink hover:bg-surface-muted active:bg-surface-sunken",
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
        aria-describedby={describedBy}
        onChange={(event) => {
          const next = event.target.checked;
          setAnimateToggle(next && !reducedMotion);
          onCheckedChange(next);
        }}
        className="rantang-checkbox-input sr-only"
        {...rest}
      />

      <span
        aria-hidden="true"
        onAnimationEnd={() => setAnimateToggle(false)}
        className={[
          "rantang-checkbox-box mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-xs border-2",
          checked
            ? disabled
              ? "border-ink-subtle bg-ink-subtle text-ink-inverse"
              : "border-accent bg-accent text-ink-inverse group-hover:border-accent-hover group-hover:bg-accent-hover"
            : disabled
              ? "border-line-strong bg-surface-sunken text-transparent"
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
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={shouldAnimate ? "animate-check-draw" : undefined}
            />
          </svg>
        ) : null}
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={[
            "text-base font-medium leading-[1.4]",
            disabled ? "text-ink-subtle" : "text-ink",
          ].join(" ")}
        >
          {label}
        </span>
        {hint ? (
          <span
            id={hintId}
            className={[
              "text-sm leading-[1.4]",
              disabled ? "text-ink-subtle" : "text-ink-muted",
            ].join(" ")}
          >
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  );
});

Checkbox.displayName = "Checkbox";
