import Link from "next/link";
import { AddMissingButton } from "@/components/app/suggest/add-missing-button";
import { toDishKind } from "@/components/app/recipe/dish-kind";
import { RecipeMedia } from "@/components/ui/recipe-media";
import { recipePhoto } from "@/lib/recipe-photo";
import { IconBook } from "@/components/ui/icons";
import type { WantToTryItem } from "@/server/queries";

/** Recipes on "Mau dicoba", with what each still needs and a one-tap way to put it on the list. */
export function WantToTryCard({ items }: { items: WantToTryItem[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="mau-dicoba" className="space-y-3 rounded-lg surface-glass p-4">
      <h2 id="mau-dicoba" className="flex items-center gap-2 font-heading text-title-sm font-semibold">
        <IconBook size={20} /> Mau dicoba
      </h2>
      <ul className="divide-y divide-line">
        {items.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0">
            <RecipeMedia variant="thumb" photo={recipePhoto(r)} illustration={toDishKind(r.illustration)} className="size-12" />
            <div className="min-w-0 flex-1 basis-48">
              <Link href={`/resep/${r.id}`} className="focus-ring rounded-sm font-semibold hover:underline">
                {r.name}
              </Link>
              <p className="text-sm text-ink-muted">
                {r.missing.length > 0 ? `kurang: ${shortList(r.missing.map((m) => m.name.toLowerCase()))}` : "Semua bahan sudah ada di dapur"}
              </p>
            </div>
            {r.missing.length > 0 && (
              <AddMissingButton recipeId={r.id} ingredientIds={r.missing.map((m) => m.id)} label={`Tambah yang kurang (${r.missing.length})`} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "a, b, c, d +3 lainnya": keeps long lists to two lines on a phone. */
function shortList(names: string[], max = 4): string {
  return names.length <= max ? names.join(", ") : `${names.slice(0, max).join(", ")} +${names.length - max} lainnya`;
}
