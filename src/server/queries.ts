import "server-only";
import { asc, desc, eq, gte, isNotNull, sql } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "@/db/client";
import * as s from "@/db/schema";
import { COMMON_DISLIKES, EXTRA_DISLIKE_TERMS } from "@/db/seed/ingredients";
import { PRICE_STALE_DAYS, type EaterGroup, type MealLogStatus, type MealSlot, type ToddlerStatus } from "@/lib/constants";
import { groupsFor } from "@/lib/day";
import { isStale } from "@/lib/kitchen";
import { minutesOfDay, todayISO } from "@/lib/time";
import {
  chokingWarnings,
  dietTags,
  indexIngredients,
  isSpicy,
  servingsPerMeal,
} from "@/lib/planner";
import { toddlerFit, toddlerNote, toddlerStatusOf } from "@/lib/toddler";
import type { Audience } from "@/lib/home";
import { recentBeliLabels } from "./day-service";
import { loadHomeMenu } from "./home-service";
import { missingForRecipe } from "./shopping-service";
import { getHouseholdRow, loadIngredients, loadRecipes } from "./planner-data";

/**
 * Read-side queries for server components. Each awaits `connection()` first: the SQLite
 * driver is synchronous and would otherwise be prerendered at build time.
 */

async function db() {
  await connection();
  return getDb();
}

/** Current time, read at request time. */
export async function getNow(): Promise<number> {
  await connection();
  return Date.now();
}

export async function getHousehold() {
  return getHouseholdRow(await db());
}

export async function getStores() {
  return (await db()).select().from(s.store).orderBy(asc(s.store.sortOrder), asc(s.store.id)).all();
}

export async function getIngredients() {
  return (await db()).select().from(s.ingredient).orderBy(asc(s.ingredient.name)).all();
}

export async function getOnboardingData() {
  const d = await db();
  return {
    household: getHouseholdRow(d),
    stores: d.select().from(s.store).orderBy(asc(s.store.sortOrder), asc(s.store.id)).all(),
    ingredients: d.select().from(s.ingredient).orderBy(asc(s.ingredient.name)).all(),
    pantry: d.select().from(s.pantryItem).all(),
    commonDislikes: COMMON_DISLIKES,
    extraDislikeTerms: EXTRA_DISLIKE_TERMS,
  };
}

/** Facts derived from a recipe's ingredients and the family's toddler rules (status, warnings, diets). */
function recipeFacts(d: Awaited<ReturnType<typeof db>>) {
  const rules = getHouseholdRow(d).toddlerRules;
  const recipes = loadRecipes(d);
  const ingredients = loadIngredients(d);
  const idx = indexIngredients(ingredients);
  const byId = new Map(recipes.map((r) => [r.id, r]));
  return (id: number) => {
    const r = byId.get(id);
    if (!r) return null;
    const fit = toddlerFit(r, idx, rules);
    return {
      toddler: toddlerStatusOf(fit),
      toddlerAdvice: toddlerNote(fit, rules),
      /** Step at which this family sets the toddler's portion aside (null when not needed or unknown). */
      toddlerSetAsideStep: fit.kind === "sisihkan" ? fit.step : null,
      spicy: isSpicy(r, idx),
      choking: chokingWarnings(r, idx),
      diets: dietTags(r, idx),
    };
  };
}

export type TodayLogEntry = {
  eaterGroup: EaterGroup;
  slot: MealSlot;
  status: MealLogStatus;
  label: string | null;
  recipe: { id: number; slug: string; name: string; illustration: string | null; photo: string | null } | null;
};

