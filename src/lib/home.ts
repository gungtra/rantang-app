import { GROUP_SLOTS, type EaterGroup, type MealSlot } from "@/lib/constants";
import { isOpen, type DayLogEntry } from "@/lib/day";

/** Who a suggestion on Hari ini is for: everyone, or one eater group. */
export type Audience = { key: string; label: string; groups: EaterGroup[] };

/** Key of one suggestion list in `HomeMenu.lists`. */
export function homeListKey(slot: MealSlot, audienceKey: string): string {
  return `${slot}.${audienceKey}`;
}

const COUNT_WORDS = ["", "Sendiri", "Berdua", "Bertiga", "Berempat", "Berlima", "Berenam", "Bertujuh", "Berdelapan"];

/**
 * "Bertiga / Berdua / Si kecil". The labels follow the family's own group names: "Kami berdua" plus one toddler
 * is "Bertiga". When the name holds no number ("Ayah & Ibu"), everyone in the household is counted instead.
 */
export function audiencesFor(
  h: { adults: number; children: number; toddlerAges: number[]; groupNames: Record<EaterGroup, string> },
  groups: EaterGroup[],
): Audience[] {
  const short = h.groupNames.dewasa.trim().replace(/^kami\s+/i, "");
  const grownUps = short.charAt(0).toUpperCase() + short.slice(1);
  const dewasa: Audience = { key: "dewasa", label: grownUps, groups: ["dewasa"] };
  if (!groups.includes("kecil")) return [dewasa];
  const named = COUNT_WORDS.indexOf(grownUps);
  const total = (named > 0 ? named : h.adults + h.children) + h.toddlerAges.length;
  return [
    { key: "semua", label: COUNT_WORDS[total] ?? "Semua", groups: ["kecil", "dewasa"] },
    dewasa,
    { key: "kecil", label: h.groupNames.kecil, groups: ["kecil"] },
  ];
}

/** The audiences that eat at a slot and still have it open (a planned dish may still change). */
export function openAudiences(audiences: Audience[], log: DayLogEntry[], slot: MealSlot): Audience[] {
  return audiences.filter((a) => a.groups.every((g) => GROUP_SLOTS[g].includes(slot) && isOpen(log, g, slot)));
}

/** Suggestions without dishes that are already on today's menu at another meal, unless nothing would be left. */
export function withoutRepeats(ids: number[], log: (DayLogEntry & { recipe: { id: number } | null })[], slot: MealSlot): number[] {
  const taken = new Set(log.flatMap((e) => (e.slot !== slot && e.recipe ? [e.recipe.id] : [])));
  const fresh = ids.filter((id) => !taken.has(id));
  return fresh.length > 0 ? fresh : ids;
}

/** "wortel", "wortel dan kol", "wortel, kol, dan tomat". */
export function joinNames(names: string[]): string {
  const lower = names.map((n) => n.charAt(0).toLowerCase() + n.slice(1));
  if (lower.length <= 2) return lower.join(" dan ");
  return `${lower.slice(0, -1).join(", ")}, dan ${lower.at(-1)}`;
}
