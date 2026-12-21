import { games, volumes, photo, route, allItems, type Game } from "./catalog"

export type Language = "id" | "en"
export type ShelfID = "royal" | "wright" | "justice" | "trials"
const keys: ShelfID[] = ["wright", "justice", "trials"]
const covers = ["./art/phoenix.webp", "./art/justice.webp", "./art/trials.png"]
const [persona, ace] = games

export const shelf = [
  {
    key: "royal" as ShelfID,
    g: persona,
    volume: undefined,
    cover: photo(persona),
    start: 0,
    title: persona.title,
    alias: "p5r persona 5 royale",
    desc: {
      id: "Ikuti jadwal harian buat mencapai true ending dan maksimalkan semua Social Stats, tanpa ngejar 100% achievement.",
      en: "Go day by day, max out your Social Stats, and get the true ending. No need to chase every achievement.",
    },
    brief: {
      id: "Jadwal harian, pilihan dialog, dan rute true ending.",
      en: "Plan your days, pick your replies, and get the true ending.",
    },
    count: { id: "12 bulan", en: "12 months" },
  },
  ...volumes.map((title, i) => {
    const cases = ace.chapters.filter((ch) => ch.volume === i).length
    return {
      key: keys[i],
      g: ace,
      volume: i,
      cover: covers[i],
      start: ace.chapters.findIndex((ch) => ch.volume === i),
      title: i ? title : "Phoenix Wright: Ace Attorney",
      alias:
        "phoenix wright ace attorney trilogy trilogi aa" +
        (i + 1) +
        " " +
        ["pw", "jfa", "t&t trials & tribulations"][i],
      desc: [
        {
          id: "Baru mulai jadi pengacara? Ikuti lima kasus pertama Phoenix, dari bukti di TKP sampai bantahan terakhir di sidang.",
          en: "First time in court? Follow Phoenix through his first five cases and find the evidence that trips up each witness.",
        },
        {
          id: "Mentok di Psyche-Lock? Cek siapa yang perlu ditanya, bukti yang harus ditunjukkan, dan kapan harus menekan saksi.",
          en: "Stuck on a Psyche-Lock? Find out who to talk to, what to show them, and when to press a witness.",
        },
        {
          id: "Ikuti kasus Mia dan Phoenix sampai Bridge to the Turnabout. Cek bagian kesaksian yang janggal dan bukti buat membantahnya.",
          en: "Join Mia and Phoenix for five cases. Spot the shaky parts of each story and see which piece of evidence proves it.",
        },
      ][i],
      brief: [
        {
          id: "Dari sidang pertama Phoenix sampai Rise from the Ashes.",
          en: "From Phoenix’s first trial to Rise from the Ashes.",
        },
        {
          id: "Buka Psyche-Lock dan pilih bukti yang pas di sidang.",
          en: "Break Psyche-Locks and catch witnesses in a lie.",
        },
        {
          id: "Ikuti jejak Mia dan Phoenix sampai kasus terakhir.",
          en: "Follow Mia and Phoenix all the way to the final case.",
        },
      ][i],
      count: { id: cases + " kasus", en: cases + " cases" },
    }
  }),
]
export type Edition = (typeof shelf)[number]
export const editionAt = (g: Game, c: number) =>
  shelf.find((e) => e.g.id === g.id && e.volume === g.chapters[c]?.volume) ??
  shelf[0]
export const entriesFor = (e: Edition) =>
  allItems(e.g).filter(({ c }) => e.g.chapters[c].volume === e.volume)
export const firstPage = (e: Edition) => route(e.g, e.start)
export function matchesGame(e: Edition, q: string) {
  return (e.title + " " + e.alias + " " + e.g.genre)
    .toLowerCase()
    .includes(q.toLowerCase().trim())
}
