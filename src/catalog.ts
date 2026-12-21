import { createContext, useContext } from "react"
const files = import.meta.glob<string>("./data/**/*.txt", {
  query: "?raw",
  import: "default",
  eager: true,
})
type Changes = Record<string, Record<string, string>>
async function loadEdits(): Promise<Changes> {
  const offline = document.getElementById("local-edits")
  if (offline) return JSON.parse(offline.textContent || "{}")
  if (location.protocol === "file:") return {}
  try {
    const res = await fetch("./api/guide", {
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    })
    if (res.ok && res.headers.get("content-type")?.includes("application/json"))
      return await res.json()
  } catch {
    /* Data bawaan tetap bisa dibaca saat server admin mati. */
  }
  return {}
}
const edits = await loadEdits()
export function metadata(key: string, en: boolean) {
  const meta = edits[(en ? "en-" : "") + "book-" + key]
  const cover = meta?.v2 || ""
  return {
    title: meta?.v1,
    cover: /^\.\/art\/[\w-]+\.(jpg|png|webp)$/.test(cover) ? cover : "",
    version: meta?.v3,
    summary: meta?.v4,
  }
}
function applyEdits(name: string, raw: string) {
  return raw
    .split(/\r?\n/)
    .map((line, index) => {
      const update = edits[name + "-" + index]
      if (!update) return line
      const fields = line.split("|")
      if (fields[0] !== update.v0) return line
      for (const [key, value] of Object.entries(update))
        fields[Number(key.slice(1))] = value
      return fields.join("|")
    })
    .join("\n")
}
export type Item = {
  title: string
  hint?: string
  phase?: string
  parts: string[]
  dateKey?: string
  routeTip?: string
  meet?: string[]
  day?: number
  end?: number
}
export type Chapter = {
  name: string
  volume?: number
  subtitle: string
  intro: string
  items: Item[]
  type: "month" | "case" | "topic"
}
export type ID = "royal" | "wright"
export type Game = {
  id: ID
  title: string
  genre: string
  desc: string
  brief: string
  count: string
  kind: string
  chapters: Chapter[]
  links: string[][]
}

