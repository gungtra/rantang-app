// Builds a demo database for screenshots and visual QA: onboarding done (2 adults + a toddler),
// today's meals partly logged, a short shopping list, a kitchen with two stale items, ratings and
// favourites. No personal data.
// Usage: DATABASE_PATH=data/demo.db npx tsx e2e/support/make-demo-db.ts
import fs from "node:fs";
import { eq, inArray } from "drizzle-orm";
import * as s from "../../src/db/schema";
import { databasePath, openDatabase } from "../../src/db/open";
import { todayISO } from "../../src/lib/time";

const DAY = 24 * 60 * 60 * 1000;

const file = databasePath();
for (const f of [file, `${file}-wal`, `${file}-shm`]) fs.rmSync(f, { force: true });
const { db, sqlite } = openDatabase(file);

db.update(s.household)
  .set({
    onboardingDone: true,
    onboardingStep: 6,
    toddlerAges: [24],
    toddlerRules: { noMsg: true, noChili: true, saltSugar: "sedikit", seasoningNote: "kaldu ayam rumahan" },
  })
  .where(eq(s.household.id, 1))
  .run();
const today = todayISO();

const bySlug = (slugs: string[]) => db.select().from(s.recipe).where(inArray(s.recipe.slug, slugs)).all();
const [breakfast] = bySlug(["nasi-goreng-kampung"]).concat(db.select().from(s.recipe).all());
db.insert(s.mealLog)
  .values([
    { date: today, eaterGroup: "kecil", slot: "sarapan", status: "dimasak", recipeId: breakfast.id },
    { date: today, eaterGroup: "dewasa", slot: "sarapan", status: "beli", label: "Bubur ayam" },
    { date: today, eaterGroup: "kecil", slot: "camilan_pagi", status: "beli", label: "Puding buah" },
  ])
  .run();

// Kitchen: the default pantry plus a few fresh items, two of them not confirmed for 10 days.
const ingredient = (slug: string) => db.select().from(s.ingredient).where(eq(s.ingredient.slug, slug)).get()!;
const now = Date.now();
for (const [slug, daysAgo] of [["bayam", 10], ["wortel", 10], ["telur", 1], ["tahu", 1], ["ayam", 0]] as const) {
  db.insert(s.pantryItem)
    .values({ ingredientId: ingredient(slug).id, quantity: null, lastConfirmedAt: new Date(now - daysAgo * DAY) })
    .onConflictDoNothing()
    .run();
}

// A short shopping list: two items from the cheapest package, one manual, one ticked.
for (const slug of ["kemangi", "tempe"]) {
  const pkg = db.select().from(s.ingredientPackage).where(eq(s.ingredientPackage.ingredientId, ingredient(slug).id)).get();
  if (pkg) {
    db.insert(s.shoppingListItem)
      .values({ ingredientId: pkg.ingredientId, storeId: pkg.storeId, packageId: pkg.id, packageLabel: pkg.label, packSize: pkg.size, price: pkg.price })
      .run();
  }
}
db.insert(s.shoppingListItem).values({ manualName: "Sabun cuci piring", checked: true, checkedAt: new Date() }).run();

const recipes = db.select().from(s.recipe).all();
for (const r of recipes.slice(0, 6)) {
  db.update(s.recipe).set({ isFavorite: r.id % 2 === 0 }).where(eq(s.recipe.id, r.id)).run();
  db.insert(s.cookLog).values({ recipeId: r.id, rating: 3 + (r.id % 3), note: null, cookedAt: new Date(now - (r.id % 5) * DAY) }).run();
}
// Two recipes on "Mau dicoba" (one never cooked) so Belanja shows the card.
for (const [i, slug] of ["pepes-ikan-kemangi", "sate-lilit-ikan"].entries()) {
  db.update(s.recipe).set({ wantToTryAt: new Date(now - i * DAY) }).where(eq(s.recipe.slug, slug)).run();
}
console.log(`demo db ready: ${file} (today ${today})`);
sqlite.close();
