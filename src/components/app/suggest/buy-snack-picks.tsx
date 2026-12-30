"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { send } from "@/components/app/common/send";
import type { MealSlot } from "@/lib/constants";
import { setSlotStatusAction } from "@/server/actions";

/**
 * For the toddler's snack slots: the family's bought snacks ("Puding susu") as one-tap picks.
 * A tap records the slot as bought and goes back to Hari ini.
 */
export function BuySnackPicks({ slot, labels }: { slot: MealSlot; labels: string[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  if (labels.length === 0) return null;
  return (
    <div className="space-y-2 rounded-lg surface-glass p-4" role="group" aria-labelledby="atau-beli">
      <p id="atau-beli" className="text-sm font-semibold">
        Atau beli untuk si kecil:
      </p>
      <div className="flex flex-wrap gap-2">
        {labels.map((label) => (
          <Button
            key={label}
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await send(() => setSlotStatusAction({ eaterGroup: "kecil", slot, status: "beli", label }));
                if (res.ok) router.push("/");
                else setError(res.message ?? "Belum tersimpan. Coba lagi.");
              })
            }
          >
            {label}
          </Button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger-ink">
          {error}
        </p>
      )}
    </div>
  );
}
