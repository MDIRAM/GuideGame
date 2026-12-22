import { test, expect } from "@playwright/test"
import { readFileSync } from "node:fs"

test("Semua tanggal tercakup, kasus berurutan, isi lengkap", () => {
  const raw = (file: string) =>
    readFileSync("src/data/" + file + ".txt", "utf8").trim()
  const months = raw("royal").split(/^#/m).slice(1)
  expect(months).toHaveLength(12)
  for (const [index, group] of months.entries()) {
    let day = index === 0 ? 9 : 1
    for (const line of group.trim().split(/\r?\n/).slice(1)) {
      const [date, pm] = line.split("|")
      expect(pm.length).toBeGreaterThan(4)
      const [n, m = n] = date.split("-").map(Number)
      expect(n).toBe(day)
      day = m + 1
    }
    expect(day - 1).toBe(
      [30, 31, 30, 31, 31, 30, 31, 30, 31, 31, 28, 20][index],
    )
  }
  const cases = ["wright", "justice", "trials"].flatMap((id) =>
    raw(id).split(/^#/m).slice(1),
  )
  expect(cases).toHaveLength(14)
  cases.forEach((ep, k) => {
    expect(ep.match(/^@/gm)).toHaveLength(
      [1, 4, 6, 6, 6, 2, 4, 4, 4, 2, 4, 4, 2, 6][k],
    )
    for (const line of ep
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .filter((x) => !x.startsWith("@"))) {
      expect(line.split("|").filter(Boolean).length).toBeGreaterThanOrEqual(4)
      for (const col of line.split("|"))
        expect(col.split("*").length % 2).toBe(1)
    }
  })
  for (const f of [
    "royal",
    "wright",
    "justice",
    "trials",
    "extra",
    "contacts",
    "strength",
    "builds",
  ])
    expect(
      raw(f)
        .split(/\r?\n/)
        .filter((l) => l.split("*").length % 2 === 0),
    ).toEqual([])
})

test("Halaman depan, genre, tampilan, bookmark, tema", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator(".game-card")).toHaveCount(4)
  await page.getByLabel("Panduan berikutnya").click()
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Phoenix Wright",
  )
  await page.locator(".hero .save").click()
  await page.getByLabel("Filter genre").selectOption("JRPG")
  await expect(page.locator(".game-card")).toHaveCount(1)
  await page.getByLabel("Tampilan Daftar").click()
  await page.getByLabel("Tema terang").click()
  await page.getByRole("link", { name: /Tersimpan/ }).click()
  await page.reload()
  await expect(page.locator(".as-list .game-card")).toHaveCount(1)
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light")
  await expect(page.locator(".game-card h3")).toContainText("Phoenix")
  await page.locator(".game-card .save").click()
  await expect(page.locator(".empty")).toBeVisible()
})
test("Progres dan rank tersimpan, lalu bisa direset", async ({ page }) => {
  await page.goto("/")
  await page.locator(".hero a").click()
  await page.locator(".tick").first().click()
  await page.reload()
  await expect(page.locator(".tick").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.locator(".tracker summary").click()
  await page.getByLabel("Guts rank 4").click()
  await page.reload()
  await page.locator(".tracker summary").click()
  await expect(page.getByLabel("Guts rank 4")).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await page.getByRole("link", { name: "Beranda" }).click()
  await page.locator(".hero a").click()
  await expect(page.locator(".target h3")).toHaveText("11 April")
  await page.locator(".reseter").click()
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset progres" })
    .click()
  await expect(page.locator(".done")).toHaveCount(0)
})
test("Pencarian tanggal, saksi, ringkasan dan petunjuk bertahap", async ({
  page,
}) => {
  await page.goto("/")
  await expect(page.getByLabel("Cari panduan")).toBeVisible()
  for (const [term, text] of [
    ["17 November", "17 November"],
    ["Sahwit", "Frank Sahwit"],
    ["1 Oktober", "1 Oktober"],
  ]) {
    await page.keyboard.press("/")
    const box = page.locator("dialog input")
    await box.fill(term, { timeout: 3500 })
    await box.press("Enter")
    await expect(page.locator(".target h3")).toContainText(text)
    if (term === "Sahwit") {
      await expect(page.locator(".target .parts")).toHaveCount(0)
      await page.locator(".target .reveal").click()
      await expect(page.locator(".target .parts")).toContainText("Autopsy")
      await page.getByRole("switch").click()
      await expect(page.locator(".reveal")).toHaveCount(0)
    }
  }
  await page.locator(".target .dungeon summary").click()
  await expect(page.locator(".target .route-list")).toContainText("Baton Pass")
  await page.locator(".sources").click()
  await expect(page.locator("dialog a")).toHaveCount(21)
  await page.keyboard.press("Escape")
  await expect(page.locator("dialog[open]")).toHaveCount(0)
})
test("Semua kasus dan seluruh bulan dapat dibuka di HP", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  for (const [id, max] of [
    ["royal", 12],
    ["wright", 14],
  ] as const) {
    for (let i = 0; i < max; i++) {
      await page.goto("/#/" + id + "/" + i)
      await page.waitForFunction(
        ([name, i]) =>
          location.hash === "#/" + name + "/" + i &&
          document.querySelector(".reader." + name) &&
          (document.querySelector(".mobile-jump select") as HTMLSelectElement)
            ?.value ===
            (name === "wright" || Number(i) < 12 ? location.hash : ""),
        [id, i],
      )
      await expect(page.locator(".entry").first()).toBeVisible()
      expect(
        await page.evaluate(() => document.body.scrollWidth),
      ).toBeLessThanOrEqual(375)
    }
  }
  await page.goto("/#/wright/4")
  await page
    .getByLabel("Pilih tahap")
    .selectOption({ label: "Hari 4 · Sidang" })
  await expect(page.locator(".target h3")).toContainText("Ema")
  await page.locator(".target .reveal").click()
  await expect(page.locator(".target .parts")).toContainText("Evidence List")
})
test("Tidak ada overflow horizontal atau gambar gagal pada empat banner", async ({
  page,
}) => {
  await page.goto("/")
  for (const width of [
    320, 360, 390, 430, 600, 720, 721, 768, 820, 899, 901, 980, 1024, 1101,
    1280, 1366, 1440, 1920,
  ]) {
    await page.setViewportSize({ width, height: 850 })
    for (let i = 0; i < 4; i++) {
      await page.getByLabel("Panduan berikutnya").click()
      const result = await page.evaluate(async () => {
        await Promise.all([...document.images].map((el) => {
          el.loading = "eager"
          return el.decode()
        }))
        const inside = (selector: string) =>
          document.querySelector(selector)!.getBoundingClientRect()
        return [
          document.body.scrollWidth,
          Math.round(inside(".actions").bottom - inside(".dots").top),
        ]
      })
      expect(result[0], "width " + width).toBeLessThanOrEqual(width)
      expect(result[1], "controls " + width).toBeLessThanOrEqual(0)
    }
  }
})
test("Tiga game, langkah sidang, dan pindah kasus", async ({ page }) => {
  await page.goto("/#/wright/0")
  await page.getByLabel("Game 2 · Justice for All").click()
  await expect(page.locator(".ch-head h2")).toHaveText("The Lost Turnabout")
  await page
    .getByLabel("Pilih lokasi atau kesaksian")
    .selectOption({ index: 2 })
  await page.locator(".target .reveal").click()
  await expect(page.locator(".target .instructions")).toContainText(
    "Maggey Byrde",
  )
  await page.getByLabel("Game 3 · Trials and Tribulations").click()
  await page.getByRole("switch").click()
  await expect(page.locator(".instructions").first()).toContainText(
    "Electrocution",
  )
  await page.locator(".sidebox a").last().click()
  await expect(page.locator(".ch-head h2")).toHaveText(
    "Bridge to the Turnabout",
  )
})
test("Confidant, dialog, romansa, peta dan Strength", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto("/#/royal/0")
  const jump = async (label: string) => {
    await page.getByLabel("Lompat ke tanggal").selectOption({ label })
    await expect(page.locator(".target h3")).toHaveText(label)
  }
  await jump("30 April")
  const order = page.locator(".target .order b")
  await expect(order).toHaveText(["1", "1", "1"])
  await page.locator(".target .advice select").selectOption("4")
  await expect(order).toHaveText(["2", "1"])
  await page.goto("/#/royal/4")
  await jump("19 Agustus")
  await expect(page.locator(".target .branch")).toContainText("Romantis")
  await expect(page.locator(".target .branch")).toContainText("Tetap teman")
  await page.goto("/#/royal/1")
  await jump("20 Mei")
  await page.locator(".target .fusion .result .portrait").click()
  await expect(page.locator("dialog[open]")).toContainText("Jack Frost")
  await page.keyboard.press("Escape")
  await page.locator(".target .dungeon summary").click()
  await page.locator(".target .map-preview").click()
  await page.locator("dialog[open]").getByLabel("Peta berikutnya").click()
  await expect(page.locator("dialog[open] .pan img")).toHaveAttribute(
    "src",
    /madarame1.png/,
  )
  await page.getByRole("button", { name: "Perbesar", exact: true }).click()
  await page.keyboard.press("Escape")
  await page.getByRole("link", { name: "Build Persona" }).click()
  await page.locator(".build .expand").last().click()
  await expect(page.locator(".build .parts")).toContainText("Hassou Tobi")
})
test("Semua ilustrasi lokal berhasil dimuat", async ({ page }) => {
  const paths = [
    ...readFileSync("src/features/reader/assets.ts", "utf8").matchAll(
      /\.\/art\/[\w-]+\.(?:jpg|png|webp)/g,
    ),
  ].map((m) => m[0])
  expect(paths.length).toBeGreaterThan(165)
  await page.goto("/")
  const bad = await page.evaluate(async (urls) => {
    let missing: string[] = []
    await Promise.all(
      urls.map(async (src) => {
        const i = new Image()
        i.src = src
        try {
          await i.decode()
        } catch {
          missing.push(src)
        }
      }),
    )
    return missing
  }, paths)
  expect(bad).toEqual([])
})
test("Semua slot kalender, daftar misi, peta dan tanggal alternatif", async ({
  page,
}) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto("/#/royal/0")
  let total = 0,
    branches = 0,
    tasks = 0
  for (let i = 0; i < 12; i++) {
    await page.goto("/#/royal/" + i)
    await expect(page.getByLabel("Pilih bulan")).toHaveValue("#/royal/" + i)
    const entries = await page.locator(".entry").count()
    total += entries
    branches += await page.locator(".entry .branch").count()
    tasks += await page.locator(".entry .fusion").count()
    await expect(page.locator(".slot0")).toHaveCount(entries)
    await expect(page.locator(".slot1")).toHaveCount(entries)
    const issue = await page.evaluate(() => {
      for (const d of document.querySelectorAll("details")) d.open = true
      return [
        document.body.scrollWidth,
        document.querySelectorAll("img:not([src])").length,
        Array.from(document.querySelectorAll(".map-nav option")).filter((o) =>
          o.textContent?.endsWith("· "),
        ).length,
      ]
    })
    expect(issue).toEqual([320, 0, 0])
  }
  expect(total).toBe(269)
  expect(branches).toBe(10)
  expect(tasks).toBe(10)
  expect(errors).toEqual([])
})
test("Empat kartu, ganti bahasa, dan lanjut per game", async ({ page }) => {
  await page.goto("/")
  const cards = page.locator(".game-card")
  await expect(cards.locator("h3")).toHaveText([
    "Persona 5 Royal",
    "Phoenix Wright: Ace Attorney",
    "Justice for All",
    "Trials and Tribulations",
  ])
  const links = ["#/royal/0", "#/wright/0", "#/wright/5", "#/wright/9"]
  for (const [i, url] of links.entries())
    await expect(cards.nth(i).locator("a")).toHaveAttribute("href", url)
  await page.getByRole("button", { name: "English", exact: true }).click()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await expect(page.locator(".hero p")).toContainText("Go day by day")
  await expect(page.locator(".collection h2")).toHaveText("Game guides")
  await cards.nth(2).locator(".save").click()
  await cards.nth(2).locator("a").click()
  await expect(page.locator(".reader h1")).toHaveText("Justice for All")
  await expect(page.locator(".ch-head h2")).toHaveText("The Lost Turnabout")
  await page.locator(".tick").first().click()
  await page.getByRole("link", { name: "Home" }).click()
  await expect(cards.nth(2).locator("a")).toHaveAttribute(
    "href",
    "#/wright/5/1",
  )
  await cards.nth(3).locator("a").click()
  await expect(page.locator(".ch-head h2")).toHaveText("Turnabout Memories")
  await page.locator(".tick").first().click()
  await page.getByRole("link", { name: /Saved/ }).click()
  await page.reload()
  await expect(cards).toHaveCount(1)
  await expect(cards.locator("a")).toHaveAttribute("href", "#/wright/5/1")
  await page.getByRole("link", { name: "Guides", exact: true }).click()
  await page.getByLabel("Search games").fill("AA3")
  await expect(cards).toHaveCount(1)
  await expect(cards.locator("a")).toHaveAttribute("href", "#/wright/9/1")
  await page.getByLabel("Search guides").click()
  await expect(page.locator(".results a")).toHaveCount(4)
  await page.locator("dialog input").fill("jfa")
  await page.locator("dialog input").press("Enter")
  await expect(page.locator(".reader h1")).toHaveText("Justice for All")
  await page.getByLabel("Bahasa Indonesia").click()
  await page.getByRole("link", { name: "Beranda" }).click()
  await expect(page.locator(".collection h2")).toHaveText("Koleksi Panduan")
})
test("Bookmark trilogi lama tetap bisa dipakai", async ({ page }) => {
  await page.goto("/")
  await page.evaluate(() =>
    localStorage.setItem(
      "guiding-id.v1",
      JSON.stringify({
        saved: ["wright"],
        last: { wright: "#/wright/13/1" },
        done: ["wright-13-0"],
      }),
    ),
  )
  await page.reload()
  await page.getByRole("link", { name: /Tersimpan/ }).click()
  await expect(page.locator(".game-card")).toHaveCount(3)
  await expect(page.locator(".game-card a").last()).toHaveAttribute(
    "href",
    "#/wright/13/1",
  )
  await expect(page.locator(".game-card a").first()).toHaveAttribute(
    "href",
    "#/wright/0",
  )
})

