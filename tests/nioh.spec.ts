import { test, expect } from "@playwright/test"
import side from "../src/features/nioh/side.json" with { type: "json" }
import { existsSync } from "node:fs"
import missions from "../src/features/nioh/nioh.json" with { type: "json" }
test("Nioh routes, images, builds and progress", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 810 })
  await page.goto("/#/panduan")
  await page.locator('.sp-entry a[href^="#/nioh/"]').click()
  for (const [i, v] of missions.entries()) {
    await page.locator(".nio-layout select").selectOption(String(i))
    await expect(page.locator(".nio article h2")).toHaveText(v.title)
    await expect(page.locator(".nio-step")).toHaveCount(v.steps.length)
    await page.locator(".nio img").evaluateAll((list) =>
      Promise.all(
        list.map((img) => {
          const el = img as HTMLImageElement
          el.loading = "eager"
          return el.decode()
        }),
      ),
    )
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360)
  }
  await page.goto("/#/nioh/2")
  await page.locator(".nio-maps button").first().click()
  await expect(page.locator("dialog img")).toBeVisible()
  await page.keyboard.press("Escape")
  await page.locator(".nio-step button").first().click()
  await page.reload()
  await expect(page.locator(".nio-step button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.getByLabel("English").click()
  await page.locator(".nio-help").click()
  await expect(page.locator(".nio h2")).toHaveText("Survive your first run")
})
test("Coverage and local Nioh images", () => {
  for (const v of [...side, ...missions]) {
    expect(v.spots).toHaveLength(v.times.length)
    for (const s of v.spots) {
      expect(s.label).toHaveLength(2)
      for (const line of s.label) expect(line.trim().length).toBeGreaterThan(8)
    }
  }
  expect(missions.length).toBe(27)
  expect(side.length).toBe(74)
  expect([...side, ...missions].reduce((n, v) => n + v.times.length, 0)).toBe(
    150,
  )
  for (const [i, v] of missions.entries()) {
    expect(v.walk).toMatch(/^[\w-]{11}$/)
    if (i < 19) {
      expect(v.more.length).toBe(v.steps.length)
      for (const step of v.more) expect(step.pics.length).toBeGreaterThan(0)
    }
    for (const f of [
      v.pic,
      v.cover,
      ...v.maps,
      ...v.spots.map((x) => x.pic),
      ...v.more.flatMap((x) => x.pics),
      ...v.combat,
    ].filter(Boolean))
      expect(existsSync("public/" + f), f).toBe(true)
  }
})
test("Nioh landmarks, Kodama, side quests, weapon and expansion", async ({
  page,
}) => {
  await page.goto("/#/nioh/2")
  await page.locator(".nio-kodama summary").click()
  await expect(page.locator(".nio-spirits label")).toHaveCount(9)
  await page.locator(".nio-spirits input").first().check()
  await page.locator(".nio-spirits button").first().click()
  await expect(page.locator("dialog img")).toBeVisible()
  await page.keyboard.press("Escape")
  await page.locator(".sp-nav a[href$='/side']").click()
  await page.getByLabel("Cari misi sampingan").fill("bandits")
  await page.getByLabel("Misi selesai").check()
  await page.locator(".sp-nav a[href$='/build']").click()
  await page.getByLabel("Senjata", { exact: true }).selectOption("1")
  await expect(page.locator(".nio-training")).toContainText("Iai Quickdraw")
  await page.locator(".sp-nav a[href$='/20']").click()
  await expect(page.locator(".nio article h2")).toHaveText("Yokai Country")
  await page.goto("/#/nioh/side/1")
  await expect(page.getByLabel("Misi selesai")).toBeChecked()
  await page.goto("/#/nioh/2")
  await expect(page.locator(".nio-kodama summary")).toContainText("1 / 9")
})
test("All regions share Kodama progress with story and side missions", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/#/nioh/kodama")
  await expect(page.locator(".nio-regions button")).toHaveCount(6)
  await expect(page.locator(".nio-index .nio-spirits input")).toHaveCount(150)
  await expect(page.locator(".nio-index .nio-clips a")).toHaveCount(150)
  await expect(page.locator(".nio-index .nio-spirits img")).toHaveCount(79)
  await page.getByRole("button", { name: /Chugoku/ }).click()
  await expect(page.locator(".nio-spirits input")).toHaveCount(25)
  const gods = page
    .locator(".nio-kodama")
    .filter({ hasText: "The Three Angry Gods" })
  await gods.locator("summary").click()
  await gods.locator("input").first().check()
  await expect(page.locator(".nio .sp-heading h2")).toContainText("1 / 150")
  await gods.getByRole("link", { name: "Buka walkthrough" }).click()
  await expect(page).toHaveURL(/nioh\/side\/8$/)
  await page.locator(".nio-kodama summary").click()
  await expect(page.locator(".nio-spirits input").first()).toBeChecked()
  await page.getByLabel("English").click()
  await expect(page.locator(".nio-spirits label").first()).toContainText(
    "hairpin",
  )
  await page.goto("/#/nioh/12")
  await page.locator(".nio-kodama summary").click()
  await page.locator(".nio-spirits input").first().check()
  await page.locator(".nio-indexlinks a").first().click()
  await page.reload()
  await expect(page.locator(".nio .sp-heading h2")).toContainText("2 / 150")
  await expect(
    page
      .locator(".nio-kodama summary")
      .filter({ hasText: "The Defiled Castle" }),
  ).toContainText("1 / 6")
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360)
})
test("Side route checkboxes persist independently from mission clears", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/#/nioh/side")
  await page.getByRole("button", { name: /Rute detail/ }).click()
  await expect(page.locator(".nio-stages")).toHaveCount(10)
  await expect(page.locator(".nio-stages input")).toHaveCount(36)
  await page.getByLabel("Cari misi sampingan").fill("ubin")
  await expect(page.locator(".nio-stages")).toHaveCount(1)
  await page.locator(".nio-stages input").first().check()
  await page.goto("/#/nioh/side/25")
  await page.reload()
  await expect(page.locator(".nio-stages summary")).toContainText("1 / 5")
  await expect(page.getByLabel("Misi selesai")).not.toBeChecked()
  await page.getByLabel("English").click()
  await expect(page.locator(".nio-stages input").first()).toBeChecked()
  await expect(page.locator(".nio-stages")).toContainText("wooden tile")
  await expect(page.locator(".nio-stages a")).toHaveAttribute(
    "href",
    "https://jp.samurai-gamers.com/nioh/sub-to4/",
  )
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360)
})
