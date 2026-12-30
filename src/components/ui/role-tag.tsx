import type { HTMLAttributes } from "react";
import { RECIPE_ROLE_LABELS, type RecipeRole } from "@/lib/constants";
import { IconFlame, IconLeaf, IconMenu } from "@/components/ui/icons";

export interface RoleTagProps extends Omit<HTMLAttributes<HTMLSpanElement>, "role" | "children"> {
  /** Dish role within a meal slot: lauk, sayur, or lengkap (rendered as "Komplet"). */
  role: RecipeRole;
}

const ROLE_CLASSES: Record<RecipeRole, string> = {
  lauk: "bg-accent-soft text-accent-ink border-accent-border",
  sayur: "bg-leaf-soft text-leaf-ink border-leaf-border",
  lengkap: "bg-info-soft text-info-ink border-info-border",
};

function RoleGlyph({ role }: { role: RecipeRole }) {
  switch (role) {
    case "lauk":
      return <IconFlame size={12} className="shrink-0" />;
    case "sayur":
      return <IconLeaf size={12} className="shrink-0" />;
    case "lengkap":
      return <IconMenu size={12} className="shrink-0" />;
  }
}

/**
 * Cookbook-style role tag distinguishing Lauk, Sayur, and Komplet dishes by
 * icon, AAA tint, and Indonesian label.
 */
export function RoleTag({ role, className, ...rest }: RoleTagProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 text-xs font-semibold leading-[1.35] tracking-[0.01em]",
        ROLE_CLASSES[role],
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <span aria-hidden="true" className="inline-flex shrink-0 items-center">
        <RoleGlyph role={role} />
      </span>
      <span>{RECIPE_ROLE_LABELS[role]}</span>
    </span>
  );
}
