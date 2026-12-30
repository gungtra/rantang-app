"use client";

import type { PrepRow } from "@/lib/prep";
import { PrepChecklist } from "./prep-checklist";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import type { RecipeStep } from "@/db/schema";
import { Button, buttonClasses } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { InlineMessage } from "@/components/ui/inline-message";
import { MEAL_SLOT_LABELS, type EaterGroup, type MealSlot } from "@/lib/constants";
import { finishCookingAction } from "@/server/actions";
import { IconBaby, IconCheck, IconClose, IconStar, IconStarFilled } from "@/components/ui/icons";
import { Pill } from "@/components/ui/pill";
import { ProgressBar } from "@/components/ui/progress-bar";
import { TimerDisplay } from "@/components/ui/timer-display";
import { EmptyIllustration } from "@/components/illustrations/empty-illustration";
import { send } from "@/components/app/common/send";

type WakeLockSentinelLike = { release: () => Promise<void> };

/** Keeps the screen on while cooking (Wake Lock API, when the browser supports it). */
function useWakeLock() {
  const [state, setState] = useState<"on" | "off">("off");
  const lock = useRef<WakeLockSentinelLike | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> } };
    if (!nav.wakeLock) return;
    let active = true;
    const request = async () => {
      try {
        lock.current = await nav.wakeLock!.request("screen");
        if (active) setState("on");
      } catch {
        if (active) setState("off");
      }
    };
    request();
    const onVisible = () => document.visibilityState === "visible" && request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
      lock.current?.release().catch(() => {});
    };
  }, []);
  return state;
}

function beep() {
  navigator.vibrate?.([300, 150, 300]);
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.frequency.value = 880;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    /* no audio */
  }
}

function Timer({ minutes }: { minutes: number }) {
  const total = minutes * 60;
  const [left, setLeft] = useState(total);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    const started = Date.now();
    const startLeft = left;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, startLeft - Math.floor((Date.now() - started) / 1000));
      setLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(id);
        setRunning(false);
        setDone(true);
        beep();
      }
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  return (
    <div className="space-y-3">
      <TimerDisplay secondsLeft={left} totalSeconds={total} running={running} done={done} />
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant={running ? "secondary" : "primary"}
          size="lg"
          onClick={() => {
            setDone(false);
            setRunning(!running);
          }}
          disabled={left === 0}
        >
          {running ? "Jeda" : left === total ? "Mulai timer" : "Lanjutkan"}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => {
            setRunning(false);
            setLeft(total);
            setDone(false);
          }}
        >
          Ulang
        </Button>
      </div>
      <p role="alert" className="min-h-6 text-center text-lg font-semibold text-success-ink">
        {done ? "Waktunya habis! Cek masakannya." : ""}
      </p>
    </div>
  );
}

export interface CookModeProps {
  recipe: { id: number; name: string; steps: RecipeStep[]; toddlerNotes: string[] };
  /** "Bahan yang disiapkan", scaled to the portions cooked. */
  prep: PrepRow[];
  hasToddler: boolean;
  /** The family-rule line for the toddler ("Sisihkan porsi si kecil di langkah 3…"). */
  toddlerAdvice: string | null;
  /** Step where the toddler's portion is taken out, highlighted when cooking for the toddler. */
  toddlerSetAsideStep: number | null;
  servingsLabel: string;
  /** Portions cooked, used to update the kitchen memory. */
  servings: number;
  /** Meal slots this cook resolves (from "Masak apa sekarang?"); empty when opened from a recipe. */
  targets: { eaterGroup: EaterGroup; slot: MealSlot }[];
  groupNames: Record<EaterGroup, string>;
}

/**
 * One step per screen with big type and big buttons. Tablet landscape and desktop
 * keep the ingredient list beside the step.
 */
