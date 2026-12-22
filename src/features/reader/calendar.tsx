import { useState, useRef, useEffect } from "react"
import {
  Sun,
  Moon,
  BookOpen,
  MessageCircle,
  ChevronDown,
  MapPin,
  ChevronsRight,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
  ZoomOut,
  Heart,
  Users,
  Flag,
  Maximize2,
  ExternalLink,
} from "lucide-react"
import {
  useGuide,
  type catalogs,
  decisions,
  palaceVisits,
  type Item,
} from "../../catalog"
import { dungeons, portraits, floors, englishFloors } from "./assets"

export const richText = (s: string) =>
  s.split("*").map((v, i) => (i % 2 ? <b key={i}>{v}</b> : v))
export const pretty = (s: string) =>
  s === "Kushi-Mitama" || s === "Ame-no-Uzume" || s === "Shiki-Ouji"
    ? s
    : s === "Jack-o-Lantern"
      ? "Jack-o’-Lantern"
      : s.replaceAll("-", " ")
export function Portrait({
  name,
  caption = true,
}: {
  name: string
  caption?: boolean
}) {
  const { en } = useGuide()
  const [show, set] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const text = pretty(name)
  return (
    <>
      <button
        className="portrait"
        type="button"
        onClick={() => {
          set(true)
          dialog.current?.showModal()
        }}
        title={(en ? "Enlarge " : "Perbesar ") + text}
        aria-label={(en ? "View " : "Lihat wujud ") + text}
      >
        <img loading="lazy" alt={text} src={portraits[name]} />
        {caption && <small>{text}</small>}
      </button>
      <dialog
        className="portrait-pop"
        ref={dialog}
        onClose={() => set(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        {show && (
          <div>
            <button
              className="ico"
              aria-label={en ? "Close image" : "Tutup gambar"}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <img src={portraits[name]} alt={text} />
            <strong>{text}</strong>
            <a
              target="_blank"
              rel="noreferrer"
              href={
                "https://astravoy.net/persona5/personas/" + name.toLowerCase()
              }
            >
              {en
                ? "Stats and skills on AstraVoy"
                : "Stat dan skill di AstraVoy"}{" "}
              <ExternalLink />
            </a>
          </div>
        )}
      </dialog>
    </>
  )
}
function Conversation({
  code,
  full = false,
}: {
  code: string
  full?: boolean
}) {
  const { en, contacts } = useGuide()
  const name = code.replace(/\d/g, ""),
    person = contacts[name],
    start = Number(code.slice(name.length))
  const [rank, change] = useState(start)
  const answer = person.answers[rank]
  const sequence = answer?.seq
  const auto = rank === 1 || rank === 10 || !person.example
  return (
    <div className="advice">
      <div className="with">
        {person.example && <Portrait name={person.example} caption={false} />}
        <div>
          <h4>
            {name} <small>· {person.arcana}</small>
          </h4>
          <div className="carry">
            {person.example ? (
              <>
                {en ? "Try bringing" : "Contoh Persona"} ·{" "}
                <b>{pretty(person.example)}</b>
              </>
            ) : en ? (
              "Any Persona works"
            ) : (
              "Bebas membawa Persona"
            )}
          </div>
        </div>
        <select
          aria-label={"Rank " + name}
          value={rank}
          onChange={(e) => change(Number(e.target.value))}
        >
          {Array.from({ length: 10 }, (_, j) => (
            <option key={j} value={j + 1}>
              {j
                ? "Rank " + j + " → " + (j + 1)
                : en
                  ? "Unlock rank 1"
                  : "Buka rank 1"}
            </option>
          ))}
        </select>
      </div>
      <p className="where">
        <MapPin />
        {person.where}
      </p>
      {(full ||
        rank === 1 ||
        (rank === start && rank === 2) ||
        rank !== start) && <p>{person.requirement}</p>}
      {sequence && sequence !== "x" && (
        <div className="order">
          <small>
            {en ? "Count answers from the top" : "Jawaban dari atas"}
          </small>
          {[...sequence].map((s, j) => (
            <span key={j} title={(en ? "Question " : "Pertanyaan ") + (j + 1)}>
              {j > 0 && <i>→</i>}
              <b className={s === "-" ? "any" : ""}>
                {s === "-" ? (en ? "Any" : "Bebas") : s}
              </b>
            </span>
          ))}
        </div>
      )}
      <p>
        {answer?.cue ??
          (auto
            ? rank === 10
              ? en
                ? "Pick any replies. This bond is now maxed out."
                : "Semua jawaban bebas. Hubungan mencapai rank maksimal."
              : rank === 1
                ? en
                  ? "Start with any reply. Check the new card in Confidants."
                  : "Jawaban pembuka bebas. Cek kartu baru di menu Confidants."
                : en
                  ? "Pick any replies. Dialogue points don’t affect the next rank."
                  : "Pilihan dialog bebas. Poin percakapan tidak menentukan rank berikutnya."
            : person.requirement)}
      </p>
      {answer?.friend && (
        <div className="branch">
          <p>
            <b>
              <Users />
              {en ? "Stay friends" : "Tetap teman"}
            </b>
            {answer.friend}
          </p>
          <p>
            <b>
              <Heart />
              {en ? "Romance" : "Romantis"}
            </b>
            {answer.romance}
          </p>
        </div>
      )}
    </div>
  )
}
export function Directory() {
  const { en, contacts } = useGuide()
  const [name, setName] = useState("Ryuji")
  return (
    <details className="readtips directory">
      <summary>
        <MessageCircle />
        {en ? "Confidant answers" : "Dialog Confidant"}
        <ChevronDown />
      </summary>
      <p>
        {en
          ? "Match your current rank to the next one. Option 1 is at the top. Follow the prompts in order, including the phone call if you get one. If your version has a different order, match the meaning."
          : "Sesuaikan dengan rank saat ini → target. Angka 1 berarti opsi paling atas. Ikuti pertanyaan berurutan termasuk panggilan jika muncul. Pilih berdasarkan makna jika urutan di versi kamu berbeda."}
      </p>
      <select
        aria-label={en ? "Find a Confidant" : "Cari Confidant"}
        value={name}
        onChange={(e) => setName(e.target.value)}
      >
        {Object.keys(contacts)
          .sort()
          .map((n) => (
            <option key={n}>{n}</option>
          ))}
      </select>
      <Conversation key={name} full code={name + "2"} />
    </details>
  )
}
export function Fusion({ task }: { task: (typeof catalogs.id.twins)[number] }) {
  const { en } = useGuide()
  return (
    <section className="fusion">
      <div className="subhead">Velvet Room · Caroline &amp; Justine</div>
      <h4>
        Strength {task.rank - 1} → {task.rank} · {task.skill}
      </h4>
      <p>
        {task.method} · Target Lv. {task.level}
      </p>
      <div className="materials">
        {task.materials.map((m, i) => (
          <div key={m}>
            {i > 0 && <span>+</span>}
            <Portrait name={m} />
          </div>
        ))}
        <div className="result">
          <ChevronsRight />
          <Portrait name={task.result} />
        </div>
      </div>
      <p>{task.note}</p>
      <details>
        <summary>
          {en
            ? "How to turn in a request or try again"
            : "Cara melapor dan mengulang fusion"}
        </summary>
        <p>
          {en
            ? "Enter the Velvet Room through the blue door. Save your ingredients under Register/Summon Personas. Use regular fusion for two Personas or Advanced Fusion for three or more. Check the requested skill before confirming. Skip Fusion Alarms if you want a predictable result."
            : "Masuk ke Velvet Room lewat pintu biru. Daftarkan bahan di Register/Summon Personas dulu. Pilih fusion biasa untuk dua bahan atau Advanced Fusion untuk tiga atau lebih. Saat memilih skill, cek nama yang diminta sebelum konfirmasi. Hindari Fusion Alarm jika butuh hasil pasti."}
        </p>
        <p>
          {en
            ? "Keep the result in your stock. Leave the execution menu and talk to the twins to check the request. Fusion won’t use a time slot. Short on levels or cash? Finish the ranks in order on a later visit before December 24."
            : "Bawa hasil di stok, keluar dari menu eksekusi lalu bicara dengan si kembar untuk memeriksa tugas. Fusion ini tidak memakai slot waktu. Jika level atau uang belum cukup, kerjakan berurutan di kunjungan berikutnya sebelum 24 Desember."}
        </p>
      </details>
    </section>
  )
}
function MapGuide({ index, first }: { index: number; first: number }) {
  const { en, palace } = useGuide()
  const d = dungeons[index],
    area = palace.items[index]
  const [part, move] = useState(first)
  const [zoom, scale] = useState(1)
  const [active, expand] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const container = useRef<HTMLDivElement>(null)
  const size = d.images.length
  const label = index === 9 ? "Qliphoth World" : area.title.split(" · ")[1]
  const change = (v: number) => {
    move((v + size) % size)
    scale(1)
    container.current?.scrollTo(0, 0)
  }
  const controls = (
    <div className="map-nav">
      <button
        aria-label={en ? "Previous map" : "Peta sebelumnya"}
        onClick={() => change(part - 1)}
      >
        <ChevronLeft />
      </button>
      <select
        aria-label={en ? "Map section" : "Bagian peta"}
        value={part}
        onChange={(e) => change(Number(e.target.value))}
      >
        {d.images.map((_, i) => (
          <option key={i} value={i}>
            {i + 1}/{size} · {(en ? englishFloors : floors)[index][i]}
          </option>
        ))}
      </select>
      <button
        aria-label={en ? "Next map" : "Peta berikutnya"}
        onClick={() => change(part + 1)}
      >
        <ChevronRight />
      </button>
    </div>
  )
  useEffect(() => {
    if (!active) return
    const old = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = old
    }
  }, [active])
  return (
    <section className="dungeon">
      <div className="dungeon-head">
        <img loading="lazy" src={d.cover} alt={label} />
        <div>
          <small>
            Palace · {size} {en ? "maps" : "peta"}
          </small>
          <h4>{label}</h4>
          <span>{area?.hint ?? (en ? "December 24" : "24 Desember")}</span>
        </div>
      </div>
      <details>
        <summary>
          {en ? "Maps, route and boss tips" : "Peta, rute dan strategi bos"}
        </summary>
        <div className="atlas">
          <button
            className="map-preview"
            aria-label={(en ? "Enlarge map for " : "Perbesar peta ") + label}
            onClick={() => {
              expand(true)
              scale(1)
              dialog.current?.showModal()
            }}
          >
            <img
              loading="lazy"
              src={d.images[part]}
              alt={label + (en ? " section " : " bagian ") + (part + 1)}
            />
            <Maximize2 />
          </button>
          {!active && controls}
          <p>
            {en
              ? "Start at START and match door letters across maps. Green S markers are safe rooms. Orange numbers show where to interact."
              : "Ikuti START dan cocokkan huruf pintu di peta berikutnya. S hijau menandai safe room. Angka oranye menandai titik interaksi."}{" "}
            <a
              href={"https://progmemo.com/p5r-map-" + d.id + "/"}
              target="_blank"
              rel="noreferrer"
            >
              {en ? "Original map · Progmemo" : "Peta asli · Progmemo"}
            </a>
          </p>
        </div>
        <ol className="route-list">
          {(
            area?.parts ?? [
              en
                ? "Climb the stairs and clear the guards in each section. Return to the entrance to heal if needed. Take out the boss’s arms one at a time."
                : "Ikuti tangga ke atas, singkirkan penjaga tiap bagian dan kembali ke pintu masuk jika butuh pemulihan. Serang lengan bos satu per satu.",
            ]
          )
            .flatMap((s) => s.split(/(?<=\.) (?=[A-Z*])/))
            .map((line, j) => (
              <li key={j}>{richText(line)}</li>
            ))}
        </ol>
      </details>
      <dialog
        className="map-full"
        ref={dialog}
        onClose={() => expand(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
        onKeyDown={(e) => {
          if (e.target instanceof HTMLSelectElement) return
          if (e.key === "ArrowLeft") change(part - 1)
          if (e.key === "ArrowRight") change(part + 1)
        }}
      >
        {active && (
          <div>
            <div className="map-tools">
              <b>{label}</b>
              <button
                aria-label={en ? "Zoom out" : "Perkecil"}
                disabled={zoom === 1}
                onClick={() => scale(zoom - 0.5)}
              >
                <ZoomOut />
              </button>
              <button
                disabled={zoom === 3}
                aria-label={en ? "Zoom in" : "Perbesar"}
                onClick={() => scale(zoom + 0.5)}
              >
                <ZoomIn />
              </button>
              <button
                onClick={() => dialog.current?.close()}
                aria-label={en ? "Close map" : "Tutup peta"}
              >
                <X />
              </button>
            </div>
            <div className="pan" ref={container}>
              <img
                alt={(en ? "Map of " : "Peta ") + label}
                style={{ width: zoom * 100 + "%" }}
                src={d.images[part]}
              />
            </div>
            {controls}
          </div>
        )}
      </dialog>
    </section>
  )
}
export function Day({
  item,
  mask,
  check,
}: {
  item: Item
  mask: number
  check: (n: number) => void
}) {
  const { en, ending, twins } = useGuide()
  const date = item.dateKey!,
    visit = palaceVisits[date],
    goal = ending.items[decisions[date]],
    task = twins.find((t) => t.when === date)
  const [day, night, question] = item.parts
  const nightAuto =
    night ||
    (date.startsWith("3/") || date.startsWith("2/")
      ? en
        ? "Follow the scenes or time skip. Nothing to plan tonight."
        : "Ikuti adegan atau lompatan kalender. Tidak ada target malam."
      : en
        ? "Follow the story into the next day. Stuck in the attic? Check your bed."
        : "Ikuti cerita hingga hari berganti. Jika sudah di loteng dan tidak bisa keluar, periksa tempat tidur.")
  return (
    <div className="parts agenda">
      {question && (
        <div className="class-answer">
          <BookOpen />
          <b>
            {/^(?:5\/1[123]|7\/1[345]|10\/1[789]|12\/2[012])$/.test(date)
              ? en
                ? "Exam"
                : "Ujian"
              : en
                ? "Class"
                : "Kelas"}
          </b>
          <span>{question}</span>
        </div>
      )}
      {goal && (
        <div className="goal">
          <Flag />
          <div>
            <strong>True ending · {goal.hint}</strong>
            {goal.parts.map((l, i) => (
              <p key={i}>{richText(l)}</p>
            ))}
          </div>
        </div>
      )}
      {[day, nightAuto].map((line, n) => (
        <div className={"slot slot" + n} key={n}>
          <div className="slot-name">
            <input
              type="checkbox"
              aria-label={item.title + " " + (n ? "Evening" : "Daytime")}
              checked={Boolean(mask & (1 << n))}
              onChange={() => check(n)}
            />
            {n ? <Moon /> : <Sun />}
            {n ? "Evening" : "Daytime / After School"}
          </div>
          <p>{richText(line)}</p>
          {!n && item.routeTip && (
            <p className="tip">{richText(item.routeTip)}</p>
          )}
          {item.meet?.[n]
            .split(",")
            .filter(Boolean)
            .map((code, j, all) => (
              <div key={code}>
                {all.length > 1 && (
                  <strong className="date-note">
                    {item.day! + j} {item.title.split(" ")[1]}
                  </strong>
                )}
                <Conversation code={code} />
              </div>
            ))}
          {!n && date === "1/3" && (
            <ol className="route-list">
              {[
                "3 Jan · Ann → Shibuya, Underground Mall",
                "4 Jan · Makoto → Shibuya, Underground Walkway",
                "5 Jan · Futaba → Akihabara",
                en
                  ? "6 Jan · Yusuke → Ueno art gallery"
                  : "6 Jan · Yusuke → galeri seni di Ueno",
                en
                  ? "7 Jan · Ryuji → Shujin gate in Aoyama-Itchome"
                  : "7 Jan · Ryuji → gerbang Shujin di Aoyama-Itchome",
                "8 Jan · Haru → Kichijoji",
              ].map((place) => (
                <li key={place}>{place}</li>
              ))}
            </ol>
          )}
          {!n && ["11/4", "11/7", "10/14", "11/11"].includes(date) && (
            <details>
              <summary>
                {en ? "Backup plan ·" : "Alternatif ·"}{" "}
                {date.startsWith("11/1") || date === "10/14"
                  ? "Maruki"
                  : "Shinya"}
              </summary>
              <Conversation
                code={
                  (
                    {
                      "11/4": "Shinya8",
                      "11/7": "Shinya9",
                      "10/14": "Maruki7",
                      "11/11": "Maruki9",
                    } as Record<string, string>
                  )[date]
                }
              />
            </details>
          )}
          {!n && visit && <MapGuide index={visit[0]} first={visit[1]} />}
          {!n && date === "12/24" && <MapGuide index={9} first={0} />}
          {!n && task && <Fusion task={task} />}
        </div>
      ))}
    </div>
  )
}
