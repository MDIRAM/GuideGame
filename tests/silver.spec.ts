import { test, expect } from "@playwright/test"
import { existsSync } from "node:fs"
import {
  all,
  chars,
  plan,
  gear,
  items,
  levels,
  tiers,
  motiveNotes,
  notes,
} from "../src/features/silver-palace/silver"

test("Silver Palace 1.0 · data karakter, tim, art dan jumlah material lengkap", () => {
  expect(all).toHaveLength(20)
  for (const c of all) {
    expect(notes[c.id]).toHaveLength(2)
    expect(tiers).toContain(c.tier)
    expect(c.stats.map((r) => r[0])).toEqual(levels)
    expect(c.order.slice().sort()).toEqual([0, 1, 2, 3, 4])
    expect(c.scale).toHaveLength(4)
    expect(
      c.scale.every(
        (rows) =>
          rows.length && rows.every((r) => r.length === 11 && r.every(Boolean)),
      ),
    ).toBe(true)
    expect(c.nodes).toHaveLength(13)
    const calc = plan(c, 0, 7, [10, 10, 10, 10], true)
    expect(calc.total).toBe(3393640)
    expect(calc.ins).toBe(4771400)
    expect(calc.skills).toEqual(c.mats[0])
    expect(calc.breaks).toEqual(c.mats[1])
    expect(c.teams.length).toBeGreaterThan(1)
    for (const t of c.teams) {
      expect(new Set(t.map((s) => s[0])).size).toBe(4)
      expect(t.map((s) => s[0])).toContain(c.id)
      expect(t.flat().every((id) => chars[id])).toBe(true)
    }
    expect(c.motives.length).toBeGreaterThanOrEqual(3)
    expect(
      c.motives.some(([name]) => gear[name].star <= 4 || gear[name].free),
    ).toBe(true)
    for (const [name] of c.motives)
      expect(motiveNotes[name.replace(/^The | Mystery$/g, "")]).toHaveLength(2)
    const images = [
      c.art,
      c.pic,
      ...c.motives.map(([n]) => gear[n].img),
      ...[...c.sets, ...c.epi, ...c.skills].map((x) => x[1]),
      ...c.mats.flatMap((g) => Object.keys(g).map((n) => items[n])),
    ]
    for (const img of images)
      expect(existsSync("public/" + img), c.name + " " + img).toBeTruthy()
  }
  const early = plan(chars.cinderella, 0, 1, [10, 10, 10, 10], false)
  expect(early.total).toBe(22480)
  expect(early.breaks).toEqual({})
  expect(early.max).toBe(1)
})

const route = "/#/gacha/silver-palace"
test("Gacha · cari, simpan, susun tim dan bandingkan Cinderella", async ({
  page,
}) => {
  await page.goto("/#/gacha")
  await expect(page.locator(".sp-portrait")).toHaveCount(20)
  await page.locator('.sp-nav a[href$="/tier-list"]').click()
  await expect(page.locator(".sp-tierrow .sp-portrait")).toHaveCount(20)
  await page.getByLabel("Cari karakter").fill("Cinderella")
  await page.locator('.sp-portrait[href$="/cinderella"]').click()
  await page.getByLabel("Karakter favorit").click()
  await expect(page.locator(".sp-motive")).toHaveCount(5)
  await expect(page.locator(".sp-motive").first()).toContainText(
    "The Burning Stone Mystery",
  )
  await page.getByText("Hemat saja").click()
  await expect(page.locator(".sp-motive").last()).toContainText(
    "Quest · Epilogue",
  )
  await page.locator('.sp-nav a[href$="/teams"]').click()
  const first = page.locator(".sp-team").first()
  await first.getByLabel("Ganti Gratia").selectOption("feys")
  await expect(first.getByLabel("Ganti Feys")).toBeVisible()
  await first.getByRole("button", { name: "Reset" }).click()
  await expect(first.getByLabel("Ganti Gratia")).toBeVisible()
  await page.locator('.sp-nav a[href$="/skills"]').click()
  const main = page.locator(".sp-method").first()
  await expect(main).toContainText("Basic Attack")
  await expect(main.locator("tbody tr").first()).toContainText("24.71%")
  await main.locator("select").selectOption("9")
  await expect(main.locator("th")).toHaveCount(3)
  await page.locator('.sp-nav a[href$="/stats"]').click()
  await page.locator(".sp-compare select").last().selectOption("1")
  await expect(page.locator(".sp-hilight").last()).toContainText("Lv. 20")
  await page.locator(".sp-crumb a").last().click()
  await page.getByRole("button", { name: "Favorit" }).click()
  await expect(page.locator(".sp-portrait")).toHaveCount(1)
  await expect(page.locator(".sp-portrait")).toContainText("Cinderella")
})

test("Silver Palace · stok, ganti bahasa dan target upgrade di HP", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto(route + "/cinderella/materials")
  const total = page.locator(".sp-total>strong")
  await expect(total).toHaveText("3,393,640")
  await page.getByLabel("Punya Everburning Chainsword").fill("7")
  const chainsword = page
    .locator(".sp-costrow")
    .filter({ hasText: "Everburning Chainsword" })
  await expect(chainsword.locator("strong")).toHaveText("43")
  await page.reload()
  await expect(chainsword.locator("strong")).toHaveText("43")
  await page.getByLabel("English").click()
  await expect(page.getByText("Material calculator")).toBeVisible()
  const from = page.locator(".sp-plan .sp-flex select").first()
  await from.selectOption("7")
  await expect(total).toHaveText("1,540,500")
  await page.getByLabel("Current Basic Attack").selectOption("10")
  await expect(total).toHaveText("1,240,250")
  await page.locator(".sp-owned summary").click()
  await page.getByLabel("Thermal Rampage").check()
  await expect(total).toHaveText("1,236,500")
  await from.selectOption("0")
  await page.getByLabel("Include skills").uncheck()
  await page.getByLabel("All available nodes + passive").uncheck()
  await expect(total).toHaveText("1,853,140")
  await page.locator(".sp-plan .sp-flex select").last().selectOption("1")
  await expect(total).toHaveText("22,480")
  for (const sub of ["materials", "stats", "skills", "teams", ""]) {
    await page.goto(route + "/cinderella/" + sub)
    await expect(page.locator(".sp-box").first()).toBeVisible()
    if (sub === "skills") {
      const table = page.locator(".sp-method").first().locator(".sp-scroll")
      expect(
        await table.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      ).toBe(true)
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(360)
  }
})
