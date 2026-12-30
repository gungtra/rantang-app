import type { SkyPhase } from "@/components/motion";

/**
 * The kitchen sky follows the meal times: dawn for breakfast, bright midday
 * for lunch, warm dusk for the afternoon, night for dinner.
 */
export function skyPhaseAt(hours: number, minutes: number): SkyPhase {
  const t = hours * 60 + minutes;
  if (t >= 5 * 60 && t < 10 * 60) return "pagi";
  if (t >= 10 * 60 && t < 15 * 60) return "siang";
  if (t >= 15 * 60 && t < 18 * 60 + 30) return "sore";
  return "malam";
}
