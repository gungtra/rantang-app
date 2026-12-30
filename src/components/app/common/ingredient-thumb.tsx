import { IngredientIcon } from "@/components/ui/ingredient-icon";
import type { IngredientCategory } from "@/lib/constants";
import { ingredientPhotoSrc } from "@/lib/ingredient-photo";

/** Round "plates" with a paper rim and a soft contact shadow (Meja Keluarga). */
const SIZES = {
  /** Kitchen picker tiles. */
  tile: { box: "size-14 rounded-full border-[3px] border-surface shadow-[0_4px_10px_-3px_rgb(58_36_20/0.22)]", icon: 30 },
  /** List rows (Isi dapur, Kelola bahan). */
  row: { box: "size-10 rounded-full border-[2.5px] border-surface shadow-[0_3px_8px_-2px_rgb(58_36_20/0.2)]", icon: 22 },
  /** Inline next to a name. */
  inline: { box: "size-7 rounded-full border-2 border-surface shadow-[0_2px_5px_rgb(58_36_20/0.16)]", icon: 16 },
} as const;

/**
 * An ingredient's curated photo, or its line icon when it has none (ingredients the family added).
 * Decorative: the ingredient's name is always written next to it.
 */
export function IngredientThumb({ slug, icon, category, size = "row", className = "" }: { slug: string; icon: string | null; category: IngredientCategory; size?: keyof typeof SIZES; className?: string }) {
  const src = ingredientPhotoSrc(slug);
  const s = SIZES[size];
  if (!src) {
    return (
      <span aria-hidden className={`inline-flex shrink-0 items-center justify-center bg-surface-muted text-ink-muted ${s.box} ${className}`}>
        <IngredientIcon slug={slug} icon={icon} category={category} size={s.icon} />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local/offline photos avoid the next/image optimizer
    <img src={src} alt="" aria-hidden loading="lazy" decoding="async" className={`shrink-0 bg-surface-sunken object-cover ${s.box} ${className}`} />
  );
}
