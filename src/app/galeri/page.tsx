import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/app/dev/gallery";

export const metadata: Metadata = { title: "Galeri komponen" };

/** Development-only catalogue of the design system, used for visual review and screenshots. */
export default function GaleriPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Gallery />;
}
