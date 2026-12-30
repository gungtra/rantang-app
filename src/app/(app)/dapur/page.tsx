import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { KitchenView } from "@/components/app/pantry/kitchen-view";
import { getIngredients, getKitchen } from "@/server/queries";

export const metadata: Metadata = { title: "Isi dapur" };

export default function DapurPage() {
  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader title="Isi dapur" subtitle="Yang ada di rumah. Dipakai untuk saran masakan." />
      <Suspense fallback={<PageLoading label="Membuka isi dapur…" />}>
        <Dapur />
      </Suspense>
    </div>
  );
}

async function Dapur() {
  const [items, ingredients] = await Promise.all([getKitchen(), getIngredients()]);
  return (
    <KitchenView
      items={items}
      ingredients={ingredients.filter((i) => !i.staple).map(({ id, slug, name, icon, category }) => ({ id, slug, name, icon, category }))}
    />
  );
}
