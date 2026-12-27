import { defineConfig } from "@playwright/test";

// Builds the page and starts Express before the tests, and stops it afterwards.
// Port 4200 is only for these tests, so "npm run dev" can stay open.
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:4200" },
  webServer: {
    command: "npm run build && npm run start -w server",
    cwd: "..",
    env: { PORT: "4200" },
    url: "http://localhost:4200/api/health",
  },
});
