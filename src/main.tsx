import nioSide from "./features/nioh/side.json"
import { Nioh, NiohCard, banner as nioBanner } from "./features/nioh/Nioh"
import nioMissions from "./features/nioh/nioh.json"
import { Sparkles } from "lucide-react"
import { Silver, SilverCard } from "./features/silver-palace/SilverGuide"
import {
  all as palaceCast,
  base as palaceURL,
  chars as palaceChars,
} from "./features/silver-palace/silver"
import { Places, routeImages } from "./features/reader/places"
import {
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  createContext,
  useContext,
  type ReactNode,
} from "react"
import { createRoot } from "react-dom/client"
import {
  Search,
  Bookmark,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CalendarDays,
  Gavel,
  Check,
  BookOpen,
  Sun,
  Moon,
  X,
  LayoutGrid,
  List,
  SlidersHorizontal,
  House,
  ExternalLink,
  Eye,
  EyeOff,
  Lightbulb,
  CheckCircle2,
  Circle,
  RotateCcw,
  BookMarked,
  Info,
  Star,
  Scale,
  CornerDownLeft,
  ChevronsUp,
  ChartNoAxesColumn,
  Map,
} from "lucide-react"
import {
  games,
  volumes,
  catalogs,
  metadata,
  GuideContext,
  useGuide,
  route,
  photo,
  sections,
  itemKey,
  type Game,
  type Item,
} from "./catalog"
import "@fontsource-variable/inter/index.css"
import "@fontsource-variable/plus-jakarta-sans/index.css"
import "./style.css"
import "./features/reader/reader.css"
import "./features/library/library.css"
import {
  shelf,
  editionAt,
  entriesFor,
  firstPage,
  matchesGame,
  type ShelfID,
  type Language,
  type Edition,
} from "./library"
import { Toolbox, Warning, Note } from "./features/reader/tools"
import covers from "./features/library/picks.json"
import { GuestPanel, More, Extra, Feedback } from "./features/library/more"
import { Day, Directory, Portrait, pretty } from "./features/reader/calendar"

import {
  State,
  initial,
  storageKey,
  percent,
  toggle,
  useStore,
  type Data,
} from "./guest"
const rich = (str: string) =>
  str.split("*").map((s, i) => (i % 2 ? <b key={i}>{s}</b> : s))
