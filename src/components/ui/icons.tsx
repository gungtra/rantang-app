import type { JSX, ReactNode, SVGProps } from "react";
import type { IngredientCategory } from "@/lib/constants";

export interface IconProps
  extends Omit<
    SVGProps<SVGSVGElement>,
    "children" | "width" | "height" | "viewBox" | "fill" | "stroke"
  > {
  /** Icon width and height in pixels. Defaults to 24. */
  size?: number;
  /** Optional utility classes (colour tokens, sizing, transitions). */
  className?: string;
  /**
   * Accessible title when the icon conveys standalone meaning.
   * When omitted or empty, the icon is treated as decorative (`aria-hidden="true"`).
   */
  title?: string;
}

export interface IconCategoryProps extends IconProps {
  /** Ingredient category from `@/lib/constants`. */
  category: IngredientCategory;
}

interface IconBaseProps extends IconProps {
  children: ReactNode;
}

/**
 * Shared 24x24 stroke-icon wrapper matching the warm, rounded line aesthetic of
 * `Logo` (1.75px stroke, round caps/joins, 2px optical padding).
 */
export function IconBase({
  size = 24,
  className,
  title,
  role,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-hidden": ariaHidden,
  children,
  ...rest
}: IconBaseProps): JSX.Element {
  const trimmedTitle = title?.trim();
  const computedLabel = ariaLabel?.trim() || trimmedTitle;
  const hasLabelSource = Boolean(computedLabel || ariaLabelledBy);
  const isHidden =
    ariaHidden === true ||
    ariaHidden === "true" ||
    (ariaHidden === undefined && !hasLabelSource);
  const hasAccessibleName = !isHidden && hasLabelSource;

  return (
    <svg
      {...rest}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      className={className ? `shrink-0 ${className}` : "shrink-0"}
      role={role ?? (hasAccessibleName ? "img" : undefined)}
      aria-label={
        hasAccessibleName && !ariaLabelledBy ? computedLabel : undefined
      }
      aria-labelledby={isHidden ? undefined : ariaLabelledBy}
      aria-hidden={isHidden ? "true" : undefined}
      focusable="false"
    >
      {trimmedTitle && hasAccessibleName ? <title>{trimmedTitle}</title> : null}
      {children}
    </svg>
  );
}

/** Minimal 2-tier rantang silhouette for the weekly menu navigation item. */
export function IconMenu(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M6.5 18H5.2C4.54 18 4 17.46 4 16.8V9.4C4 5.5 7.4 2.8 12 2.8C16.6 2.8 20 5.5 20 9.4V16.8C20 17.46 19.46 18 18.8 18H17.5" />
      <path d="M12 5.6V7" />
      <path d="M6.5 10.2C6.5 8 8.7 7 12 7C15.3 7 17.5 8 17.5 10.2" />
      <path d="M6.5 10.2H17.5V18.2C17.5 19.5 16.5 20.5 15.2 20.5H8.8C7.5 20.5 6.5 19.5 6.5 18.2V10.2Z" />
      <path d="M6.5 15.2H17.5" />
    </IconBase>
  );
}

/** Shopping cart for the market shopping list. */
export function IconCart(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M3 4.5H5.2L7.3 14.3C7.5 15.2 8.3 15.8 9.2 15.8H17.6C18.5 15.8 19.3 15.2 19.5 14.3L21 8H6" />
      <circle cx="9.5" cy="19.5" r="1.5" />
      <circle cx="17.5" cy="19.5" r="1.5" />
    </IconBase>
  );
}

/** Wajan / skillet with rising aroma wisps for "Masak apa sekarang?". */
export function IconPan(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M3 13.5H15.5C15.5 17.2 12.8 19.5 9.25 19.5C5.7 19.5 3 17.2 3 13.5Z" />
      <path d="M15.5 13.5L21 11.2" />
      <path d="M7.2 9.5C7.2 8.3 8.2 7.8 8.2 6.6C8.2 5.9 7.8 5.4 7.4 5" />
      <path d="M11.2 9.5C11.2 8.3 12.2 7.8 12.2 6.6C12.2 5.9 11.8 5.4 11.4 5" />
    </IconBase>
  );
}

