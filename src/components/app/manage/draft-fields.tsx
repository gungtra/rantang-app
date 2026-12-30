"use client";

import { useEffect, useState, useTransition } from "react";
import type { Ingredient } from "@/db/schema";
import type { DishKind } from "@/components/illustrations/dish-illustration";
import { Button } from "@/components/ui/button";
import { PhotoPicker } from "@/components/ui/photo-picker";
import { SelectField, TextField } from "@/components/ui/fields";
import { Pill } from "@/components/ui/pill";
import { send } from "@/components/app/common/send";
import { BASE_UNIT_LABELS, BASE_UNITS, INGREDIENT_CATEGORIES, INGREDIENT_CATEGORY_LABELS, type BaseUnit, type IngredientCategory } from "@/lib/constants";
import { baseQuantityFor, type ParsedIngredient } from "@/lib/recipe-parser";
import { saveIngredientAction } from "@/server/actions";
import type { Row } from "./recipe-form";

const LIQUID = /^(liter|ltr|l|ml|cc|gelas|cup|mangkok|mangkuk)$/;
const WEIGHT = /^(kg|kilogram|kilo|gram|gr|grm|g|ons|sdm|sdt|sendok makan|sendok teh|sejumput|genggam)$/;

function guessUnit(p: ParsedIngredient): BaseUnit {
  if (!p.unit) return "pcs";
  if (LIQUID.test(p.unit)) return "ml";
  if (WEIGHT.test(p.unit)) return "g";
  return "pcs";
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * A form row from a parsed line. "Secukupnya" (no amount) becomes 1 base unit with the word kept in
 * the note; an amount that can't be converted stays empty so the form asks for it.
 */
export function draftRow(p: ParsedIngredient, ingredientId: number, qty: number | null): Row {
  if (p.quantity == null) return { ingredientId, quantity: "1", note: [p.note, "secukupnya"].filter(Boolean).join(", "), optional: p.optional };
  return { ingredientId, quantity: qty == null ? "" : String(Math.round(qty * 100) / 100), note: p.note ?? "", optional: p.optional };
}

function toRow(p: ParsedIngredient, ingredientId: number, unit: Pick<Ingredient, "baseUnit" | "altUnit" | "altUnitSize">): Row {
  return draftRow(p, ingredientId, baseQuantityFor(p, unit));
}

/** "Bahan baru": pasted lines that matched nothing in the catalogue. Match each, create it, or skip it. */
export function PendingIngredients({
  pending,
  ingredients,
  onResolve,
}: {
  pending: ParsedIngredient[];
  ingredients: Ingredient[];
  onResolve: (p: ParsedIngredient, row: Row | null) => void;
}) {
  return (
    <ul className="space-y-3">
      {pending.map((p, i) => (
        <PendingRow key={`${p.raw}-${i}`} p={p} ingredients={ingredients} onResolve={(row) => onResolve(p, row)} />
      ))}
    </ul>
  );
}

function PendingRow({ p, ingredients, onResolve }: { p: ParsedIngredient; ingredients: Ingredient[]; onResolve: (row: Row | null) => void }) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState(capitalise(p.name || p.raw));
  const [category, setCategory] = useState<IngredientCategory>("bumbu");
  const [baseUnit, setBaseUnit] = useState<BaseUnit>(guessUnit(p));
  const [error, setError] = useState<string | null>(null);
  const [saving, start] = useTransition();

  return (
    <li className="space-y-3 rounded-md border border-warning-border bg-warning-soft/40 p-3">
      <p className="flex flex-wrap items-center gap-2">
        <Pill tone="warning">Bahan baru</Pill>
        <span className="font-semibold">{p.raw}</span>
      </p>
      {!creating ? (
        <div className="flex flex-wrap items-end gap-2">
          <SelectField
            label="Cocokkan ke katalog"
            aria-label={p.raw || p.name ? `Cocokkan ke katalog untuk ${p.raw || p.name}` : "Cocokkan ke katalog"}
            value=""
            placeholder="Pilih bahan…"
            options={ingredients.map((x) => ({ value: String(x.id), label: x.name }))}
            onChange={(e) => {
              const ing = ingredients.find((x) => x.id === Number(e.target.value));
              if (ing) onResolve(toRow(p, ing.id, ing));
            }}
            className="min-w-48 flex-1"
          />
          <Button variant="secondary" size="sm" onClick={() => setCreating(true)}>
            Buat bahan baru
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onResolve(null)}>
            Lewati
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="grid gap-2 sm:grid-cols-3">
            <TextField label="Nama bahan" value={name} onChange={(e) => setName(e.target.value)} />
            <SelectField
              label="Kategori"
              value={category}
              onChange={(e) => setCategory(e.target.value as IngredientCategory)}
              options={INGREDIENT_CATEGORIES.map((c) => ({ value: c, label: INGREDIENT_CATEGORY_LABELS[c] }))}
            />
            <SelectField
              label="Satuan dasar"
              value={baseUnit}
              onChange={(e) => setBaseUnit(e.target.value as BaseUnit)}
              options={BASE_UNITS.map((u) => ({ value: u, label: BASE_UNIT_LABELS[u] }))}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-danger-ink">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              loading={saving}
              onClick={() =>
                start(async () => {
                  const res = await send(() => saveIngredientAction({ name, category, baseUnit }));
                  if (!res.ok || !res.id) setError(res.message ?? "Bahan belum tersimpan.");
                  else onResolve(toRow(p, res.id, { baseUnit, altUnit: null, altUnitSize: null }));
                })
              }
            >
              Simpan bahan
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCreating(false)}>
              Batal
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

/** Photo for a recipe that is not saved yet: kept in the browser and uploaded right after saving. */
export function NewPhotoField({ file, onChange, illustration }: { file: File | null; onChange: (f: File | null) => void; illustration: DishKind }) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // Revoked when the file changes or the field goes away.
    queueMicrotask(() => setPreview(url));
    return () => {
      URL.revokeObjectURL(url);
      setPreview(null);
    };
  }, [file]);

  return (
    <PhotoPicker
      label="Foto masakan (opsional)"
      previewSrc={file ? preview : null}
      illustration={illustration}
      hint="Foto diperkecil otomatis di browser supaya ringan dan disimpan lokal."
      onPick={onChange}
      onRemove={() => onChange(null)}
    />
  );
}
