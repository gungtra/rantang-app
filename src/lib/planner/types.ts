import type {
  Allergen,
  RecipeRole,
  AnimalKind,
  CookMethod,
  CookStyle,
  DietPattern,
  Equipment,
  IngredientCategory,
  MainProtein,
  MealType,
  ToddlerStatus,
} from "@/lib/constants";

/** Plain data the planner works on. Kept independent from the database layer. */

export interface PIngredient {
  id: number;
  name: string;
  category: IngredientCategory;
  allergens: Allergen[];
  animal: AnimalKind | null;
  sugary: boolean;
  spicy: boolean;
  /** Flavour enhancer (MSG, kaldu bubuk). */
  msg: boolean;
  /** Adds salt (garam, kecap, saus tiram, terasi). */
  salty: boolean;
  staple: boolean;
  perishable: boolean;
  chokingHazard: string | null;
}

export interface PPackage {
  id: number;
  ingredientId: number;
  storeId: number;
  label: string;
  /** In the ingredient's base unit. */
  size: number;
  price: number;
}

export interface PRecipeIngredient {
  ingredientId: number;
  /** For recipe.baseServings, base unit. */
  quantity: number;
  optional: boolean;
}

export interface PRecipe {
  id: number;
  name: string;
  prepMinutes: number;
  cookMinutes: number;
  equipment: Equipment[];
  styles: CookStyle[];
  mealTypes: MealType[];
  calories: number;
  protein: number;
  baseServings: number;
  role: RecipeRole;
  toddler: ToddlerStatus;
  toddlerNotes: string[];
  /** 1-based step at which the toddler's portion is set aside (chili/MSG come after). */
  toddlerSplitStep: number | null;
  mainProtein: MainProtein;
  cookMethod: CookMethod;
  leftoverFriendly: boolean;
  servedWithRice: boolean;
  ingredients: PRecipeIngredient[];
}

export interface PHousehold {
  adults: number;
  children: number;
  toddlerAges: number[];
  equipment: Equipment[];
  diet: DietPattern;
  allergens: Allergen[];
  dislikes: number[];
  dislikeTerms: string[];
}