/** Open recipe book. */
export function IconBook(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M12 6.5C10.2 5 7.2 4.5 4 5.2C3.45 5.32 3 5.8 3 6.38V17.8C3 18.45 3.6 18.92 4.24 18.78C7.3 18.1 10.2 18.6 12 20" />
      <path d="M12 6.5C13.8 5 16.8 4.5 20 5.2C20.55 5.32 21 5.8 21 6.38V17.8C21 18.45 20.4 18.92 19.76 18.78C16.7 18.1 13.8 18.6 12 20" />
      <path d="M12 6.5V20" />
    </IconBase>
  );
}

/** Horizontal ellipsis for overflow / "Lainnya" navigation. */
export function IconMore(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

/** Rounded 8-tooth gear for household settings. */
export function IconSettings(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M9.5 6L10.7 3.2H13.3L14.5 6L17.3 4.9L19.1 6.7L18 9.5L20.8 10.7V13.3L18 14.5L19.1 17.3L17.3 19.1L14.5 18L13.3 20.8H10.7L9.5 18L6.7 19.1L4.9 17.3L6 14.5L3.2 13.3V10.7L6 9.5L4.9 6.7L6.7 4.9L9.5 6Z" />
    </IconBase>
  );
}

/** Folder for data management ("Kelola data"). */
export function IconFolder(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M3.5 7C3.5 5.9 4.4 5 5.5 5H9.4C9.95 5 10.47 5.26 10.8 5.7L12 7.3H18.5C19.6 7.3 20.5 8.2 20.5 9.3V17.5C20.5 18.6 19.6 19.5 18.5 19.5H5.5C4.4 19.5 3.5 18.6 3.5 17.5V7Z" />
    </IconBase>
  );
}

/** Opposite arrows for swapping a dish ("Tukar"). */
export function IconSwap(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M4.5 8.2H19.5" />
      <path d="M16.2 5L19.5 8.2L16.2 11.4" />
      <path d="M19.5 15.8H4.5" />
      <path d="M7.8 12.6L4.5 15.8L7.8 19" />
    </IconBase>
  );
}

/** Closed padlock for locking a dish in the weekly plan ("Kunci"). */
export function IconLock(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.2 10.5V7.5C8.2 5.4 9.9 3.7 12 3.7C14.1 3.7 15.8 5.4 15.8 7.5V10.5" />
      <path d="M12 14.5V16.5" />
    </IconBase>
  );
}

/** Open padlock paired with `IconLock`. */
export function IconUnlock(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.2 10.5V7.5C8.2 5.4 9.9 3.7 12 3.7C13.7 3.7 15.1 4.8 15.6 6.3" />
      <path d="M12 14.5V16.5" />
    </IconBase>
  );
}

/** Kitchen stopwatch for prep/cook duration and cook-mode countdowns. */
export function IconTimer(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M9.5 3.5H14.5" />
      <path d="M12 3.5V6.5" />
      <path d="M17.5 8L19 6.5" />
      <path d="M12 13.5V9.8" />
      <path d="M12 13.5L14.8 15" />
    </IconBase>
  );
}

/** Outlined 5-point star for recipe ratings. */
export function IconStar(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M12 3.6L14.55 8.75L20.2 9.58L16.1 13.58L17.07 19.2L12 16.55L6.93 19.2L7.9 13.58L3.8 9.58L9.45 8.75L12 3.6Z" />
    </IconBase>
  );
}

/** Filled 5-point star matching `IconStar` proportions. */
export function IconStarFilled(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path
        d="M12 3.6L14.55 8.75L20.2 9.58L16.1 13.58L17.07 19.2L12 16.55L6.93 19.2L7.9 13.58L3.8 9.58L9.45 8.75L12 3.6Z"
        fill="currentColor"
      />
    </IconBase>
  );
}

/** Heart for favourite recipes. */
export function IconHeart(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M12 19.8C12 19.8 4.2 14.8 4.2 9.3C4.2 6.7 6.2 4.8 8.6 4.8C10.1 4.8 11.4 5.6 12 6.8C12.6 5.6 13.9 4.8 15.4 4.8C17.8 4.8 19.8 6.7 19.8 9.3C19.8 14.8 12 19.8 12 19.8Z" />
    </IconBase>
  );
}

/** Checkmark for completed shopping rows, chips, and confirmations. */
export function IconCheck(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M4.8 12.6L9.6 17.4L19.2 6.8" />
    </IconBase>
  );
}

/** Plus sign for steppers and add actions. */
export function IconPlus(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M12 5V19" />
      <path d="M5 12H19" />
    </IconBase>
  );
}

/** Minus sign for steppers and decrease actions. */
export function IconMinus(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M5 12H19" />
    </IconBase>
  );
}