test("ID dan EN memakai urutan tanggal, rank, resep dan kesaksian yang sama", () => {
  const rows = (name: string) =>
    readFileSync("src/data/" + name + ".txt", "utf8")
      .trim()
      .split(/\r?\n/)
  for (const file of [
    "royal",
    "contacts",
    "extra",
    "strength",
    "builds",
    "wright",
    "justice",
    "trials",
  ]) {
    const shape = (line: string) => {
      const fields = line.split("|")
      const base = fields.map((f) => [
        Boolean(f),
        f.startsWith("!"),
        f.split("*").length % 2,
      ])
      const refs =
        file === "contacts"
          ? fields.slice(0, 2)
          : file === "strength"
            ? fields.slice(0, 5)
            : line.startsWith("#")
              ? fields.length === 1
                ? line
                : "#"
              : line.startsWith("@")
                ? line.match(/\d+/)?.[0]
                : file === "royal"
                  ? [fields[0], fields[4], fields[5]]
                  : file === "builds"
                    ? fields[0]
                    : line.match(/#\d+/g)
      return [base, refs]
    }
    const en = rows("en/" + file)
    expect(en.map(shape), file).toEqual(rows(file).map(shape))
    expect(en.join("\n")).not.toMatch(
      /\b(untuk|kemudian|bukti|tunjukkan|pilih|temui|setelah|saat|dengan|sebelum|kamu|jawaban|lalu|sidang|malam|siang|hari)\b/i,
    )
  }
})

test("EN menampilkan semua kasus, petunjuk dan jawaban tanpa kehilangan progres", async ({
  page,
}) => {
  await page.goto("/#/wright/5/0")
  await page.locator(".reveal").first().click()
  await page.locator(".tick").first().click()
  await page.getByLabel("English", { exact: true }).click()
  await expect(page.locator("#step-0 .instructions")).toContainText(
    "Say you’re ready",
  )
  await expect(page.locator("#step-0 .tick")).toHaveAttribute(
    "aria-pressed",
    "true",
  )
  await expect(page.locator("#step-1 .hint")).toContainText(
    "Check the spelling",
  )
  await page.getByRole("switch").click()
  let count = 0
  for (let i = 0; i < 14; i++) {
    await page.goto("/#/wright/" + i)
    await expect(page.locator(".sidebox a.chosen")).toHaveAttribute(
      "href",
      "#/wright/" + i,
    )
    const data = page.locator(".entry .instructions")
    await expect(data.first()).toBeVisible()
    count += await data.count()
    await expect(page.locator(".phase").first()).toContainText("Day 1")
  }
  expect(count).toBe(294)
  await expect(page.locator(".instructions").last()).toContainText(
    "finish the trilogy",
  )
  const anchor = page.locator("#step-12")
  await anchor.evaluate((el) => el.scrollIntoView())
  const y = async () => Math.round((await anchor.boundingBox())!.y)
  const before = await y()
  await page.getByLabel("Bahasa Indonesia").click()
  expect(Math.abs((await y()) - before)).toBeLessThan(3)
  await expect(page.locator(".instructions").last()).toContainText(
    "menutup trilogi",
  )
})

test("Kalender, rank pilihan, Palace, pencarian dan build mengikuti EN", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto("/#/royal/0")
  await page.locator(".directory summary").click()
  await page.locator(".directory > select").selectOption("Ann")
  await page.locator(".directory .advice select").selectOption("9")
  await page.getByLabel("English", { exact: true }).click()
  await expect(page.locator(".directory .branch")).toContainText("Stay friends")
  await expect(page.locator(".directory .branch")).toContainText("You have me.")
  await expect(page.locator(".directory .advice select")).toHaveValue("9")
  await page.reload()
  await expect(page.locator(".entry").first()).toContainText("Clean the attic")
  await expect(page.locator(".entry").last()).toContainText("calm Ryuji down")
  let total = 0
  for (let i = 0; i < 12; i++) {
    await page.goto("/#/royal/" + i)
    await expect(page.locator(".sidebox a.chosen")).toHaveAttribute(
      "href",
      "#/royal/" + i,
    )
    const days = page.locator(".entry")
    total += await days.count()
    expect(await page.locator(".entry .slot").count()).toBe(
      2 * (await days.count()),
    )
    expect(await page.locator(".reading").textContent()).not.toMatch(
      /\b(Bebas|Temui|Peta|TTS|Tutup|Caranya|Gunakan|Kelas|Ujian|Januari|Mei|Oktober|Desember|semua|Ikuti|Bawa|dengan|Alternatif|Romantis|untuk)\b/i,
    )
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375)
  }
  expect(total).toBe(269)
  await page.getByLabel("Search guides").click()
  await page.locator("dialog input").fill("protect your friends")
  await page.locator(".results a").first().click()
  await expect(page.locator(".target .goal")).toContainText(
    "Required · Interrogation",
  )
  await page.goto("/#/royal/1")
  const task = page.locator(".entry").filter({ hasText: "Strength 0 → 1" })
  await expect(task).toContainText("Recruit Silky and Berith")
  await task.locator(".dungeon summary").click()
  await expect(task.locator(".route-list")).toContainText(
    "red flowering branch",
  )
  await expect(task.locator(".map-nav select option").first()).toContainText(
    "Museum front",
  )
  await page.goto("/#/royal/build/0")
  await expect(page.locator(".target")).toContainText("Early healer")
  await expect(page.locator(".target")).toContainText("Key skills")
})
