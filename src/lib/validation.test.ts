import { describe, expect, it } from "vitest";
import { DEFAULT_MEAL_TIMES, DEFAULT_TODDLER_RULES } from "./constants";
import { finishCookingSchema, firstError, groupNamesSchema, mealTimesSchema, onboardingSteps, recipeSchema, slotStatusSchema } from "./validation";

describe("settings validation", () => {
  it("accepts the six onboarding steps", () => {
    const samples = {
      1: { adults: 2, children: 0, toddlerAges: [24] },
      2: DEFAULT_TODDLER_RULES,
      3: { equipment: ["kompor", "rice_cooker"] },
      4: { activeStoreIds: [1], newStores: ["Warung Contoh"] },
      5: { allergens: ["seafood"], dislikes: [], dislikeTerms: ["pare"] },
      6: { ingredientIds: [1, 2, 3] },
    } as const;
    for (const step of [1, 2, 3, 4, 5, 6] as const) {
      expect(onboardingSteps[step].safeParse(samples[step]).success, `step ${step}`).toBe(true);
    }
    expect(Object.keys(onboardingSteps)).toHaveLength(6);
  });

  it("rejects a meal time like 25:00", () => {
    expect(mealTimesSchema.safeParse(DEFAULT_MEAL_TIMES).success).toBe(true);
    expect(mealTimesSchema.safeParse({ ...DEFAULT_MEAL_TIMES, malam: "25:00" }).success).toBe(false);
    expect(mealTimesSchema.safeParse({ ...DEFAULT_MEAL_TIMES, siang: "12.00" }).success).toBe(false);
  });

  it("rejects an empty group name", () => {
    expect(groupNamesSchema.safeParse({ kecil: "Adik", dewasa: "Ayah & Ibu" }).success).toBe(true);
    expect(groupNamesSchema.safeParse({ kecil: "  ", dewasa: "Kami" }).success).toBe(false);
    expect(groupNamesSchema.safeParse({ kecil: "Adik", dewasa: "x".repeat(25) }).success).toBe(false);
  });

  it("keeps the toddler set-aside step within the recipe's steps", () => {
    const recipe = {
      name: "Sup ayam",
      prepMinutes: 10,
      cookMinutes: 20,
      equipment: ["kompor"],
      mealTypes: ["siang"],
      calories: 200,
      protein: 10,
      carbs: 10,
      fat: 5,
      baseServings: 4,
      role: "lengkap",
      toddler: "sesuaikan",
      steps: [{ text: "Rebus ayam." }, { text: "Ambil porsi si kecil, lalu beri garam." }],
      mainProtein: "ayam",
      cookMethod: "kuah",
      ingredients: [{ ingredientId: 1, quantity: 100 }],
    };
    expect(recipeSchema.safeParse({ ...recipe, toddlerSplitStep: 2 }).data?.toddlerSplitStep).toBe(2);
    expect(recipeSchema.safeParse(recipe).data?.toddlerSplitStep).toBeNull();
    expect(recipeSchema.safeParse({ ...recipe, toddlerSplitStep: 3 }).success).toBe(false);
    // Source link: stored as a link only, http(s) or nothing.
    expect(recipeSchema.safeParse({ ...recipe, sourceUrl: " https://cookpad.com/id/resep/1 " }).data?.sourceUrl).toBe("https://cookpad.com/id/resep/1");
    expect(recipeSchema.safeParse({ ...recipe, sourceUrl: "" }).data?.sourceUrl).toBeNull();
    expect(recipeSchema.safeParse(recipe).data?.sourceUrl).toBeNull();
    expect(recipeSchema.safeParse({ ...recipe, sourceUrl: "javascript:alert(1)" }).success).toBe(false);
  });

  it("says in Indonesian what is too long, and lets a no-cook recipe have no equipment", () => {
    const recipe = {
      name: "Buah potong",
      prepMinutes: 10,
      cookMinutes: 0,
      equipment: [],
      mealTypes: ["camilan"],
      calories: 80,
      protein: 1,
      carbs: 20,
      fat: 0,
      baseServings: 2,
      role: "lengkap",
      toddler: "aman",
      steps: [{ text: "Potong buah." }],
      mainProtein: "sayur",
      cookMethod: "kukus",
      ingredients: [{ ingredientId: 1, quantity: 100 }],
    };
    expect(recipeSchema.safeParse(recipe).success).toBe(true);
    const longStep = recipeSchema.safeParse({ ...recipe, steps: [{ text: "a".repeat(601) }] });
    expect(longStep.error && firstError(longStep.error)).toBe("Ada langkah yang terlalu panjang (maks. 600 huruf). Pecah jadi dua langkah.");
    const longNote = recipeSchema.safeParse({ ...recipe, ingredients: [{ ingredientId: 1, quantity: 1, note: "a".repeat(121) }] });
    expect(longNote.error && firstError(longNote.error)).toBe("Catatan bahan maksimal 120 huruf.");
    const longName = recipeSchema.safeParse({ ...recipe, name: "a".repeat(121) });
    expect(longName.error && firstError(longName.error)).toBe("Maksimal 120 huruf.");
  });

  it("rejects a meal slot the group does not have", () => {
    expect(slotStatusSchema.safeParse({ eaterGroup: "kecil", slot: "camilan_pagi", status: "lewati" }).success).toBe(true);
    expect(slotStatusSchema.safeParse({ eaterGroup: "dewasa", slot: "camilan_pagi", status: "lewati" }).success).toBe(false);
    const cook = { recipeId: 1, servings: 2 };
    expect(finishCookingSchema.safeParse({ ...cook, targets: [{ eaterGroup: "dewasa", slot: "siang" }] }).success).toBe(true);
    expect(finishCookingSchema.safeParse({ ...cook, targets: [{ eaterGroup: "dewasa", slot: "camilan_sore" }] }).success).toBe(false);
  });
});
