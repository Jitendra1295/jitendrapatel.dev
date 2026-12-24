import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  use: { baseURL: "http://127.0.0.1:3100", browserName: "chromium" },
  webServer: {
    command: "npm run start -- --port 3100",
    url: "http://127.0.0.1:3100/role-fit",
    reuseExistingServer: false,
    env: { GEMINI_API_KEY: "" },
    timeout: 60000,
  },
})
