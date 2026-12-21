import { spawn } from "node:child_process"
import { resolve } from "node:path"
import { existsSync } from "node:fs"
import { createServer } from "vite"

const binary = resolve(".runtime/php/php.exe")
const php = existsSync(binary) ? binary : "php"
const server = await createServer({
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
})
await server.listen()
server.printUrls()
const cmd = spawn(
  php,
  [
    "artisan",
    "serve",
    "--host=127.0.0.1",
    "--port=8000",
    "--tries=1",
    "--no-reload",
  ],
  { cwd: resolve("backend"), stdio: "inherit", windowsHide: true },
)
cmd.on("error", () =>
  console.error("PHP tidak ditemukan. Kalender tetap memakai isi bawaan."),
)
cmd.on("exit", (code) => {
  if (code) console.error("Periksa port 8000 dan instalasi backend.")
})
console.log("Panel editor di http://127.0.0.1:8000/admin/guides")
async function stop() {
  if (cmd.pid) cmd.kill()
  await server.close()
  process.exit(0)
}
process.on("SIGINT", stop)
process.on("SIGTERM", stop)
