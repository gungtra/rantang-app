import type { CSSProperties } from "react";

export interface LogoProps {
  /** "full" renders the stacked-rantang mark with the "Rantang" wordmark; "mark" renders only the icon. */
  variant?: "full" | "mark";
  /** Height of the mark in pixels. Defaults to 32. */
  size?: number;
  /** Accessible title when the logo conveys standalone meaning (e.g. inside an icon-only link). */
  title?: string;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-hidden"?: boolean | "true" | "false";
}

function RantangMarkSvg({
  size,
  title,
  decorative,
  className,
  id,
  ariaLabel,
  ariaHidden,
}: {
  size: number;
  title?: string;
  decorative: boolean;
  className?: string;
  id?: string;
  ariaLabel?: string;
  ariaHidden?: boolean | "true" | "false";
}) {
  const computedLabel = ariaLabel ?? title;
  const isHidden =
    ariaHidden === true ||
    ariaHidden === "true" ||
    (ariaHidden === undefined && decorative && !computedLabel);
  const hasAccessibleName = !isHidden && Boolean(computedLabel);

  return (
    <svg
      id={id}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={hasAccessibleName ? "img" : undefined}
      aria-label={hasAccessibleName ? computedLabel : undefined}
      aria-hidden={isHidden ? true : undefined}
      focusable="false"
    >
      {title && hasAccessibleName ? <title>{title}</title> : null}

      {/* Soft ceramic table shadow */}
      <ellipse
        cx="24"
        cy="43.8"
        rx="13"
        ry="1.6"
        fill="var(--color-enamel-rim, #261B14)"
        fillOpacity="0.12"
      />

      {/* Outer arched handle frame & side rails */}
      <path
        d="M12 40H10.5C9.4 40 8.5 39.1 8.5 38V14.5C8.5 8.5 14.8 5 24 5C33.2 5 39.5 8.5 39.5 14.5V38C39.5 39.1 38.6 40 37.5 40H36"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Top brass handle grip */}
      <rect
        x="18.5"
        y="3.2"
        width="11"
        height="3.6"
        rx="1.8"
        fill="var(--color-brass, #D99216)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.6"
      />

      {/* Bottom tier: Lauk (sunlit terracotta enamel) */}
      <path
        d="M12 32.5H36V37.5C36 39.433 34.433 41 32.5 41H15.5C13.567 41 12 39.433 12 37.5V32.5Z"
        fill="var(--color-enamel-clay, #C7512A)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Middle tier: Nasi (vintage cream enamel with subtle Balinese janur diamond accent) */}
      <rect
        x="12"
        y="25"
        width="24"
        height="7.5"
        fill="var(--color-enamel-cream, #F5E5C8)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M24 26.85L25.85 28.75L24 30.65L22.15 28.75Z"
        fill="var(--color-accent, #B8441F)"
      />
      <circle cx="18.4" cy="28.75" r="1.05" fill="var(--color-brass-deep, #9E6307)" />
      <circle cx="29.6" cy="28.75" r="1.05" fill="var(--color-brass-deep, #9E6307)" />

      {/* Top tier: Sayur (fresh daun pandan enamel) */}
      <rect
        x="12"
        y="17.5"
        width="24"
        height="7.5"
        fill="var(--color-enamel-pandan, #2E7D50)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Subtle glazed enamel highlights on left curve */}
      <line
        x1="15.2"
        y1="19.5"
        x2="15.2"
        y2="23"
        stroke="#FFFDF9"
        strokeOpacity="0.38"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="15.2"
        y1="34.5"
        x2="15.2"
        y2="38"
        stroke="#FFFDF9"
        strokeOpacity="0.38"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Brass lid finial */}
      <path
        d="M21.5 12.6C21.5 10.7 22.6 9.8 24 9.8C25.4 9.8 26.5 10.7 26.5 12.6Z"
        fill="var(--color-brass, #D99216)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Domed terracotta enamel lid */}
      <path
        d="M11.5 17.5C11.5 13.85 14.55 12.2 24 12.2C33.45 12.2 36.5 13.85 36.5 17.5Z"
        fill="var(--color-accent, #B8441F)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M15.2 15.6C16.4 14.35 18.6 13.8 20.8 13.7"
        stroke="#FFFDF9"
        strokeOpacity="0.55"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Brass side latch clasps */}
      <rect
        x="6.5"
        y="15.8"
        width="4"
        height="3.8"
        rx="1.3"
        fill="var(--color-brass, #D99216)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.5"
      />
      <rect
        x="37.5"
        y="15.8"
        width="4"
        height="3.8"
        rx="1.3"
        fill="var(--color-brass, #D99216)"
        stroke="var(--color-enamel-rim, #261B14)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/**
 * Rantang brand logo: stacked enamel tiffin mark alone ("mark") or paired with
 * the warm Alegreya "Rantang" wordmark ("full").
 */
export function Logo({
  variant = "full",
  size = 32,
  title,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-hidden": ariaHidden,
}: LogoProps) {
  if (variant === "mark") {
    return (
      <RantangMarkSvg
        size={size}
        title={title}
        decorative={!title && !ariaLabel}
        className={className ? `shrink-0 ${className}` : "shrink-0"}
        id={id}
        ariaLabel={ariaLabel}
        ariaHidden={ariaHidden}
      />
    );
  }

  const wordmarkStyle: CSSProperties = {
    fontSize: `${Math.round(size * 0.68)}px`,
    lineHeight: 1,
  };

  const gapStyle: CSSProperties = {
    gap: `${Math.max(6, Math.round(size * 0.24))}px`,
  };

  const wrapperClasses = className
    ? `inline-flex items-center select-none ${className}`
    : "inline-flex items-center select-none";

  const computedLabel = ariaLabel ?? title;
  const isHidden = ariaHidden === true || ariaHidden === "true";
  const hasExplicitLabel = !isHidden && Boolean(computedLabel);

  return (
    <span
      id={id}
      className={wrapperClasses}
      style={gapStyle}
      role={hasExplicitLabel ? "img" : undefined}
      aria-label={hasExplicitLabel ? computedLabel : undefined}
      aria-hidden={isHidden ? true : undefined}
    >
      <RantangMarkSvg size={size} decorative className="shrink-0" />
      <span
        className="font-display-soft font-bold tracking-[-0.025em] text-ink"
        style={wordmarkStyle}
        aria-hidden={hasExplicitLabel ? true : undefined}
      >
        Rantang
      </span>
    </span>
  );
}
