import { test, expect } from "@playwright/test"
import { readFileSync, existsSync } from "node:fs"
test("Bilingual sections, checklists and images line up", () => {
  const files = {
    reload: 11,
    golden: 12,
    metaphor: 5,
    apollo: 16,
    great: 10,
    dangan: 18,
    zero: 8,
  }
  const places = JSON.parse(readFileSync("src/features/reader/places.json", "utf8"))
  for (const [key, groups] of Object.entries(files)) {
    const read = (dir: string) =>
      readFileSync("src/data/" + dir + key + ".txt", "utf8")
        .trim()
        .split(/\r?\n/)
    const id = read(""),
      en = read("en/")
    expect(id.filter((l) => l.startsWith("#"))).toHaveLength(groups)
    expect(id.length).toBe(en.length)
    for (const [i, l] of id.entries()) {
      if (l.startsWith("#")) {
        expect(en[i].startsWith("#")).toBeTruthy()
        continue
      }
      const [, a, photos] = l.split("|"),
        [, b, p] = en[i].split("|")
      if (
        !a ||
        !b ||
        a.split("~").length !== b.split("~").length ||
        photos !== p ||
        /[{}]/.test(l + en[i])
      )
        throw Error(key + " " + i)
      if (photos)
        for (const v of photos.split(" "))
          if (!places[v] || !existsSync("public/" + places[v][1]))
            throw Error(key + ":" + v)
    }
  }
})
test("Investigations have a visual route and a zoomable preview", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 390, height: 780 })
  await p.goto("/#/wright/1/0")
  const first = p.locator("#step-0")
  await expect(first.locator(".shot img")).toHaveCount(2)
  await expect(first).toContainText("Kembali ke Fey")
  await first.locator(".shot").first().click()
  await expect(p.getByRole("dialog")).toBeVisible()
  await p.getByRole("dialog").getByText("Lanjut", { exact: false }).click()
  await expect(p.getByRole("dialog")).toContainText("Ruang Mia")
  await p.keyboard.press("Escape")
  await expect(p.getByRole("dialog")).toHaveCount(0)
  for (const i of [1, 2, 3, 4, 6, 7, 8, 10, 11, 13]) {
    await p.goto("/#/wright/" + i + "/0")
    await p.waitForTimeout(120)
    const count = await p.locator(".entry .place-list").count()
    expect(count).toBeGreaterThan(0)
    await p.locator(".shot img").evaluateAll(async (ns) => {
      await Promise.all(
        ns.map((n) => {
          const img = n as HTMLImageElement
          img.loading = "eager"
          return img.decode()
        }),
      )
    })
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      390,
    )
  }
})
test("Chapter navigation, action progress and spoilers", async ({
  page: p,
}) => {
  await p.goto("/#/extra/reload")
  const nav = p.locator(".route-menu select")
  await nav.selectOption({ label: "Dec" })
  await expect(p.locator(".journey h2")).toHaveText("Dec")
  await expect(p.locator(".route-step").last()).toContainText("Ryoji")
  await p.goto("/#/extra/apollo")
  await expect(p.locator(".journey h2")).toContainText("Turnabout Trump")
  const act = p.locator(".task input").first()
  await act.check()
  await p.reload()
  await expect(act).toBeChecked()
  await p.getByRole("button", { name: /Sembunyikan spoiler/ }).click()
  await expect(p.locator(".journey .shot")).toHaveCount(0)
  await p.getByRole("button", { name: "Buka langkah" }).first().click()
  await expect(p.locator(".task").first()).toContainText("#2")
  await nav.selectOption({ index: 15 })
  await expect(p.locator(".journey h2")).toContainText(
    "Turnabout Time Traveler",
  )
})
