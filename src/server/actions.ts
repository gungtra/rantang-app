"use server";

import { COOK_METHOD_DISH } from "@/components/app/recipe/dish-kind";
import { deleteRecipe, MAX_PHOTO_BYTES, removeRecipePhoto, saveRecipePhoto } from "./photo-store";
import { asc, eq, inArray, notInArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import * as s from "@/db/schema";
import { slugify } from "@/lib/slug";
import {
  cookLogSchema,
  finishCookingSchema,
  firstError,
  idSchema,
  ingredientIdsSchema,
  ingredientSchema,
  onboardingSteps,
  packageSchema,
  pantryQuantitySchema,
  addMissingSchema,
  dietSchema,
  pantryFrozenSchema,
  planMealSchema,
  unplanMealSchema,
  groupNamesSchema,
  mealTimesSchema,
  recipeSchema,
  slotStatusSchema,
  storeSchema,
  suggestSchema,
  type OnboardingStep,
} from "@/lib/validation";
import { z } from "zod";
import { importBackup } from "./backup";
import { PIN_COOKIE, pinEnabled, pinToken, requirePin, verifyPin } from "./pin";
import { EQUIPMENT_LABELS, GROUP_SLOTS, type Equipment, type RecipeRole, type ToddlerStatus } from "@/lib/constants";
import { suggestRecipes } from "@/lib/suggest";
import { todayISO } from "@/lib/time";
import { toddlerStatusOf } from "@/lib/toddler";
import { markCooked, planMeal, setSlotStatus, unplanMeal } from "./day-service";
import { confirmPantry, savePantrySelection, setPantryFrozen } from "./kitchen-service";
import { getHouseholdRow, toPHousehold } from "./planner-data";
import { servingsFor, servingsPerMeal } from "@/lib/planner";
import { loadSuggestInput } from "./suggest-service";
import { addIngredientsToList, addManualItem, keepRequestedLines, clearChecked, deleteItem, recordActualPrice, setChecked } from "./shopping-service";

export type ActionResult = { ok: true; message?: string } | { ok: false; message: string };

// Server actions can be called by anything on the LAN: check plain arguments, not only form input.
const BAD_INPUT: ActionResult = { ok: false, message: "Data tidak valid. Muat ulang halaman lalu coba lagi." };
const isId = (v: unknown): v is number => idSchema.safeParse(v).success;
const isBool = (v: unknown): v is boolean => typeof v === "boolean";
const recipeExists = (db: ReturnType<typeof getDb>, recipeId: number) => db.select({ id: s.recipe.id }).from(s.recipe).where(eq(s.recipe.id, recipeId)).get() != null;

const ok = (message?: string): ActionResult => ({ ok: true, message });
const fail = (message: string): { ok: false; message: string } => ({ ok: false, message });
const PIN_REQUIRED = fail("PIN diperlukan. Buka ulang Rantang lalu masukkan PIN.");

async function withPin<T extends { ok: true } | { ok: false; message: string }>(
  run: () => T | Promise<T>,
): Promise<T | { ok: false; message: string }> {
  if (!(await requirePin())) return PIN_REQUIRED;
  return run();
}

// ---------------------------------------------------------------- Onboarding / settings

type Tx = Parameters<Parameters<ReturnType<typeof getDb>["transaction"]>[0]>[0];

/**
 * Quantity assumed when an ingredient is marked "ada" without an amount: perishables and
 * proteins count as one (smallest) package, staples and spices as "cukup" (null).
 */
function defaultPantryQuantity(tx: Tx | ReturnType<typeof getDb>, ingredientId: number): number | null {
  const ing = tx.select().from(s.ingredient).where(eq(s.ingredient.id, ingredientId)).get();
  if (!ing || ing.staple || !["protein", "sayur", "kulkas"].includes(ing.category)) return null;
  const smallest = tx
    .select({ size: s.ingredientPackage.size })
    .from(s.ingredientPackage)
    .where(eq(s.ingredientPackage.ingredientId, ingredientId))
    .orderBy(asc(s.ingredientPackage.size))
    .get();
  return smallest?.size ?? null;
}

export async function saveOnboardingStep(step: OnboardingStep, data: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = onboardingSteps[step].safeParse(data);
    if (!parsed.success) return fail(firstError(parsed.error));
    const db = getDb();
    const household = getHouseholdRow(db);
    const v = parsed.data;
    const now = new Date();

    db.transaction((tx) => {
      const update = (values: Partial<s.Household>) =>
        tx.update(s.household).set({ ...values, updatedAt: now }).where(eq(s.household.id, 1)).run();
      switch (step) {
        case 1:
        case 3:
        case 5:
          update(v as Partial<s.Household>);
          break;
        case 2:
          update({ toddlerRules: v as (typeof onboardingSteps)[2]["_output"] });
          break;
        case 4: {
          const d = v as (typeof onboardingSteps)[4]["_output"];
          const ids = [...d.activeStoreIds];
          for (const name of d.newStores) {
            const row = tx
              .insert(s.store)
              .values({ slug: `${slugify(name)}-${Date.now().toString(36)}`, name, kind: "lainnya", isCustom: true, isActive: true })
              .returning({ id: s.store.id })
              .get();
            ids.push(row.id);
          }
          tx.update(s.store).set({ isActive: false }).where(notInArray(s.store.id, ids)).run();
          tx.update(s.store).set({ isActive: true }).where(inArray(s.store.id, ids)).run();
          break;
        }
        case 6: {
          const d = v as (typeof onboardingSteps)[6]["_output"];
          if (d.ingredientIds.length === 0) tx.delete(s.pantryItem).run();
          else tx.delete(s.pantryItem).where(notInArray(s.pantryItem.ingredientId, d.ingredientIds)).run();
          const existing = new Set(tx.select({ id: s.pantryItem.ingredientId }).from(s.pantryItem).all().map((r) => r.id));
          for (const ingredientId of d.ingredientIds) {
            if (!existing.has(ingredientId)) {
              tx.insert(s.pantryItem).values({ ingredientId, quantity: defaultPantryQuantity(tx, ingredientId), lastConfirmedAt: now }).run();
            }
          }
          break;
        }
      }
      // Without a toddler, step 2 (toddler rules) does not exist: step 1 counts as reaching it.
      const reached = step === 1 && (v as (typeof onboardingSteps)[1]["_output"]).toddlerAges.length === 0 ? 2 : step;
      if (!household.onboardingDone && reached >= household.onboardingStep) update({ onboardingStep: reached });
    });

    refresh();
    return ok();
  });
}

