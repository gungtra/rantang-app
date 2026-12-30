import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { BackupPanel, IngredientsPanel, RecipesPanel, StoresPanel } from "@/components/app/manage/manage-panels";
import { MANAGE_TABS, type ManageTab } from "@/components/app/manage/tabs";
import { getManageData } from "@/server/queries";

export const metadata: Metadata = { title: "Kelola data" };

export default function KelolaPage(props: PageProps<"/kelola">) {
  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader title="Kelola data" subtitle="Resep, bahan & harga, toko, dan cadangan data." />
      <Suspense fallback={<PageLoading label="Membuka data…" />}>
        <Kelola searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Kelola({ searchParams }: { searchParams: PageProps<"/kelola">["searchParams"] }) {
  const sp = await searchParams;
  const tab: ManageTab = MANAGE_TABS.some((t) => t.id === sp.tab) ? (sp.tab as ManageTab) : "resep";
  const data = await getManageData();
  return (
    <>
      <nav aria-label="Bagian kelola data" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <ul className="flex w-max gap-1 rounded-pill border border-line bg-surface-muted p-1">
          {MANAGE_TABS.map((t) => {
            const current = tab === t.id;
            return (
              <li key={t.id}>
                <Link
                  href={`/kelola?tab=${t.id}`}
                  aria-current={current ? "page" : undefined}
                  className={[
                    "focus-ring inline-flex min-h-11 items-center rounded-pill px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                    current ? "bg-surface text-accent-ink shadow-card" : "text-ink-muted hover:text-ink",
                  ].join(" ")}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {tab === "resep" && <RecipesPanel recipes={data.recipes} />}
      {tab === "bahan" && <IngredientsPanel ingredients={data.ingredients} stores={data.stores} />}
      {tab === "toko" && <StoresPanel stores={data.stores} />}
      {tab === "backup" && <BackupPanel />}
    </>
  );
}
