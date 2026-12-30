"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import type { Household, Ingredient, PantryItem, Store } from "@/db/schema";
import { KitchenScene } from "@/components/illustrations/kitchen-scene";
import { Ornament } from "@/components/illustrations/ornament";
import { StepTransition } from "@/components/motion/step-transition";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { NumberField, SearchField, TextField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { IconBaby, IconCheck, IconClose, IconPlus, IconStore } from "@/components/ui/icons";
import { IngredientIcon } from "@/components/ui/ingredient-icon";
import { InlineMessage } from "@/components/ui/inline-message";
import { Logo } from "@/components/ui/logo";
import { Pill } from "@/components/ui/pill";
import { ProgressBar } from "@/components/ui/progress-bar";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stepper } from "@/components/ui/stepper";
import {
  ALLERGEN_LABELS,
  ALLERGENS,
  EQUIPMENT_LABELS,
  PORTION_WEIGHTS,
  TODDLER_DISCLAIMER,
  type Allergen,
  type Equipment,
  type OnboardingStep,
  type ToddlerRules,
} from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { finishOnboarding, saveOnboardingStep } from "@/server/actions";
import { Checkbox } from "@/components/ui/checkbox";
import { send } from "@/components/app/common/send";
import { syncNewStores } from "@/lib/onboarding-step";
import { PantryGrid } from "../pantry/pantry-grid";

export interface OnboardingData {
  household: Household;
  stores: Store[];
  ingredients: Ingredient[];
  pantry: PantryItem[];
  commonDislikes: string[];
  extraDislikeTerms: string[];
}

const STEPS: Record<OnboardingStep, { title: string; short: string; help?: string }> = {
  1: { title: "Siapa saja yang makan?", short: "Keluarga", help: "Porsi masakan dihitung dari sini." },
  2: { title: "Aturan makan si kecil", short: "Si kecil", help: "Sesuaikan dengan saran dokter anak." },
  3: { title: "Alat dapur apa yang ada?", short: "Alat dapur", help: "Ketuk alat yang ada. Resep hanya disarankan kalau alatnya ada." },
  4: { title: "Biasanya belanja di mana?", short: "Tempat belanja", help: "Boleh pilih lebih dari satu. Daftar belanja dikelompokkan per toko." },
  5: { title: "Ada alergi atau yang tidak disukai?", short: "Selera", help: "Resep dengan bahan ini tidak disarankan." },
  6: { title: "Apa yang ada di kulkas dan dapur sekarang?", short: "Isi dapur" },
};
const STEP_NUMBERS = Object.keys(STEPS).map(Number) as OnboardingStep[];

/**
 * Six-step household setup (the toddler-rules step is skipped without a toddler). Mobile: progress on top, sticky back/next footer.
 * Tablet/desktop: step list beside the form.
 */
