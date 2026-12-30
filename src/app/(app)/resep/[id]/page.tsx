import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageLoading } from "@/components/app/common/page-loading";
import { RecipeDetail } from "@/components/app/recipe/recipe-detail";
import { getRecipeDetail } from "@/server/queries";

export default function RecipePage(props: PageProps<"/resep/[id]">) {
  return (
    <Suspense fallback={<PageLoading label="Membuka resep…" />}>
      <Recipe params={props.params} />
    </Suspense>
  );
}

async function Recipe({ params }: { params: PageProps<"/resep/[id]">["params"] }) {
  const { id } = await params;
  const detail = await getRecipeDetail(Number(id));
  if (!detail) notFound();
  return <RecipeDetail {...detail} />;
}
