import { Suspense } from "react";
import { LiveNav, StaticNav } from "./app-nav";
import { NoticeArea } from "./common/notice";
import { SkyShell } from "./sky-shell";

/**
 * Three layouts:
 * - mobile (< 768px): fixed bottom navigation, single column;
 * - tablet (768–1199px): navigation rail, two-panel pages;
 * - desktop (≥ 1200px): sidebar, content capped at 1200px, up to three columns.
 * The kitchen sky (SkyShell) sits behind all of them; navigation is frosted glass over it.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SkyShell className="min-h-dvh md:flex">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:font-semibold focus:shadow-lift"
      >
        Langsung ke konten
      </a>

      <div className="sticky top-0 hidden h-dvh shrink-0 md:block lg:hidden">
        <Suspense fallback={<StaticNav variant="rail" />}>
          <LiveNav variant="rail" />
        </Suspense>
      </div>
      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">
        <Suspense fallback={<StaticNav variant="sidebar" />}>
          <LiveNav variant="sidebar" />
        </Suspense>
      </div>

      <main
        id="konten"
        tabIndex={-1}
        className="min-w-0 flex-1 pb-[calc(var(--space-bottom-nav)+env(safe-area-inset-bottom)+1.75rem)] outline-none md:pb-0"
      >
        <div data-page className="mx-auto w-full max-w-[var(--space-content-max)] px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-8">{children}</div>
      </main>

      {/* A floating dock: it sits on the table instead of being glued to the screen edge. */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom)+0.625rem)] md:hidden">
        <Suspense fallback={<StaticNav variant="bottom" />}>
          <LiveNav variant="bottom" />
        </Suspense>
      </div>
      <NoticeArea />
    </SkyShell>
  );
}
