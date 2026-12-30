import { asc, avg, eq, isNotNull } from "drizzle-orm";
import * as s from "@/db/schema";
import type { Conn, DB } from "@/db/types";
import type { PHousehold, PIngredient, PPackage, PRecipe } from "@/lib/planner";

/** Reads everything the planner needs from the database (no Next.js APIs: testable). */

export function toPHousehold(h: s.Household): PHousehold {
  return {
    adults: h.adults,
    children: h.children,
    toddlerAges: h.toddlerAges,
    equipment: h.equipment,
    diet: h.diet,
    allergens: h.allergens,
    dislikes: h.dislikes,
    dislikeTerms: h.dislikeTerms,
  };
}

export function getHouseholdRow(db: Conn): s.Household {
  const row = db.select().from(s.household).where(eq(s.household.id, 1)).get();
  if (row) return row;
  db.insert(s.household).values({ id: 1 }).onConflictDoNothing().run();
  return db.select().from(s.household).where(eq(s.household.id, 1)).get()!;
}

export function loadIngredients(db: DB): PIngredient[] {
  return db
    .select()
    .from(s.ingredient)
    .orderBy(asc(s.ingredient.id))
    .all()
    .map((i) => ({
      id: i.id,
      name: i.name,
      category: i.category,
      allergens: i.allergens,
      animal: i.animal ?? null,
      sugary: i.sugary,
      spicy: i.spicy,
      msg: i.msg,
      salty: i.salty,
      staple: i.staple,
      perishable: i.perishable,
      chokingHazard: i.chokingHazard,
    }));
}

export function loadRecipes(db: DB): PRecipe[] {
  const ris = db.select().from(s.recipeIngredient).orderBy(asc(s.recipeIngredient.sortOrder)).all();
  const byRecipe = new Map<number, s.RecipeIngredient[]>();
  for (const ri of ris) {
    if (!byRecipe.has(ri.recipeId)) byRecipe.set(ri.recipeId, []);
    byRecipe.get(ri.recipeId)!.push(ri);
  }
  return db
    .select()
    .from(s.recipe)
    .orderBy(asc(s.recipe.id))
    .all()
    .map((r) => ({
      id: r.id,
      name: r.name,
      prepMinutes: r.prepMinutes,
      cookMinutes: r.cookMinutes,
      equipment: r.equipment,
      styles: r.styles,
      mealTypes: r.mealTypes,
      calories: r.calories,
      protein: r.protein,
      baseServings: r.baseServings,
      role: r.role,
      toddler: r.toddler,
      toddlerNotes: r.toddlerNotes,
      toddlerSplitStep: r.toddlerSplitStep,
      mainProtein: r.mainProtein,
      cookMethod: r.cookMethod,
      leftoverFriendly: r.leftoverFriendly,
      servedWithRice: r.servedWithRice,
      ingredients: (byRecipe.get(r.id) ?? []).map((ri) => ({
        ingredientId: ri.ingredientId,
        quantity: ri.quantity,
        optional: ri.optional,
      })),
    }));
}

export function loadPackages(db: Conn): PPackage[] {
  return db
    .select()
    .from(s.ingredientPackage)
    .all()
    .map((p) => ({ id: p.id, ingredientId: p.ingredientId, storeId: p.storeId, label: p.label, size: p.size, price: p.price }));
}

export function loadRatings(db: DB): Record<number, number> {
  const rows = db
    .select({ recipeId: s.cookLog.recipeId, rating: avg(s.cookLog.rating) })
    .from(s.cookLog)
    .where(isNotNull(s.cookLog.rating))
    .groupBy(s.cookLog.recipeId)
    .all();
  return Object.fromEntries(rows.map((r) => [r.recipeId, Number(r.rating)]));
}

export function loadActiveStoreIds(db: Conn): number[] {
  return db.select({ id: s.store.id }).from(s.store).where(eq(s.store.isActive, true)).all().map((r) => r.id);
}