/** Everything "Hari ini" needs: today's slots per eater group and what was logged. */
export async function getToday() {
  const d = await db();
  const household = getHouseholdRow(d);
  const now = new Date();
  const date = todayISO(now);
  const log: TodayLogEntry[] = d
    .select({ log: s.mealLog, recipe: { id: s.recipe.id, slug: s.recipe.slug, name: s.recipe.name, illustration: s.recipe.illustration, photo: s.recipe.photo } })
    .from(s.mealLog)
    .leftJoin(s.recipe, eq(s.recipe.id, s.mealLog.recipeId))
    .where(eq(s.mealLog.date, date))
    .all()
    .map(({ log, recipe }) => ({ eaterGroup: log.eaterGroup, slot: log.slot, status: log.status, label: log.label, recipe: recipe?.id ? recipe : null }));
  const recipes = d.select({ id: s.recipe.id, name: s.recipe.name, illustration: s.recipe.illustration }).from(s.recipe).orderBy(asc(s.recipe.name)).all();
  const since = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const recentIds = [
    ...new Set(
      d
        .select({ id: s.cookLog.recipeId })
        .from(s.cookLog)
        .where(gte(s.cookLog.cookedAt, since))
        .orderBy(desc(s.cookLog.cookedAt))
        .all()
        .map((r) => r.id),
    ),
  ];
  const byId = new Map(recipes.map((r) => [r.id, r]));
  return {
    household,
    date,
    recipes,
    recentCooked: recentIds.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : [])),
    nowMinutes: minutesOfDay(now),
    groups: groupsFor(household),
    groupNames: household.groupNames,
    mealTimes: household.mealTimes,
    log,
    beliLabels: recentBeliLabels(d),
    /** What was bought before for the toddler's snacks (Masak apa's "Atau beli"). */
    toddlerSnackLabels: recentBeliLabels(d, 6, "kecil-snack"),
  };
}

/** The suggestions on Hari ini, per meal and audience. */
export async function getHomeMenu(audiences: Audience[], plannedIds: number[]) {
  const d = await db();
  const now = new Date();
  return loadHomeMenu(d, { audiences, plannedIds, today: todayISO(now), now });
}

export type KitchenItem = {
  ingredientId: number;
  slug: string;
  name: string;
  icon: string | null;
  category: s.Ingredient["category"];
  quantity: number | null;
  baseUnit: s.Ingredient["baseUnit"];
  altUnit: string | null;
  altUnitSize: number | null;
  lastConfirmedAt: number;
  /** Whole days since someone last confirmed it. */
  daysSinceCheck: number;
  /** In the freezer (keeps for FROZEN_STALE_DAYS). */
  frozen: boolean;
  stale: boolean;
};

/** The kitchen memory with "masih ada?" flags. Staples are assumed present and left out. */
export async function getKitchen(): Promise<KitchenItem[]> {
  const d = await db();
  const now = new Date();
  return d
    .select({ p: s.pantryItem, ing: s.ingredient })
    .from(s.pantryItem)
    .innerJoin(s.ingredient, eq(s.ingredient.id, s.pantryItem.ingredientId))
    .where(eq(s.ingredient.staple, false))
    .orderBy(asc(s.ingredient.name))
    .all()
    .map(({ p, ing }) => ({
      ingredientId: ing.id,
      slug: ing.slug,
      name: ing.name,
      icon: ing.icon,
      category: ing.category,
      quantity: p.quantity,
      baseUnit: ing.baseUnit,
      altUnit: ing.altUnit,
      altUnitSize: ing.altUnitSize,
      lastConfirmedAt: p.lastConfirmedAt.getTime(),
      daysSinceCheck: Math.max(0, Math.floor((now.getTime() - p.lastConfirmedAt.getTime()) / (24 * 60 * 60 * 1000))),
      frozen: p.frozen,
      stale: isStale(p.lastConfirmedAt, { ...ing, frozen: p.frozen }, now),
    }));
}

export type ShoppingRow = {
  id: number;
  /** Null for a line the family typed themselves. */
  slug: string | null;
  name: string;
  icon: string | null;
  category: s.Ingredient["category"] | "lainnya";
  storeId: number | null;
  storeName: string;
  packageLabel: string | null;
  packCount: number;
  price: number;
  checked: boolean;
  fromOtherStore: boolean;
  isManual: boolean;
  isEstimate: boolean;
  packageId: number | null;
  /** Current price of one package at this store. */
  packagePrice: number | null;
};

