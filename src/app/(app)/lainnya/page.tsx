import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { IconCategory, IconFolder, IconSettings } from "@/components/ui/icons";
import { Pill } from "@/components/ui/pill";
import { getKitchen } from "@/server/queries";

export const metadata: Metadata = { title: "Lainnya" };

export default function LainnyaPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="Lainnya" />
      <Suspense fallback={<PageLoading label="Membuka…" />}>
        <Menu />
      </Suspense>
    </div>
  );
}

async function Menu() {
  const kitchen = await getKitchen();
  const stale = kitchen.filter((k) => k.stale).length;
  const items = [
    {
      href: "/dapur",
      icon: <IconCategory category="kulkas" size={22} />,
      title: "Isi dapur",
      desc: `${kitchen.length} bahan tercatat`,
      badge: stale > 0 ? `${stale} perlu dicek` : null,
    },
    { href: "/kelola", icon: <IconFolder size={22} />, title: "Kelola data", desc: "Resep, bahan & harga, toko, cadangan data", badge: null },
    { href: "/pengaturan", icon: <IconSettings size={22} />, title: "Pengaturan", desc: "Keluarga, aturan si kecil, jam makan, dapur", badge: null },
  ];
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-lg surface-glass">
      {items.map((it) => (
        <li key={it.href}>
          <Link href={it.href} className="focus-ring flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-surface-muted">
            <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent-ink">
              {it.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{it.title}</span>
              <span className="block text-sm text-ink-muted">{it.desc}</span>
            </span>
            {it.badge && <Pill tone="warning">{it.badge}</Pill>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
