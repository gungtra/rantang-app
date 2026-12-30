import { sql } from "drizzle-orm";
import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import {
  DEFAULT_GROUP_NAMES,
  DEFAULT_MEAL_TIMES,
  DEFAULT_TODDLER_RULES,
  type EaterGroup,
  type MealLogStatus,
  type MealSlot,
  type ToddlerRules,
} from "@/lib/constants";
import type {
  Allergen,
  RecipeRole,
  AnimalKind,
  BaseUnit,
  CookMethod,
  CookStyle,
  DietPattern,
  Equipment,
  IngredientCategory,
  MainProtein,
  MealType,
  StoreKind,
  ToddlerStatus,
} from "@/lib/constants";

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
};

/** Single shared household (id = 1). Holds everything chosen during onboarding. */
export const household = sqliteTable("household", {
  id: integer("id").primaryKey(),
  adults: integer("adults").notNull().default(2),
  children: integer("children").notNull().default(0),
  /** One entry per toddler, age in months. */
  toddlerAges: text("toddler_ages", { mode: "json" }).$type<number[]>().notNull().default(sql`'[]'`),
  equipment: text("equipment", { mode: "json" }).$type<Equipment[]>().notNull().default(sql`'["kompor","rice_cooker","wajan"]'`),
  diet: text("diet").$type<DietPattern>().notNull().default("bebas"),
  allergens: text("allergens", { mode: "json" }).$type<Allergen[]>().notNull().default(sql`'[]'`),
  /** Disliked ingredient ids. */
  dislikes: text("dislikes", { mode: "json" }).$type<number[]>().notNull().default(sql`'[]'`),
  /** Free-text dislikes (matched against ingredient and recipe names). */
  dislikeTerms: text("dislike_terms", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  /** Display names of the eater groups ("Si kecil", "Kami berdua"). */
  groupNames: text("group_names", { mode: "json" })
    .$type<Record<EaterGroup, string>>()
    .notNull()
    .default(sql.raw(`'${JSON.stringify(DEFAULT_GROUP_NAMES)}'`)),
  /** Meal times per slot, "HH:MM" (WITA). */
  mealTimes: text("meal_times", { mode: "json" })
    .$type<Record<MealSlot, string>>()
    .notNull()
    .default(sql.raw(`'${JSON.stringify(DEFAULT_MEAL_TIMES)}'`)),
  toddlerRules: text("toddler_rules", { mode: "json" })
    .$type<ToddlerRules>()
    .notNull()
    .default(sql.raw(`'${JSON.stringify(DEFAULT_TODDLER_RULES)}'`)),
  /** Seed data version applied to this database (see src/db/seed/sync.ts). */
  seedVersion: integer("seed_version").notNull().default(1),
  onboardingDone: integer("onboarding_done", { mode: "boolean" }).notNull().default(false),
  onboardingStep: integer("onboarding_step").notNull().default(0),
  ...timestamps,
});

export const store = sqliteTable("store", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: text("kind").$type<StoreKind>().notNull().default("lainnya"),
  /** Selected by the household as a place they shop. */
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(false),
  isCustom: integer("is_custom", { mode: "boolean" }).notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(100),
  ...timestamps,
});

export const ingredient = sqliteTable("ingredient", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").$type<IngredientCategory>().notNull(),
  baseUnit: text("base_unit").$type<BaseUnit>().notNull(),
  /** Friendly kitchen unit, e.g. "siung" = 5 g, "ikat" = 250 g, "butir" = 1 pcs. */
  altUnit: text("alt_unit"),
  altUnitSize: real("alt_unit_size"),
  allergens: text("allergens", { mode: "json" }).$type<Allergen[]>().notNull().default(sql`'[]'`),
  animal: text("animal").$type<AnimalKind | null>(),
  /** Adds sugar (gula, kecap manis, SKM): used for the "rendah gula" diet. */
  sugary: integer("sugary", { mode: "boolean" }).notNull().default(false),
  /** Makes a dish spicy (cabai, sambal). */
  spicy: integer("spicy", { mode: "boolean" }).notNull().default(false),
  /** Flavour enhancer (MSG, kaldu bubuk/penyedap). */
  msg: integer("msg", { mode: "boolean" }).notNull().default(false),
  /** Adds salt (garam, kecap, saus tiram, terasi). */
  salty: integer("salty", { mode: "boolean" }).notNull().default(false),
  /** Cheap staples that are almost always at home (garam, minyak...). Low weight in scoring. */
  staple: integer("staple", { mode: "boolean" }).notNull().default(false),
  /** Spoils quickly (daun, sayur hijau): reuse within the week matters more. */
  perishable: integer("perishable", { mode: "boolean" }).notNull().default(false),
  /** Warning shown when served whole to a toddler. */
  chokingHazard: text("choking_hazard"),
  icon: text("icon"),
  ...timestamps,
});