export async function finishOnboarding(): Promise<void> {
  if (!(await requirePin())) return redirect("/pin");
  getDb().update(s.household).set({ onboardingDone: true, onboardingStep: 6 }).where(eq(s.household.id, 1)).run();
  redirect("/");
}

// ---------------------------------------------------------------- Settings (inline)

function updateHousehold(values: Partial<s.Household>): void {
  getDb().update(s.household).set({ ...values, updatedAt: new Date() }).where(eq(s.household.id, 1)).run();
}

export async function saveMealTimesAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = mealTimesSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    updateHousehold({ mealTimes: parsed.data });
    refresh();
    return ok("Jam makan disimpan.");
  });
}

export async function saveGroupNamesAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = groupNamesSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    updateHousehold({ groupNames: parsed.data });
    refresh();
    return ok("Nama disimpan.");
  });
}

export async function saveDietAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = dietSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    updateHousehold({ diet: parsed.data });
    refresh();
    return ok("Pola makan disimpan.");
  });
}

// ---------------------------------------------------------------- Shopping

export async function setShoppingCheckedAction(itemId: number, checked: boolean): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(itemId) || !isBool(checked)) return BAD_INPUT;
    setChecked(getDb(), [itemId], checked, new Date());
    refresh();
    return ok();
  });
}

/** "Selesai belanja": removes the ticked lines (their items are already in Isi dapur). */
export async function clearCheckedShoppingAction(): Promise<ActionResult> {
  return withPin(() => {
    const n = clearChecked(getDb());
    refresh();
    return ok(n ? `${n} barang dibereskan dari daftar.` : "Belum ada yang dicentang.");
  });
}

/** "Tambah yang kurang ke belanja": the recipe's missing ingredients, sized for the household. */
export async function addMissingToShoppingAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = addMissingSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const db = getDb();
    const recipe = db.select().from(s.recipe).where(eq(s.recipe.id, parsed.data.recipeId)).get();
    if (!recipe) return fail("Resep tidak ditemukan.");
    const scale = servingsPerMeal(toPHousehold(getHouseholdRow(db))) / Math.max(1, recipe.baseServings);
    const wanted = new Set(parsed.data.ingredientIds);
    const lines = db.select().from(s.recipeIngredient).where(eq(s.recipeIngredient.recipeId, recipe.id)).all();
    const added = addIngredientsToList(
      db,
      lines.filter((l) => wanted.has(l.ingredientId)).map((l) => ({ ingredientId: l.ingredientId, quantity: l.quantity * scale })),
    );
    keepRequestedLines(db, [...wanted], new Date());
    refresh();
    return ok(added ? "Masuk ke daftar belanja." : "Sudah ada di daftar belanja.");
  });
}

