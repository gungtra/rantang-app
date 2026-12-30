import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("web app manifest", () => {
  it("installs as Rantang with icons that exist in public/", () => {
    const m = manifest();
    expect(m).toMatchObject({ name: "Rantang", short_name: "Rantang", display: "standalone", start_url: "/" });
    expect(m.icons?.some((i) => i.purpose === "maskable")).toBe(true);
    for (const icon of m.icons ?? []) expect(fs.existsSync(path.join(process.cwd(), "public", icon.src)), icon.src).toBe(true);
  });
});
