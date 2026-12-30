import { Caprasimo } from "next/font/google";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageLoading } from "@/components/app/common/page-loading";
import { TodayView } from "@/components/app/today/today-view";
import { audiencesFor } from "@/lib/home";
import { servingsFor } from "@/lib/planner";
import { getHomeMenu, getShoppingData, getToday } from "@/server/queries";

// Headings of the front page only; self-hosted at build time like the fonts in the root layout.
const caprasimo = Caprasimo({ weight: "400", subsets: ["latin"], display: "swap", variable: "--font-depan" });

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoading label="Membuka hari ini…" />}>
      <Home />
    </Suspense>
  );
}

async function Home() {
  const data = await getToday();
  if (!data.household.onboardingDone) redirect("/mulai");
  const audiences = audiencesFor(data.household, data.groups);
  const plannedIds = data.log.flatMap((e) => (e.status === "rencana" && e.recipe ? [e.recipe.id] : []));
  const [menu, shopping] = await Promise.all([getHomeMenu(audiences, plannedIds), getShoppingData()]);
  return (
    <TodayView
      fontClass={caprasimo.variable}
      data={{
        date: data.date,
        nowMinutes: data.nowMinutes,
        groups: data.groups,
        groupNames: data.groupNames,
        mealTimes: data.mealTimes,
        log: data.log,
        beliLabels: data.beliLabels,
        recipes: data.recipes,
        recentCooked: data.recentCooked,
        audiences,
        menu,
        portions: { kecil: servingsFor(data.household, ["kecil"]), dewasa: servingsFor(data.household, ["dewasa"]) },
        shopping: shopping.rows,
      }}
    />
  );
}
