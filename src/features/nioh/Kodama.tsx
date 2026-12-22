import { useState } from "react"
import { Leaf, Play, ArrowUpRight } from "lucide-react"
import { useMarks } from "../../guest"
import { regions, route, zone } from "./progress"
import { Shots, type Zoom } from "./Shots"
import side from "./side.json"
import missions from "./nioh.json"

const video = [
  "",
  "MCRvPanv07E",
  "poyVlPJN5XM",
  "OF5z11Ng55s",
  "luExEFWvYIw",
  "IAOnqd7ik6Q",
  "fWyZnxdabtw",
]

function TimeLinks({ group, times }: { group: number; times: number[] }) {
  const { en } = useMarks()
  if (!times.length) return null
  return (
    <div className="nio-clips">
      <p>
        {en
          ? "Jump to a Kodama in the PowerPyx video. Each time opens YouTube."
          : "Pilih menit di video PowerPyx untuk lihat jalur ke tiap Kodama di YouTube."}
      </p>
      <div>
        {times.map((s) => (
          <a
            key={s}
            href={
              "https://www.youtube.com/watch?v=" +
              video[group] +
              "&t=" +
              s +
              "s"
            }
            target="_blank"
            rel="noreferrer"
          >
            <Play />
            {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
          </a>
        ))}
      </div>
    </div>
  )
}

type Source = "story" | "side"
const places = [
  ...missions.map((v, i) => ({
    source: "story" as const,
    i,
    group: zone[i],
    info: v,
    href: route(i),
  })),
  ...side.map((v, i) => ({
    source: "side" as const,
    i,
    group: v.group,
    info: v,
    href: "#/nioh/side/" + (i + 1),
  })),
]
  .filter((x) => x.info.spots.length)
  .sort((a, b) => a.group - b.group)
type Place = (typeof places)[number]
// Keep the existing story keys. Side missions have their own numbering.
const spotKey = (source: Source, i: number, k: number) =>
  (source === "story" ? "nioh:spot:" : "nioh:subspot:") + i + ":" + k
function stats(list: Place[], marks: Record<string, string>) {
  let total = 0,
    found = 0
  for (const { info, source, i } of list) {
    total += info.spots.length
    found += info.spots.filter((_, k) => marks[spotKey(source, i, k)]).length
  }
  return { total, found }
}
const arealist = Array.from(new Set(places.map((p) => p.group)))

export function Finder({
  i,
  zoom,
  source = "story",
  overview = false,
}: {
  i: number
  zoom: Zoom
  source?: Source
  overview?: boolean
}) {
  const { m, mark, en } = useMarks()
  const place = places.find((p) => p.i === i && p.source === source)
  if (!place) return null
  const { info, group, href } = place
  const { found, total } = stats([place], m)
  return (
    <details
      className={
        "nio-kodama" + (source === "story" || overview ? " sp-box" : "")
      }
    >
      <summary>
        <Leaf />
        {overview ? (
          <div>
            <small>
              {regions[group]} ·{" "}
              {source === "side"
                ? en
                  ? "Side"
                  : "Sampingan"
                : en
                  ? "Story"
                  : "Cerita"}
            </small>
            {info.title}
          </div>
        ) : (
          "Kodama"
        )}
        <span>
          {found} / {total}
        </span>
      </summary>
      <p>
        {en
          ? "Check off each one you find. Every five within a region add a free elixir at its shrines."
          : "Centang yang sudah ketemu. Tiap lima Kodama di satu region menambah satu Elixir gratis saat lu berdoa di sana."}
      </p>
      <div className="nio-spirits">
        {info.spots.map((spot, k) => {
          const id = spotKey(source, i, k)
          return (
            <div key={id}>
              {spot.pic && (
                <Shots pics={[spot.pic]} label={spot.label[+en]} zoom={zoom} />
              )}
              <label>
                <input
                  type="checkbox"
                  checked={!!m[id]}
                  onChange={() => mark(id, m[id] ? "" : "1")}
                />
                <span>
                  {k + 1}. {spot.label[+en]}
                </span>
              </label>
            </div>
          )
        })}
      </div>
      <TimeLinks group={group} times={info.times} />
      <p className="sp-caption">
        {en
          ? "The video may take a different route. Match landmarks instead of numbers."
          : "Urutan video bisa beda. Cocokkan patokan di game dengan petunjuk di atas."}
      </p>
      <div className="nio-indexlinks">
        {overview ? (
          <a href={href}>
            {en ? "Open walkthrough" : "Buka walkthrough"} <ArrowUpRight />
          </a>
        ) : (
          <a href="#/nioh/kodama">
            {en ? "All regions" : "Semua region"} · 150 Kodama <ArrowUpRight />
          </a>
        )}
        {source === "side" && overview && (
          <a href={side[i].url} target="_blank" rel="noreferrer">
            Samurai Gamers ↗
          </a>
        )}
      </div>
    </details>
  )
}

export function Kodama({ zoom }: { zoom: Zoom }) {
  const { m, en } = useMarks()
  const [area, select] = useState(0)
  const [todo, filter] = useState(false)
  const { total, found } = stats(places, m)
  const visible = places.filter(
    (p) =>
      (!area || area === p.group) &&
      (!todo || stats([p], m).found < p.info.spots.length),
  )
  return (
    <>
      <div className="sp-heading">
        <h2>
          Kodama{" "}
          <span>
            {found} / {total}
          </span>
        </h2>
        <button
          className="sp-toggle"
          aria-pressed={todo}
          onClick={() => filter(!todo)}
        >
          {en ? "Unfinished" : "Belum selesai"}
        </button>
      </div>
      <p>
        {en
          ? "Base game only. Pick a region to narrow it down, or tap it again to see all six. These checkboxes stay in sync with the walkthrough."
          : "Khusus game dasar. Pilih region untuk menyaring misi, tekan lagi untuk melihat semuanya. Centang di sini ikut tersimpan di walkthrough."}
      </p>
      <div className="nio-regions">
        {arealist.map((n) => {
          const r = stats(
            places.filter((p) => p.group === n),
            m,
          )
          return (
            <button
              key={n}
              className="sp-box"
              aria-pressed={n === area}
              onClick={() => select(area === n ? 0 : n)}
            >
              <strong>{regions[n]}</strong>
              <span>
                {r.found} / {r.total}
              </span>
              <progress max={r.total} value={r.found} aria-label={regions[n]} />
            </button>
          )
        })}
      </div>
      <div className="sp-stack nio-index">
        {visible.map((x) => (
          <Finder key={x.href} source={x.source} i={x.i} zoom={zoom} overview />
        ))}
        {!visible.length && (
          <p>
            {en
              ? "All found here. Clear the filter to see completed missions."
              : "Semuanya sudah ketemu di sini. Matikan filter untuk melihat lagi misi yang selesai."}
          </p>
        )}
      </div>
    </>
  )
}