export async function addManualShoppingItemAction(name: string): Promise<ActionResult> {
  return withPin(() => {
    const trimmed = name.trim();
    if (!trimmed) return fail("Isi nama barangnya dulu.");
    addManualItem(getDb(), trimmed.slice(0, 80));
    refresh();
    return ok();
  });
}

export async function deleteManualShoppingItemAction(itemId: number): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(itemId)) return BAD_INPUT;
    const db = getDb();
    const row = db.select().from(s.shoppingListItem).where(eq(s.shoppingListItem.id, itemId)).get();
    if (!row?.manualName) return fail("Hanya barang tambahan yang bisa dihapus.");
    deleteItem(db, itemId);
    refresh();
    return ok();
  });
}

// ---------------------------------------------------------------- Recipes

export async function setWantToTryAction(recipeId: number, on: boolean): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(recipeId) || !isBool(on)) return BAD_INPUT;
    const db = getDb();
    if (!recipeExists(db, recipeId)) return fail("Resep tidak ditemukan.");
    db.update(s.recipe).set({ wantToTryAt: on ? new Date() : null }).where(eq(s.recipe.id, recipeId)).run();
    refresh();
    return ok(on ? "Masuk daftar Mau dicoba." : "Dikeluarkan dari Mau dicoba.");
  });
}

export async function setFavoriteAction(recipeId: number, favorite: boolean): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(recipeId) || !isBool(favorite)) return BAD_INPUT;
    getDb().update(s.recipe).set({ isFavorite: favorite }).where(eq(s.recipe.id, recipeId)).run();
    refresh();
    return ok();
  });
}

export async function logCookedAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = cookLogSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    getDb().insert(s.cookLog).values(parsed.data).run();
    refresh();
    return ok("Tersimpan. Rating ini ikut menentukan saran masakan.");
  });
}

export async function saveRecipeAction(input: unknown): Promise<ActionResult & { id?: number }> {
  return withPin(() => {
    const parsed = recipeSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { id, ingredients, ...values } = parsed.data;
    const db = getDb();
    const recipeId = db.transaction((tx) => {
      let rid = id;
      if (rid) {
        tx.update(s.recipe).set({ ...values, updatedAt: new Date() }).where(eq(s.recipe.id, rid)).run();
        tx.delete(s.recipeIngredient).where(eq(s.recipeIngredient.recipeId, rid)).run();
      } else {
        rid = tx
          .insert(s.recipe)
          .values({ ...values, slug: `${slugify(values.name)}-${Date.now().toString(36)}`, isCustom: true, illustration: COOK_METHOD_DISH[values.cookMethod] })
          .returning({ id: s.recipe.id })
          .get().id;
      }
      ingredients.forEach((ri, i) =>
        tx.insert(s.recipeIngredient)
          .values({ recipeId: rid!, ingredientId: ri.ingredientId, quantity: ri.quantity, note: ri.note ?? null, optional: ri.optional, sortOrder: i })
          .run(),
      );
      return rid!;
    });
    refresh();
    return { ok: true, id: recipeId, message: "Resep tersimpan." };
  });
}

export async function deleteRecipeAction(recipeId: number): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(recipeId)) return BAD_INPUT;
    deleteRecipe(getDb(), recipeId);
    refresh();
    return ok("Resep dihapus.");
  });
}

/** Saves the household's own dish photo (already resized in the browser). */
export async function uploadRecipePhotoAction(form: FormData): Promise<ActionResult> {
  return withPin(async () => {
    const recipeId = Number(form.get("recipeId"));
    const photo = form.get("photo");
    if (!isId(recipeId) || !(photo instanceof Blob)) return BAD_INPUT;
    if (photo.size > MAX_PHOTO_BYTES) return fail("Fotonya masih terlalu besar. Coba foto lain.");
    const res = saveRecipePhoto(getDb(), recipeId, new Uint8Array(await photo.arrayBuffer()));
    if (!res.ok) return fail(res.message);
    refresh();
    return ok("Foto tersimpan.");
  });
}

