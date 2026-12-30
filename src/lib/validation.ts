import { z } from "zod";
import {
  ALLERGENS,
  EATER_GROUPS,
  GROUP_SLOTS,
  MEAL_LOG_STATUSES,
  MEAL_SLOTS,
  BASE_UNITS,
  COOK_METHODS,
  COOK_STYLES,
  DIET_PATTERNS,
  EQUIPMENT,
  INGREDIENT_CATEGORIES,
  MAIN_PROTEINS,
  MEAL_TYPES,
  RECIPE_ROLES,
  STORE_KINDS,
  TODDLER_STATUSES,
  type EaterGroup,
  type MealSlot,
} from "./constants";

const id = z.number().int().positive();
/** A database id (positive integer). */
export const idSchema = id;
const name = z.string().trim().min(1, "Wajib diisi").max(120, "Maksimal 120 huruf.");

/** The family's toddler rules (onboarding step 2 and settings). */
export const toddlerRulesSchema = z.object({
  noMsg: z.boolean(),
  noChili: z.boolean(),
  saltSugar: z.enum(["sedikit", "hindari"]),
  seasoningNote: z
    .string()
    .trim()
    .max(60, "Maksimal 60 huruf")
    .nullable()
    .transform((v) => (v ? v : null)),
});

/** One schema per onboarding step (1-based, same order as the screens). */
export const onboardingSteps = {
  1: z
    .object({
      adults: z.number().int().min(0).max(12),
      children: z.number().int().min(0).max(12),
      toddlerAges: z.array(z.number().int().min(0).max(60)).max(6),
    })
    .refine((v) => v.adults + v.children + v.toddlerAges.length > 0, "Minimal ada satu orang yang makan"),
  2: toddlerRulesSchema,
  3: z.object({ equipment: z.array(z.enum(EQUIPMENT)) }),
  4: z.object({
    activeStoreIds: z.array(id).min(1, "Pilih minimal satu tempat belanja"),
    newStores: z.array(name).max(10).default([]),
  }),
  5: z.object({
    allergens: z.array(z.enum(ALLERGENS)),
    dislikes: z.array(id),
    dislikeTerms: z.array(z.string().trim().min(1).max(40)).max(30),
  }),
  6: z.object({ ingredientIds: z.array(id) }),
} as const;

export { ONBOARDING_STEP_COUNT, type OnboardingStep } from "./constants";

export const dietSchema = z.enum(DIET_PATTERNS);

/** "HH:MM", 24-hour clock. */
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pakai format jam 24, misal 18:30");

/** Default meal times for the day log (settings). */
export const mealTimesSchema = z.object(Object.fromEntries(MEAL_SLOTS.map((slot) => [slot, clock])) as Record<(typeof MEAL_SLOTS)[number], typeof clock>);

const groupName = z.string().trim().min(1, "Nama tidak boleh kosong").max(24, "Maksimal 24 huruf");

/** What the household calls its eater groups ("Si kecil", "Kami berdua"). */
export const groupNamesSchema = z.object({ kecil: groupName, dewasa: groupName });

export const storeSchema = z.object({
  id: id.optional(),
  name,
  kind: z.enum(STORE_KINDS).default("lainnya"),
  isActive: z.boolean().default(true),
});

export const ingredientSchema = z.object({
  id: id.optional(),
  name,
  category: z.enum(INGREDIENT_CATEGORIES),
  baseUnit: z.enum(BASE_UNITS),
  altUnit: z.string().trim().max(20).nullable().optional(),
  altUnitSize: z.number().positive().nullable().optional(),
  allergens: z.array(z.enum(ALLERGENS)).default([]),
  spicy: z.boolean().default(false),
  sugary: z.boolean().default(false),
  staple: z.boolean().default(false),
  perishable: z.boolean().default(false),
  chokingHazard: z.string().trim().max(200).nullable().optional(),
  icon: z.string().trim().max(8).nullable().optional(),
});

export const packageSchema = z.object({
  id: id.optional(),
  ingredientId: id,
  storeId: id,
  label: z.string().trim().min(1, "Isi nama kemasan, misal 1 ikat").max(60),
  size: z.number().positive("Ukuran harus lebih dari 0"),
  price: z.number().int().min(0).max(10_000_000),
});

