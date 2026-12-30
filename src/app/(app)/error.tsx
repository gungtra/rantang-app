"use client";

import Link from "next/link";
import { StatusScreen } from "@/components/app/common/status-screen";
import { Button, buttonClasses } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <StatusScreen
      kind="error"
      role="alert"
      title="Waduh, ada yang gosong"
      actions={
        <>
          <Button variant="primary" onClick={() => retry()}>
            Coba lagi
          </Button>
          <Link href="/" className={buttonClasses({ variant: "ghost" })}>
            Kembali ke menu
          </Link>
        </>
      }
    >
      Halaman ini gagal dimuat. Coba lagi sebentar.
    </StatusScreen>
  );
}