export async function removeRecipePhotoAction(recipeId: number): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(recipeId)) return BAD_INPUT;
    removeRecipePhoto(getDb(), recipeId);
    refresh();
    return ok("Foto dihapus.");
  });
}

// ---------------------------------------------------------------- Ingredients, prices, stores

export async function saveIngredientAction(input: unknown): Promise<ActionResult & { id?: number }> {
  return withPin(() => {
    const parsed = ingredientSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { id, ...values } = parsed.data;
    const db = getDb();
    let ingredientId = id;
    if (ingredientId) {
      db.update(s.ingredient).set({ ...values, updatedAt: new Date() }).where(eq(s.ingredient.id, ingredientId)).run();
    } else {
      ingredientId = db
        .insert(s.ingredient)
        .values({ ...values, slug: `${slugify(values.name)}-${Date.now().toString(36)}` })
        .returning({ id: s.ingredient.id })
        .get().id;
    }
    refresh();
    return { ok: true, id: ingredientId, message: "Bahan tersimpan." };
  });
}

export async function deleteIngredientAction(ingredientId: number): Promise<ActionResult> {
  return withPin(() => {
    const db = getDb();
    const used = db.select({ id: s.recipeIngredient.id }).from(s.recipeIngredient).where(eq(s.recipeIngredient.ingredientId, ingredientId)).get();
    if (used) return fail("Bahan ini masih dipakai di resep, jadi belum bisa dihapus.");
    db.delete(s.ingredient).where(eq(s.ingredient.id, ingredientId)).run();
    refresh();
    return ok("Bahan dihapus.");
  });
}

export async function savePackageAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = packageSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { id, ...values } = parsed.data;
    const db = getDb();
    try {
      if (id) {
        db.update(s.ingredientPackage).set({ ...values, isEstimate: false, updatedAt: new Date() }).where(eq(s.ingredientPackage.id, id)).run();
      } else {
        db.insert(s.ingredientPackage).values({ ...values, isEstimate: false }).run();
      }
    } catch {
      return fail("Kemasan dengan nama yang sama sudah ada di toko ini.");
    }
    refresh();
    return ok("Harga tersimpan.");
  });
}

export async function deletePackageAction(packageId: number): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(packageId)) return BAD_INPUT;
    getDb().delete(s.ingredientPackage).where(eq(s.ingredientPackage.id, packageId)).run();
    refresh();
    return ok("Kemasan dihapus.");
  });
}

export async function saveStoreAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = storeSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { id, ...values } = parsed.data;
    const db = getDb();
    if (id) {
      db.update(s.store).set({ ...values, updatedAt: new Date() }).where(eq(s.store.id, id)).run();
    } else {
      db.insert(s.store).values({ ...values, slug: `${slugify(values.name)}-${Date.now().toString(36)}`, isCustom: true }).run();
    }
    refresh();
    return ok("Toko tersimpan.");
  });
}

export async function deleteStoreAction(storeId: number): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(storeId)) return BAD_INPUT;
    const db = getDb();
    const store = db.select().from(s.store).where(eq(s.store.id, storeId)).get();
    if (!store) return fail("Toko tidak ditemukan.");
    if (!store.isCustom) return fail("Toko bawaan tidak bisa dihapus, tapi bisa dinonaktifkan.");
    db.delete(s.store).where(eq(s.store.id, storeId)).run();
    refresh();
    return ok("Toko dihapus.");
  });
}

// ---------------------------------------------------------------- Pantry

export async function setPantryAction(ingredientId: number, present: boolean): Promise<ActionResult> {
  return withPin(() => {
    if (!isId(ingredientId) || !isBool(present)) return BAD_INPUT;
    const db = getDb();
    if (present && !db.select({ id: s.ingredient.id }).from(s.ingredient).where(eq(s.ingredient.id, ingredientId)).get()) return fail("Bahan tidak ditemukan.");
    if (present) {
      db.insert(s.pantryItem).values({ ingredientId, quantity: defaultPantryQuantity(db, ingredientId) }).onConflictDoNothing().run();
    } else {
      db.delete(s.pantryItem).where(eq(s.pantryItem.ingredientId, ingredientId)).run();
    }
    refresh();
    return ok();
  });
}

