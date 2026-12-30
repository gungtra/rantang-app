export type ManageTab = "resep" | "bahan" | "toko" | "backup";

export const MANAGE_TABS: { id: ManageTab; label: string }[] = [
  { id: "resep", label: "Resep" },
  { id: "bahan", label: "Bahan & harga" },
  { id: "toko", label: "Toko" },
  { id: "backup", label: "Backup" },
];
