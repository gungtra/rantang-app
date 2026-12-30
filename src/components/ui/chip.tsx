"use client";

import {
  forwardRef,
  useState,
  type AnimationEvent,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { IconCheck } from "@/components/ui/icons";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  /** Whether the chip is currently selected. */
  pressed: boolean;
  /** Called with the next pressed state when toggled. */
  onPressedChange: (next: boolean) => void;
  /** Optional leading icon. */
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * Multi-select toggle chip used across onboarding preferences, pantry items, and recipe filters.
 * Pops briefly via .animate-pop when toggled on (respecting prefers-reduced-motion). "Meja Keluarga": an unselected
 * chip is a linen pill with a rim, a selected one is solid terracotta with a checkmark, so state never relies on
 * colour alone.
 */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  {
    pressed,
    onPressedChange,
    icon,
    disabled = false,
    type = "button",
    className,
    onClick,
    onAnimationEnd,
    children,
    ...props
  },
  ref,
) {
  const reducedMotion = useReducedMotion();
  const [isPopping, setIsPopping] = useState(false);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) {
      return;
    }

    const nextPressed = !pressed;
    if (nextPressed && !reducedMotion) {
      setIsPopping(true);
    } else {
      setIsPopping(false);
    }
    onPressedChange(nextPressed);
  };

  const handleAnimationEnd = (event: AnimationEvent<HTMLButtonElement>) => {
    setIsPopping(false);
    onAnimationEnd?.(event);
  };

  const stateClasses = disabled
    ? pressed
      ? "bg-surface-muted text-ink-subtle border-ink-subtle ring-1 ring-inset ring-ink-subtle shadow-none cursor-not-allowed font-semibold"
      : "bg-surface-sunken text-ink-subtle border-line-strong shadow-none cursor-not-allowed font-medium"
    : pressed
      ? "bg-accent text-ink-inverse border-accent shadow-[0_3px_10px_-3px_rgb(179_63_27/0.42)] font-bold hover:bg-accent-hover hover:border-accent-hover"
      : "bg-surface-muted text-ink border-line-strong font-semibold hover:bg-surface-sunken hover:border-ink-muted active:bg-surface-sunken active:border-ink";

  const shouldAnimatePop = isPopping && pressed && !reducedMotion;

  const combinedClassName = [
    "rantang-control",
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-pill border px-4 py-2 text-sm leading-snug select-none",
    "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
    stateClasses,
    shouldAnimatePop ? "animate-pop" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-pressed={pressed}
      data-pressed={String(pressed)}
      onClick={handleClick}
      onAnimationEnd={handleAnimationEnd}
      className={combinedClassName}
      {...props}
    >
      {icon ? (
        <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
      {pressed ? (
        <IconCheck size={16} className="shrink-0" />
      ) : null}
    </button>
  );
});

Chip.displayName = "Chip";