export async function setPantryQuantityAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = pantryQuantitySchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { ingredientId, quantity } = parsed.data;
    const now = new Date();
    // Typing an amount is also a confirmation that the item is there.
    getDb()
      .insert(s.pantryItem)
      .values({ ingredientId, quantity, lastConfirmedAt: now })
      .onConflictDoUpdate({ target: s.pantryItem.ingredientId, set: { quantity, lastConfirmedAt: now, updatedAt: now } })
      .run();
    refresh();
    return ok();
  });
}

// ---------------------------------------------------------------- Backup

export async function importBackupAction(json: string): Promise<ActionResult> {
  return withPin(() => {
    let data: unknown;
    try {
      data = JSON.parse(json);
    } catch {
      return fail("File bukan JSON yang valid.");
    }
    const res = importBackup(getDb(), data);
    if (!res.ok) return fail(res.message);
    refresh();
    return ok("Data berhasil dipulihkan dari backup.");
  });
}

// ---------------------------------------------------------------- PIN

export async function verifyPinAction(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  if (!pinEnabled()) redirect("/");
  const pin = String(formData.get("pin") ?? "");
  if (!verifyPin(pin)) return fail("PIN salah. Coba lagi ya.");
  const jar = await cookies();
  jar.set(PIN_COOKIE, await pinToken(), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  const next = String(formData.get("next") ?? "/");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

const actualPriceSchema = z.object({
  itemIds: z.array(z.number().int().positive()).min(1).max(20),
  price: z.number({ message: "Isi harganya dulu." }).int().min(100, "Harga minimal Rp100.").max(10_000_000, "Harganya terlalu besar."),
});

/** "Harga di toko": the price actually paid for one package, entered while shopping. */
export async function recordActualPriceAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = actualPriceSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const res = recordActualPrice(getDb(), parsed.data);
    if (!res.ok) return fail(res.message);
    refresh();
    return ok("Harga dicatat. Dipakai untuk perkiraan belanja berikutnya.");
  });
}

// ---------------------------------------------------------------- Hari ini & Masak apa sekarang

/** One suggestion as the client needs it (names resolved, no full recipe). */
export type SuggestionView = {
  id: number;
  slug: string;
  name: string;
  illustration: string | null;
  /** The household's own photo file, if any. */
  photo: string | null;
  role: RecipeRole;
  calories: number;
  minutes: number;
  isNew: boolean;
  haveCount: number;
  requiredCount: number;
  missing: { id: number; name: string }[];
  stale: string[];
  missingEquipment: string[];
  toddler: ToddlerStatus | null;
  toddlerNote: string | null;
  toddlerAlternative: { recipeId: number; name: string; minutes: number } | null;
};

export async function suggestAction(input: unknown): Promise<{ ok: true; items: SuggestionView[]; total: number } | { ok: false; message: string }> {
  return withPin(() => {
    const parsed = suggestSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: firstError(parsed.error) };
    const db = getDb();
    const now = new Date();
    // Every match at once: Masak apa reveals the list in steps while scrolling (at most ~100 recipes).
    const data = loadSuggestInput(db, { ...parsed.data, today: todayISO(now), now, limit: Number.POSITIVE_INFINITY });
    const { items, total } = suggestRecipes(data);
    const names = new Map(data.ingredients.map((i) => [i.id, i.name]));
    const minutesOf = new Map(data.recipes.map((r) => [r.id, r.prepMinutes + r.cookMinutes]));
    const looks = new Map(
      db
        .select({ id: s.recipe.id, slug: s.recipe.slug, illustration: s.recipe.illustration, photo: s.recipe.photo })
        .from(s.recipe)
        .all()
        .map((r) => [r.id, r]),
    );
    return {
      ok: true,
      total,
      items: items.map((it) => ({
        id: it.recipe.id,
        name: it.recipe.name,
        slug: looks.get(it.recipe.id)?.slug ?? "",
        illustration: looks.get(it.recipe.id)?.illustration ?? null,
        photo: looks.get(it.recipe.id)?.photo ?? null,
        role: it.recipe.role,
        calories: it.recipe.calories,
        minutes: it.minutes,
        isNew: it.isNew,
        haveCount: it.have.length,
        requiredCount: it.have.length + it.missing.length,
        missing: it.missing.map((id) => ({ id, name: names.get(id) ?? "Bahan" })),
        stale: it.staleHave.map((id) => names.get(id) ?? "Bahan"),
        missingEquipment: it.missingEquipment.map((e: Equipment) => EQUIPMENT_LABELS[e]),
        toddler: it.toddler ? toddlerStatusOf(it.toddler) : null,
        toddlerNote: it.toddlerNote,
        toddlerAlternative: it.toddlerAlternative
          ? { ...it.toddlerAlternative, minutes: minutesOf.get(it.toddlerAlternative.recipeId) ?? 0 }
          : null,
      })),
    };
  });
}

