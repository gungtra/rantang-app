import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoading } from "@/components/app/common/page-loading";
import { OnboardingWizard } from "@/components/app/onboarding/onboarding-wizard";
import { wizardStep } from "@/lib/onboarding-step";
import { getOnboardingData } from "@/server/queries";

export const metadata: Metadata = { title: "Kenalan dulu" };

export default function MulaiPage(props: PageProps<"/mulai">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl p-4 md:p-8">
          <PageLoading label="Menyiapkan pertanyaan…" />
        </div>
      }
    >
      <Mulai searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Mulai({ searchParams }: { searchParams: PageProps<"/mulai">["searchParams"] }) {
  const [data, params] = await Promise.all([getOnboardingData(), searchParams]);
  const fromSettings = params.dari === "pengaturan";
  const langkah = typeof params.langkah === "string" ? params.langkah : undefined;
  const h = data.household;
  const { step, key } = wizardStep(langkah, { onboardingDone: h.onboardingDone, onboardingStep: h.onboardingStep, hasToddler: h.toddlerAges.length > 0 });
  return <OnboardingWizard key={key} data={data} initialStep={step} returnTo={fromSettings ? "/pengaturan" : null} />;
}
