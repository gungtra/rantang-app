import type { AriaAttributes } from "react";

export const DISH_KINDS = [
  "kuah",
  "tumis",
  "goreng",
  "kukus",
  "bakar",
  "ungkep",
  "bubur",
  "telur",
  "mie",
  "nasi",
  "roti",
  "sup",
  "dadar",
  "ceplok",
  "perkedel",
  "buah",
  "es_krim",
  "puding",
] as const;

export type DishKind = (typeof DISH_KINDS)[number];

export interface DishIllustrationProps extends AriaAttributes {
  /** Cooking / dish style shown on recipe cards and detail views. */
  kind: DishKind;
  /** Rendered width and height in pixels. Defaults to 96. */
  size?: number;
  /** Optional accessible title; when supplied, exposes role="img" and <title>. */
  title?: string;
  /** Optional accessible label alias for title. */
  label?: string;
  className?: string;
  id?: string;
}

function DishScene({ kind }: { kind: DishKind }) {
  switch (kind) {
    case "kuah":
      return (
        <>
          {/* Warm rising steam wisps */}
          <g
            stroke="var(--color-steam)"
            strokeWidth="1.75"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M38 27C36.5 23 40 20.5 38.5 16" />
            <path d="M48 24C46.5 19.5 50 17 48.5 12.5" />
            <path d="M58 27C56.5 23 60 20.5 58.5 16" />
          </g>

          {/* Grounded shadow */}
          <ellipse
            cx="48"
            cy="75.5"
            rx="22"
            ry="4"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Bowl foot ring */}
          <path
            d="M37 70.5H59L57.5 75H38.5L37 70.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Vintage enamel/ceramic soto bowl belly */}
          <path
            d="M18 45C18 63 30 72 48 72C66 72 78 63 78 45Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M21.5 55.5C30.5 60.5 65.5 60.5 74.5 55.5"
            stroke="var(--color-info)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M24.5 60C33.5 64 62.5 64 71.5 60"
            stroke="var(--color-info-border)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M24 51C24.8 57 27.5 62 31.5 65"
            stroke="var(--color-surface)"
            strokeOpacity="0.7"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Bowl rim & rich golden soto broth */}
          <ellipse
            cx="48"
            cy="45"
            rx="30"
            ry="11.5"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="46"
            rx="26.5"
            ry="9"
            fill="var(--color-warning-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="48"
            cy="47"
            rx="22"
            ry="6.5"
            fill="var(--color-turmeric)"
            fillOpacity="0.32"
          />

          {/* Tofu / shredded chicken pillows */}
          <rect
            x="29"
            y="42.5"
            width="10.5"
            height="6.5"
            rx="3"
            transform="rotate(-8 34 45.5)"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <rect
            x="38"
            y="40.5"
            width="9.5"
            height="5.5"
            rx="2.6"
            transform="rotate(6 43 43)"
            fill="var(--color-accent-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />

          {/* Tomato / chili wedge */}
          <path
            d="M33 50C35 47.2 40.5 47 43 49.5C40.5 52.2 35.5 52.3 33 50Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Half boiled egg */}
          <ellipse
            cx="58.5"
            cy="45.2"
            rx="7.5"
            ry="5"
            transform="rotate(10 58.5 45.2)"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <ellipse
            cx="58.8"
            cy="45.5"
            rx="3.8"
            ry="2.6"
            transform="rotate(10 58.8 45.5)"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />

          {/* Fresh scallion rings & herb garnish */}
          <circle
            cx="47.5"
            cy="47.8"
            r="2.6"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-leaf)"
            strokeWidth="1.6"
          />
          <circle
            cx="51.5"
            cy="51"
            r="2.2"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-leaf)"
            strokeWidth="1.5"
          />
          <path
            d="M46 42.5C48.5 39.2 53 39.5 54 41.5C51.5 43.2 48.2 43.5 46 42.5Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </>
      );

    case "tumis":
      return (
        <>
          <ellipse
            cx="48"
            cy="73.5"
            rx="29"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Wide shallow stoneware plate */}
          <ellipse
            cx="48"
            cy="57.5"
            rx="35"
            ry="16.5"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="57.5"
            rx="28"
            ry="12.2"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.25"
          />
          <path
            d="M17.5 57.5C18.5 63 23.5 67.5 31 70"
            stroke="var(--color-accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Leafy green stir-fry cluster */}
          <path
            d="M25 56C23 46 33 38 44 42C47 45 45 55 37 59C31 61.5 26 59.5 25 56Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M31 53.5L40 46.5"
            stroke="var(--color-leaf-border)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          <path
            d="M46 43C52 35 66 37 70 46C72 52 67 60 58 60C49 60 43 51 46 43Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M52 52.5L63 45"
            stroke="var(--color-leaf-border)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          <path
            d="M34 57C36 47 50 43 59 50C64 55 61 64 51 65C41 66 33 63 34 57Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Golden seared tofu / tempe cubes */}
          <rect
            x="34"
            y="45"
            width="10"
            height="8.5"
            rx="2.5"
            transform="rotate(-12 39 49)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <rect
            x="51"
            y="42"
            width="10"
            height="8.5"
            rx="2.5"
            transform="rotate(14 56 46)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <rect
            x="43"
            y="54"
            width="10.5"
            height="8"
            rx="2.4"
            transform="rotate(-5 48 58)"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />

          {/* Red chili slices & carrot coins */}
          <ellipse
            cx="32"
            cy="57.5"
            rx="4.6"
            ry="2.6"
            transform="rotate(18 32 57.5)"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="62"
            cy="54.5"
            rx="4.5"
            ry="2.5"
            transform="rotate(-22 62 54.5)"
            fill="var(--color-danger)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="47.5"
            cy="42"
            rx="3.8"
            ry="2.1"
            transform="rotate(-12 47.5 42)"
            fill="var(--color-danger)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />

          {/* Sliced garlic & glossy wok sheen */}
          <path
            d="M41 51.5C43 49.5 46.5 49.8 47.5 51.5"
            stroke="var(--color-surface)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M57 50.5C58.5 49 61 48.8 62.5 49.8"
            stroke="var(--color-surface)"
            strokeOpacity="0.8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      );

    case "goreng":
      return (
        <>
          <ellipse
            cx="48"
            cy="73.5"
            rx="29"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Round plate */}
          <ellipse
            cx="48"
            cy="57.5"
            rx="35"
            ry="16.5"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />

          {/* Banana leaf liner (daun pisang) */}
          <path
            d="M20 56C23 44.5 43 41.5 64 44.5C73 46 76.5 54 71.5 61.5C63.5 69.5 32.5 69 20 56Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M27 56.5L65 51.5M34 62.5L56 59.5"
            stroke="var(--color-leaf-ink)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />

          {/* Crispy golden drumstick bone tip */}
          <path
            d="M52 46L61.5 42.5C63.8 41.6 65.8 43.2 64.8 45.4C66.4 47 64.8 49.6 62.2 48.7L53 50.5Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />

          {/* Crispy golden ayam goreng */}
          <path
            d="M26 51.5C25.5 43 34.5 37.5 45.5 39C53.5 40 57.5 45.5 55.5 51.5C53.2 57.5 43.5 59.5 34.5 57.5C28.8 56.2 26.2 54.4 26 51.5Z"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M29.5 53.5C35.5 56.5 46.5 56.5 52.5 52.5"
            stroke="var(--color-warning)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M32.5 44C35.5 42.2 40 41.8 44 42.5"
            stroke="var(--color-surface)"
            strokeOpacity="0.7"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Fried golden tempe slice */}
          <rect
            x="48"
            y="53"
            width="17"
            height="10"
            rx="3"
            transform="rotate(-8 56.5 58)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
          />
          <path
            d="M52 55.5L55 60.5M56.5 55L59.5 60M61 54.5L63.5 58.8"
            stroke="var(--color-warning-ink)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />

          {/* Crisp cucumber lalapan slices */}
          <ellipse
            cx="31.5"
            cy="61"
            rx="5.5"
            ry="3.4"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="38.5"
            cy="63.5"
            rx="5.5"
            ry="3.4"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />

          {/* Sambal dollop */}
          <path
            d="M62 52C65 49.5 70 50.5 70.5 53.5C71 56.2 66.5 57.5 63 56C61 55.2 60.5 53.2 62 52Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="65.8" cy="52.8" r="1.1" fill="var(--color-danger)" />
        </>
      );

    case "kukus":
      return (
        <>
          {/* Soft rising steamer wisps */}
          <g
            stroke="var(--color-steam)"
            strokeWidth="1.75"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M36 26C34.5 22 38 19.5 36.5 15" />
            <path d="M48 23C46.5 18.5 50 16 48.5 12" />
            <path d="M60 26C58.5 22 62 19.5 60.5 15" />
          </g>

          <ellipse
            cx="48"
            cy="76"
            rx="26.5"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Woven bamboo steamer lower tier */}
          <path
            d="M20 56V66.5C20 71.2 32.5 75 48 75C63.5 75 76 71.2 76 66.5V56"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Upper bamboo steamer collar */}
          <path
            d="M20 44V56C20 60.7 32.5 64.5 48 64.5C63.5 64.5 76 60.7 76 56V44"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Subtle woven bamboo lashings */}
          <path
            d="M30 58.5V62.5M48 61V65M66 58.5V62.5M38 69V73M58 69V73"
            stroke="var(--color-brass-deep)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Steamer rim & banana leaf lining */}
          <ellipse
            cx="48"
            cy="44"
            rx="28"
            ry="10.8"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="44.5"
            rx="24"
            ry="8.4"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />

          {/* Steamed vegetables & plump steamed dumplings / pepes */}
          <circle
            cx="33.5"
            cy="44.5"
            r="5.2"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <circle
            cx="36.5"
            cy="41.5"
            r="3.8"
            fill="var(--color-leaf-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />

          {/* Two plump steamed parcels / siomay */}
          <path
            d="M39 47C39 40.5 43.5 37.5 48 37.5C52.5 37.5 57 40.5 57 47C54 50.2 42 50.2 39 47Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="40.2" r="1.7" fill="var(--color-accent)" />

          <path
            d="M52 49C52 43.5 56 41 60 41C64 41 68 43.5 68 49C65.2 51.5 54.8 51.5 52 49Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="43.5" r="1.5" fill="var(--color-accent)" />

          {/* Sweet steamed carrot coin */}
          <ellipse
            cx="42"
            cy="49.5"
            rx="4.2"
            ry="2.4"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />
        </>
      );

    case "bakar":
      return (
        <>
          {/* Subtle grill aroma wisps */}
          <g
            stroke="var(--color-steam)"
            strokeWidth="1.75"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M41 28C39.5 24 43 21.5 41.5 17" />
            <path d="M55 26C53.5 22 57 19.5 55.5 15" />
          </g>

          <ellipse
            cx="48"
            cy="73.5"
            rx="30"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Oval ceramic platter */}
          <ellipse
            cx="48"
            cy="57"
            rx="36"
            ry="16"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="57"
            rx="30"
            ry="12.2"
            fill="var(--color-surface)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.25"
          />

          {/* Banana leaf bed */}
          <path
            d="M22 55C28 46.5 49 45 67 48.5C71 53.5 66 63.5 54 65.5C39 67.5 25 63 22 55Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* Glazed grilled fish / chicken fillet */}
          <path
            d="M25 53C27 43 38 38.5 50 40C59 41.2 66.5 46 69 51.5C64.5 58 55.5 61.5 44 61C34 60.5 26.5 57.5 25 53Z"
            fill="var(--color-accent-hover)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Rich kecap glaze edge */}
          <path
            d="M28 55C34 59.2 48 60.5 60 56.8"
            stroke="var(--color-accent-active)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Crisp parallel char grill marks */}
          <g
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M35 44L39 54" />
            <path d="M43.5 42.5L47.5 54.5" />
            <path d="M52 43.2L55.5 53.8" />
            <path d="M60 45.8L62.2 52.5" />
          </g>

          {/* Warm caramel glaze glint */}
          <path
            d="M36 42.2C40.5 41 45.5 40.8 49.5 41.3"
            stroke="var(--color-surface)"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Fresh jeruk limau half & chili slice */}
          <circle
            cx="66.5"
            cy="61"
            r="5.5"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <path
            d="M61.5 61C61.5 64 64 66.2 66.5 66.2C69.2 66.2 71.5 64 71.5 61"
            stroke="var(--color-leaf)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M66.5 57V65M62.5 61H70.5"
            stroke="var(--color-leaf)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <ellipse
            cx="30.5"
            cy="62"
            rx="4"
            ry="2.2"
            transform="rotate(14 30.5 62)"
            fill="var(--color-danger)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />
        </>
      );

    case "ungkep":
      return (
        <>
          {/* Fragrant spice steam */}
          <g
            stroke="var(--color-steam)"
            strokeWidth="1.75"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M38 25C36.5 21 40 18.5 38.5 14" />
            <path d="M54 24C52.5 20 56 17.5 54.5 13" />
          </g>

          <ellipse
            cx="48"
            cy="76.5"
            rx="23.5"
            ry="4"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Earthenware clay pot (periuk) side ear handles */}
          <path
            d="M21 48C14.5 47.5 14 54.5 20.5 55"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M75 48C81.5 47.5 82 54.5 75.5 55"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Terracotta clay pot belly */}
          <path
            d="M20 45C18.5 62.5 29.5 74 48 74C66.5 74 77.5 62.5 76 45Z"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M25 53C25.5 60 28.5 65 33 68"
            stroke="var(--color-surface)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Rolled rim & rich spiced turmeric-bumbu kuning braise */}
          <ellipse
            cx="48"
            cy="45"
            rx="28"
            ry="10.5"
            fill="var(--color-accent-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="45.5"
            rx="24"
            ry="8.2"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />

          {/* Lemongrass stalk (serai) */}
          <path
            d="M54 43L73 30.5L75 33.5L56.5 45.5Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M67 34.5L73 30.5L75 33.5L69.5 37.2"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />

          {/* Tender braised pieces */}
          <ellipse
            cx="39"
            cy="45"
            rx="9.5"
            ry="5.8"
            transform="rotate(-8 39 45)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
          />
          <ellipse
            cx="54"
            cy="47.5"
            rx="8.5"
            ry="5"
            transform="rotate(8 54 47.5)"
            fill="var(--color-warning)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
          />

          {/* Daun salam bay leaf & whole chili */}
          <path
            d="M42 40.5C46 36.5 53 37 55.5 40.5C51.5 43.2 45.5 43.2 42 40.5Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M36 49.5C39.5 47.5 44.5 48.2 46.5 50.5C43 52 38.5 51.8 36 49.5Z"
            fill="var(--color-danger)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </>
      );

    case "bubur":
      return (
        <>
          <ellipse
            cx="48"
            cy="75"
            rx="22.5"
            ry="4"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Ceramic spoon resting on right rim */}
          <path
            d="M61 42L75 28C77 26 80 28.5 78.2 31L65.5 44.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="74.5" cy="30.5" r="1.2" fill="var(--color-info)" />

          {/* Warm cream enamel porridge bowl */}
          <path
            d="M19 46C19 63.5 30.5 72.5 48 72.5C65.5 72.5 77 63.5 77 46Z"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M22.5 56C32 61 64 61 73.5 56"
            stroke="var(--color-accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M25 51.5C25.8 57.5 28.5 62.5 32.5 65.5"
            stroke="var(--color-surface)"
            strokeOpacity="0.7"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Rim & smooth creamy bubur surface */}
          <ellipse
            cx="48"
            cy="46"
            rx="29"
            ry="11"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="46.5"
            rx="25.5"
            ry="8.8"
            fill="var(--color-surface)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.2"
          />
          {/* Subtle golden kuah drizzle */}
          <ellipse
            cx="48"
            cy="47.2"
            rx="17"
            ry="5.5"
            fill="var(--color-warning-soft)"
          />
          <path
            d="M34 46.5C38 43.2 54 43 60 46.2"
            stroke="var(--color-surface-sunken)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Shredded chicken, golden cakwe & scallions */}
          <path
            d="M36 45.5C39 43.5 43.5 43.8 46.5 45.5M38.5 48.2C41.5 46.8 45.5 46.8 48.5 48.2"
            stroke="var(--color-accent-border)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect
            x="51"
            y="43"
            width="6.5"
            height="4.5"
            rx="1.8"
            transform="rotate(12 54 45)"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />
          <rect
            x="56.5"
            y="46.5"
            width="6"
            height="4"
            rx="1.6"
            transform="rotate(-10 59.5 48.5)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />
          <circle cx="44" cy="50.5" r="2.2" fill="var(--color-leaf)" />
          <circle cx="50" cy="49.5" r="1.9" fill="var(--color-enamel-pandan)" />
          <circle cx="48.5" cy="43.8" r="1.4" fill="var(--color-accent)" />
        </>
      );

    case "telur":
      return (
        <>
          <ellipse
            cx="48"
            cy="73.5"
            rx="29"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Vintage enamel piring seng plate */}
          <ellipse
            cx="48"
            cy="56.5"
            rx="35"
            ry="17"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="56.5"
            rx="30.5"
            ry="14"
            fill="var(--color-info-soft)"
            fillOpacity="0.45"
            stroke="var(--color-info)"
            strokeWidth="1.5"
          />

          {/* Ruffled crisp-edged fried egg white */}
          <path
            d="M23 55.5C22.5 47 31 41.5 41 42.5C47.5 38.5 60 39.5 66.5 46C73.5 50.5 72.5 60.5 64 64.5C56 68 43 67.5 34.5 65.5C26.5 63.8 23.2 60.2 23 55.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M26 57.5C29 62.2 38 64.5 47 64.5"
            stroke="var(--color-warning-border)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Two sunny golden yolks */}
          <ellipse
            cx="56.5"
            cy="49.5"
            rx="7"
            ry="4.8"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
          />
          <path
            d="M53 47.8C54.5 46.8 56.5 46.7 58.2 47.1"
            stroke="var(--color-surface)"
            strokeOpacity="0.8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          <ellipse
            cx="40.5"
            cy="54"
            rx="8.5"
            ry="6"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
          />
          <path
            d="M36 52C37.8 50.6 40.5 50.4 42.5 51"
            stroke="var(--color-surface)"
            strokeOpacity="0.85"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Spoonful of bright sambal balado & chopped scallions */}
          <path
            d="M52 57.5C55.5 54 63.5 54 66 57.8C67.2 60.2 63 63.2 57.5 62.8C53.2 62.5 50.5 59.5 52 57.5Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="59.5" cy="57.8" r="1.4" fill="var(--color-danger)" />
          <circle cx="48.5" cy="46" r="2.1" fill="var(--color-leaf)" />
          <circle cx="49" cy="61.5" r="2.2" fill="var(--color-enamel-pandan)" />
          <circle cx="31.5" cy="49" r="1.8" fill="var(--color-leaf)" />
        </>
      );

    case "mie":
      return (
        <>
          <ellipse
            cx="48"
            cy="75.5"
            rx="22"
            ry="4"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Wooden chopsticks angled behind/across rim */}
          <path
            d="M56 36L82 20.5L83.5 23L58 38.5Z"
            fill="var(--color-ink-muted)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M59 40L84.5 27.5L85.8 30.2L60.5 42.5Z"
            fill="var(--color-ink-muted)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Vintage slate-teal noodle bowl */}
          <path
            d="M19 47C19 64.5 30.5 73.5 48 73.5C65.5 73.5 77 64.5 77 47Z"
            fill="var(--color-info)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M22.5 56.5C32 61.5 64 61.5 73.5 56.5"
            stroke="var(--color-enamel-cream)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M25 52C25.8 58 28.5 63 32.5 66"
            stroke="var(--color-surface)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Bowl rim */}
          <ellipse
            cx="48"
            cy="47"
            rx="29"
            ry="10.5"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />

          {/* Plump heaping mound of golden wavy noodles */}
          <path
            d="M23.5 47C24.5 35.5 35.5 31.5 48 31.5C60.5 31.5 71.5 35.5 72.5 47C66.5 53 29.5 53 23.5 47Z"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Wavy noodle strands */}
          <g
            stroke="var(--color-warning)"
            strokeWidth="1.65"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M29 43C33 39.5 38 44.5 42.5 41C47 37.5 52 43 56.5 39.5" />
            <path d="M28 47.5C33.5 44.5 39 49.5 45 46C51 42.5 56.5 48 62.5 45" />
            <path d="M35 37.5C39.5 35 44.5 38.5 49.5 35.8" />
          </g>

          {/* Bokchoy / sawi leaf on left */}
          <path
            d="M25 44.5C24 38.5 30 35.5 35.5 38.5C37 42 34 46.5 29.5 47C27 47.2 25.5 46 25 44.5Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Half boiled egg & red chili slice */}
          <ellipse
            cx="60.5"
            cy="43.5"
            rx="6.8"
            ry="4.5"
            transform="rotate(14 60.5 43.5)"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="60.8"
            cy="43.8"
            rx="3.4"
            ry="2.2"
            transform="rotate(14 60.8 43.8)"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.3"
          />
          <ellipse
            cx="47.5"
            cy="49"
            rx="3.6"
            ry="2"
            transform="rotate(-14 47.5 49)"
            fill="var(--color-danger)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
          />
        </>
      );

    case "nasi":
      return (
        <>
          <ellipse
            cx="48"
            cy="73.5"
            rx="29"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Classic rimmed dinner plate */}
          <ellipse
            cx="48"
            cy="58"
            rx="35"
            ry="16"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="58"
            rx="30.5"
            ry="13"
            fill="none"
            stroke="var(--color-enamel-pandan)"
            strokeWidth="1.5"
          />

          {/* Banana leaf corner accent */}
          <path
            d="M21 55C23 47 34 44.5 44 47L36 62C28 63 22 60 21 55Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* Fluffy steamed rice dome */}
          <path
            d="M27.5 56C27.5 38.5 36.5 31 48 31C59.5 31 68.5 38.5 68.5 56C63.5 62.5 32.5 62.5 27.5 56Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Warm rice shading along lower curve */}
          <path
            d="M30.5 55.5C36 60 60 60 65.5 55.5"
            stroke="var(--color-enamel-cream)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Subtle rice grain texture */}
          <g
            stroke="var(--color-line-strong)"
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <path d="M36 47.5L38 46.5" />
            <path d="M43 51.5L45.5 51.2" />
            <path d="M55 48.5L57.2 49.5" />
            <path d="M39.5 41.5L41.5 40.8" />
          </g>

          {/* Crispy golden bawang goreng & fresh kemangi sprig on crown */}
          <path
            d="M42.5 36C44.5 33.8 48 33.5 50.5 35.2M46.5 37.5C49 36 52.5 36.2 54 38"
            stroke="var(--color-warning)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="45" cy="37.5" r="1.3" fill="var(--color-accent-hover)" />
          <circle cx="51" cy="35" r="1.2" fill="var(--color-accent-hover)" />
          <path
            d="M47 32.5C44.5 28 49.5 25.5 52 29.5C50.5 32 48.5 33 47 32.5Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M52 31.5C54.5 28.5 58 30 56.5 33.2C54.8 33.8 53 33 52 31.5Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />

          {/* Cucumber & tomato side garnish */}
          <ellipse
            cx="65.5"
            cy="61"
            rx="6"
            ry="3.6"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="57.5"
            cy="63.5"
            rx="5.2"
            ry="3.2"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
        </>
      );

    case "roti":
      return (
        <>
          <ellipse
            cx="48"
            cy="73.5"
            rx="29"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Breakfast ceramic plate */}
          <ellipse
            cx="48"
            cy="58.5"
            rx="35"
            ry="15.5"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="58.5"
            rx="28"
            ry="11.5"
            fill="var(--color-accent-soft)"
          />

          {/* Back toast slice (classic Indonesian roti tawar silhouette) */}
          <path
            d="M36 33C36 27.5 42.5 24.5 52 24.5C61.5 24.5 68 27.5 68 33C69.5 34.5 69.5 37 67.5 38.5V54.5C67.5 56.5 66 58 64 58H40C38 58 36.5 56.5 36.5 54.5V38.5C34.5 37 34.5 34.5 36 33Z"
            fill="var(--color-warning)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M40 34C40 30.2 44.8 28 52 28C59.2 28 64 30.2 64 34V54H40V34Z"
            fill="var(--color-enamel-cream)"
          />

          {/* Crisp lettuce & tomato peek between slices */}
          <path
            d="M57 44C62 42 68 44 69 48.5C67.5 52.5 62 53.5 57.5 51.5Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="63"
            cy="55"
            rx="5.5"
            ry="3.2"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />

          {/* Front golden-toasted slice */}
          <path
            d="M27 40C27 34.5 33.5 31.5 43 31.5C52.5 31.5 59 34.5 59 40C60.5 41.5 60.5 44 58.5 45.5V61.5C58.5 63.5 57 65 55 65H31C29 65 27.5 63.5 27.5 61.5V45.5C25.5 44 25.5 41.5 27 40Z"
            fill="var(--color-warning)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M31 41C31 37.2 35.8 35 43 35C50.2 35 55 37.2 55 41V61H31V41Z"
            fill="var(--color-warning-soft)"
          />

          {/* Subtle diagonal toast streaks */}
          <path
            d="M35 44L41 39M35 53L48 42M43 58L52 50"
            stroke="var(--color-warning-border)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Melting golden butter pat */}
          <rect
            x="38"
            y="44"
            width="10"
            height="10"
            rx="2.4"
            transform="rotate(-14 43 49)"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <path
            d="M40.5 47.2L43.5 46.5"
            stroke="var(--color-surface)"
            strokeOpacity="0.8"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      );

    case "sup":
      return (
        <>
          {/* Gentle rising soup steam */}
          <g
            stroke="var(--color-steam)"
            strokeWidth="1.75"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M37 26.5C35.5 22.5 39 20 37.5 15.5" />
            <path d="M48 23.5C46.5 19 50 16.5 48.5 12" />
            <path d="M59 26.5C57.5 22.5 61 20 59.5 15.5" />
          </g>

          {/* Grounded shadow */}
          <ellipse
            cx="48"
            cy="75.5"
            rx="22"
            ry="4"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Bowl foot ring */}
          <path
            d="M37 70.5H59L57.5 75H38.5L37 70.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Fresh pandan-green enamel vegetable soup bowl */}
          <path
            d="M18 45C18 63 30 72 48 72C66 72 78 63 78 45Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M21.5 55.5C31 60.5 65 60.5 74.5 55.5"
            stroke="var(--color-enamel-cream)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M24 51C24.8 57 27.5 62 31.5 65"
            stroke="var(--color-surface)"
            strokeOpacity="0.45"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Ceramic rim & light clear vegetable broth */}
          <ellipse
            cx="48"
            cy="45"
            rx="30"
            ry="11.5"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="46"
            rx="26.5"
            ry="9"
            fill="var(--color-warning-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <ellipse
            cx="48"
            cy="46.4"
            rx="22"
            ry="6.6"
            fill="var(--color-surface)"
            fillOpacity="0.58"
          />
          <path
            d="M30 49.8C37 52.4 59 52.4 66 49.8"
            stroke="var(--color-surface)"
            strokeOpacity="0.85"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Tender diced chicken / protein chunk */}
          <path
            d="M41 43.2C41 38.6 46.8 37.2 52.5 39.2C56.2 40.6 56.2 44.8 52 46.2C47.4 47.6 41 46.4 41 43.2Z"
            fill="var(--color-accent-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M44.5 41.5C47 40.6 49.8 40.8 51.8 41.8"
            stroke="var(--color-surface)"
            strokeOpacity="0.72"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Soft diced tofu cube (back right) */}
          <rect
            x="57"
            y="40"
            width="8.5"
            height="6.5"
            rx="2"
            transform="rotate(12 61.25 43.25)"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />

          {/* Chunky golden potato cubes */}
          <rect
            x="29.5"
            y="40.5"
            width="9.5"
            height="7.5"
            rx="2.4"
            transform="rotate(-10 34.25 44.25)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <rect
            x="51.5"
            y="45"
            width="9.5"
            height="7"
            rx="2.3"
            transform="rotate(8 56.25 48.5)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <path
            d="M32 42.5L36 41.8M54 47L58 47.5"
            stroke="var(--color-warning-soft)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />

          {/* Bright sliced carrot coins */}
          <ellipse
            cx="36.5"
            cy="49.2"
            rx="5.6"
            ry="3.8"
            transform="rotate(-12 36.5 49.2)"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.6"
          />
          <ellipse
            cx="36.5"
            cy="49.2"
            rx="2.1"
            ry="1.35"
            transform="rotate(-12 36.5 49.2)"
            fill="var(--color-accent-border)"
          />
          <ellipse
            cx="47.5"
            cy="49.8"
            rx="5.2"
            ry="3.5"
            transform="rotate(10 47.5 49.8)"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.55"
          />
          <ellipse
            cx="47.5"
            cy="49.8"
            rx="1.9"
            ry="1.2"
            transform="rotate(10 47.5 49.8)"
            fill="var(--color-accent-border)"
          />

          {/* Fresh leafy greens, seledri & scallion garnish */}
          <path
            d="M25.5 46.8C25.2 42.4 29.6 40.4 33.2 42.8C33.4 45.8 29.6 48.2 25.5 46.8Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M62 47.6C64.2 43.8 68.8 44 70 47.2C68 49.6 64 49.6 62 47.6Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <circle cx="43.5" cy="45.8" r="2" fill="var(--color-leaf)" />
          <circle cx="53.5" cy="43.8" r="1.7" fill="var(--color-enamel-pandan)" />
        </>
      );

    case "dadar":
      return (
        <>
          <ellipse
            cx="48"
            cy="73.5"
            rx="29"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Warm ceramic breakfast plate */}
          <ellipse
            cx="48"
            cy="57.5"
            rx="35"
            ry="16"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="57.5"
            rx="29"
            ry="12.5"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.2"
          />
          <path
            d="M18.5 59C20.5 64 26 68 34 70.5"
            stroke="var(--color-enamel-pandan)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Fresh cucumber & tomato garnish beside the omelette */}
          <ellipse
            cx="29"
            cy="62"
            rx="5.6"
            ry="3.3"
            fill="var(--color-leaf-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
          <path
            d="M35.5 63.8C37.5 61 42.5 61 44.8 63.4C42.5 66 37.8 66 35.5 63.8Z"
            fill="var(--color-accent)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />

          {/* Plump rolled golden omelette body */}
          <path
            d="M25 53C24 44.5 31 38 41 37.5L59 41.5C63.5 42.5 65.5 48 63 54.5C60.5 60.5 53.5 63 48 62L30 58.5C26.5 57.8 25.3 55.8 25 53Z"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Warm top highlight & light pan-seared underside */}
          <path
            d="M31 41.5C36 39.8 43 39.8 49.5 41.5"
            stroke="var(--color-warning-soft)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M28.5 55.5L47 59"
            stroke="var(--color-warning)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Cut spiral end of rolled omelette */}
          <ellipse
            cx="55.5"
            cy="52"
            rx="8.5"
            ry="10.2"
            transform="rotate(14 55.5 52)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
          />
          <path
            d="M56 46.2C59.5 46.8 60.8 50.5 59.2 54.2C57.8 57.2 53.5 57.8 51.8 54.8C50.6 52.5 52.2 49.5 55.2 50"
            stroke="var(--color-warning)"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Thick companion slice leaning in front right */}
          <ellipse
            cx="64.5"
            cy="59.5"
            rx="9"
            ry="6.2"
            transform="rotate(-14 64.5 59.5)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
          />
          <path
            d="M61 58.5C62.5 56.5 67 56.8 68.2 59.2C69 61 66 62.5 63.5 61.2"
            stroke="var(--color-warning)"
            strokeWidth="1.45"
            strokeLinecap="round"
            fill="none"
          />

          {/* Flecks of green scallions across exterior & spiral */}
          <ellipse
            cx="33"
            cy="46.2"
            rx="2.4"
            ry="1.35"
            transform="rotate(-20 33 46.2)"
            fill="var(--color-leaf)"
          />
          <ellipse
            cx="40.5"
            cy="44.2"
            rx="2.3"
            ry="1.3"
            transform="rotate(18 40.5 44.2)"
            fill="var(--color-enamel-pandan)"
          />
          <ellipse
            cx="37"
            cy="52.5"
            rx="2.2"
            ry="1.25"
            transform="rotate(12 37 52.5)"
            fill="var(--color-leaf)"
          />
          <ellipse
            cx="45.5"
            cy="50.2"
            rx="2.1"
            ry="1.2"
            transform="rotate(-15 45.5 50.2)"
            fill="var(--color-enamel-pandan)"
          />
          <circle cx="54.2" cy="48.8" r="1.5" fill="var(--color-leaf)" />
          <circle cx="57.8" cy="54.8" r="1.45" fill="var(--color-enamel-pandan)" />
          <circle cx="63.2" cy="57.8" r="1.45" fill="var(--color-leaf)" />
          <circle cx="67.2" cy="61.2" r="1.35" fill="var(--color-enamel-pandan)" />

          {/* Savory minced meat flecks */}
          <circle cx="36.2" cy="48.8" r="1.8" fill="var(--color-accent-hover)" />
          <circle cx="43.5" cy="46.8" r="1.75" fill="var(--color-ink-muted)" />
          <circle cx="42" cy="54.2" r="1.8" fill="var(--color-accent-hover)" />
          <circle cx="30.5" cy="51.2" r="1.55" fill="var(--color-ink-muted)" />
          <circle cx="52.8" cy="53.6" r="1.65" fill="var(--color-accent-hover)" />
          <circle cx="57.4" cy="49.2" r="1.5" fill="var(--color-ink-muted)" />
          <circle cx="66.2" cy="58.2" r="1.6" fill="var(--color-accent-hover)" />
          <circle cx="61.2" cy="61" r="1.5" fill="var(--color-ink-muted)" />
        </>
      );

    case "ceplok":
      return (
        <>
          <ellipse
            cx="48"
            cy="75"
            rx="25"
            ry="4.2"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Warm terracotta enamel rice bowl */}
          <path
            d="M17 52.5C17 66.5 29 74 48 74C67 74 79 66.5 79 52.5Z"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M21 61C31 65.5 65 65.5 75 61"
            stroke="var(--color-enamel-cream)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M23.5 57.5C24.5 62.5 27.5 66.5 32 69"
            stroke="var(--color-surface)"
            strokeOpacity="0.4"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Bowl cream rim */}
          <ellipse
            cx="48"
            cy="52.5"
            rx="31"
            ry="11.5"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />

          {/* Plump dome of fluffy steamed white rice */}
          <path
            d="M22 52C22.8 39 33.5 34 48 34C62.5 34 73.2 39 74 52C67.5 59.2 28.5 59.2 22 52Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M25.5 52C33 56.8 63 56.8 70.5 52"
            stroke="var(--color-enamel-cream)"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          {/* Subtle rice grain texture along visible slopes */}
          <g
            stroke="var(--color-line-strong)"
            strokeWidth="1.45"
            strokeLinecap="round"
          >
            <path d="M27.5 49.5L29.8 48.8" />
            <path d="M33.5 53.5L36 53.2" />
            <path d="M46 55.6L48.6 55.4" />
            <path d="M59 54L61.4 53.5" />
            <path d="M66.2 49.5L68.4 50.2" />
          </g>

          {/* Crispy-rimmed sunny-side-up egg white draped over the rice */}
          <path
            d="M28 42.5C27.5 36.2 34.5 32.5 42 32.5C47 29.2 57.5 29.8 62.5 34.8C68.5 37.8 69 44.5 63.5 48C58 51.4 47 50.6 41 49.5C33.5 49 28.5 46.4 28 42.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.95"
            strokeLinejoin="round"
          />
          {/* Golden crisp edge on fried egg white */}
          <path
            d="M31.2 44.6C35 47.4 42.2 47.8 49 48.2C55.5 48.5 61.2 47.2 64.2 44.6"
            stroke="var(--color-warning-border)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />

          {/* Glossy golden sunny-side-up yolk */}
          <ellipse
            cx="48.5"
            cy="39.5"
            rx="9.5"
            ry="6.8"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.9"
          />
          <path
            d="M41.8 42C44.8 44.4 52.2 44.4 55.2 42"
            stroke="var(--color-warning)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M43.5 37.2C45.5 35.6 48.5 35.4 51 36.1"
            stroke="var(--color-surface)"
            strokeOpacity="0.88"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Gentle kecap manis drizzle & fresh scallion sprinkle */}
          <path
            d="M59.5 44.5C61.5 45.2 63 46.8 63.2 48.4"
            stroke="var(--color-accent-hover)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="35.5" cy="40" r="1.9" fill="var(--color-leaf)" />
          <circle cx="59.5" cy="37.5" r="1.8" fill="var(--color-enamel-pandan)" />
          <circle cx="42" cy="47.2" r="1.6" fill="var(--color-leaf)" />
        </>
      );

    case "perkedel":
      return (
        <>
          <ellipse
            cx="48"
            cy="73.5"
            rx="29"
            ry="4.5"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Round ceramic plate */}
          <ellipse
            cx="48"
            cy="58"
            rx="35"
            ry="15.5"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="58"
            rx="29.5"
            ry="12"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.2"
          />

          {/* Fresh banana leaf liner (daun pisang) */}
          <path
            d="M21 57C24 46.5 44 44.5 66 47.5C73.5 49 75.5 56 70 62C61.5 68.5 33 68 21 57Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M28 58L64 52.5M35 63.5L56 60.5"
            stroke="var(--color-leaf-ink)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />

          {/* Base-left golden fritter */}
          <path
            d="M24 56C23.5 50.2 29.8 46.5 37.5 47C44.8 47.5 49.5 51.2 48.5 56.8C47.5 62 40.8 64.2 33.5 63.2C27.2 62.5 24.5 59.8 24 56Z"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.95"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 59.5C32.5 62 41 62 45.5 59"
            stroke="var(--color-warning)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx="31.5" cy="54.2" rx="2.5" ry="1.65" transform="rotate(-14 31.5 54.2)" fill="var(--color-warning-soft)" />
          <ellipse cx="38.5" cy="57.2" rx="2.4" ry="1.6" transform="rotate(10 38.5 57.2)" fill="var(--color-warning-soft)" />
          <circle cx="34.5" cy="58.5" r="1.45" fill="var(--color-leaf)" />
          <circle cx="42.5" cy="54.5" r="1.4" fill="var(--color-enamel-pandan)" />

          {/* Base-right golden fritter */}
          <path
            d="M47 56.8C46.5 51 52.8 47.5 60.5 48C67.8 48.5 72.5 52.5 71.5 57.8C70.5 63 63.5 65 56.2 64C50 63.2 47.5 60.5 47 56.8Z"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.95"
            strokeLinejoin="round"
          />
          <path
            d="M50.5 60.2C55.5 62.8 64 62.8 68.5 59.8"
            stroke="var(--color-warning)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx="56" cy="57.8" rx="2.5" ry="1.65" transform="rotate(-10 56 57.8)" fill="var(--color-warning-soft)" />
          <ellipse cx="64.5" cy="55.2" rx="2.4" ry="1.6" transform="rotate(14 64.5 55.2)" fill="var(--color-warning-soft)" />
          <circle cx="60.8" cy="59.2" r="1.45" fill="var(--color-leaf)" />
          <circle cx="66.5" cy="58.5" r="1.35" fill="var(--color-enamel-pandan)" />

          {/* Top hero fritter perched warmly on the pair */}
          <path
            d="M34.5 44.5C34 38.2 40.5 34.5 48.5 35C56.2 35.5 61.5 39.5 60.5 45.2C59.5 50.8 52.2 53 44.5 52C37.8 51.2 35 48.2 34.5 44.5Z"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M38.2 48.2C43.5 50.8 52.5 50.8 57.2 47.6"
            stroke="var(--color-warning)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M40.5 38.2C44 36.8 48.5 36.6 52.2 37.4"
            stroke="var(--color-surface)"
            strokeOpacity="0.68"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Sweet corn kernels & chopped seledri flecks */}
          <ellipse cx="42.5" cy="43.5" rx="2.6" ry="1.75" transform="rotate(-12 42.5 43.5)" fill="var(--color-warning-soft)" />
          <ellipse cx="51.5" cy="42.5" rx="2.6" ry="1.7" transform="rotate(14 51.5 42.5)" fill="var(--color-warning-soft)" />
          <ellipse cx="47.5" cy="47.2" rx="2.4" ry="1.55" fill="var(--color-warning-border)" />
          <circle cx="47" cy="40.2" r="1.55" fill="var(--color-leaf)" />
          <circle cx="55.5" cy="45.8" r="1.45" fill="var(--color-enamel-pandan)" />
          <circle cx="39" cy="46.2" r="1.4" fill="var(--color-leaf)" />
        </>
      );

    case "buah":
      return (
        <>
          <ellipse
            cx="48"
            cy="75.5"
            rx="20"
            ry="3.8"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Small ceramic snack bowl foot */}
          <path
            d="M39 70.5H57L55.8 74.5H40.2L39 70.5Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />

          {/* Cozy soft-blue ceramic fruit bowl */}
          <path
            d="M23 49.5C23 64.5 33 72 48 72C63 72 73 64.5 73 49.5Z"
            fill="var(--color-info-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M26 58.5C34 62.5 62 62.5 70 58.5"
            stroke="var(--color-info)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M28.5 54.5C29.5 59.5 32 63.5 35.5 66"
            stroke="var(--color-surface)"
            strokeOpacity="0.65"
            strokeWidth="1.75"
            strokeLinecap="round"
          />

          {/* Bowl rim & interior */}
          <ellipse
            cx="48"
            cy="49.5"
            rx="25"
            ry="9.2"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="50"
            rx="21.5"
            ry="7"
            fill="var(--color-info-soft)"
          />

          {/* Fresh mint leaf peeking at top-left */}
          <path
            d="M28.5 38C26 33.2 30.8 30 34.5 33.4C34.2 36.4 31.6 38.2 28.5 38Z"
            fill="var(--color-leaf)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Papaya wedge with fresh green rind (back right) */}
          <path
            d="M50 36C57.5 33 67 37 69 45.5C69.5 48.5 67 51.5 63.5 52.5L49 46Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M49.5 37.6C56 35.6 63.5 38.8 65.5 45.5C66 48 64 50.5 61 51.2L48.5 45.5Z"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M52 42.5C55.5 41.2 59.5 42.5 61 45.5"
            stroke="var(--color-accent-border)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Bright golden cut mango chunks (left & crown) */}
          <rect
            x="33.5"
            y="34"
            width="13.5"
            height="11.5"
            rx="3.2"
            transform="rotate(-12 40.25 39.75)"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
          />
          <path
            d="M36 37.5L43 36.1"
            stroke="var(--color-warning-soft)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect
            x="27.5"
            y="42.5"
            width="13.5"
            height="10"
            rx="3"
            transform="rotate(8 34.25 47.5)"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.8"
          />
          <path
            d="M30 49.5L38.5 50.6"
            stroke="var(--color-enamel-clay)"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Creamy sliced banana coins (front center & right) */}
          <ellipse
            cx="53"
            cy="46.8"
            rx="7.2"
            ry="5.4"
            transform="rotate(10 53 46.8)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.7"
          />
          <ellipse
            cx="53"
            cy="46.3"
            rx="5.2"
            ry="3.7"
            transform="rotate(10 53 46.3)"
            fill="var(--color-warning-soft)"
          />
          <circle cx="52" cy="45.8" r="0.85" fill="var(--color-brass-deep)" />
          <circle cx="54.2" cy="46.2" r="0.85" fill="var(--color-brass-deep)" />
          <circle cx="52.8" cy="47.5" r="0.85" fill="var(--color-brass-deep)" />

          <ellipse
            cx="44"
            cy="51.6"
            rx="7.6"
            ry="5.2"
            transform="rotate(-8 44 51.6)"
            fill="var(--color-warning-border)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
          />
          <ellipse
            cx="44"
            cy="51.1"
            rx="5.5"
            ry="3.6"
            transform="rotate(-8 44 51.1)"
            fill="var(--color-warning-soft)"
          />
          <circle cx="43" cy="50.7" r="0.85" fill="var(--color-brass-deep)" />
          <circle cx="45.2" cy="50.6" r="0.85" fill="var(--color-brass-deep)" />
          <circle cx="44.1" cy="52.2" r="0.85" fill="var(--color-brass-deep)" />
        </>
      );

    case "es_krim":
      return (
        <>
          {/* Grounded shadow */}
          <ellipse
            cx="48"
            cy="77.5"
            rx="21"
            ry="3.8"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Subtle cool frost sparkles */}
          <g
            stroke="var(--color-info)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M74 26V31M71.5 28.5H76.5" />
            <path d="M21 36V40M19 38H23" />
          </g>
          <circle cx="71" cy="36" r="1.6" fill="var(--color-info-border)" />
          <circle cx="24" cy="29" r="1.6" fill="var(--color-info-border)" />

          {/* Back-left yoghurt-and-mango frozen pop */}
          <g transform="rotate(-15 39 46)">
            <rect
              x="36"
              y="55"
              width="6"
              height="18.5"
              rx="3"
              fill="var(--color-warning-border)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="1.8"
            />
            <path
              d="M39 58.5V70"
              stroke="var(--color-brass-deep)"
              strokeOpacity="0.55"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            {/* Yoghurt base */}
            <path
              d="M27.5 36.5C27.5 29 32.5 24.5 39 24.5C45.5 24.5 50.5 29 50.5 36.5V52.5C50.5 55 48.5 57 46 57H32C29.5 57 27.5 55 27.5 52.5V36.5Z"
              fill="var(--color-surface)"
            />
            {/* Mango crown swirl */}
            <path
              d="M28 36.5C28 29.6 32.8 25.2 39 25.2C45.2 25.2 50 29.6 50 36.5V40.2C46 42.2 42.2 38.4 38.6 40.2C35 42 31.4 38.8 28 40.8Z"
              fill="var(--color-turmeric)"
            />
            {/* Soft mango-yoghurt lower swirl */}
            <path
              d="M28 47.6C31.8 45.6 35.6 49 39.6 47C43.6 45 46.8 48 50 46.6V52.5C50 54.6 48.2 56.4 46 56.4H32C29.8 56.4 28 54.6 28 52.5Z"
              fill="var(--color-warning-border)"
            />
            {/* Crisp outer pop outline */}
            <path
              d="M27.5 36.5C27.5 29 32.5 24.5 39 24.5C45.5 24.5 50.5 29 50.5 36.5V52.5C50.5 55 48.5 57 46 57H32C29.5 57 27.5 55 27.5 52.5V36.5Z"
              stroke="var(--color-enamel-rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M32 33.5V48.5"
              stroke="var(--color-surface)"
              strokeOpacity="0.75"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>

          {/* Front-right mango-and-yoghurt frozen pop */}
          <g transform="rotate(14 57 48)">
            <rect
              x="54"
              y="57"
              width="6"
              height="18.5"
              rx="3"
              fill="var(--color-warning-border)"
              stroke="var(--color-enamel-rim)"
              strokeWidth="1.8"
            />
            <path
              d="M57 60.5V72"
              stroke="var(--color-brass-deep)"
              strokeOpacity="0.55"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            {/* Rich mango base */}
            <path
              d="M45.5 38.5C45.5 31 50.5 26.5 57 26.5C63.5 26.5 68.5 31 68.5 38.5V54.5C68.5 57 66.5 59 64 59H50C47.5 59 45.5 57 45.5 54.5V38.5Z"
              fill="var(--color-turmeric)"
            />
            {/* Creamy yoghurt wave ribbon */}
            <path
              d="M46 41.2C50.2 38.8 54 42.6 58 40.2C61.6 38.2 64.8 40.8 68 39.6V48.6C64.2 50.4 60.6 47 56.8 49C53 51 49.4 47.8 46 49.6Z"
              fill="var(--color-surface)"
            />
            {/* Soft pale mango-yoghurt dip at bottom */}
            <path
              d="M46 54.5C46 56.6 47.8 58.4 50 58.4H64C66.2 58.4 68 56.6 68 54.5V53C63.8 54.5 59.6 52 55.6 53.8C52 55.2 48.8 53 46 54Z"
              fill="var(--color-warning-soft)"
            />
            {/* Crisp outer pop outline */}
            <path
              d="M45.5 38.5C45.5 31 50.5 26.5 57 26.5C63.5 26.5 68.5 31 68.5 38.5V54.5C68.5 57 66.5 59 64 59H50C47.5 59 45.5 57 45.5 54.5V38.5Z"
              stroke="var(--color-enamel-rim)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M50 35.5V50.5"
              stroke="var(--color-surface)"
              strokeOpacity="0.78"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </g>
        </>
      );

    case "puding":
      return (
        <>
          {/* Grounded shadow */}
          <ellipse
            cx="48"
            cy="76.5"
            rx="24.5"
            ry="4"
            fill="var(--color-enamel-rim)"
            fillOpacity="0.1"
          />

          {/* Little ceramic dessert saucer */}
          <ellipse
            cx="48"
            cy="70.5"
            rx="26.5"
            ry="7.8"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <ellipse
            cx="48"
            cy="70.5"
            rx="19"
            ry="4.8"
            fill="var(--color-enamel-cream)"
            stroke="var(--color-line-strong)"
            strokeWidth="1.15"
          />

          {/* Cute dessert spoon tucked on right rim */}
          <path
            d="M61 42.5L74.5 29C76.5 27 79.4 29.4 77.6 31.8L65 45Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="74" cy="31.2" r="1.2" fill="var(--color-accent)" />

          {/* Soft tapered pudding cup showing silky two-tone layers */}
          <path
            d="M28.5 54H67.5L64.5 66.5C63.8 69.5 57 71.5 48 71.5C39 71.5 32.2 69.5 31.5 66.5L28.5 54Z"
            fill="var(--color-enamel-cream)"
          />
          <path
            d="M27.5 45.5H68.5L67.3 55.2C61.5 57.5 54 55 48 56.5C42 58 34.5 55.5 28.7 56.2L27.5 45.5Z"
            fill="var(--color-warning-border)"
          />
          <path
            d="M27.5 45.5L31.5 66.5C32.2 69.5 39 71.5 48 71.5C57 71.5 63.8 69.5 64.5 66.5L68.5 45.5"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Subtle glass cup gloss */}
          <path
            d="M33 50L35.2 64.5"
            stroke="var(--color-surface)"
            strokeOpacity="0.72"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Cup rim & creamy vla topping */}
          <ellipse
            cx="48"
            cy="45.5"
            rx="20.5"
            ry="6.2"
            fill="var(--color-warning-soft)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="2"
          />
          <path
            d="M31.5 45C32.5 37.8 39 34.8 48 34.8C57 34.8 63.5 37.8 64.5 45C59 48.2 37 48.2 31.5 45Z"
            fill="var(--color-surface)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M35.5 43.8C40.5 46.2 55.5 46.2 60.5 43.8"
            stroke="var(--color-enamel-cream)"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Fresh mint leaf crown */}
          <path
            d="M46 28.5C49 23.8 55 24.4 54.4 28.8C52 30.6 48.4 30.6 46 28.5Z"
            fill="var(--color-enamel-pandan)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />

          {/* Plump red berry / strawberry on top */}
          <path
            d="M39.5 38.5C36.6 35 37.8 29.5 42.2 28.4C46.8 27.4 49.8 32 48.2 37C46.8 40.5 41.8 40.8 39.5 38.5Z"
            fill="var(--color-danger)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="41.4" cy="33" r="0.85" fill="var(--color-warning-soft)" />
          <circle cx="44.8" cy="32.4" r="0.85" fill="var(--color-warning-soft)" />
          <circle cx="43.5" cy="36.2" r="0.85" fill="var(--color-warning-soft)" />

          {/* Golden mango cube & coral papaya piece on top */}
          <rect
            x="49.2"
            y="31.2"
            width="9.5"
            height="8"
            rx="2.4"
            transform="rotate(14 53.95 35.2)"
            fill="var(--color-turmeric)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.65"
          />
          <path
            d="M52 33.4L56.2 34.4"
            stroke="var(--color-warning-soft)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <ellipse
            cx="35.5"
            cy="40.5"
            rx="4.6"
            ry="3.1"
            transform="rotate(-12 35.5 40.5)"
            fill="var(--color-enamel-clay)"
            stroke="var(--color-enamel-rim)"
            strokeWidth="1.5"
          />
        </>
      );
  }
}

/**
 * Hand-crafted dish illustrations ("Enamel & Buku Resep" style) replacing food photos
 * across recipe cards and detail views. Decorative by default; supply `title` or
 * `label` when conveying standalone meaning.
 */
export function DishIllustration({
  kind,
  size = 96,
  title,
  label,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-hidden": ariaHidden,
  ...ariaProps
}: DishIllustrationProps) {
  const computedLabel = (title ?? label ?? ariaLabel)?.trim() || undefined;
  const isHidden =
    ariaHidden === true ||
    ariaHidden === "true" ||
    (ariaHidden === undefined && !computedLabel && !ariaLabelledBy);
  const hasAccessibleName = !isHidden && Boolean(computedLabel || ariaLabelledBy);

  const svgClasses = className
    ? `rantang-dish-art ${className}`
    : "rantang-dish-art";

  return (
    <svg
      {...ariaProps}
      id={id}
      width={size}
      height={size}
      viewBox="0 0 96 96"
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

      {/* Soft warm tabletop halo consistent across all dishes */}
      <circle cx="48" cy="50" r="38" fill="var(--color-surface-muted)" />

      <DishScene kind={kind} />
    </svg>
  );
}
