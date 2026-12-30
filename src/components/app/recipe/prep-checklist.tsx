"use client";

import { useState } from "react";
import { AddMissingButton } from "@/components/app/suggest/add-missing-button";
import { CheckItem } from "@/components/ui/check-item";
import { IngredientIcon } from "@/components/ui/ingredient-icon";
import { missingIds, type PrepRow } from "@/lib/prep";
import { prepRowKey, togglePrepTick } from "@/lib/prep-ticks";

/**
 * "Bahan yang disiapkan": what to take out, how much, and what to do with it, ticked off on the
 * kitchen counter. Shows whether each ingredient is in the kitchen and offers to put the missing
 * ones on the shopping list. Ticks are local to this screen.
 */
export function PrepChecklist({
  rows,
  recipeId,
  showMissingButton = true,
}: {
  rows: PrepRow[];
  recipeId: number;
  showMissingButton?: boolean;
}) {
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const missing = [...new Set(missingIds(rows))];
  const toggle = (key: string, on: boolean) => setDone((prev) => togglePrepTick(prev, key, on));

  return (
    <div className="space-y-3">
      <ul>
        {rows.map((r, i) => {
          const key = prepRowKey(r, i);
          return (
            <li key={key} className="border-b border-line/70 last:border-b-0">
              <CheckItem
                checked={done.has(key)}
                onCheckedChange={(on) => toggle(key, on)}
                icon={<IngredientIcon slug={r.slug} icon={r.icon} category={r.category} className="text-ink-muted" />}
                label={
                  <>
                    <span className="font-semibold">{r.name}</span>
                    {r.prep && <span className="font-normal"> — {r.prep}</span>}
                  </>
                }
                meta={
                  <span className="tabular-nums">
                    {r.amount}
                    {r.optional && " (opsional)"}
                  </span>
                }
                status={r.inKitchen ? { tone: "success", label: "Ada di dapur" } : r.optional ? undefined : { tone: "warning", label: "Kurang" }}
                strike={false}
              />
            </li>
          );
        })}
      </ul>
      {showMissingButton && missing.length > 0 && (
        <AddMissingButton recipeId={recipeId} ingredientIds={missing} label={`Tambah bahan yang kurang ke belanja (${missing.length})`} />
      )}
    </div>
  );
}