export function CookMode({ recipe, prep, hasToddler, toddlerAdvice, toddlerSetAsideStep, servingsLabel, servings, targets, groupNames }: CookModeProps) {
  // Toddler hints only when the toddler eats this (or when it's unknown, opened from a recipe).
  const forToddler = hasToddler && (targets.length === 0 || targets.some((t) => t.eaterGroup === "kecil"));
  const wake = useWakeLock();
  const total = recipe.steps.length + 2; // prep + steps + done
  const [i, setI] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(i);

  const go = useCallback((n: number) => setI(Math.max(0, Math.min(total - 1, n))), [total]);

  // Move focus to the new step's heading (not on load; safe under Strict Mode's double effects).
  useEffect(() => {
    if (shownStep.current === i) return;
    shownStep.current = i;
    heading.current?.focus();
  }, [i]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go]);

  const step = i >= 1 && i <= recipe.steps.length ? recipe.steps[i - 1] : null;
  const isPrep = i === 0;
  const isDone = i === total - 1;
  const ingredientList = <PrepChecklist rows={prep} recipeId={recipe.id} showMissingButton={false} />;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 pt-3 md:px-8 md:pt-6">
      <header className="flex items-center gap-3">
        <Link href={`/resep/${recipe.id}`} className={buttonClasses({ variant: "ghost", size: "sm" })}>
          <IconClose size={18} /> Keluar
        </Link>
        <p className="min-w-0 flex-1 truncate text-center font-heading text-title-sm">{recipe.name}</p>
        <span className="hidden sm:block">{wake === "on" && <Pill tone="success">Layar tetap menyala</Pill>}</span>
      </header>
      <ProgressBar className="mt-3" value={i + 1} max={total} label="Progres memasak" />

      <div className="grid flex-1 gap-6 py-6 md:landscape:grid-cols-[minmax(0,1fr)_20rem] md:landscape:gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <section aria-live="polite" className="min-w-0 space-y-5">
          {isPrep && (
            <>
              <h1 ref={heading} tabIndex={-1} className="font-heading text-cook-hero font-bold outline-none">
                Siapkan bahan dulu
              </h1>
              <p className="text-lg text-ink-muted">Untuk {servingsLabel} porsi. Centang yang sudah siap.</p>
              <div className="rounded-lg border border-line bg-surface px-4 md:landscape:hidden lg:hidden">{ingredientList}</div>
              {forToddler && (toddlerAdvice || recipe.toddlerNotes.length > 0) && (
                <div className="space-y-2 rounded-lg border border-info-border bg-info-soft p-4 text-lg text-info-ink">
                  <p className="flex items-center gap-2 font-semibold">
                    <IconBaby size={22} /> Ingat versi si kecil
                  </p>
                  {toddlerAdvice && <p className="font-semibold">{toddlerAdvice}</p>}
                  <ul className="list-disc space-y-1 pl-6">
                    {recipe.toddlerNotes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
          {step && (
            <>
              <h1 ref={heading} tabIndex={-1} className="text-lg font-semibold text-ink-muted tabular-nums outline-none">
                Langkah {i} dari {recipe.steps.length}
              </h1>
              <p className="max-w-[40ch] font-heading text-cook-hero leading-snug md:text-[2.5rem]">{step.text}</p>
              {forToddler && toddlerSetAsideStep === i && (
                <p className="flex max-w-xl items-start gap-2 rounded-lg border border-info-border bg-info-soft p-4 text-lg font-semibold text-info-ink">
                  <IconBaby size={22} className="mt-1 shrink-0" /> Sisihkan porsi si kecil di langkah ini.
                </p>
              )}
              {step.minutes ? (
                <div className="max-w-md">
                  <Timer key={i} minutes={step.minutes} />
                </div>
              ) : null}
            </>
          )}
          {isDone && (
            <div className="flex flex-col items-start gap-4">
              <EmptyIllustration kind="menu" size={160} />
              <h1 ref={heading} tabIndex={-1} className="font-heading text-cook-hero font-bold outline-none">
                Selesai! Selamat makan
              </h1>
              <FinishCooking recipeId={recipe.id} servings={servings} targets={targets} groupNames={groupNames} />
            </div>
          )}
        </section>

        <aside aria-label="Bahan" className="hidden md:landscape:block lg:block">
          <div className="sticky top-6 rounded-lg border border-line bg-surface p-4">
            <h2 className="mb-1 font-heading text-title-sm">Bahan · {servingsLabel} porsi</h2>
            {ingredientList}
          </div>
        </aside>
      </div>

      <nav aria-label="Pindah langkah" className="sticky bottom-0 -mx-4 grid grid-cols-2 gap-3 border-t border-line bg-canvas/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:mx-0 md:px-0">
        <Button variant="secondary" size="lg" className="min-h-14 text-base whitespace-nowrap md:text-lg" onClick={() => go(i - 1)} disabled={i === 0}>
          ← Sebelumnya
        </Button>
        <Button variant="primary" size="lg" className="min-h-14 text-base whitespace-nowrap md:text-lg" onClick={() => go(i + 1)} disabled={isDone}>
          Berikutnya →
        </Button>
      </nav>
    </div>
  );
}

/** Done screen: optional rating, then "Selesai masak" logs the cook, marks the meal slots and updates the kitchen. */
function FinishCooking({
  recipeId,
  servings,
  targets,
  groupNames,
}: {
  recipeId: number;
  servings: number;
  targets: { eaterGroup: EaterGroup; slot: MealSlot }[];
  groupNames: Record<EaterGroup, string>;
}) {
  const router = useRouter();
  const [rating, setRating] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const finish = () =>
    start(async () => {
      const res = await send(() => finishCookingAction({ recipeId, servings, targets, rating }));
      if (!res.ok) setError(res.message);
      else router.push(targets.length ? "/" : `/resep/${recipeId}`);
    });
  return (
    <div className="space-y-4">
      {targets.length > 0 && (
        <p className="text-xl text-ink-muted">
          Untuk{" "}
          {[...new Set(targets.map((t) => t.slot))]
            .map((slot) => `${MEAL_SLOT_LABELS[slot].toLowerCase()} ${targets.filter((t) => t.slot === slot).map((t) => groupNames[t.eaterGroup]).join(" & ")}`)
            .join(", ")}
          .
        </p>
      )}
      <div className="space-y-2">
        <p className="text-lg font-semibold">Seberapa suka keluarga? (opsional)</p>
        <div role="group" aria-label="Rating" className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <IconButton
              key={n}
              label={`${n} dari 5`}
              pressed={rating === n}
              variant="ghost"
              icon={rating != null && n <= rating ? <IconStarFilled size={26} className="text-warning-ink" /> : <IconStar size={26} />}
              onClick={() => setRating(rating === n ? null : n)}
            />
          ))}
        </div>
      </div>
      {error && (
        <InlineMessage tone="danger" role="alert">
          {error}
        </InlineMessage>
      )}
      <Button variant="primary" size="lg" icon={<IconCheck size={20} />} loading={pending} onClick={finish}>
        Selesai masak
      </Button>
    </div>
  );
}
