import { expect, test, type Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

/** "Ada di dapur (N)" → N */
async function kitchenCount(page: Page): Promise<number> {
  await page.goto("/dapur");
  const heading = page.getByRole("heading", { name: /^Ada di dapur \(\d+\)$/ });
  return Number((await heading.innerText()).match(/\d+/)![0]);
}

const PASTED_RECIPE = `Ayam Kecap Daun Kari 🍗
https://cookpad.com/id/resep/999-ayam-kecap

Bahan:
- 1/2 kg ayam, potong kecil
- 3 siung bawang putih
- 2 sdm kecap manis
- 3 lembar daun kari
- Garam secukupnya

Cara membuat:
1. Tumis bawang putih dan daun kari sampai harum.
2. Masukkan ayam, aduk sampai berubah warna.
3. Tambahkan kecap manis dan garam, masak sampai meresap.`;

test("onboarding, the day log, cooking from a suggestion, shopping into the kitchen", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);

  // Fresh DB: the home page sends us to onboarding.
  await page.goto("/");
  await expect(page).toHaveURL(/\/mulai/);
  const next = () => page.getByRole("button", { name: /^(Lanjut|Selesai)$/ }).click();

  // 1 people: one toddler of 24 months
  await expect(page.getByRole("heading", { name: "Siapa saja yang makan?" })).toBeVisible();
  await page.getByLabel("Umur balita 1").fill("24");
  await next();
  // 2 toddler rules: keep the defaults, add the family's seasoning
  await expect(page.getByRole("heading", { name: "Aturan makan si kecil" })).toBeVisible();
  // Settings checkboxes (the Checkbox component): the visually hidden box toggles from its label.
  const noChili = page.getByRole("checkbox", { name: /Tanpa cabai atau pedas/ });
  await expect(noChili).toBeChecked();
  await page.getByText("Tanpa cabai atau pedas").click();
  await expect(noChili).not.toBeChecked();
  await page.getByText("Tanpa cabai atau pedas").click();
  await expect(noChili).toBeChecked();
  await expect(page.getByText("Sesuaikan dengan saran dokter anak.")).toBeVisible();
  await page.getByLabel("Bumbu ramah anak (opsional)").fill("kaldu rumahan");
  await next();
  // 3 equipment, 4 stores, 5 taste
  await expect(page.getByRole("heading", { name: "Alat dapur apa yang ada?" })).toBeVisible();
  await next();
  await expect(page.getByRole("heading", { name: "Biasanya belanja di mana?" })).toBeVisible();
  await next();
  await expect(page.getByRole("heading", { name: "Ada alergi atau yang tidak disukai?" })).toBeVisible();
  await next();
  // 6 kitchen
  await expect(page.getByRole("heading", { name: "Apa yang ada di kulkas dan dapur sekarang?" })).toBeVisible();
  await page.getByRole("button", { name: "Tahu putih" }).click();
  await page.getByRole("button", { name: "Telur ayam" }).click();
  await next();

  // Hari ini: five meals for the toddler, three for the adults.
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Menu hari ini" })).toBeVisible();
  // The kitchen sky follows the browser clock (client only).
  await expect(page.locator("[data-sky]")).toHaveAttribute("data-sky", /^(pagi|siang|sore|malam)$/);
  // The rantang: one tier per meal.
  const tiers = page.getByRole("region", { name: "Menu hari ini", exact: true });
  const tier = (name: string) => tiers.getByRole("listitem", { name });
  await expect(tiers.getByRole("listitem")).toHaveCount(5);
  await expect(tiers.getByRole("button", { name: /^Catat .* Kami berdua$/ })).toHaveCount(3);

  // Hari ini: a suggestion per audience; "Masak ini" fills the tier and lists what is missing.
  await tiers.getByRole("button", { name: "Pilih makan siang" }).click();
  const idea = page.getByRole("region", { name: "Saran masakan" });
  await expect(idea.getByText("Makan siang, 12.00")).toBeVisible();
  const dishName = idea.getByRole("heading", { level: 2 });
  await expect(idea.getByRole("radio", { name: "Bertiga" })).toBeChecked();
  await expect(idea.getByRole("heading", { name: "Untuk si kecil" })).toBeVisible();
  await idea.locator("label", { hasText: "Berdua" }).click();
  await expect(idea.getByRole("heading", { name: "Untuk si kecil" })).toHaveCount(0);
  await idea.locator("label", { hasText: "Bertiga" }).click();
  const firstIdea = await dishName.innerText();
  await idea.getByRole("button", { name: "Saran lain" }).click();
  await expect(dishName).not.toHaveText(firstIdea);
  while (!(await idea.locator('[data-state="kurang"]').count())) await idea.getByRole("button", { name: "Saran lain" }).click();
  const plannedDish = await dishName.innerText();
  const missing = (await idea.locator('[data-state="kurang"]').first().textContent())!.replace(" (beli)", "");
  await idea.getByRole("button", { name: "Masak ini" }).click();
  await expect(tier("Makan siang").getByText(plannedDish)).toBeVisible();
  await expect(tier("Makan siang").getByText(/Bertiga · Rencana/)).toBeVisible();
  await expect(tier("Makan siang").getByRole("link", { name: "Mulai masak" })).toHaveAttribute("href", /porsi=2\.25&untuk=kecil\.siang,dewasa\.siang$/);
  // "Ubah" on a plan starts from "Dimasak" with the planned dish filled in.
  await tier("Makan siang").getByRole("button", { name: /^Ubah/ }).first().click();
  await expect(page.getByRole("dialog").getByRole("radio", { name: "Dimasak" })).toBeChecked();
  await expect(page.getByRole("dialog").getByText(plannedDish)).toBeVisible();
  // The dish is shared, so "Kosongkan" clears it for everyone.
  await page.getByRole("dialog").getByRole("button", { name: "Kosongkan" }).click();
  await expect(tier("Makan siang").getByText(plannedDish)).toHaveCount(0);
  await idea.getByRole("group", { name: "Pilihan saran" }).getByRole("button", { name: plannedDish }).click();
  await idea.getByRole("button", { name: "Masak ini" }).click();
  await expect(tier("Makan siang").getByText(/Bertiga · Rencana/)).toBeVisible();
  const toBuy = page.getByRole("region", { name: "Perlu dibeli" });
  await page.goto("/belanja");
  await expect(page.getByText(missing, { exact: true }).first()).toBeVisible();
  await page.goto("/");
  await tiers.getByRole("button", { name: "Ganti makan siang" }).click();
  await expect(dishName).not.toHaveText(plannedDish);
  await idea.getByRole("group", { name: "Pilihan saran" }).getByRole("button", { name: plannedDish }).click();
  await idea.getByRole("button", { name: "Batal pilih" }).click();
  await expect(tier("Makan siang").getByText(plannedDish)).toHaveCount(0);
  await expect(toBuy.getByRole("checkbox")).toHaveCount(0);

  // Bought food for the toddler's morning snack (bottom sheet on a phone).
  await page.getByRole("button", { name: "Catat camilan pagi Si kecil" }).click();
  const sheet = page.getByRole("dialog", { name: /Camilan pagi · Si kecil/ });
  await sheet.getByRole("radio", { name: "Beli" }).click();
  await sheet.getByLabel("Beli apa?").fill("Puding susu");
  await sheet.getByRole("button", { name: "Simpan" }).click();
  await expect(sheet).toBeHidden();
  await expect(tier("Camilan pagi").getByText("Puding susu")).toBeVisible();
  await expect(tier("Camilan pagi").getByText("Beli di luar")).toBeVisible();

  // A page left open catches up when it becomes visible again (another phone logged a meal).
  const other = await context.newPage();
  await other.goto("/");
  await other.getByRole("button", { name: "Catat makan malam Kami berdua" }).click();
  const otherSheet = other.getByRole("dialog", { name: /Makan malam · Kami berdua/ });
  await otherSheet.getByRole("radio", { name: "Lewati" }).click();
  await otherSheet.getByRole("button", { name: "Simpan" }).click();
  await expect(otherSheet).toBeHidden();
  await other.waitForLoadState("networkidle");
  await other.close();
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(tier("Makan malam").getByText("Dilewati")).toBeVisible();

  // The suggestion's link carries the meal into "Masak apa sekarang?".
  await idea.getByRole("link", { name: "Atur waktu dan lihat semua ide" }).click();
  await expect(page).toHaveURL(/\/masak-apa\?slot=\w+&untuk=/);

  // Lunch for everyone, 30 minutes.
  await page.goto("/masak-apa?slot=siang&untuk=kecil,dewasa");
  await page.getByRole("radio", { name: "30 mnt" }).click();
  await expect(page.getByRole("heading", { name: /^\d+ ide untuk makan siang$/ })).toBeVisible();
  const cards = page.getByRole("article");
  await expect(cards.first()).toBeVisible();
  await expect(cards.first().getByText(/si kecil/i).first()).toBeVisible();
  await expect(page.getByText("Ikuti saran dokter anak atau tenaga kesehatan untuk kebutuhan gizi si kecil.")).toBeVisible();

  // Missing ingredients go to the shopping list.
  const withMissing = cards.filter({ has: page.getByRole("button", { name: "Tambah yang kurang ke belanja" }) }).first();
  const missingTitle = await withMissing.getByRole("heading").innerText();
  await withMissing.getByRole("button", { name: "Tambah yang kurang ke belanja" }).click();
  await expect(cards.filter({ has: page.getByRole("heading", { name: missingTitle, exact: true }) }).getByRole("status")).toContainText("daftar belanja");

  // Cook the first idea; finishing marks lunch for both groups.
  const first = cards.first();
  const dish = await first.getByRole("heading").innerText();
  await first.getByRole("link", { name: "Mulai masak" }).click();
  await expect(page).toHaveURL(/\/masak\/\d+\?porsi=2\.25&untuk=kecil\.siang,dewasa\.siang/);
  for (let i = 0; i < 20 && !(await page.getByRole("button", { name: "Selesai masak" }).isVisible()); i++) {
    await page.getByRole("button", { name: "Berikutnya →" }).click();
  }
  await page.getByRole("button", { name: "4 dari 5" }).click();
  await page.getByRole("button", { name: "Selesai masak" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(tier("Makan siang").getByText(dish)).toBeVisible();
  await expect(tier("Makan siang").getByText(/Bertiga · Dimasak/)).toBeVisible();

  // Shopping: ticking puts the item into Isi dapur; "Selesai belanja" clears ticked lines.
  const before = await kitchenCount(page);
  await page.goto("/belanja");
  await expect(page.getByRole("heading", { name: "Daftar belanja" })).toBeVisible();
  // The input is visually hidden; people tap the whole row (its label).
  await page.locator("label", { has: page.getByRole("checkbox") }).first().click();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.getByRole("checkbox").first()).toBeChecked();
  // "Harga di toko": note what a ticked item really cost.
  const priceButton = page.getByRole("button", { name: /^Harga sebenarnya / }).first();
  if (await priceButton.isVisible()) {
    await priceButton.click();
    await page.getByLabel(/^Harga .* di /).first().fill("12000");
    await page.getByRole("button", { name: "Simpan", exact: true }).click();
    await expect(page.getByText("Harga dicatat")).toBeVisible();
  }
  await page.getByRole("button", { name: "Salin untuk WhatsApp" }).click();
  await expect(page.getByText("Tersalin!")).toBeVisible();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("*Belanja Rantang*");
  expect(await kitchenCount(page)).toBe(before + 1);
  await page.goto("/belanja");
  await expect(page.getByRole("button", { name: "Selesai belanja" })).toBeVisible(); // list streamed in
  const lines = await page.getByRole("checkbox").count();
  await page.getByRole("button", { name: "Selesai belanja" }).click();
  await page.getByRole("button", { name: "Ya, bereskan" }).click();
  // The ticked line is gone (the list may now be empty).
  await expect(page.getByRole("checkbox")).toHaveCount(lines - 1);
  if (lines === 1) await expect(page.getByText("Daftar belanja kosong")).toBeVisible();

  // Isi dapur: an item kept in the freezer.
  await page.goto("/dapur");
  await page.getByRole("button", { name: "Tahu putih disimpan beku" }).click();
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.getByRole("button", { name: "Tahu putih disimpan beku" })).toHaveAttribute("aria-pressed", "true");

  // Isi dapur: two quick taps both stick.
  await page.goto("/dapur");
  const grid = page.getByRole("region", { name: "Tandai bahan yang ada" });
  const showAll = grid.getByRole("button", { name: /^Tampilkan semua/ });
  await showAll.click();
  // Focus goes to the first tile that was hidden (the 13th), not past all the new ones.
  await expect(grid.getByRole("listitem").nth(12).getByRole("button")).toBeFocused();
  await grid.getByRole("button", { name: "Kangkung" }).click();
  await grid.getByRole("button", { name: "Tauge" }).click();
  await expect(grid.getByRole("button", { name: "Tauge" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(1000);
  await page.reload();
  await showAll.click();
  await expect(grid.getByRole("button", { name: "Kangkung" })).toHaveAttribute("aria-pressed", "true");
  await expect(grid.getByRole("button", { name: "Tauge" })).toHaveAttribute("aria-pressed", "true");

  // Recipe detail: portions scale the ingredients; rating is saved.
  await page.goto("/resep");
  await page.getByRole("link", { name: "Sop ayam sayur" }).click();
  await expect(page.getByRole("heading", { name: "Sop ayam sayur" })).toBeVisible();
  const chicken = page.locator("#panel-bahan li", { hasText: "Ayam potong" });
  const q1 = await chicken.textContent();
  await page.getByRole("button", { name: "Tambah porsi" }).click();
  await expect(chicken).not.toHaveText(q1!);
  await page.getByRole("tab", { name: "Langkah" }).click();
  await expect(page.locator("#panel-langkah")).toContainText("Rebus ayam");
  await page.getByRole("button", { name: "4 dari 5" }).click();
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await expect(page.getByText(/Tersimpan/)).toBeVisible();

  // Cook mode marks the step where the toddler's portion is set aside (tumis kangkung: step 3).
  await page.goto("/resep");
  await page.getByRole("link", { name: "Tumis kangkung bawang putih" }).click();
  await page.getByRole("link", { name: "Mulai masak" }).click();
  await expect(page.getByRole("main").getByText("Sisihkan porsi si kecil di langkah 3, sebelum cabai masuk.")).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Berikutnya →" }).click();
  await expect(page.getByRole("main").getByText("Langkah 3 dari")).toBeVisible();
  await expect(page.getByRole("main").getByText("Sisihkan porsi si kecil di langkah ini.")).toBeVisible();

  // Recipe detail: "Bahan yang disiapkan" says what is missing; "Mau dicoba" feeds the shopping list.
  await page.goto("/resep");
  await page.getByRole("link", { name: "Sate lilit ikan" }).click();
  await expect(page.getByText("Bahan yang disiapkan")).toBeVisible();
  await expect(page.locator("#panel-bahan").getByText("Kurang").first()).toBeVisible();
  await page.getByRole("button", { name: "Mau dicoba" }).click();
  await expect(page.getByText(/Masuk daftar Mau dicoba/)).toBeVisible();
  await page.goto("/belanja");
  const want = page.getByRole("region", { name: "Mau dicoba" });
  await expect(want.getByRole("link", { name: "Sate lilit ikan" })).toBeVisible();
  await want.getByRole("button", { name: /Tambah yang kurang \(\d+\)/ }).click();
  await expect(want.getByRole("status")).toContainText("belanja");

  // Simpan resep: pasted text → review → a new ingredient → saved with its source link and a photo.
  await page.goto("/resep");
  await page.getByRole("link", { name: "Simpan resep" }).click();
  await page.getByLabel("Teks resep").fill(PASTED_RECIPE);
  await page.getByRole("button", { name: "Rapikan resep" }).click();
  await expect(page.getByText(/Ketemu judul, 5 bahan \(4 cocok katalog, 1 bahan baru\), dan 3 langkah/)).toBeVisible();
  await page.getByRole("button", { name: "Simpan resep" }).click();
  await expect(page.getByText(/Cocokkan atau buat dulu bahan: daun kari/)).toBeVisible();
  await page.getByRole("button", { name: "Buat bahan baru" }).click();
  await page.getByRole("button", { name: "Simpan bahan" }).click();
  await expect(page.getByText("Bahan baru", { exact: true })).toHaveCount(0);
  await page.locator('input[type="file"]').setInputFiles("e2e/fixtures/dish.png");
  await page.getByRole("button", { name: "Simpan resep" }).click();
  await expect(page.getByRole("heading", { name: "Ayam kecap daun kari" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lihat sumber resep ↗" })).toHaveAttribute("href", "https://cookpad.com/id/resep/999-ayam-kecap");
  await expect(page.getByText("Foto masakanmu")).toBeVisible();
  const photo = await page.locator("main figure img").first().getAttribute("src");
  expect((await page.request.get(photo!)).headers()["content-type"]).toMatch(/^image\//);
  await page.getByRole("button", { name: "Hapus foto" }).click();
  await expect(page.getByText("Tambah foto masakanmu")).toBeVisible();

  // Masak apa: a toddler snack slot offers the snacks bought before; one tap logs it.
  await page.goto("/masak-apa?slot=camilan_sore&untuk=kecil");
  await page.getByRole("group", { name: /Atau beli untuk si kecil/ }).getByRole("button", { name: "Puding susu" }).click();
  await expect(page.getByRole("heading", { name: "Menu hari ini" })).toBeVisible();
  await expect(tiers.getByText("Puding susu")).toHaveCount(2);

  // Prices: editing a price saves it.
  await page.goto("/kelola?tab=bahan");
  await page.getByRole("link", { name: "Bayam" }).click();
  await page.getByLabel("Harga (Rp)").first().fill("3500");
  await page.getByRole("button", { name: "Simpan", exact: true }).first().click();
  await expect(page.getByText("Rp3.500").first()).toBeVisible();

  // Backup export works.
  const res = await page.request.get("/api/export");
  expect(res.ok()).toBe(true);
  expect((await res.json()).app).toBe("rantang");

  // Without a toddler: onboarding skips the toddler rules and Hari ini shows only the adults.
  await page.goto("/mulai?langkah=1");
  await page.getByRole("button", { name: "Hapus balita 1" }).click();
  await page.getByRole("button", { name: "Lanjut" }).click();
  await expect(page.getByRole("heading", { name: "Alat dapur apa yang ada?" })).toBeVisible();
  await page.goto("/");
  await expect(tiers.getByRole("listitem")).toHaveCount(3);
  await expect(page.getByRole("radio", { name: "Si kecil" })).toHaveCount(0);

  // A changed Checkbox value is saved (visually hidden input toggled from its label).
  await page.goto("/kelola?tab=bahan");
  await page.getByRole("link", { name: "Wortel" }).click();
  await expect(page.getByRole("heading", { name: "Wortel" })).toBeVisible();
  const perishable = page.getByRole("checkbox", { name: "Cepat layu" });
  await expect(perishable).not.toBeChecked();
  await page.getByText("Cepat layu").click();
  await expect(perishable).toBeChecked();
  await page.getByRole("button", { name: "Simpan bahan" }).click();
  await expect(page.getByText("Bahan tersimpan.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Cepat layu" })).toBeChecked();

  // Kitchen sky follows the clock on an open page (18:29:30 WITA = sore → +61 s = malam, no reload).
  const todayWita = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Makassar" });
  const skyPage = await context.newPage();
  try {
    await skyPage.clock.install({ time: new Date(`${todayWita}T18:29:30+08:00`) });
    await skyPage.goto("/");
    await expect(skyPage.locator("[data-sky]")).toHaveAttribute("data-sky", "sore");
    await skyPage.clock.runFor(61_000);
    await expect(skyPage.locator("[data-sky]")).toHaveAttribute("data-sky", "malam");
  } finally {
    await skyPage.close();
  }

  // Masak apa is one continuous list: more ideas appear while scrolling until all are shown.
  await page.goto("/masak-apa?slot=siang&untuk=dewasa");
  const ideas = page.getByRole("heading", { name: /^\d+ ide untuk makan siang$/ });
  const total = Number((await ideas.innerText()).match(/\d+/)![0]);
  expect(total).toBeGreaterThan(10);
  const cookLinks = page.getByRole("link", { name: "Mulai masak" });
  await expect(cookLinks).toHaveCount(5);
  await expect(page.getByRole("button", { name: "Lihat saran lain" })).toHaveCount(0);
  await expect(async () => {
    await cookLinks.last().scrollIntoViewIfNeeded();
    expect(await cookLinks.count()).toBe(total);
  }).toPass({ timeout: 30_000 });
  await expect(page.getByText(`Semua ${total} ide sudah tampil.`)).toBeVisible();

  // Dapur: one button empties the kitchen after a confirmation; cancelling keeps everything.
  const inKitchen = await kitchenCount(page);
  expect(inKitchen).toBeGreaterThan(0);
  const clear = page.getByRole("button", { name: "Kosongkan dapur" });
  page.once("dialog", (d) => d.dismiss());
  await clear.click();
  await expect(page.getByRole("heading", { name: `Ada di dapur (${inKitchen})` })).toBeVisible();
  let question = "";
  page.once("dialog", (d) => {
    question = d.message();
    void d.accept();
  });
  await clear.click();
  await expect(page.getByText("Isi dapur dikosongkan.")).toBeVisible();
  expect(question).toContain(`${inKitchen} bahan`);
  await expect(page.getByRole("heading", { name: "Ada di dapur (0)" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Ada di dapur (0)" })).toBeVisible();
  await expect(clear).toHaveCount(0);

  await showAll.click();
  // Without a photo an ingredient shows its line icon (the name stays the button's label).
  await expect(page.getByRole("button", { name: "Tahu putih" }).locator("svg").first()).toBeVisible();
});
