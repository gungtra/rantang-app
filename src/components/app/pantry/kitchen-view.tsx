"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { TextField } from "@/components/ui/fields";
import { IconCheck, IconClose, IconWarning } from "@/components/ui/icons";
import { InlineMessage } from "@/components/ui/inline-message";
import { BASE_UNIT_LABELS } from "@/lib/constants";
import { formatQuantity } from "@/lib/format";
import {
  confirmPantryAction,
  savePantrySelectionAction,
  setPantryAction,
  setPantryFrozenAction,
  setPantryQuantityAction,
  type ActionResult,
} from "@/server/actions";
import type { KitchenItem } from "@/server/queries";
import { IngredientThumb } from "@/components/app/common/ingredient-thumb";
import { sendOrNotify } from "@/components/app/common/send";
import { PantryGrid, type PantryIngredient } from "./pantry-grid";

function checkedAgo(days: number): string {
  return days <= 0
    ? "dicek hari ini"
    : days === 1
      ? "dicek kemarin"
      : `dicek ${days} hari lalu`;
}

/**
 * Isi dapur: what is at home. Stale items ask "masih ada?" first; amounts are optional.
 * Mobile: stacked; tablet/desktop: list | picker.
 */
export function KitchenView({
  items,
  ingredients,
}: {
  items: KitchenItem[];
  ingredients: PantryIngredient[];
}) {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<ActionResult>) =>
    start(async () => {
      // A failure shows as a notice: the tapped ingredient may be far below the message here.
      const res = await sendOrNotify(fn);
      setMsg(res.ok && res.message ? res.message : null);
    });

  const stale = items.filter((i) => i.stale);
  // Staples (garam, minyak) are not kitchen items, so they stay "always there".
  const clearAll = () => {
    if (!confirm(`Kosongkan dapur? ${items.length} bahan dihapus dari Isi dapur.`)) return;
    run(async () => {
      setSelected([]);
      const res = await savePantrySelectionAction([]);
      return res.ok ? { ok: true, message: "Isi dapur dikosongkan." } : res;
    });
  };
  // Local, optimistic selection: quick taps build on each other instead of on the last server render.
  const [selected, setSelected] = useOptimistic(
    items.map((i) => i.ingredientId),
    (_current, next: number[]) => next,
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6">
      <div className="space-y-4">
        {msg && (
          <InlineMessage tone="success" role="status">
            {msg}
          </InlineMessage>
        )}
        {stale.length > 0 && (
          <section
            aria-labelledby="cek"
            className="rounded-xl bg-warning-soft/95 shadow-glass"
          >
            {/* One warm sheet straight on the sky (no card-in-a-card): still clearly a question. */}
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="cek"
                  className="flex items-center gap-2 font-heading text-title-sm text-warning-ink"
                >
                  <IconWarning size={20} /> Masih ada? ({stale.length})
                </h2>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<IconCheck size={16} />}
                  disabled={pending}
                  onClick={() =>
                    run(() =>
                      confirmPantryAction(stale.map((i) => i.ingredientId)),
                    )
                  }
                >
                  Semua masih ada
                </Button>
              </div>
              <p className="text-sm text-warning-ink">
                Sudah lama tidak dicek. Saran masakan tetap memakainya sampai
                ditandai habis.
              </p>
              <ul className="space-y-1.5">
                {stale.map((i) => (
                  <li
                    key={i.ingredientId}
                    className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1"
                  >
                    <span className="flex min-w-24 flex-1 items-center gap-2 font-bold">
                      <IngredientThumb slug={i.slug} icon={i.icon} category={i.category} size="inline" />
                      {i.name}
                    </span>
                    <span className="flex shrink-0 gap-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<IconCheck size={16} />}
                        disabled={pending}
                        onClick={() =>
                          run(() => confirmPantryAction([i.ingredientId]))
                        }
                      >
                        Masih ada
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<IconClose size={16} />}
                        disabled={pending}
                        onClick={() =>
                          run(() => setPantryAction(i.ingredientId, false))
                        }
                      >
                        Habis
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section
          aria-labelledby="ada"
          className="rounded-lg p-2 surface-glass"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2 pt-1">
            <h2 id="ada" className="py-1 font-heading text-title-md font-semibold">
              Ada di dapur ({items.length})
            </h2>
            {items.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                icon={<IconClose size={16} />}
                disabled={pending}
                onClick={clearAll}
              >
                Kosongkan dapur
              </Button>
            )}
          </div>
          <p className="px-2 pb-2 text-sm text-ink-muted">
            Tandai “Beku” untuk yang disimpan di freezer: baru ditanya lagi
            setelah 30 hari.
          </p>
          {items.length === 0 ? (
            <p className="px-2 pb-2 text-ink-muted">
              Belum ada yang dicatat. Ketuk bahan di samping.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {items.map((i) => (
                <KitchenRow
                  key={`${i.ingredientId}.${i.quantity}`}
                  item={i}
                  pending={pending}
                  run={run}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      <section
        aria-labelledby="tandai"
        className="space-y-3 rounded-lg surface-glass p-4 sticky-panel"
      >
        <h2 id="tandai" className="font-heading text-title-md font-semibold">
          Tandai bahan yang ada
        </h2>
        <PantryGrid
          ingredients={ingredients}
          selected={selected}
          stale={stale.map((i) => i.ingredientId)}
          onChange={(ids) =>
            run(() => {
              setSelected(ids);
              return savePantrySelectionAction(ids);
            })
          }
          hint="Ketuk untuk menambah atau menghapus. Bumbu dasar seperti garam dan minyak dianggap selalu ada."
        />
      </section>
    </div>
  );
}

function KitchenRow({
  item,
  pending,
  run,
}: {
  item: KitchenItem;
  pending: boolean;
  run: (fn: () => Promise<ActionResult>) => void;
}) {
  const [qty, setQty] = useState(
    item.quantity == null ? "" : String(Math.round(item.quantity)),
  );
  const save = () => {
    const next = qty.trim() === "" ? null : Number(qty.replace(",", "."));
    if (next === item.quantity || (next != null && !Number.isFinite(next)))
      return;
    run(() =>
      setPantryQuantityAction({
        ingredientId: item.ingredientId,
        quantity: next,
      }),
    );
  };
  return (
    <li className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-[1.25rem] bg-surface-muted/50 px-2.5 py-2">
      <IngredientThumb slug={item.slug} icon={item.icon} category={item.category} size="row" />
      <span className="min-w-32 flex-1">
        <span className="block font-bold">{item.name}</span>
        <span className="block text-sm text-ink-muted">
          {item.quantity == null
            ? "Ada"
            : formatQuantity(item.quantity, item.baseUnit, {
                unit: item.altUnit,
                size: item.altUnitSize,
              })}{" "}
          · {checkedAgo(item.daysSinceCheck)}
        </span>
      </span>
      <span className="ml-auto flex items-center gap-2">
        <Chip
          pressed={item.frozen}
          disabled={pending}
          onPressedChange={(frozen) =>
            run(() =>
              setPantryFrozenAction({
                ingredientId: item.ingredientId,
                frozen,
              }),
            )
          }
          aria-label={`${item.name} disimpan beku`}
        >
          Beku
        </Chip>
        <TextField
          label={`Jumlah ${item.name}`}
          inputMode="decimal"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          onBlur={save}
          placeholder="ada"
          trailing={
            <span className="text-sm text-ink-muted">
              {BASE_UNIT_LABELS[item.baseUnit]}
            </span>
          }
          className="w-28 [&_label]:sr-only"
        />
        <Button
          size="sm"
          variant="ghost"
          disabled={pending}
          onClick={() => run(() => setPantryAction(item.ingredientId, false))}
          aria-label={`${item.name} habis`}
        >
          Habis
        </Button>
      </span>
    </li>
  );
}
