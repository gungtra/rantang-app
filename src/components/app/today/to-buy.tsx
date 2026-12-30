"use client";

import Link from "next/link";
import { NOT_SAVED, send } from "@/components/app/common/send";
import { useOptimistic, useTransition } from "react";
import { mergeSameIngredient } from "@/lib/shopping";
import { setShoppingCheckedAction } from "@/server/actions";
import type { ShoppingRow } from "@/server/queries";

/** Lines shown here; the full list lives in Belanja. */
const SHOWN = 8;

/** "Perlu dibeli": the family's shopping list, newest lines first, so a dish just picked shows what it needs. */
export function ToBuy({ rows, onFail }: { rows: ShoppingRow[]; onFail: (message: string) => void }) {
  const [current, setChecked] = useOptimistic(rows, (state, { ids, checked }: { ids: number[]; checked: boolean }) =>
    state.map((r) => (ids.includes(r.id) ? { ...r, checked } : r)),
  );
  const [, start] = useTransition();
  const lines = mergeSameIngredient([...current].sort((a, b) => b.id - a.id));
  const left = lines.filter((l) => !l.checked).length;

  const toggle = (ids: number[], checked: boolean) =>
    start(async () => {
      setChecked({ ids, checked });
      const res = await send(async () => {
        const all = await Promise.all(ids.map((id) => setShoppingCheckedAction(id, checked)));
        return all.find((r) => !r.ok) ?? { ok: true };
      });
      if (!res.ok) onFail(res.message ?? NOT_SAVED);
    });

  return (
    <section className="depan-belanja" aria-labelledby="perlu-dibeli">
      <h2 id="perlu-dibeli" className="depan-judul">
        Perlu dibeli
      </h2>
      <p className="depan-ket">
        {lines.length === 0
          ? "Belum ada. Bahan yang kurang masuk ke sini begitu kamu memilih masakan."
          : left === 0
            ? "Semua sudah dibeli dan masuk isi dapur."
            : `${left} barang di daftar belanja. Yang dicentang masuk isi dapur.`}
      </p>
      {lines.length > 0 && (
        <ul>
          {lines.slice(0, SHOWN).map((l) => (
            <li key={l.ids.join(".")}>
              <label>
                <input type="checkbox" checked={l.checked} onChange={(e) => toggle(l.ids, e.target.checked)} />
                <span>
                  {l.name}
                  {l.quantityLabel && <small> {l.quantityLabel}</small>}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
      <Link href="/belanja" className="depan-semua">
        {lines.length > SHOWN ? `Lihat semua (${lines.length})` : "Buka daftar belanja"}
      </Link>
    </section>
  );
}
