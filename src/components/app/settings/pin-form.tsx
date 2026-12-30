"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/fields";
import { InlineMessage } from "@/components/ui/inline-message";
import { send } from "@/components/app/common/send";
import { verifyPinAction, type ActionResult } from "@/server/actions";

export function PinForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(
    (prev: ActionResult | null, form: FormData) => send(() => verifyPinAction(prev, form), "PIN belum terkirim. Cek koneksi, lalu coba lagi."),
    null,
  );
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <TextField
        label="PIN"
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        required
        autoFocus
        inputClassName="text-center text-2xl tracking-[0.5em]"
        error={state && !state.ok ? state.message : undefined}
      />
      {state && !state.ok && (
        <InlineMessage tone="danger" role="alert">
          {state.message}
        </InlineMessage>
      )}
      <Button type="submit" variant="primary" size="lg" fullWidth loading={pending}>
        Masuk
      </Button>
    </form>
  );
}
