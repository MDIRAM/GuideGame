import { chromium } from "@playwright/test"
import { createServer } from "vite"
import { mkdir } from "node:fs/promises"
const dir = "docs/screenshots"
await mkdir(dir, { recursive: true })
const server = await createServer({
  cacheDir: "node_modules/.vite-docs",
  server: { host: "127.0.0.1", port: 5191, strictPort: true, hmr: false },
})
let browser
try {
  await server.listen()
  const origin = "http://127.0.0.1:5191"
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  })
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1360, height: 920 },
  })
  page.setDefaultTimeout(8000)
  // Keep reader progress and any edited content out of the documentation.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== origin) return route.abort()
    if (url.pathname.startsWith("/api/")) return route.fulfill({ json: {} })
    return route.continue()
  })
  async function capture(
    file,
    hash,
    selector,
    top = 0,
    width = 1360,
    height = 920,
  ) {
    await page.setViewportSize({ width, height })
    await page.goto(origin + "/#/" + hash)
    await page.locator(selector).first().waitFor()
    await page.evaluate(
      async ({ target, y }) => {
        await document.fonts.ready
        const el = document.querySelector(target)
        scrollTo({
          top: y ? el.getBoundingClientRect().top + scrollY - y : 0,
          behavior: "instant",
        })
        await Promise.all(
          [...document.images]
            .filter((i) => {
              const r = i.getBoundingClientRect()
              return (
                r.width > 0 &&
                r.height > 0 &&
                r.top < innerHeight &&
                r.bottom > 0
              )
            })
            .map((i) => {
              i.loading = "eager"
              return i.decode()
            }),
        )
      },
      { target: selector, y: top },
    )
    await page.screenshot({
      path: dir + "/" + file + ".jpg",
      type: "jpeg",
      quality: 90,
      animations: "disabled",
    })
    console.log(file)
  }
  await capture("home", "", "main .collection", 0, 1360, 1010)
  await capture("nioh", "nioh/2", "#step5", 16, 1360, 900)
  await capture("royal", "royal/0", ".entry", 190)
  await capture("court", "wright/1", ".entry", 180)
  await capture("silver", "gacha/silver-palace/cinderella", ".sp-motive")
  await capture("mobile", "nioh/2", ".nio article", 0, 390, 850)
} finally {
  await browser?.close()
  await server.close()
}
