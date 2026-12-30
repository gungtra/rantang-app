import { IconBook, IconCart, IconCategory, IconFolder, IconMenu, IconMore, IconPan, IconSettings } from "@/components/ui";
import type { NavBarItem } from "@/components/ui/nav-bar";

const ICON = 22;

/** Mobile bottom bar: five destinations; "Lainnya" holds Isi dapur, Kelola data and Pengaturan. */
export const BOTTOM_ITEMS: NavBarItem[] = [
  { href: "/", label: "Hari ini", short: "Hari ini", icon: <IconMenu size={ICON} /> },
  { href: "/masak-apa", label: "Masak apa sekarang?", short: "Masak apa", icon: <IconPan size={ICON} /> },
  { href: "/resep", label: "Resep", short: "Resep", icon: <IconBook size={ICON} /> },
  { href: "/belanja", label: "Daftar belanja", short: "Belanja", icon: <IconCart size={ICON} /> },
  { href: "/lainnya", label: "Lainnya", short: "Lainnya", icon: <IconMore size={ICON} /> },
];

/** Tablet rail and desktop sidebar: room for every destination. */
export const SIDE_ITEMS: NavBarItem[] = [
  { href: "/", label: "Hari ini", short: "Hari ini", icon: <IconMenu size={ICON} /> },
  { href: "/masak-apa", label: "Masak apa sekarang?", short: "Masak", icon: <IconPan size={ICON} /> },
  { href: "/resep", label: "Resep", short: "Resep", icon: <IconBook size={ICON} /> },
  { href: "/belanja", label: "Daftar belanja", short: "Belanja", icon: <IconCart size={ICON} /> },
  { href: "/dapur", label: "Isi dapur", short: "Dapur", icon: <IconCategory category="kulkas" size={ICON} /> },
  { href: "/kelola", label: "Kelola data", short: "Kelola", icon: <IconFolder size={ICON} /> },
  { href: "/pengaturan", label: "Pengaturan", short: "Atur", icon: <IconSettings size={ICON} /> },
];

/** Pages reached through "Lainnya" on mobile (and the Lainnya page itself on wide screens). */
const UNDER_LAINNYA = ["/dapur", "/kelola", "/pengaturan"];

function matches(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** The item href that should be marked active for a pathname (NavBar compares hrefs exactly). */
export function activeHrefFor(pathname: string | null, items: NavBarItem[]): string | null {
  if (pathname == null) return null;
  const hit = items.find((i) => matches(pathname, i.href));
  if (hit) return hit.href;
  if (UNDER_LAINNYA.some((href) => matches(pathname, href))) return items.find((i) => i.href === "/lainnya")?.href ?? null;
  return null;
}
