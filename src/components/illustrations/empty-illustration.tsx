import type { AriaAttributes } from "react";

export const EMPTY_KINDS = [
  "menu",
  "belanja",
  "resep",
  "cari",
  "error",
  "notfound",
  "offline",
] as const;

export type EmptyKind = (typeof EMPTY_KINDS)[number];

export interface EmptyIllustrationProps extends AriaAttributes {
  /** Scene variant for empty, error, not-found, and offline states. */
  kind: EmptyKind;
  /** Rendered width in pixels; height maintains the 140:120 aspect ratio. Defaults to 140. */
  size?: number;
  /** Optional accessible title; when supplied, exposes role="img" and <title>. */
  title?: string;
  /** Optional accessible label alias for title. */
  label?: string;
  className?: string;
  id?: string;
}

function EmptyScene({ kind }: { kind: EmptyKind }) {
  switch (kind) {
    case "menu":
      return (
        <>
          {/* Warm kitchen backdrop & tabletop line */}
          <path
            d="M22 96C16 74 28 34 68 30C104 26 126 56 118 96Z"
            fill="var(--color-surface-muted)"
          />
          <line
            x1="16"
            y1="96"
            x2="124"
            y2="96"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Ground shadows */}
          <ellipse
            cx="57"
            cy="96"
            rx="24"
            ry="3.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />
          <ellipse
            cx="101"
            cy="96"
            rx="16"
            ry="3"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Open 3-tier rantang waiting to be filled */}
          <path
            d="M36 92H33.5C31.8 92 30.5 90.7 30.5 89V44C30.5 34.5 40.5 29 57 29C73.5 29 83.5 34.5 83.5 44V89C83.5 90.7 82.2 92 80.5 92H78"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="48"
            y="26.2"
            width="18"
            height="5.6"
            rx="2.8"
            fill="var(--color-brass)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
          />

          {/* Bottom tier (clay), middle tier (cream + janur diamond), top open tier (pandan) */}
          <path
            d="M36 78.5H78V87.5C78 90.5 75.5 93 72.5 93H41.5C38.5 93 36 90.5 36 87.5V78.5Z"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="36"
            y="64.5"
            width="42"
            height="14"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M57 68L60.2 71.5L57 75L53.8 71.5Z"
            fill="var(--color-accent)"
          />
          <circle cx="47.5" cy="71.5" r="1.5" fill="var(--color-brass-deep)" />
          <circle cx="66.5" cy="71.5" r="1.5" fill="var(--color-brass-deep)" />

          <rect
            x="36"
            y="50.5"
            width="42"
            height="14"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Open hollow top lip showing tier is ready for meals */}
          <ellipse
            cx="57"
            cy="50.5"
            rx="21"
            ry="4.2"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
          />
          <path
            d="M41.5 55V61M41.5 82.5V88.5"
            stroke="var(--color-surface)"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Brass side clasps unlatched */}
          <rect
            x="27.5"
            y="49"
            width="6"
            height="5.5"
            rx="1.8"
            fill="var(--color-brass)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <rect
            x="80.5"
            y="49"
            width="6"
            height="5.5"
            rx="1.8"
            fill="var(--color-brass)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />

          {/* Domed lid resting politely on the counter beside the rantang */}
          <path
            d="M97 83.5C97 80.8 98.8 79.5 101 79.5C103.2 79.5 105 80.8 105 83.5Z"
            fill="var(--color-brass)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M84.5 93C84.5 86.2 89.5 83.2 101 83.2C112.5 83.2 117.5 86.2 117.5 93Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M89.5 89.5C91.5 87.2 94.5 86.2 98 86"
            stroke="var(--color-surface)"
            strokeOpacity="0.55"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Subtle fresh pandan leaf & tiny jepun accent */}
          <path
            d="M20 92.5C17 85.5 23.5 80 28.5 85.5C27 89.8 23.5 92.5 20 92.5Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle
            cx="109"
            cy="64"
            r="2.4"
            fill="var(--color-turmeric)"
          />
        </>
      );

    case "belanja":
      return (
        <>
          <path
            d="M20 96C18 66 36 28 72 28C106 28 124 62 118 96Z"
            fill="var(--color-surface-muted)"
          />
          <line
            x1="16"
            y1="96"
            x2="124"
            y2="96"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <ellipse
            cx="70"
            cy="96"
            rx="34"
            ry="3.8"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Arched woven market basket handle */}
          <path
            d="M44 55C44 33 55 24 70 24C85 24 96 33 96 55"
            stroke="var(--color-line-strong)"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M44 55C44 33 55 24 70 24C85 24 96 33 96 55"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Fresh banana leaf liner peeking from inside */}
          <path
            d="M42 54C46 43 60 42 68 54Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />

          {/* Tidy checked shopping slip tucked on rim */}
          <g transform="rotate(8 86 50)">
            <rect
              x="76"
              y="36"
              width="24"
              height="28"
              rx="4"
              fill="var(--color-surface)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="1.8"
            />
            <path
              d="M82.5 47.5L86 51L93.5 43.5"
              stroke="var(--color-leaf)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="82"
              y1="56"
              x2="94"
              y2="56"
              stroke="var(--color-line-strong)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>

          {/* Woven pasar basket body */}
          <path
            d="M32 54H108L100 88C99 91.5 96 93.5 92.5 93.5H47.5C44 93.5 41 91.5 40 88L32 54Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Woven crisscross pattern */}
          <g
            stroke="var(--color-brass-deep)"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <line x1="36" y1="67" x2="104" y2="67" />
            <line x1="39" y1="80" x2="101" y2="80" />
            <line x1="51" y1="59" x2="54" y2="92" />
            <line x1="70" y1="59" x2="70" y2="92" />
            <line x1="89" y1="59" x2="86" y2="92" />
          </g>

          {/* Rolled rim band */}
          <rect
            x="29"
            y="51"
            width="82"
            height="8.5"
            rx="4.25"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
        </>
      );

    case "resep":
      return (
        <>
          <path
            d="M18 96C18 64 38 30 72 30C104 30 124 62 122 96Z"
            fill="var(--color-surface-muted)"
          />
          <line
            x1="16"
            y1="96"
            x2="124"
            y2="96"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <ellipse
            cx="68"
            cy="96"
            rx="40"
            ry="3.8"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Wooden cooking spoon resting behind right corner */}
          <path
            d="M104 44C109 36 117 34 120 39C122.5 43 118.5 51 112 52L96 76L91.5 73Z"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />

          {/* Open recipe book terracotta cover */}
          <rect
            x="23"
            y="42"
            width="88"
            height="50"
            rx="6"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />

          {/* Left cream page */}
          <path
            d="M27 38C39 36 55 37 67 43V88C55 83.5 39 83.5 27 86V38Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Right cream page */}
          <path
            d="M107 38C95 36 79 37 67 43V88C79 83.5 95 83.5 107 86V38Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />

          {/* Small herb sketch on left page */}
          <path
            d="M41 64C39 54 47 47 54 52C55 58 49 65 41 64Z"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-leaf)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M41 64L51 54"
            stroke="var(--color-leaf)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <line
            x1="36"
            y1="73"
            x2="58"
            y2="73"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.6"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Clean recipe lines on right page */}
          <g
            stroke="var(--color-line-strong)"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <line x1="75" y1="50" x2="98" y2="49" />
            <line x1="75" y1="58" x2="96" y2="57.2" />
            <line x1="75" y1="66" x2="92" y2="65.5" />
            <line x1="75" y1="74" x2="88" y2="73.5" />
          </g>

          {/* Ribbon bookmark */}
          <path
            d="M64 85V100L67.5 96.5L71 100V85Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </>
      );

    case "cari":
      return (
        <>
          <path
            d="M20 96C18 66 36 30 70 28C104 26 122 60 118 96Z"
            fill="var(--color-surface-muted)"
          />
          <line
            x1="16"
            y1="96"
            x2="124"
            y2="96"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <ellipse
            cx="64"
            cy="96"
            rx="34"
            ry="3.8"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Traditional stone cobek mortar */}
          <path
            d="M28 70C28 84 42 93 64 93C86 93 100 84 100 70Z"
            fill="var(--color-line-strong)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse
            cx="64"
            cy="70"
            rx="36"
            ry="11"
            fill="var(--color-surface-sunken)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="64"
            cy="70.5"
            rx="28"
            ry="7.2"
            fill="var(--color-surface-muted)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.4"
          />

          {/* Stray chili & red shallot waiting beside the cobek */}
          <path
            d="M19 88.5C22.5 84.5 29.5 85 33 88.5C29 91.8 22.5 91.5 19 88.5Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle
            cx="109"
            cy="88"
            r="5.2"
            fill="var(--color-danger-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <path
            d="M109 82.8V79.5"
            stroke="var(--color-leaf)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Brass-rimmed magnifying glass inspecting empty cobek */}
          <path
            d="M84 56L102 72.5C104 74.5 101 78.2 98.5 76.2L80.5 60Z"
            fill="var(--color-ink-muted)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle
            cx="69"
            cy="46"
            r="19"
            fill="var(--color-brass)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <circle
            cx="69"
            cy="46"
            r="14.5"
            fill="var(--color-info-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <path
            d="M61.5 40.5C63.5 37.5 67 36 70.5 36.2"
            stroke="var(--color-surface)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      );

    case "error":
      return (
        <>
          {/* Soft warm kitchen backdrop ("ada yang gosong") */}
          <path
            d="M20 96C18 66 36 32 70 30C104 28 122 60 118 96Z"
            fill="var(--color-danger-soft)"
            fillOpacity="0.65"
          />
          <line
            x1="16"
            y1="96"
            x2="124"
            y2="96"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <ellipse
            cx="68"
            cy="96"
            rx="32"
            ry="3.8"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Friendly, expression-free smoke puffs curling upward */}
          <path
            d="M52 54C46 53.5 42.5 48.5 45 43.5C43 37.5 49.5 32 56 34.5C59 27.5 70 25.5 76 31C83 28.5 91 34 89 41.5C94 44.5 92.5 52.5 85.5 54Z"
            fill="var(--color-surface-sunken)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle
            cx="64"
            cy="21"
            r="4.5"
            fill="var(--color-steam)"
            fillOpacity="0.65"
            stroke="var(--color-line-strong)"
            strokeWidth="1.4"
          />
          <circle
            cx="77"
            cy="18"
            r="3"
            fill="var(--color-steam)"
            fillOpacity="0.55"
            stroke="var(--color-line-strong)"
            strokeWidth="1.3"
          />

          {/* Tiny warm kitchen sparks */}
          <path
            d="M36 47L39 44M99 44L102 41"
            stroke="var(--color-accent)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="101" cy="54" r="2" fill="var(--color-turmeric)" />

          {/* Wooden sodet spatula leaning out of the wajan */}
          <path
            d="M84 62L106 43L109.5 46.5L88 66Z"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Indonesian wajan ear handles */}
          <path
            d="M32 65C24 63 23 70 30 72"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M104 65C112 63 113 70 106 72"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Cast-iron wajan wok body */}
          <path
            d="M31 64C32 82.5 46.5 93 68 93C89.5 93 104 82.5 105 64Z"
            fill="var(--color-neutral-ink)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse
            cx="68"
            cy="64"
            rx="37"
            ry="8.5"
            fill="var(--color-ink-subtle)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="68"
            cy="64.5"
            rx="31"
            ry="5.5"
            fill="var(--color-neutral-ink)"
          />
          <path
            d="M39 74C41.5 80 46 84.5 52 87"
            stroke="var(--color-surface)"
            strokeOpacity="0.35"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </>
      );

    case "notfound":
      return (
        <>
          <path
            d="M20 96C18 66 36 30 70 28C104 26 122 60 118 96Z"
            fill="var(--color-surface-muted)"
          />
          <line
            x1="16"
            y1="96"
            x2="124"
            y2="96"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <ellipse
            cx="68"
            cy="96"
            rx="35"
            ry="3.8"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Empty ceramic plate sitting on the counter */}
          <ellipse
            cx="68"
            cy="84"
            rx="36"
            ry="11"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="68"
            cy="84"
            rx="26"
            ry="6.8"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.3"
          />
          {/* Stray crumbs left on empty plate */}
          <circle cx="59" cy="84.5" r="1.4" fill="var(--color-brass-deep)" />
          <circle cx="75" cy="83" r="1.2" fill="var(--color-brass-deep)" />
          <circle cx="67" cy="86.5" r="1.1" fill="var(--color-accent)" />

          {/* Tilted domed terracotta lid lifted above empty plate */}
          <g transform="rotate(-14 66 56)">
            <path
              d="M61 39.5C61 36.2 63.2 34.5 66 34.5C68.8 34.5 71 36.2 71 39.5Z"
              fill="var(--color-brass)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M36 58C36 44 46 38.5 66 38.5C86 38.5 96 44 96 58Z"
              fill="var(--color-accent)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M44 52C47.5 46.5 53.5 43.8 61 43.2"
              stroke="var(--color-surface)"
              strokeOpacity="0.55"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </g>

          {/* Subtle question-mark motif beside lifted lid */}
          <path
            d="M103 42C103 38.5 106 36.5 109 36.5C112 36.5 114.5 38.5 114.5 41.2C114.5 44 111.5 45 109.5 46.5C108.5 47.2 108.5 48.2 108.5 49.2"
            stroke="var(--color-accent)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="108.5" cy="53.5" r="1.4" fill="var(--color-accent)" />
        </>
      );

    case "offline":
      return (
        <>
          <path
            d="M20 96C18 66 36 30 70 28C104 26 122 60 118 96Z"
            fill="var(--color-info-soft)"
            fillOpacity="0.7"
          />
          <line
            x1="16"
            y1="96"
            x2="124"
            y2="96"
            stroke="var(--color-line-strong)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <ellipse
            cx="70"
            cy="96"
            rx="24"
            ry="3.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Disconnected home Wi-Fi arcs above the rantang */}
          <g
            stroke="var(--color-line-strong)"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M47 32C59.5 22 80.5 22 93 32" strokeDasharray="4 4" />
            <path d="M54 39.5C63 32.5 77 32.5 86 39.5" strokeDasharray="4 4" />
            <path d="M62 46.5C66.5 43.2 73.5 43.2 78 46.5" />
          </g>
          {/* Crisp terracotta disconnect slash */}
          <line
            x1="54"
            y1="48"
            x2="86"
            y2="22"
            stroke="var(--color-accent)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Cozy resting 2-tier rantang waiting patiently on the counter */}
          <path
            d="M52 92H49.5C48 92 47 90.8 47 89.2V62C47 55.5 54.5 51.5 70 51.5C85.5 51.5 93 55.5 93 62V89.2C93 90.8 92 92 90.5 92H88"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M52 79.5H88V88C88 90.8 85.8 93 83 93H57C54.2 93 52 90.8 52 88V79.5Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="52"
            y="67.5"
            width="36"
            height="12"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M51 67.5C51 62 56 59.5 70 59.5C84 59.5 89 62 89 67.5Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M66.5 59.5C66.5 57.2 68 56 70 56C72 56 73.5 57.2 73.5 59.5Z"
            fill="var(--color-brass)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M57 71V76.5"
            stroke="var(--color-surface)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      );
  }
}