export async function setSlotStatusAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = slotStatusSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { alsoGroups, ...change } = parsed.data;
    if (change.status === "beli" && !change.label) return fail("Isi dulu beli apa.");
    const db = getDb();
    if (change.recipeId != null && !recipeExists(db, change.recipeId)) return fail("Resep tidak ditemukan.");
    const now = new Date();
    const date = todayISO(now);
    const groups = [change.eaterGroup, ...alsoGroups.filter((g) => g !== change.eaterGroup && GROUP_SLOTS[g].includes(change.slot))];
    if (change.status === "dimasak" && change.recipeId) {
      // Same loop as cook mode: the cook counts for rotation and uses up the kitchen.
      const servings = servingsFor(toPHousehold(getHouseholdRow(db)), groups);
      markCooked(db, { date, recipeId: change.recipeId, servings, targets: groups.map((eaterGroup) => ({ eaterGroup, slot: change.slot })), now });
      refresh();
      return ok();
    }
    db.transaction((tx) => {
      for (const eaterGroup of groups) {
        setSlotStatus(
          tx,
          change.status === null
            ? { date, eaterGroup, slot: change.slot, status: null }
            : { date, eaterGroup, slot: change.slot, status: change.status, recipeId: change.recipeId ?? null, label: change.label ?? null },
        );
      }
    });
    refresh();
    return ok();
  });
}

/** "Masak ini" on Hari ini: plans the dish and puts what is missing on the shopping list. */
export async function planMealAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = planMealSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { recipeId, slot, groups } = parsed.data;
    const db = getDb();
    if (!recipeExists(db, recipeId)) return fail("Resep tidak ditemukan.");
    const now = new Date();
    const planned = planMeal(db, { date: todayISO(now), recipeId, targets: groups.map((eaterGroup) => ({ eaterGroup, slot })), now });
    refresh();
    return planned.length > 0 ? ok() : fail("Waktu makan ini sudah dicatat.");
  });
}

/** "Batal pilih" on Hari ini. */
export async function unplanMealAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = unplanMealSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const { slot, groups } = parsed.data;
    unplanMeal(getDb(), { date: todayISO(), targets: groups.map((eaterGroup) => ({ eaterGroup, slot })) });
    refresh();
    return ok();
  });
}

export async function finishCookingAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = finishCookingSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    const db = getDb();
    if (!recipeExists(db, parsed.data.recipeId)) return fail("Resep tidak ditemukan.");
    const now = new Date();
    markCooked(db, { ...parsed.data, date: todayISO(now), now });
    refresh();
    return ok("Tercatat. Isi dapur ikut diperbarui.");
  });
}

/** Makes the kitchen memory exactly these ingredients (new ones confirmed now). */
export async function savePantrySelectionAction(ids: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = ingredientIdsSchema.safeParse(ids);
    if (!parsed.success) return fail(firstError(parsed.error));
    const db = getDb();
    const known = new Set(db.select({ id: s.ingredient.id }).from(s.ingredient).where(inArray(s.ingredient.id, parsed.data)).all().map((r) => r.id));
    savePantrySelection(db, parsed.data.filter((i) => known.has(i)), new Date());
    refresh();
    return ok();
  });
}

/** "Beku": marks a kitchen item as kept in the freezer (or not). */
export async function setPantryFrozenAction(input: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = pantryFrozenSchema.safeParse(input);
    if (!parsed.success) return fail(firstError(parsed.error));
    setPantryFrozen(getDb(), parsed.data.ingredientId, parsed.data.frozen);
    refresh();
    return ok();
  });
}

/** "Masih ada": confirms kitchen items. */
export async function confirmPantryAction(ids: unknown): Promise<ActionResult> {
  return withPin(() => {
    const parsed = ingredientIdsSchema.safeParse(ids);
    if (!parsed.success) return fail(firstError(parsed.error));
    confirmPantry(getDb(), parsed.data, new Date());
    refresh();
    return ok();
  });
}
