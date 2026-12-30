import Link from "next/link";
import type { ReactNode } from "react";
import { toDishKind } from "@/components/app/recipe/dish-kind";
import { RecipeMedia, type RecipeMediaPhoto } from "@/components/ui/recipe-media";
import { recipePhoto } from "@/lib/recipe-photo";
import { buttonClasses } from "@/components/ui/button";
import { IconBaby, IconChef, IconStarFilled, IconTimer, IconWarning } from "@/components/ui/icons";
import { Pill } from "@/components/ui/pill";
import { RoleTag } from "@/components/ui/role-tag";
import type { SuggestionView } from "@/server/actions";

/**
 * One "Masak apa sekarang?" idea: the dish on a round plate, what you have and miss, the toddler line, and actions.
 * "Meja Keluarga": the first idea is `featured` (a big plate rising out of the top of the card); the others hold a
 * plate that overhangs the card's left edge.
 */
export function SuggestionCard({ s, cookHref, actions, featured = false }: { s: SuggestionView; cookHref: string; actions?: ReactNode; featured?: boolean }) {
  const photo = recipePhoto(s);
  const plate = featured ? (
    <RecipeMedia
      variant="thumb"
      photo={photo}
      illustration={toDishKind(s.illustration)}
      fallbackSize={96}
      className="absolute -top-12 left-1/2 size-[10.5rem] -translate-x-1/2 border-[6px]! shadow-[0_8px_20px_-6px_rgb(58_36_20/0.24),0_2px_6px_-1px_rgb(58_36_20/0.12)]!"
    />
  ) : (
    <RecipeMedia
      variant="thumb"
      photo={photo}
      illustration={toDishKind(s.illustration)}
      fallbackSize={56}
      className="-ml-[1.875rem] size-[5.5rem] border-4! shadow-[0_8px_20px_-6px_rgb(58_36_20/0.24),0_2px_6px_-1px_rgb(58_36_20/0.12)]!"
    />
  );
  const title = (
    <h3 className={featured ? "font-heading text-[1.625rem] leading-tight font-semibold" : "font-heading text-[1.3125rem] leading-tight font-semibold"}>
      <Link href={`/resep/${s.id}`} className="focus-ring rounded-sm hover:underline">
        {s.name}
      </Link>
    </h3>
  );
  const meta = (
    <p className={["flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-semibold text-ink-muted", featured ? "justify-center" : "mt-1"].join(" ")}>
      {s.isNew && (
        <Pill tone="info" icon={<IconStarFilled size={13} />}>
          Baru
        </Pill>
      )}
      <span className="inline-flex items-center gap-1 tabular-nums">
        <IconTimer size={15} /> {s.minutes} menit
      </span>
      <RoleTag role={s.role} />
      <span className="tabular-nums">{s.calories} kkal</span>
    </p>
  );
  return (
    <article
      className={
        featured
          ? "relative mt-12 flex flex-col items-center gap-2.5 rounded-lg px-4 pt-[8.75rem] pb-5 text-center surface-glass"
          : "relative ml-3 flex flex-col gap-2.5 rounded-lg py-4 pr-4 pl-[1.125rem] surface-glass"
      }
    >
      {featured ? (
        <>
          {plate}
          {title}
          {meta}
        </>
      ) : (
        <div className="flex items-center gap-3.5">
          {plate}
          <div className="min-w-0 flex-1">
            {title}
            {meta}
          </div>
        </div>
      )}
      <p className="text-sm leading-snug">
        {s.missing.length === 0 ? (
          <strong className="font-bold text-success-ink">Punya semua bahan</strong>
        ) : (
          <>
            <strong className="font-bold tabular-nums">
              Punya {s.haveCount} dari {s.requiredCount} bahan
            </strong>{" "}
            <span aria-hidden>·</span> <span className="text-ink-muted">kurang: {s.missing.map((m) => m.name.toLowerCase()).join(", ")}</span>
          </>
        )}
      </p>
      {s.stale.length > 0 && <p className="text-sm font-bold text-warning-ink">Cek dulu: {s.stale.join(", ").toLowerCase()} masih ada?</p>}
      {s.missingEquipment.length > 0 && (
        <p className="inline-flex items-center gap-1 text-sm font-bold text-warning-ink">
          <IconWarning size={14} /> Butuh {s.missingEquipment.join(", ").toLowerCase()}
        </p>
      )}
      {s.toddler && <ToddlerLine s={s} />}
      <div className={["flex flex-wrap gap-2 pt-0.5 [&>*]:whitespace-nowrap", featured ? "w-full justify-center" : ""].join(" ")}>
        <Link href={cookHref} className={buttonClasses({ variant: "primary", fullWidth: featured })}>
          <IconChef size={18} /> Mulai masak
        </Link>
        {actions}
      </div>
      <PhotoCredit photo={photo} />
    </article>
  );
}

/** The photo's credit as a small line: a round plate has no room for the usual corner badge. */
function PhotoCredit({ photo }: { photo: RecipeMediaPhoto | undefined }) {
  const c = photo?.credit;
  if (!c) return null;
  const text = c.label?.trim() || (c.licence ? `Foto: ${c.author}, ${c.licence}` : `Foto: ${c.author}`);
  return (
    <p className="text-xs text-ink-muted">
      {c.sourceUrl ? (
        <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="focus-ring rounded-sm underline underline-offset-2 hover:text-ink">
          {text}
        </a>
      ) : (
        text
      )}
    </p>
  );
}

function ToddlerLine({ s }: { s: SuggestionView }) {
  // Storybook note: the family's toddler advice in the display italic, on a soft borderless tint.
  const base = "flex w-full items-start gap-2 rounded-[1.125rem] px-3.5 py-2.5 text-left font-heading text-[0.97rem] leading-snug italic";
  if (s.toddler === "tidak") {
    return (
      <p className={`${base} bg-info-soft text-info-ink`}>
        <IconBaby size={18} className="mt-0.5 shrink-0" />
        <span>
          {s.toddlerNote ?? "Belum cocok untuk si kecil."}
          {s.toddlerAlternative && (
            <>
              {" "}
              Untuk si kecil:{" "}
              <Link href={`/resep/${s.toddlerAlternative.recipeId}`} className="focus-ring rounded-sm font-semibold not-italic underline">
                {s.toddlerAlternative.name} ({s.toddlerAlternative.minutes} menit)
              </Link>
            </>
          )}
        </span>
      </p>
    );
  }
  const tone = s.toddler === "sesuaikan" ? "bg-warning-soft text-warning-ink" : "bg-success-soft text-success-ink";
  return (
    <p className={`${base} ${tone}`}>
      <IconBaby size={18} className="mt-0.5 shrink-0" />
      <span>{s.toddlerNote ?? "Aman langsung untuk si kecil."}</span>
    </p>
  );
}
