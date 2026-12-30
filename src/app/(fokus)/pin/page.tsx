import type { Metadata } from "next";
import { Suspense } from "react";
import { PinForm } from "@/components/app/settings/pin-form";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Masukkan PIN" };

export default function PinPage(props: PageProps<"/pin">) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4 py-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo variant="mark" size={56} />
        <h1 className="font-heading text-title-lg font-bold">Masukkan PIN rumah</h1>
        <p className="text-ink-muted">Rantang dipakai bersama di rumah. Masukkan PIN untuk membuka.</p>
      </div>
      <Suspense>
        <PinFormWithNext searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function PinFormWithNext({ searchParams }: { searchParams: PageProps<"/pin">["searchParams"] }) {
  const sp = await searchParams;
  return <PinForm next={typeof sp.next === "string" ? sp.next : "/"} />;
}