export const recipeSchema = z.object({
  id: id.optional(),
  name,
  description: z.string().trim().max(500).default(""),
  prepMinutes: z.number().int().min(0).max(600),
  cookMinutes: z.number().int().min(0).max(1440),
  /** Empty for no-cook recipes (buah potong, oat semalam). */
  equipment: z.array(z.enum(EQUIPMENT)).default([]),
  styles: z.array(z.enum(COOK_STYLES)).default([]),
  mealTypes: z.array(z.enum(MEAL_TYPES)).min(1, "Pilih minimal satu waktu makan"),
  calories: z.number().int().min(0).max(3000),
  protein: z.number().min(0).max(300),
  carbs: z.number().min(0).max(500),
  fat: z.number().min(0).max(300),
  baseServings: z.number().int().min(1).max(20),
  role: z.enum(RECIPE_ROLES),
  toddler: z.enum(TODDLER_STATUSES),
  toddlerNotes: z.array(z.string().trim().min(1).max(300)).max(10).default([]),
  /** Step that sets the toddler's portion aside (before chili, penyedap, salt or sugar); null = none or unknown. */
  toddlerSplitStep: z.number().int().min(1).nullable().default(null),
  /** Where the recipe came from: kept as a link only, never fetched. */
  sourceUrl: z
    .string()
    .trim()
    .max(500, "Link sumber terlalu panjang.")
    .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Link sumber harus diawali http:// atau https://")
    .transform((v) => v || null)
    .nullable()
    .default(null),
  steps: z
    .array(
      z.object({
        text: z.string().trim().min(1).max(600, "Ada langkah yang terlalu panjang (maks. 600 huruf). Pecah jadi dua langkah."),
        minutes: z.number().int().min(1).max(600).nullable().optional(),
      }),
    )
    .min(1, "Tambahkan minimal satu langkah"),
  mainProtein: z.enum(MAIN_PROTEINS),
  cookMethod: z.enum(COOK_METHODS),
  leftoverFriendly: z.boolean().default(false),
  servedWithRice: z.boolean().default(true),
  ingredients: z
    .array(
      z.object({
        ingredientId: id,
        quantity: z.number().positive("Jumlah harus lebih dari 0"),
        note: z.string().trim().max(120, "Catatan bahan maksimal 120 huruf.").nullable().optional(),
        optional: z.boolean().default(false),
      }),
    )
    .min(1, "Tambahkan minimal satu bahan"),
}).refine((r) => r.toddlerSplitStep == null || r.toddlerSplitStep <= r.steps.length, {
  message: "Langkah untuk menyisihkan porsi si kecil tidak ada di daftar langkah.",
  path: ["toddlerSplitStep"],
});

export type RecipeInput = z.infer<typeof recipeSchema>;

export const cookLogSchema = z.object({
  recipeId: id,
  rating: z.number().int().min(1).max(5),
  note: z.string().trim().max(500).optional(),
});

export const pantryQuantitySchema = z.object({
  ingredientId: id,
  /** null = "ada, cukup" */
  quantity: z.number().min(0).nullable(),
});

const eaterGroup = z.enum(EATER_GROUPS);
const mealSlot = z.enum(MEAL_SLOTS);
/** The adults have no snack slots: only pairs that exist on Hari ini. */
const hasSlot = (t: { eaterGroup: (typeof EATER_GROUPS)[number]; slot: (typeof MEAL_SLOTS)[number] }) => GROUP_SLOTS[t.eaterGroup].includes(t.slot);
const NO_SUCH_SLOT = "Waktu makan ini tidak ada untuk kelompok itu.";
const slotTarget = z.object({ eaterGroup: eaterGroup, slot: mealSlot }).refine(hasSlot, NO_SUCH_SLOT);

/** "Masak apa sekarang?" request. */
export const suggestSchema = z.object({
  slot: mealSlot,
  groups: z.array(eaterGroup).min(1, "Pilih untuk siapa dulu.").max(2),
  maxMinutes: z.union([z.literal(15), z.literal(30), z.literal(60), z.null()]),
});

/** Change of one meal slot on Hari ini (status null clears it). */
export const slotStatusSchema = z.object({
  eaterGroup: eaterGroup,
  slot: mealSlot,
  status: z.enum(MEAL_LOG_STATUSES).exclude(["rencana"]).nullable(),
  recipeId: id.nullable().optional(),
  label: z.string().trim().max(80).nullable().optional(),
  /** Also apply to these other groups (e.g. one dish for the whole family). */
  alsoGroups: z.array(eaterGroup).max(2).default([]),
}).refine(hasSlot, NO_SUCH_SLOT);

/** "Masak ini" / "Batal pilih" on Hari ini: one dish for one meal slot of the chosen groups. */
const planTargets = { slot: mealSlot, groups: z.array(eaterGroup).min(1, "Pilih untuk siapa dulu.").max(2) };
const groupsHaveSlot = (v: { slot: MealSlot; groups: EaterGroup[] }) => v.groups.every((g) => GROUP_SLOTS[g].includes(v.slot));
export const planMealSchema = z.object({ recipeId: id, ...planTargets }).refine(groupsHaveSlot, NO_SUCH_SLOT);
export const unplanMealSchema = z.object(planTargets).refine(groupsHaveSlot, NO_SUCH_SLOT);

export const finishCookingSchema = z.object({
  recipeId: id,
  servings: z.number().positive().max(100),
  targets: z.array(slotTarget).max(8),
  rating: z.number().int().min(1).max(5).nullable().default(null),
});

export const ingredientIdsSchema = z.array(id).max(1000);

export const pantryFrozenSchema = z.object({ ingredientId: id, frozen: z.boolean() });

export const addMissingSchema = z.object({ recipeId: id, ingredientIds: z.array(id).min(1).max(60) });

/** First error message of a failed parse, for showing to the user. */
export function firstError(err: z.ZodError): string {
  return err.issues[0]?.message ?? "Data tidak valid";
}
