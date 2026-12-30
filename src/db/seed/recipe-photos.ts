// This repository ships without photos: dishes show an illustration, ingredients a line icon.
// To add your own, put a file in public/recipes/ and add an entry here (recipe slug -> file and credit).

export interface CuratedPhoto {
  /** File name in public/recipes/ (or public/ingredients/ for ingredient photos). */
  file: string;
  author: string;
  licence: string;
  /** The photo's page at its source. */
  sourceUrl: string;
}

export const RECIPE_PHOTOS: Record<string, CuratedPhoto> = {};
