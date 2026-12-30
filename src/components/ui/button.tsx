import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { MiniRantang } from "@/components/illustrations/rantang-loader";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual emphasis variant. Defaults to "primary". */
  variant?: ButtonVariant;
  /** Size preset (all sizes enforce >= 44px touch targets). Defaults to "md". */
  size?: ButtonSize;
  /** Displays MiniRantang centered over the label while preserving button width. */
  loading?: boolean;
  /** Optional leading icon element. */
  icon?: ReactNode;
  /** Stretches button to fill its container width. */
  fullWidth?: boolean;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-11 min-w-11 px-4 py-2 text-sm gap-1.5 rounded-pill",
  md: "min-h-12 min-w-11 px-5 py-2.5 text-sm gap-2 rounded-pill",
  lg: "min-h-13 min-w-11 px-6 py-3 text-base gap-2.5 rounded-pill",
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-ink-inverse border-accent shadow-[0_6px_16px_-6px_rgb(179_63_27/0.45)] hover:bg-accent-hover hover:border-accent-hover active:bg-accent-active active:border-accent-active active:shadow-none",
  secondary:
    "bg-surface-muted text-ink border-line-strong hover:bg-surface-sunken hover:border-ink-muted active:bg-surface-sunken active:border-ink active:shadow-none",
  ghost:
    "bg-transparent text-ink border-transparent hover:bg-surface-muted hover:border-line-strong active:bg-surface-sunken active:border-ink-muted",
  danger:
    "bg-danger text-ink-inverse border-danger shadow-[0_6px_16px_-6px_rgb(184_35_46/0.4)] hover:bg-danger-hover hover:border-danger-hover active:bg-danger-ink active:border-danger-ink active:shadow-none",
};

const DISABLED_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-surface-sunken text-ink-subtle border-line-strong shadow-none cursor-not-allowed",
  secondary: "bg-surface-sunken text-ink-subtle border-line-strong shadow-none cursor-not-allowed",
  ghost: "bg-transparent text-ink-subtle border-transparent shadow-none cursor-not-allowed",
  danger: "bg-surface-sunken text-ink-subtle border-line-strong shadow-none cursor-not-allowed",
};

/**
 * Generates button styling classes so <Link className={buttonClasses({ variant: "secondary" })}>
 * visually and ergonomically matches <Button>.
 */
export function buttonClasses({
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  className,
}: ButtonClassOptions = {}): string {
  const isVisuallyDisabled = disabled && !loading;

  const parts = [
    "rantang-control",
    variant === "ghost" ? "rantang-btn-ghost" : "rantang-btn",
    "relative inline-flex items-center justify-center border font-bold leading-snug no-underline select-none",
    "transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
    SIZE_CLASSES[size],
    isVisuallyDisabled ? DISABLED_VARIANT_CLASSES[variant] : VARIANT_CLASSES[variant],
    loading ? "cursor-wait" : "",
    fullWidth ? "w-full" : "",
    className ?? "",
  ];

  return parts.filter(Boolean).join(" ");
}

/**
 * Primary action primitive for Rantang.
 * Enforces >= 44px touch targets across all sizes, WCAG AA contrast in every state,
 * and width-preserving MiniRantang loading state.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    icon,
    fullWidth = false,
    disabled = false,
    type = "button",
    className,
    children,
    ...props
  },
  ref,
) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-loading={loading ? "true" : undefined}
      className={buttonClasses({
        variant,
        size,
        fullWidth,
        loading,
        disabled,
        className,
      })}
      {...props}
    >
      <span
        className={
          loading
            ? "inline-flex items-center justify-center gap-[inherit] opacity-0 pointer-events-none select-none"
            : "inline-flex items-center justify-center gap-[inherit]"
        }
      >
        {icon ? (
          <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {children}
      </span>
      {loading ? (
        <span className="pointer-events-none absolute inset-0 inline-flex items-center justify-center">
          <MiniRantang size={size === "lg" ? 24 : 20} />
        </span>
      ) : null}
    </button>
  );
});

Button.displayName = "Button";