export const ingredientPackage = sqliteTable(
  "ingredient_package",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    ingredientId: integer("ingredient_id")
      .notNull()
      .references(() => ingredient.id, { onDelete: "cascade" }),
    storeId: integer("store_id")
      .notNull()
      .references(() => store.id, { onDelete: "cascade" }),
    /** What is actually bought, e.g. "1 ikat", "1/2 kg", "1 papan". */
    label: text("label").notNull(),
    /** Package size in the ingredient's base unit. */
    size: real("size").notNull(),
    /** Price in Rupiah. */
    price: integer("price").notNull(),
    /** True for seeded estimates until the user edits the price. */
    isEstimate: integer("is_estimate", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (t) => [
    index("package_ingredient_idx").on(t.ingredientId),
    uniqueIndex("package_unique_idx").on(t.ingredientId, t.storeId, t.label),
  ],
);

export type RecipeStep = { text: string; minutes?: number | null };

export const recipe = sqliteTable("recipe", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  prepMinutes: integer("prep_minutes").notNull().default(10),
  cookMinutes: integer("cook_minutes").notNull().default(20),
  equipment: text("equipment", { mode: "json" }).$type<Equipment[]>().notNull().default(sql`'["kompor"]'`),
  styles: text("styles", { mode: "json" }).$type<CookStyle[]>().notNull().default(sql`'[]'`),
  mealTypes: text("meal_types", { mode: "json" }).$type<MealType[]>().notNull().default(sql`'["siang","malam"]'`),
  /** Per portion, estimates. */
  calories: integer("calories").notNull().default(0),
  protein: real("protein").notNull().default(0),
  carbs: real("carbs").notNull().default(0),
  fat: real("fat").notNull().default(0),
  baseServings: integer("base_servings").notNull().default(4),
  /** lauk (protein dish), sayur (vegetable dish) or lengkap (complete one-dish meal). */
  role: text("role").$type<RecipeRole>().notNull().default("lauk"),
  toddler: text("toddler").$type<ToddlerStatus>().notNull().default("sesuaikan"),
  toddlerNotes: text("toddler_notes", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
  /** 1-based step that sets the toddler's portion aside; chili, MSG, salt or sugar go in at or after it. */
  toddlerSplitStep: integer("toddler_split_step"),
  steps: text("steps", { mode: "json" }).$type<RecipeStep[]>().notNull().default(sql`'[]'`),
  mainProtein: text("main_protein").$type<MainProtein>().notNull().default("campur"),
  cookMethod: text("cook_method").$type<CookMethod>().notNull().default("tumis"),
  /** Keeps well for a second meal (cook once, eat twice). */
  leftoverFriendly: integer("leftover_friendly", { mode: "boolean" }).notNull().default(false),
  /** Eaten with steamed rice: the planner adds rice to the needs. */
  servedWithRice: integer("served_with_rice", { mode: "boolean" }).notNull().default(true),
  illustration: text("illustration"),
  isFavorite: integer("is_favorite", { mode: "boolean" }).notNull().default(false),
  isCustom: integer("is_custom", { mode: "boolean" }).notNull().default(false),
  /** Where a saved recipe came from (shown as a link only, never fetched). */
  sourceUrl: text("source_url"),
  /** The household's own photo: a file name in the photo folder next to the database. */
  photo: text("photo"),
  /** On the "Mau dicoba" list since this moment (null: not on the list). */
  wantToTryAt: integer("want_to_try_at", { mode: "timestamp_ms" }),
  ...timestamps,
});

export const recipeIngredient = sqliteTable(
  "recipe_ingredient",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    recipeId: integer("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    ingredientId: integer("ingredient_id")
      .notNull()
      .references(() => ingredient.id, { onDelete: "restrict" }),
    /** Amount for recipe.baseServings, in the ingredient's base unit. */
    quantity: real("quantity").notNull(),
    /** Display unit chosen by the recipe author ("siung", "sdm", "g"). Informational. */
    unit: text("unit"),
    /** Preparation note, e.g. "iris tipis". */
    note: text("note"),
    optional: integer("optional", { mode: "boolean" }).notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("recipe_ingredient_recipe_idx").on(t.recipeId)],
);

export const pantryItem = sqliteTable("pantry_item", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ingredientId: integer("ingredient_id")
    .notNull()
    .unique()
    .references(() => ingredient.id, { onDelete: "cascade" }),
  /** In base units. null = "ada" (amount unknown). */
  quantity: real("quantity"),
  /** Last time someone said this is still in the kitchen. */
  lastConfirmedAt: integer("last_confirmed_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  /** Kept in the freezer: asks "masih ada?" only after FROZEN_STALE_DAYS. */
  frozen: integer("frozen", { mode: "boolean" }).notNull().default(false),
  ...timestamps,
});

export const shoppingListItem = sqliteTable(
  "shopping_list_item",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    ingredientId: integer("ingredient_id").references(() => ingredient.id, { onDelete: "set null" }),
    storeId: integer("store_id").references(() => store.id, { onDelete: "set null" }),
    packageId: integer("package_id").references(() => ingredientPackage.id, { onDelete: "set null" }),
    /** e.g. "1 ikat" */
    packageLabel: text("package_label"),
    packCount: integer("pack_count").notNull().default(1),
    packSize: real("pack_size"),
    price: integer("price").notNull().default(0),
    /** Not sold at any of the household's selected stores; priced from another store. */
    fromOtherStore: integer("from_other_store", { mode: "boolean" }).notNull().default(false),
    /** Manually added item (free text). */
    manualName: text("manual_name"),
    checked: integer("checked", { mode: "boolean" }).notNull().default(false),
    checkedAt: integer("checked_at", { mode: "timestamp_ms" }),
    createdAt: timestamps.createdAt,
  },
);

