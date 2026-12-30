// Domain enums shared by the database, planner, validation and UI.
// Values are stable slugs stored in the database; labels are UI text (Indonesian).

export const MEAL_TYPES = ["sarapan", "siang", "malam", "camilan"] as const;
export type MealType = (typeof MEAL_TYPES)[number];
export const MEAL_TYPE_LABELS: Record<MealType, string> = {
  sarapan: "Sarapan",
  siang: "Makan siang",
  malam: "Makan malam",
  camilan: "Camilan / bekal",
};

/** How lunch and dinner are composed. Breakfast and snacks are always one dish. */
export const MENU_STYLES = ["lauk_sayur", "satu"] as const;
export type MenuStyle = (typeof MENU_STYLES)[number];
export const MENU_STYLE_LABELS: Record<MenuStyle, string> = {
  lauk_sayur: "Lauk + sayur",
  satu: "Satu menu praktis",
};
export const MENU_STYLE_HELP: Record<MenuStyle, string> = {
  lauk_sayur: "1 lauk dan 1 sayur, atau menu komplet (soto, sop)",
  satu: "Cukup 1 masakan berprotein biar ringkas",
};

/** Role of a recipe within a meal. */
export const RECIPE_ROLES = ["lauk", "sayur", "lengkap"] as const;
export type RecipeRole = (typeof RECIPE_ROLES)[number];
export const RECIPE_ROLE_LABELS: Record<RecipeRole, string> = { lauk: "Lauk", sayur: "Sayur", lengkap: "Komplet" };

/** Dish position within one meal slot. */
export const COURSES = ["utama", "pendamping"] as const;
export type Course = (typeof COURSES)[number];

/** 0 = Senin ... 6 = Minggu */
export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;
export type Weekday = (typeof WEEKDAYS)[number];
export const WEEKDAY_LABELS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;
export const WEEKDAY_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"] as const;

export const EQUIPMENT = [
  "kompor",
  "rice_cooker",
  "presto",
  "kukusan",
  "wajan",
  "oven",
  "microwave",
  "air_fryer",
  "blender",
  "slow_cooker",
] as const;
export type Equipment = (typeof EQUIPMENT)[number];
export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  kompor: "Kompor gas",
  rice_cooker: "Rice cooker / magic com",
  presto: "Panci presto",
  kukusan: "Kukusan",
  wajan: "Wajan",
  oven: "Oven",
  microwave: "Microwave",
  air_fryer: "Air fryer",
  blender: "Blender / chopper",
  slow_cooker: "Slow cooker",
};

export const DIET_PATTERNS = [
  "bebas",
  "vegetarian",
  "pescatarian",
  "tinggi_protein",
  "rendah_gula",
  "diet_ringan",
] as const;
export type DietPattern = (typeof DIET_PATTERNS)[number];
export const DIET_LABELS: Record<DietPattern, string> = {
  bebas: "Bebas, makan apa saja",
  vegetarian: "Vegetarian",
  pescatarian: "Pescatarian (ikan boleh)",
  tinggi_protein: "Tinggi protein",
  rendah_gula: "Rendah gula",
  diet_ringan: "Diet ringan",
};

export const COOK_STYLES = [
  "cepat",
  "masak_sekali",
  "berkuah",
  "tumisan",
  "gorengan",
  "kukusan_sehat",
  "bali",
  "comfort",
] as const;
export type CookStyle = (typeof COOK_STYLES)[number];
export const COOK_STYLE_LABELS: Record<CookStyle, string> = {
  cepat: "Cepat (< 20 menit)",
  masak_sekali: "Sekali masak, dua kali makan",
  berkuah: "Berkuah",
  tumisan: "Tumisan",
  gorengan: "Gorengan",
  kukusan_sehat: "Kukusan / sehat",
  bali: "Masakan Bali",
  comfort: "Comfort food",
};

export const ALLERGENS = [
  "kacang_tanah",
  "kacang_pohon",
  "telur",
  "susu",
  "seafood",
  "ikan",
  "kedelai",
  "gluten",
  "wijen",
] as const;
export type Allergen = (typeof ALLERGENS)[number];
export const ALLERGEN_LABELS: Record<Allergen, string> = {
  kacang_tanah: "Kacang tanah",
  kacang_pohon: "Kacang pohon (mete, kenari, almond)",
  telur: "Telur",
  susu: "Susu",
  seafood: "Seafood / kerang",
  ikan: "Ikan",
  kedelai: "Kedelai",
  gluten: "Gandum / gluten",
  wijen: "Wijen",
};

export const INGREDIENT_CATEGORIES = ["sayur", "protein", "bumbu", "pokok", "kulkas"] as const;
export type IngredientCategory = (typeof INGREDIENT_CATEGORIES)[number];
export const INGREDIENT_CATEGORY_LABELS: Record<IngredientCategory, string> = {
  sayur: "Sayur & buah",
  protein: "Protein",
  bumbu: "Bumbu dapur",
  pokok: "Bahan pokok",
  kulkas: "Kulkas",
};

export const BASE_UNITS = ["g", "ml", "pcs"] as const;
export type BaseUnit = (typeof BASE_UNITS)[number];
export const BASE_UNIT_LABELS: Record<BaseUnit, string> = { g: "gram", ml: "ml", pcs: "buah" };

/** Animal origin, used to derive vegetarian / pescatarian compatibility. */
export const ANIMAL_KINDS = ["daging", "unggas", "ikan", "seafood", "telur", "susu"] as const;
export type AnimalKind = (typeof ANIMAL_KINDS)[number];