export async function getShoppingData() {
  const d = await db();
  const rows = d
    .select({
      item: s.shoppingListItem,
      ingredient: s.ingredient,
      store: s.store,
      pkg: s.ingredientPackage,
    })
    .from(s.shoppingListItem)
    .leftJoin(s.ingredient, eq(s.ingredient.id, s.shoppingListItem.ingredientId))
    .leftJoin(s.store, eq(s.store.id, s.shoppingListItem.storeId))
    .leftJoin(s.ingredientPackage, eq(s.ingredientPackage.id, s.shoppingListItem.packageId))
    .orderBy(asc(s.store.sortOrder), asc(s.ingredient.category), asc(s.ingredient.name), asc(s.shoppingListItem.id))
    .all();
  return {
    rows: rows.map(
      ({ item, ingredient, store, pkg }): ShoppingRow => ({
        id: item.id,
        slug: ingredient?.slug ?? null,
        name: item.manualName ?? ingredient?.name ?? "Bahan",
        icon: ingredient?.icon ?? null,
        category: ingredient?.category ?? "lainnya",
        storeId: item.storeId,
        storeName: store?.name ?? "Tambahan sendiri",
        packageLabel: item.packageLabel,
        packCount: item.packCount,
        price: item.price,
        checked: item.checked,
        fromOtherStore: item.fromOtherStore,
        isManual: item.manualName != null,
        isEstimate: pkg?.isEstimate ?? false,
        packageId: item.packageId,
        packagePrice: pkg?.price ?? null,
      }),
    ),
  };
}

export type RecipeListItem = {
  id: number;
  slug: string;
  name: string;
  description: string;
  minutes: number;
  calories: number;
  role: s.Recipe["role"];
  mealTypes: s.Recipe["mealTypes"];
  styles: s.Recipe["styles"];
  illustration: string | null;
  isFavorite: boolean;
  toddler: ToddlerStatus;
  rating: number | null;
  /** The household's own photo file, if any. */
  photo: string | null;
  wantToTry: boolean;
};

export async function getRecipeList(): Promise<RecipeListItem[]> {
  const d = await db();
  const facts = recipeFacts(d);
  const ratings = new Map(
    d
      .select({ recipeId: s.cookLog.recipeId, avg: sql<number>`avg(${s.cookLog.rating})` })
      .from(s.cookLog)
      .where(isNotNull(s.cookLog.rating))
      .groupBy(s.cookLog.recipeId)
      .all()
      .map((r) => [r.recipeId, Number(r.avg)]),
  );
  return d
    .select()
    .from(s.recipe)
    .orderBy(asc(s.recipe.name))
    .all()
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      minutes: r.prepMinutes + r.cookMinutes,
      calories: r.calories,
      role: r.role,
      mealTypes: r.mealTypes,
      styles: r.styles,
      illustration: r.illustration,
      isFavorite: r.isFavorite,
      toddler: facts(r.id)?.toddler ?? r.toddler,
      rating: ratings.get(r.id) ?? null,
      photo: r.photo,
      wantToTry: r.wantToTryAt != null,
    }));
}

export type WantToTryItem = {
  id: number;
  slug: string;
  name: string;
  illustration: string | null;
  photo: string | null;
  /** Required ingredients not in the kitchen. */
  missing: { id: number; name: string }[];
};

/** The "Mau dicoba" list, newest first, with what each recipe still needs. */
export async function getWantToTry(): Promise<WantToTryItem[]> {
  const d = await db();
  const names = new Map(d.select({ id: s.ingredient.id, name: s.ingredient.name }).from(s.ingredient).all().map((r) => [r.id, r.name]));
  return d
    .select()
    .from(s.recipe)
    .where(isNotNull(s.recipe.wantToTryAt))
    .orderBy(desc(s.recipe.wantToTryAt))
    .all()
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      illustration: r.illustration,
      photo: r.photo,
      missing: missingForRecipe(d, r.id).map((id) => ({ id, name: names.get(id) ?? "?" })),
    }));
}

