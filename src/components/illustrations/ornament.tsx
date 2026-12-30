import type { AriaAttributes } from "react";

export const ORNAMENT_KINDS = ["janur", "leaf", "jepun", "chevron"] as const;

export type OrnamentKind = (typeof ORNAMENT_KINDS)[number];

export interface OrnamentProps extends AriaAttributes {
  /** Subtle Balinese / Nusantara decorative motif. Defaults to "janur". */
  kind?: OrnamentKind;
  /** Width in pixels; height scales proportionally to the motif's viewBox. */
  size?: number;
  /** Colour intensity: "muted" (default subtle trim) or "accent" (warm brand tint). */
  tone?: "muted" | "accent";
  className?: string;
  id?: string;
}

const ORNAMENT_GEOMETRY: Record<
  OrnamentKind,
  { width: number; height: number; viewBox: string }
> = {
  janur: { width: 120, height: 14, viewBox: "0 0 120 14" },
  chevron: { width: 120, height: 12, viewBox: "0 0 120 12" },
  leaf: { width: 36, height: 20, viewBox: "0 0 36 20" },
  jepun: { width: 24, height: 24, viewBox: "0 0 24 24" },
};

function OrnamentArtwork({
  kind,
  tone,
}: {
  kind: OrnamentKind;
  tone: "muted" | "accent";
}) {
  const isAccent = tone === "accent";

  switch (kind) {
    case "janur":
      return (
        <>
          <line
            x1="2"
            y1="7"
            x2="44"
            y2="7"
            stroke={isAccent ? "var(--color-accent-border)" : "var(--color-line-strong)"}
            strokeOpacity={isAccent ? "0.95" : "0.55"}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="76"
            y1="7"
            x2="118"
            y2="7"
            stroke={isAccent ? "var(--color-accent-border)" : "var(--color-line-strong)"}
            strokeOpacity={isAccent ? "0.95" : "0.55"}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Flanking decorative gold dots */}
          <circle cx="49" cy="7" r="1.6" fill="var(--color-turmeric)" />
          <circle cx="71" cy="7" r="1.6" fill="var(--color-turmeric)" />
          {/* Delicate Balinese janur diamond */}
          <path
            d="M60 2L65.5 7L60 12L54.5 7Z"
            fill={isAccent ? "var(--color-accent)" : "var(--color-brass-deep)"}
            stroke="var(--color-enamel-rim)"
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </>
      );

    case "chevron":
      return (
        <>
          <path
            d="M4 8.5L12 3.5L20 8.5L28 3.5L36 8.5L44 3.5"
            stroke={isAccent ? "var(--color-accent-border)" : "var(--color-line-strong)"}
            strokeOpacity={isAccent ? "0.95" : "0.55"}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M76 3.5L84 8.5L92 3.5L100 8.5L108 3.5L116 8.5"
            stroke={isAccent ? "var(--color-accent-border)" : "var(--color-line-strong)"}
            strokeOpacity={isAccent ? "0.95" : "0.55"}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M60 2.5L64.5 6L60 9.5L55.5 6Z"
            fill={isAccent ? "var(--color-accent)" : "var(--color-turmeric)"}
          />
          <circle
            cx="50"
            cy="6"
            r="1.25"
            fill={isAccent ? "var(--color-accent-border)" : "var(--color-line-strong)"}
          />
          <circle
            cx="70"
            cy="6"
            r="1.25"
            fill={isAccent ? "var(--color-accent-border)" : "var(--color-line-strong)"}
          />
        </>
      );

    case "leaf":
      return (
        <>
          {/* Curved stem */}
          <path
            d="M3 14.5C11 14 21 11.5 32.5 5.5"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Upper pandan/kemangi leaf */}
          <path
            d="M11 13C11.5 6.5 18 3.2 24.5 5.2C22 10.2 16.8 13.2 11 13Z"
            fill={isAccent ? "var(--color-enamel-pandan)" : "var(--color-leaf-soft)"}
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Lower paired leaf */}
          <path
            d="M17 11.5C21.5 11.5 27.5 13 30 17C24 18 18.8 15.8 17 11.5Z"
            fill={isAccent ? "var(--color-leaf)" : "var(--color-leaf-border)"}
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </>
      );

    case "jepun":
      return (
        <>
          {/* Tiny 4-petal Balinese frangipani (bunga jepun) */}
          <path
            d="M12 10.5C9.5 6.8 9.8 3 12 3C14.2 3 14.5 6.8 12 10.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M12 13.5C14.5 17.2 14.2 21 12 21C9.8 21 9.5 17.2 12 13.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 12C6.8 14.5 3 14.2 3 12C3 9.8 6.8 9.5 10.5 12Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 12C17.2 9.5 21 9.8 21 12C21 14.2 17.2 14.5 13.5 12Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Warm turmeric gold blossom heart (decorative) */}
          <circle
            cx="12"
            cy="12"
            r="2.8"
            fill={isAccent ? "var(--color-accent)" : "var(--color-turmeric)"}
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />
        </>
      );
  }
}

/**
 * Purely decorative Balinese and Nusantara header accents (janur diamond line,
 * woven chevron, kemangi leaf sprig, or 4-petal jepun blossom).
 * Always hidden from assistive technology via aria-hidden="true".
 */
export function Ornament({
  kind = "janur",
  size,
  tone = "muted",
  className,
  id,
  "aria-hidden": ariaHidden,
  ...ariaProps
}: OrnamentProps) {
  const geom = ORNAMENT_GEOMETRY[kind];
  const width = size ?? geom.width;
  const height = Math.round((width * geom.height) / geom.width);

  const svgClasses = className
    ? `rantang-ornament ${className}`
    : "rantang-ornament";

  return (
    <svg
      {...ariaProps}
      id={id}
      width={width}
      height={height}
      viewBox={geom.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={svgClasses}
      aria-hidden={ariaHidden ?? true}
      focusable="false"
    >
      <OrnamentArtwork kind={kind} tone={tone} />
    </svg>
  );
}
