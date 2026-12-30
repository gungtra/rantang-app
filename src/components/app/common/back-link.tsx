import Link from "next/link";
import type { ReactNode } from "react";
import { IconBack } from "@/components/ui/icons";

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="focus-ring -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-on-sky-muted hover:text-on-sky">
      <IconBack size={18} /> {children}
    </Link>
  );
}
