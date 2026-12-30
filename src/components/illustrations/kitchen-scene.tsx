"use client";

import { useCallback, useState, type AriaAttributes } from "react";
import { EQUIPMENT, EQUIPMENT_LABELS, type Equipment } from "@/lib/constants";
import { IconCheck } from "@/components/ui/icons";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";

export interface KitchenSceneProps extends AriaAttributes {
  /** Currently selected equipment slugs. */
  selected: Equipment[];
  /** Called when the user toggles an appliance button. */
  onToggle: (equipment: Equipment) => void;
  /** Casual Indonesian labels mapped by equipment slug. */
  labels: Record<Equipment, string>;
  /** Disables all appliance buttons while preserving WCAG AA readability. */
  disabled?: boolean;
  className?: string;
  id?: string;
}

/**
 * Canonical DOM and keyboard Tab order across every breakpoint (most common
 * Indonesian kitchen appliances first). Tablet/desktop visual elevation
 * (shelf, counter, hearth) is arranged via explicit CSS Grid placement.
 */
const EQUIPMENT_ORDER: readonly Equipment[] = [
  "kompor",
  "rice_cooker",
  "wajan",
  "kukusan",
  "presto",
  "blender",
  "microwave",
  "oven",
  "air_fryer",
  "slow_cooker",
];

type KitchenSlotClass =
  | "kitchen-slot-shelf"
  | "kitchen-slot-counter"
  | "kitchen-slot-hearth";

const EQUIPMENT_SLOT: Record<Equipment, KitchenSlotClass> = {
  kompor: "kitchen-slot-hearth",
  rice_cooker: "kitchen-slot-counter",
  wajan: "kitchen-slot-shelf",
  kukusan: "kitchen-slot-shelf",
  presto: "kitchen-slot-hearth",
  blender: "kitchen-slot-counter",
  microwave: "kitchen-slot-shelf",
  oven: "kitchen-slot-hearth",
  air_fryer: "kitchen-slot-counter",
  slow_cooker: "kitchen-slot-counter",
};

const TOTAL_EQUIPMENT = EQUIPMENT.length;

/**
 * Shared enamel stroke & fill tokens switching cleanly between
 * warm sketched ceramic (off) and sunlit Dapur Hangat enamel (on).
 */