export async function getRecipeDetail(id: number) {
  const d = await db();
  const recipe = d.select().from(s.recipe).where(eq(s.recipe.id, id)).get();
  if (!recipe) return null;
  const ingredients = d
    .select({ ri: s.recipeIngredient, ing: s.ingredient })
    .from(s.recipeIngredient)
    .innerJoin(s.ingredient, eq(s.ingredient.id, s.recipeIngredient.ingredientId))
    .where(eq(s.recipeIngredient.recipeId, id))
    .orderBy(asc(s.recipeIngredient.sortOrder))
    .all();
  const logs = d.select().from(s.cookLog).where(eq(s.cookLog.recipeId, id)).orderBy(desc(s.cookLog.cookedAt)).all();
  const household = getHouseholdRow(d);
  const facts = recipeFacts(d)(id)!;
  return {
    recipe,
    ingredients: ingredients.map(({ ri, ing }) => ({
      id: ri.id,
      ingredientId: ing.id,
      slug: ing.slug,
      name: ing.name,
      icon: ing.icon,
      category: ing.category,
      quantity: ri.quantity,
      baseUnit: ing.baseUnit,
      altUnit: ing.altUnit,
      altUnitSize: ing.altUnitSize,
      note: ri.note,
      optional: ri.optional,
      staple: ing.staple,
      allergens: ing.allergens,
    })),
    logs,
    avgRating: (() => {
      const rated = logs.flatMap((l) => (l.rating == null ? [] : [l.rating]));
      return rated.length ? rated.reduce((a, r) => a + r, 0) / rated.length : null;
    })(),
    /** Ingredients in the kitchen memory, for the prep checklist's "Ada di dapur" / "Kurang". */
    kitchenIds: d.select({ id: s.pantryItem.ingredientId }).from(s.pantryItem).all().map((r) => r.id),
    householdServings: servingsPerMeal(household),
    hasToddler: household.toddlerAges.length > 0,
    ...facts,
  };
}

export async function getManageData() {
  const d = await db();
  const now = Date.now();
  const stores = d.select().from(s.store).orderBy(asc(s.store.sortOrder), asc(s.store.id)).all();
  const ingredients = d.select().from(s.ingredient).orderBy(asc(s.ingredient.name)).all();
  const packages = d.select().from(s.ingredientPackage).all();
  const recipes = d.select().from(s.recipe).orderBy(asc(s.recipe.name)).all();
  const usage = new Map(
    d
      .select({ ingredientId: s.recipeIngredient.ingredientId, n: sql<number>`count(*)` })
      .from(s.recipeIngredient)
      .groupBy(s.recipeIngredient.ingredientId)
      .all()
      .map((r) => [r.ingredientId, r.n]),
  );
  return {
    stores,
    recipes,
    ingredients: ingredients.map((i) => {
      const pk = packages.filter((p) => p.ingredientId === i.id);
      const stale = pk.some((p) => now - p.updatedAt.getTime() > PRICE_STALE_DAYS * 86_400_000);
      return { ...i, packages: pk, stale, usedBy: usage.get(i.id) ?? 0 };
    }),
  };
}

export async function getIngredientDetail(id: number) {
  const d = await db();
  const ingredient = d.select().from(s.ingredient).where(eq(s.ingredient.id, id)).get();
  if (!ingredient) return null;
  return {
    ingredient,
    packages: d.select().from(s.ingredientPackage).where(eq(s.ingredientPackage.ingredientId, id)).all(),
    stores: d.select().from(s.store).orderBy(asc(s.store.sortOrder)).all(),
    pantry: d.select().from(s.pantryItem).where(eq(s.pantryItem.ingredientId, id)).get() ?? null,
  };
}

export async function getRecipeForEdit(id: number) {
  const d = await db();
  const recipe = d.select().from(s.recipe).where(eq(s.recipe.id, id)).get();
  if (!recipe) return null;
  const ingredients = d
    .select()
    .from(s.recipeIngredient)
    .where(eq(s.recipeIngredient.recipeId, id))
    .orderBy(asc(s.recipeIngredient.sortOrder))
    .all();
  return { recipe, ingredients };
}
