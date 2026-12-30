import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { buttonClasses } from "@/components/ui/button";
import { IconFolder } from "@/components/ui/icons";
import { DietForm, GroupNamesForm, MealTimesForm } from "@/components/app/settings/inline-settings";
import { ALLERGEN_LABELS, EQUIPMENT_LABELS, GROUP_SLOTS, TODDLER_DISCLAIMER, type ToddlerRules } from "@/lib/constants";
import { groupsFor } from "@/lib/day";
import { formatNumber } from "@/lib/format";
import { servingsPerMeal } from "@/lib/planner";
import { getKitchen, getOnboardingData } from "@/server/queries";

export const metadata: Metadata = { title: "Pengaturan" };

export default function PengaturanPage() {
  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader title="Pengaturan" subtitle="Perubahan langsung dipakai untuk saran masakan." />
      <Suspense fallback={<PageLoading label="Membuka pengaturan…" />}>
        <Settings />
      </Suspense>
    </div>
  );
}

type Row = { step: number; label: string; value: string };

async function Settings() {
  const [{ household: h, stores, ingredients }, kitchen] = await Promise.all([getOnboardingData(), getKitchen()]);
  const groups = groupsFor(h);
  const kitchenCount = kitchen.length;
  const list = (xs: string[]) => (xs.length ? xs.join(", ") : "Tidak ada");
  const row = (step: number, label: string, value: string): Row => ({ step, label, value });

  return (
    <div className="@container">
      <div className="grid items-start gap-4 @2xl:grid-cols-2 lg:gap-5">
        <SettingsCard title="Keluarga">
          <Rows rows={[row(1, "Yang makan", `${h.adults} dewasa, ${h.children} anak, ${h.toddlerAges.length} balita · ${formatNumber(servingsPerMeal(h))} porsi sekali makan`)]} />
          <div className="border-t border-line">
            <GroupNamesForm names={h.groupNames} groups={groups} />
          </div>
        </SettingsCard>

        {groups.includes("kecil") && (
          <SettingsCard title="Si kecil">
            <Rows rows={[row(2, "Aturan makan si kecil", toddlerRulesSummary(h.toddlerRules))]} />
            <p className="border-t border-line px-4 py-3 text-xs text-ink-subtle">{TODDLER_DISCLAIMER}</p>
          </SettingsCard>
        )}

        <SettingsCard title="Jam makan">
          <MealTimesForm times={h.mealTimes} slots={groups.flatMap((g) => GROUP_SLOTS[g])} />
        </SettingsCard>

        <SettingsCard title="Dapur & toko">
          <Rows
            rows={[
              row(3, "Alat dapur", list(h.equipment.map((e) => EQUIPMENT_LABELS[e]))),
              row(4, "Tempat belanja", list(stores.filter((s) => s.isActive).map((s) => s.name))),
            ]}
          />
          <div className="border-t border-line">
            <DietForm diet={h.diet} />
          </div>
          <Link href="/dapur" className="focus-ring flex items-center justify-between gap-3 border-t border-line px-4 py-3 hover:bg-surface-muted">
            <span>
              <span className="block font-semibold">Isi dapur</span>
              <span className="block text-sm text-ink-muted">{kitchenCount} bahan tercatat</span>
            </span>
            <span className="text-sm font-semibold text-accent-ink">Buka</span>
          </Link>
        </SettingsCard>

        <SettingsCard title="Selera">
          <Rows
            rows={[
              row(5, "Alergi", list(h.allergens.map((a) => ALLERGEN_LABELS[a]))),
              row(5, "Tidak suka", list([...ingredients.filter((i) => h.dislikes.includes(i.id)).map((i) => i.name), ...h.dislikeTerms])),
            ]}
          />
        </SettingsCard>

        <SettingsCard title="Data">
          <div className="space-y-3 p-4">
            <p className="text-ink-muted">Tambah atau ubah resep, bahan, harga, dan toko. Buat cadangan data rumah.</p>
            <Link href="/kelola" className={buttonClasses({ variant: "secondary", fullWidth: true })}>
              <IconFolder size={18} /> Kelola resep, bahan, harga, toko & backup
            </Link>
          </div>
        </SettingsCard>
      </div>
    </div>
  );
}

function toddlerRulesSummary(r: ToddlerRules): string {
  const parts = [
    r.noMsg ? "Tanpa MSG" : "MSG boleh",
    r.noChili ? "tanpa cabai" : "cabai boleh",
    r.saltSugar === "sedikit" ? "garam, gula, kecap sedikit boleh" : "hindari garam, gula, kecap",
  ];
  if (r.seasoningNote) parts.push(`pakai ${r.seasoningNote}`);
  return parts.join(" · ");
}

function SettingsCard({ title, children }: { title: string; children: ReactNode }) {
  const id = `set-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className="overflow-hidden rounded-lg surface-glass">
      <h2 id={id} className="px-4 pt-4 pb-1 font-heading text-title-md font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-line">
      {rows.map((r) => (
        <li key={r.label} className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="font-semibold">{r.label}</p>
            <p className="line-clamp-2 text-sm text-ink-muted">{r.value}</p>
          </div>
          <Link
            href={`/mulai?langkah=${r.step}&dari=pengaturan`}
            className={buttonClasses({ variant: "ghost", size: "sm" })}
            aria-label={`Ubah ${r.label.toLowerCase()}`}
          >
            Ubah
          </Link>
        </li>
      ))}
    </ul>
  );
}
