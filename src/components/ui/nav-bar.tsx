import type { HTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export type NavBarVariant = "bottom" | "rail" | "sidebar";

export interface NavBarItem {
  /** Target route path passed to next/link. */
  href: string;
  /** Full Indonesian destination label (shown in sidebar). */
  label: string;
  /** Compact Indonesian label (shown in bottom bar and tablet rail). */
  short: string;
  /** 24px navigation icon element. */
  icon: ReactNode;
}

export interface NavBarProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Ordered navigation destinations. */
  items: NavBarItem[];
  /** Exact href of the active route, or null when no item is active. */
  activeHref: string | null;
  /** Responsive navigation chrome: mobile bottom bar, tablet rail, or desktop sidebar. */
  variant: NavBarVariant;
}

/**
 * Multi-breakpoint household navigation supporting mobile bottom bar (< 768px),
 * tablet left rail (768-1199px), and desktop left sidebar (>= 1200px).
 * Marks the active route with aria-current="page" plus redundant visual cues
 * (tinted surface, terracotta border/bar, and semibold ink).
 */
export function NavBar({
  items,
  activeHref,
  variant,
  className,
  "aria-label": ariaLabel,
  ...rest
}: NavBarProps) {
  const navLabel = ariaLabel ?? "Navigasi utama";

  if (variant === "bottom") {
    return (
      <nav
        aria-label={navLabel}
        className={[
          "rantang-nav-bottom w-full rounded-[1.75rem] bg-surface shadow-nav",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        <ul className="grid min-h-[64px] auto-cols-fr grid-flow-col items-stretch gap-0.5 p-1.5">
          {items.map((item) => {
            const isActive = activeHref !== null && activeHref === item.href;

            return (
              <li key={item.href} className="flex">
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  title={item.label !== item.short ? item.label : undefined}
                  className={[
                    "focus-ring relative flex min-h-[3.25rem] min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-[1.375rem] px-0.5 py-1 text-center text-[0.6875rem] leading-[1.2] font-bold transition-colors",
                    isActive
                      ? "bg-accent-soft text-accent-ink"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                  ].join(" ")}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 h-0.5 w-5 rounded-pill bg-accent"
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={[
                      "inline-flex h-7 w-12 items-center justify-center rounded-pill transition-colors",
                      isActive ? "text-accent-ink" : "text-current",
                    ].join(" ")}
                  >
                    {item.icon}
                  </span>
                  <span className="max-w-full truncate">{item.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  if (variant === "rail") {
    return (
      <nav
        aria-label={navLabel}
        className={[
          "rantang-nav-side flex h-full w-[var(--space-rail)] shrink-0 flex-col items-center gap-4 overflow-y-auto border-r border-line bg-surface-muted px-2 py-4",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        {...rest}
      >
        <Link
          href="/"
          aria-label="Rantang — menu minggu ini"
          className="focus-ring flex h-12 w-12 items-center justify-center rounded-md transition-colors hover:bg-surface-sunken"
        >
          <Logo variant="mark" size={34} />
        </Link>

        <hr aria-hidden="true" className="divider-janur w-10" />

        <ul className="flex w-full flex-1 flex-col items-center gap-2">
          {items.map((item) => {
            const isActive = activeHref !== null && activeHref === item.href;

            return (
              <li key={item.href} className="flex w-full justify-center">
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  title={item.label !== item.short ? item.label : undefined}
                  className={[
                    "focus-ring relative flex min-h-13 w-16 flex-col items-center justify-center gap-1 rounded-md border px-1.5 py-2 text-center text-xs leading-[1.2] transition-colors",
                    isActive
                      ? "border-accent bg-accent-soft font-semibold text-accent-ink shadow-flat"
                      : "border-transparent font-medium text-ink-muted hover:bg-surface-sunken hover:text-ink",
                  ].join(" ")}
                >
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute left-0.5 top-2.5 bottom-2.5 w-1 rounded-pill bg-accent"
                    />
                  ) : null}
                  <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
                    {item.icon}
                  </span>
                  <span className="max-w-full truncate">{item.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <nav
      aria-label={navLabel}
      className={[
        "rantang-nav-side flex h-full w-[var(--space-sidebar)] shrink-0 flex-col gap-5 overflow-y-auto border-r border-line bg-surface-muted px-3 py-5",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <Link
        href="/"
        aria-label="Rantang — menu minggu ini"
        className="focus-ring flex min-h-11 items-center rounded-md px-2 py-1.5 transition-colors hover:bg-surface-sunken"
      >
        <Logo variant="full" size={34} />
      </Link>

      <hr aria-hidden="true" className="divider-janur w-full" />

      <ul className="flex flex-1 flex-col gap-1.5">
        {items.map((item) => {
          const isActive = activeHref !== null && activeHref === item.href;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "focus-ring relative flex min-h-11 items-center gap-3 rounded-md border px-3 py-2.5 text-sm leading-[1.35] transition-colors",
                  isActive
                    ? "border-accent bg-accent-soft font-semibold text-accent-ink shadow-flat"
                    : "border-transparent font-medium text-ink-muted hover:bg-surface-sunken hover:text-ink",
                ].join(" ")}
              >
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute left-0.5 top-2 bottom-2 w-1 rounded-pill bg-accent"
                  />
                ) : null}
                <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
