"use client";

import { useEffect, useState } from "react";

const EVENT = "rantang:notice";
const VISIBLE_MS = 5000;

/** Shows a short message above the page, wherever the person is scrolled to. */
export function showNotice(text: string): void {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: text }));
}

/** Where `showNotice` messages appear. Stays in the page while empty, so screen readers announce new text. */
export function NoticeArea() {
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    const show = (e: Event) => setNotice((n) => ({ id: (n?.id ?? 0) + 1, text: (e as CustomEvent<string>).detail }));
    window.addEventListener(EVENT, show);
    return () => window.removeEventListener(EVENT, show);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), VISIBLE_MS);
    return () => window.clearTimeout(id);
  }, [notice]);
  return (
    <div role="alert" className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--space-bottom-nav)+env(safe-area-inset-bottom)+1.25rem)] z-50 flex justify-center px-4 md:bottom-7">
      {/* A new element each time, so the same text is announced again. */}
      {notice && <p key={notice.id} className="max-w-md rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-sm font-semibold text-danger-ink shadow-lift">{notice.text}</p>}
    </div>
  );
}
