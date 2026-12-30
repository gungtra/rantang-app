import type { Metadata } from "next";
import { Suspense } from "react";
import { BackLink } from "@/components/app/common/back-link";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { SaveRecipeFlow } from "@/components/app/manage/save-recipe-flow";
import { getIngredients } from "@/server/queries";

export const metadata: Metadata = { title: "Simpan resep" };

export default function SaveRecipePage() {
  return (
    <Suspense fallback={<PageLoading label="Menyiapkan formulir resep…" />}>
      <SaveRecipe />
    </Suspense>
  );
}

async function SaveRecipe() {
  const ingredients = await getIngredients();
  return (
    <div className="space-y-4">
      <BackLink href="/resep">Resep</BackLink>
      <PageHeader title="Simpan resep" />
      <SaveRecipeFlow ingredients={ingredients} />
    </div>
  );
}