export function OnboardingWizard({
  data,
  initialStep,
  returnTo,
}: {
  data: OnboardingData;
  initialStep: OnboardingStep;
  /** When editing one step from Pengaturan: save and go back there. */
  returnTo: string | null;
}) {
  const router = useRouter();
  const h = data.household;
  const [step, setStepRaw] = useState<OnboardingStep>(initialStep);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reached, setReached] = useState<OnboardingStep>(initialStep);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const shownStep = useRef(step);

  const setStep = (next: OnboardingStep) => {
    setDirection(next > step ? 1 : -1);
    setStepRaw(next);
    setReached((r) => (next > r ? next : r));
    setError(null);
  };

  // Focus the new heading on step changes only (not on load; safe under Strict Mode's double effects).
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  // ---- Form state (all steps) ----
  const [activeStoreIds, setActiveStoreIds] = useState(data.stores.filter((s) => s.isActive).map((s) => s.id));
  // The wizard is not remounted after a save, so stores created from step 4 join the selection here.
  const [knownStoreIds, setKnownStoreIds] = useState(() => data.stores.map((s) => s.id));
  const storeSync = syncNewStores(knownStoreIds, data.stores, activeStoreIds);
  if (storeSync) {
    setKnownStoreIds(storeSync.known);
    setActiveStoreIds(storeSync.active);
  }
  const [newStores, setNewStores] = useState<string[]>([]);
  const [adults, setAdults] = useState(h.adults);
  const [children, setChildren] = useState(h.children);
  const [toddlerAges, setToddlerAges] = useState<number[]>(h.toddlerAges);
  const [equipment, setEquipment] = useState<Equipment[]>(h.equipment);
  const [rules, setRules] = useState<ToddlerRules>(h.toddlerRules);
  const [allergens, setAllergens] = useState<Allergen[]>(h.allergens);
  const [dislikes, setDislikes] = useState<number[]>(h.dislikes);
  const [dislikeTerms, setDislikeTerms] = useState<string[]>(h.dislikeTerms);
  const [pantryIds, setPantryIds] = useState<number[]>(data.pantry.map((p) => p.ingredientId));

  const payload = (): unknown => {
    switch (step) {
      case 1: return { adults, children, toddlerAges };
      case 2: return { ...rules, seasoningNote: rules.seasoningNote?.trim() || null };
      case 3: return { equipment };
      case 4: return { activeStoreIds, newStores };
      case 5: return { allergens, dislikes, dislikeTerms };
      case 6: return { ingredientIds: pantryIds };
    }
  };

  // Without a toddler there are no toddler rules to set.
  const steps = STEP_NUMBERS.filter((n) => n !== 2 || toddlerAges.length > 0);
  const position = Math.max(0, steps.indexOf(step));

  const next = () =>
    start(async () => {
      setError(null);
      const res = await send(() => saveOnboardingStep(step, payload()));
      if (!res.ok) {
        setError(res.message);
        return;
      }
      if (step === 4) setNewStores([]);
      if (returnTo) {
        router.push(returnTo);
        return;
      }
      const following = steps[position + 1];
      if (following) setStep(following);
      else {
        const done = await send(async () => {
          await finishOnboarding();
          return { ok: true as const };
        });
        if (!done.ok) setError(done.message);
      }
    });

  const back = () => {
    if (returnTo) router.push(returnTo);
    else if (position > 0) setStep(steps[position - 1]);
  };

  const info = STEPS[step];
  const toggleIn = <T,>(list: T[], value: T, on: boolean) => (on ? [...list, value] : list.filter((v) => v !== value));

  return (
    <div className="mx-auto grid min-h-dvh max-w-6xl grid-cols-[minmax(0,1fr)] md:grid-cols-[15rem_minmax(0,1fr)] md:gap-8 md:px-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12 lg:px-8">
      {/* Step list (tablet/desktop) */}
      <aside aria-label="Langkah pengisian" className="hidden md:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-6 py-8">
          <Logo size={32} />
          {returnTo ? (
            <p className="text-ink-muted">Ubah satu bagian, lalu simpan.</p>
          ) : (
            <ol className="space-y-0.5">
              {steps.map((n, i) => {
                const current = n === step;
                const done = n < reached || (n < step);
                const canJump = !current && n <= reached;
                const content = (
                  <>
                    <span
                      aria-hidden
                      className={[
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-pill border text-xs font-semibold tabular-nums",
                        current ? "border-accent bg-accent text-ink-inverse" : done ? "border-leaf bg-leaf-soft text-leaf-ink" : "border-line-strong/50 text-ink-muted",
                      ].join(" ")}
                    >
                      {done && !current ? <IconCheck size={14} /> : i + 1}
                    </span>
                    <span className="min-w-0 truncate">{STEPS[n].short}</span>
                  </>
                );
                const cls = [
                  "flex min-h-10 w-full items-center gap-2.5 rounded-md px-2 text-left text-sm",
                  current ? "bg-accent-soft font-semibold text-accent-ink" : "text-ink-muted",
                ].join(" ");
                return (
                  <li key={n} aria-current={current ? "step" : undefined}>
                    {canJump ? (
                      <button type="button" onClick={() => setStep(n)} className={`${cls} focus-ring hover:bg-surface-muted hover:text-ink`}>
                        {content}
                      </button>
                    ) : (
                      <span className={cls}>{content}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
          <Ornament kind="janur" size={120} className="mt-auto" aria-hidden />
        </div>
      </aside>

      {/* Form */}
      <div className="flex min-h-dvh min-w-0 flex-col px-4 pt-4 md:px-0 md:pt-8">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 md:hidden">
            <Logo size={26} />
          </div>
          {!returnTo && (
            <>
              <ProgressBar value={position + 1} max={steps.length} label="Progres pengisian" />
              <p className="text-sm text-ink-muted tabular-nums">
                Langkah {position + 1} dari {steps.length}
              </p>
            </>
          )}
        </div>

        <StepTransition stepKey={step} direction={direction} className="flex-1 space-y-5 py-6 md:max-w-3xl">
          <header className="space-y-1.5">
            <h1 ref={heading} tabIndex={-1} className="font-heading text-title-lg leading-tight font-bold outline-none md:text-[2rem]">
              {info.title}
            </h1>
            {info.help && <p className="text-ink-muted">{info.help}</p>}
          </header>

          {step === 1 && (
            <div className="space-y-4">
              <div className="divide-y divide-line rounded-lg border border-line bg-surface">
                <PersonRow label="Dewasa" help="1 porsi" value={adults} onChange={setAdults} />
                <PersonRow label="Anak" help="Setengah porsi" value={children} onChange={setChildren} min={0} />
                <div className="space-y-3 p-4">
                  <div>
                    <p className="flex items-center gap-2 font-semibold">
                      <IconBaby size={20} /> Balita
                    </p>
                    <p className="text-sm text-ink-muted">Sekitar seperempat porsi, plus catatan versi si kecil di tiap resep.</p>
                  </div>
                  {toddlerAges.map((age, i) => (
                    <div key={i} className="flex items-end gap-2">
                      <NumberField
                        label={`Umur balita ${i + 1}`}
                        suffix="bulan"
                        min={0}
                        max={60}
                        value={age}
                        onChange={(e) => setToddlerAges(toddlerAges.map((a, j) => (j === i ? Number(e.target.value) : a)))}
                        className="w-40"
                      />
                      <IconButton label={`Hapus balita ${i + 1}`} icon={<IconClose size={18} />} variant="ghost" onClick={() => setToddlerAges(toddlerAges.filter((_, j) => j !== i))} />
                    </div>
                  ))}
                  <Button variant="secondary" size="sm" icon={<IconPlus size={16} />} onClick={() => setToddlerAges([...toddlerAges, 12])}>
                    Tambah balita
                  </Button>
                </div>
              </div>
              <p className="rounded-md bg-surface-muted px-4 py-3 font-semibold tabular-nums" aria-live="polite">
                Total {formatNumber(adults * PORTION_WEIGHTS.adult + children * PORTION_WEIGHTS.child + toddlerAges.length * PORTION_WEIGHTS.toddler)} porsi sekali makan
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
                <Checkbox
                  checked={rules.noMsg}
                  onCheckedChange={(noMsg) => setRules({ ...rules, noMsg })}
                  label="Tanpa MSG atau penyedap"
                  hint="Resep dengan kaldu bubuk atau penyedap diberi catatan untuk si kecil."
                  className="rounded-none!"
                />
                <Checkbox
                  checked={rules.noChili}
                  onCheckedChange={(noChili) => setRules({ ...rules, noChili })}
                  label="Tanpa cabai atau pedas"
                  hint="Porsi si kecil disisihkan sebelum cabai masuk."
                  className="rounded-none!"
                />
              </div>
              <div className="space-y-2 rounded-lg border border-line bg-surface p-4">
                <p className="font-semibold">Garam, gula, dan kecap</p>
                <SegmentedControl
                  label="Garam, gula, dan kecap"
                  value={rules.saltSugar}
                  onChange={(saltSugar) => setRules({ ...rules, saltSugar })}
                  fullWidth
                  options={[
                    { value: "sedikit", label: "Sedikit boleh" },
                    { value: "hindari", label: "Hindari" },
                  ]}
                />
              </div>
              <TextField
                label="Bumbu ramah anak (opsional)"
                placeholder="Misal: kaldu rumahan"
                maxLength={60}
                value={rules.seasoningNote ?? ""}
                onChange={(e) => setRules({ ...rules, seasoningNote: e.target.value })}
              />
              <p className="text-sm text-ink-subtle">{TODDLER_DISCLAIMER}</p>
            </div>
          )}

          {step === 3 && (
            <KitchenScene
              selected={equipment}
              onToggle={(e) => setEquipment(equipment.includes(e) ? equipment.filter((x) => x !== e) : [...equipment, e])}
              labels={EQUIPMENT_LABELS}
              aria-label="Alat dapur"
            />
          )}

          {step === 4 && (
            <StoreStep
              stores={data.stores}
              active={activeStoreIds}
              onActiveChange={setActiveStoreIds}
              added={newStores}
              onAddedChange={setNewStores}
            />
          )}

          {step === 5 && (
            <div className="space-y-6">
              <section className="space-y-3">
                <h2 className="font-semibold">Alergi</h2>
                <ChipGroup label="Alergi">
                  {ALLERGENS.map((a) => (
                    <Chip key={a} pressed={allergens.includes(a)} onPressedChange={(on) => setAllergens(toggleIn(allergens, a, on))}>
                      {ALLERGEN_LABELS[a]}
                    </Chip>
                  ))}
                </ChipGroup>
              </section>
              <section className="space-y-3">
                <h2 className="font-semibold">Yang tidak disukai</h2>
                <DislikePicker
                  ingredients={data.ingredients}
                  common={data.commonDislikes}
                  extraTerms={data.extraDislikeTerms}
                  dislikes={dislikes}
                  terms={dislikeTerms}
                  onChange={(ids, terms) => {
                    setDislikes(ids);
                    setDislikeTerms(terms);
                  }}
                />
              </section>
            </div>
          )}

          {step === 6 && <PantryGrid ingredients={data.ingredients} selected={pantryIds} onChange={setPantryIds} />}

          {error && (
            <InlineMessage tone="danger" role="alert">
              {error}
            </InlineMessage>
          )}
        </StepTransition>

        <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-line bg-canvas/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:mx-0 md:max-w-3xl md:px-0">
          <Button variant="secondary" size="lg" onClick={back} disabled={position === 0 && !returnTo}>
            {returnTo ? "Batal" : "Kembali"}
          </Button>
          <Button variant="primary" size="lg" className="flex-1" onClick={next} loading={pending}>
            {returnTo ? "Simpan" : position === steps.length - 1 ? "Selesai" : "Lanjut"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Building blocks

function ChipGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {children}
    </div>
  );
}

function PersonRow({ label, help, value, onChange, min = 1 }: { label: string; help: string; value: number; onChange: (v: number) => void; min?: number }) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="text-sm text-ink-muted">{help}</p>
      </div>
      <Stepper label={label} hideLabel value={value} onChange={onChange} min={min} max={12} decrementLabel={`Kurangi ${label.toLowerCase()}`} incrementLabel={`Tambah ${label.toLowerCase()}`} />
    </div>
  );
}

function StoreStep({
  stores,
  active,
  onActiveChange,
  added,
  onAddedChange,
}: {
  stores: Store[];
  active: number[];
  onActiveChange: (ids: number[]) => void;
  added: string[];
  onAddedChange: (names: string[]) => void;
}) {
  const [name, setName] = useState("");
  const add = () => {
    const n = name.trim();
    if (n && !added.includes(n)) onAddedChange([...added, n]);
    setName("");
  };
  return (
    <div className="space-y-5">
      <ChipGroup label="Tempat belanja">
        {stores.map((s) => (
          <Chip key={s.id} pressed={active.includes(s.id)} onPressedChange={(on) => onActiveChange(on ? [...active, s.id] : active.filter((x) => x !== s.id))} icon={<IconStore size={16} />}>
            {s.name}
          </Chip>
        ))}
        {added.map((n) => (
          <Pill key={n} tone="success" icon={<IconPlus size={14} />}>
            {n}
          </Pill>
        ))}
      </ChipGroup>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        className="flex items-end gap-2 rounded-lg border border-line bg-surface p-4"
      >
        <TextField label="Tambah toko sendiri" value={name} onChange={(e) => setName(e.target.value)} placeholder="Misal: Warung sebelah" className="flex-1" />
        <Button type="submit" variant="secondary">
          Tambah
        </Button>
      </form>
      {added.length > 0 && <p className="text-sm text-ink-muted">Toko baru disimpan saat menekan Lanjut.</p>}
    </div>
  );
}

function DislikePicker({
  ingredients,
  common,
  extraTerms,
  dislikes,
  terms,
  onChange,
}: {
  ingredients: Ingredient[];
  common: string[];
  extraTerms: string[];
  dislikes: number[];
  terms: string[];
  onChange: (ids: number[], terms: string[]) => void;
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shownIngredients = query
    ? ingredients.filter((i) => i.name.toLowerCase().includes(query))
    : ingredients.filter((i) => common.includes(i.slug) || dislikes.includes(i.id));
  const shownTerms = [...new Set([...extraTerms, ...terms])].filter((t) => !query || t.includes(query));

  return (
    <div className="space-y-4">
      <SearchField label="Cari bahan" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Misal: pare, terong, jengkol" />
      <ChipGroup label={query ? "Hasil pencarian" : "Yang sering tidak disukai"}>
        {shownIngredients.map((i) => (
          <Chip key={i.id} pressed={dislikes.includes(i.id)} onPressedChange={(on) => onChange(on ? [...dislikes, i.id] : dislikes.filter((d) => d !== i.id), terms)} icon={<IngredientIcon slug={i.slug} icon={i.icon} category={i.category} size={20} />}>
            {i.name}
          </Chip>
        ))}
        {shownTerms.map((t) => (
          <Chip key={t} pressed={terms.includes(t)} onPressedChange={(on) => onChange(dislikes, on ? [...terms, t] : terms.filter((x) => x !== t))}>
            <span className="capitalize">{t}</span>
          </Chip>
        ))}
      </ChipGroup>
      {query && !shownIngredients.length && !shownTerms.includes(query) && (
        <Button
          variant="secondary"
          icon={<IconPlus size={18} />}
          onClick={() => {
            onChange(dislikes, [...terms, query]);
            setQ("");
          }}
        >
          Tambah “{q.trim()}”
        </Button>
      )}
      <p className="text-sm text-ink-muted tabular-nums">{dislikes.length + terms.length} ditandai tidak disukai</p>
    </div>
  );
}
