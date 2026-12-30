import type { CSSProperties } from "react";

export type SkyPhase = "pagi" | "siang" | "sore" | "malam";

export const SKY_PHASES: readonly SkyPhase[] = [
  "pagi",
  "siang",
  "sore",
  "malam",
] as const;

export interface AmbientSkyProps {
  /** Active kitchen sky phase matching time of day and meal moments. */
  phase: SkyPhase;
  /** Pauses all CSS animations (pass `true` when document.visibilityState is hidden). */
  paused?: boolean;
  /** Optional class overrides (e.g. `absolute z-0` for bounded /galeri previews). */
  className?: string;
}

interface StarSpec {
  id: string;
  x: string;
  y: string;
  scale: number;
  delay: string;
  duration: string;
}

type StarStyle = CSSProperties & {
  "--sky-x": string;
  "--sky-y": string;
  "--sky-s": number;
  "--sky-d": string;
  "--sky-dur": string;
};

// Deterministic night starfield for calm dinner atmosphere (malam).
// Placed across x >= 50% so left-aligned page titles, subtitles, and /resep filter
// headings never get speckled by stars; upper-band stars (y <= 15%) also sit under
// the header-band opacity mask so on-sky text stays >= 4.5:1 everywhere.
const NIGHT_STARS: readonly StarSpec[] = [
  { id: "s1", x: "57%", y: "5%", scale: 0.9, delay: "-0.8s", duration: "4.8s" },
  { id: "s2", x: "68%", y: "8%", scale: 0.95, delay: "-2.1s", duration: "5.6s" },
  { id: "s3", x: "79%", y: "6%", scale: 0.85, delay: "-3.4s", duration: "5.2s" },
  { id: "s4", x: "90%", y: "10%", scale: 0.85, delay: "-1.5s", duration: "6.0s" },
  { id: "s5", x: "70%", y: "14%", scale: 0.85, delay: "-4.0s", duration: "4.9s" },
  { id: "s6", x: "86%", y: "15.5%", scale: 0.8, delay: "-2.6s", duration: "5.8s" },
  { id: "s7", x: "52%", y: "28%", scale: 0.9, delay: "-0.4s", duration: "6.2s" },
  { id: "s8", x: "64%", y: "25%", scale: 1.05, delay: "-3.1s", duration: "5.4s" },
  { id: "s9", x: "78%", y: "26%", scale: 0.85, delay: "-1.9s", duration: "5.9s" },
  { id: "s10", x: "93%", y: "28%", scale: 0.95, delay: "-4.5s", duration: "5.1s" },
  { id: "s11", x: "56%", y: "44%", scale: 0.85, delay: "-2.8s", duration: "5.5s" },
  { id: "s12", x: "72%", y: "42%", scale: 1.0, delay: "-1.1s", duration: "6.4s" },
  { id: "s13", x: "81%", y: "52%", scale: 0.8, delay: "-3.7s", duration: "5.7s" },
  { id: "s14", x: "94%", y: "49%", scale: 0.9, delay: "-0.9s", duration: "6.1s" },
];

// Twelve symmetric sun rays pivoted around (60, 60) inside the 120x120 viewBox.
const SUN_RAYS: ReadonlyArray<readonly [number, number, number, number]> = [
  [91, 60, 101, 60],
  [86.8, 75.5, 95.5, 80.5],
  [75.5, 86.8, 80.5, 95.5],
  [60, 91, 60, 101],
  [44.5, 86.8, 39.5, 95.5],
  [33.2, 75.5, 24.5, 80.5],
  [29, 60, 19, 60],
  [33.2, 44.5, 24.5, 39.5],
  [44.5, 33.2, 39.5, 24.5],
  [60, 29, 60, 19],
  [75.5, 33.2, 80.5, 24.5],
  [86.8, 44.5, 95.5, 39.5],
];

/**
 * "Langit Dapur" — calm, CSS-only ambient kitchen sky backdrop.
 *
 * Mount once behind the app shell (`position: fixed; inset: 0; z-index: -1`) and
 * set matching `data-sky={phase}` on the app shell root so `text-on-sky*` tokens
 * and `malam` ivory frosted cards stay WCAG AA in every phase.
 * Uses stacked opacity layers for smooth ~2s gradient cross-fades, inline SVG
 * celestial/steam accents and layered radial-gradient clouds with zero network
 * assets, and transform/opacity-only CSS keyframes that pause cleanly via
 * `paused` or collapse to a still gradient under `prefers-reduced-motion: reduce`.
 */
