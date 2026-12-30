"use client";

import { useId, type HTMLAttributes, type SVGAttributes } from "react";
import { useReducedMotion } from "../motion/use-reduced-motion";

/** Standard Indonesian planning step labels referenced on the `/menyusun` loading screen. */
export const RANTANG_LOADER_STEPS = [
  "Mengecek isi kulkas…",
  "Memilih resep…",
  "Menghitung belanjaan…",
  "Mencocokkan budget…",
  "Menyiapkan menu…",
] as const;

const STEP_STATUS_LABELS: readonly string[] = [
  "Menyiapkan rantang, 0 dari 5 langkah selesai",
  "Mengecek isi kulkas selesai, 1 dari 5 langkah",
  "Memilih resep selesai, 2 dari 5 langkah",
  "Menghitung belanjaan selesai, 3 dari 5 langkah",
  "Mencocokkan budget selesai, 4 dari 5 langkah",
  "Menu siap, 5 dari 5 langkah selesai",
];

const LOADER_DIMENSIONS = {
  lg: { width: 160, height: 180 },
  md: { width: 96, height: 108 },
} as const;

export interface RantangLoaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of completed planning steps (`0` to `5`). Strictly driven by external progress. */
  step: number;
  /** Illustration size preset. Defaults to `"lg"`. */
  size?: "lg" | "md";
  /** Optional Indonesian status caption displayed below the rantang and announced to screen readers. */
  label?: string;
}

/**
 * Signature Rantang progress illustration: a 4-tier vintage enamel tiffin carrier
 * that stacks tier by tier strictly according to `step` (0–5), closing the domed
 * terracotta lid and raising gentle steam when `step` reaches 5.
 * Never self-advances; fully static under `prefers-reduced-motion: reduce`.
 */
