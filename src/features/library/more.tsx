import { lastMission, baseProgress, baseSize } from "../nioh/progress"
import { useState } from "react"
import { useGuide, metadata } from "../../catalog"
import { fresh, useStore, useMarks, type Run } from "../../guest"
import { shelf, entriesFor } from "../../library"
import covers from "./picks.json"
import { Journey, resume } from "../reader/journey"

const picture = (key: string, en: boolean) =>
  metadata(key, en).cover || covers[key as keyof typeof covers]
const slots = ["Playthrough 1", "Playthrough 2", "New Game+"]
function parseRun(text: string): Run {
  const r = JSON.parse(text)
  const dict = (x: unknown) => x && typeof x === "object" && !Array.isArray(x)
  if (
    r?.format !== "guiding-run-1" ||
    !Array.isArray(r.done) ||
    !r.done.every((s: unknown) => typeof s === "string") ||
    !dict(r.ranks) ||
    !dict(r.last) ||
    !dict(r.marks) ||
    !Object.values(r.marks).every((v) => typeof v === "string") ||
    !Object.values(r.ranks).every(
      (v) => typeof v === "number" && v >= 1 && v <= 5,
    ) ||
    !Object.values(r.last).every(
      (v) =>
        typeof v === "string" && /^#\/(royal|wright)\/\d+(\/\d+)?$/.test(v),
    )
  )
    throw Error()
  return { done: r.done, ranks: r.ranks, last: r.last, marks: r.marks }
}
export function GuestPanel() {
  const { data, set, toast } = useStore(),
    { en, m, mark } = useMarks(),
    { extras } = useGuide()
  const { done, last, ranks, marks, slot, runs } = data
  const snapshot = { done, last, ranks, marks }
  const books = [
    ...shelf.map((e) => ({
      id: e.key,
      title: metadata(e.key, en).title || e.title,
      href: last[e.key] || "#/" + e.g.id + "/" + e.start,
      count: entriesFor(e).filter((v) => done.includes(v.key)).length,
      size: entriesFor(e).length,
      started: !!last[e.key],
    })),
    {
      id: "nioh",
      title: "Nioh",
      href: lastMission(m),
      count: baseProgress(m),
      size: baseSize,
      started: !!m["nioh:last"],
    },
    ...extras.map((e) => ({
      id: e.key,
      title: metadata(e.key, en).title || e.title,
      href: resume(e, m),
      count: e.steps.filter((_, i) => m[e.key + ":" + i]).length,
      size: e.steps.length,
      started: !!m[e.key + ":seen"],
    })),
  ]
  const [bucket, filter] = useState("")
  const states = en
    ? ["Backlog", "Playing", "Completed"]
    : ["Mau dimainkan", "Lagi main", "Tamat"]
  const status = (b: (typeof books)[number]) =>
    m["state:" + b.id] ||
    String(b.count === b.size ? 2 : b.count || b.started ? 1 : 0)
  return (
    <div className="kit">
      <div className="rail">
        <select
          aria-label="Playthrough"
          value={slot}
          onChange={(e) => {
            const n = Number(e.target.value)
            set({
              ...(runs[n] || fresh()),
              slot: n,
              runs: { ...runs, [slot]: snapshot },
            })
          }}
        >
          {slots.map((s, i) => (
            <option key={s} value={i + 1}>
              {s}
            </option>
          ))}
        </select>
        {books
          .filter((b) => status(b) === "1")
          .slice(0, 3)
          .map((b) => (
            <a key={b.id} href={b.href}>
              ▶ {b.title} · {b.count}/{b.size}
            </a>
          ))}
      </div>
      <details className="tray">
        <summary>
          {en ? "My progress & backups" : "Progres & cadangan"} ·{" "}
          {books.filter((b) => status(b) === "2").length}/{books.length}
        </summary>
        <p>
          {en
            ? "This browser only. Export a run to move it to another device. Bookmarks are shared between runs on this device."
            : "Tersimpan di browser ini. Ekspor satu playthrough buat pindah perangkat. Bookmark dipakai bersama antar-slot di perangkat ini."}
        </p>
        <div className="rail">
          <button
            onClick={() => {
              const a = document.createElement("a")
              a.href = URL.createObjectURL(
                new Blob(
                  [JSON.stringify({ format: "guiding-run-1", ...snapshot })],
                  { type: "application/json" },
                ),
              )
              a.download = "Guiding-" + slot + ".json"
              a.click()
              setTimeout(() => URL.revokeObjectURL(a.href), 2000)
            }}
          >
            {en ? "Export run" : "Ekspor progres"}
          </button>
          <label>
            {en ? "Import run" : "Impor progres"}{" "}
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ""
                if (!f) return
                try {
                  if (f.size > 2000000) throw Error()
                  const run = parseRun(await f.text())
                  if (
                    confirm(
                      (en ? "Replace progress in " : "Timpa progres di ") +
                        slots[slot - 1] +
                        "?",
                    )
                  ) {
                    set(run)
                    toast(en ? "Imported" : "Berhasil diimpor")
                  }
                } catch {
                  toast(en ? "Invalid backup" : "File cadangan tidak valid")
                }
              }}
            />
          </label>
        </div>
        <select value={bucket} onChange={(e) => filter(e.target.value)}>
          <option value="">{en ? "All games" : "Semua game"}</option>
          {states.map((s, i) => (
            <option key={i} value={i}>
              {s}
            </option>
          ))}
        </select>
        {books
          .filter((b) => !bucket || status(b) === bucket)
          .map((b) => (
            <div className="rail line" key={b.id}>
              <a href={b.href}>
                {b.title} · {b.count}/{b.size}
              </a>
              <select
                aria-label={b.title + " status"}
                value={m["state:" + b.id] || ""}
                onChange={(e) => mark("state:" + b.id, e.target.value)}
              >
                <option value="">
                  Auto · {states[+status({ ...b, id: b.id + "-auto" })]}
                </option>
                {states.map((s, i) => (
                  <option key={i} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          ))}
      </details>
    </div>
  )
}
export function More({
  q,
  saved,
  genre,
}: {
  q: string
  saved: boolean
  genre: string
}) {
  const { extras, en } = useGuide(),
    { data, set } = useStore()
  const books = extras.filter(
    (b) =>
      (!genre || b.genre === genre) &&
      (!saved || data.saved.includes(b.key as any)) &&
      (metadata(b.key, en).title || b.title)
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  if (!books.length) return null
  return (
    <section className="kit newer">
      <h2>{en ? "More walkthroughs" : "Walkthrough lainnya"}</h2>
      <p>
        {en
          ? "Jump to a date, case or puzzle"
          : "Langsung ke tanggal, kasus, atau puzzle yang lagi kamu mainkan"}
      </p>
      <div className="moregrid">
        {books.map((b) => {
          const fav = data.saved.includes(b.key as any)
          return (
            <article key={b.key}>
              <a href={resume(b, data.marks)}>
                <img loading="lazy" alt="" src={picture(b.key, en)} />
                <b>{metadata(b.key, en).title || b.title}</b>
              </a>
              <div className="rail">
                <small>
                  {b.genre} · {b.steps.length} {en ? "steps" : "langkah"}
                </small>
                <button
                  aria-label={(en ? "Save " : "Simpan ") + b.title}
                  aria-pressed={fav}
                  onClick={() =>
                    set({
                      saved: fav
                        ? data.saved.filter((x) => String(x) !== b.key)
                        : [...data.saved, b.key as any],
                    })
                  }
                >
                  {fav ? "★" : "☆"}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
export function Extra({ id }: { id: string }) {
  const { en, extras } = useGuide()
  const b = extras.find((v) => v.key === id)
  if (!b) return <a href="#/">Home</a>
  return <Journey key={id + location.hash} b={b} cover={picture(id, en)} />
}
export function Feedback() {
  const { en } = useGuide()
  const [type, pick] = useState(
      location.hash.match(/royal|wright|extra|gacha|nioh/)
        ? "report"
        : "request",
    ),
    [msg, write] = useState(""),
    [status, show] = useState("")
  return (
    <details className="wrap kit tray">
      <summary>
        {en
          ? "Request a game or report a mistake"
          : "Usul game atau laporkan kesalahan"}
      </summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          show("…")
          try {
            if (location.protocol === "file:") throw Error()
            const r = await fetch("./api/guide/feedback", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({
                type,
                message: msg,
                path: location.hash || "#/",
              }),
            })
            if (!r.ok || !(await r.json()).ok) throw Error()
            write("")
            show(en ? "Sent to the editor" : "Terkirim ke editor")
          } catch {
            show(
              en
                ? "Couldn’t send. Open the web version and try again later."
                : "Belum terkirim. Coba lagi lewat versi web nanti.",
            )
          }
        }}
      >
        <p>
          {en
            ? "Only your message, category and page go to the editor. Leave out personal details."
            : "Hanya pesan, kategori dan halaman yang dikirim ke editor. Jangan cantumkan data pribadi."}
        </p>
        <select value={type} onChange={(e) => pick(e.target.value)}>
          <option value="request">{en ? "Game request" : "Usul game"}</option>
          <option value="report">{en ? "Correction" : "Koreksi"}</option>
        </select>
        <textarea
          required
          minLength={3}
          maxLength={1200}
          value={msg}
          placeholder={
            en ? "Game title or correction" : "Judul game atau koreksi"
          }
          onChange={(e) => write(e.target.value)}
        />
        <button disabled={status === "…"}>{en ? "Send" : "Kirim"}</button>{" "}
        <span role="status">{status}</span>
      </form>
    </details>
  )
}
