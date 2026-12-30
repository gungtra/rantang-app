"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Ingredient, IngredientPackage, Store } from "@/db/schema";
import {
  ALLERGEN_LABELS,
  ALLERGENS,
  BASE_UNIT_LABELS,
  BASE_UNITS,
  ESTIMATE_DISCLAIMER,
  INGREDIENT_CATEGORIES,
  INGREDIENT_CATEGORY_LABELS,
  PRICE_STALE_DAYS,
  type Allergen,
  type BaseUnit,
  type IngredientCategory,
} from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import { deleteIngredientAction, deletePackageAction, saveIngredientAction, savePackageAction } from "@/server/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { SelectField, TextField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { IconClose, IconPlus, IconStore } from "@/components/ui/icons";
import { InlineMessage } from "@/components/ui/inline-message";
import { Pill } from "@/components/ui/pill";
import { send, sendOrNotify } from "@/components/app/common/send";

export function IngredientForm({ ingredient, packages, stores, now }: { ingredient: Ingredient | null; packages: IngredientPackage[]; stores: Store[]; now: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [name, setName] = useState(ingredient?.name ?? "");
  const [category, setCategory] = useState<IngredientCategory>(ingredient?.category ?? "sayur");
  const [baseUnit, setBaseUnit] = useState<BaseUnit>(ingredient?.baseUnit ?? "g");
  const [altUnit, setAltUnit] = useState(ingredient?.altUnit ?? "");
  const [altUnitSize, setAltUnitSize] = useState(ingredient?.altUnitSize ? String(ingredient.altUnitSize) : "");
  const [allergens, setAllergens] = useState<Allergen[]>(ingredient?.allergens ?? []);
  const [spicy, setSpicy] = useState(ingredient?.spicy ?? false);
  const [sugary, setSugary] = useState(ingredient?.sugary ?? false);
  const [staple, setStaple] = useState(ingredient?.staple ?? false);
  const [perishable, setPerishable] = useState(ingredient?.perishable ?? false);
  const [chokingHazard, setChoking] = useState(ingredient?.chokingHazard ?? "");
  const [icon, setIcon] = useState(ingredient?.icon ?? "");

  const save = () =>
    start(async () => {
      const res = await send(() => saveIngredientAction({
        id: ingredient?.id,
        name,
        category,
        baseUnit,
        altUnit: altUnit.trim() || null,
        altUnitSize: altUnitSize ? Number(altUnitSize) : null,
        allergens,
        spicy,
        sugary,
        staple,
        perishable,
        chokingHazard: chokingHazard.trim() || null,
        icon: icon.trim() || null,
      }));
      setMsg({ ok: res.ok, text: res.message ?? "" });
      if (res.ok && !ingredient) router.replace(`/kelola/bahan/${res.id}`);
    });

  const flags: [string, boolean, (v: boolean) => void][] = [
    ["Pedas", spicy, setSpicy],
    ["Manis / bergula", sugary, setSugary],
    ["Bumbu dasar (selalu ada)", staple, setStaple],
    ["Cepat layu", perishable, setPerishable],
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-6">
      <form
        className="space-y-4 rounded-lg surface-glass p-4 md:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <h2 className="font-heading text-title-sm">Data bahan</h2>
        <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
          <TextField label="Nama bahan" value={name} onChange={(e) => setName(e.target.value)} required />
          <TextField label="Ikon" value={icon} onChange={(e) => setIcon(e.target.value)} hint="Emoji" inputClassName="text-center text-xl" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <SelectField label="Kategori" value={category} onChange={(e) => setCategory(e.target.value as IngredientCategory)} options={INGREDIENT_CATEGORIES.map((c) => ({ value: c, label: INGREDIENT_CATEGORY_LABELS[c] }))} />
          <SelectField label="Satuan dasar" value={baseUnit} onChange={(e) => setBaseUnit(e.target.value as BaseUnit)} options={BASE_UNITS.map((u) => ({ value: u, label: BASE_UNIT_LABELS[u] }))} />
          <TextField label="Satuan dapur" value={altUnit} onChange={(e) => setAltUnit(e.target.value)} placeholder="siung, ikat" hint="Opsional" />
          <TextField label={`1 satuan dapur = … ${BASE_UNIT_LABELS[baseUnit]}`} inputMode="decimal" value={altUnitSize} onChange={(e) => setAltUnitSize(e.target.value)} />
        </div>
        <div role="group" aria-label="Alergen" className="space-y-2">
          <p className="text-sm font-semibold">Alergen</p>
          <div className="flex flex-wrap gap-2">
            {ALLERGENS.map((a) => (
              <Chip key={a} pressed={allergens.includes(a)} onPressedChange={(on) => setAllergens(on ? [...allergens, a] : allergens.filter((x) => x !== a))}>
                {ALLERGEN_LABELS[a]}
              </Chip>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2">
          {flags.map(([label, value, set]) => (
            <Checkbox key={label} checked={value} onCheckedChange={set} label={label} />
          ))}
        </div>
        <TextField label="Peringatan tersedak untuk si kecil" hint="Opsional" value={chokingHazard} onChange={(e) => setChoking(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" loading={pending}>
            Simpan bahan
          </Button>
          {ingredient && (
            <Button
              variant="ghost"
              disabled={pending}
              onClick={() =>
                confirm(`Hapus bahan "${ingredient.name}"?`) &&
                start(async () => {
                  const res = await send(() => deleteIngredientAction(ingredient.id));
                  if (res.ok) router.push("/kelola?tab=bahan");
                  else setMsg({ ok: false, text: res.message });
                })
              }
            >
              Hapus bahan
            </Button>
          )}
        </div>
        {msg?.text && (
          <InlineMessage tone={msg.ok ? "success" : "danger"} role={msg.ok ? "status" : "alert"}>
            {msg.text}
          </InlineMessage>
        )}
      </form>

      {ingredient ? (
        <section aria-labelledby="harga" className="space-y-4 rounded-lg surface-glass p-4 md:p-5">
          <div className="space-y-1">
            <h2 id="harga" className="font-heading text-title-sm">
              Harga per kemasan
            </h2>
            <p className="text-sm text-ink-muted">
              {ESTIMATE_DISCLAIMER}. Ukuran dalam {BASE_UNIT_LABELS[ingredient.baseUnit]}.
            </p>
          </div>
          <ul className="divide-y divide-line">
            {packages.map((p) => (
              <PackageRow key={p.id} pkg={p} stores={stores} unit={BASE_UNIT_LABELS[ingredient.baseUnit]} now={now} />
            ))}
          </ul>
          <NewPackage ingredientId={ingredient.id} stores={stores} unit={BASE_UNIT_LABELS[ingredient.baseUnit]} />
        </section>
      ) : (
        <p className="rounded-lg border border-dashed border-line-strong/50 p-4 text-ink-muted">Simpan bahan dulu, lalu tambahkan harga per toko.</p>
      )}
    </div>
  );
}

const PRICE_GRID = "grid grid-cols-2 items-end gap-2 sm:grid-cols-[minmax(0,1fr)_6rem_7.5rem_auto]";

function PackageRow({ pkg, stores, unit, now }: { pkg: IngredientPackage; stores: Store[]; unit: string; now: number }) {
  const [label, setLabel] = useState(pkg.label);
  const [size, setSize] = useState(String(pkg.size));
  const [price, setPrice] = useState(String(pkg.price));
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const days = Math.floor((now - new Date(pkg.updatedAt).getTime()) / 86_400_000);
  const stale = days > PRICE_STALE_DAYS;
  const dirty = label !== pkg.label || Number(size) !== pkg.size || Number(price) !== pkg.price;
  const store = stores.find((s) => s.id === pkg.storeId)?.name ?? "";

  return (
    <li className="space-y-2 py-3 first:pt-0">
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex items-center gap-1.5 font-semibold">
          <IconStore size={18} className="text-ink-muted" /> {store}
        </p>
        <span className="text-sm text-ink-muted tabular-nums">
          {formatRupiah(pkg.price)} · diubah {days <= 0 ? "hari ini" : `${days} hari lalu`}
        </span>
        {pkg.isEstimate && <Pill tone="neutral">Perkiraan</Pill>}
        {stale && <Pill tone="warning">Perlu diperbarui</Pill>}
      </div>
      <div className={PRICE_GRID}>
        <TextField label="Kemasan" value={label} onChange={(e) => setLabel(e.target.value)} aria-label={`Kemasan di ${store}`} />
        <TextField label={`Ukuran (${unit})`} inputMode="decimal" value={size} onChange={(e) => setSize(e.target.value)} />
        <TextField label="Harga (Rp)" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} inputClassName="tabular-nums" />
        <div className="flex gap-1">
          <Button
            variant="primary"
            disabled={!dirty}
            loading={pending}
            onClick={() =>
              start(async () => {
                const r = await send(() => savePackageAction({ id: pkg.id, ingredientId: pkg.ingredientId, storeId: pkg.storeId, label, size: Number(size), price: Number(price) }));
                setMsg(r.ok ? null : r.message);
              })
            }
          >
            Simpan
          </Button>
          <IconButton label={`Hapus harga di ${store}`} icon={<IconClose size={18} />} variant="ghost" disabled={pending} onClick={() => start(async () => void (await sendOrNotify(() => deletePackageAction(pkg.id))))} />
        </div>
      </div>
      {msg && (
        <InlineMessage tone="danger" role="alert">
          {msg}
        </InlineMessage>
      )}
    </li>
  );
}

function NewPackage({ ingredientId, stores, unit }: { ingredientId: number; stores: Store[]; unit: string }) {
  const [storeId, setStoreId] = useState(String(stores.find((s) => s.isActive)?.id ?? stores[0]?.id ?? ""));
  const [label, setLabel] = useState("");
  const [size, setSize] = useState("");
  const [price, setPrice] = useState("");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <form
      className="space-y-3 rounded-md bg-surface-muted p-3"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await send(() => savePackageAction({ ingredientId, storeId: Number(storeId), label, size: Number(size), price: Number(price) }));
          if (r.ok) {
            setLabel("");
            setSize("");
            setPrice("");
            setMsg(null);
          } else setMsg(r.message);
        });
      }}
    >
      <p className="font-semibold">Tambah harga</p>
      <SelectField label="Toko" value={storeId} onChange={(e) => setStoreId(e.target.value)} options={stores.map((s) => ({ value: String(s.id), label: s.name }))} />
      <div className={PRICE_GRID}>
        <TextField label="Kemasan" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="1 ikat" required aria-label="Kemasan baru" />
        <TextField label={`Ukuran (${unit})`} inputMode="decimal" value={size} onChange={(e) => setSize(e.target.value)} required aria-label={`Ukuran baru (${unit})`} />
        <TextField label="Harga (Rp)" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} required aria-label="Harga baru (Rp)" />
        <Button type="submit" variant="secondary" icon={<IconPlus size={18} />} loading={pending}>
          Tambah
        </Button>
      </div>
      {msg && (
        <InlineMessage tone="danger" role="alert">
          {msg}
        </InlineMessage>
      )}
    </form>
  );
}
