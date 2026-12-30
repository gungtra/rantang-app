import { MiniRantang } from "@/components/illustrations/rantang-loader";
import { Skeleton } from "@/components/ui/skeleton";

/** Suspense fallback while a page's data streams in. */
export function PageLoading({ label = "Sebentar ya…", variant = "list" }: { label?: string; variant?: "list" | "cards" | "plain" }) {
  return (
    <div role="status" aria-live="polite" className="space-y-5">
      <p className="flex items-center gap-3 text-on-sky-muted">
        <MiniRantang size={24} className="text-accent" />
        <span>{label}</span>
      </p>
      {variant === "list" && (
        <div aria-hidden className="grid gap-3">
          <Skeleton variant="dish-row" />
          <Skeleton variant="dish-row" />
          <Skeleton variant="dish-row" />
        </div>
      )}
      {variant === "cards" && (
        <div aria-hidden className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton variant="card" />
          <Skeleton variant="card" />
          <Skeleton variant="card" />
        </div>
      )}
    </div>
  );
}