export function AmbientSky({
  phase,
  paused = false,
  className,
}: AmbientSkyProps) {
  const rootClassName = ["rantang-sky", className].filter(Boolean).join(" ");

  return (
    <div
      className={rootClassName}
      data-phase={phase}
      data-paused={paused ? "true" : "false"}
      aria-hidden="true"
    >
      {/* Stacked phase gradients enable smooth CSS-only opacity cross-fading. */}
      <div className="rantang-sky-layer rantang-sky-layer--pagi" />
      <div className="rantang-sky-layer rantang-sky-layer--siang" />
      <div className="rantang-sky-layer rantang-sky-layer--sore" />
      <div className="rantang-sky-layer rantang-sky-layer--malam" />

      {/* Slowly turning warm sun for pagi, siang, and sore. */}
      <svg
        className="rantang-sky-sun"
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="60" cy="60" r="56" fill="var(--sky-sun-halo)" opacity="0.16" />
        <circle cx="60" cy="60" r="44" fill="var(--sky-sun-halo)" opacity="0.2" />
        <circle cx="60" cy="60" r="34" fill="var(--sky-sun-halo)" opacity="0.24" />
        <g className="rantang-sky-sun-rays">
          {SUN_RAYS.map(([x1, y1, x2, y2]) => (
            <line
              key={`${x1}-${y1}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--sky-sun-ray)"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.88"
            />
          ))}
        </g>
        <circle cx="60" cy="60" r="22" fill="var(--sky-sun-core)" />
        <path
          d="M 48 51 A 15 15 0 0 1 65 44"
          stroke="var(--sky-sun-glint)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>

      {/* Calm crescent moon for malam (no SVG mask/defs IDs so multiple previews never collide). */}
      <svg
        className="rantang-sky-moon"
        viewBox="0 0 96 96"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="48" cy="48" r="46" fill="var(--sky-moon-halo)" opacity="0.06" />
        <circle cx="48" cy="48" r="36" fill="var(--sky-moon-halo)" opacity="0.09" />
        <circle cx="48" cy="48" r="26" fill="var(--sky-moon-halo)" opacity="0.13" />
        <path
          d="M 46.24 28.07 A 20 20 0 1 0 66.64 55.27 A 17 17 0 0 1 46.24 28.07 Z"
          fill="var(--sky-moon-fill)"
        />
      </svg>

      {/* Twinkling starfield and occasional gentle shooting star for malam. */}
      <div className="rantang-sky-stars">
        {NIGHT_STARS.map((star) => {
          const style: StarStyle = {
            "--sky-x": star.x,
            "--sky-y": star.y,
            "--sky-s": star.scale,
            "--sky-d": star.delay,
            "--sky-dur": star.duration,
          };
          return <span key={star.id} className="rantang-sky-star" style={style} />;
        })}
        <span className="rantang-sky-shooting-star" />
      </div>

      {/* Soft, sparse drifting clouds rendered via feathered CSS radial gradients. */}
      <div className="rantang-sky-clouds">
        <div className="rantang-sky-cloud rantang-sky-cloud--1" />
        <div className="rantang-sky-cloud rantang-sky-cloud--2" />
        <div className="rantang-sky-cloud rantang-sky-cloud--3" />
      </div>

      {/* Subtle kitchen steam wisps near lower margins. */}
      <div className="rantang-sky-steam-group">
        <svg
          className="rantang-sky-steam rantang-sky-steam--1"
          viewBox="0 0 48 120"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M 18 112 C 10 92, 28 74, 18 52 C 10 34, 24 18, 20 8"
            stroke="var(--sky-steam-stroke)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M 33 108 C 27 90, 40 72, 32 54 C 26 38, 36 24, 33 14"
            stroke="var(--sky-steam-stroke)"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.72"
          />
        </svg>
        <svg
          className="rantang-sky-steam rantang-sky-steam--2"
          viewBox="0 0 48 120"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M 28 112 C 36 92, 18 72, 28 50 C 35 34, 22 18, 26 8"
            stroke="var(--sky-steam-stroke)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M 14 106 C 20 88, 8 72, 15 54 C 21 38, 12 24, 15 14"
            stroke="var(--sky-steam-stroke)"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.68"
          />
        </svg>
      </div>
    </div>
  );
}
