import type { ReactNode } from "react";
import { EmptyIllustration, type EmptyKind } from "@/components/illustrations/empty-illustration";

/**
 * Centered illustration + message for not-found, error and offline states, on a glass card so it stays
 * readable over the kitchen sky at any phase.
 */
export function StatusScreen({ kind, title, children, actions, role }: { kind: EmptyKind; title: string; children: ReactNode; actions?: ReactNode; role?: "alert" }) {
  return (
    <div role={role} className="mx-auto my-6 flex max-w-md flex-col items-center gap-4 rounded-lg surface-glass px-5 py-10 text-center md:my-12 md:py-14">
      <EmptyIllustration kind={kind} size={180} />
      <h1 className="font-heading text-title-lg leading-tight font-bold">{title}</h1>
      <div className="text-ink-muted">{children}</div>
      {actions && <div className="flex flex-wrap justify-center gap-2 pt-2">{actions}</div>}
    </div>
  );
}
