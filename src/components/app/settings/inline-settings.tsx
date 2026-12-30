"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/fields";
import { InlineMessage } from "@/components/ui/inline-message";
import { send } from "@/components/app/common/send";
import { DIET_LABELS, DIET_PATTERNS, MEAL_SLOT_LABELS, MEAL_SLOTS, type DietPattern, type EaterGroup, type MealSlot } from "@/lib/constants";
import { saveDietAction, saveGroupNamesAction, saveMealTimesAction, type ActionResult } from "@/server/actions";

/** Small form that saves in place and reports the result under the button. */
function InlineForm({ label, onSave, children }: { label: string; onSave: () => Promise<ActionResult>; children: ReactNode }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await send(onSave);
      setMsg({ ok: res.ok, text: res.message ?? "Disimpan." });
    });
  };
  return (
    <form onSubmit={submit} aria-label={label} className="space-y-3 px-4 py-3">
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="secondary" size="sm" loading={pending}>
          Simpan
        </Button>
        {msg && (
          <InlineMessage tone={msg.ok ? "success" : "danger"} role={msg.ok ? "status" : "alert"}>
            {msg.text}
          </InlineMessage>
        )}
      </div>
    </form>
  );
}

/** What the household calls its eater groups (shown on Hari ini and Masak apa). */
export function GroupNamesForm({ names, groups }: { names: Record<EaterGroup, string>; groups: EaterGroup[] }) {
  const [value, setValue] = useState(names);
  return (
    <InlineForm label="Nama kelompok makan" onSave={() => saveGroupNamesAction(value)}>
      <div className="grid gap-3 @md:grid-cols-2">
        {groups.includes("kecil") && (
          <TextField label="Nama untuk si kecil" maxLength={24} value={value.kecil} onChange={(e) => setValue({ ...value, kecil: e.target.value })} />
        )}
        <TextField label="Nama untuk orang dewasa" maxLength={24} value={value.dewasa} onChange={(e) => setValue({ ...value, dewasa: e.target.value })} />
      </div>
    </InlineForm>
  );
}

/** Usual meal times: decide which meal "Masak apa sekarang?" plans for. */
export function MealTimesForm({ times, slots }: { times: Record<MealSlot, string>; slots: MealSlot[] }) {
  const [value, setValue] = useState(times);
  return (
    <InlineForm label="Jam makan" onSave={() => saveMealTimesAction(value)}>
      <p className="text-sm text-ink-muted">Dipakai untuk menebak makan berikutnya di Hari ini.</p>
      <div className="grid grid-cols-2 gap-3 @md:grid-cols-3">
        {MEAL_SLOTS.filter((s) => slots.includes(s)).map((slot) => (
          <TextField key={slot} type="time" label={MEAL_SLOT_LABELS[slot]} value={value[slot]} onChange={(e) => setValue({ ...value, [slot]: e.target.value })} />
        ))}
      </div>
    </InlineForm>
  );
}

export function DietForm({ diet }: { diet: DietPattern }) {
  const [value, setValue] = useState<DietPattern>(diet);
  return (
    <InlineForm label="Pola makan" onSave={() => saveDietAction(value)}>
      <SelectField
        label="Pola makan"
        value={value}
        onChange={(e) => setValue(e.target.value as DietPattern)}
        options={DIET_PATTERNS.map((d) => ({ value: d, label: DIET_LABELS[d] }))}
      />
    </InlineForm>
  );
}
