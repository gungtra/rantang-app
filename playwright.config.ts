import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3200);
const useBuild = process.env.E2E_BUILD === "1";

/**
 * E2E tests run against a throwaway database (data/e2e.db, reset in global setup).
 * E2E_BUILD=1 uses `next start` on an existing production build instead of the dev server.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  // One long flow (onboarding → cooking → shopping → recipes); a cold dev server compiles each route on first visit.
  timeout: 240_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  globalSetup: "./e2e/global-setup.ts",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "id-ID",
    timezoneId: "Asia/Makassar",
    trace: "retain-on-failure",
  },
  projects: [{ name: "hp", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } }],
  webServer: {
    command: useBuild ? `npx next start -p ${PORT}` : `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/pin`,
    reuseExistingServer: false,
    timeout: 120_000,
    // Own distDir so it can run next to the regular `npm run dev` (one dev server per distDir).
    env: { DATABASE_PATH: "data/e2e.db", NEXT_TELEMETRY_DISABLED: "1", ...(useBuild ? {} : { RANTANG_DIST_DIR: ".next-e2e" }) },
  },
});
