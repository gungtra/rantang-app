import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";
import { showNotice } from "./notice";

export const NOT_SAVED = "Belum tersimpan. Cek koneksi, lalu coba lagi.";

/** Rantang was updated while this page was open: only a reload helps. */
const OUTDATED = "Rantang baru diperbarui. Muat ulang halaman, lalu coba lagi.";

type Failed = { ok: false; message: string };

/**
 * Runs a server action. A lost connection or a crashed server rejects the call, and inside a transition that
 * replaces the whole page with the error screen; here it becomes an ordinary failed result instead.
 */
export async function send<T extends { ok: boolean }>(run: () => Promise<T>, message = NOT_SAVED): Promise<T | Failed> {
  try {
    return await run();
  } catch (e) {
    unstable_rethrow(e); // redirects travel as errors
    return { ok: false, message: unstable_isUnrecognizedActionError(e) ? OUTDATED : message };
  }
}

/** For controls without a place of their own for errors (ticks, hearts): a failure shows as a notice. */
export async function sendOrNotify<T extends { ok: boolean; message?: string }>(run: () => Promise<T>): Promise<T | Failed> {
  const res = await send(run);
  if (!res.ok) showNotice(res.message ?? NOT_SAVED);
  return res;
}
