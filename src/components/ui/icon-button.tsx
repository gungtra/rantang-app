import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { ButtonSize, ButtonVariant } from "@/components/ui/button";

export type IconButtonVariant = ButtonVariant;
export type IconButtonSize = ButtonSize;

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Required Indonesian accessible name mapped to aria-label. */
  label: string;
  /** Icon element displayed inside the button. */
  icon: ReactNode;
  /** Visual variant. Defaults to "secondary". */
  variant?: IconButtonVariant;
  /** Size preset (all sizes >= 44x44). Defaults to "md". */
  size?: IconButtonSize;
  /** Optional toggle state mapped to aria-pressed and non-colour visual cues. */
  pressed?: boolean;
}

const SIZE_CLASSES: Record<IconButtonSize, string> = {
  sm: "h-11 w-11 min-h-11 min-w-11 rounded-sm",
  md: "h-12 w-12 min-h-12 min-w-12 rounded-md",
  lg: "h-13 w-13 min-h-13 min-w-13 rounded-md",
};

const DEFAULT_VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  primary:
    "bg-accent text-ink-inverse border border-accent shadow-tactile hover:bg-accent-hover hover:border-accent-hover active:bg-accent-active active:border-accent-active active:shadow-none",
  secondary:
    "bg-surface text-ink border border-line-strong shadow-flat hover:bg-surface-muted hover:border-ink-muted active:bg-surface-sunken active:border-ink active:shadow-none",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-surface-muted hover:border-line-strong active:bg-surface-sunken active:border-ink-muted",
  danger:
    "bg-danger text-ink-inverse border border-danger shadow-tactile hover:bg-danger-hover hover:border-danger-hover active:bg-danger-ink active:border-danger-ink active:shadow-none",
};

const PRESSED_VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  primary:
    "bg-accent-active text-ink-inverse border-2 border-ink shadow-none hover:bg-accent-hover",
  secondary:
    "bg-accent-soft text-accent-ink border-2 border-accent shadow-none hover:border-accent-hover hover:text-accent-active",
  ghost:
    "bg-accent-soft text-accent-ink border-2 border-accent shadow-none hover:border-accent-hover hover:text-accent-active",
  danger:
    "bg-danger-ink text-ink-inverse border-2 border-ink shadow-none hover:bg-danger-hover",
};

const DISABLED_VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  primary:
    "bg-surface-sunken text-ink-subtle border border-line-strong shadow-none cursor-not-allowed",
  secondary:
    "bg-surface-sunken text-ink-subtle border border-line-strong shadow-none cursor-not-allowed",
  ghost:
    "bg-transparent text-ink-subtle border border-transparent shadow-none cursor-not-allowed",
  danger:
    "bg-surface-sunken text-ink-subtle border border-line-strong shadow-none cursor-not-allowed",
};

/**
 * Icon-only button with a guaranteed >= 44x44px hit target and mandatory Indonesian aria-label.
 * Supports toggleable pressed state backed by border weight, indicator dot, fill, and aria-pressed.
 */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    label,
    icon,
    variant = "secondary",
    size = "md",
    pressed,
    disabled = false,
    type = "button",
    className,
    title,
    "aria-label": ariaLabel,
    ...props
  },
  ref,
) {
  const isPressed = pressed === true;

  const stateClasses = disabled
    ? isPressed
      ? "bg-surface-muted text-ink-subtle border-2 border-ink-subtle shadow-none cursor-not-allowed"
      : DISABLED_VARIANT_CLASSES[variant]
    : isPressed
      ? PRESSED_VARIANT_CLASSES[variant]
      : DEFAULT_VARIANT_CLASSES[variant];

  const indicatorTone = disabled
    ? "bg-ink-subtle"
    : variant === "primary" || variant === "danger"
      ? "bg-ink-inverse"
      : "bg-accent";

  const combinedClassName = [
    "rantang-control",
    variant === "ghost" ? "rantang-btn-ghost" : "rantang-btn",
    "relative inline-flex shrink-0 items-center justify-center select-none",
    "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
    SIZE_CLASSES[size],
    stateClasses,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      aria-pressed={pressed}
      data-pressed={pressed !== undefined ? String(pressed) : undefined}
      title={title ?? label}
      className={combinedClassName}
      {...props}
    >
      <span className="inline-flex items-center justify-center" aria-hidden="true">
        {icon}
      </span>
      {isPressed ? (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-pill ${indicatorTone}`}
        />
      ) : null}
    </button>
  );
});

IconButton.displayName = "IconButton";