export function RantangLoader({
  step,
  size = "lg",
  label,
  className,
  id,
  role,
  "aria-label": ariaLabel,
  "aria-live": ariaLive,
  "aria-atomic": ariaAtomic,
  "aria-hidden": ariaHidden,
  ...rest
}: RantangLoaderProps) {
  const reducedMotion = useReducedMotion();
  const titleId = useId();

  const clampedStep = Math.max(
    0,
    Math.min(5, Math.floor(Number.isFinite(step) ? step : 0)),
  );
  const dimensions = LOADER_DIMENSIONS[size];
  const isHidden = ariaHidden === true || ariaHidden === "true";

  const trimmedLabel = label?.trim() || undefined;
  const trimmedAriaLabel = ariaLabel?.trim() || undefined;
  const defaultStatus = STEP_STATUS_LABELS[clampedStep] ?? STEP_STATUS_LABELS[0];
  const svgTitle =
    trimmedAriaLabel ??
    (trimmedLabel ? `${trimmedLabel} (${clampedStep} dari 5 langkah)` : defaultStatus);
  const statusAnnouncement = trimmedAriaLabel ?? defaultStatus;

  const tierAnimClass = reducedMotion
    ? "rantang-svg-part"
    : "rantang-svg-part animate-tier-drop";
  const lidAnimClass = reducedMotion
    ? "rantang-svg-part"
    : "rantang-svg-part animate-lid-close";

  const wrapperClassName = [
    "inline-flex flex-col items-center",
    size === "lg" ? "gap-3" : "gap-2",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      id={id}
      {...rest}
      aria-hidden={isHidden ? true : undefined}
      data-step={clampedStep}
      className={wrapperClassName}
    >
      <svg
        width={dimensions.width}
        height={dimensions.height}
        viewBox="0 0 120 135"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        role={isHidden ? undefined : "img"}
        aria-labelledby={isHidden ? undefined : titleId}
        aria-hidden={isHidden ? true : undefined}
        focusable="false"
      >
        {!isHidden ? <title id={titleId}>{svgTitle}</title> : null}

        {/* Warm ceramic tabletop halo */}
        <circle cx="60" cy="82" r="46" fill="var(--color-surface-muted)" />

        {/* Soft espresso shadow under the rantang */}
        <ellipse
          cx="60"
          cy="126.5"
          rx="34"
          ry="4"
          fill="var(--color-enamel-rim)"
          fillOpacity="0.12"
        />

        {/* Subtle empty tier ghost outlines visible until each tier stacks in */}
        {clampedStep < 1 ? (
          <path
            d="M28 106H92V115C92 118.314 89.314 121 86 121H34C30.686 121 28 118.314 28 115V106Z"
            fill="var(--color-surface)"
            fillOpacity="0.72"
            stroke="var(--color-line-strong)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
        ) : null}
        {clampedStep < 2 ? (
          <rect
            x="28"
            y="91"
            width="64"
            height="15"
            fill="var(--color-surface)"
            fillOpacity="0.72"
            stroke="var(--color-line-strong)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
        ) : null}
        {clampedStep < 3 ? (
          <rect
            x="28"
            y="76"
            width="64"
            height="15"
            fill="var(--color-surface)"
            fillOpacity="0.72"
            stroke="var(--color-line-strong)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
        ) : null}
        {clampedStep < 4 ? (
          <rect
            x="28"
            y="61"
            width="64"
            height="15"
            fill="var(--color-surface)"
            fillOpacity="0.72"
            stroke="var(--color-line-strong)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
        ) : null}

        {/* Outer arched carrier frame and side rails */}
        <path
          d="M28 119H25C23.343 119 22 117.657 22 116V46C22 33 36.5 27 60 27C83.5 27 98 33 98 46V116C98 117.657 96.657 119 95 119H92"
          stroke="var(--color-enamel-rim)"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Top brass handle grip */}
        <rect
          x="46"
          y="23.5"
          width="28"
          height="7"
          rx="3.5"
          fill="var(--color-brass)"
          stroke="var(--color-enamel-rim)"
          strokeWidth="1.8"
        />
        <line
          x1="51.5"
          y1="25.8"
          x2="65.5"
          y2="25.8"
          stroke="var(--color-surface)"
          strokeOpacity="0.45"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Step 1: Bottom tier — Sayur & isi kulkas (fresh daun pandan enamel) */}
        {clampedStep >= 1 ? (
          <g className={tierAnimClass}>
            <path
              d="M28 106H92V115C92 118.314 89.314 121 86 121H34C30.686 121 28 118.314 28 115V106Z"
              fill="var(--color-enamel-pandan)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line
              x1="34"
              y1="109.5"
              x2="34"
              y2="116.5"
              stroke="var(--color-surface)"
              strokeOpacity="0.38"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Step 2: Second tier — Lauk & resep pilihan (sunlit terracotta enamel) */}
        {clampedStep >= 2 ? (
          <g className={tierAnimClass}>
            <rect
              x="28"
              y="91"
              width="64"
              height="15"
              fill="var(--color-enamel-clay)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line
              x1="34"
              y1="94.5"
              x2="34"
              y2="102.5"
              stroke="var(--color-surface)"
              strokeOpacity="0.38"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Step 3: Third tier — Nasi & belanjaan (vintage cream enamel with Balinese janur motif) */}
        {clampedStep >= 3 ? (
          <g className={tierAnimClass}>
            <rect
              x="28"
              y="76"
              width="64"
              height="15"
              fill="var(--color-enamel-cream)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M60 79.7L63.8 83.5L60 87.3L56.2 83.5Z"
              fill="var(--color-accent)"
            />
            <circle cx="47" cy="83.5" r="2" fill="var(--color-brass-deep)" />
            <circle cx="73" cy="83.5" r="2" fill="var(--color-brass-deep)" />
            <circle
              cx="39"
              cy="83.5"
              r="1.2"
              fill="var(--color-brass-deep)"
              fillOpacity="0.65"
            />
            <circle
              cx="81"
              cy="83.5"
              r="1.2"
              fill="var(--color-brass-deep)"
              fillOpacity="0.65"
            />
          </g>
        ) : null}

        {/* Step 4: Top tier — Pelengkap & budget pas (bunga telang enamel) */}
        {clampedStep >= 4 ? (
          <g className={tierAnimClass}>
            <rect
              x="28"
              y="61"
              width="64"
              height="15"
              fill="var(--color-info)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line
              x1="34"
              y1="64.5"
              x2="34"
              y2="72.5"
              stroke="var(--color-surface)"
              strokeOpacity="0.38"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </g>
        ) : null}

        {/* Unlocked brass side clasps resting low before step 5 */}
        {clampedStep < 5 ? (
          <g>
            <rect
              x="18.2"
              y="67"
              width="7.6"
              height="7"
              rx="2.3"
              fill="var(--color-brass)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="1.7"
            />
            <rect
              x="94.2"
              y="67"
              width="7.6"
              height="7"
              rx="2.3"
              fill="var(--color-brass)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="1.7"
            />
          </g>
        ) : null}

        {/* Step 5: Domed terracotta lid closes, brass clasps lock, and warm steam rises */}
        {clampedStep >= 5 ? (
          <>
            <g className={lidAnimClass}>
              {/* Brass lid finial */}
              <path
                d="M54.5 48.5C54.5 43.8 56.8 41.5 60 41.5C63.2 41.5 65.5 43.8 65.5 48.5Z"
                fill="var(--color-brass)"
                stroke="var(--color-enamel-rim)"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Domed terracotta enamel lid */}
              <path
                d="M26.5 61C26.5 52.5 34.5 48 60 48C85.5 48 93.5 52.5 93.5 61Z"
                fill="var(--color-accent)"
                stroke="var(--color-enamel-rim)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Curved ceramic glaze highlight on the lid */}
              <path
                d="M36 56.2C39.5 53 45.5 51.6 52 51.4"
                stroke="var(--color-surface)"
                strokeOpacity="0.55"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {/* Locked brass side clasps */}
              <rect
                x="18.2"
                y="56.5"
                width="7.6"
                height="7"
                rx="2.3"
                fill="var(--color-brass)"
                stroke="var(--color-enamel-rim)"
                strokeWidth="1.7"
              />
              <rect
                x="94.2"
                y="56.5"
                width="7.6"
                height="7"
                rx="2.3"
                fill="var(--color-brass)"
                stroke="var(--color-enamel-rim)"
                strokeWidth="1.7"
              />
            </g>

            {/* Warm rising steam wisps (static under prefers-reduced-motion) */}
            <g aria-hidden="true">
              <path
                d="M40 42C37.5 38 42.5 34.5 40 30.5"
                stroke="var(--color-steam)"
                strokeWidth="2"
                strokeLinecap="round"
                className={
                  reducedMotion
                    ? "rantang-steam-static"
                    : "rantang-svg-part animate-steam-rise rantang-steam-wisp-1"
                }
              />
              <path
                d="M60 21C57.8 18 62.2 15 60 12"
                stroke="var(--color-steam)"
                strokeWidth="2"
                strokeLinecap="round"
                className={
                  reducedMotion
                    ? "rantang-steam-static"
                    : "rantang-svg-part animate-steam-rise rantang-steam-wisp-2"
                }
              />
              <path
                d="M80 42C82.5 38 77.5 34.5 80 30.5"
                stroke="var(--color-steam)"
                strokeWidth="2"
                strokeLinecap="round"
                className={
                  reducedMotion
                    ? "rantang-steam-static"
                    : "rantang-svg-part animate-steam-rise rantang-steam-wisp-3"
                }
              />
            </g>
          </>
        ) : null}
      </svg>

      {!isHidden ? (
        <div
          role={role ?? "status"}
          aria-live={ariaLive ?? "polite"}
          aria-atomic={ariaAtomic ?? true}
          className={trimmedLabel ? undefined : "sr-only"}
        >
          {trimmedLabel ? (
            <p
              className={
                size === "lg"
                  ? "text-center text-sm font-semibold text-ink-muted"
                  : "text-center text-xs font-semibold text-ink-muted"
              }
            >
              {trimmedLabel}
              <span className="sr-only">{` (${clampedStep} dari 5 langkah selesai)`}</span>
            </p>
          ) : (
            statusAnnouncement
          )}
        </div>
      ) : trimmedLabel ? (
        <p
          className={
            size === "lg"
              ? "text-center text-sm font-semibold text-ink-muted"
              : "text-center text-xs font-semibold text-ink-muted"
          }
        >
          {trimmedLabel}
        </p>
      ) : null}
    </div>
  );
}

