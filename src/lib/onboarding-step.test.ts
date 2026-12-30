import { describe, expect, it } from "vitest";
import { syncNewStores, wizardStep } from "./onboarding-step";

const fresh = { onboardingDone: false, onboardingStep: 0, hasToddler: true };

describe("wizardStep", () => {
  it("resumes after the last saved step, skipping toddler rules without a toddler", () => {
    expect(wizardStep(undefined, fresh).step).toBe(1);
    expect(wizardStep(undefined, { ...fresh, onboardingStep: 3 }).step).toBe(4);
    expect(wizardStep(undefined, { ...fresh, onboardingStep: 1, hasToddler: false }).step).toBe(3);
    expect(wizardStep(undefined, { ...fresh, onboardingDone: true, onboardingStep: 6 }).step).toBe(1);
  });

  it("opens the step the URL asks for", () => {
    expect(wizardStep("4", fresh).step).toBe(4);
    expect(wizardStep("9", fresh).step).toBe(1);
  });

  // Each "Lanjut" saves the step and refreshes the page. If the key followed the saved step, the
  // wizard would remount when the refreshed tree streams in and drop taps made on the next step.
  it("keeps one key while the saved step advances", () => {
    const keys = [0, 1, 2, 3, 4, 5].map((n) => wizardStep(undefined, { ...fresh, onboardingStep: n }).key);
    expect(new Set(keys).size).toBe(1);
  });

  it("re-keys when the URL asks for another step", () => {
    const keys = [undefined, "1", "3"].map((langkah) => wizardStep(langkah, fresh).key);
    expect(new Set(keys).size).toBe(3);
  });
});

describe("syncNewStores", () => {
  const stores = [
    { id: 1, isActive: true },
    { id: 2, isActive: false },
  ];

  it("does nothing while the store list is unchanged", () => {
    expect(syncNewStores([1, 2], stores, [1])).toBeNull();
  });

  // Stores typed on step 4 are created by the server when the step is saved.
  it("marks stores the server just created as active", () => {
    const next = syncNewStores([1, 2], [...stores, { id: 7, isActive: true }, { id: 8, isActive: false }], [1]);
    expect(next).toEqual({ known: [1, 2, 7, 8], active: [1, 7] });
  });
});
