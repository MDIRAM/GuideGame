import { readFileSync, writeFileSync } from "node:fs"
import { extname, resolve } from "node:path"

const dir = resolve("dist")
const read = (name) => readFileSync(resolve(dir, name), "utf8")
const asURL = (name) => {
  const mime = {
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
  }[extname(name)]
  if (!mime) throw Error("Jenis aset tidak didukung " + name)
  return (
    "data:" +
    mime +
    ";base64," +
    readFileSync(resolve(dir, name)).toString("base64")
  )
}
let page = read("index.html").replace(/<link rel="manifest"[^>]*>/g, "")
if (process.argv.includes("--admin")) {
  const response = await fetch("http://127.0.0.1:8000/api/guide")
  if (!response.ok) throw Error("Tidak dapat membaca perubahan dari Laravel.")
  const data = JSON.stringify(await response.json()).replaceAll("<", "\\u003c")
  page = page.replace(
    "</head>",
    () =>
      '<script type="application/json" id="local-edits">' +
      data +
      "</script></head>",
  )
}
const js = page.match(/<script[^>]* src="([^"]+\.js)"[^>]*><\/script>/)
const css = page.match(/<link rel="stylesheet"[^>]+href="([^"]+\.css)"[^>]*>/)
if (!js || !css)
  throw Error("Pastikan format hasil Vite sesuai sebelum membuat file offline.")
const script = read(js[1])
  .replaceAll(/\.\/art\/(?:[\w-]+\/)*[\w-]+\.(?:jpg|webp|png)/g, asURL)
  .replaceAll(/<\/script/gi, "<\\/script")
const styles = read(css[1]).replaceAll(
  /url\(["']?([^)"']+\.woff2)["']?\)/g,
  (_, name) => "url(" + asURL("assets/" + name) + ")",
)
const licenses = [
  "react",
  "react-dom",
  "lucide-react",
  "@fontsource-variable/inter",
  "@fontsource-variable/plus-jakarta-sans",
]
  .map(
    (name) =>
      name + "\n" + readFileSync("node_modules/" + name + "/LICENSE", "utf8"),
  )
  .join("\n\n")
page = page
  .replace(js[0], () => '<script type="module">' + script + "</script>")
  .replace(css[0], () => "<style>" + styles + "</style>")
  .replaceAll("./mark.svg", asURL("mark.svg"))
  .replace(
    "</body>",
    () =>
      '<script type="text/plain" id="licenses">' +
      licenses +
      "</script></body>",
  )
if (
  page.includes("./art/") ||
  page.includes("./assets/") ||
  !page.includes("data:image/jpeg")
)
  throw Error("Aset belum lengkap")
writeFileSync(resolve(dir, "Guiding.html"), page)
console.log("Versi offline siap di dist/Guiding.html")
