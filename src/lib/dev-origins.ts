/** Tailscale hands out 100.64.0.0/10: second number 64 to 127. */
const TAILSCALE = Array.from({ length: 64 }, (_, i) => `100.${64 + i}.*.*`);

/**
 * Hosts that may load the scripts of `next dev`. From any other host the page still shows and scrolls and plain
 * links work, but React never starts, so every button is dead.
 */
export function devOrigins(hostname: string, extra = ""): string[] {
  // "dapur.local" and "dapur.lan" are both "dapur" on Tailscale.
  const name = hostname.split(".")[0];
  return [
    // Next only knows "localhost"; an SSH tunnel is often opened by number.
    "127.0.0.1",
    "192.168.*.*",
    "10.*.*.*",
    "*.local",
    ...TAILSCALE,
    // This machine by name, as Tailscale's MagicDNS shows it.
    ...(name ? [name, `${name}.*.ts.net`] : []),
    ...extra.split(",").map((s) => s.trim()),
  ].filter(Boolean);
}
