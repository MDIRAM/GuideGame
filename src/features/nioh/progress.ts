import missions from "./nioh.json"
type Marks = Record<string, string>
export const baseSize = 19
export const route = (i: number) => "#/nioh/" + (i + 1)
export function lastMission(m: Marks, kind?: "base" | "dlc") {
  const link = kind ? m["nioh:last:" + kind] : m["nioh:last"]
  const valid = missions.findIndex((_, i) => route(i) === link)
  if (valid >= 0 && (!kind || (kind === "base") === valid < baseSize))
    return link
  return route(kind === "dlc" ? baseSize : 0)
}
export const key = (i: number, k: number) => "nioh:" + i + ":" + k
export function cleared(m: Marks, i: number) {
  const steps = missions[i].steps
  return !!m[key(i, steps.length)] && steps.every((_, k) => m[key(i, k)])
}
export const baseProgress = (m: Marks) =>
  missions.slice(0, baseSize).filter((_, i) => cleared(m, i)).length

export const regions = [
  "London",
  "Kyushu",
  "Chugoku",
  "Kinki",
  "Tokai",
  "Sekigahara",
  "Omi",
  "London",
  "Tohoku",
  "Osaka · Winter",
  "Osaka · Summer",
]
export const zone = [
  0, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 8, 8, 8, 9, 9, 10,
  10, 10,
]
export const packs = ["Dragon of the North", "Defiant Honor", "Bloodshed’s End"]