/**
 * Storytelling kitchen illustrations for empty, search, error, 404, and offline states.
 * Decorative by default (paired with EmptyState headings); pass `title` or `label`
 * when rendered standalone with meaning.
 */
export function EmptyIllustration({
  kind,
  size = 140,
  title,
  label,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-hidden": ariaHidden,
  ...ariaProps
}: EmptyIllustrationProps) {
  const height = Math.round((size * 120) / 140);
  const computedLabel = (title ?? label ?? ariaLabel)?.trim() || undefined;
  const isHidden =
    ariaHidden === true ||
    ariaHidden === "true" ||
    (ariaHidden === undefined && !computedLabel && !ariaLabelledBy);
  const hasAccessibleName = !isHidden && Boolean(computedLabel || ariaLabelledBy);

  const svgClasses = className
    ? `rantang-empty-art ${className}`
    : "rantang-empty-art";

  return (
    <svg
      {...ariaProps}
      id={id}
      width={size}
      height={height}
      viewBox="0 0 140 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={svgClasses}
      role={hasAccessibleName ? "img" : undefined}
      aria-label={hasAccessibleName && !ariaLabelledBy ? computedLabel : undefined}
      aria-labelledby={hasAccessibleName ? ariaLabelledBy : undefined}
      aria-hidden={isHidden ? true : undefined}
      focusable="false"
    >
      {hasAccessibleName && computedLabel ? <title>{computedLabel}</title> : null}

      <EmptyScene kind={kind} />
    </svg>
  );
}
