import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/common/page-header";
import { PageLoading } from "@/components/app/common/page-loading";
import { SuggestView } from "@/components/app/suggest/suggest-view";
import { EATER_GROUPS, GROUP_SLOTS, MEAL_SLOTS, type EaterGroup, type MealSlot } from "@/lib/constants";
import { pickTarget } from "@/lib/day";
import { servingsFor } from "@/lib/planner";
import { getIngredients, getKitchen, getToday } from "@/server/queries";

export const metadata: Metadata = { title: "Masak apa sekarang?" };

export default function MasakApaPage(props: PageProps<"/masak-apa">) {
  return (
    <div className="space-y-5 md:space-y-6">
      <PageHeader title="Masak apa sekarang?" subtitle="Dari isi dapur, waktu yang ada, dan siapa yang makan." />
      <Suspense fallback={<PageLoading label="Mencari ide masakan…" variant="cards" />}>
        <Suggest searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Suggest({ searchParams }: { searchParams: PageProps<"/masak-apa">["searchParams"] }) {
  const [sp, today, ingredients, kitchen] = await Promise.all([searchParams, getToday(), getIngredients(), getKitchen()]);
  const groups = today.groups;
  const target = pickTarget(today.log, groups, today.mealTimes, today.nowMinutes);

  const askedGroups = String(sp.untuk ?? "")
    .split(",")
    .filter((g): g is EaterGroup => (EATER_GROUPS as readonly string[]).includes(g) && groups.includes(g as EaterGroup));
  const who = askedGroups.length ? askedGroups : (target?.groups ?? groups);
  const askedSlot = (MEAL_SLOTS as readonly string[]).includes(String(sp.slot)) ? (sp.slot as MealSlot) : null;
  const fallbackSlot = target?.slot ?? "siang";
  const slot = [askedSlot, fallbackSlot, "siang" as const].find((s): s is MealSlot => s != null && who.some((g) => GROUP_SLOTS[g].includes(s)))!;

  const usable = ingredients.filter((i) => !i.staple);
  const usableIds = new Set(usable.map((i) => i.id));
  return (
    <SuggestView
      groups={groups}
      groupNames={today.groupNames}
      initialGroups={who}
      initialSlot={slot}
      initialMinutes={slot === "sarapan" ? "15" : "30"}
      ingredients={usable.map(({ id, slug, name, icon, category }) => ({ id, slug, name, icon, category }))}
      kitchen={kitchen.map((k) => k.ingredientId).filter((id) => usableIds.has(id))}
      stale={kitchen.filter((k) => k.stale).map((k) => k.ingredientId)}
      beliLabels={today.toddlerSnackLabels}
      portions={{ kecil: servingsFor(today.household, ["kecil"]), dewasa: servingsFor(today.household, ["dewasa"]) }}
    />
  );
}
