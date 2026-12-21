import { defineConfig } from "@playwright/test"
const url = "http://127.0.0.1:5187"
export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: url,
    channel: process.env.BROWSER_CHANNEL || "msedge",
    reducedMotion: "reduce",
  },
  webServer: {
    command:
      "npm run build && npm run preview -- --host 127.0.0.1 --port 5187 --strictPort",
    url,
    reuseExistingServer: false,
  },
  reporter: "list",
  timeout: 45000,
})