export interface MiniRantangProps
  extends Omit<SVGAttributes<SVGSVGElement>, "width" | "height"> {
  /** Width and height in pixels. Defaults to `24`. */
  size?: number;
  /** Accessible loading label. Omit when decorative (e.g. inside a labelled button). */
  label?: string;
}

/**
 * Compact stacked-rantang loading motif for buttons and skeletons.
 * Inherits `currentColor` so contrast stays AA/AAA on every button and surface variant.
 * Gently bobs via `.animate-mini-bob` and renders completely static under reduced motion.
 */
export function MiniRantang({
  size = 24,
  label,
  className,
  id,
  role,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-hidden": ariaHidden,
  ...rest
}: MiniRantangProps) {
  const reducedMotion = useReducedMotion();
  const titleId = useId();

  const computedLabel = (ariaLabel ?? label)?.trim() || undefined;
  const hasExternalLabel = Boolean(ariaLabelledBy?.trim());
  const isHidden =
    ariaHidden === true ||
    ariaHidden === "true" ||
    (ariaHidden === undefined && !computedLabel && !hasExternalLabel);
  const hasAccessibleName = !isHidden && (Boolean(computedLabel) || hasExternalLabel);

  const svgClassName = className ? `shrink-0 ${className}` : "shrink-0";

  return (
    <svg
      id={id}
      {...rest}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={svgClassName}
      role={hasAccessibleName ? (role ?? "img") : undefined}
      aria-labelledby={
        !isHidden
          ? (ariaLabelledBy ?? (computedLabel ? titleId : undefined))
          : undefined
      }
      aria-hidden={isHidden ? true : undefined}
      focusable="false"
    >
      {!isHidden && computedLabel ? <title id={titleId}>{computedLabel}</title> : null}

      <g className={reducedMotion ? undefined : "rantang-svg-part animate-mini-bob"}>
        {/* Outer arched handle and side rails */}
        <path
          d="M6.5 20.5H5.5C4.672 20.5 4 19.828 4 19V9.5C4 5.9 7.3 3.7 12 3.7C16.7 3.7 20 5.9 20 9.5V19C20 19.828 19.328 20.5 18.5 20.5H17.5"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Domed lid */}
        <path
          d="M6.5 10C6.5 8.15 8.5 7 12 7C15.5 7 17.5 8.15 17.5 10Z"
          fill="currentColor"
          fillOpacity="0.24"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {/* Top tier */}
        <rect
          x="6.5"
          y="10"
          width="11"
          height="3.6"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {/* Middle tier */}
        <rect
          x="6.5"
          y="13.6"
          width="11"
          height="3.6"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {/* Bottom tier */}
        <path
          d="M6.5 17.2H17.5V19.4C17.5 20.394 16.694 21.2 15.7 21.2H8.3C7.306 21.2 6.5 20.394 6.5 19.4V17.2Z"
          fill="currentColor"
          fillOpacity="0.32"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
