"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { EmptyIllustration } from "@/components/illustrations/empty-illustration";
import { Button, buttonClasses } from "@/components/ui/button";
import { CheckItem } from "@/components/ui/check-item";
import { EmptyState } from "@/components/ui/empty-state";
import { TextField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { IconCart, IconCategory, IconCheck, IconClose, IconPlus, IconStore, IconWhatsapp } from "@/components/ui/icons";
import { IngredientIcon } from "@/components/ui/ingredient-icon";
import { InlineMessage } from "@/components/ui/inline-message";
import { Pill } from "@/components/ui/pill";
import { ProgressBar } from "@/components/ui/progress-bar";
import { send, sendOrNotify } from "@/components/app/common/send";
import { useLiveRefresh } from "@/components/app/common/use-live-refresh";
import { ESTIMATE_DISCLAIMER } from "@/lib/constants";
import { formatRupiah } from "@/lib/format";
import { groupShopping, lineQuantity, mergeSameIngredient, whatsappText } from "@/lib/shopping";
import {
  addManualShoppingItemAction,
  clearCheckedShoppingAction,
  deleteManualShoppingItemAction,
  recordActualPriceAction,
  setShoppingCheckedAction,
} from "@/server/actions";
import type { ShoppingRow } from "@/server/queries";

/** How often other phones' checkmarks are picked up while the page is visible. */
const SYNC_MS = 8000;

export interface ShoppingListProps {
  /** Today (YYYY-MM-DD, WITA), shown in the WhatsApp text. */
  today: string;
  rows: ShoppingRow[];
  /** Extra side content (e.g. the market price card), server-rendered. */
  aside?: ReactNode;
  /** Shown under the store lists (e.g. "Mau dicoba"), so it fills the list column on wide screens. */
  footer?: ReactNode;
}

/**
 * Shared shopping checklist. Mobile: summary, then stores; tablet/desktop: stores | sticky summary panel.
 */
export function ShoppingList({ today, rows, aside, footer }: ShoppingListProps) {
  const [optimisticRows, setChecked] = useOptimistic(rows, (state, { ids, checked }: { ids: number[]; checked: boolean }) =>
    state.map((r) => (ids.includes(r.id) ? { ...r, checked } : r)),
  );
  const [, start] = useTransition();
  const [copied, setCopied] = useState<"ok" | "fail" | null>(null);

  // Shared list: refresh periodically so the other person's checkmarks show up.
  useLiveRefresh(SYNC_MS);

  const toggle = (ids: number[], checked: boolean) =>
    start(async () => {
      setChecked({ ids, checked });
      await sendOrNotify(async () => {
        const all = await Promise.all(ids.map((id) => setShoppingCheckedAction(id, checked)));
        return all.find((r) => !r.ok) ?? { ok: true };
      });
    });

  const copy = async () => {
    const text = whatsappText(optimisticRows, { date: today });
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      // Clipboard API needs HTTPS or localhost; on the LAN (http://192.168…) fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      setCopied(ok ? "ok" : "fail");
    }
    window.setTimeout(() => setCopied(null), 3000);
  };

  const lines = mergeSameIngredient(optimisticRows);
  const rowById = new Map(optimisticRows.map((r) => [r.id, r]));
  /** The one package behind a line, when there is exactly one (needed to record the price paid). */
  const singlePackage = (ids: number[]) => {
    const pkgs = [...new Set(ids.map((id) => rowById.get(id)?.packageId ?? null))];
    return pkgs.length === 1 && pkgs[0] != null ? rowById.get(ids[0])! : null;
  };
  const groups = groupShopping(lines);
  const done = lines.filter((r) => r.checked).length;
  const total = lines.length;
  const remaining = optimisticRows.filter((r) => !r.checked).reduce((a, r) => a + r.price, 0);
  const empty = optimisticRows.length === 0;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,1fr)_17rem] lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
      <aside
        aria-label={empty ? "Tambah barang belanja" : "Ringkasan belanja"}
        className={[
          "space-y-4 md:order-2 sticky-tall md:self-start",
          empty && !aside ? "hidden md:block" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {!empty && (
          <section className="space-y-3 rounded-lg surface-glass p-4 md:p-5">
            <p className="text-ink-muted">Perkiraan total</p>
            <p className="font-heading text-title-lg font-bold tabular-nums">{formatRupiah(optimisticRows.reduce((a, r) => a + r.price, 0))}</p>
            <ProgressBar value={done} max={Math.max(total, 1)} label="Barang yang sudah dibeli" />
            <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted tabular-nums">
              {done === total && total > 0 ? (
                <Pill tone="success" icon={<IconCheck size={14} />}>
                  Semua sudah dibeli
                </Pill>
              ) : (
                <>
                  <span>
                    {done} dari {total} sudah dibeli
                  </span>
                  <span aria-hidden>·</span>
                  <span>sisa {formatRupiah(remaining)}</span>
                </>
              )}
            </p>
            <Button variant="primary" fullWidth icon={<IconWhatsapp size={18} />} onClick={copy}>
              Salin untuk WhatsApp
            </Button>
            <p role="status" className={copied ? "text-sm font-medium text-success-ink" : "sr-only"}>
              {copied === "ok" ? "Tersalin! Tinggal tempel di WhatsApp." : copied === "fail" ? "Belum bisa menyalin. Coba lagi ya." : ""}
            </p>
            {done > 0 && <FinishShopping count={optimisticRows.filter((r) => r.checked).length} />}
            <p className="text-xs text-ink-subtle">{ESTIMATE_DISCLAIMER}</p>
          </section>
        )}
        <div className="hidden md:block">
          <AddShoppingItem />
        </div>
        {aside}
      </aside>

      <div className="min-w-0 space-y-4 md:order-1 lg:space-y-5">
        {empty ? (
          <EmptyState
            className="rounded-lg surface-glass"
            illustration={<EmptyIllustration kind="belanja" />}
            title="Daftar belanja kosong"
            description="Di Masak apa sekarang, ketuk “Tambah yang kurang ke belanja”. Barang lain bisa ditulis sendiri."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link href="/masak-apa" className={buttonClasses({ variant: "primary", size: "lg" })}>
                  Cari ide masakan
                </Link>
              </div>
            }
          />
        ) : (
          groups.map((g) => {
            const key = g.storeId ?? "manual";
            const checked = g.categories.reduce((a, c) => a + c.rows.filter((r) => r.checked).length, 0);
            const count = g.categories.reduce((a, c) => a + c.rows.length, 0);
            return (
              <section key={key} aria-labelledby={`toko-${key}`} className="overflow-hidden rounded-lg surface-glass">
                <header className="flex items-center justify-between gap-3 px-4 pt-4 pb-1">
                  <h2 id={`toko-${key}`} className="flex items-center gap-2 font-heading text-title-md font-semibold">
                    {g.storeId == null ? <IconCart size={20} /> : <IconStore size={20} />}
                    {g.storeName}
                  </h2>
                  <span className="text-right text-sm text-ink-muted tabular-nums">
                    {g.total > 0 && <span className="block font-semibold text-ink">{formatRupiah(g.total)}</span>}
                    {checked}/{count}
                  </span>
                </header>
                <div className="lg:columns-2 lg:gap-6 lg:px-1">
                {g.categories.map((c) => (
                  <div key={c.category} className="break-inside-avoid px-4 pt-3 pb-1">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                      {c.category !== "lainnya" && <IconCategory category={c.category} size={16} />}
                      {c.label}
                    </h3>
                    <ul>
                      {c.rows.map((r) => {
                        const pkgRow = r.checked && !r.isManual ? singlePackage(r.ids) : null;
                        return (
                        <li key={r.id} className="flex flex-wrap items-center gap-x-1 border-b border-line/70 last:border-b-0">
                          <div className="min-w-0 flex-1">
                            <CheckItem
                              checked={r.checked}
                              onCheckedChange={(next) => toggle(r.ids, next)}
                              icon={r.slug !== null && r.category !== "lainnya" ? <IngredientIcon slug={r.slug} icon={r.icon} category={r.category} className="text-ink-muted" /> : undefined}
                              label={r.name}
                              className={r.checked ? "bg-surface-muted/75! hover:bg-surface-sunken/80!" : "bg-transparent! hover:bg-surface-muted/55!"}
                              meta={
                                <span className="tabular-nums">
                                  {[lineQuantity(r), r.price > 0 ? formatRupiah(r.price) : null].filter(Boolean).join(" · ")}
                                  {r.fromOtherStore && <span className="ml-1 text-warning-ink">· tidak ada di toko ini</span>}
                                </span>
                              }
                            />
                          </div>
                          {r.isManual && (
                            <IconButton
                              label={`Hapus ${r.name}`}
                              icon={<IconClose size={18} />}
                              variant="ghost"
                              onClick={() => start(async () => void (await sendOrNotify(() => deleteManualShoppingItemAction(r.id))))}
                            />
                          )}
                          {pkgRow && <ActualPrice itemIds={r.ids} name={r.name} storeName={r.storeName} packageLabel={pkgRow.packageLabel ?? "1 kemasan"} current={pkgRow.packagePrice} />}
                        </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
                </div>
              </section>
            );
          })
        )}
        <div className="md:hidden">
          <AddShoppingItem />
        </div>
        {footer}
      </div>
    </div>
  );
}

/** "Harga di toko": after ticking an item, note what one package really cost. */
function ActualPrice({ itemIds, name, storeName, packageLabel, current }: { itemIds: number[]; name: string; storeName: string; packageLabel: string; current: number | null }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  if (!open) {
    return (
      <>
        <Button variant="ghost" size="sm" className="px-2.5" onClick={() => setOpen(true)} aria-label={`Harga sebenarnya ${name} di ${storeName}`}>
          Harga
        </Button>
        {msg?.ok && (
          <p role="status" className="basis-full px-3.5 pb-2 text-sm font-medium text-success-ink">
            {msg.text}
          </p>
        )}
      </>
    );
  }
  return (
    <form
      className="flex basis-full flex-wrap items-end gap-2 px-3.5 pb-3"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await send(() => recordActualPriceAction({ itemIds, price: Number(value.replace(/\D/g, "")) }));
          setMsg({ ok: res.ok, text: res.message ?? "" });
          if (res.ok) {
            setOpen(false);
            setValue("");
          }
        });
      }}
    >
      <TextField
        label={`Harga ${packageLabel} di ${storeName}`}
        inputMode="numeric"
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
        leading={<span className="text-sm text-ink-muted">Rp</span>}
        placeholder={current ? String(current) : undefined}
        hint={current ? `Perkiraan sekarang ${formatRupiah(current)}` : undefined}
        error={msg && !msg.ok ? msg.text : undefined}
        className="min-w-44 flex-1"
      />
      <div className="flex gap-1 pb-0.5">
        <Button type="submit" variant="primary" size="sm" loading={pending} disabled={!value}>
          Simpan
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Batal
        </Button>
      </div>
    </form>
  );
}

/** "Selesai belanja": clears ticked lines after a confirm (ticked items are already in Isi dapur). */
function FinishShopping({ count }: { count: number }) {
  const [confirming, setConfirming] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const finish = () =>
    start(async () => {
      const res = await sendOrNotify(clearCheckedShoppingAction);
      if (!res.ok) return; // the question stays open, so "Ya, bereskan" can be tapped again
      setMsg(res.message ?? null);
      setConfirming(false);
    });
  return (
    <div className="space-y-2 border-t border-line pt-3">
      {confirming ? (
        <>
          <p className="text-sm">
            Hapus {count} barang yang sudah dicentang dari daftar? Bahan masakannya sudah tercatat di Isi dapur.
          </p>
          <div className="flex gap-2">
            <Button variant="primary" size="sm" loading={pending} onClick={finish}>
              Ya, bereskan
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>
              Batal
            </Button>
          </div>
        </>
      ) : (
        <Button variant="secondary" fullWidth icon={<IconCheck size={18} />} onClick={() => setConfirming(true)}>
          Selesai belanja
        </Button>
      )}
      <p role="status" className={msg ? "text-sm text-success-ink" : "sr-only"}>
        {msg}
      </p>
    </div>
  );
}

/** Free-text item (soap, gas, anything not in the recipes). */
export function AddShoppingItem() {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setError(null);
          const res = await send(() => addManualShoppingItemAction(value));
          if (res.ok) setValue("");
          else setError(res.message);
        });
      }}
      className="space-y-2 rounded-lg surface-glass p-4"
    >
      <TextField label="Tambah barang lain" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Misal: sabun cuci piring" error={error ?? undefined} />
      <Button type="submit" variant="secondary" fullWidth icon={<IconPlus size={18} />} loading={pending}>
        Tambah ke daftar
      </Button>
      {error && <InlineMessage tone="danger" role="alert">{error}</InlineMessage>}
    </form>
  );
}
