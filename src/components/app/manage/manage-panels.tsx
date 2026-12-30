"use client";

import { IngredientThumb } from "@/components/app/common/ingredient-thumb";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";
import type { Ingredient, IngredientPackage, Recipe, Store } from "@/db/schema";
import { DishIllustration } from "@/components/illustrations/dish-illustration";
import { Button, buttonClasses } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Chip } from "@/components/ui/chip";
import { SearchField, SelectField, TextField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { IconClose, IconPlus, IconStore, IconWarning } from "@/components/ui/icons";
import { InlineMessage } from "@/components/ui/inline-message";
import { Pill } from "@/components/ui/pill";
import { RoleTag } from "@/components/ui/role-tag";
import { send } from "@/components/app/common/send";
import {
  ESTIMATE_DISCLAIMER,
  INGREDIENT_CATEGORY_LABELS,
  PRICE_STALE_DAYS,
  STORE_KINDS,
  type StoreKind,
} from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import {
  deleteRecipeAction,
  deleteStoreAction,
  importBackupAction,
  saveStoreAction,
  type ActionResult,
} from "@/server/actions";
import { toDishKind } from "../recipe/dish-kind";

const STORE_KIND_LABELS: Record<StoreKind, string> = {
  pasar: "Pasar",
  keliling: "Sayur keliling",
  minimarket: "Minimarket",
  supermarket: "Supermarket",
  lainnya: "Lainnya",
};

function useAction() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      const res = await send(fn);
      setMsg(res.message ? { ok: res.ok, text: res.message } : null);
    });
  return { pending, msg, run };
}

function Message({ msg }: { msg: { ok: boolean; text: string } | null }) {
  if (!msg) return null;
  return (
    <InlineMessage tone={msg.ok ? "success" : "danger"} role={msg.ok ? "status" : "alert"}>
      {msg.text}
    </InlineMessage>
  );
}

function Panel({ toolbar, children }: { toolbar?: ReactNode; children: ReactNode }) {
  return (
    <div className="@container space-y-4">
      {toolbar}
      {children}
    </div>
  );
}

function ListCard({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="divide-y divide-line overflow-hidden rounded-lg surface-glass @3xl:grid @3xl:grid-cols-2 @3xl:divide-y-0 @3xl:[&>li]:border-b @3xl:[&>li]:border-line @3xl:[&>li:nth-child(odd)]:border-r">
      {children}
    </ul>
  );
}

// ---------------------------------------------------------------- Recipes

export function RecipesPanel({ recipes }: { recipes: Recipe[] }) {
  const { pending, msg, run } = useAction();
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = recipes.filter((r) => !query || r.name.toLowerCase().includes(query));
  return (
    <Panel
      toolbar={
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1 basis-60">
            <SearchField label="Cari resep" hideLabel value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Cari resep…" />
          </div>
          <Link href="/kelola/resep/baru" className={buttonClasses({ variant: "primary" })}>
            <IconPlus size={18} /> Resep baru
          </Link>
        </div>
      }
    >
      <Message msg={msg} />
      <p className="text-sm text-on-sky-muted tabular-nums">{shown.length} resep</p>
      <ListCard label="Daftar resep">
        {shown.map((r) => (
          <li key={r.id} className="flex items-center gap-3 px-3 py-2.5">
            <DishIllustration kind={toDishKind(r.illustration)} size={40} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <Link href={`/resep/${r.id}`} className="focus-ring block truncate rounded-xs font-semibold hover:text-accent-ink">
                {r.name}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                <RoleTag role={r.role} />
                {r.isCustom && <Pill tone="neutral">Buatan sendiri</Pill>}
              </div>
            </div>
            <Link href={`/kelola/resep/${r.id}`} className={buttonClasses({ variant: "ghost", size: "sm" })} aria-label={`Ubah ${r.name}`}>
              Ubah
            </Link>
            <IconButton
              label={`Hapus ${r.name}`}
              icon={<IconClose size={18} />}
              variant="ghost"
              disabled={pending}
              onClick={() => {
                if (confirm(`Hapus resep "${r.name}"?`)) run(() => deleteRecipeAction(r.id));
              }}
            />
          </li>
        ))}
      </ListCard>
    </Panel>
  );
}

// ---------------------------------------------------------------- Ingredients & prices

export function IngredientsPanel({
  ingredients,
  stores,
}: {
  ingredients: (Ingredient & { packages: IngredientPackage[]; stale: boolean; usedBy: number })[];
  stores: Store[];
}) {
  const [q, setQ] = useState("");
  const [staleOnly, setStaleOnly] = useState(false);
  const storeName = (id: number) => stores.find((s) => s.id === id)?.name ?? "";
  const query = q.trim().toLowerCase();
  const shown = ingredients.filter((i) => (!query || i.name.toLowerCase().includes(query)) && (!staleOnly || i.stale));
  const staleCount = ingredients.filter((i) => i.stale).length;
  return (
    <Panel
      toolbar={
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1 basis-60">
              <SearchField label="Cari bahan" hideLabel value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Cari bahan…" />
            </div>
            <Chip pressed={staleOnly} onPressedChange={setStaleOnly} icon={<IconWarning size={16} />}>
              Perlu diperbarui ({staleCount})
            </Chip>
            <Link href="/kelola/bahan/baru" className={buttonClasses({ variant: "primary" })}>
              <IconPlus size={18} /> Bahan baru
            </Link>
          </div>
          <p className="text-sm text-on-sky-muted">
            {ESTIMATE_DISCLAIMER}. Harga yang lebih dari {PRICE_STALE_DAYS} hari belum diperbarui diberi tanda.
          </p>
        </>
      }
    >
      <ListCard label="Daftar bahan">
        {shown.map((i) => {
          const cheapest = [...i.packages].sort((a, b) => a.price / a.size - b.price / b.size)[0];
          return (
            <li key={i.id}>
              <Link href={`/kelola/bahan/${i.id}`} className="focus-ring flex min-h-14 items-center gap-3 px-4 py-2.5 hover:bg-surface-muted">
                <IngredientThumb slug={i.slug} icon={i.icon} category={i.category} size="row" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{i.name}</span>
                  <span className="block text-sm text-ink-muted">
                    {INGREDIENT_CATEGORY_LABELS[i.category]} · {i.packages.length} harga
                    {cheapest && (
                      <>
                        {" "}
                        · termurah <span className="tabular-nums">{formatRupiah(cheapest.price)}</span> ({cheapest.label}) di {storeName(cheapest.storeId)}
                        {cheapest.isEstimate && ", perkiraan"}
                      </>
                    )}
                  </span>
                </span>
                {i.stale && <Pill tone="warning">Perlu diperbarui</Pill>}
              </Link>
            </li>
          );
        })}
      </ListCard>
      {shown.length === 0 && <p className="text-on-sky-muted">Tidak ada bahan yang cocok.</p>}
    </Panel>
  );
}

