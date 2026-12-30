"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button, buttonClasses } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { SearchField, TextField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { IconCheck, IconClose, IconPan } from "@/components/ui/icons";
import { InlineMessage } from "@/components/ui/inline-message";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { send } from "@/components/app/common/send";
import { MEAL_SLOT_LABELS, type EaterGroup, type MealLogStatus, type MealSlot } from "@/lib/constants";
import { setSlotStatusAction } from "@/server/actions";
import type { TodayLogEntry } from "@/server/queries";

export type RecipeOption = { id: number; name: string };

export interface SlotEditorProps {
  group: EaterGroup;
  slot: MealSlot;
  groupName: string;
  /** The other group, when it also eats at this slot and has not logged it yet (or shares this dish). */
  otherGroup: { id: EaterGroup; name: string } | null;
  /** Both groups have the same dish here: a change is for both unless unticked. */
  shared?: boolean;
  current: TodayLogEntry | null;
  recipes: RecipeOption[];
  recentCooked: RecipeOption[];
  beliLabels: string[];
  masakApaHref: string;
  /** Id for the heading, so a surrounding dialog can point aria-labelledby at it. */
  titleId: string;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: MealLogStatus; label: string }[] = [
  { value: "dimasak", label: "Dimasak" },
  { value: "beli", label: "Beli" },
  { value: "sisa", label: "Sisa" },
  { value: "lewati", label: "Lewati" },
];

/** Changes how one meal slot was handled: cooked, bought outside, leftovers or skipped. */
export function SlotEditor({ group, slot, groupName, otherGroup, shared = false, current, recipes, recentCooked, beliLabels, masakApaHref, titleId, onClose }: SlotEditorProps) {
  const [status, setStatus] = useState<MealLogStatus>(current && current.status !== "rencana" ? current.status : "dimasak");
  const [recipeId, setRecipeId] = useState<number | null>(current?.recipe?.id ?? null);
  const [label, setLabel] = useState(current?.label ?? "");
  const [q, setQ] = useState("");
  // One cooked dish usually feeds everyone; bought food, leftovers and skips usually don't.
  const [bothChoice, setBoth] = useState<boolean | null>(null);
  const both = bothChoice ?? (shared || status === "dimasak");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const query = q.trim().toLowerCase();
  const matches = query ? recipes.filter((r) => r.name.toLowerCase().includes(query)).slice(0, 6) : [];
  const chosen = recipes.find((r) => r.id === recipeId) ?? null;

  const save = (next: MealLogStatus | null) =>
    start(async () => {
      setError(null);
      const res = await send(() => setSlotStatusAction({
        eaterGroup: group,
        slot,
        status: next,
        recipeId: next === "dimasak" || next === "sisa" ? recipeId : null,
        label: next === "beli" || next === "sisa" ? label.trim() || null : null,
        alsoGroups: both && otherGroup && (next !== null || shared) ? [otherGroup.id] : [],
      }));
      if (!res.ok) setError(res.message);
      else onClose();
    });

  const canSave = status === "dimasak" ? recipeId != null : status === "beli" ? label.trim().length > 0 : status === "sisa" ? recipeId != null || label.trim().length > 0 : true;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <h2 id={titleId} className="font-heading text-title-sm">
          {MEAL_SLOT_LABELS[slot]} · {groupName}
        </h2>
        <IconButton label="Tutup" icon={<IconClose size={20} />} variant="ghost" size="sm" onClick={onClose} />
      </div>

      <SegmentedControl label="Status waktu makan" value={status} onChange={setStatus} fullWidth options={STATUS_OPTIONS} />

      {status === "dimasak" && (
        <div className="space-y-3">
          <Link href={masakApaHref} className={buttonClasses({ variant: "secondary", fullWidth: true })}>
            <IconPan size={18} /> Cari saran di Masak apa
          </Link>
          {chosen ? (
            <div className="flex items-center justify-between gap-2 rounded-md border border-accent bg-accent-soft px-3 py-2">
              <span className="flex items-center gap-2 font-semibold text-accent-ink">
                <IconCheck size={18} /> {chosen.name}
              </span>
              <Button variant="ghost" size="sm" onClick={() => setRecipeId(null)}>
                Ganti
              </Button>
            </div>
          ) : (
            <>
              <SearchField label="Pilih resep yang dimasak" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ("")} placeholder="Cari resep…" />
              {matches.length > 0 && (
                <ul className="divide-y divide-line rounded-md border border-line">
                  {matches.map((r) => (
                    <li key={r.id}>
                      <button type="button" onClick={() => setRecipeId(r.id)} className="focus-ring flex min-h-11 w-full items-center px-3 text-left hover:bg-surface-muted">
                        {r.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {query && matches.length === 0 && <p className="text-sm text-ink-muted">Resep belum ada. Coba kata lain.</p>}
            </>
          )}
        </div>
      )}

      {status === "beli" && (
        <div className="space-y-3">
          <TextField label="Beli apa?" placeholder="Misal: puding buah, nasi campur" maxLength={80} value={label} onChange={(e) => setLabel(e.target.value)} />
          {beliLabels.length > 0 && (
            <div role="group" aria-label="Pilihan yang pernah dipakai" className="flex flex-wrap gap-2">
              {beliLabels.map((pick) => (
                <Chip key={pick} pressed={label === pick} onPressedChange={() => setLabel(pick)}>
                  {pick}
                </Chip>
              ))}
            </div>
          )}
        </div>
      )}

      {status === "sisa" && (
        <div className="space-y-3">
          {recentCooked.length > 0 && (
            <div role="group" aria-label="Masakan dua hari terakhir" className="flex flex-wrap gap-2">
              {recentCooked.map((r) => (
                <Chip
                  key={r.id}
                  pressed={recipeId === r.id}
                  onPressedChange={() => {
                    setRecipeId(r.id);
                    setLabel("");
                  }}
                >
                  {r.name}
                </Chip>
              ))}
            </div>
          )}
          <TextField
            label="Atau tulis nama masakannya"
            placeholder="Misal: opor ayam kemarin"
            maxLength={80}
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              setRecipeId(null);
            }}
          />
        </div>
      )}

      {status === "lewati" && <p className="text-ink-muted">Waktu makan ini ditandai dilewati.</p>}

      {otherGroup && (
        <Checkbox
          checked={both}
          onCheckedChange={setBoth}
          label={`Sekaligus untuk ${otherGroup.name}`}
          hint="Cocok kalau makannya sama untuk sekeluarga."
        />
      )}

      {error && (
        <InlineMessage tone="danger" role="alert">
          {error}
        </InlineMessage>
      )}

      <div className="space-y-2">
        <Button variant="primary" size="lg" fullWidth loading={pending} disabled={!canSave} onClick={() => save(status)}>
          Simpan
        </Button>
        {current && (
          <Button variant="ghost" size="sm" fullWidth disabled={pending} onClick={() => save(null)}>
            Kosongkan
          </Button>
        )}
      </div>
    </div>
  );
}
