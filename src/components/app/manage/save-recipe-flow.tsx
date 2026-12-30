"use client";

import Link from "next/link";
import { useState } from "react";
import type { Ingredient } from "@/db/schema";
import { Button, buttonClasses } from "@/components/ui/button";
import { TextArea } from "@/components/ui/fields";
import { IconChef } from "@/components/ui/icons";
import { InlineMessage } from "@/components/ui/inline-message";
import { MAX_PASTE, parseRecipeText } from "@/lib/recipe-parser";
import { draftRow } from "./draft-fields";
import { RecipeForm, type RecipeDraft } from "./recipe-form";

const PLACEHOLDER = "Perkedel Jagung\n\nBahan:\n2 buah jagung manis, sisir\n1 butir telur\n...\n\nLangkah:\n1. Haluskan bumbu...";

/** "Simpan resep": paste recipe text from anywhere, tidy it up locally, review it in the recipe form. */
export function SaveRecipeFlow({ ingredients }: { ingredients: Ingredient[] }) {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<RecipeDraft | null>(null);
  const [round, setRound] = useState(0);

  const tidy = () => {
    const parsed = parseRecipeText(text, ingredients);
    setDraft({
      name: parsed.name,
      description: parsed.description,
      steps: parsed.steps,
      splitStep: parsed.splitStep,
      spicyFromStart: parsed.spicyFromStart,
      sourceUrl: parsed.sourceUrl,
      rows: parsed.ingredients
        .filter((i) => i.ingredientId != null)
        .map((i) => draftRow(i, i.ingredientId!, i.baseQuantity)),
      pending: parsed.ingredients.filter((i) => i.ingredientId == null),
    });
    setRound((r) => r + 1);
  };

  if (!draft) {
    return (
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.35fr)_18rem] lg:grid-cols-[minmax(0,1.4fr)_21rem] lg:gap-6">
        <section className="space-y-4 rounded-lg surface-glass p-4 md:p-5">
          <p className="text-ink-muted">Tempel teks resep dari WhatsApp, catatan, atau media sosial. Rantang merapikannya di perangkatmu — tidak mengambil dari internet.</p>
          <TextArea
            label="Teks resep"
            rows={10}
            placeholder={PLACEHOLDER}
            hint="Tip: pisahkan bagian Bahan dan Langkah di baris baru biar makin rapi."
            value={text}
            maxLength={MAX_PASTE}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Button variant="primary" size="lg" icon={<IconChef size={20} />} disabled={!text.trim()} onClick={tidy} className="w-full sm:w-auto">
              Rapikan resep
            </Button>
            <Link href="/kelola/resep/baru" className={`${buttonClasses({ variant: "ghost", size: "lg" })} w-full sm:w-auto`}>
              Tulis manual dari kosong
            </Link>
          </div>
        </section>
        <aside className="space-y-2 rounded-lg surface-glass-muted border p-4 text-sm">
          <p className="font-semibold text-ink">Format yang mudah dibaca</p>
          <p className="text-ink-muted">Judul di baris pertama, lalu bagian “Bahan” dan “Cara membuat”. Satu bahan atau satu langkah per baris.</p>
          <p className="text-ink-muted">Link sumber (kalau ada) disimpan sebagai tautan saja.</p>
        </aside>
      </div>
    );
  }

  const found = draft.rows.length + draft.pending.length;
  const nothing = found === 0 && draft.steps.length === 0;
  return (
    <div className="space-y-4">
      <InlineMessage tone={nothing || draft.pending.length > 0 ? "warning" : "success"}>
        {nothing
          ? "Belum ketemu daftar bahan atau langkahnya secara otomatis. Teks aslinya tetap ada di bawah supaya mudah dirapikan."
          : `Ketemu ${draft.name ? "judul, " : ""}${found} bahan (${draft.rows.length} cocok katalog, ${draft.pending.length} bahan baru), dan ${draft.steps.length} langkah. Cek dulu sebelum disimpan ya.`}
      </InlineMessage>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => setDraft(null)}>
          Ubah teks tempelan
        </Button>
      </div>
      <details className="rounded-lg surface-glass p-4" open={nothing}>
        <summary className="focus-ring cursor-pointer rounded-sm font-semibold">Lihat teks asli</summary>
        <pre className="mt-3 max-h-80 overflow-auto font-sans text-sm whitespace-pre-wrap text-ink-muted">{text}</pre>
      </details>
      <RecipeForm key={round} recipe={null} rows={[]} ingredients={ingredients} draft={draft} />
    </div>
  );
}