export const cookLog = sqliteTable(
  "cook_log",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    recipeId: integer("recipe_id")
      .notNull()
      .references(() => recipe.id, { onDelete: "cascade" }),
    /** 1..5, or null when cooked without rating. */
    rating: integer("rating"),
    note: text("note"),
    cookedAt: integer("cooked_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (t) => [index("cook_log_recipe_idx").on(t.recipeId)],
);

/** How one meal slot of one eater group was resolved on a date. */
export const mealLog = sqliteTable(
  "meal_log",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    /** YYYY-MM-DD (WITA). */
    date: text("date").notNull(),
    eaterGroup: text("eater_group").$type<EaterGroup>().notNull(),
    slot: text("slot").$type<MealSlot>().notNull(),
    status: text("status").$type<MealLogStatus>().notNull(),
    recipeId: integer("recipe_id").references(() => recipe.id, { onDelete: "set null" }),
    /** What was bought, or a note ("Puding susu"). */
    label: text("label"),
    ...timestamps,
  },
  (t) => [uniqueIndex("meal_log_slot_idx").on(t.date, t.eaterGroup, t.slot)],
);

export type Household = typeof household.$inferSelect;
export type Store = typeof store.$inferSelect;
export type Ingredient = typeof ingredient.$inferSelect;
export type IngredientPackage = typeof ingredientPackage.$inferSelect;
export type Recipe = typeof recipe.$inferSelect;
export type RecipeIngredient = typeof recipeIngredient.$inferSelect;
export type PantryItem = typeof pantryItem.$inferSelect;
export type ShoppingListItem = typeof shoppingListItem.$inferSelect;
export type CookLog = typeof cookLog.$inferSelect;
export type MealLog = typeof mealLog.$inferSelect;
