import type { HTMLAttributes } from "react";

export interface MacroBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Protein in grams (4 kcal/g). */
  protein: number;
  /** Carbohydrates in grams (4 kcal/g). */
  carbs: number;
  /** Fat in grams (9 kcal/g). */
  fat: number;
  /** Whether to show the detailed swatch legend with kcal percentages. Defaults to true. */
  showLegend?: boolean;
}

interface MacroSegment {
  key: "protein" | "carbs" | "fat";
  label: string;
  fullLabel: string;
  grams: number;
  kcal: number;
  pct: number;
  barClass: string;
  swatchClass: string;
}

function formatGrams(grams: number): string {
  const safe = Number.isFinite(grams) && grams > 0 ? grams : 0;
  return Number.isInteger(safe) ? String(safe) : safe.toFixed(1).replace(".", ",");
}

function allocatePercentages(kcals: readonly [number, number, number]): [number, number, number] {
  const total = kcals[0] + kcals[1] + kcals[2];
  if (total <= 0) return [0, 0, 0];

  const exact = kcals.map((k) => (k / total) * 100);
  const floors = exact.map((v) => Math.floor(v));
  let remainder = 100 - (floors[0] + floors[1] + floors[2]);

  // Distribute leftover percentage points via largest remainder among non-zero macros.
  const order = exact
    .map((v, idx) => ({ idx, frac: v - floors[idx], active: kcals[idx] > 0 }))
    .filter((entry) => entry.active)
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < order.length && remainder > 0; i += 1) {
    floors[order[i].idx] += 1;
    remainder -= 1;
  }

  return [floors[0], floors[1], floors[2]];
}

/**
 * Proportional macro-nutrient calorie bar (4 kcal/g protein, 4 kcal/g carbs,
 * 9 kcal/g fat) with crisp surface gaps between segments and always-visible
 * Indonesian text values so meaning never relies on colour alone.
 */
export function MacroBar({
  protein,
  carbs,
  fat,
  showLegend = true,
  className,
  "aria-label": ariaLabel,
  ...rest
}: MacroBarProps) {
  const safeProtein = Number.isFinite(protein) && protein > 0 ? protein : 0;
  const safeCarbs = Number.isFinite(carbs) && carbs > 0 ? carbs : 0;
  const safeFat = Number.isFinite(fat) && fat > 0 ? fat : 0;

  const proteinKcal = safeProtein * 4;
  const carbsKcal = safeCarbs * 4;
  const fatKcal = safeFat * 9;
  const totalKcal = proteinKcal + carbsKcal + fatKcal;

  const [proteinPct, carbsPct, fatPct] = allocatePercentages([proteinKcal, carbsKcal, fatKcal]);

  const segments: MacroSegment[] = [
    {
      key: "protein",
      label: "Protein",
      fullLabel: "Protein",
      grams: safeProtein,
      kcal: proteinKcal,
      pct: proteinPct,
      barClass: "bg-macro-protein",
      swatchClass: "h-2.5 w-2.5 rounded-pill bg-macro-protein",
    },
    {
      key: "carbs",
      label: "Karbo",
      fullLabel: "Karbohidrat",
      grams: safeCarbs,
      kcal: carbsKcal,
      pct: carbsPct,
      barClass: "bg-macro-carbs",
      swatchClass: "h-2 w-2 rotate-45 rounded-[1px] bg-macro-carbs",
    },
    {
      key: "fat",
      label: "Lemak",
      fullLabel: "Lemak",
      grams: safeFat,
      kcal: fatKcal,
      pct: fatPct,
      barClass: "bg-macro-fat",
      swatchClass: "h-2.5 w-2.5 rounded-[2px] bg-macro-fat",
    },
  ];

  const activeSegments = segments.filter((segment) => segment.kcal > 0);

  const computedAriaLabel =
    ariaLabel ??
    (totalKcal > 0
      ? `Komposisi gizi: ${segments
          .map((s) => `${s.fullLabel} ${formatGrams(s.grams)} gram (${s.pct}%)`)
          .join(", ")}`
      : "Komposisi gizi belum tersedia");

  return (
    <div className={["flex flex-col gap-2", className ?? ""].filter(Boolean).join(" ")} {...rest}>
      <div
        role="img"
        aria-label={computedAriaLabel}
        className="flex h-3.5 w-full items-stretch gap-1 rounded-pill border border-line-strong bg-surface p-0.5"
      >
        {activeSegments.length > 0 ? (
          activeSegments.map((segment) => (
            <div
              key={segment.key}
              className={[
                "h-full min-w-[4px] rounded-[2px] first:rounded-l-pill last:rounded-r-pill",
                segment.barClass,
              ].join(" ")}
              style={{ flexGrow: segment.kcal, flexBasis: 0 }}
            />
          ))
        ) : (
          <div className="h-full w-full rounded-pill bg-surface-sunken" />
        )}
      </div>

      {totalKcal === 0 ? (
        <p className="text-xs text-ink-muted">Belum ada data gizi</p>
      ) : showLegend ? (
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink tabular-rupiah">
          {segments.map((segment) => (
            <li key={segment.key} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={["inline-block shrink-0", segment.swatchClass].join(" ")} />
              <span className="text-ink-muted">{segment.label}</span>
              <span className="font-semibold text-ink">{formatGrams(segment.grams)} g</span>
              <span className="text-ink-subtle">({segment.pct}%)</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-ink-muted tabular-rupiah">
          {segments.map((segment, index) => (
            <span key={segment.key}>
              {index > 0 ? " · " : null}
              {segment.label}{" "}
              <strong className="font-semibold text-ink">{formatGrams(segment.grams)} g</strong>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
