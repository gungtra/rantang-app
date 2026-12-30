import Link from "next/link";
import { toDishKind } from "@/components/app/recipe/dish-kind";
import { RecipeMedia } from "@/components/ui/recipe-media";
import { GROUP_SLOTS, MEAL_LOG_STATUS_LABELS, MEAL_SLOT_LABELS, type EaterGroup, type MealSlot } from "@/lib/constants";
import { recipePhoto } from "@/lib/recipe-photo";
import type { TodayLogEntry } from "@/server/queries";

export interface TiffinProps {
  slots: MealSlot[];
  groups: EaterGroup[];
  groupNames: Record<EaterGroup, string>;
  /** Label for a dish both groups share ("Bertiga"). */
  everyone: string;
  mealTimes: Record<MealSlot, string>;
  log: TodayLogEntry[];
  /** Tier that was just filled (it drops into place). */
  filled: MealSlot | null;
  canSuggest: (slot: MealSlot) => boolean;
  onSuggest: (slot: MealSlot) => void;
  /** `shared`: the tier holds one dish for everyone, so the change is meant for all of them. */
  onEdit: (group: EaterGroup, slot: MealSlot, shared?: boolean) => void;
  cookHref: (recipeId: number, groups: EaterGroup[], slot: MealSlot) => string;
}

/** Today's menu as a stacked rantang: one tier per meal, filled by what each group eats. */
export function Tiffin({ slots, groups, groupNames, everyone, mealTimes, log, filled, canSuggest, onSuggest, onEdit, cookHref }: TiffinProps) {
  return (
    <div className="depan-rantang">
      <div className="depan-gagang" aria-hidden />
      <div className="depan-tutup" aria-hidden />
      <ul className="depan-susun">
        {slots.map((slot) => {
          const eaters = groups.filter((g) => GROUP_SLOTS[g].includes(slot));
          const entries = eaters.map((group) => ({ group, entry: log.find((e) => e.eaterGroup === group && e.slot === slot) ?? null }));
          const [first, second] = entries;
          const empty = entries.every((e) => !e.entry);
          const same = second != null && first.entry?.recipe != null && first.entry.recipe.id === second.entry?.recipe?.id && first.entry.status === second.entry.status;
          const label = MEAL_SLOT_LABELS[slot];
          return (
            <li key={slot} data-slot={slot} data-turun={filled === slot || undefined} aria-label={label}>
              <div className="depan-tingkat">
                <h3>
                  <span>{mealTimes[slot].replace(":", ".")}</span> {label}
                </h3>
                {canSuggest(slot) && (
                  <button type="button" className="depan-ubah" data-kosong={empty || undefined} aria-label={`${empty ? "Pilih" : "Ganti"} ${label.toLowerCase()}`} onClick={() => onSuggest(slot)}>
                    {empty ? "Pilih" : "Ganti"}
                  </button>
                )}
              </div>
              <div className="depan-sajian">
                {same ? (
                  <Serving entry={first.entry!} who={everyone} slot={slot} onEdit={() => onEdit(first.group, slot, true)} cookHref={cookHref(first.entry!.recipe!.id, eaters, slot)} />
                ) : (
                  entries.map(({ group, entry }) =>
                    entry ? (
                      <Serving key={group} entry={entry} who={groupNames[group]} slot={slot} onEdit={() => onEdit(group, slot)} cookHref={entry.recipe ? cookHref(entry.recipe.id, [group], slot) : null} />
                    ) : (
                      <p key={group} className="depan-saji-kosong">
                        <span>{eaters.length > 1 ? `${groupNames[group]}: belum ada` : "Masih kosong"}</span>
                        <button type="button" onClick={() => onEdit(group, slot)} aria-label={`Catat ${label.toLowerCase()} ${groupNames[group]}`}>
                          Catat
                        </button>
                      </p>
                    ),
                  )
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Serving({ entry, who, slot, onEdit, cookHref }: { entry: TodayLogEntry; who: string; slot: MealSlot; onEdit: () => void; cookHref: string | null }) {
  const name = entry.recipe?.name ?? entry.label;
  const status = MEAL_LOG_STATUS_LABELS[entry.status];
  return (
    <div className="depan-saji">
      {entry.recipe && <RecipeMedia variant="thumb" photo={recipePhoto(entry.recipe)} illustration={toDishKind(entry.recipe.illustration)} />}
      <div>
        <p className="depan-saji-nama">{entry.recipe ? <Link href={`/resep/${entry.recipe.id}`}>{name}</Link> : (name ?? status)}</p>
        <p>
          {who}
          {name ? <span className="depan-status"> · {status}</span> : null}
        </p>
        <p className="depan-saji-aksi">
          {entry.status === "rencana" && cookHref && <Link href={cookHref}>Mulai masak</Link>}
          <button type="button" onClick={onEdit} aria-label={`Ubah ${MEAL_SLOT_LABELS[slot].toLowerCase()} ${who}`}>
            Ubah
          </button>
        </p>
      </div>
    </div>
  );
}
