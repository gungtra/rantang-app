import type { RecipeMediaPhoto } from "@/components/ui/recipe-media";
import { AI_IMAGE_LABEL, AI_RECIPE_IMAGES } from "@/db/seed/ai-images";
import { RECIPE_PHOTOS, type CuratedPhoto } from "@/db/seed/recipe-photos";

/**
 * The photo to show for a recipe: the household's own photo first, then the curated photo
 * for built-in recipes, then an AI image (labelled as one). Undefined means the dish illustration.
 */
export function recipePhoto(
  r: { slug: string; name: string; photo: string | null },
  curated: Record<string, CuratedPhoto> = RECIPE_PHOTOS,
  ai: Record<string, string> = AI_RECIPE_IMAGES,
): RecipeMediaPhoto | undefined {
  if (r.photo) return { src: `/foto/${r.photo}`, alt: r.name };
  const c = curated[r.slug];
  if (c) return { src: `/recipes/${c.file}`, alt: r.name, credit: { author: c.author, licence: c.licence, sourceUrl: c.sourceUrl } };
  const file = ai[r.slug];
  if (file) return { src: `/recipes/${file}`, alt: r.name, credit: { author: "", licence: "", label: AI_IMAGE_LABEL } };
  return undefined;
}