export const TODDLER_STATUSES = ["aman", "sesuaikan", "tidak"] as const;
export type ToddlerStatus = (typeof TODDLER_STATUSES)[number];
export const TODDLER_STATUS_LABELS: Record<ToddlerStatus, string> = {
  aman: "Aman untuk si kecil",
  sesuaikan: "Bisa untuk si kecil, dengan penyesuaian",
  tidak: "Tidak untuk si kecil",
};

export const MAIN_PROTEINS = [
  "ayam",
  "daging",
  "ikan",
  "seafood",
  "telur",
  "tempe",
  "tahu",
  "sayur",
  "campur",
] as const;
export type MainProtein = (typeof MAIN_PROTEINS)[number];
export const MAIN_PROTEIN_LABELS: Record<MainProtein, string> = {
  ayam: "Ayam",
  daging: "Daging",
  ikan: "Ikan",
  seafood: "Seafood",
  telur: "Telur",
  tempe: "Tempe",
  tahu: "Tahu",
  sayur: "Sayuran",
  campur: "Campur",
};

export const COOK_METHODS = ["goreng", "tumis", "kuah", "kukus", "bakar", "ungkep", "rebus", "panggang"] as const;
export type CookMethod = (typeof COOK_METHODS)[number];
export const COOK_METHOD_LABELS: Record<CookMethod, string> = {
  goreng: "Goreng",
  tumis: "Tumis",
  kuah: "Berkuah",
  kukus: "Kukus / pepes",
  bakar: "Bakar",
  ungkep: "Ungkep / bacem",
  rebus: "Rebus",
  panggang: "Panggang",
};

export const STORE_KINDS = ["pasar", "keliling", "minimarket", "supermarket", "lainnya"] as const;
export type StoreKind = (typeof STORE_KINDS)[number];

/** Portion weight per eater type. */
export const PORTION_WEIGHTS = { adult: 1, child: 0.5, toddler: 0.25 } as const;

export const ONBOARDING_STEP_COUNT = 6;
export type OnboardingStep = 1 | 2 | 3 | 4 | 5 | 6;

/** Who eats: the toddler (when there is one) and the adults (older children join them). */
export const EATER_GROUPS = ["kecil", "dewasa"] as const;
export type EaterGroup = (typeof EATER_GROUPS)[number];
export const DEFAULT_GROUP_NAMES: Record<EaterGroup, string> = { kecil: "Si kecil", dewasa: "Kami berdua" };

/** Meal moments of a day. The toddler has all five, adults the three main meals. */
export const MEAL_SLOTS = ["sarapan", "camilan_pagi", "siang", "camilan_sore", "malam"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];
export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  sarapan: "Sarapan",
  camilan_pagi: "Camilan pagi",
  siang: "Makan siang",
  camilan_sore: "Camilan sore",
  malam: "Makan malam",
};
export const GROUP_SLOTS: Record<EaterGroup, MealSlot[]> = { kecil: [...MEAL_SLOTS], dewasa: ["sarapan", "siang", "malam"] };
/** Recipe meal type that fits each slot. */
export const SLOT_MEAL_TYPE: Record<MealSlot, MealType> = {
  sarapan: "sarapan",
  camilan_pagi: "camilan",
  siang: "siang",
  camilan_sore: "camilan",
  malam: "malam",
};
/** Default meal times (HH:MM, WITA); editable in settings. */
export const DEFAULT_MEAL_TIMES: Record<MealSlot, string> = {
  sarapan: "07:00",
  camilan_pagi: "10:00",
  siang: "12:00",
  camilan_sore: "15:30",
  malam: "18:30",
};

/**
 * How a meal slot was resolved, or "rencana": a dish picked for it on Hari ini but not cooked yet (the slot
 * is still open). No money is recorded.
 */
export const MEAL_LOG_STATUSES = ["dimasak", "beli", "sisa", "lewati", "rencana"] as const;
export type MealLogStatus = (typeof MEAL_LOG_STATUSES)[number];
export const MEAL_LOG_STATUS_LABELS: Record<MealLogStatus, string> = {
  dimasak: "Dimasak",
  beli: "Beli di luar",
  sisa: "Sisa masakan",
  lewati: "Dilewati",
  rencana: "Rencana",
};

/**
 * Days after which a kitchen item asks "masih ada?". There is no "frozen" category; "kulkas"
 * holds processed fridge items (sausage, UHT milk, cheese, butter), so 14 days.
 */
export const STALE_DAYS: Record<IngredientCategory, number> = { sayur: 4, protein: 3, kulkas: 14, bumbu: 60, pokok: 60 };
/** Items marked "beku" (in the freezer), whatever their category. */
export const FROZEN_STALE_DAYS = 30;

/** "Waktu ada" choices in minutes; null = santai (no limit). */
export const TIME_CHOICES = [15, 30, 60, null] as const;

/** The household's toddler rules. */
export type ToddlerRules = {
  noMsg: boolean;
  noChili: boolean;
  /** Salt, sugar and kecap: a little is fine, or avoid. */
  saltSugar: "sedikit" | "hindari";
  /** Child-friendly seasoning they use, e.g. "kaldu rumahan". */
  seasoningNote: string | null;
};
export const DEFAULT_TODDLER_RULES: ToddlerRules = { noMsg: true, noChili: true, saltSugar: "sedikit", seasoningNote: null };

/** Prices older than this are flagged in the UI. */
export const PRICE_STALE_DAYS = 30;

export const ESTIMATE_DISCLAIMER = "Harga perkiraan — sesuaikan dengan harga di tempatmu";
export const NUTRITION_DISCLAIMER = "Kalori dan gizi perkiraan — sesuaikan dengan bahan di tempatmu";
export const TODDLER_DISCLAIMER =
  "Ikuti saran dokter anak atau tenaga kesehatan untuk kebutuhan gizi si kecil.";