// ---------------------------------------------------------------- Stores

export function StoresPanel({ stores }: { stores: Store[] }) {
  const { pending, msg, run } = useAction();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<StoreKind>("lainnya");
  return (
    <Panel>
      <p className="text-on-sky-muted">Centang toko yang biasa didatangi. Daftar belanja hanya memakai toko yang dicentang.</p>
      <Message msg={msg} />
      <ul className="divide-y divide-line rounded-lg surface-glass">
        {stores.map((s) => (
          <StoreRow key={s.id} store={s} pending={pending} run={run} />
        ))}
      </ul>
      <form
        className="grid gap-3 rounded-lg surface-glass p-4 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const res = await saveStoreAction({ name, kind, isActive: true });
            if (res.ok) setName("");
            return res;
          });
        }}
      >
        <TextField label="Toko baru" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Misal: Warung sebelah" />
        <SelectField label="Jenis" value={kind} onChange={(e) => setKind(e.target.value as StoreKind)} options={STORE_KINDS.map((k) => ({ value: k, label: STORE_KIND_LABELS[k] }))} />
        <Button type="submit" variant="secondary" icon={<IconPlus size={18} />} loading={pending}>
          Tambah
        </Button>
      </form>
    </Panel>
  );
}

function StoreRow({ store, pending, run }: { store: Store; pending: boolean; run: (fn: () => Promise<ActionResult>) => void }) {
  const [name, setName] = useState(store.name);
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <Checkbox
        checked={store.isActive}
        onCheckedChange={(isActive) => run(() => saveStoreAction({ id: store.id, name: store.name, kind: store.kind, isActive }))}
        label={
          <span className="flex items-center">
            <IconStore size={20} className={store.isActive ? "text-accent" : "text-ink-subtle"} />
            <span className="sr-only">Pakai {store.name}</span>
          </span>
        }
        className="w-auto! items-center! gap-2! px-2! [&_.rantang-checkbox-box]:mt-0!"
      />
      <TextField label={`Nama toko ${store.name}`} value={name} onChange={(e) => setName(e.target.value)} className="min-w-40 flex-1 [&_label]:sr-only" />
      <span className="text-sm text-ink-muted">{STORE_KIND_LABELS[store.kind]}</span>
      {name !== store.name && (
        <Button size="sm" variant="primary" loading={pending} onClick={() => run(() => saveStoreAction({ id: store.id, name, kind: store.kind, isActive: store.isActive }))}>
          Simpan
        </Button>
      )}
      {store.isCustom && (
        <IconButton
          label={`Hapus toko ${store.name}`}
          icon={<IconClose size={18} />}
          variant="ghost"
          disabled={pending}
          onClick={() => confirm(`Hapus toko "${store.name}"?`) && run(() => deleteStoreAction(store.id))}
        />
      )}
    </li>
  );
}

// ---------------------------------------------------------------- Backup

export function BackupPanel() {
  const router = useRouter();
  const file = useRef<HTMLInputElement>(null);
  const { pending, msg, run } = useAction();
  return (
    <Panel>
      <div className="grid gap-4 @2xl:grid-cols-2">
        <section aria-labelledby="ekspor" className="space-y-3 rounded-lg surface-glass p-4 shadow-card md:p-5">
          <h2 id="ekspor" className="font-heading text-title-sm">
            Ekspor
          </h2>
          <p className="text-ink-muted">Unduh semua data (resep, harga, toko, menu, belanjaan) sebagai file JSON.</p>
          <a href="/api/export" className={buttonClasses({ variant: "primary" })} download>
            Unduh backup JSON
          </a>
        </section>
        <section aria-labelledby="impor" className="space-y-3 rounded-lg surface-glass p-4 shadow-card md:p-5">
          <h2 id="impor" className="font-heading text-title-sm">
            Impor
          </h2>
          <InlineMessage tone="warning">
            Memulihkan dari file backup akan <strong>mengganti semua data</strong> yang ada sekarang.
          </InlineMessage>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            aria-label="File backup JSON"
            className="focus-ring block w-full rounded-md text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border file:border-line-strong/50 file:bg-surface-muted file:px-4 file:font-semibold file:text-ink"
          />
          <Button
            variant="secondary"
            loading={pending}
            onClick={() => {
              const f = file.current?.files?.[0];
              if (!f || !confirm("Ganti semua data dengan isi backup ini?")) return;
              run(async () => {
                const res = await importBackupAction(await f.text());
                if (res.ok) router.refresh();
                return res;
              });
            }}
          >
            Pulihkan dari backup
          </Button>
          <Message msg={msg} />
        </section>
      </div>
    </Panel>
  );
}
