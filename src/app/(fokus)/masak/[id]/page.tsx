import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageLoading } from "@/components/app/common/page-loading";
import { CookMode } from "@/components/app/recipe/cook-mode";
import { EATER_GROUPS, GROUP_SLOTS, type EaterGroup, type MealSlot } from "@/lib/constants";
import { formatPortions } from "@/lib/portions";
import { prepRows } from "@/lib/prep";
import { getRecipeDetail, getToday } from "@/server/queries";

export const metadata: Metadata = { title: "Mode masak" };

export default function MasakPage(props: PageProps<"/masak/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl p-4 md:p-8">
          <PageLoading label="Menyiapkan mode masak…" />
        </div>
      }
    >
      <Masak params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Masak({ params, searchParams }: { params: PageProps<"/masak/[id]">["params"]; searchParams: PageProps<"/masak/[id]">["searchParams"] }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [detail, today] = await Promise.all([getRecipeDetail(Number(id)), getToday()]);
  if (!detail) notFound();
  // "?untuk=kecil.siang,dewasa.siang": the meal slots this cook resolves.
  const targets = String(sp.untuk ?? "")
    .split(",")
    .map((t) => t.split(".") as [string, string])
    .filter(([g, slot]) => (EATER_GROUPS as readonly string[]).includes(g) && GROUP_SLOTS[g as EaterGroup].includes(slot as MealSlot))
    .map(([g, slot]) => ({ eaterGroup: g as EaterGroup, slot: slot as MealSlot }));
  const porsi = Number(sp.porsi);
  const servings = Number.isFinite(porsi) && porsi > 0 && porsi <= 50 ? porsi : detail.householdServings;
  return (
    <CookMode
      recipe={{ id: detail.recipe.id, name: detail.recipe.name, steps: detail.recipe.steps, toddlerNotes: detail.recipe.toddlerNotes }}
      hasToddler={detail.hasToddler}
      toddlerAdvice={detail.toddlerAdvice}
      toddlerSetAsideStep={detail.toddlerSetAsideStep}
      servingsLabel={formatPortions(servings)}
      servings={servings}
      targets={targets}
      groupNames={today.groupNames}
      prep={prepRows(detail.ingredients, servings, detail.recipe.baseServings, new Set(detail.kitchenIds))}
    />
  );
}