const plain = (str: string) => str.replaceAll("*", "").replace("|", " · ")
function Save({ entry, hero = false }: { entry: Edition; hero?: boolean }) {
  const { data, set, toast } = useStore()
  const en = data.lang === "en"
  const on = data.saved.includes(entry.key)
  const name =
    (on
      ? en
        ? "Unsave"
        : "Hapus dari tersimpan"
      : en
        ? "Save guide"
        : "Simpan panduan") +
    " " +
    entry.title
  return (
    <button
      className={"save ico " + (on ? "marked " : "") + (hero ? "glass" : "")}
      aria-label={name}
      aria-pressed={on}
      title={name}
      onClick={() => {
        set({ saved: toggle(data.saved, entry.key) })
        toast(
          on
            ? en
              ? "Removed from Saved"
              : "Panduan dihapus dari Tersimpan"
            : en
              ? "Guide saved"
              : "Panduan disimpan",
        )
      }}
    >
      <Bookmark size={hero ? 22 : 21} fill={on ? "currentColor" : "none"} />
    </button>
  )
}
function Header({ page, search }: { page: string; search: () => void }) {
  const { data, set } = useStore()
  const en = data.lang === "en"
  const light = data.theme === "light"
  const header = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const element = header.current!
    const measure = () =>
      document.documentElement.style.setProperty(
        "--header-height",
        element.offsetHeight + "px",
      )
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  // Keep the same step in view even when translated text wraps differently.
  const anchor = useRef<{ node: Element; top: number } | null>(null)
  function switchLanguage(lang: Language) {
    if (lang === data.lang) return
    const top =
      (header.current?.offsetHeight ?? 0) +
      (document.querySelector<HTMLElement>(".quickstep")?.offsetHeight ?? 0)
    const node = Array.from(
      document.querySelectorAll(".entry,.calendar-tools details[open]"),
    ).find((el) => {
      const rect = el.getBoundingClientRect()
      return rect.bottom > top + 32 && rect.top <= top + 64
    })
    if (node) anchor.current = { node, top: node.getBoundingClientRect().top }
    set({ lang })
  }
  useLayoutEffect(() => {
    if (!anchor.current) return
    const { node, top } = anchor.current
    if (node.isConnected)
      window.scrollBy({
        top: node.getBoundingClientRect().top - top,
        behavior: "instant",
      })
    anchor.current = null
  }, [data.lang])
  return (
    <header ref={header}>
      <div className="wrap navwrap">
        <a href="#/" className="brand">
          <img src="./mark.svg" alt="" />
          Guiding
        </a>
        <nav>
          {(
            [
              ["", en ? "Home" : "Beranda", House],
              ["panduan", en ? "Guides" : "Panduan", BookOpen],
              ["gacha", "Gacha", Sparkles],
              ["tersimpan", en ? "Saved" : "Tersimpan", Bookmark],
            ] as const
          ).map(([id, text, Icon]) => (
            <a
              key={id}
              href={"#/" + id}
              aria-current={page === id ? "page" : undefined}
            >
              <Icon />
              {text}
              {id === "tersimpan" && data.saved.length > 0 && (
                <span>{data.saved.length}</span>
              )}
            </a>
          ))}
        </nav>
        <div className="navtools">
          <button
            className="search"
            onClick={search}
            aria-label={en ? "Search guides" : "Cari panduan"}
          >
            <Search />
            <span>{en ? "Search guides..." : "Cari panduan..."}</span>
            <kbd>/</kbd>
          </button>
          <div
            className="language"
            role="group"
            aria-label={en ? "Language" : "Bahasa"}
          >
            {(["id", "en"] as const).map((lang) => (
              <button
                key={lang}
                lang={lang}
                title={lang === "id" ? "Bahasa Indonesia" : "English"}
                aria-label={lang === "id" ? "Bahasa Indonesia" : "English"}
                aria-pressed={lang === data.lang}
                onClick={() => switchLanguage(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
          <button
            className="ico theme"
            onClick={() => set({ theme: light ? "dark" : "light" })}
            aria-label={
              en
                ? light
                  ? "Dark mode"
                  : "Light mode"
                : "Tema " + (light ? "gelap" : "terang")
            }
            title={
              en
                ? light
                  ? "Dark mode"
                  : "Light mode"
                : "Tema " + (light ? "gelap" : "terang")
            }
          >
            {light ? <Moon /> : <Sun />}
          </button>
        </div>
      </div>
    </header>
  )
}
function Hero() {
  const [index, slide] = useState(0)
  const entry = shelf[index],
    g = entry.g
  const { data } = useStore()
  const en = data.lang === "en"
  const x = useRef<number | null>(null)
  const go = (step: number) =>
    slide((p) => (p + shelf.length + step) % shelf.length)
  const last = data.last[entry.key]
  const meta = metadata(entry.key, en)
  return (
    <section
      aria-label={en ? "Featured guide" : "Panduan pilihan"}
      aria-roledescription={en ? "carousel" : "karusel"}
      className={"hero " + g.id + " slide-" + entry.key}
      onTouchStart={(e) => (x.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (x.current != null) {
          const dx = e.changedTouches[0].clientX - x.current
          if (Math.abs(dx) > 65) go(dx < 0 ? 1 : -1)
        }
        x.current = null
      }}
    >
      <img
        className="hero-art"
        src={photo(g, true)}
        key={entry.key}
        alt=""
        fetchPriority="high"
      />
      <div className="shade" />
      <div className="hero-inner" aria-live="polite" key={index}>
        <div className="eyebrow">
          <Star fill="currentColor" />{" "}
          {entry.volume == null
            ? en
              ? "Featured guide"
              : "Panduan Pilihan"
            : "Phoenix Wright · Game " +
              (entry.volume + 1) +
              (en ? " of 3" : " dari 3")}
        </div>
        <h1>{meta.title || entry.title}</h1>
        <p>{meta.summary || entry.desc[data.lang]}</p>
        <div className="actions">
          <a className="btn" href={last || firstPage(entry)}>
            {last
              ? en
                ? "Keep going"
                : "Lanjutkan"
              : en
                ? "Open guide"
                : "Buka Panduan"}{" "}
            <ArrowRight />
          </a>
          <Save entry={entry} hero />
        </div>
      </div>
      <div className="dots">
        {shelf.map((game, i) => (
          <button
            key={game.key}
            className={index === i ? "on" : ""}
            aria-label={(en ? "Show " : "Tampilkan ") + game.title}
            aria-pressed={index === i}
            onClick={() => slide(i)}
          />
        ))}
      </div>
      <div className="arrows">
        <button
          className="ico glass"
          onClick={() => go(-1)}
          aria-label={en ? "Previous guide" : "Panduan sebelumnya"}
        >
          <ChevronLeft />
        </button>
        <button
          className="ico glass"
          onClick={() => go(1)}
          aria-label={en ? "Next guide" : "Panduan berikutnya"}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  )
}
function Card({ entry }: { entry: Edition }) {
  const { data } = useStore()
  const g = entry.g,
    en = data.lang === "en"
  const total = entriesFor(entry)
  const n = total.filter((i) => data.done.includes(i.key)).length
  const pct = percent(n, total.length)
  const last = data.last[entry.key]
  const meta = metadata(entry.key, en)
  return (
    <article className={"game-card " + g.id}>
      <img
        src={meta.cover || entry.cover}
        alt={"Cover " + entry.title}
        className="cover"
      />
      <div className="card-body">
        <div className="meta">
          <span className="genre">
            {entry.volume == null
              ? g.genre
              : "Ace Attorney " + (entry.volume + 1)}
          </span>
          <span className="dot" />
          <span className="count">
            {g.id === "royal" ? <CalendarDays /> : <Gavel />}
            {entry.count[data.lang]}
          </span>
        </div>
        <h3>
          <a href={last || firstPage(entry)}>{meta.title || entry.title}</a>
        </h3>
        <p>{meta.summary || entry.brief[data.lang]}</p>
        <div className="card-end">
          <span>
            {n === total.length
              ? en
                ? "Review guide"
                : "Tinjau Panduan"
              : last
                ? en
                  ? "Keep going"
                  : "Lanjutkan"
                : en
                  ? "Open guide"
                  : "Lihat Panduan"}
            <ArrowRight />
          </span>
          {n > 0 && (
            <small>
              {pct}% {en ? "done" : "selesai"}
            </small>
          )}
        </div>
      </div>
      <Save entry={entry} />
      {n > 0 && <div className="read-line" style={{ width: pct + "%" }} />}
    </article>
  )
}
function Library({ page }: { page: string }) {
  const { data, set } = useStore()
  const saved = page === "tersimpan",
    home = page === ""
  const [filter, genre] = useState("")
  const [q, query] = useState("")
  const en = data.lang === "en"
  const subset = shelf.filter(
    (entry) => !saved || data.saved.includes(entry.key),
  )
  const silver =
    (!saved || data.saved.includes("silver-palace")) &&
    (!filter || filter === "Gacha") &&
    norm(
      "Silver Palace Gacha " + palaceCast.map((x) => x.name).join(" "),
    ).includes(norm(q))
  const nio =
    (!saved || data.saved.includes("nioh")) &&
    (!filter || filter === "Action RPG") &&
    norm(
      "Nioh 1 Action RPG " +
        nioMissions.map((x) => x.title + " " + x.boss).join(" "),
    ).includes(norm(q))
  const hasExtra =
    nio ||
    silver ||
    catalogs[data.lang].extras.some(
      (x) =>
        (!saved || data.saved.some((k) => k === x.key)) &&
        (!filter || x.genre === filter) &&
        norm(metadata(x.key, en).title || x.title).includes(norm(q)),
    )
  const shown = subset.filter(
    (entry) => (!filter || entry.g.genre === filter) && matchesGame(entry, q),
  )
  return (
    <main className={"wrap " + (home ? "" : "library")}>
      {home && <Hero />}
      <GuestPanel />
      <section className="collection">
        <div className="section-heading">
          <h2>
            <i />
            {home
              ? en
                ? "Game guides"
                : "Koleksi Panduan"
              : saved
                ? en
                  ? "Saved"
                  : "Tersimpan"
                : en
                  ? "All guides"
                  : "Semua Panduan"}
          </h2>
          <div className="filters">
            <label className={"select " + (filter ? "applied" : "")}>
              <SlidersHorizontal />
              <select
                aria-label={en ? "Filter by genre" : "Filter genre"}
                value={filter}
                onChange={(e) => genre(e.target.value)}
              >
                <option value="">{en ? "All genres" : "Semua Genre"}</option>
                <option>Gacha</option>
                <option>Action RPG</option>
                {games.map((g) => (
                  <option key={g.id}>{g.genre}</option>
                ))}
              </select>
              <ChevronDown />
            </label>
            <div className="switch">
              {(
                [
                  ["Grid", LayoutGrid],
                  [en ? "List" : "Daftar", List],
                ] as const
              ).map(([label, Icon], i) => (
                <button
                  title={label}
                  key={i}
                  className="ico"
                  aria-label={en ? label + " view" : "Tampilan " + label}
                  aria-pressed={+data.list === i}
                  onClick={() => set({ list: !!i })}
                >
                  <Icon />
                </button>
              ))}
            </div>
          </div>
        </div>
        {!home && (!saved || data.saved.length > 0) && (
          <label className="quick">
            <Search />
            <input
              type="search"
              aria-label={en ? "Search games" : "Cari judul game"}
              placeholder={
                en ? "Find a game or genre..." : "Cari judul game atau genre..."
              }
              value={q}
              onChange={(e) => query(e.target.value)}
            />
          </label>
        )}
        {!shown.length && hasExtra ? null : shown.length ? (
          <div className={"cards " + (data.list ? "as-list" : "")}>
            {shown.map((entry) => (
              <Card key={entry.key} entry={entry} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <BookMarked />
            <h3>
              {subset.length
                ? en
                  ? "No guides found"
                  : "Panduan tidak ditemukan"
                : en
                  ? "Nothing saved yet"
                  : "Belum ada panduan tersimpan"}
            </h3>
            <p>
              {subset.length
                ? en
                  ? "Try another search or clear the genre filter."
                  : "Coba kata lain atau hapus filter genre."
                : en
                  ? "Tap the bookmark on a game to save it here."
                  : "Tekan ikon bookmark pada game untuk menyimpannya di sini."}
            </p>
            {subset.length ? (
              <button
                className="btn"
                onClick={() => {
                  genre("")
                  query("")
                }}
              >
                {en ? "Clear filters" : "Hapus filter"}
              </button>
            ) : (
              <a className="btn" href="#/panduan">
                {en ? "Browse guides" : "Jelajahi Panduan"}
                <ArrowRight />
              </a>
            )}
          </div>
        )}
      </section>
      {nio && <NiohCard />}
      {silver && <SilverCard />}
      <More q={q} saved={saved} genre={filter} />
    </main>
  )
}
const norm = (s: string) =>
  s
    .toLocaleLowerCase("id")
    .replace(/[’'.:,–-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
function findResults(q: string, lang: Language) {
  const output: {
    g: Game
    title: string
    sub: string
    url: string
    priority: number
  }[] = []
  const en = lang === "en"
  const { games, social, searchDay } = catalogs[lang]
  const term = norm(q)
  if (term) {
    if (norm("Nioh Kodama").includes(term))
      output.push({
        g: games[0],
        title: "Nioh · Kodama",
        url: "#/nioh/kodama",
        sub: en ? "150 locations · Base game" : "150 lokasi · Game dasar",
        priority: 1,
      })
    if (norm("Nioh Build Spear Katana Odachi Tonfa").includes(term))
      output.push({
        g: games[0],
        title: "Nioh · Build",
        url: "#/nioh/build",
        sub: en ? "Starter builds" : "Build pemula",
        priority: 1,
      })
    for (const [j, t] of nioSide.entries())
      if (norm(t.title).includes(term))
        output.push({
          g: games[0],
          title: t.title,
          url: "#/nioh/side/" + (j + 1),
          sub: en ? "Nioh · Side mission" : "Nioh · Misi sampingan",
          priority: 2,
        })
    for (const [j, t] of nioMissions.entries())
      if (norm("Nioh " + t.title + " " + t.boss).includes(term))
        output.push({
          g: games[0],
          title: t.title,
          url: "#/nioh/" + (j + 1),
          sub: "Nioh · " + t.boss,
          priority: 1,
        })
    if (norm("Silver Palace Gacha").includes(term))
      output.push({
        g: games[0],
        title: "Silver Palace",
        url: palaceURL,
        sub: "Gacha · 1.0",
        priority: 0,
      })
    for (const ch of palaceCast) {
      if (
        norm(
          [ch.name, ch.role, ch.element, ...ch.motives.map((v) => v[0])].join(
            " ",
          ),
        ).includes(term)
      )
        output.push({
          g: games[0],
          title: ch.name,
          sub: "Silver Palace · " + ch.role,
          url: palaceURL + "/" + ch.id,
          priority: 1,
        })
    }
  }
  for (const e of shelf) {
    if (matchesGame(e, q) || norm(e.title) === term)
      output.push({
        g: e.g,
        title: e.title,
        sub: e.g.genre + " · " + e.count[lang],
        url: firstPage(e),
        priority: 0,
      })
  }
  if (term)
    for (const book of catalogs[lang].extras) {
      const name = metadata(book.key, en).title || book.title
      if (norm(name).includes(term))
        output.push({
          g: games[0],
          title: name,
          sub: book.genre,
          url: "#/extra/" + book.key,
          priority: 0,
        })
      else
        book.steps.forEach(([title, body], i) => {
          if (norm(title + " " + body).includes(term))
            output.push({
              g: games[0],
              title,
              sub: name,
              url: "#/extra/" + book.key + "/" + i,
              priority: 2,
            })
        })
    }
  for (let g of games) {
    if (!term) continue
    for (let [c, ch] of g.chapters.entries()) {
      const volume = ch.volume == null ? "" : volumes[ch.volume]
      const title = ch.type === "case" ? ch.subtitle + " · " + ch.name : ch.name
      if (volume && matchesGame(editionAt(g, c), q)) continue
      if (
        g.id === "royal" &&
        c === 0 &&
        ("social stats".includes(term) ||
          social.items.some((it) => norm(it.title) === term))
      )
        output.push({
          g,
          title: "Social Stats",
          sub: en
            ? "Calendar · track all five stats"
            : "Kalender · cek lima rank",
          url: "#/royal/0/stats",
          priority: 0,
        })
      const match = norm(title).includes(term)
      if (match || norm(ch.subtitle).includes(term))
        output.push({
          g,
          title,
          sub: volume || g.title,
          url: route(g, c),
          priority: 1,
        })
      if (match) continue
      for (let [i, it] of ch.items.entries()) {
        const head = norm(
          (ch.type === "topic" ? pretty(it.title) : it.title) +
            " " +
            (it.phase || ""),
        )
        const body = norm([it.hint, ...it.parts, searchDay(it)].join(" "))
        const dayMatch =
          it.day &&
          Array.from(
            { length: (it.end || it.day) - it.day + 1 },
            (_, n) => n + it.day!,
          ).some(
            (day) =>
              `${day} ${norm(ch.name)}` === term ||
              `${norm(ch.name)} ${day}` === term,
          )
        if (dayMatch || head.includes(term) || body.includes(term))
          output.push({
            g,
            title: ch.type === "topic" ? pretty(it.title) : it.title,
            sub:
              (volume || g.title) +
              " · " +
              (it.phase ? ch.name + " · " + it.phase : ch.subtitle),
            url: route(g, c, i),
            priority:
              dayMatch || head === term ? 1 : head.includes(term) ? 2 : 3,
          })
      }
    }
  }
  return output.sort((a, b) => a.priority - b.priority).slice(0, 60)
}
function Modal({
  title,
  close,
  children,
  cls = "",
}: {
  title: string
  close: () => void
  children: ReactNode
  cls?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const en = useStore().data.lang === "en"
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector("input")?.focus()
    const old = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      className={cls}
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="inside">
        <div className="modal-head">
          <h2>{title}</h2>
          <button
            className="ico"
            aria-label={en ? "Close" : "Tutup"}
            onClick={close}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function Finder({ close }: { close: () => void }) {
  const [q, search] = useState(""),
    [pos, move] = useState(0)
  const {
    data: { lang },
  } = useStore()
  const en = lang === "en"
  const hits = findResults(q, lang)
  function goTo(url: string) {
    if (location.hash === url) {
      document.getElementById("step-" + url.split("/")[3])?.scrollIntoView()
    } else {
      location.hash = url
    }
    close()
  }
  useLayoutEffect(() => {
    document
      .querySelector(".results .focus")
      ?.scrollIntoView({ block: "nearest" })
  }, [pos, q])
  return (
    <Modal
      title={en ? "Search guides" : "Cari panduan"}
      close={close}
      cls="finder"
    >
      <label className="quick">
        <Search />
        <input
          placeholder={
            en
              ? "Game, date, witness, or evidence..."
              : "Game, tanggal, saksi, atau bukti..."
          }
          type="search"
          value={q}
          onChange={(e) => {
            search(e.target.value)
            move(0)
          }}
          onKeyDown={(e) => {
            if (!hits.length) return
            if (e.key === "Enter") {
              e.preventDefault()
              goTo(hits[pos].url)
            }
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault()
              move(
                (pos + (e.key === "ArrowUp" ? -1 : 1) + hits.length) %
                  hits.length,
              )
            }
          }}
        />
      </label>
      <div className="results">
        {hits.map(({ g, title, sub, url }, i) => (
          <a
            className={pos === i ? "focus" : ""}
            onClick={(event) => {
              event.preventDefault()
              goTo(url)
            }}
            href={url}
            key={url}
            onMouseMove={() => {
              if (i !== pos) move(i)
            }}
          >
            <img
              alt=""
              src={
                url.startsWith("#/nioh/")
                  ? nioBanner
                  : url.startsWith(palaceURL)
                    ? palaceChars[url.split("/")[3]]?.pic ||
                      palaceChars.cinderella.art
                    : url.startsWith("#/extra/")
                      ? covers[url.split("/")[2] as keyof typeof covers]
                      : editionAt(g, Number(url.split("/")[2]) || 0).cover
              }
            />
            <span>
              <strong>{title}</strong>
              <small>{sub}</small>
            </span>
            <CornerDownLeft />
          </a>
        ))}
        {!hits.length && (
          <p>
            {en
              ? "Try “Maruki”, “17 November”, or “Sahwit”."
              : "Coba nama lain, misalnya “Maruki”, “17 November”, atau “Sahwit”."}
          </p>
        )}
      </div>
      {!q && (
        <div className="suggest">
          {[
            "True Ending",
            "Social Stats",
            "12 April",
            "The First Turnabout",
          ].map((x) => (
            <button
              key={x}
              onClick={() => {
                search(x)
                move(0)
              }}
            >
              {x}
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}
function Stats({ item }: { item: Item }) {
  const { data, set } = useStore()
  const rank = data.ranks[item.title] || 1
  return (
    <div className="statline">
      <small>{data.lang === "en" ? "Current rank" : "Rank saat ini"}</small>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          aria-label={item.title + " rank " + n}
          aria-pressed={n === rank}
          onClick={() => set({ ranks: { ...data.ranks, [item.title]: n } })}
          className={rank >= n ? "filled" : ""}
        >
          {n}
        </button>
      ))}
    </div>
  )
}
function Instructions({ lines }: { lines: string[] }) {
  const format = (s: string) =>
    s.split("*").map((chunk, i) =>
      i % 2 ? (
        <b key={i}>{chunk}</b>
      ) : (
        <span key={i}>
          {chunk
            .split(/(Press(?: #\d+)?|Present|Examine|Move|Talk|#\d+)/g)
            .map((v, j) =>
              j % 2 ? (
                <strong
                  className={"verb " + v.split(" ")[0].toLowerCase()}
                  key={j}
                >
                  {v}
                </strong>
              ) : (
                v
              ),
            )}
        </span>
      ),
    )
  return (
    <div className="parts instructions">
      <ol>
        {lines
          .filter((l) => !l.startsWith("!"))
          .map((l, i) => (
            <li key={i}>
              <p>{format(l)}</p>
            </li>
          ))}
      </ol>
      {lines
        .filter((l) => l.startsWith("!"))
        .map((l, i) => (
          <div className="detail-note" key={i}>
            <Info />
            {rich(l.slice(1))}
          </div>
        ))}
    </div>
  )
}
function Entry({
  g,
  c,
  i,
  target,
}: {
  g: Game
  c: number
  i: number
  target: boolean
}) {
  const { data, set } = useStore()
  const en = data.lang === "en"
  const ch = g.chapters[c],
    item = ch.items[i],
    isCase = ch.type === "case",
    isTopic = ch.type === "topic"
  const [open, reveal] = useState(isTopic && target)
  useEffect(() => {
    if (data.protect && !isTopic) reveal(false)
  }, [data.protect])
  useEffect(() => {
    if (isTopic && target) reveal(true)
  }, [target, isTopic])
  const answerOpen =
    (!isTopic && !isCase) || (isCase && !data.hints && !data.protect) || open
  const key = itemKey(g, c, i),
    done = data.done.includes(key)
  const mask = done ? 3 : Number(data.marks[key + ":slots"] || 0)
  function changeMask(value: number) {
    const marks = { ...data.marks, [key + ":slots"]: String(value) }
    if ((value === 3) === done) {
      set({ marks })
      return
    }
    const edition = editionAt(g, c)
    const listing = entriesFor(edition)
    const idx = listing.findIndex((v) => v.key === key)
    const remaining = listing
      .slice(idx + 1)
      .concat(listing.slice(0, idx))
      .find((v) => !data.done.includes(v.key))
    const next = remaining ? route(g, remaining.c, remaining.i) : route(g, c, i)
    set({
      marks,
      done: toggle(data.done, key),
      last: { ...data.last, [edition.key]: done ? route(g, c, i) : next },
    })
  }
  const step = i + 1
  return (
    <article
      className={
        "entry " +
        (isTopic ? "build " : "") +
        (target ? "target " : "") +
        (done ? "done" : "")
      }
      id={"step-" + i}
    >
      <div className="entry-title">
        {!isTopic && (
          <button
            title={
              en
                ? done
                  ? "Mark as unfinished"
                  : "Mark as done"
                : done
                  ? "Batalkan selesai"
                  : "Tandai selesai"
            }
            aria-label={
              (en
                ? done
                  ? "Mark as unfinished "
                  : "Mark as done "
                : done
                  ? "Batalkan selesai "
                  : "Tandai selesai ") + item.title
            }
            aria-pressed={done}
            className="tick"
            onClick={() => changeMask(done ? 0 : 3)}
          >
            {done ? <CheckCircle2 /> : <Circle />}
          </button>
        )}
        <h3>
          {isCase && <small>{String(step).padStart(2, "0")}</small>}
          {isTopic
            ? pretty(item.title)
            : data.protect && isCase && !answerOpen
              ? (en ? "Step " : "Langkah ") + step
              : item.title}
        </h3>
        {isTopic && (
          <span className="ico">
            <ChevronDown className={open ? "flip" : ""} />
          </span>
        )}
      </div>
      {item.hint && (!isCase || (!data.protect && !answerOpen)) && (
        <div className="hint">
          {isCase && <Lightbulb />}
          {item.hint}
        </div>
      )}
      {isTopic && (
        <button
          className="expand"
          aria-label={item.title}
          aria-expanded={open}
          onClick={() => reveal(!open)}
        />
      )}
      {isCase && (!data.protect || answerOpen) && (
        <Places
          ids={routeImages(c, i)}
          anonymous={c === 8 && (i === 9 || i === 20)}
        />
      )}
      {answerOpen && isCase && <Instructions lines={item.parts} />}
      {ch.type === "month" && (
        <>
          <Warning date={item.dateKey!} />
          {data.protect && !open ? (
            <button className="reveal" onClick={() => reveal(true)}>
              {en ? "Show plans" : "Lihat kegiatan"}
            </button>
          ) : (
            <Day
              item={item}
              mask={mask}
              check={(n) => changeMask(mask ^ (1 << n))}
            />
          )}
        </>
      )}
      {isTopic && (
        <div className="build-art">
          <Portrait name={item.title} />
        </div>
      )}
      {answerOpen && isTopic && (
        <div className="parts">
          {item.parts.map((s, j) => {
            const [label, line] = s.split("|")
            return (
              <div
                key={j}
                className={
                  line ? "time " + (label === "Kelas" ? "lesson" : "") : ""
                }
              >
                {line && (
                  <span>
                    {label === "Siang" ? (
                      <Sun />
                    ) : label === "Malam" ? (
                      <Moon />
                    ) : (
                      <BookOpen />
                    )}
                    {label}
                  </span>
                )}
                <p>{rich(line || label)}</p>
              </div>
            )
          })}
        </div>
      )}
      {isCase && (data.hints || data.protect) && (
        <button
          className="reveal"
          aria-expanded={open}
          onClick={() => reveal(!open)}
        >
          {open ? <EyeOff /> : <Eye />}
          {en
            ? open
              ? "Hide answer"
              : "Show answer"
            : open
              ? "Sembunyikan jawaban"
              : "Lihat jawaban"}
        </button>
      )}
      {!isTopic && <Note id={key} />}
    </article>
  )
}
function Reader({ g, c, target }: { g: Game; c: number; target: number }) {
  const { data, set, toast } = useStore()
  const { social, twins } = useGuide()
  const ch = g.chapters[c]
  const en = data.lang === "en"
  const royal = g.id === "royal",
    isTopic = ch.type === "topic"
  const main = sections(g)
  const here = ch.items[target]
  const [showReset, reset] = useState(false)
  const [info, toggleInfo] = useState(false)
  const entry = editionAt(g, c)
  const meta = metadata(entry.key, en)
  const progress = entriesFor(entry)
  const n = progress.filter((it) => data.done.includes(it.key)).length
  const pct = percent(n, progress.length)
  const reading = data.last[entry.key]

  const monthRoute = reading || route(g)
  const groupStart = royal ? 0 : main.findIndex((v) => v.volume === ch.volume)
  const group = royal ? main : main.filter((v) => v.volume === ch.volume)
  const navItems = royal
    ? en
      ? ["Calendar", "Persona builds"]
      : ["Kalender", "Build Persona"]
    : volumes
  const url = route(g, c, here ? target : undefined)
  const [playing, play] = useState(false)
  const active = here
    ? target
    : Math.max(
        0,
        ch.items.findIndex((_, j) => !data.done.includes(itemKey(g, c, j))),
      )

  useEffect(() => {
    // A reload should not discard the next unchecked step recorded for this chapter.
    if (isTopic || reading === url || (!here && reading?.startsWith(url + "/")))
      return
    if (reading && here && data.done.includes(itemKey(g, c, target))) return
    set({ last: { ...data.last, [entry.key]: url } })
  }, [url, data.slot])
  const phases = [...new Set(ch.items.map((it) => it.phase))]
  const jump = (value: string) => {
    if (value === location.hash)
      document.getElementById("step-" + target)?.scrollIntoView()
    else if (value) location.hash = value
  }
  if (playing)
    return (
      <main className="wrap reader focusplay">
        <div className="rail">
          <button onClick={() => play(false)}>
            × {en ? "Exit" : "Keluar"}
          </button>
          <b>
            {ch.name} · {active + 1}/{ch.items.length}
          </b>
        </div>
        <Entry key={active} g={g} c={c} i={active} target />
        <div className="rail">
          <button
            disabled={!active}
            onClick={() => jump(route(g, c, active - 1))}
          >
            ← {en ? "Previous" : "Sebelumnya"}
          </button>
          {active + 1 < ch.items.length ? (
            <button onClick={() => jump(route(g, c, active + 1))}>
              {en ? "Next" : "Lanjut"} →
            </button>
          ) : (
            <button onClick={() => play(false)}>
              {en ? "Finish" : "Selesai"}
            </button>
          )}
        </div>
      </main>
    )
  return (
    <main className={"wrap reader " + g.id + " slide-" + entry.key}>
      <div className="crumb">
        <a href="#/panduan">
          <ArrowLeft />
          {en ? "All guides" : "Semua Panduan"}
        </a>
        <ChevronRight />
        <span>{entry.title}</span>
      </div>
      <section className="reader-head">
        <img className="reader-bg" src={photo(g, true)} alt="" />
        <div className="reader-fade" />
        <img className="mini-cover" src={meta.cover || entry.cover} alt="" />
        <div className="reader-intro">
          <div className="eyebrow">
            {royal
              ? en
                ? "True ending route"
                : "Rute true ending"
              : `Phoenix Wright · Game ${(ch.volume ?? 0) + 1} ${en ? "of" : "dari"} 3`}
          </div>
          <h1>{meta.title || (royal ? g.title : volumes[ch.volume!])}</h1>
          <div className="progress">
            <span>
              <i style={{ width: pct + "%" }} />
            </span>
            {pct}% <em>·</em> {n} {en ? "of" : "dari"} {progress.length}{" "}
            {en ? "steps" : "langkah"}
          </div>
        </div>
        <Save entry={entry} hero />
      </section>
      <Toolbox
        g={g}
        c={c}
        play={() => {
          play(true)
          jump(route(g, c, active))
          window.scrollTo(0, 0)
        }}
      />
      <div className={"tabs " + (royal ? "" : "volume-tabs")}>
        {navItems.map((v, i) => (
          <a
            className={
              (
                royal
                  ? i === 0
                    ? !isTopic
                    : c === main.length + i - 1
                  : ch.volume === i
              )
                ? "selected"
                : ""
            }
            key={v}
            aria-label={royal ? v : "Game " + (i + 1) + " · " + v}
            href={
              !royal
                ? route(
                    g,
                    main.findIndex((t) => t.volume === i),
                  )
                : i
                  ? route(g, main.length + i - 1)
                  : isTopic
                    ? monthRoute
                    : route(g, c)
            }
          >
            {!royal && <span className="vol-no">{i + 1}</span>}
            <span>
              {!royal && i === 2 ? (
                <>
                  <span>Trials </span>
                  <span className="amp">&amp; </span>
                  <span className="and">and </span>Tribulations
                </>
              ) : (
                v
              )}
            </span>
          </a>
        ))}
        <button
          aria-label={en ? "About & sources" : "Info & sumber"}
          className="sources"
          onClick={() => toggleInfo(true)}
        >
          <Info /> <span>{en ? "About & sources" : "Info & sumber"}</span>
        </button>
      </div>
      <div className="reader-grid">
        <aside>
          <div className="sidebox">
            <h3>
              {en
                ? royal
                  ? "Calendar"
                  : "Cases"
                : royal
                  ? "Kalender"
                  : "Daftar kasus"}
            </h3>
            {group.map((t, idx) => {
              const j = groupStart + idx
              const count = t.items.filter((_, k) =>
                data.done.includes(itemKey(g, j, k)),
              ).length
              return (
                <a
                  className={j === c ? "chosen" : ""}
                  key={j}
                  href={route(g, j)}
                >
                  <small>{String(idx + 1).padStart(2, "0")}</small>
                  {t.name}
                  {count === t.items.length ? <Check /> : <ChevronRight />}
                </a>
              )
            })}
            <button className="reseter" onClick={() => reset(true)}>
              <RotateCcw />
              {en ? "Reset progress" : "Reset progres"}
            </button>
          </div>
        </aside>
        <div className="reading">
          <div className="mobile-jump">
            <label className="select">
              <select
                aria-label={
                  en
                    ? royal
                      ? "Pick a month"
                      : "Pick a case"
                    : royal
                      ? "Pilih bulan"
                      : "Pilih kasus"
                }
                value={isTopic ? "" : route(g, c)}
                onChange={(e) => jump(e.target.value)}
              >
                {isTopic && (
                  <option disabled value="">
                    {en ? "Pick a month" : "Pilih bulan"}
                  </option>
                )}
                {group.map((v, j) => (
                  <option key={j} value={route(g, groupStart + j)}>
                    {royal ? v.name : v.subtitle + " · " + v.name}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </label>
            <button
              aria-label={en ? "Reset progress" : "Reset progres"}
              className="ico"
              onClick={() => reset(true)}
            >
              <RotateCcw />
            </button>
          </div>

          <div className="ch-head">
            <div>
              <small>
                {ch.type === "month"
                  ? ch.subtitle
                  : royal
                    ? "Persona 5 Royal"
                    : ch.subtitle}
              </small>
              <h2>{ch.name}</h2>
            </div>
            {!isTopic && (
              <label className="select">
                {royal ? <CalendarDays /> : <Scale />}
                <select
                  aria-label={
                    en
                      ? royal
                        ? "Jump to date"
                        : "Pick a stage"
                      : royal
                        ? "Lompat ke tanggal"
                        : "Pilih tahap"
                  }
                  value=""
                  onChange={(e) => jump(e.target.value)}
                >
                  <option value="" disabled>
                    {en
                      ? royal
                        ? "Pick a date"
                        : "Pick a stage"
                      : royal
                        ? "Pilih tanggal"
                        : "Pilih tahap"}
                  </option>
                  {royal
                    ? ch.items.map((it, j) => (
                        <option key={j} value={route(g, c, j)}>
                          {it.title}
                        </option>
                      ))
                    : phases.map((p, j) => (
                        <option
                          key={j}
                          value={route(
                            g,
                            c,
                            ch.items.findIndex((it) => it.phase === p),
                          )}
                        >
                          {p || ""}
                        </option>
                      ))}
                </select>
                <ChevronDown />
              </label>
            )}
          </div>
          {!royal && ch.intro && !data.protect && (
            <p className="intro">{ch.intro}</p>
          )}
          {royal ? (
            <p className="intro">
              {data.protect && !isTopic
                ? en
                  ? "Open one day at a time."
                  : "Buka kegiatan satu hari dulu."
                : ch.intro}
            </p>
          ) : (
            <div className="hint-mode">
              <span>
                <Lightbulb />
                {en ? "Hints first" : "Petunjuk dulu"}
              </span>
              <button
                role="switch"
                aria-checked={data.hints}
                aria-label={en ? "Hints first" : "Petunjuk dulu"}
                onClick={() => set({ hints: !data.hints, protect: false })}
              >
                <i />
              </button>
            </div>
          )}
          {!royal && (
            <details className="readtips">
              <summary>
                {en
                  ? "How to investigate and question witnesses"
                  : "Cara investigasi dan membaca kesaksian"}
              </summary>
              {en ? (
                <>
                  <p>
                    Use <b>Move</b> to switch locations. Missing a spot? Go back
                    one room. Pick <b>Talk</b> and work through each new topic.
                    Tap <b>Examine</b> and pan across the room for clues.
                  </p>
                  <p>
                    <b>Press #3</b> means press the third line of testimony.
                    Count again if the witness changes their story. To{" "}
                    <b>Present</b>, stop on the line that doesn’t add up, open
                    the Court Record, and choose your evidence.
                  </p>
                  {ch.volume !== 0 && (
                    <p>
                      Pick <b>Profiles</b> to show someone’s face. If you spot a
                      Psyche-Lock, gather your evidence first. Show the witness{" "}
                      <b>Maya’s Magatama</b> and work through the clues. Once
                      the lock breaks, ask about the topic again.
                    </p>
                  )}
                  <p>Want all the answers right away? Turn off Hints first.</p>
                </>
              ) : (
                <>
                  <p>
                    <b>Move</b> untuk pindah lokasi. Kalau tujuan tidak muncul,
                    kembali ke ruang penghubung. <b>Talk</b> sampai topik baru
                    habis. Pilih <b>Examine</b> lalu geser layar untuk mencari
                    benda di sisi lain.
                  </p>
                  <p>
                    <b>Press #3</b> berarti desak kalimat ketiga saat
                    Cross-Examination. Setelah revisi, cocokkan isinya dan
                    hitung ulang dari awal. Untuk <b>Present</b>, berhenti pada
                    kalimat yang bertentangan, buka Court Record, pilih bukti
                    dan konfirmasi.
                  </p>
                  {ch.volume !== 0 && (
                    <p>
                      Buka tab <b>Profiles</b> untuk menunjukkan orang. Jika
                      gembok muncul, selesaikan dulu pencarian bukti. Present{" "}
                      <b>Maya’s Magatama</b> kepada saksi saat investigasi,
                      ikuti urutan bukti lalu pilih Talk lagi pada topik yang
                      terbuka.
                    </p>
                  )}
                  <p>
                    Matikan Petunjuk dulu untuk langsung membaca semua jawaban.
                    Masing-masing nomor langkah bisa kamu temukan lewat menu di
                    bawah.
                  </p>
                </>
              )}
            </details>
          )}
          {royal && !isTopic && (
            <div className="calendar-tools">
              <details
                className="readtips tracker"
                id="stats"
                open={location.hash.endsWith("/stats") || undefined}
              >
                <summary>
                  <ChartNoAxesColumn />
                  Social Stats
                  <ChevronDown />
                </summary>
                <p>{social.intro}</p>
                {social.items.map((it) => (
                  <div className="rank-row" key={it.title}>
                    <strong>
                      {it.title} · {it.hint}
                    </strong>
                    <Stats item={it} />
                    <p>{it.parts.join(" ")}</p>
                  </div>
                ))}
              </details>
              <Directory />
              <details className="readtips shortcut">
                <summary>
                  <Map />
                  {en ? "Jump to a mission" : "Lompat ke misi"}
                  <ChevronDown />
                </summary>
                {[
                  [
                    "Palace",
                    [
                      "4/22",
                      "5/20",
                      "6/26",
                      "7/26",
                      "9/29",
                      "11/14",
                      "12/12",
                      "12/24",
                      "1/27",
                    ],
                  ],
                  [
                    "True ending",
                    [
                      "5/13",
                      "7/8",
                      "9/23",
                      "11/17",
                      "11/20",
                      "12/24",
                      "1/9",
                      "2/2",
                    ],
                  ],
                  ["Strength · Velvet Room", twins.map((t) => t.when)],
                ].map(([label, dates]) => (
                  <div key={String(label)}>
                    <b>{label}</b>
                    <div>
                      {(dates as string[]).map((date, k) => {
                        const ci = main.findIndex((ch) =>
                          ch.items.some((i) => i.dateKey === date),
                        )
                        const ii = main[ci].items.findIndex(
                          (it) => it.dateKey === date,
                        )
                        return (
                          <a href={route(g, ci, ii)} key={date}>
                            {label === "Palace"
                              ? [
                                  "Kamoshida",
                                  "Madarame",
                                  "Kaneshiro",
                                  "Futaba",
                                  "Okumura",
                                  "Sae",
                                  "Shido",
                                  "Depths",
                                  en ? "Laboratory" : "Laboratorium",
                                ][k]
                              : label === "True ending"
                                ? main[ci].items[ii].title
                                : k + 1 + " · " + pretty(twins[k].result)}
                          </a>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </details>
              <details className="readtips">
                <summary>
                  <BookOpen />
                  {en ? "Quick tips" : "Cara pakai"}
                  <ChevronDown />
                </summary>
                <p>
                  {en
                    ? "Rank 2 → 3 means you’re at rank 2 now. Change the rank on the card if your schedule differs. Count replies from the top, starting at 1, including phone calls. Any means every reply works here. Bring a Persona with the same Arcana as your Confidant. Look for UP on the map. If they’re not ready, use Affinity Reading after Fortune 5 or move an optional activity."
                    : "Rank 2 → 3 berarti kamu sekarang di rank 2. Pilih rank lain di kartu jika jadwal berbeda. Hitung jawaban mulai 1 dari atas, termasuk telepon bila muncul. Bebas berarti semua opsi setara untuk langkah itu. Bawa Persona dengan Arcana yang sama sebelum bertemu Confidant. Periksa tanda UP di peta. Jika belum siap, gunakan Affinity Reading setelah Fortune 5 atau geser kegiatan opsional."}
                </p>
                <p>
                  {en
                    ? "Before spending time, check the crossword, your plant and Sunday Aojiru. After Temperance 10, call Kawakami for a massage when you return from the Metaverse. This schedule assumes you visit Palaces as planned. Put deadlines first, then Maruki, then your lowest stat."
                    : "Sebelum menghabiskan waktu, cek TTS, tanaman, dan Aojiru hari Minggu. Saat pulang dari Metaverse, gunakan pijat Kawakami setelah Temperance 10. Jadwal mengasumsikan kamu masuk Palace sesuai rencana. Utamakan tenggat, Maruki, lalu stat terendah."}
                </p>
              </details>
            </div>
          )}
          {!royal && (
            <div className="quickstep">
              <label className="select">
                <BookOpen />
                <select
                  aria-label={
                    en
                      ? "Pick a location or testimony"
                      : "Pilih lokasi atau kesaksian"
                  }
                  value=""
                  onChange={(e) => jump(e.target.value)}
                >
                  <option value="" disabled>
                    {en
                      ? "Jump to a location or testimony…"
                      : "Lompat ke lokasi atau kesaksian…"}
                  </option>
                  {phases.map((p) => (
                    <optgroup label={p || ""} key={p}>
                      {ch.items.map((it, j) =>
                        it.phase === p ? (
                          <option key={j} value={route(g, c, j)}>
                            {String(j + 1).padStart(2, "0")} ·{" "}
                            {data.protect ? "…" : it.title}
                          </option>
                        ) : null,
                      )}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown />
              </label>
              <span>
                {
                  ch.items.filter((_, j) =>
                    data.done.includes(itemKey(g, c, j)),
                  ).length
                }{" "}
                / {ch.items.length}
              </span>
            </div>
          )}
          {ch.items.map((it, j) => (
            <div key={c + "-" + j}>
              {it.phase && ch.items[j - 1]?.phase !== it.phase && (
                <h3 className="phase">
                  {/Sidang|Trial/.test(it.phase) ? <Gavel /> : <Search />}
                  {it.phase}
                </h3>
              )}
              <Entry g={g} c={c} i={j} target={here === it} />
            </div>
          ))}
          {!isTopic && (
            <div className="bottom-nav">
              {c > 0 ? (
                <a className="text-btn" href={route(g, c - 1)}>
                  <ArrowLeft />
                  {en ? "Previous" : "Sebelumnya"}
                </a>
              ) : (
                <span />
              )}
              {c + 1 < main.length ? (
                <a className="btn" href={route(g, c + 1)}>
                  {royal
                    ? main[c + 1].name
                    : main[c + 1].volume === ch.volume
                      ? main[c + 1].subtitle
                      : "Game " + (main[c + 1].volume! + 1)}
                  <ArrowRight />
                </a>
              ) : (
                <a className="btn" href="#/panduan">
                  {en ? "All guides" : "Koleksi"}
                  <ArrowRight />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
      <UpButton />
      {showReset && (
        <Modal
          title={en ? "Reset progress?" : "Reset progres?"}
          close={() => reset(false)}
        >
          <p>
            {en ? (
              <>
                This clears your checkmarks, {royal ? "Social Stats, " : ""}and
                reading spot for {entry.title} in this browser. Your bookmarks
                stay saved.
              </>
            ) : (
              <>
                Semua centang{royal ? ", rank Social Stats" : ""} dan posisi
                terakhir di {entry.title} akan dihapus dari browser ini.
                Bookmark tetap tersimpan.
              </>
            )}
          </p>
          <div className="actions">
            <button className="btn" onClick={() => reset(false)}>
              {en ? "Cancel" : "Batal"}
            </button>
            <button
              className="text-btn"
              onClick={() => {
                set({
                  last: { ...data.last, [entry.key]: undefined },
                  done: data.done.filter(
                    (s) => !progress.some((row) => row.key === s),
                  ),
                  marks: Object.fromEntries(
                    Object.entries(data.marks).filter(
                      ([k]) =>
                        !(royal && k.startsWith("royal:")) &&
                        !progress.some((row) => k.startsWith(row.key + ":")),
                    ),
                  ),
                  ...(royal ? { ranks: {} } : {}),
                })
                reset(false)
                location.hash = firstPage(entry)
                toast(en ? "Progress cleared" : "Progres direset")
              }}
            >
              {en ? "Reset progress" : "Reset progres"}
            </button>
          </div>
        </Modal>
      )}
      {info && (
        <Modal
          title={en ? "About & sources" : "Info & sumber"}
          close={() => toggleInfo(false)}
        >
          {en ? (
            <>
              <p>
                {royal
                  ? "Playing Royal for the first time? Start with the calendar. If you fall behind, use a spare day to catch up."
                  : "Each game has its own case list. Pick a trial or investigation, then jump straight to the witness or location you need."}
              </p>
              <p>
                Switch between ID and EN anytime. Your progress stays in this
                browser.
              </p>
            </>
          ) : (
            <>
              <p>
                {royal
                  ? "Rute New Game versi Royal. Target rank bersifat panduan dan bergantung pada aktivitas serta jawabanmu. Gunakan hari cadangan untuk mengejar target."
                  : "Semua 14 kasus dalam Ace Attorney Trilogy, dari The First Turnabout sampai Bridge to the Turnabout. Tekan semua topik Talk yang baru. Press untuk mendesak saksi, Present untuk mengajukan bukti. Hitung nomor dari awal kesaksian aktif setelah revisi. Nama bukti dan posisi baris bisa sedikit berbeda antarversi."}
              </p>
              <p>
                Centang untuk mencatat progres di browser ini. Buka panduan dari
                koleksi untuk kembali ke langkah berikutnya.
              </p>
            </>
          )}
          <div className="links">
            {g.links.map(([s, url]) => (
              <a href={url} target="_blank" rel="noreferrer" key={s}>
                {en
                  ? s
                      .split("•")
                      .at(-1)!
                      .trim()
                      .replace(" di Steam", " on Steam") +
                    " · " +
                    (royal
                      ? [
                          "Calendar",
                          "Confidants",
                          "January",
                          "Maruki’s answers",
                          "Relationships",
                          "Twin requests",
                          "Fusion recipes",
                          "Persona stats",
                          "Maps (Japanese)",
                          "Palace art",
                          "Builds",
                          "Crosswords",
                          "Social Stats",
                          "Class answers",
                          "Endings",
                          "Maruki",
                          "Akechi",
                          "Bank codes",
                          "Okumura",
                          "Laboratory",
                          "Game art",
                        ][g.links.findIndex((link) => link[0] === s)]
                      : s.split("•")[0])
                  : s}
                <ExternalLink />
              </a>
            ))}
          </div>
        </Modal>
      )}
    </main>
  )
}
function UpButton() {
  const [visible, show] = useState(window.scrollY > 430)
  useEffect(() => {
    const onScroll = () => show(window.scrollY > 430)
    onScroll()
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return visible ? (
    <button
      className="ico up"
      aria-label="Ke atas"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      <ChevronsUp />
    </button>
  ) : null
}
function App() {
  const [data, write] = useState<Data>(initial)
  const [hash, change] = useState(location.hash)
  const [back, remember] = useState("")
  const previous = useRef(location.hash)
  useLayoutEffect(() => {
    if (
      previous.current !== hash &&
      /^#\/(royal|wright|extra)\//.test(previous.current)
    )
      remember(previous.current)
    previous.current = hash
  }, [hash])

  const [finding, find] = useState(false)
  const [notice, say] = useState("")
  const [bad, failed] = useState(false)
  const [_, id = "", index, step] = hash.split("/")
  const catalog = catalogs[data.lang]
  const g = catalog.games.find((g) => g.id === id)
  const page =
    id === "nioh"
      ? "panduan"
      : id === "gacha"
        ? "gacha"
        : g
          ? "panduan"
          : ["tersimpan", "panduan"].includes(id)
            ? id
            : ""
  const legacy = g?.id === "royal" && ["12", "13", "14"].includes(index)
  const mapped =
    index === "13"
      ? [
          "5/13",
          "6/21",
          "9/23",
          "11/2",
          "11/20",
          "8/20",
          "12/24",
          "1/9",
          "2/2",
        ][Number(step)] || "11/20"
      : [
          "4/22",
          "5/20",
          "6/26",
          "7/26",
          "9/29",
          "11/14",
          "12/12",
          "12/24",
          "1/27",
        ][Number(step)] || "4/22"
  const c =
    g?.id === "royal" && index === "build"
      ? 12
      : legacy
        ? index === "12"
          ? 0
          : g.chapters.findIndex((ch) =>
              ch.items.some((it) => it.dateKey === mapped),
            )
        : g && g.chapters[Number(index)]
          ? Number(index)
          : 0
  const target = legacy
    ? index === "12"
      ? NaN
      : g.chapters[c].items.findIndex((it) => it.dateKey === mapped)
    : Number(step)
  useLayoutEffect(() => {
    function listen() {
      change(location.hash)
      find(false)
    }
    function keys(e: KeyboardEvent) {
      if (e.defaultPrevented || document.querySelector("dialog[open]")) return
      if (
        (e.key === "/" &&
          !["INPUT", "TEXTAREA", "SELECT"].includes(
            (e.target as HTMLElement).tagName,
          )) ||
        ((e.ctrlKey || e.metaKey) && e.key === "k")
      ) {
        e.preventDefault()
        find(true)
      }
    }
    window.addEventListener("hashchange", listen)
    window.addEventListener("keydown", keys)
    return () => {
      window.removeEventListener("hashchange", listen)
      window.removeEventListener("keydown", keys)
    }
  }, [])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = data.theme
    document.documentElement.lang = data.lang
    try {
      localStorage.setItem(storageKey, JSON.stringify(data))
    } catch {
      failed(true)
    }
  }, [data])
  const en = data.lang === "en"
  useLayoutEffect(() => {
    document.title =
      (id === "nioh"
        ? "Nioh"
        : id === "gacha"
          ? [palaceCast.find((c) => c.id === step)?.name, "Silver Palace"]
              .filter(Boolean)
              .join(" · ")
          : id === "extra"
            ? catalog.extras.find((b) => b.key === index)?.title || "Guiding"
            : g
              ? editionAt(g, c).title + " · " + g.chapters[c].name
              : page === "tersimpan"
                ? en
                  ? "Saved"
                  : "Tersimpan"
                : page
                  ? en
                    ? "All guides"
                    : "Semua Panduan"
                  : en
                    ? "Game guides"
                    : "Panduan Game") + " — Guiding"
  }, [hash, en])
  useLayoutEffect(() => {
    const el = document.getElementById(
      step === "stats" || (g?.id === "royal" && index === "12")
        ? "stats"
        : "step-" + target,
    )
    if (el instanceof HTMLDetailsElement) el.open = true
    if (document.querySelector(".focusplay")) window.scrollTo(0, 0)
    else if (el) el.scrollIntoView({ block: "start" })
    else window.scrollTo(0, 0)
  }, [hash])
  useEffect(() => {
    if (!notice) return
    let t = setTimeout(() => say(""), 2300)
    return () => clearTimeout(t)
  }, [notice])
  return (
    <GuideContext.Provider value={catalog}>
      <State.Provider
        value={{ data, set: (p) => write((d) => ({ ...d, ...p })), toast: say }}
      >
        <Header page={page} search={() => find(true)} />
        {bad && (
          <p role="alert" className="wrap">
            {en
              ? "Browser storage is off. Your progress will only last until you close this page."
              : "Penyimpanan browser nonaktif. Progres hanya tersedia selama halaman ini terbuka."}
          </p>
        )}
        {back && back !== hash && (g || id === "extra") && (
          <a className="jumpback" href={back}>
            ↶ {en ? "Quick back" : "Kembali cepat"}
          </a>
        )}
        {id === "nioh" ? (
          <Nioh key={hash} index={index} focus={step} />
        ) : id === "gacha" ? (
          <Silver view={step || ""} tab={hash.split("/")[4] || "build"} />
        ) : id === "extra" ? (
          <Extra id={index} />
        ) : g ? (
          <Reader key={g.id + c} g={g} c={c} target={target} />
        ) : (
          <Library key={page} page={page} />
        )}
        <Feedback key={"feedback-" + hash} />
        <footer className="wrap">
          <span>© Guiding</span>
          <span>
            {en
              ? "Games and artwork belong to their publishers."
              : "Hak cipta game dan artwork milik penerbit masing-masing."}
          </span>
        </footer>
        {finding && <Finder close={() => find(false)} />}
        {notice && (
          <div role="status" className="toast">
            <CheckCircle2 />
            {notice}
          </div>
        )}
      </State.Provider>
    </GuideContext.Provider>
  )
}
if (
  import.meta.env.PROD &&
  location.protocol !== "file:" &&
  "serviceWorker" in navigator
)
  navigator.serviceWorker.register("./sw.js").catch(() => {})
createRoot(document.getElementById("root")!).render(<App />)