/** Left arrow for back navigation. */
export function IconBack(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M19 12H5" />
      <path d="M11 6L5 12L11 18" />
    </IconBase>
  );
}

/** Cross for dismiss and clear buttons. */
export function IconClose(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M6 6L18 18" />
      <path d="M18 6L6 18" />
    </IconBase>
  );
}

/** Magnifying glass for recipe and ingredient search. */
export function IconSearch(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="M15.6 15.6L20 20" />
    </IconBase>
  );
}

/** Overlapping pages for copy-to-clipboard actions. */
export function IconCopy(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2" />
      <path d="M15.5 8.5V6.2C15.5 5 14.5 4 13.3 4H6.2C5 4 4 5 4 6.2V13.3C4 14.5 5 15.5 6.2 15.5H8.5" />
    </IconBase>
  );
}

/** Simple rounded chat bubble (non-trademark) for sharing shopping lists via WhatsApp. */
export function IconWhatsapp(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M12 4C7.3 4 3.5 7.3 3.5 11.4C3.5 13.3 4.3 15 5.6 16.3L4.4 20L8.5 18.5C9.6 18.8 10.8 19 12 19C16.7 19 20.5 15.7 20.5 11.5C20.5 7.3 16.7 4 12 4Z" />
      <path d="M8.5 10.5H15.5" />
      <path d="M8.5 13.5H13" />
    </IconBase>
  );
}

/** Kitchen flame for calories, heat, or active stove cooking. */
export function IconFlame(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M12.2 3.2C12.2 3.2 17.8 7.5 17.8 13.2C17.8 17 15.2 20 12 20C8.8 20 6.2 17 6.2 13.2C6.2 11 7.2 9.1 8.5 7.8C8.5 9.3 9.4 10.3 10.3 10.5C9.9 7.8 11 5 12.2 3.2Z" />
      <path d="M12 17C10.7 17 9.8 16 9.8 14.6C9.8 13.4 10.8 12.3 12 11.2C13.2 12.3 14.2 13.4 14.2 14.6C14.2 16 13.3 17 12 17Z" />
    </IconBase>
  );
}

/** Warm, non-clinical smiling toddler face for "versi si kecil" badges. */
export function IconBaby(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12.5" r="7.5" />
      <path d="M12 5C12 3.6 13.2 2.8 14.2 3.4C14.9 3.8 14.7 4.9 13.7 5.2" />
      <circle cx="9.4" cy="11.8" r="0.95" fill="currentColor" stroke="none" />
      <circle cx="14.6" cy="11.8" r="0.95" fill="currentColor" stroke="none" />
      <path d="M9.5 15.2C10.3 16.2 11.1 16.6 12 16.6C12.9 16.6 13.7 16.2 14.5 15.2" />
    </IconBase>
  );
}

/** Rounded warning triangle for toddler cautions, over-budget, and stale prices. */
export function IconWarning(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M10.55 4.45L3.35 17.35C2.75 18.45 3.55 19.8 4.8 19.8H19.2C20.45 19.8 21.25 18.45 20.65 17.35L13.45 4.45C12.82 3.35 11.18 3.35 10.55 4.45Z" />
      <path d="M12 9.5V13.5" />
      <circle cx="12" cy="16.4" r="0.95" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

/** Puffy chef toque for cook mode and kitchen tips. */
export function IconChef(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M6.5 15V13.3C4.8 12.8 3.8 11.3 3.8 9.6C3.8 7.6 5.4 6 7.4 6C7.8 6 8.2 6.08 8.55 6.2C9.2 4.6 10.5 3.6 12 3.6C13.5 3.6 14.8 4.6 15.45 6.2C15.8 6.08 16.2 6 16.6 6C18.6 6 20.2 7.6 20.2 9.6C20.2 11.3 19.2 12.8 17.5 13.3V15" />
      <rect x="6.5" y="15" width="11" height="4.5" rx="1.4" />
    </IconBase>
  );
}

/** Fresh Nusantara herb leaf for vegetable dishes and healthy/diet tags. */
export function IconLeaf(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M19.5 4.5C13.5 4.5 6.8 7.2 5.8 13.8C5.5 15.8 6.2 17.4 7.5 18.2C14.2 18.8 19.5 13.2 19.5 4.5Z" />
      <path d="M4.5 19.5C7.2 16.8 10.5 13.5 14.5 10.2" />
    </IconBase>
  );
}

