"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { PantryGrid, type PantryIngredient } from "@/components/app/pantry/pantry-grid";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { IconCheck, IconClose } from "@/components/ui/icons";
import { InlineMessage } from "@/components/ui/inline-message";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { send, sendOrNotify } from "@/components/app/common/send";
import { GROUP_SLOTS, MEAL_SLOT_LABELS, MEAL_SLOTS, SLOT_MEAL_TYPE, TODDLER_DISCLAIMER, type EaterGroup, type MealSlot } from "@/lib/constants";
import { BuySnackPicks } from "./buy-snack-picks";
import { confirmPantryAction, savePantrySelectionAction, suggestAction, type ActionResult, type SuggestionView } from "@/server/actions";
import { AddMissingButton } from "./add-missing-button";
import { SuggestionCard } from "./suggestion-card";

type Minutes = "15" | "30" | "60" | "santai";
/** Cards shown at first and added each time the end of the list scrolls near. */
const REVEAL_STEP = 5;
const TIME_OPTIONS: { value: Minutes; label: string }[] = [
  { value: "15", label: "15 mnt" },
  { value: "30", label: "30 mnt" },
  { value: "60", label: "60 mnt" },
  { value: "santai", label: "Santai" },
];

export interface SuggestViewProps {
  groups: EaterGroup[];
  groupNames: Record<EaterGroup, string>;
  initialGroups: EaterGroup[];
  initialSlot: MealSlot;
  initialMinutes: Minutes;
  ingredients: PantryIngredient[];
  kitchen: number[];
  stale: number[];
  /** Portions per eater group, for cook mode's amounts and the kitchen deduction. */
  portions: Record<EaterGroup, number>;
  /** Snacks the family bought before ("Puding susu"), offered for the toddler's snack slots. */
  beliLabels: string[];
}

/** Ingredients at home, and those of them that need a "masih ada?". */
type Kitchen = { kitchen: number[]; stale: number[] };

/** Cook-mode link: portions for who actually eats it, and the slots to mark when cooking is finished. */
function cookHref(s: SuggestionView, slot: MealSlot, groups: EaterGroup[], portions: Record<EaterGroup, number>): string {
  const eaters = groups.filter((g) => GROUP_SLOTS[g].includes(slot) && !(g === "kecil" && s.toddler === "tidak"));
  if (eaters.length === 0) return `/masak/${s.id}`;
  const porsi = eaters.reduce((n, g) => n + portions[g], 0);
  return `/masak/${s.id}?porsi=${porsi}&untuk=${eaters.map((g) => `${g}.${slot}`).join(",")}`;
}

/**
 * "Masak apa sekarang?": who eats, how much time, what is in the kitchen → every matching idea, best
 * first, as one list that grows while scrolling.
 * Mobile: filters, then results (kitchen collapsed); tablet: filters | results;
 * desktop: filters | results | kitchen.
 */