function ApplianceArt({
  equipment,
  active,
}: {
  equipment: Equipment;
  active: boolean;
}) {
  const stroke = active ? "var(--color-enamel-rim)" : "var(--color-ink-muted)";
  const detailStroke = active
    ? "var(--color-enamel-rim)"
    : "var(--color-line-strong)";

  switch (equipment) {
    case "microwave":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="27"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Feet */}
          <rect
            x="17"
            y="53"
            width="6"
            height="3"
            rx="1.2"
            fill={stroke}
          />
          <rect
            x="57"
            y="53"
            width="6"
            height="3"
            rx="1.2"
            fill={stroke}
          />
          {/* Body */}
          <rect
            x="11"
            y="18"
            width="58"
            height="36"
            rx="5"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Door window */}
          <rect
            x="16.5"
            y="23.5"
            width="33"
            height="25"
            rx="3"
            fill={active ? "var(--color-warning-soft)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Steaming bowl inside when lit */}
          {active ? (
            <>
              <path
                d="M25 41.5H41C40.5 44.5 37.5 46 33 46C28.5 46 25.5 44.5 25 41.5Z"
                fill="var(--color-enamel-clay)"
                stroke={stroke}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <path
                d="M30 37.5C29.5 35.5 31 34.5 30.5 32.5M35.5 37.5C35 35.5 36.5 34.5 36 32.5"
                stroke="var(--color-accent)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </>
          ) : null}
          {/* Glass highlight */}
          <path
            d="M20 27.5L24.5 27.5M20 31L22.5 31"
            stroke="var(--color-surface)"
            strokeOpacity={active ? 0.8 : 0.5}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Door handle */}
          <line
            x1="53.5"
            y1="27"
            x2="53.5"
            y2="45"
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Digital display & rotary knobs */}
          <rect
            x="58"
            y="24"
            width="7"
            height="5"
            rx="1.5"
            fill={active ? "var(--color-enamel-pandan)" : "var(--color-surface-sunken)"}
            stroke={detailStroke}
            strokeWidth="1.3"
          />
          <circle
            cx="61.5"
            cy="36"
            r="2.8"
            fill={active ? "var(--color-brass)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle
            cx="61.5"
            cy="44.5"
            r="2.8"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.5"
          />
        </svg>
      );

    case "kukusan":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="22"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Rising steam wisps when lit */}
          {active ? (
            <path
              d="M33.5 11.5C32.5 9 35 7.5 34 5.5M46.5 11.5C45.5 9 48 7.5 47 5.5"
              stroke="var(--color-steam)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : null}
          {/* Side ear handles */}
          <path
            d="M20 42H14.5C13 42 13 47 14.5 47H20M60 42H65.5C67 42 67 47 65.5 47H60"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Lower water pot */}
          <path
            d="M20 39H60V50C60 52.8 57.8 55 55 55H25C22.2 55 20 52.8 20 50V39Z"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Bamboo / enamel steamer tier */}
          <rect
            x="20"
            y="26.5"
            width="40"
            height="12.5"
            rx="1.5"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Subtle woven steamer band */}
          <line
            x1="21"
            y1="32.75"
            x2="59"
            y2="32.75"
            stroke={active ? "var(--color-brass-deep)" : detailStroke}
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
          <path
            d="M40 29.5L42.5 32.75L40 36L37.5 32.75Z"
            fill={active ? "var(--color-enamel-pandan)" : detailStroke}
          />
          {/* Lid knob */}
          <path
            d="M36.5 16.5C36.5 13.8 38 12.8 40 12.8C42 12.8 43.5 13.8 43.5 16.5Z"
            fill={active ? "var(--color-brass)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Domed steamer lid */}
          <path
            d="M18.5 26.5C18.5 18.8 27 15.8 40 15.8C53 15.8 61.5 18.8 61.5 26.5Z"
            fill={active ? "var(--color-enamel-pandan)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Glaze highlight */}
          <path
            d="M24 23C26 20.5 29.5 19.2 33 18.8"
            stroke="var(--color-surface)"
            strokeOpacity={active ? 0.55 : 0.4}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "wajan":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="19"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Sizzle aroma arcs when lit */}
          {active ? (
            <path
              d="M28 19C27 16 29.5 14 28.5 11.5M40 17C39 14 41.5 12 40.5 9.5M51 19.5C50 17 52 15.5 51.5 13.5"
              stroke="var(--color-accent)"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          ) : null}
          {/* Wooden sodet spatula tucked inside wok */}
          <path
            d="M47 32L59 13.5"
            stroke={active ? "var(--color-brass-deep)" : detailStroke}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Classic curved Indonesian wok ear handles */}
          <path
            d="M15 30C9.5 29 9.5 36.5 16 36.5"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M65 30C70.5 29 70.5 36.5 64 36.5"
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Deep hemispherical wok bowl */}
          <path
            d="M14 31C14 46 24 55 40 55C56 55 66 46 66 31Z"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Open elliptical wok rim */}
          <ellipse
            cx="40"
            cy="31"
            rx="26"
            ry="5.5"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
          />
          {/* Inner stir-fry accent when lit */}
          {active ? (
            <path
              d="M27 32C31 30 36 33.5 41 31.5C45 30 49 33 53 31.5"
              stroke="var(--color-enamel-pandan)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : null}
          {/* Ceramic glaze glint */}
          <path
            d="M21 40.5C23 45 27 48.5 32 50"
            stroke="var(--color-surface)"
            strokeOpacity={active ? 0.5 : 0.35}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "rice_cooker":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="21"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Rising rice steam when lit */}
          {active ? (
            <path
              d="M46 11.5C45 9 47.5 7.5 46.5 5.5M51 12.5C50.5 10.5 52 9.5 51.5 8"
              stroke="var(--color-steam)"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          ) : null}
          {/* Top carry handle arch */}
          <path
            d="M27 19.5C29 12.5 51 12.5 53 19.5"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Tapered magic com body */}
          <path
            d="M19 26.5H61L59 50C58.7 53 56.2 55 53.2 55H26.8C23.8 55 21.3 53 21 50L19 26.5Z"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Curved flip lid */}
          <path
            d="M18.5 26.5C18.5 19 27 16 40 16C53 16 61.5 19 61.5 26.5Z"
            fill={active ? "var(--color-enamel-pandan)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Steam vent circle on lid */}
          <circle
            cx="47.5"
            cy="20.5"
            r="2.2"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.4"
          />
          {/* Subtle decorative Balinese janur band */}
          <path
            d="M25.5 32.5L28 34.5L25.5 36.5L23 34.5Z"
            fill={active ? "var(--color-accent)" : detailStroke}
          />
          <path
            d="M54.5 32.5L57 34.5L54.5 36.5L52 34.5Z"
            fill={active ? "var(--color-accent)" : detailStroke}
          />
          {/* Front Cook/Warm switch panel */}
          <rect
            x="31"
            y="36.5"
            width="18"
            height="11.5"
            rx="4.5"
            fill={active ? "var(--color-surface)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.6"
          />
          <circle
            cx="36.5"
            cy="42.25"
            r="2.1"
            fill={active ? "var(--color-accent)" : detailStroke}
          />
          <rect
            x="41.5"
            y="40.25"
            width="4.5"
            height="4"
            rx="1.2"
            fill={active ? "var(--color-enamel-pandan)" : detailStroke}
          />
        </svg>
      );

    case "blender":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="18"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Pitcher handle */}
          <path
            d="M54.5 18.5H60C62.5 18.5 63.2 21 62.2 24.5L58.8 34.5C58 36.8 56.2 38 53.8 38H51.5"
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Tapered glass pitcher */}
          <path
            d="M24 14.5H56L51 40H29L24 14.5Z"
            fill={active ? "var(--color-info-soft)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Fresh herb blend swirl inside when lit */}
          {active ? (
            <path
              d="M27.2 28.5C32 26 36 31 41 28.5C45.5 26.2 49.5 29.5 52.8 28L51 40H29L27.2 28.5Z"
              fill="var(--color-enamel-pandan)"
            />
          ) : null}
          {/* Measurement ticks */}
          <path
            d="M30 21H34.5M31 26H34.5M32 31H35"
            stroke={detailStroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Lid & center cap */}
          <path
            d="M36 9.5H44V12H36V9.5Z"
            fill={active ? "var(--color-brass)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M22.5 14.5C22.5 12 28 11 40 11C52 11 57.5 12 57.5 14.5Z"
            fill={active ? "var(--color-enamel-rim)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Motor base */}
          <path
            d="M25.5 40H54.5L56.8 52.2C57.1 53.8 55.8 55 54.2 55H25.8C24.2 55 22.9 53.8 23.2 52.2L25.5 40Z"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Speed dial */}
          <circle
            cx="40"
            cy="47.5"
            r="3.8"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.6"
          />
          <line
            x1="40"
            y1="47.5"
            x2="42"
            y2="45.5"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case "air_fryer":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="19"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Crisp hot-air convection waves flanking sides when lit */}
          {active ? (
            <>
              <path
                d="M15 21C13 24 13 28 15 31M65 21C67 24 67 28 65 31"
                stroke="var(--color-accent)"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </>
          ) : null}
          {/* Sleek rounded air fryer shell */}
          <path
            d="M22 25C22 14.5 29 10.5 40 10.5C51 10.5 58 14.5 58 25V49.5C58 53 55 55 51.5 55H28.5C25 55 22 53 22 49.5V25Z"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Top terracotta cap band */}
          <path
            d="M22.5 22C23.5 14 29.8 10.5 40 10.5C50.2 10.5 56.5 14 57.5 22Z"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Digital display pill */}
          <rect
            x="30"
            y="25.5"
            width="20"
            height="7.5"
            rx="3.75"
            fill={active ? "var(--color-enamel-rim)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle
            cx="36"
            cy="29.25"
            r="1.5"
            fill={active ? "var(--color-brass)" : detailStroke}
          />
          <line
            x1="40.5"
            y1="29.25"
            x2="46"
            y2="29.25"
            stroke={active ? "var(--color-surface)" : detailStroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Pull-out basket seam & front handle */}
          <line
            x1="22"
            y1="36.5"
            x2="58"
            y2="36.5"
            stroke={stroke}
            strokeWidth="1.8"
          />
          <rect
            x="36"
            y="39.5"
            width="8"
            height="12"
            rx="3"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.8"
          />
        </svg>
      );

    case "slow_cooker":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="24"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Gentle simmering steam when lit */}
          {active ? (
            <path
              d="M35 12C34 9.5 36.5 8 35.5 6M45 12C44 9.5 46.5 8 45.5 6"
              stroke="var(--color-steam)"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          ) : null}
          {/* Side cool-touch handles */}
          <path
            d="M17 31H11.5C9.8 31 9.8 36.5 11.5 36.5H17.5M63 31H68.5C70.2 31 70.2 36.5 68.5 36.5H62.5"
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Oval ceramic pot body */}
          <path
            d="M16 28.5H64L61.2 49.5C60.7 52.8 57.8 55 54.4 55H25.6C22.2 55 19.3 52.8 18.8 49.5L16 28.5Z"
            fill={active ? "var(--color-enamel-pandan)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Domed glass lid */}
          <path
            d="M18.5 28.5C18.5 19.8 27.5 16.5 40 16.5C52.5 16.5 61.5 19.8 61.5 28.5Z"
            fill={active ? "var(--color-info-soft)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Lid brass finial */}
          <rect
            x="36"
            y="13.5"
            width="8"
            height="3.5"
            rx="1.7"
            fill={active ? "var(--color-brass)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.6"
          />
          {/* Glass lid shine */}
          <path
            d="M24 24.5C26 22 29.5 20.5 33 20"
            stroke="var(--color-surface)"
            strokeOpacity={active ? 0.8 : 0.45}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Front rotary Low/High dial */}
          <circle
            cx="40"
            cy="43"
            r="4.5"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.7"
          />
          <line
            x1="40"
            y1="43"
            x2="42.2"
            y2="40.8"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle
            cx="48.5"
            cy="43"
            r="1.7"
            fill={active ? "var(--color-brass)" : detailStroke}
          />
        </svg>
      );

    case "kompor":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="29"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Dancing gas flames on both burners when lit */}
          {active ? (
            <>
              <path
                d="M27 14C30.5 18 32 21.5 30.5 25H23.5C22 21.5 23.5 18 27 14Z"
                fill="var(--color-accent)"
              />
              <path
                d="M27 19C28.8 21 29.2 23 28.4 25H25.6C24.8 23 25.2 21 27 19Z"
                fill="var(--color-info)"
              />
              <path
                d="M53 14C56.5 18 58 21.5 56.5 25H49.5C48 21.5 49.5 18 53 14Z"
                fill="var(--color-accent)"
              />
              <path
                d="M53 19C54.8 21 55.2 23 54.4 25H51.6C50.8 23 51.2 21 53 19Z"
                fill="var(--color-info)"
              />
            </>
          ) : null}
          {/* Left & right cast-iron burner grates */}
          <path
            d="M17 31L20 26.5H34L37 31M27 26.5V31"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M43 31L46 26.5H60L63 31M53 26.5V31"
            stroke={stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 2-burner gas stove chassis */}
          <path
            d="M11 31.5H69L71 49.5C71.2 52.5 68.8 55 65.8 55H14.2C11.2 55 8.8 52.5 9 49.5L11 31.5Z"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Front control panel apron */}
          <line
            x1="10.2"
            y1="38"
            x2="69.8"
            y2="38"
            stroke={detailStroke}
            strokeWidth="1.6"
          />
          {/* Two rotary ignition knobs */}
          <circle
            cx="27"
            cy="46.5"
            r="4.2"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line
            x1="27"
            y1="43.5"
            x2="27"
            y2="46.5"
            stroke={active ? "var(--color-surface)" : stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle
            cx="53"
            cy="46.5"
            r="4.2"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line
            x1="53"
            y1="43.5"
            x2="53"
            y2="46.5"
            stroke={active ? "var(--color-surface)" : stroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );

    case "presto":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="37"
            cy="57"
            rx="21"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Pressure valve steam puffs when lit */}
          {active ? (
            <path
              d="M32 13L27.5 9.5M42 13L46.5 9.5M37 10.5V7"
              stroke="var(--color-steam)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : null}
          {/* Left helper lug */}
          <rect
            x="10.5"
            y="29.5"
            width="6.5"
            height="4.5"
            rx="2"
            fill={active ? "var(--color-enamel-rim)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.7"
          />
          {/* Long locking side handle */}
          <path
            d="M56.5 23.5H69.5C71.2 23.5 72 24.6 72 26C72 27.4 71.2 28.5 69.5 28.5H56.5"
            fill={active ? "var(--color-enamel-rim)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Heavy pressure cooker body */}
          <path
            d="M17 27H57V49C57 52.3 54.3 55 51 55H23C19.7 55 17 52.3 17 49V27Z"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Terracotta lower base band */}
          <path
            d="M17 45.5H57V49C57 52.3 54.3 55 51 55H23C19.7 55 17 52.3 17 49V45.5Z"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Glaze highlight */}
          <line
            x1="22.5"
            y1="31.5"
            x2="22.5"
            y2="41.5"
            stroke="var(--color-surface)"
            strokeOpacity={active ? 0.75 : 0.45}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Clamp-ring lid */}
          <rect
            x="15"
            y="21"
            width="44"
            height="6.2"
            rx="3"
            fill={active ? "var(--color-enamel-pandan)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Pressure regulator jiggle weight */}
          <rect
            x="34"
            y="13.5"
            width="6"
            height="7.5"
            rx="2"
            fill={active ? "var(--color-brass)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="1.7"
          />
          <circle
            cx="45.5"
            cy="18.5"
            r="1.8"
            fill={active ? "var(--color-accent)" : detailStroke}
          />
        </svg>
      );

    case "oven":
      return (
        <svg
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="kitchen-tool-svg"
          aria-hidden="true"
          focusable="false"
        >
          <ellipse
            cx="40"
            cy="57"
            rx="26"
            ry="2.2"
            fill="var(--color-enamel-rim)"
            fillOpacity={active ? 0.14 : 0.08}
          />
          {/* Oven feet */}
          <rect x="18" y="53" width="6" height="3" rx="1.2" fill={stroke} />
          <rect x="56" y="53" width="6" height="3" rx="1.2" fill={stroke} />
          {/* Main oven housing */}
          <rect
            x="13"
            y="15"
            width="54"
            height="39"
            rx="5"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface-muted)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Top dial strip */}
          <path
            d="M13 20C13 17.2 15.2 15 18 15H62C64.8 15 67 17.2 67 20V24H13V20Z"
            fill={active ? "var(--color-enamel-cream)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Three temperature / timer dials */}
          <circle
            cx="26"
            cy="19.5"
            r="2.4"
            fill={active ? "var(--color-brass)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <circle
            cx="40"
            cy="19.5"
            r="2.4"
            fill={active ? "var(--color-enamel-pandan)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <circle
            cx="54"
            cy="19.5"
            r="2.4"
            fill={active ? "var(--color-enamel-clay)" : "var(--color-surface)"}
            stroke={stroke}
            strokeWidth="1.4"
          />
          {/* Oven door handle */}
          <line
            x1="23"
            y1="28"
            x2="57"
            y2="28"
            stroke={active ? "var(--color-enamel-cream)" : stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Viewing window */}
          <rect
            x="19"
            y="32"
            width="42"
            height="17"
            rx="2.5"
            fill={active ? "var(--color-warning-soft)" : "var(--color-surface-sunken)"}
            stroke={stroke}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Glowing heating coil & baking tray when lit */}
          {active ? (
            <>
              <path
                d="M23 35H57"
                stroke="var(--color-accent)"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray="3 3"
              />
              <path
                d="M31 44.5C31 40.5 34.5 38.5 40 38.5C45.5 38.5 49 40.5 49 44.5Z"
                fill="var(--color-brass)"
                stroke={stroke}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </>
          ) : null}
          {/* Wire rack line */}
          <line
            x1="21.5"
            y1="44.5"
            x2="58.5"
            y2="44.5"
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    default: {
      const exhaustiveCheck: never = equipment;
      return exhaustiveCheck;
    }
  }
}

/** Decorative sunlit kitchen cornice (window, herb pot, subtle Balinese janur accents, spice jars). */
function KitchenWallBanner() {
  return (
    <div className="kitchen-wall-banner" aria-hidden="true">
      {/* Sunlit window with tiny terracotta herb pot */}
      <svg
        viewBox="0 0 124 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="kitchen-wall-window-svg"
        aria-hidden="true"
        focusable="false"
      >
        <rect
          x="2"
          y="3"
          width="118"
          height="38"
          rx="6"
          fill="var(--color-surface)"
          stroke="var(--color-line)"
          strokeWidth="1.8"
        />
        <line
          x1="61"
          y1="3"
          x2="61"
          y2="41"
          stroke="var(--color-line)"
          strokeWidth="1.6"
        />
        <path
          d="M18 36L36 10M35 36L49 16"
          stroke="var(--color-warning-soft)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M84 31H102L100 39.5H86L84 31Z"
          fill="var(--color-enamel-clay)"
          stroke="var(--color-line-strong)"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M93 31C92 24.5 87.5 21 84.5 20C88.5 19.5 92 22.5 93 26.5C94 21.5 98.5 18.5 102.5 19.5C98.5 22.5 95 25.5 93 31Z"
          fill="var(--color-enamel-pandan)"
        />
      </svg>

      {/* Whisper-quiet Balinese janur diamond flourish */}
      <span className="kitchen-wall-ornament">
        <span className="kitchen-wall-diamond" />
        <span className="kitchen-wall-diamond" />
        <span className="kitchen-wall-diamond" />
      </span>

      {/* Three warm kitchen spice jars */}
      <svg
        viewBox="0 0 84 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="kitchen-wall-spices-svg"
        aria-hidden="true"
        focusable="false"
      >
        <rect
          x="6"
          y="12"
          width="18"
          height="22"
          rx="3.5"
          fill="var(--color-enamel-cream)"
          stroke="var(--color-line-strong)"
          strokeWidth="1.6"
        />
        <rect
          x="9"
          y="8"
          width="12"
          height="4"
          rx="1.5"
          fill="var(--color-brass-deep)"
        />
        <rect
          x="33"
          y="16"
          width="18"
          height="18"
          rx="3.5"
          fill="var(--color-accent-soft)"
          stroke="var(--color-line-strong)"
          strokeWidth="1.6"
        />
        <rect
          x="36"
          y="12"
          width="12"
          height="4"
          rx="1.5"
          fill="var(--color-enamel-pandan)"
        />
        <rect
          x="60"
          y="10"
          width="18"
          height="24"
          rx="3.5"
          fill="var(--color-leaf-soft)"
          stroke="var(--color-line-strong)"
          strokeWidth="1.6"
        />
        <rect
          x="63"
          y="6"
          width="12"
          height="4"
          rx="1.5"
          fill="var(--color-enamel-clay)"
        />
      </svg>
    </div>
  );
}

/** Decorative wooden floating shelf plank under the upper appliances (tablet/desktop). */
function ShelfLedge() {
  return (
    <div className="kitchen-ledge kitchen-ledge--shelf" aria-hidden="true">
      <div className="kitchen-shelf-plank" />
      <div className="kitchen-shelf-brackets">
        <span className="kitchen-shelf-bracket" />
        <span className="kitchen-shelf-bracket" />
      </div>
    </div>
  );
}

/** Decorative sandstone countertop slab under the countertop appliances (tablet/desktop). */
function CounterLedge() {
  return (
    <div className="kitchen-ledge kitchen-ledge--counter" aria-hidden="true">
      <div className="kitchen-counter-bevel" />
      <div className="kitchen-counter-apron" />
    </div>
  );
}

/** Decorative lower kitchen cabinet base trim under the stove & oven row (tablet/desktop). */
function CabinetLedge() {
  return (
    <div className="kitchen-ledge kitchen-ledge--cabinet" aria-hidden="true">
      <span className="kitchen-cabinet-door">
        <span className="kitchen-cabinet-pull" />
      </span>
      <span className="kitchen-cabinet-door">
        <span className="kitchen-cabinet-pull" />
      </span>
      <span className="kitchen-cabinet-door">
        <span className="kitchen-cabinet-pull" />
      </span>
    </div>
  );
}

/**
 * Interactive illustrated Indonesian home-kitchen appliance picker.
 * Renders as a cohesive multi-tier kitchen scene on tablet/desktop (md+)
 * and reflows cleanly into a 2-column touch-friendly tool grid on mobile.
 */
export function KitchenScene({
  selected,
  onToggle,
  labels,
  disabled = false,
  className,
  id,
  ...ariaProps
}: KitchenSceneProps) {
  const prefersReducedMotion = useReducedMotion();
  const [justLit, setJustLit] = useState<Set<Equipment>>(() => new Set());

  const selectedSet = new Set<Equipment>(selected);
  const selectedCount = selectedSet.size;

  const handleToggle = useCallback(
    (equipment: Equipment, wasSelected: boolean) => {
      if (disabled) return;

      if (!wasSelected && !prefersReducedMotion) {
        setJustLit((prev) => {
          const next = new Set(prev);
          next.add(equipment);
          return next;
        });
      } else {
        setJustLit((prev) => {
          if (!prev.has(equipment)) return prev;
          const next = new Set(prev);
          next.delete(equipment);
          return next;
        });
      }

      onToggle(equipment);
    },
    [disabled, onToggle, prefersReducedMotion],
  );

  const handleAnimationEnd = useCallback((equipment: Equipment) => {
    setJustLit((prev) => {
      if (!prev.has(equipment)) return prev;
      const next = new Set(prev);
      next.delete(equipment);
      return next;
    });
  }, []);

  const renderToolButton = (
    equipment: Equipment,
    slotClassName: "kitchen-slot-shelf" | "kitchen-slot-counter" | "kitchen-slot-hearth",
  ) => {
    const isSelected = selectedSet.has(equipment);
    const shouldAnimateGlow =
      isSelected && !disabled && !prefersReducedMotion && justLit.has(equipment);
    const label = labels[equipment] || EQUIPMENT_LABELS[equipment];

    return (
      <button
        key={equipment}
        type="button"
        aria-pressed={isSelected}
        disabled={disabled}
        data-equipment={equipment}
        className={`kitchen-tool ${slotClassName}`}
        onClick={() => handleToggle(equipment, isSelected)}
      >
        <span className="kitchen-tool-badge" aria-hidden="true">
          {isSelected ? <IconCheck size={13} /> : null}
        </span>

        <span
          className={
            shouldAnimateGlow
              ? "kitchen-tool-art animate-tool-glow"
              : "kitchen-tool-art"
          }
          aria-hidden="true"
          onAnimationEnd={() => handleAnimationEnd(equipment)}
        >
          <span className="kitchen-tool-glow" />
          <ApplianceArt equipment={equipment} active={isSelected} />
        </span>

        <span className="kitchen-tool-label">{label}</span>
      </button>
    );
  };

  const defaultAriaLabel =
    ariaProps["aria-label"] ??
    (ariaProps["aria-labelledby"] ? undefined : "Peralatan dapur");

  return (
    <div
      id={id}
      role="group"
      className={className ? `kitchen-scene ${className}` : "kitchen-scene"}
      {...ariaProps}
      aria-label={defaultAriaLabel}
    >
      <div className="kitchen-scene-header">
        <p className="kitchen-scene-prompt">
          Ketuk alat yang ada di dapurmu
        </p>
        <span
          className="kitchen-scene-count"
          data-active={selectedCount > 0 ? "true" : "false"}
          aria-live="polite"
          aria-atomic="true"
        >
          {selectedCount > 0
            ? `${selectedCount} dari ${TOTAL_EQUIPMENT} dipilih`
            : "Belum ada dipilih"}
        </span>
      </div>

      <KitchenWallBanner />

      <div className="kitchen-grid">
        {EQUIPMENT_ORDER.map((item) =>
          renderToolButton(item, EQUIPMENT_SLOT[item]),
        )}
        <ShelfLedge />
        <CounterLedge />
        <CabinetLedge />
      </div>
    </div>
  );
}