/** Scalloped market stall / shopfront for store groupings. */
export function IconStore(props: IconProps): JSX.Element {
  return (
    <IconBase {...props}>
      <path d="M3.8 9.5L5.3 4.8C5.5 4.2 6.1 3.8 6.7 3.8H17.3C17.9 3.8 18.5 4.2 18.7 4.8L20.2 9.5" />
      <path d="M3.8 9.5C3.8 11.2 5.1 12.2 6.6 12.2C8.1 12.2 9.3 11.2 9.3 9.5C9.3 11.2 10.5 12.2 12 12.2C13.5 12.2 14.7 11.2 14.7 9.5C14.7 11.2 15.9 12.2 17.4 12.2C18.9 12.2 20.2 11.2 20.2 9.5" />
      <path d="M5.2 12V19C5.2 19.6 5.7 20 6.3 20H17.7C18.3 20 18.8 19.6 18.8 19V12" />
      <path d="M10 20V15.8C10 15.1 10.5 14.6 11.2 14.6H12.8C13.5 14.6 14 15.1 14 15.8V20" />
    </IconBase>
  );
}

const CATEGORY_PATHS: Record<IngredientCategory, ReactNode> = {
  /** Fresh produce: plump carrot with leafy greens. */
  sayur: (
    <>
      <path d="M4.5 19.5L8.2 10.4C9.1 8.4 11.6 7.8 13.4 9.2L14.8 10.6C16.2 12.4 15.6 14.9 13.6 15.8L4.5 19.5Z" />
      <path d="M8.6 13.5L10.4 15.3" />
      <path d="M10.8 11.3L12.1 12.6" />
      <path d="M14.2 9.8L19.2 4.8" />
      <path d="M14.2 9.8C14.2 7.5 15.4 5.8 17 4.8" />
      <path d="M14.2 9.8C16.5 9.8 18.2 8.6 19.2 7" />
    </>
  ),
  /** Protein: simple swimming fish silhouette. */
  protein: (
    <>
      <path d="M3.5 12C6 8 10.2 6.8 14.2 8.4C15.4 8.9 16.3 9.7 17.1 10.6L20.2 7.8V16.2L17.1 13.4C16.3 14.3 15.4 15.1 14.2 15.6C10.2 17.2 6 16 3.5 12Z" />
      <circle cx="7.5" cy="11.4" r="0.95" fill="currentColor" stroke="none" />
      <path d="M10.5 9.5C11.4 10.8 11.4 13.2 10.5 14.5" />
    </>
  ),
  /** Kitchen spices & aromatics: cobek and ulekan (mortar and pestle). */
  bumbu: (
    <>
      <path d="M3.8 12.5H20.2C19.8 16.4 17 19 13.8 19.5H10.2C7 19 4.2 16.4 3.8 12.5Z" />
      <path d="M12.6 12.5L16.6 6.2C17.2 5.3 18.3 5.1 19.1 5.7C19.9 6.3 20 7.4 19.4 8.2L16.2 12.5" />
    </>
  ),
  /** Pantry staples: Indonesian rice stalk (padi). */
  pokok: (
    <>
      <path d="M12 20.5V7.5" />
      <path d="M12 3.5C13.5 5 13.5 6.8 12 8C10.5 6.8 10.5 5 12 3.5Z" />
      <path d="M12 10.8C9.4 10.8 7.4 9.2 7.4 7C9.6 7 11.3 8.5 12 10.8Z" />
      <path d="M12 10.8C14.6 10.8 16.6 9.2 16.6 7C14.4 7 12.7 8.5 12 10.8Z" />
      <path d="M12 16C9.2 16 7 14.3 7 12.2C9.5 12.2 11.3 13.6 12 16Z" />
      <path d="M12 16C14.8 16 17 14.3 17 12.2C14.5 12.2 12.7 13.6 12 16Z" />
    </>
  ),
  /** Chilled / fridge items: two-door refrigerator. */
  kulkas: (
    <>
      <rect x="5.5" y="3.2" width="13" height="17.6" rx="2.2" />
      <path d="M5.5 9.8H18.5" />
      <path d="M8.8 6V7.6" />
      <path d="M8.8 12.4V15.6" />
    </>
  ),
};

/** Category icon for pantry tabs and shopping-list section headers. */
export function IconCategory({
  category,
  ...props
}: IconCategoryProps): JSX.Element {
  return <IconBase {...props}>{CATEGORY_PATHS[category]}</IconBase>;
}
