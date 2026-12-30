"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { IconCart, IconCheck } from "@/components/ui/icons";
import { sendOrNotify } from "@/components/app/common/send";
import { addMissingToShoppingAction } from "@/server/actions";

/** Puts a suggestion's missing ingredients on the shopping list. */
export function AddMissingButton({ recipeId, ingredientIds, label = "Tambah yang kurang ke belanja" }: { recipeId: number; ingredientIds: number[]; label?: string }) {
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (done) {
    return (
      <p role="status" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-success-ink">
        <IconCheck size={18} /> {done}
      </p>
    );
  }
  return (
    <Button
      variant="secondary"
      icon={<IconCart size={18} />}
      loading={pending}
      onClick={() =>
        start(async () => {
          const res = await sendOrNotify(() => addMissingToShoppingAction({ recipeId, ingredientIds }));
          setDone(res.ok ? (res.message ?? "Masuk ke daftar belanja.") : null);
        })
      }
    >
      {label}
    </Button>
  );
}
