import { createContext, useContext } from "react"
import { games } from "./catalog"
import { shelf, editionAt, type Language, type ShelfID } from "./library"
export const fresh = () => ({
  done: [] as string[],
  last: {} as Partial<Record<ShelfID, string>>,
  ranks: {} as Record<string, number>,
  marks: {} as Record<string, string>,
})
export type Run = ReturnType<typeof fresh>
export type Data = Run & {
  slot: number
  runs: Record<number, Run>
  protect: boolean
  theme: "dark" | "light"
  lang: Language
  saved: ShelfID[]
  list: boolean
  hints: boolean
}
const defaults: Data = {
  theme: "dark",
  lang: "id",
  saved: [],
  ...fresh(),
  slot: 1,
  runs: {},
  protect: false,

  list: false,
  hints: true,
}
export const storageKey = "guiding-id.v1"
export function initial(): Data {
  try {
    const previousData = JSON.parse(localStorage.getItem(storageKey) || "{}")
    const stored: Data = { ...defaults, ...previousData }
    if (!("lang" in previousData)) {
      const previous = stored.last.wright
      if (previous) {
        const entry = editionAt(games[1], Number(previous.split("/")[2]))
        if (entry.key !== "wright") {
          stored.last[entry.key] = previous
          delete stored.last.wright
        }
      }
      if (stored.saved.includes("wright"))
        stored.saved = [
          ...new Set([...stored.saved, ...shelf.slice(1).map((e) => e.key)]),
        ]
    }
    if (stored.lang !== "en") stored.lang = "id"
    return stored
  } catch {
    return defaults
  }
}
export const percent = (n: number, total: number) =>
  n === total
    ? 100
    : n === 0
      ? 0
      : Math.min(99, Math.max(1, Math.round((n * 100) / total)))
export function toggle<T>(arr: T[], value: T) {
  return arr.includes(value) ? arr.filter((x) => x !== value) : [...arr, value]
}
export const State = createContext({
  data: defaults,
  set: (_v: Partial<Data>) => {},
  toast: (_v: string) => {},
})
export const useStore = () => useContext(State)

export function useMarks() {
  const { data, set } = useStore()
  return {
    m: data.marks,
    mark: (k: string, v: string) => set({ marks: { ...data.marks, [k]: v } }),
    en: data.lang === "en",
  }
}
