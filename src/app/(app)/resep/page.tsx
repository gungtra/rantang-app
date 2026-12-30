import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { RecipeList } from "@/components/app/recipe/recipe-list";
import { buttonClasses } from "@/components/ui/button";
import { IconBook, IconPlus } from "@/components/ui/icons";
import { getRecipeList } from "@/server/queries";

export const metadata: Metadata = { title: "Resep" };

export default function ResepPage() {
  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader
        title="Resep"
        subtitle="Masakan rumahan untuk sekeluarga, lengkap dengan versi si kecil."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/resep/simpan" className={buttonClasses({ variant: "primary" })}>
              <IconBook size={18} /> Simpan resep
            </Link>
            <Link href="/kelola/resep/baru" className={buttonClasses({ variant: "secondary" })}>
              <IconPlus size={18} /> Tulis resep
            </Link>
          </div>
        }
      />
      <Suspense fallback={<PageLoading label="Membuka resep…" variant="cards" />}>
        <Recipes />
      </Suspense>
    </div>
  );
}

async function Recipes() {
  return <RecipeList recipes={await getRecipeList()} />;
}
