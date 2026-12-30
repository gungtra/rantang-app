"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const PROBE_MS = 4000;

/** Whether Rantang answers right now. A phone can be online and still not reach the server at home. */
async function reachable(): Promise<boolean> {
  try {
    return (await fetch("/manifest.webmanifest", { method: "HEAD", cache: "no-store", signal: AbortSignal.timeout(PROBE_MS) })).ok;
  } catch {
    return false;
  }
}

/**
 * Re-reads the page every `ms` and when it comes back into view, so other phones' changes show up. Without a
 * connection it does nothing: `router.refresh()` would swap the page for the browser's own error screen, and
 * the shopping list would be gone right there in the shop.
 */
export function useLiveRefresh(ms: number): void {
  const router = useRouter();
  useEffect(() => {
    let live = true;
    let busy = false;
    const tick = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      const up = await reachable();
      busy = false;
      if (up && live) router.refresh();
    };
    const id = window.setInterval(tick, ms);
    document.addEventListener("visibilitychange", tick);
    return () => {
      live = false;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router, ms]);
}
