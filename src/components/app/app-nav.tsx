"use client";

import { usePathname } from "next/navigation";
import { NavBar, type NavBarVariant } from "@/components/ui/nav-bar";
import { BOTTOM_ITEMS, SIDE_ITEMS, activeHrefFor } from "./nav-items";

function itemsFor(variant: NavBarVariant) {
  return variant === "bottom" ? BOTTOM_ITEMS : SIDE_ITEMS;
}

/** Frosted glass over the kitchen sky: stronger at the bottom of a phone, where content scrolls under it. */
function glassFor(variant: NavBarVariant) {
  return variant === "bottom" ? "surface-glass-strong" : "surface-glass-muted";
}

/** Navigation without an active marker (Suspense fallback while the URL is read). */
export function StaticNav({ variant }: { variant: NavBarVariant }) {
  return <NavBar items={itemsFor(variant)} activeHref={null} variant={variant} className={glassFor(variant)} />;
}

export function LiveNav({ variant }: { variant: NavBarVariant }) {
  const items = itemsFor(variant);
  return <NavBar items={items} activeHref={activeHrefFor(usePathname(), items)} variant={variant} className={glassFor(variant)} />;
}
