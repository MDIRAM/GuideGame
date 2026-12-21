import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
export default defineConfig({
  base: "./",
  build: { target: "es2022" },
  server: {
    host: "127.0.0.1",
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.runtime/**",
        "**/backend/**",
      ],
    },
    watch: { ignored: ["**/backend/**", "**/.runtime/**"] },
    proxy: { "/api/guide": "http://127.0.0.1:8000" },
  },
  plugins: [react()],
})
