"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { RecipeMedia } from "@/components/ui/recipe-media";
import { recipePhoto } from "@/lib/recipe-photo";
import { EmptyIllustration } from "@/components/illustrations/empty-illustration";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SearchField } from "@/components/ui/fields";
import { IconBaby, IconBook, IconHeart, IconStarFilled } from "@/components/ui/icons";
import { RoleTag } from "@/components/ui/role-tag";
import { ToddlerBadge } from "@/components/ui/toddler-badge";
import { MEAL_TYPE_LABELS, MEAL_TYPES, RECIPE_ROLE_LABELS, RECIPE_ROLES, type MealType, type RecipeRole } from "@/lib/constants";
import type { RecipeListItem } from "@/server/queries";
import { toDishKind } from "./dish-kind";

export function RecipeList({ recipes }: { recipes: RecipeListItem[] }) {
  const [q, setQ] = useState("");
  const [meal, setMeal] = useState<MealType | null>(null);
  const [role, setRole] = useState<RecipeRole | null>(null);
  const [toddlerOnly, setToddlerOnly] = useState(false);
  const [favOnly, setFavOnly] = useState(false);
  const [wantOnly, setWantOnly] = useState(false);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return recipes.filter(
      (r) =>
        (!query || r.name.toLowerCase().includes(query) || r.description.toLowerCase().includes(query)) &&
        (!meal || r.mealTypes.includes(meal)) &&
        (!role || r.role === role) &&
        (!toddlerOnly || r.toddler !== "tidak") &&
        (!favOnly || r.isFavorite) &&
        (!wantOnly || r.wantToTry),
    );
  }, [recipes, q, meal, role, toddlerOnly, favOnly, wantOnly]);

  const reset = () => {
    setQ("");
    setMeal(null);
    setRole(null);
    setToddlerOnly(false);
    setFavOnly(false);
    setWantOnly(false);
  };
  const filtered = q || meal || role || toddlerOnly || favOnly || wantOnly;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
      <section aria-label="Cari dan saring resep" className="space-y-3.5 rounded-lg surface-glass p-3.5 sticky-panel md:self-start md:p-4">
        <SearchField label="Cari resep" hideLabel value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Cari sop, tempe, kemangi…" />
        <FilterGroup label="Waktu makan">
          {MEAL_TYPES.map((m) => (
            <Chip key={m} pressed={meal === m} onPressedChange={(on) => setMeal(on ? m : null)}>
              {MEAL_TYPE_LABELS[m]}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Jenis">
          {RECIPE_ROLES.map((r) => (
            <Chip key={r} pressed={role === r} onPressedChange={(on) => setRole(on ? r : null)}>
              {RECIPE_ROLE_LABELS[r]}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup label="Lainnya">
          <Chip pressed={toddlerOnly} onPressedChange={setToddlerOnly} icon={<IconBaby size={16} />}>
            Bisa untuk si kecil
          </Chip>
          <Chip pressed={favOnly} onPressedChange={setFavOnly} icon={<IconHeart size={16} />}>
            Favorit
          </Chip>
          <Chip pressed={wantOnly} onPressedChange={setWantOnly} icon={<IconBook size={16} />}>
            Mau dicoba
          </Chip>
        </FilterGroup>
      </section>

      <div className="@container min-w-0 space-y-3">
        <p className="text-sm text-on-sky-muted tabular-nums" aria-live="polite">
          {shown.length} resep
        </p>
        {shown.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-lg surface-glass p-6 text-center">
            <EmptyIllustration kind="cari" size={140} />
            <p className="font-heading text-title-sm">Belum ketemu resep yang cocok</p>
            <p className="text-ink-muted">Coba kata kunci lain atau longgarkan saringannya.</p>
            {filtered && (
              <Button variant="secondary" onClick={reset}>
                Hapus semua saringan
              </Button>
            )}
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 @md:grid-cols-2 @3xl:grid-cols-3">
            {shown.map((r) => (
              <li key={r.id}>
                <RecipeCard recipe={r} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="space-y-2">
      <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">{label}</p>
      <div className="flex flex-wrap gap-1.5 md:gap-2">{children}</div>
    </div>
  );
}

/**
 * The card's photo: decorative (the heading names the dish), with the credit as plain text: a link
 * there would sit under the card's stretched link. The recipe page links the source.
 */
function cardPhoto(r: { slug: string; name: string; photo: string | null }) {
  const p = recipePhoto(r);
  return p && { ...p, alt: "", credit: p.credit && { author: p.credit.author, licence: p.credit.licence, label: p.credit.label } };
}

export function RecipeCard({ recipe: r, extra }: { recipe: Pick<RecipeListItem, "id" | "slug" | "photo" | "name" | "description" | "minutes" | "calories" | "role" | "illustration" | "isFavorite" | "toddler" | "rating">; extra?: React.ReactNode }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg surface-glass rantang-card-interactive p-0">
      <RecipeMedia variant="card" photo={cardPhoto(r)} illustration={toDishKind(r.illustration)} className="max-h-48 min-h-40 rounded-none" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 p-3.5 md:p-4">
        <h3 className="font-heading text-title-sm leading-snug">
          <Link href={`/resep/${r.id}`} className="focus-ring rounded-xs after:absolute after:inset-0 after:rounded-lg hover:text-accent-ink">
            {r.name}
          </Link>
          {r.isFavorite && (
            <span className="ml-1.5 inline-flex align-middle text-accent" title="Favorit">
              <IconHeart size={16} title="Favorit" />
            </span>
          )}
        </h3>
        <p className="line-clamp-2 text-sm text-ink-muted">{r.description}</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted tabular-nums">
          <RoleTag role={r.role} />
          <span className="whitespace-nowrap">
            {r.minutes} menit <span aria-hidden>·</span> {r.calories} kkal
          </span>
          {r.rating != null && (
            <span className="inline-flex items-center gap-0.5">
              <IconStarFilled size={14} className="text-warning" />
              <span className="sr-only">Rating </span>
              {r.rating.toFixed(1)}
            </span>
          )}
        </div>
        <ToddlerBadge status={r.toddler} compact />
        {extra}
      </div>
    </article>
  );
}
