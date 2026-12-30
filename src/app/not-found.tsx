import Link from "next/link";
import { StatusScreen } from "@/components/app/common/status-screen";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="konten" className="min-h-dvh">
      <StatusScreen
        kind="notfound"
        title="Halamannya tidak ketemu"
        actions={
          <Link href="/" className={buttonClasses({ variant: "primary" })}>
            Kembali ke menu
          </Link>
        }
      >
        Mungkin sudah dipindah atau dihapus.
      </StatusScreen>
    </main>
  );
}
