"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { AmbientSky, type SkyPhase } from "@/components/motion";
import { skyPhaseAt } from "@/lib/sky";

function subscribe(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  const tick = window.setInterval(onChange, 60_000);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
    window.clearInterval(tick);
  };
}

/** "pagi|visible" — a string, so React sees a change only when the phase or visibility changes. */
function snapshot(): string {
  const now = new Date();
  return `${skyPhaseAt(now.getHours(), now.getMinutes())}|${document.hidden ? "hidden" : "visible"}`;
}

/**
 * The app's root: the time-of-day sky behind everything, and `data-sky` for the on-sky text and
 * glass tokens. The phase comes from the browser clock only (the server renders no sky), so the
 * server HTML always matches the first client render.
 */
export function SkyShell({ className, children }: { className?: string; children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, snapshot, () => null);
  const [phase, visibility] = (state?.split("|") ?? [null, null]) as [SkyPhase | null, string | null];
  return (
    <div className={className} data-sky={phase ?? undefined}>
      {phase && <AmbientSky phase={phase} paused={visibility === "hidden"} />}
      {children}
    </div>
  );
}
