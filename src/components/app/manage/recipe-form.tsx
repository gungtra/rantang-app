"use client";

import { IngredientThumb } from "@/components/app/common/ingredient-thumb";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import type { Ingredient, Recipe, RecipeIngredient } from "@/db/schema";
import {
  BASE_UNIT_LABELS,
  COOK_METHOD_LABELS,
  COOK_METHODS,
  COOK_STYLE_LABELS,
  COOK_STYLES,
  EQUIPMENT,
  EQUIPMENT_LABELS,
  MAIN_PROTEIN_LABELS,
  MAIN_PROTEINS,
  MEAL_TYPE_LABELS,
  MEAL_TYPES,
  RECIPE_ROLE_LABELS,
  RECIPE_ROLES,
  TODDLER_STATUS_LABELS,
  TODDLER_STATUSES,
  type CookMethod,
  type CookStyle,
  type Equipment,
  type MainProtein,
  type MealType,
  type RecipeRole,
  type ToddlerStatus,
} from "@/lib/constants";
import type { RecipeInput } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { NumberField, SelectField, TextArea, TextField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { IconClose, IconPlus } from "@/components/ui/icons";
import { InlineMessage } from "@/components/ui/inline-message";
import { send } from "@/components/app/common/send";
import { saveRecipeAction } from "@/server/actions";
import type { ParsedIngredient } from "@/lib/recipe-parser";
import { uploadPhoto } from "../recipe/photo-control";
import { COOK_METHOD_DISH } from "../recipe/dish-kind";
import { NewPhotoField, PendingIngredients } from "./draft-fields";

export type Row = { ingredientId: number; quantity: string; note: string; optional: boolean };

/** A recipe read from pasted text ("Simpan resep"), to be reviewed before saving. */
export interface RecipeDraft {
  name: string;
  description: string;
  steps: string[];
  splitStep: number | null;
  /** Chili or MSG goes in at step 1: suggest "Tidak untuk si kecil" instead of a set-aside step. */
  spicyFromStart?: boolean;
  sourceUrl: string | null;
  /** Lines matched to the catalogue. */
  rows: Row[];
  /** Lines not matched yet ("Bahan baru"): saving waits until each is matched or created. */
  pending: ParsedIngredient[];
}

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export function RecipeForm({
  recipe,
  rows: initialRows,
  ingredients,
  draft,
}: {
  recipe: Recipe | null;
  rows: RecipeIngredient[];
  ingredients: Ingredient[];
  draft?: RecipeDraft;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(recipe?.name ?? draft?.name ?? "");
  const [description, setDescription] = useState(recipe?.description ?? draft?.description ?? "");
  const [sourceUrl, setSourceUrl] = useState(recipe?.sourceUrl ?? draft?.sourceUrl ?? "");
  const [unmatched, setUnmatched] = useState<ParsedIngredient[]>(draft?.pending ?? []);
  const [photo, setPhoto] = useState<File | null>(null);
  /** Set after the first save, so a retry after a failed photo upload updates instead of duplicating. */
  const [savedId, setSavedId] = useState<number | null>(null);
  const [prepMinutes, setPrep] = useState(recipe?.prepMinutes ?? 10);
  const [cookMinutes, setCook] = useState(recipe?.cookMinutes ?? 20);
  const [baseServings, setServings] = useState(recipe?.baseServings ?? 4);
  const [role, setRole] = useState<RecipeRole>(recipe?.role ?? "lauk");
  const [mealTypes, setMealTypes] = useState<MealType[]>(recipe?.mealTypes ?? ["siang", "malam"]);
  const [equipment, setEquipment] = useState<Equipment[]>(recipe?.equipment ?? ["kompor"]);
  const [styles, setStyles] = useState<CookStyle[]>(recipe?.styles ?? []);
  const [mainProtein, setMainProtein] = useState<MainProtein>(recipe?.mainProtein ?? "campur");
  const [cookMethod, setCookMethod] = useState<CookMethod>(recipe?.cookMethod ?? "tumis");
  const [calories, setCalories] = useState(recipe?.calories ?? 250);
  const [protein, setProtein] = useState(recipe?.protein ?? 10);
  const [carbs, setCarbs] = useState(recipe?.carbs ?? 20);
  const [fat, setFat] = useState(recipe?.fat ?? 10);
  const [toddler, setToddler] = useState<ToddlerStatus>(recipe?.toddler ?? (draft?.spicyFromStart ? "tidak" : "sesuaikan"));
  const [toddlerNotes, setToddlerNotes] = useState(
    recipe?.toddlerNotes.join("\n") ??
      (draft?.spicyFromStart ? "Cabai atau penyedap sudah masuk di langkah pertama (lewat bumbu). Masak terpisah untuk si kecil." : ""),
  );
  const [splitStep, setSplitStep] = useState<number | null>(recipe ? recipe.toddlerSplitStep : (draft?.splitStep ?? null));
  const [leftoverFriendly, setLeftover] = useState(recipe?.leftoverFriendly ?? false);
  const [servedWithRice, setRice] = useState(recipe?.servedWithRice ?? true);
  const [steps, setSteps] = useState<{ text: string; minutes: string }[]>(
    recipe?.steps.map((s) => ({ text: s.text, minutes: s.minutes ? String(s.minutes) : "" })) ??
      (draft?.steps.length ? draft.steps.map((text) => ({ text, minutes: "" })) : [{ text: "", minutes: "" }]),
  );
  const [rows, setRows] = useState<Row[]>(
    draft && !recipe
      ? draft.rows
      : initialRows.map((r) => ({ ingredientId: r.ingredientId, quantity: String(r.quantity), note: r.note ?? "", optional: r.optional })),
  );
  const [addId, setAddId] = useState("");

  const unitOf = (id: number) => {
    const ing = ingredients.find((i) => i.id === id);
    return ing ? BASE_UNIT_LABELS[ing.baseUnit] : "";
  };

  const filledSteps = steps.filter((s) => s.text.trim()).length;

  const submit = () =>
    start(async () => {
      setError(null);
      if (unmatched.length > 0) {
        setError(`Cocokkan atau buat dulu bahan: ${unmatched.map((p) => p.name || p.raw).join(", ")}.`);
        return;
      }
      const noAmount = rows.filter((r) => !(Number(r.quantity) > 0)).map((r) => ingredients.find((x) => x.id === r.ingredientId)?.name ?? "bahan");
      if (noAmount.length > 0) {
        setError(`Isi dulu jumlah untuk: ${noAmount.join(", ")}.`);
        return;
      }
      const input: RecipeInput = {
        id: recipe?.id ?? savedId ?? undefined,
        sourceUrl: sourceUrl.trim() || null,
        name,
        description,
        prepMinutes,
        cookMinutes,
        baseServings,
        role,
        mealTypes,
        equipment,
        styles,
        mainProtein,
        cookMethod,
        calories,
        protein,
        carbs,
        fat,
        toddler,
        toddlerNotes: toddlerNotes.split("\n").map((s) => s.trim()).filter(Boolean),
        toddlerSplitStep: splitStep != null && splitStep <= filledSteps ? splitStep : null,
        leftoverFriendly,
        servedWithRice,
        steps: steps.filter((s) => s.text.trim()).map((s) => ({ text: s.text.trim(), minutes: s.minutes ? Number(s.minutes) : null })),
        ingredients: rows.map((r) => ({ ingredientId: r.ingredientId, quantity: Number(r.quantity), note: r.note || null, optional: r.optional })),
      };
      const res = await send(() => saveRecipeAction(input));
      if (!res.ok || !res.id) {
        setError(res.message ?? "Resep belum tersimpan. Coba lagi.");
        return;
      }
      setSavedId(res.id);
      if (photo) {
        const photoError = await uploadPhoto(res.id, photo);
        if (photoError) {
          setError(`Resep tersimpan, tapi fotonya belum: ${photoError}`);
          setPhoto(null);
          return;
        }
      }
      router.push(`/resep/${res.id}`);
    });

  const num = (setter: (n: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) => setter(Number(e.target.value));

  const setRow = (i: number, patch: Partial<Row>) => setRows(rows.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const setStep = (i: number, patch: Partial<(typeof steps)[number]>) => setSteps(steps.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const options = <T extends string>(values: readonly T[], labels: Record<T, string>) => values.map((v) => ({ value: v, label: labels[v] }));

  return (
    <form
      className="pb-24"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="space-y-4">
          <FormSection title="Tentang resep">
            <TextField label="Nama resep" value={name} onChange={(e) => setName(e.target.value)} required />
            <TextArea label="Deskripsi singkat" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
            <TextField
              type="url"
              label="Link sumber (opsional)"
              placeholder="https://…"
              hint="Disimpan sebagai tautan saja — Rantang tidak membuka atau menyalin halaman ini."
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
            />
            {!recipe && <NewPhotoField file={photo} onChange={setPhoto} illustration={COOK_METHOD_DISH[cookMethod]} />}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              <NumberField label="Persiapan" suffix="menit" min={0} value={prepMinutes} onChange={num(setPrep)} />
              <NumberField label="Masak" suffix="menit" min={0} value={cookMinutes} onChange={num(setCook)} />
              <NumberField label="Porsi dasar" suffix="porsi" min={1} value={baseServings} onChange={num(setServings)} />
              <SelectField label="Jenis" value={role} onChange={(e) => setRole(e.target.value as RecipeRole)} options={options(RECIPE_ROLES, RECIPE_ROLE_LABELS)} />
              <SelectField label="Protein utama" value={mainProtein} onChange={(e) => setMainProtein(e.target.value as MainProtein)} options={options(MAIN_PROTEINS, MAIN_PROTEIN_LABELS)} />
              <SelectField label="Cara masak" value={cookMethod} onChange={(e) => setCookMethod(e.target.value as CookMethod)} options={options(COOK_METHODS, COOK_METHOD_LABELS)} />
            </div>
          </FormSection>

          <FormSection title={`Bahan untuk ${baseServings} porsi`}>
            {unmatched.length > 0 && (
              <PendingIngredients
                pending={unmatched}
                ingredients={ingredients}
                onResolve={(p, row) => {
                  setUnmatched((list) => list.filter((x) => x !== p));
                  if (row) setRows((list) => [...list, row]);
                }}
              />
            )}
            {rows.length === 0 && unmatched.length === 0 && <p className="text-ink-muted">Belum ada bahan.</p>}
            <ul className="divide-y divide-line">
              {rows.map((r, i) => {
                const ing = ingredients.find((x) => x.id === r.ingredientId);
                return (
                  <li key={`${r.ingredientId}-${i}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 gap-y-2 py-3 first:pt-0 sm:grid-cols-[minmax(0,1fr)_7rem_9rem_auto_auto]">
                    <p className="col-span-2 flex items-center gap-2 self-center font-semibold sm:col-span-1">
                      {ing && <IngredientThumb slug={ing.slug} icon={ing.icon} category={ing.category} size="inline" />}
                      {ing?.name}
                    </p>
                    <TextField label={`Jumlah (${unitOf(r.ingredientId)})`} inputMode="decimal" value={r.quantity} onChange={(e) => setRow(i, { quantity: e.target.value })} aria-label={`Jumlah (${unitOf(r.ingredientId)}) ${ing?.name ?? ""}`} />
                    <TextField label="Catatan" value={r.note} onChange={(e) => setRow(i, { note: e.target.value })} placeholder="iris tipis" aria-label={`Catatan ${ing?.name ?? ""}`} />
                    <Checkbox
                      checked={r.optional}
                      onCheckedChange={(optional) => setRow(i, { optional })}
                      label={<span className="text-sm font-normal whitespace-nowrap">opsional</span>}
                      aria-label={ing?.name ? `opsional ${ing.name}` : "opsional"}
                      className="w-auto! items-center! gap-2! justify-self-start px-2!"
                    />
                    <IconButton label={`Hapus ${ing?.name ?? "bahan"}`} icon={<IconClose size={18} />} variant="ghost" onClick={() => setRows(rows.filter((_, j) => j !== i))} />
                  </li>
                );
              })}
            </ul>
            <div className="flex items-end gap-2 border-t border-line pt-4">
              <SelectField
                label="Tambah bahan"
                value={addId}
                onChange={(e) => setAddId(e.target.value)}
                placeholder="Pilih bahan…"
                options={ingredients.map((i) => ({ value: String(i.id), label: i.name }))}
                className="flex-1"
              />
              <Button
                variant="secondary"
                icon={<IconPlus size={18} />}
                disabled={!addId}
                onClick={() => {
                  setRows([...rows, { ingredientId: Number(addId), quantity: "", note: "", optional: false }]);
                  setAddId("");
                }}
              >
                Tambah
              </Button>
            </div>
          </FormSection>

          <FormSection title="Langkah">
            <ol className="space-y-4">
              {steps.map((s, i) => (
                <li key={i} className="grid grid-cols-[minmax(0,1fr)_6.5rem_auto] items-end gap-2">
                  <TextArea label={`Langkah ${i + 1}`} value={s.text} onChange={(e) => setStep(i, { text: e.target.value })} rows={2} className="col-span-3 sm:col-span-1" />
                  <TextField label="Timer" inputMode="numeric" value={s.minutes} onChange={(e) => setStep(i, { minutes: e.target.value.replace(/\D/g, "") })} trailing={<span className="text-sm text-ink-muted">mnt</span>} aria-label={`Timer langkah ${i + 1} (menit)`} className="col-start-2 sm:col-start-auto" />
                  <IconButton label={`Hapus langkah ${i + 1}`} icon={<IconClose size={18} />} variant="ghost" onClick={() => setSteps(steps.filter((_, j) => j !== i))} />
                </li>
              ))}
            </ol>
            <Button variant="secondary" size="sm" icon={<IconPlus size={16} />} onClick={() => setSteps([...steps, { text: "", minutes: "" }])}>
              Langkah
            </Button>
          </FormSection>
        </div>

        <div className="space-y-4">
          <FormSection title="Kapan & dengan apa">
            <ChipGroup legend="Waktu makan" options={options(MEAL_TYPES, MEAL_TYPE_LABELS)} value={mealTypes} onToggle={(v) => setMealTypes(toggle(mealTypes, v))} />
            <ChipGroup legend="Alat yang dibutuhkan" options={options(EQUIPMENT, EQUIPMENT_LABELS)} value={equipment} onToggle={(v) => setEquipment(toggle(equipment, v))} />
            <ChipGroup legend="Gaya masak" options={options(COOK_STYLES, COOK_STYLE_LABELS)} value={styles} onToggle={(v) => setStyles(toggle(styles, v))} />
            <div className="space-y-1">
              <Checkbox checked={leftoverFriendly} onCheckedChange={setLeftover} label="Enak dihangatkan untuk makan berikutnya" />
              <Checkbox checked={servedWithRice} onCheckedChange={setRice} label="Dimakan dengan nasi" />
            </div>
          </FormSection>

          <FormSection title="Gizi per porsi (perkiraan)">
            <div className="grid grid-cols-2 gap-3">
              <NumberField label="Kalori" suffix="kkal" min={0} value={calories} onChange={num(setCalories)} />
              <NumberField label="Protein" suffix="g" min={0} value={protein} onChange={num(setProtein)} />
              <NumberField label="Karbohidrat" suffix="g" min={0} value={carbs} onChange={num(setCarbs)} />
              <NumberField label="Lemak" suffix="g" min={0} value={fat} onChange={num(setFat)} />
            </div>
          </FormSection>

          <FormSection title="Versi si kecil">
            <SelectField label="Status untuk si kecil" value={toddler} onChange={(e) => setToddler(e.target.value as ToddlerStatus)} options={options(TODDLER_STATUSES, TODDLER_STATUS_LABELS)} />
            <TextArea label="Catatan (satu per baris)" value={toddlerNotes} onChange={(e) => setToddlerNotes(e.target.value)} rows={3} placeholder="Ambil porsi anak sebelum cabai dan garam dimasukkan" />
            <SelectField
              label="Sisihkan porsi si kecil di langkah"
              hint="Langkah sebelum cabai, penyedap, garam, atau gula masuk. Dipakai untuk saran yang mengikuti aturan si kecil."
              value={splitStep != null && splitStep <= filledSteps ? String(splitStep) : ""}
              onChange={(e) => setSplitStep(e.target.value ? Number(e.target.value) : null)}
              options={[
                { value: "", label: "Tidak perlu / belum tahu" },
                ...Array.from({ length: filledSteps }, (_, i) => ({ value: String(i + 1), label: `Langkah ${i + 1}` })),
              ]}
            />
          </FormSection>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(var(--space-bottom-nav)+env(safe-area-inset-bottom))] z-20 border-t surface-glass-strong md:sticky md:bottom-0 md:mt-4 md:rounded-lg md:border">
        <div className="mx-auto flex max-w-[var(--space-content-max)] items-center gap-3 px-4 py-3">
          {error ? (
            <InlineMessage tone="danger" role="alert">
              {error}
            </InlineMessage>
          ) : (
            <p className="hidden text-sm text-ink-muted sm:block">Resep tersimpan dipakai saat menu disusun ulang.</p>
          )}
          <Button type="submit" variant="primary" size="lg" loading={pending} className="ml-auto">
            Simpan resep
          </Button>
        </div>
      </div>
    </form>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-4 rounded-lg surface-glass p-4 md:p-5">
      <h2 id={id} className="font-heading text-title-sm">
        {title}
      </h2>
      {children}
    </section>
  );
}

function ChipGroup<T extends string>({ legend, options, value, onToggle }: { legend: string; options: { value: T; label: string }[]; value: T[]; onToggle: (v: T) => void }) {
  return (
    <div role="group" aria-label={legend} className="space-y-2">
      <p className="text-sm font-semibold">{legend}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o.value} pressed={value.includes(o.value)} onPressedChange={() => onToggle(o.value)}>
            {o.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}
