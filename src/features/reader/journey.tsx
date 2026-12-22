import { useEffect, useState } from "react"
import { metadata, useGuide } from "../../catalog"
import { useStore } from "../../guest"
import { Note } from "./tools"
import { Places } from "./places"
import "./journey.css"

type Book = ReturnType<typeof useGuide>["extras"][number]
const steam = (id: number) =>
  "https://steamcommunity.com/sharedfiles/filedetails/?id=" + id
const sources: Record<string, [string, string][]> = {
  golden: [["Social Links · Calendar", steam(2314361996)]],
  apollo: [
    ["Apollo Justice", steam(3176832154)],
    ["Dual Destinies", steam(3182727785)],
    ["Spirit of Justice", steam(3187808008)],
  ],
  great: [
    ["Adventures", steam(2572979192)],
    ["Resolve", steam(3302593582)],
  ],
  dangan: [
    ["Trigger Happy Havoc", steam(630085011)],
    ["Goodbye Despair", steam(1140178914)],
    ["Killing Harmony", steam(1148538409)],
  ],
  zero: [
    ["999", "https://www.thonky.com/nine-hours-nine-persons-nine-doors/"],
    ["VLR", "https://www.thonky.com/virtues-last-reward/endings"],
    ["ZTD", "https://www.thonky.com/zero-time-dilemma/fragment-unlock-guide"],
  ],
}
export function resume(b: Book, m: Record<string, string>) {
  const i = Number(m[b.key + ":cursor"])
  return "#/extra/" + b.key + (b.steps[i] ? "/" + i : "")
}
const keyFor = (b: Book, i: number) => b.key + ":" + i
const href = (b: Book, i: number) => "#/extra/" + b.key + "/" + i
function Tip({ id }: { id: string }) {
  const { en } = useGuide()
  if (id === "apollo" || id === "great")
    return (
      <p>
        {en
          ? "Talk through every topic at each stop. Press #3 means the third statement. Recount after testimony changes. Use the English labels to match the game."
          : "Di tiap lokasi, habiskan topik Talk. Press #3 berarti tekan pernyataan ketiga. Hitung ulang setelah kesaksian berubah. Nama bukti dan potongan dialog mengikuti menu Inggris."}
      </p>
    )
  if (id === "dangan")
    return (
      <p>
        {en
          ? "Left of → is your bullet, right is the weak point. Agree targets blue text. Numbers count guide actions, not in-game phases."
          : "Di kiri → ada peluru yang dipakai, di kanan ada kalimat target. Untuk Agree, bidik teks biru. Angka menghitung langkah panduan, bukan fase di game."}
      </p>
    )
  if (id === "zero")
    return (
      <p>
        {en
          ? "Use FLOW to revisit a fork. Open the room references for full puzzle diagrams."
          : "Gunakan FLOW untuk balik ke percabangan. Buka rujukan per ruangan kalau perlu diagram puzzle."}
      </p>
    )
  if (id === "metaphor")
    return (
      <p>
        {en
          ? "This is a suggested schedule. Check the quest log before departing. Runner activities happen during travel."
          : "Ini contoh jadwal. Cek daftar misi sebelum berangkat. Aktivitas Runner dilakukan selama perjalanan."}
      </p>
    )
  return (
    <p>
      {en
        ? "Bring a matching Arcana. Numbers are dialogue choices from top to bottom. • means any reply. Check your rank before following the next date."
        : "Bawa Persona dengan Arcana yang sama. Angka menunjukkan urutan pilihan dari atas. • berarti bebas. Cocokkan rank dulu sebelum ikut jadwal berikutnya."}
    </p>
  )
}
function Step({ b, i, active }: { b: Book; i: number; active: boolean }) {
  const { en } = useGuide(),
    { data, set } = useStore(),
    m = data.marks
  const [title, body, photos, , source] = b.steps[i]
  const k = keyFor(b, i)
  const items = body.split("~")
  const done = !!m[k]
  const bits = done ? "1".repeat(items.length) : m[k + ":bits"] || ""
  const [reveal, show] = useState(false)
  const hidden = data.protect && !reveal
  function update(v: string) {
    const full = v === "1".repeat(items.length)
    const marks = {
      ...m,
      [k]: full ? "1" : "",
      [k + ":bits"]: full ? "" : v,
      [b.key + ":cursor"]: String(
        full && b.steps[i + 1] && i + 1 !== b.tips ? i + 1 : i,
      ),
    }
    set({ marks })
  }
  return (
    <article
      id={"step-" + i}
      className={
        "tray route-step" +
        (active ? " current" : "") +
        (done ? " checked" : "")
      }
    >
      <div className="rail line">
        <h3>
          <a href={href(b, i)}>
            {hidden && !/^[0-9]+ [A-Za-z]{3}$/.test(title)
              ? (en ? "Step " : "Langkah ") + (i + 1)
              : title}
          </a>
        </h3>
        <label>
          <input
            type="checkbox"
            checked={done}
            onChange={(e) =>
              update((e.target.checked ? "1" : "0").repeat(items.length))
            }
          />{" "}
          {en ? "Done" : "Selesai"}
        </label>
      </div>
      {data.protect && (
        <button aria-expanded={!hidden} onClick={() => show(!reveal)}>
          {hidden
            ? en
              ? "Show steps"
              : "Buka langkah"
            : en
              ? "Hide"
              : "Tutup"}
        </button>
      )}
      {!hidden && (
        <>
          {photos && <Places ids={photos.split(" ").map(Number)} />}
          {items.map((s, j) => {
            const period = s.startsWith("☀")
              ? en
                ? "Daytime / After school"
                : "Siang / Pulang sekolah"
              : s.startsWith("☾")
                ? en
                  ? "Evening"
                  : "Malam"
                : ""
            const text = period ? s.slice(1) : s
            return (
              <label
                key={j}
                className={"task" + (s.includes("⚠") ? " caution" : "")}
              >
                <input
                  type="checkbox"
                  checked={bits[j] === "1"}
                  onChange={(e) =>
                    update(
                      items
                        .map((_, n) =>
                          n === j
                            ? e.target.checked
                              ? "1"
                              : "0"
                            : bits[n] || "0",
                        )
                        .join(""),
                    )
                  }
                />
                <span>
                  {period && <strong>{period}</strong>}
                  {text.split(" + ").map((v, z) => {
                    const [cmd, ...rest] = v.split(" · ")
                    return (
                      <span key={z}>
                        {rest.length && cmd.length < 21 ? (
                          <>
                            <b>{cmd}</b> · {rest.join(" · ")}
                          </>
                        ) : (
                          v
                        )}
                      </span>
                    )
                  })}
                </span>
              </label>
            )
          })}
          {source?.startsWith("https://www.thonky.com/") && (
            <a target="_blank" rel="noreferrer" href={source}>
              {en ? "Room solution" : "Solusi ruangan"} · Thonky ↗
            </a>
          )}
          <Note id={k} />
        </>
      )}
    </article>
  )
}
export function Journey({ b, cover }: { b: Book; cover: string }) {
  const { en } = useGuide(),
    { data, set } = useStore(),
    m = data.marks
  const id = b.key,
    meta = metadata(id, en)
  const target = Number(location.hash.split("/")[3])
  const [cursor] = useState(() => Number(m[id + ":cursor"]))
  const index = b.steps[target] ? target : b.steps[cursor] ? cursor : b.tips
  const group = b.steps[index][3]
  const groups = Array.from(new Set(b.steps.map((s) => s[3])))
  const ordered = [...groups.slice(1), groups[0]]
  const n = ordered.indexOf(group)
  const [q, search] = useState("")
  const filtered = b.steps
    .map((step, i) => ({ step, i }))
    .filter(({ step }) =>
      q.trim()
        ? step
            .slice(0, 4)
            .join(" ")
            .toLowerCase()
            .includes(q.trim().toLowerCase())
        : step[3] === group,
    )
  const count = b.steps.filter((_, i) => m[keyFor(b, i)]).length
  const link = (g: string) =>
    href(
      b,
      b.steps.findIndex((x) => x[3] === g),
    )
  useEffect(() => {
    set({
      marks: {
        ...m,
        [id + ":seen"]: "1",
        ...(b.steps[target] ? { [id + ":cursor"]: String(target) } : {}),
      },
    })
  }, [target, id])
  useEffect(() => {
    search("")
  }, [target])
  return (
    <main className="kit wrap starter journey">
      <a href="#/panduan">← {en ? "All guides" : "Semua panduan"}</a>
      <img className="banner" src={cover} alt="" />
      <h1>{meta.title || b.title}</h1>
      <p>
        {b.genre} · PC · ~{b.hours} {en ? "hours" : "jam"} · {count}/
        {b.steps.length} {en ? "steps" : "langkah"}
      </p>
      {meta.summary && <p>{meta.summary}</p>}
      <progress value={count} max={b.steps.length} />
      <Tip id={id} />
      <div className="route-menu">
        <select
          aria-label={en ? "Chapter" : "Bab"}
          value={group}
          onChange={(e) => {
            search("")
            location.hash = link(e.target.value)
          }}
        >
          {ordered.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <input
          type="search"
          aria-label={en ? "Find in guide" : "Cari di panduan"}
          placeholder={en ? "Search this game…" : "Cari di game ini…"}
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="rail">
        <button
          aria-pressed={data.protect}
          onClick={() => set({ protect: !data.protect })}
        >
          {en ? "Hide spoilers" : "Sembunyikan spoiler"}{" "}
          {data.protect ? "✓" : ""}
        </button>
        {n > 0 && (
          <a href={link(ordered[n - 1])}>← {en ? "Previous" : "Sebelumnya"}</a>
        )}
        {n + 1 < ordered.length && (
          <a href={link(ordered[n + 1])}>{en ? "Next" : "Lanjut"} →</a>
        )}
      </div>
      <h2>{q ? filtered.length + (en ? " matches" : " hasil") : group}</h2>
      {!filtered.length && (
        <p>
          {en
            ? "Try a name or shorter keyword."
            : "Coba nama atau kata yang lebih pendek."}
        </p>
      )}
      {filtered.map(({ i, step }) => (
        <div key={id + i}>
          {q && <small>{step[3]}</small>}
          <Step b={b} i={i} active={target === i} />
        </div>
      ))}
      {!q && n + 1 < ordered.length && (
        <a className="next-group" href={link(ordered[n + 1])}>
          {en ? "Continue" : "Lanjut"} → {ordered[n + 1]}
        </a>
      )}
      <details className="tray">
        <summary>
          {en ? "Sources and further reading" : "Sumber dan bacaan lanjutan"}
        </summary>
        {[
          [new URL(b.url, location.href).hostname, b.url],
          ...(sources[id] || []),
        ].map(([name, u]) => (
          <p key={u}>
            <a href={u} target="_blank" rel="noreferrer">
              {name} ↗
            </a>
          </p>
        ))}
      </details>
    </main>
  )
}
