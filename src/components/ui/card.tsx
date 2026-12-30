import type { HTMLAttributes, ReactNode, Ref } from "react";

export type CardElement = "div" | "article" | "section" | "li";
export type CardTone = "default" | "accent" | "muted";

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Semantic container tag. Defaults to "div". */
  as?: CardElement;
  /** Enables warm tactile hover lift and accent border feedback. */
  interactive?: boolean;
  /** Surface and border emphasis tone. Defaults to "default". */
  tone?: CardTone;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

const TONE_CLASSES: Record<CardTone, string> = {
  default: "bg-surface border-line-strong shadow-card",
  accent: "bg-accent-soft border-accent shadow-flat",
  muted: "bg-surface-muted border-line-strong shadow-flat",
};

/**
 * Warm ceramic container card with crisp high-contrast borders for bright
 * market-sunlight readability. Pairs cleanly with `.surface-glass` (primary cards
 * over AmbientSky) and `.surface-inset` (solid inner boxes nested inside glass cards).
 */
export function Card({
  as = "div",
  interactive = false,
  tone = "default",
  className,
  children,
  ref,
  ...rest
}: CardProps) {
  const classes = [
    "rounded-lg border p-4 md:p-5 text-ink",
    TONE_CLASSES[tone],
    interactive
      ? [
          "rantang-card-interactive focus-ring cursor-pointer hover:shadow-lift",
          tone === "accent" ? "hover:border-accent-hover" : "hover:border-accent",
        ].join(" ")
      : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  switch (as) {
    case "article":
      return (
        <article ref={ref} className={classes} {...rest}>
          {children}
        </article>
      );
    case "section":
      return (
        <section ref={ref} className={classes} {...rest}>
          {children}
        </section>
      );
    case "li":
      return (
        <li ref={ref as Ref<HTMLLIElement>} className={classes} {...rest}>
          {children}
        </li>
      );
    default:
      return (
        <div ref={ref as Ref<HTMLDivElement>} className={classes} {...rest}>
          {children}
        </div>
      );
  }
}
