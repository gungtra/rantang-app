import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/app/common/back-link";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { RecipeForm } from "@/components/app/manage/recipe-form";
import { getIngredients, getRecipeForEdit } from "@/server/queries";

export default function EditRecipePage(props: PageProps<"/kelola/resep/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditRecipe params={props.params} />
    </Suspense>
  );
}

async function EditRecipe({ params }: { params: PageProps<"/kelola/resep/[id]">["params"] }) {
  const { id } = await params;
  const ingredients = await getIngredients();
  if (id === "baru") {
    return (
      <div className="space-y-4">
        <BackLink href="/kelola?tab=resep">Semua resep</BackLink>
        <PageHeader title="Resep baru" />
        <RecipeForm recipe={null} rows={[]} ingredients={ingredients} />
      </div>
    );
  }
  const data = await getRecipeForEdit(Number(id));
  if (!data) notFound();
  return (
    <div className="space-y-4">
      <BackLink href="/kelola?tab=resep">Semua resep</BackLink>
      <PageHeader title="Ubah resep" />
      <RecipeForm recipe={data.recipe} rows={data.ingredients} ingredients={ingredients} />
    </div>
  );
}
