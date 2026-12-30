"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import type { CookLog, Recipe } from "@/db/schema";
import { RecipeMedia } from "@/components/ui/recipe-media";
import { recipePhoto } from "@/lib/recipe-photo";
import { Button, buttonClasses } from "@/components/ui/button";
import { TextField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { Chip } from "@/components/ui/chip";
import { prepRows } from "@/lib/prep";
import { PhotoControl } from "./photo-control";
import { PrepChecklist } from "./prep-checklist";
import { IconBack, IconBaby, IconBook, IconChef, IconFlame, IconHeart, IconStar, IconStarFilled, IconTimer, IconWarning } from "@/components/ui/icons";
import { MacroBar } from "@/components/ui/macro-bar";
import { Pill } from "@/components/ui/pill";
import { RoleTag } from "@/components/ui/role-tag";
import { Stepper } from "@/components/ui/stepper";
import { Tabs } from "@/components/ui/tabs";
import { ToddlerBadge } from "@/components/ui/toddler-badge";
import { send, sendOrNotify } from "@/components/app/common/send";
import {
  COOK_STYLE_LABELS,
  DIET_LABELS,
  EQUIPMENT_LABELS,
  MEAL_TYPE_LABELS,
  NUTRITION_DISCLAIMER,
  TODDLER_DISCLAIMER,
  type BaseUnit,
  type DietPattern,
  type IngredientCategory,
  type ToddlerStatus,
} from "@/lib/constants";
import { formatMinutes } from "@/lib/format";
import { formatPortions } from "@/lib/portions";
import { logCookedAction, setFavoriteAction, setWantToTryAction } from "@/server/actions";
import { toDishKind } from "./dish-kind";

export interface RecipeDetailProps {
  recipe: Recipe;
  ingredients: {
    id: number;
    ingredientId: number;
    slug: string;
    name: string;
    icon: string | null;
    category: IngredientCategory;
    quantity: number;
    baseUnit: BaseUnit;
    altUnit: string | null;
    altUnitSize: number | null;
    note: string | null;
    optional: boolean;
  }[];
  logs: CookLog[];
  avgRating: number | null;
  householdServings: number;
  hasToddler: boolean;
  toddler: ToddlerStatus;
  /** One line from the family's toddler rules ("Sisihkan porsi si kecil di langkah 3…"). */
  toddlerAdvice: string | null;
  spicy: boolean;
  choking: string[];
  diets: DietPattern[];
  kitchenIds: number[];
}

type Tab = "bahan" | "langkah";

/**
 * Recipe detail. Mobile: one column. Tablet: info, toddler notes, rating | ingredients & steps.
 * Desktop: info | ingredients & steps | toddler notes & rating.
 */
export function RecipeDetail(props: RecipeDetailProps) {
  const { recipe, ingredients, toddler } = props;
  const [servings, setServings] = useState(props.householdServings);
  const [tab, setTab] = useState<Tab>("bahan");
  const [fav, setFav] = useOptimistic(recipe.isFavorite);
  const [want, setWant] = useOptimistic(recipe.wantToTryAt != null);
  const [, start] = useTransition();
  const tags = [...recipe.styles.map((s) => COOK_STYLE_LABELS[s]), ...props.diets.map((d) => DIET_LABELS[d])];

  return (
    <article className="space-y-4">
      <Link href="/resep" className="focus-ring -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-on-sky-muted hover:text-on-sky">
        <IconBack size={18} /> Semua resep
      </Link>

      <div
        className={[
          "grid grid-cols-[minmax(0,1fr)] gap-5",
          "[grid-template-areas:'hero'_'toddler'_'main'_'cooked']",
          "md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] md:grid-rows-[auto_auto_1fr] md:[grid-template-areas:'hero_main'_'toddler_main'_'cooked_main']",
          "lg:grid-cols-[20rem_minmax(0,1fr)_17.5rem] lg:grid-rows-[auto_1fr] lg:gap-6 lg:[grid-template-areas:'hero_main_toddler'_'hero_main_cooked']",
        ].join(" ")}
      >
        {/* Info */}
        <section aria-labelledby="judul-resep" className="surface-glass space-y-4 rounded-lg p-4 [grid-area:hero] lg:self-start">
          <div className="space-y-3">
            <RecipeMedia
              variant="hero"
              priority
              photo={recipePhoto(recipe)}
              illustration={toDishKind(recipe.illustration)}
              captionAction={<PhotoControl recipeId={recipe.id} hasOwnPhoto={recipe.photo != null} />}
            />
            <div className="min-w-0 space-y-2">
              <h1 id="judul-resep" className="font-heading text-title-lg leading-tight font-bold">
                {recipe.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <RoleTag role={recipe.role} />
                {props.spicy && (
                  <Pill tone="danger" icon={<IconFlame size={14} />}>
                    Pedas
                  </Pill>
                )}
              </div>
            </div>
          </div>
          <p className="text-ink-muted">{recipe.description}</p>
          {recipe.sourceUrl && /^https?:\/\//i.test(recipe.sourceUrl) && (
            <a href={recipe.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="focus-ring inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-accent-ink underline-offset-2 hover:underline">
              Lihat sumber resep ↗
            </a>
          )}
          <dl className="grid grid-cols-3 gap-2 text-center tabular-nums">
            <Fact label="Persiapan" value={formatMinutes(recipe.prepMinutes)} />
            <Fact label="Masak" value={formatMinutes(recipe.cookMinutes)} />
            <Fact label="Per porsi" value={`${recipe.calories} kkal`} />
          </dl>
          <div className="flex gap-2">
            <Link href={`/masak/${recipe.id}?porsi=${servings}`} className={buttonClasses({ variant: "primary", size: "lg", fullWidth: true })}>
              <IconChef size={20} /> Mulai masak
            </Link>
            <IconButton
              label={fav ? "Hapus dari favorit" : "Simpan ke favorit"}
              icon={<IconHeart size={20} className={fav ? "fill-current text-accent" : undefined} />}
              variant="secondary"
              size="lg"
              pressed={fav}
              onClick={() =>
                start(async () => {
                  setFav(!fav);
                  await sendOrNotify(() => setFavoriteAction(recipe.id, !fav));
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Chip
              pressed={want}
              icon={<IconBook size={18} />}
              onPressedChange={(on) =>
                start(async () => {
                  setWant(on);
                  await sendOrNotify(() => setWantToTryAction(recipe.id, on));
                })
              }
            >
              Mau dicoba
            </Chip>
            {want && <p className="text-sm text-ink-muted">Masuk daftar Mau dicoba — bahan yang kurang bisa masuk ke Belanja.</p>}
          </div>
          <section aria-labelledby="gizi" className="surface-inset space-y-2 rounded-md p-3.5">
            <h2 id="gizi" className="text-sm font-semibold">
              Gizi per porsi
            </h2>
            <MacroBar protein={recipe.protein} carbs={recipe.carbs} fat={recipe.fat} showLegend />
            <p className="text-xs text-ink-subtle">{NUTRITION_DISCLAIMER}</p>
          </section>
          <p className="text-sm text-ink-muted">
            {recipe.mealTypes.map((m) => MEAL_TYPE_LABELS[m]).join(" · ")}
            {tags.length > 0 && <> · {tags.join(" · ")}</>}
          </p>
          <Link href={`/kelola/resep/${recipe.id}`} className={buttonClasses({ variant: "ghost", size: "sm" })}>
            Ubah resep
          </Link>
        </section>

        {/* Toddler notes */}
        <section aria-labelledby="si-kecil" className="space-y-3 rounded-lg surface-glass p-4 [grid-area:toddler] lg:self-start">
          <h2 id="si-kecil" className="flex items-center gap-2 font-heading text-title-sm">
            <IconBaby size={20} /> Catatan versi si kecil
          </h2>
          <ToddlerBadge status={toddler} />
          {props.toddlerAdvice && <p className="font-semibold">{props.toddlerAdvice}</p>}
          {recipe.toddlerNotes.length > 0 ? (
            <ul className="list-disc space-y-1 pl-5 marker:text-ink-subtle">
              {recipe.toddlerNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          ) : (
            toddler === "tidak" && !props.toddlerAdvice && <p>Resep ini untuk orang dewasa. Siapkan menu lain untuk si kecil.</p>
          )}
          {props.choking.length > 0 && (
            <div role="note" className="space-y-1 rounded-md border border-danger-border bg-danger-soft p-3 text-danger-ink">
              <p className="flex items-center gap-1.5 font-semibold">
                <IconWarning size={18} /> Hati-hati tersedak
              </p>
              <ul className="list-disc space-y-0.5 pl-5">
                {props.choking.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-xs text-ink-subtle">Panduan umum, bukan nasihat medis. {TODDLER_DISCLAIMER}</p>
        </section>

        {/* Ingredients & steps */}
        <section aria-label="Bahan dan langkah" className="min-w-0 space-y-4 rounded-lg surface-glass p-4 [grid-area:main] md:self-start md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Stepper label="Porsi" value={servings} onChange={setServings} min={0.25} max={24} step={0.25} format={formatPortions} decrementLabel="Kurangi porsi" incrementLabel="Tambah porsi" />
            {servings !== props.householdServings && (
              <Button variant="ghost" size="sm" onClick={() => setServings(props.householdServings)}>
                Porsi keluarga ({formatPortions(props.householdServings)})
              </Button>
            )}
          </div>
          <Tabs<Tab>
            label="Isi resep"
            value={tab}
            onChange={setTab}
            items={[
              { id: "bahan", label: `Bahan (${ingredients.length})` },
              { id: "langkah", label: `Langkah (${recipe.steps.length})` },
            ]}
          />
          <div id="panel-bahan" role="tabpanel" aria-labelledby="tab-bahan" hidden={tab !== "bahan"} tabIndex={0} className="focus-ring rounded-md">
<p className="pt-1 text-sm text-ink-muted">
              <span className="font-semibold text-ink">Bahan yang disiapkan</span> · centang yang sudah siap
            </p>
            <PrepChecklist rows={prepRows(ingredients, servings, recipe.baseServings, new Set(props.kitchenIds))} recipeId={recipe.id} />
            <p className="pt-3 text-sm text-ink-muted">
              {recipe.equipment.length > 0 ? `Alat: ${recipe.equipment.map((e) => EQUIPMENT_LABELS[e]).join(", ")}` : "Tanpa alat masak."}
            </p>
          </div>
          <div id="panel-langkah" role="tabpanel" aria-labelledby="tab-langkah" hidden={tab !== "langkah"} tabIndex={0} className="focus-ring rounded-md">
            <ol className="space-y-4">
              {recipe.steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-accent-soft font-semibold text-accent-ink tabular-nums">
                    {i + 1}
                  </span>
                  <div className="space-y-1 pt-1">
                    <p className="max-w-[65ch]">{s.text}</p>
                    {s.minutes ? (
                      <p className="inline-flex items-center gap-1 text-sm text-ink-muted">
                        <IconTimer size={16} /> {s.minutes} menit
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Rating */}
        <div className="[grid-area:cooked] lg:self-start">
          <CookedForm recipeId={recipe.id} avgRating={props.avgRating} timesCooked={props.logs.length} />
        </div>
      </div>
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface-inset rounded-md px-2 py-2">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="font-semibold whitespace-nowrap">{value}</dd>
    </div>
  );
}

function CookedForm({ recipeId, avgRating, timesCooked }: { recipeId: number; avgRating: number | null; timesCooked: number }) {
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  return (
    <section aria-labelledby="sudah-dimasak" className="space-y-3 rounded-lg surface-glass p-4">
      <h2 id="sudah-dimasak" className="font-heading text-title-sm">
        Sudah dimasak?
      </h2>
      {avgRating != null && (
        <p className="text-sm text-ink-muted tabular-nums">
          Rata-rata {avgRating.toFixed(1)} dari 5 · {timesCooked}× dimasak
        </p>
      )}
      <fieldset>
        <legend className="mb-1 text-sm">Seberapa suka keluarga?</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <IconButton
              key={n}
              label={`${n} dari 5`}
              pressed={rating === n}
              variant="ghost"
              size="sm"
              onClick={() => setRating(n)}
              icon={n <= rating ? <IconStarFilled size={24} className="text-warning" /> : <IconStar size={24} />}
            />
          ))}
        </div>
      </fieldset>
      <TextField label="Catatan (opsional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Misal: kurangi garam" />
      <Button
        variant="secondary"
        fullWidth
        disabled={rating === 0}
        loading={pending}
        onClick={() =>
          start(async () => {
            const res = await send(() => logCookedAction({ recipeId, rating, note: note || undefined }));
            setMsg({ ok: res.ok, text: res.message ?? "" });
            if (res.ok) {
              setRating(0);
              setNote("");
            }
          })
        }
      >
        Simpan
      </Button>
      <p role="status" className={`min-h-5 text-sm font-medium ${msg?.ok === false ? "text-danger-ink" : "text-success-ink"}`}>
        {msg?.text}
      </p>
    </section>
  );
}
