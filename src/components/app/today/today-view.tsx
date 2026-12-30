"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";
import { Logo } from "@/components/ui/logo";
import { NOT_SAVED, send } from "@/components/app/common/send";
import { useLiveRefresh } from "@/components/app/common/use-live-refresh";
import { GROUP_SLOTS, MEAL_SLOTS, MEAL_SLOT_LABELS, NUTRITION_DISCLAIMER, type EaterGroup, type MealSlot } from "@/lib/constants";
import { isOpen, pickTarget } from "@/lib/day";
import { homeListKey, openAudiences, withoutRepeats, type Audience } from "@/lib/home";
import { planMealAction, unplanMealAction } from "@/server/actions";
import type { HomeMenu } from "@/server/home-service";
import type { ShoppingRow, TodayLogEntry } from "@/server/queries";
import { SlotEditor, type RecipeOption } from "./slot-editor";
import { Suggestion } from "./suggestion";
import { Tiffin } from "./tiffin";
import { ToBuy } from "./to-buy";

export interface TodayData {
  date: string;
  nowMinutes: number;
  groups: EaterGroup[];
  groupNames: Record<EaterGroup, string>;
  mealTimes: Record<MealSlot, string>;
  log: TodayLogEntry[];
  beliLabels: string[];
  recipes: (RecipeOption & { illustration: string | null })[];
  recentCooked: RecipeOption[];
  audiences: Audience[];
  menu: HomeMenu;
  /** Portions each group eats, for cook mode. */
  portions: Record<EaterGroup, number>;
  shopping: ShoppingRow[];
}

/** While open, re-read the day so the next meal follows the clock (and the date after midnight). */
const REFRESH_MS = 5 * 60 * 1000;
const TOAST_MS = 3500;

function longDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d)));
}

function masakApaHref(slot: MealSlot, groups: EaterGroup[]): string {
  return `/masak-apa?slot=${slot}&untuk=${groups.join(",")}`;
}

/** Scrolls smoothly unless the person asked for less motion. */
function scrollToElement(el: Element | null, block: ScrollLogicalPosition) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el?.scrollIntoView({ block, behavior: still ? "auto" : "smooth" });
}

/**
 * "Hari ini", the front page: one suggestion with a big photo, today's menu as a stacked rantang (one tier per
 * meal), and what still has to be bought. Picking a dish plans it for the meal and fills its tier; cooking it
 * (or logging bought food, leftovers or a skipped meal) resolves the tier.
 */
