import { useRef, useState } from "react"
import { ZoomIn, X } from "lucide-react"
import places from "./places.json"
import { useGuide } from "../../catalog"
import "./places.css"

// One array per investigation phase. Keep the indices shared by both translations.
const routes: Record<number, Record<number, string>> = {
  1: { 0: "8 9 8/10/7/11 12/10 11", 11: "10 12 11/10 13/12 7/13" },
  2: {
    0: "10 14/15/17 16/19 14",
    9: "10 18 14/20 17/22 16 19/7 14 16/16",
    20: "10 14 17/16 14",
  },
  3: {
    0: "10 23/27/29 23/12 10",
    8: "10 27 29 23/29 24 25/27 26/26 29 30",
    16: "26/10 12 30",
  },
  4: {
    0: "7 10 32 33/34/35/32",
    9: "32 33/38 10/29/38 36/37/36 37/36",
    23: "10 35 39/34 29/39 40/40/10",
  },
  6: {
    0: "41 42/43 45/44 45/10 7/44 43/42 45/45",
    12: "41 43/44 10 45/45/41 46/45/10",
  },
  7: {
    0: "7 10/47 50/48 52/51 10/10/50 51/49 53",
    14: "10 48 51/10 50/49 52 49/51/53",
  },
  8: {
    0: "54 56 55/56 55/10/55 56 57/58 59/54 55/56/29/57/62",
    19: "7 46/62 61/60 55/7 58/54 29 10/10/60 61 62/10",
  },
  10: { 0: "7 64/64/65 66/10 68/67/68", 10: "7 68 69/69 70/70/65 10 65/65" },
  11: {
    0: "10 71/71 74/71 73/74 10/74/71",
    12: "7 71/76 73/75/74 10 29/76/75",
  },
  13: {
    0: "77 78/86 85 80 78/10 81/78 79/10/82",
    14: "80 85/83/78/85 82 78/79 83/85/82",
  },
}
export function routeImages(c: number, i: number) {
  for (const [start, row] of Object.entries(routes[c] || {})) {
    const ids = row.split("/")[i - Number(start)]
    if (ids) return ids.split(" ").map(Number)
  }
  return []
}
export function Places({
  ids,
  anonymous = false,
}: {
  ids: number[]
  anonymous?: boolean
}) {
  const { en } = useGuide()
  const [index, select] = useState(0)
  const modal = useRef<HTMLDialogElement>(null)
  const returnTrip = ids.length > 2 && ids[0] === ids.at(-1)
  const entries = (returnTrip ? ids.slice(0, -1) : ids)
    .map((id) => places[String(id) as keyof typeof places])
    .filter(Boolean)
  if (!entries.length) return null
  const name = (i: number) =>
    anonymous
      ? "????"
      : ids[i] === 8
        ? en
          ? "Fey & Co. · Reception"
          : "Fey & Co. · Resepsionis"
        : ids[i] === 9
          ? en
            ? "Mia’s Office"
            : "Ruang Mia"
          : (entries[i] || entries[0])[0]
  const active = entries[index] || entries[0]
  return (
    <div className="places">
      <div className="place-list">
        {entries.map(([, src], i) => (
          <button
            type="button"
            key={i}
            onClick={() => {
              select(i)
              modal.current?.showModal()
            }}
            aria-label={(en ? "Enlarge " : "Perbesar ") + name(i)}
          >
            <span className="shot">
              <img loading="lazy" src={src} alt={name(i)} />
              <ZoomIn size={16} />
            </span>
            <span>
              {entries.length > 1 && <b>{i + 1} · </b>}
              {name(i)}
            </span>
          </button>
        ))}
      </div>
      {returnTrip && (
        <p className="return-trip">
          ↩ {en ? "Go back to " : "Kembali ke "}
          {name(0)}
        </p>
      )}
      <dialog
        ref={modal}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close()
        }}
        aria-label={en ? "Location preview" : "Pratinjau lokasi"}
      >
        <div>
          <strong>{name(index)}</strong>
          <button
            type="button"
            aria-label={en ? "Close" : "Tutup"}
            onClick={() => modal.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <img alt={name(index)} src={active[1]} loading="lazy" />
        <div>
          <button disabled={!index} onClick={() => select(index - 1)}>
            ← {en ? "Back" : "Sebelumnya"}
          </button>
          <span>
            {index + 1} / {entries.length}
          </span>
          <button
            disabled={index === entries.length - 1}
            onClick={() => select(index + 1)}
          >
            {en ? "Next" : "Lanjut"} →
          </button>
        </div>
      </dialog>
    </div>
  )
}