const chapters = (raw: string) =>
  raw
    .trim()
    .split(/^#/m)
    .filter(Boolean)
    .map((s) => s.trim().split(/\r?\n/))
export const palaceVisits: Record<string, [number, number]> = {
  "4/11": [0, 0],
  "4/12": [0, 1],
  "4/13": [0, 3],
  "4/22": [0, 4],
  "4/28": [0, 10],
  "4/29": [0, 11],
  "5/16": [1, 0],
  "5/17": [1, 0],
  "5/20": [1, 0],
  "5/21": [1, 3],
  "5/23": [1, 4],
  "5/24": [1, 10],
  "5/25": [1, 11],
  "6/20": [2, 0],
  "6/26": [2, 1],
  "6/27": [2, 9],
  "6/28": [2, 10],
  "7/24": [3, 0],
  "7/26": [3, 0],
  "7/27": [3, 12],
  "9/15": [4, 0],
  "9/29": [4, 0],
  "9/30": [4, 8],
  "10/1": [4, 9],
  "10/25": [5, 0],
  "11/14": [5, 0],
  "11/15": [5, 6],
  "11/19": [5, 9],
  "11/29": [6, 0],
  "12/5": [6, 0],
  "12/9": [6, 0],
  "12/12": [6, 0],
  "12/13": [6, 8],
  "12/14": [6, 13],
  "12/24": [7, 0],
  "1/1": [8, 0],
  "1/9": [8, 3],
  "1/11": [8, 6],
  "1/27": [8, 13],
  "1/28": [8, 13],
  "2/1": [8, 13],
  "2/3": [8, 22],
}
export const decisions: Record<string, number> = {
  "5/13": 0,
  "6/21": 1,
  "7/8": 0,
  "8/20": 5,
  "9/23": 2,
  "10/14": 0,
  "10/31": 0,
  "11/2": 3,
  "11/4": 2,
  "11/7": 0,
  "11/11": 0,
  "11/15": 3,
  "11/16": 0,
  "11/17": 0,
  "11/20": 4,
  "12/1": 5,
  "12/12": 3,
  "12/24": 6,
  "1/9": 7,
  "1/27": 8,
  "2/1": 8,
  "2/2": 8,
}
export const volumes = [
  "Ace Attorney",
  "Justice for All",
  "Trials and Tribulations",
]

function buildCatalog(en: boolean) {
  function read(name: string) {
    const file = files["./data/" + (en ? "en/" : "") + name + ".txt"]
    return applyEdits((en ? "en-" : "") + name, file)
  }
  const daily = read("royal"),
    cases = read("wright"),
    justice = read("justice"),
    trials = read("trials"),
    extra = read("extra"),
    builds = read("builds"),
    people = read("contacts"),
    strength = read("strength")
  const months: Chapter[] = chapters(daily).map(
    ([head, ...rows], monthIndex) => {
      const [name, subtitle, intro] = head.split("|")
      const items = rows.map((row) => {
        const [
          date,
          pm,
          night,
          question,
          dayMeet = "",
          nightMeet = "",
          routeTip,
        ] = row.split("|")
        const [day, end = day] = date.split("-").map(Number)
        return {
          title: date.replace("-", "–") + " " + name,
          dateKey: ((monthIndex + 3) % 12) + 1 + "/" + day,
          day,
          end,
          routeTip,
          meet: [dayMeet, nightMeet],
          parts: [pm, night || "", question || ""],
        }
      })
      return { name, subtitle, intro, items, type: "month" }
    },
  )
  const makeTopics = (data: string): Chapter[] =>
    chapters(data).map(([head, ...rows]) => {
      const [name, subtitle, intro] = head.split("|")
      return {
        name,
        subtitle,
        intro,
        type: "topic",
        items: rows.map((row) => {
          const [title, hint, ...parts] = row.split("|")
          return { title, hint, parts }
        }),
      }
    })
  const [social, ending, palace] = makeTopics(extra)
  const examples: Record<string, string> = {
    Chariot: "Agathion",
    Death: "Mandrake",
    Hierophant: "Berith",
    Lovers: "Pixie",
    Councillor: "Kushi-Mitama",
    Temperance: "Genbu",
    Faith: "Phoenix",
    Justice: "Angel",
    Emperor: "Regent",
    Priestess: "Silky",
    Fortune: "Clotho",
    Star: "Kodama",
    "Hanged Man": "Hua-Po",
    Devil: "Andras",
    Hermit: "Sudama",
    Tower: "Belphegor",
    Empress: "Yaksini",
  }
  const contacts = Object.fromEntries(
    chapters(people).map(([head, ...rows]) => {
      const [name, arcana, where, requirement] = head.split("|")
      return [
        name,
        {
          arcana,
          where,
          requirement,
          example: examples[arcana],
          answers: Object.fromEntries(
            rows.map((r) => {
              const [n, seq, cue, friend, romance] = r.split("|")
              return [n, { seq, cue, friend, romance }]
            }),
          ),
        },
      ]
    }),
  )
  const twins = strength
    .trim()
    .split(/\r?\n/)
    .map((line, i) => {
      const [when, result, level, skill, materials, method, note] =
        line.split("|")
      return {
        rank: i + 1,
        when,
        result,
        level,
        skill,
        materials: materials.split(" "),
        method,
        note,
      }
    })
  const searchDay = (item: Item) => {
    if (!item.dateKey) return ""
    const d = item.dateKey,
      t = twins.find((t) => t.when === d),
      e = ending.items[decisions[d]],
      p = palace.items[palaceVisits[d]?.[0]]
    return [
      item.routeTip,
      t
        ? (en
            ? "Strength Velvet Room twins rank "
            : "Strength Velvet Room si kembar rank ") +
          t.rank +
          " " +
          t.result.replaceAll("-", " ") +
          " " +
          t.skill +
          " " +
          t.materials.join(" ") +
          " " +
          t.note
        : "",
      e ? "true ending " + e.title + " " + e.parts.join(" ") : "",
      p ? "Palace " + p.title + " " + p.parts.join(" ") : "",
      ...(item.meet || []).flatMap((m) =>
        m.split(",").map((n) => {
          const who = n.replace(/\d/g, ""),
            rank = Number(n.slice(who.length)),
            prof = contacts[who]
          if (!prof) return ""
          return (
            who +
            " rank " +
            rank +
            " " +
            prof.arcana +
            " " +
            prof.example +
            " " +
            [
              prof.where,
              prof.requirement,
              prof.answers[rank]?.cue,
              prof.answers[rank]?.friend,
              prof.answers[rank]?.romance,
            ].join(" ")
          )
        }),
      ),
    ].join(" ")
  }
  const episodes: Chapter[] = [cases, justice, trials].flatMap((raw, volume) =>
    chapters(raw).map(([header, ...rows], i): Chapter => {
      const [original, override, intro = ""] = header.split("|")
      const name = override || original
      let phase = ""
      const items: Item[] = []
      for (const row of rows) {
        if (row.startsWith("@")) {
          phase = row.slice(1)
          continue
        }
        const [title, hint, ...parts] = row.split("|")
        items.push({ title, hint, phase, parts })
      }
      return {
        name,
        volume,
        subtitle: (en ? "Case 0" : "Kasus 0") + (i + 1),
        intro: "",
        items,
        type: "case",
      }
    }),
  )
  const games: Game[] = [
    {
      id: "royal",
      title: "Persona 5 Royal",
      genre: "JRPG",
      desc: "Raih true ending dan maksimalkan semua Social Stats lewat panduan harian, tanpa harus mengejar 100% achievement.",
      brief: "Rute harian menuju true ending dan semua Social Stats maksimal.",
      count: "12 bulan",
      kind: "Panduan harian",
      chapters: [...months, ...makeTopics(builds)],
      links: [
        [
          "Jadwal & target stat • Steam Community",
          "https://steamcommunity.com/sharedfiles/filedetails/?id=2907130546",
        ],
        [
          "Kalender & Confidant • BAI Gaming",
          "https://bai-gaming.com/guides/persona5royal/",
        ],
        [
          "Januari • Neoseeker",
          "https://www.neoseeker.com/persona-5-royal/January",
        ],
        [
          "Jawaban Maruki • VGKami",
          "https://vgkami.com/persona-5-royal-takuto-maruki-complete-confidant-guide/",
        ],
        [
          "Dialog dan hubungan • RPG Site",
          "https://www.rpgsite.net/feature/5479-persona-5-royal-confidant-guide-conversation-choices-answers-romance-options-gifts-skill-unlocks",
        ],
        [
          "Strength dan fusion • RPG Site",
          "https://www.rpgsite.net/feature/5486-persona-5-royal-strength-confidant-fusion-solutions-guide",
        ],
        [
          "Resep alternatif • aqiu384",
          "https://github.com/aqiu384/p5r-walkthrough/blob/master/src/confidants.md",
        ],
        [
          "Stat, skill dan ilustrasi Persona • AstraVoy",
          "https://astravoy.net/persona5/personas/jack-frost",
        ],
        [
          "Peta tiap lantai • Progmemo",
          "https://progmemo.com/category/games/pr5r/p5r-map/",
        ],
        [
          "Gambar Palace • Benikikyonomori",
          "https://benikikyonomori.com/p5r/palace01/",
        ],
        [
          "Build Persona • IRPGUniverse",
          "https://irpguniverse.com/games/persona-5-royal/build/",
        ],
        [
          "Teka-teki silang • Push Square",
          "https://www.pushsquare.com/guides/persona-5-royal-crossword-answers-all-crossword-puzzles-solved",
        ],
        [
          "Social Stats • GameFAQs",
          "https://gamefaqs.gamespot.com/ps4/260936-persona-5-royal/faqs/78212/social-stats",
        ],
        [
          "Kelas & ujian • Push Square",
          "https://www.pushsquare.com/guides/persona-5-royal-exam-answers-all-school-and-test-questions-answered",
        ],
        [
          "Ending • RPG Site",
          "https://www.rpgsite.net/feature/9612-persona-5-royal-endings-guide-interrogation-answers-how-to-get-the-true-ending",
        ],
        [
          "Maruki • RPG Site",
          "https://www.rpgsite.net/feature/9598-persona-5-royal-maruki-confidant-choices-guide-the-councillor",
        ],
        [
          "Akechi • RPG Site",
          "https://www.rpgsite.net/feature/9601-persona-5-royal-akechi-confidant-guide-justice-choices-unlocks",
        ],
        [
          "Bank • Pro Game Guides",
          "https://progameguides.com/persona/all-persona-5-royal-kaneshiro-palace-codes/",
        ],
        [
          "Okumura • Neoseeker",
          "https://www.neoseeker.com/persona-5-royal/Okumura%27s_Space_Station",
        ],
        [
          "Peta laboratorium • Sharbit",
          "https://jusgameguide.wordpress.com/2020/05/11/p5r-marukis-laboratory/",
        ],
        [
          "Artwork • ATLUS / SEGA di Steam",
          "https://store.steampowered.com/app/1687950/",
        ],
      ],
    },
    {
      id: "wright",
      title: "Phoenix Wright: Ace Attorney Trilogy",
      genre: "Visual Novel",
      desc: "Pecahkan 14 kasus dari tiga game. Ikuti investigasi, buka Psyche-Lock, dan temukan bukti yang tepat di setiap sidang.",
      brief:
        "Ace Attorney, Justice for All, serta Trials and Tribulations. Dari investigasi sampai putusan.",
      count: "14 kasus",
      kind: "Per kasus",
      chapters: episodes,
      links: [
        [
          "Ace Attorney • RPG Site",
          "https://www.rpgsite.net/feature/8392-phoenix-wright-ace-attorney-walkthrough-spoiler-free-guide",
        ],
        [
          "Ace Attorney • StrategyWiki",
          "https://strategywiki.org/wiki/Phoenix_Wright:_Ace_Attorney/Walkthrough",
        ],
        [
          "Justice for All • RPG Site",
          "https://www.rpgsite.net/feature/10277-phoenix-wright-justice-for-all-walkthrough-spoiler-free-ace-attorney-2-case-guide",
        ],
        [
          "Justice for All • StrategyWiki",
          "https://strategywiki.org/wiki/Phoenix_Wright:_Ace_Attorney_-_Justice_For_All/Walkthrough",
        ],
        [
          "Trials and Tribulations • RPG Site",
          "https://www.rpgsite.net/feature/11548-phoenix-wright-trials-tribulations-walkthrough-complete-spoiler-free-ace-attorney-3-guide",
        ],
        [
          "Trials and Tribulations • StrategyWiki",
          "https://strategywiki.org/wiki/Phoenix_Wright:_Ace_Attorney_-_Trials_and_Tribulations/Walkthrough",
        ],
        [
          "The First Turnabout • Neoseeker",
          "https://aceattorney.neoseeker.com/wiki/Phoenix_Wright%3A_Ace_Attorney/Walkthrough/The_First_Turnabout",
        ],
        [
          "Ace Attorney • Ace Attorney Wiki",
          "https://aceattorney.fandom.com/wiki/Phoenix_Wright%3A_Ace_Attorney",
        ],
        [
          "Justice for All • VideoGamesNewYork",
          "https://videogamesnewyork.com/phoenix-wright-ace-attorney-justice-for-all-nintendo-ds/",
        ],
        [
          "Trials and Tribulations • Shopville",
          "https://myshopville.com/products/phoenix-wright-ace-attorney-trials-and-tribulations-nintendo-ds-dsi",
        ],
        [
          "Artwork Trilogy • CAPCOM di Steam",
          "https://store.steampowered.com/app/787480/",
        ],
      ],
    },
  ]

  const extras = chapters(read("extras")).map(([head, ...lines]) => {
    const [key, title, genre, hours, url] = head.split("|")
    return {
      key,
      title,
      genre,
      hours,
      url,
      tips: lines.length,
      steps: [
        ...lines.map((l) => [
          ...l.split("|"),
          "",
          en ? "Quick tips" : "Tips singkat",
          "",
        ]),
        ...chapters(read(key)).flatMap(([group, ...rows]) =>
          rows.map((row) => {
            const [title, body, imgs = "", source = ""] = row.split("|")
            return [title, body, imgs, group, source]
          }),
        ),
      ],
    }
  })
  return {
    en,
    games,
    contacts,
    twins,
    social,
    ending,
    palace,
    searchDay,
    extras,
  }
}
export const catalogs = { id: buildCatalog(false), en: buildCatalog(true) }
export const games = catalogs.id.games
export const GuideContext = createContext(catalogs.id)
export const useGuide = () => useContext(GuideContext)
export const sections = (game: Game) =>
  game.chapters.filter((c) => c.type !== "topic")
export const route = (g: Game, c = 0, i?: number) =>
  "#/" +
  g.id +
  "/" +
  (g.id === "royal" && c === 12 ? "build" : c) +
  (i == null ? "" : "/" + i)
const art: Record<ID, [string, string]> = {
  royal: ["./art/royal.jpg", "./art/royal-wide.jpg"],
  wright: ["./art/wright.jpg", "./art/wright-wide.jpg"],
}
export const photo = (g: Game, wide = false) => art[g.id][wide ? 1 : 0]
export const itemKey = (g: Game, c: number, i: number) =>
  g.id + "-" + c + "-" + i
export const allItems = (g: Game) =>
  sections(g).flatMap((ch, c) =>
    ch.items.map((item, i) => ({ item, i, c, key: itemKey(g, c, i) })),
  )
