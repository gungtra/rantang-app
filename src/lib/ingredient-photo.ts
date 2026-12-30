import { AI_INGREDIENT_IMAGES } from "@/db/seed/ai-images";
import { INGREDIENT_PHOTOS } from "@/db/seed/ingredient-photos";
import type { CuratedPhoto } from "@/db/seed/recipe-photos";

/**
 * The photo of a built-in ingredient (curated, else an AI image), or undefined: the ingredient's line icon is
 * shown instead.
 */
export function ingredientPhotoSrc(
  slug: string,
  curated: Record<string, CuratedPhoto> = INGREDIENT_PHOTOS,
  ai: Record<string, string> = AI_INGREDIENT_IMAGES,
): string | undefined {
  const file = curated[slug]?.file ?? ai[slug];
  return file ? `/ingredients/${file}` : undefined;
}