export function SuggestView(props: SuggestViewProps) {
  const { groups, groupNames } = props;
  const [who, setWho] = useState<EaterGroup[]>(props.initialGroups);
  const [slot, setSlot] = useState<MealSlot>(props.initialSlot);
  const [minutes, setMinutes] = useState<Minutes>(props.initialMinutes);
  const [kitchen, setKitchen] = useState<number[]>(props.kitchen);
  const [stale, setStale] = useState<number[]>(props.stale.filter((id) => props.kitchen.includes(id)));
  const [shown, setShown] = useState(REVEAL_STEP);
  const [result, setResult] = useState<{ items: SuggestionView[]; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showKitchen, setShowKitchen] = useState(false);
  /** Bumped after the kitchen memory is saved, so suggestions are fetched with the new kitchen. */
  const [kitchenRev, setKitchenRev] = useState(0);
  const [pending, start] = useTransition();
  /** The kitchen as last saved. Quick taps overlap: once all are done and one failed, the page goes back to this. */
  const saved = useRef({ kitchen, stale });
  const saves = useRef({ open: 0, failed: false });
  const request = useRef(0);
  const listEnd = useRef<HTMLDivElement>(null);

  const slots = MEAL_SLOTS.filter((s) => who.some((g) => GROUP_SLOTS[g].includes(s)));

  useEffect(() => {
    const id = ++request.current;
    start(async () => {
      const res = await send(
        () => suggestAction({ slot, groups: who, maxMinutes: minutes === "santai" ? null : Number(minutes) }),
        "Saran belum bisa dimuat. Cek koneksi, lalu coba lagi.",
      );
      if (id !== request.current) return;
      if (res.ok) {
        setResult({ items: res.items, total: res.total });
        setError(null);
      } else {
        // The old ideas belong to another meal or filter.
        setResult(null);
        setError(res.message);
      }
    });
  }, [who, slot, minutes, kitchenRev]);

  // Reveal the next cards while the end of the list is near the viewport. The observer is created
  // again after each step, and its first callback fires at once if the end is still in range.
  const more = result != null && shown < result.items.length;
  useEffect(() => {
    const end = listEnd.current;
    if (!end || !more) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setShown((n) => n + REVEAL_STEP);
      },
      { rootMargin: "0px 0px 600px 0px" },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [more, shown]);

  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setShown(REVEAL_STEP);
  };

  const toggleWho = (g: EaterGroup, on: boolean) => {
    const next = on ? [...who, g] : who.filter((x) => x !== g);
    if (next.length === 0) return;
    setWho(groups.filter((x) => next.includes(x)));
    if (!next.some((x) => GROUP_SLOTS[x].includes(slot))) setSlot("siang");
    setShown(REVEAL_STEP);
  };

  /** Shows `change` at once and saves it. Only a change whose own save worked counts as saved. */
  const saveAs = (change: (k: Kitchen) => Kitchen, run: () => Promise<ActionResult>) => {
    saves.current.open++;
    const shownNow = change({ kitchen, stale });
    setKitchen(shownNow.kitchen);
    setStale(shownNow.stale);
    start(async () => {
      const res = await sendOrNotify(run);
      if (res.ok) {
        saved.current = change(saved.current);
        setKitchenRev((r) => r + 1);
      } else saves.current.failed = true;
      if (--saves.current.open > 0) return;
      if (saves.current.failed) {
        setKitchen(saved.current.kitchen);
        setStale(saved.current.stale);
      }
      saves.current.failed = false;
    });
  };

  const saveKitchen = (next: number[]) => {
    saveAs((k) => ({ kitchen: next, stale: k.stale.filter((id) => next.includes(id)) }), () => savePantrySelectionAction(next));
    setShown(REVEAL_STEP);
  };

  // Cards drop their "Cek dulu … masih ada?" line once this is saved.
  const confirm = (id: number) => saveAs((k) => ({ ...k, stale: k.stale.filter((x) => x !== id) }), () => confirmPantryAction([id]));

  const names = new Map(props.ingredients.map((i) => [i.id, i.name]));
  const staleList = stale.filter((id) => names.has(id));

  const filters = (
    <div className="space-y-3 md:space-y-4">
      {groups.length > 1 && (
        <div className="space-y-2">
          <p className="font-semibold">Untuk siapa</p>
          <div role="group" aria-label="Untuk siapa" className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <Chip key={g} pressed={who.includes(g)} onPressedChange={(on) => toggleWho(g, on)}>
                {groupNames[g]}
              </Chip>
            ))}
          </div>
        </div>
      )}
      <div className="space-y-2">
        <p className="font-semibold">Waktu makan</p>
        <div role="group" aria-label="Waktu makan" className="flex flex-wrap gap-1.5 md:gap-2">
          {slots.map((s) => (
            <Chip key={s} pressed={slot === s} onPressedChange={() => change(setSlot)(s)}>
              {MEAL_SLOT_LABELS[s]}
            </Chip>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="font-semibold">Waktu ada</p>
        <SegmentedControl label="Waktu ada" value={minutes} onChange={change(setMinutes)} fullWidth options={TIME_OPTIONS} />
      </div>
      {staleList.length > 0 && (
        <div className="space-y-2 rounded-[1.25rem] bg-warning-soft p-3.5">
          <p className="font-heading text-[1.0625rem] font-semibold text-warning-ink">Masih ada? ({staleList.length})</p>
          <ul className="space-y-1.5">
            {staleList.map((id) => (
              <li key={id} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <span className="min-w-20 flex-1 text-sm font-bold">{names.get(id)}</span>
                <span className="flex shrink-0 gap-1">
                  <Button variant="secondary" size="sm" icon={<IconCheck size={16} />} onClick={() => confirm(id)}>
                    Masih ada
                  </Button>
                  <Button variant="ghost" size="sm" icon={<IconClose size={16} />} onClick={() => saveKitchen(kitchen.filter((x) => x !== id))}>
                    Habis
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  const kitchenPanel = (
    <PantryGrid
      ingredients={props.ingredients}
      selected={kitchen}
      onChange={saveKitchen}
      stale={stale}
      hint="Ketuk bahan yang ada. Isi dapur ikut tersimpan."
    />
  );

  const all = result?.items ?? [];
  const items = all.slice(0, shown);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[minmax(17rem,20rem)_minmax(0,1fr)] lg:grid-cols-[19.5rem_minmax(0,1fr)_18.5rem] lg:gap-6">
      <aside aria-label="Atur pilihan" className="space-y-4 rounded-lg surface-glass p-3.5 sticky-panel md:p-4">
        {filters}
        <div className="lg:hidden">
          <Button variant="secondary" size="sm" fullWidth aria-expanded={showKitchen} onClick={() => setShowKitchen((v) => !v)}>
            {showKitchen ? "Tutup isi dapur" : `Ubah isi dapur (${kitchen.length} bahan)`}
          </Button>
          {showKitchen && <div className="mt-3">{kitchenPanel}</div>}
        </div>
        <Link href="/dapur" className="hidden text-sm font-semibold text-accent-ink underline-offset-2 hover:underline lg:inline">
          Kelola semua isi dapur
        </Link>
      </aside>

      <section aria-labelledby="hasil" aria-busy={pending} className="min-w-0 space-y-4">
        <h2 id="hasil" className="font-heading text-title-sm text-on-sky" aria-live="polite">
          {result ? (result.total === 0 ? "Belum ada yang pas" : `${result.total} ide untuk ${MEAL_SLOT_LABELS[slot].toLowerCase()}`) : error ? "Ide belum dimuat" : "Mencari ide…"}
        </h2>
        {error && (
          <InlineMessage tone="danger" role="alert">
            <p>{error}</p>
            <button type="button" className="focus-ring min-h-11 font-semibold underline underline-offset-2" onClick={() => setKitchenRev((r) => r + 1)}>
              Coba lagi
            </button>
          </InlineMessage>
        )}
        {result?.total === 0 && <p className="text-on-sky-muted">Belum ada yang pas. Coba waktu lebih longgar atau tambah bahan.</p>}
        {/* Above the list: it grows while scrolling, so anything below it would keep moving away. */}
        {who.includes("kecil") && all.some((s) => s.toddlerNote) && <p className="text-xs text-on-sky-subtle">{TODDLER_DISCLAIMER}</p>}
        {who.includes("kecil") && SLOT_MEAL_TYPE[slot] === "camilan" && <BuySnackPicks slot={slot} labels={props.beliLabels} />}
        <div className={["@container space-y-4", pending ? "opacity-60 transition-opacity" : ""].join(" ")}>
          <div className="space-y-4 @2xl:grid @2xl:grid-cols-2 @2xl:gap-4 @2xl:space-y-0">
            {items.map((s, i) => (
              <SuggestionCard
                key={s.id}
                s={s}
                featured={i === 0}
                cookHref={cookHref(s, slot, who, props.portions)}
                actions={s.missing.length > 0 && <AddMissingButton key={`${s.id}.${kitchenRev}`} recipeId={s.id} ingredientIds={s.missing.map((m) => m.id)} />}
              />
            ))}
          </div>
        </div>
        {more && <div ref={listEnd} aria-hidden className="h-px" />}
        {result && !more && result.total > REVEAL_STEP && <p className="text-sm text-on-sky-muted">Semua {result.total} ide sudah tampil.</p>}
      </section>

      <aside aria-label="Isi dapur" className="hidden rounded-lg surface-glass p-4 sticky-panel lg:block">
        <h2 className="mb-3 font-heading text-title-sm">Isi dapur</h2>
        {kitchenPanel}
      </aside>
    </div>
  );
}
