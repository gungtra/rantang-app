import { ONBOARDING_STEP_COUNT, type OnboardingStep } from "./constants";

export interface OnboardingProgress {
  onboardingDone: boolean;
  /** Last saved step (0 before the first one). */
  onboardingStep: number;
  hasToddler: boolean;
}

/**
 * Which step /mulai opens, and the wizard's React key: the key changes only when the URL asks for a
 * step (`?langkah=`), so saving a step and refreshing never remounts the wizard under the user.
 */
export function wizardStep(langkah: string | undefined, p: OnboardingProgress): { step: OnboardingStep; key: string } {
  const requested = Number(langkah);
  let resume = p.onboardingDone ? 1 : Math.min(ONBOARDING_STEP_COUNT, p.onboardingStep + 1);
  // Step 2 (toddler rules) only exists with a toddler.
  if (resume === 2 && !p.hasToddler) resume = 3;
  const asked = Number.isInteger(requested) && requested >= 1 && requested <= ONBOARDING_STEP_COUNT;
  const step = (asked ? requested : resume) as OnboardingStep;
  return { step, key: asked ? `langkah-${step}` : "lanjut" };
}

/**
 * Stores typed on step 4 get their ids when the server saves the step. When the refreshed store list
 * brings ids the wizard has not seen, the new active ones join the selection.
 */
export function syncNewStores(
  known: number[],
  stores: { id: number; isActive: boolean }[],
  active: number[],
): { known: number[]; active: number[] } | null {
  const added = stores.filter((s) => !known.includes(s.id));
  if (added.length === 0) return null;
  return { known: stores.map((s) => s.id), active: [...active, ...added.filter((s) => s.isActive).map((s) => s.id)] };
}
