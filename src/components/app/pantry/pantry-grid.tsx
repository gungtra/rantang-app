"use client";

import { IngredientThumb } from "@/components/app/common/ingredient-thumb";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Ingredient } from "@/db/schema";
import { Pop } from "@/components/motion/pop";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SearchField } from "@/components/ui/fields";
import { IconCategory, IconCheck } from "@/components/ui/icons";
import type { IngredientCategory } from "@/lib/constants";

const TABS: ("semua" | IngredientCategory)[] = ["semua", "protein", "sayur", "bumbu", "pokok", "kulkas"];
const TAB_LABELS: Record<(typeof TABS)[number], string> = {
  semua: "Semua",
  protein: "Protein",
  sayur: "Sayur",
  bumbu: "Bumbu",
  pokok: "Pokok",
  kulkas: "Kulkas",
};

export type PantryIngredient = Pick<Ingredient, "id" | "slug" | "name" | "icon" | "category">;

/** Tappable ingredient tiles with category filter and search (onboarding, "Masak apa sekarang?", Isi dapur). */
export function PantryGrid({
  ingredients,
  selected,
  onChange,
  stale = [],
  hint = "Ketuk bahan yang ada di dapur sekarang.",
  firstShown,
}: {
  ingredients: PantryIngredient[];
  selected: number[];
  onChange: (ids: number[]) => void;
  /** Selected items not confirmed for a while: marked "masih ada?". */
  stale?: number[];
  hint?: string;
  /** Show only this many tiles until the user asks for all, searches or picks a category. */
  firstShown?: number;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("semua");
  const [q, setQ] = useState("");
  const [showAll, setShowAll] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const query = q.trim().toLowerCase();
  const matching = ingredients.filter((i) => (tab === "semua" || i.category === tab) && (!query || i.name.toLowerCase().includes(query)));

  const canShorten = firstShown != null && tab === "semua" && !query && matching.length > firstShown;
  const shown = canShorten && !showAll ? matching.slice(0, firstShown) : matching;

  const toggleAll = () => {
    const next = !showAll;
    flushSync(() => setShowAll(next));
    // The new tiles come before the button: go to the first one, so keyboard and screen reader users do not miss them.
    if (next && firstShown != null) listRef.current?.children[firstShown]?.querySelector("button")?.focus();
  };

  return (
    <div className="@container space-y-3">
      {hint && <p className="text-ink-muted">{hint}</p>}
      <div role="group" aria-label="Kategori bahan" className="flex flex-wrap gap-1.5 md:gap-2">
        {TABS.map((t) => (
          <Chip key={t} pressed={tab === t} onPressedChange={() => setTab(t)} icon={t === "semua" ? undefined : <IconCategory category={t} size={16} />}>
            {TAB_LABELS[t]}
          </Chip>
        ))}
      </div>
      <SearchField label="Cari bahan" hideLabel value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Cari bahan…" />
      <ul ref={listRef} className="grid grid-cols-3 gap-2 @md:grid-cols-4 @xl:grid-cols-5 @3xl:grid-cols-6">
        {shown.map((i) => {
          const on = selected.includes(i.id);
          return (
            <li key={i.id}>
              <Pop active={on}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(on ? selected.filter((x) => x !== i.id) : [...selected, i.id])}
                  className={[
                    "focus-ring relative flex min-h-22 w-full flex-col items-center justify-center gap-1 rounded-md border p-2 text-center text-sm leading-tight transition-colors",
                    on ? "border-accent bg-accent-soft font-semibold text-accent-ink" : "border-line-strong/40 bg-surface text-ink hover:bg-surface-muted",
                  ].join(" ")}
                >
                  {on && (
                    <span aria-hidden className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-pill bg-accent text-ink-inverse">
                      <IconCheck size={14} />
                    </span>
                  )}
                  <IngredientThumb slug={i.slug} icon={i.icon} category={i.category} size="tile" />
                  {i.name}
                  {on && stale.includes(i.id) && (
                    <span className="rounded-pill border border-warning-border bg-warning-soft px-1.5 text-xs font-medium text-warning-ink">masih ada?</span>
                  )}
                </button>
              </Pop>
            </li>
          );
        })}
      </ul>
      {canShorten && (
        <Button variant="secondary" size="sm" onClick={toggleAll}>
          {showAll ? "Tampilkan lebih sedikit" : `Tampilkan semua (${matching.length})`}
        </Button>
      )}
      {shown.length === 0 && <p className="text-ink-muted">Tidak ada bahan dengan nama itu.</p>}
      <p className="text-sm text-ink-muted tabular-nums" aria-live="polite">
        {selected.length} bahan ditandai ada
      </p>
    </div>
  );
}