export function TodayView({ data, fontClass }: { data: TodayData; fontClass: string }) {
  const { groups, groupNames, mealTimes, log, menu } = data;
  // What the person chose; null follows the clock, the open groups and the ranking.
  const [slotPick, setSlotPick] = useState<MealSlot | null>(null);
  const [whoPick, setWhoPick] = useState<string | null>(null);
  const [dishPick, setDishPick] = useState<number | null>(null);
  const [filled, setFilled] = useState<MealSlot | null>(null);
  const [toast, setToast] = useState<{ text: string; failed?: boolean } | null>(null);
  const [editing, setEditing] = useState<{ group: EaterGroup; slot: MealSlot; shared: boolean } | null>(null);
  const [pending, start] = useTransition();
  // A tab left open past midnight starts the new day afresh.
  const [day, setDay] = useState(data.date);
  if (day !== data.date) {
    setDay(data.date);
    setSlotPick(null);
    setWhoPick(null);
    setDishPick(null);
    setFilled(null);
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // A tab left open (or another phone logging a meal) must not leave a stale day on screen.
  useLiveRefresh(REFRESH_MS);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (editing && !el.open) el.showModal();
    if (!editing && el.open) el.close();
  }, [editing]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(id);
  }, [toast]);

  // The tier just filled: show it once the new menu is on screen.
  useEffect(() => {
    if (filled) scrollToElement(root.current?.querySelector(`[data-slot="${filled}"]`) ?? null, "center");
  }, [filled]);

  const slots = MEAL_SLOTS.filter((slot) => groups.some((g) => GROUP_SLOTS[g].includes(slot)));
  // A picked meal that has been logged since gives way to the next open one.
  const slot = (slotPick && openAudiences(data.audiences, log, slotPick).length > 0 ? slotPick : null) ?? pickTarget(log, groups, mealTimes, data.nowMinutes)?.slot ?? null;
  const open = slot ? openAudiences(data.audiences, log, slot) : [];
  const entryOf = (group: EaterGroup, at: MealSlot) => log.find((e) => e.eaterGroup === group && e.slot === at) ?? null;
  const plannedFor = (a: Audience, at: MealSlot): number | null => {
    const ids = a.groups.map((g) => entryOf(g, at)).map((e) => (e?.status === "rencana" ? (e.recipe?.id ?? null) : null));
    return ids.every((id) => id === ids[0]) ? ids[0] : null;
  };
  /** Everyone together, unless the groups have different plans: then "Masak ini" must not replace both unasked. */
  const defaultAudience = (at: MealSlot) => {
    const all = openAudiences(data.audiences, log, at);
    const split = all[0]?.groups.some((g) => entryOf(g, at) != null) && plannedFor(all[0], at) == null;
    return (split ? (all.find((a) => a.groups.length === 1 && plannedFor(a, at) == null) ?? all.find((a) => a.groups.length === 1)) : all[0]) ?? null;
  };
  const audience = open.find((a) => a.key === whoPick) ?? (slot ? defaultAudience(slot) : null);
  const planned = slot && audience ? plannedFor(audience, slot) : null;
  const optionsFor = (a: Audience, at: MealSlot) => {
    const ids = withoutRepeats(menu.lists[homeListKey(at, a.key)] ?? [], log, at);
    const plan = plannedFor(a, at);
    return plan == null || ids.includes(plan) ? ids : [plan, ...ids];
  };
  const options = slot && audience ? optionsFor(audience, slot) : [];
  const dishId = dishPick != null && options.includes(dishPick) ? dishPick : (planned ?? options[0] ?? null);
  const dish = dishId != null ? (menu.dishes[dishId] ?? null) : null;

  const cookHref = (id: number, who: EaterGroup[], at: MealSlot) => {
    const servings = who.reduce((n, g) => n + data.portions[g], 0);
    return `/masak/${id}?porsi=${servings}&untuk=${who.map((g) => `${g}.${at}`).join(",")}`;
  };

  const act = (run: () => Promise<{ ok: boolean; message?: string }>, done: () => void) =>
    start(async () => {
      const res = await send(run);
      if (res.ok) done();
      else setToast({ text: res.message ?? NOT_SAVED, failed: true });
    });

  const choose = () => {
    if (!slot || !audience || !dish) return;
    const missing = dish.ingredients.some((i) => i.state === "kurang");
    // Stay on this meal: the clock may move on while the person looks at what they picked.
    setSlotPick(slot);
    setFilled(null);
    act(
      () => planMealAction({ recipeId: dish.id, slot, groups: audience.groups }),
      () => {
        setFilled(slot);
        setToast({ text: `${dish.name} masuk ${MEAL_SLOT_LABELS[slot].toLowerCase()}.${missing ? " Bahan yang kurang masuk belanja." : ""}` });
      },
    );
  };

  const cancel = () => {
    if (!slot || !audience || !dish) return;
    setSlotPick(slot);
    setDishPick(dish.id);
    setFilled(null);
    act(
      () => unplanMealAction({ slot, groups: audience.groups }),
      () => setToast({ text: `${dish.name} dikeluarkan dari menu.` }),
    );
  };

  /** "Pilih" / "Ganti" on a tier: suggest something for that meal, other than what is planned. */
  const suggestFor = (at: MealSlot) => {
    const who = defaultAudience(at);
    if (!who) return;
    const current = new Set(who.groups.map((g) => entryOf(g, at)?.recipe?.id));
    // Rendered before the focus moves, so a screen reader reads the new dish.
    flushSync(() => {
      setSlotPick(at);
      setWhoPick(null);
      setDishPick(optionsFor(who, at).find((id) => !current.has(id)) ?? null);
    });
    scrollToElement(root.current, "start");
    root.current?.querySelector<HTMLElement>("#nama-saran")?.focus({ preventScroll: true });
  };

  const unfilled = slots.filter((at) => groups.some((g) => GROUP_SLOTS[g].includes(at) && !entryOf(g, at)));

  return (
    <>
      <div ref={root} data-bleed className={`depan ${fontClass}`}>
        <h1 className="sr-only">Hari ini</h1>
        <header className="depan-atas">
          <Logo variant="full" size={32} />
          <p>{longDate(data.date)}</p>
        </header>

        <Suggestion
          when={slot ? { label: MEAL_SLOT_LABELS[slot], time: mealTimes[slot], snackFor: GROUP_SLOTS.dewasa.includes(slot) ? null : groupNames.kecil } : null}
          audiences={slot ? data.audiences.filter((a) => a.groups.every((g) => GROUP_SLOTS[g].includes(slot))) : []}
          openKeys={open.map((a) => a.key)}
          audience={audience}
          onAudience={(key) => {
            setWhoPick(key);
            setDishPick(null);
          }}
          dish={dish}
          options={options.flatMap((id) => (menu.dishes[id] ? [menu.dishes[id]] : []))}
          onDish={setDishPick}
          planned={dish != null && planned === dish.id}
          pending={pending}
          onChoose={choose}
          onCancel={cancel}
          cookHref={slot && audience && dish ? cookHref(dish.id, audience.groups, slot) : null}
          allHref={slot && audience ? masakApaHref(slot, audience.groups) : "/masak-apa"}
          toddlerName={groupNames.kecil}
        />

        <section className="depan-hari" aria-label="Menu dan belanja hari ini">
          <div className="depan-lebar">
            <section aria-labelledby="menu-hari-ini">
              <h2 id="menu-hari-ini" className="depan-judul">
                Menu hari ini
              </h2>
              <p className="depan-ket">
                {longDate(data.date)}.{" "}
                {unfilled.length === 0 ? "Semua waktu makan sudah terisi." : `Belum terisi: ${unfilled.map((at) => MEAL_SLOT_LABELS[at].toLowerCase()).join(", ")}.`}
              </p>
              <Tiffin
                slots={slots}
                groups={groups}
                groupNames={groupNames}
                everyone={data.audiences[0].label}
                mealTimes={mealTimes}
                log={log}
                filled={filled}
                canSuggest={(at) => groups.some((g) => GROUP_SLOTS[g].includes(at) && isOpen(log, g, at))}
                onSuggest={suggestFor}
                onEdit={(group, at, shared = false) => setEditing({ group, slot: at, shared })}
                cookHref={cookHref}
              />
            </section>
            <ToBuy rows={data.shopping} onFail={(text) => setToast({ text, failed: true })} />
          </div>
        </section>

        <footer className="depan-kaki">
          {NUTRITION_DISCLAIMER}.
        </footer>

        <p role="status" className="depan-kabar" data-failed={toast?.failed || undefined}>
          {toast?.text}
        </p>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => setEditing(null)}
        className="m-0 mt-auto max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-xl border-t border-line bg-surface p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-ink backdrop:bg-ink/40 md:mt-0 md:mr-0 md:ml-auto md:h-dvh md:max-h-dvh md:max-w-md md:rounded-none md:rounded-l-xl md:border-t-0 md:border-l md:p-6"
      >
        {editing && (
          <SlotEditor
            key={`${editing.group}.${editing.slot}`}
            group={editing.group}
            slot={editing.slot}
            groupName={groupNames[editing.group]}
            otherGroup={(() => {
              const other = groups.find((g) => g !== editing.group && GROUP_SLOTS[g].includes(editing.slot) && (editing.shared || isOpen(log, g, editing.slot)));
              return other ? { id: other, name: groupNames[other] } : null;
            })()}
            shared={editing.shared}
            current={entryOf(editing.group, editing.slot)}
            recipes={data.recipes}
            recentCooked={data.recentCooked}
            beliLabels={data.beliLabels}
            masakApaHref={masakApaHref(editing.slot, [editing.group])}
            titleId={titleId}
            onClose={() => setEditing(null)}
          />
        )}
      </dialog>
    </>
  );
}
