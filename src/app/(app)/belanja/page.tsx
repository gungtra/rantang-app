import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { ShoppingList } from "@/components/app/shopping/shopping-list";
import { WantToTryCard } from "@/components/app/shopping/want-to-try-card";
import { todayISO } from "@/lib/time";
import { getShoppingData, getWantToTry } from "@/server/queries";

export const metadata: Metadata = { title: "Daftar belanja" };

export default function BelanjaPage() {
  return (
    <Suspense fallback={<PageLoading label="Membuka daftar belanja…" />}>
      <Belanja />
    </Suspense>
  );
}

async function Belanja() {
  const [{ rows }, wantToTry] = await Promise.all([getShoppingData(), getWantToTry()]);
  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader title="Daftar belanja" />
      <ShoppingList today={todayISO()} rows={rows} footer={<WantToTryCard items={wantToTry} />} />
    </div>
  );
}
