import { isCsrfOriginAllowed } from "next/dist/server/app-render/csrf-protection";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { devOrigins } from "./dev-origins";

const allowed = (host: string, extra?: string) => isCsrfOriginAllowed(host, devOrigins("dapur", extra));

describe("devOrigins", () => {
  it("lets phones on the home network and on Tailscale run the page's scripts", () => {
    for (const host of ["127.0.0.1", "192.168.1.10", "10.0.0.5", "dapur.local", "100.64.0.1", "100.77.1.2", "100.127.255.254", "dapur", "dapur.tail1234.ts.net"]) {
      expect(allowed(host), host).toBe(true);
    }
  });

  it("uses the short machine name, and none when there is no name", () => {
    expect(isCsrfOriginAllowed("dapur.tail1234.ts.net", devOrigins("dapur.lan"))).toBe(true);
    expect(devOrigins("").some((o) => o.endsWith("ts.net"))).toBe(false);
  });

  it("keeps other hosts out", () => {
    for (const host of ["100.63.0.1", "100.128.0.1", "8.8.8.8", "example.com", "other.tail1234.ts.net"]) expect(allowed(host), host).toBe(false);
  });

  it("adds the hosts from RANTANG_DEV_ORIGINS", () => {
    expect(allowed("rumah.example", "rumah.example, lain.example")).toBe(true);
    expect(allowed("lain.example", "rumah.example, lain.example")).toBe(true);
  });

  it("is what next.config.ts uses", () => {
    expect(isCsrfOriginAllowed("100.77.1.2", nextConfig.allowedDevOrigins)).toBe(true);
  });
});
