import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/app/common/back-link";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { IngredientForm } from "@/components/app/manage/ingredient-form";
import { getIngredientDetail, getNow, getStores } from "@/server/queries";

export default function EditIngredientPage(props: PageProps<"/kelola/bahan/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditIngredient params={props.params} />
    </Suspense>
  );
}

async function EditIngredient({ params }: { params: PageProps<"/kelola/bahan/[id]">["params"] }) {
  const { id } = await params;
  const [stores, now] = await Promise.all([getStores(), getNow()]);
  if (id === "baru") {
    return (
      <div className="space-y-4">
        <BackLink href="/kelola?tab=bahan">Bahan & harga</BackLink>
        <PageHeader title="Bahan baru" />
        <IngredientForm ingredient={null} packages={[]} stores={stores} now={now} />
      </div>
    );
  }
  const data = await getIngredientDetail(Number(id));
  if (!data) notFound();
  return (
    <div className="space-y-4">
      <BackLink href="/kelola?tab=bahan">Bahan & harga</BackLink>
      <PageHeader title={data.ingredient.name} />
      <IngredientForm ingredient={data.ingredient} packages={data.packages} stores={data.stores} now={now} />
    </div>
  );
}
