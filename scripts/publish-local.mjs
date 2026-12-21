import { copyFileSync, cpSync, existsSync } from "node:fs"

const root = "backend/public"
if (!existsSync(root + "/index.php"))
  throw Error("Jalankan dari folder Guiding")
for (const folder of ["art", "assets"])
  cpSync("dist/" + folder, root + "/" + folder, { recursive: true })
copyFileSync("dist/mark.svg", root + "/mark.svg")
copyFileSync("dist/index.html", root + "/reader.html")
console.log("Pembaca siap di folder public Laravel")
