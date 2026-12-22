import { useState, type CSSProperties } from "react"
import {
  ArrowRight,
  Bookmark,
  ChevronRight,
  Search,
  Star,
  Sparkles,
  Users,
  Layers,
  Swords,
  CircleHelp,
  ChevronDown,
  Check,
  Heart,
  ArrowLeftRight,
  Boxes,
  ChartNoAxesColumn,
  Zap,
} from "lucide-react"
import { useMarks, useStore, toggle } from "../../guest"
import {
  all,
  base,
  chars,
  gear,
  colors,
  roles,
  tiers,
  types,
  notes,
  motiveNotes,
  type Agent,
} from "./silver"
import { Stats, Materials, Skills } from "./SilverTools"
import "./silver.css"

const url = (c: Agent) => base + "/" + c.id
const accent = (c: Agent) => ({ "--glow": colors[c.element] }) as CSSProperties
function SaveGame() {
  const { data, set } = useStore(),
    en = data.lang === "en",
    on = data.saved.includes("silver-palace")
  return (
    <button
      className="sp-save"
      type="button"
      aria-label={en ? "Save Silver Palace" : "Simpan Silver Palace"}
      aria-pressed={on}
      onClick={() => set({ saved: toggle(data.saved, "silver-palace") })}
    >
      <Bookmark fill={on ? "currentColor" : "none"} />
    </button>
  )
}
export function SilverCard() {
  const { en } = useMarks()
  return (
    <section className="sp-entry">
      <img src={chars.cinderella.art} alt="" />
      <div>
        <div className="sp-label">
          <Sparkles /> Gacha · 1.0
        </div>
        <a href={base}>
          Silver Palace <ArrowRight />
        </a>
        <p>
          {en
            ? "20 characters · Builds, teams and materials"
            : "20 karakter · Build, tim, dan material"}
        </p>
      </div>
      <SaveGame />
    </section>
  )
}
function Tier({ c }: { c: Agent }) {
  return <span className={"sp-grade grade-" + c.tier}>{c.tier}</span>
}
function Portrait({ c }: { c: Agent }) {
  return (
    <a className="sp-portrait" style={accent(c)} href={url(c)}>
      <div>
        <img src={c.pic} alt="" loading="lazy" />
        <Tier c={c} />
        <span>
          {c.star}
          <Star fill="currentColor" />
        </span>
      </div>
      <strong>{c.name}</strong>
      <small>
        <i />
        {c.element} · {roles(c)}
      </small>
    </a>
  )
}
function Roster({ list }: { list: boolean }) {
  const { en, m } = useMarks()
  const [query, search] = useState(""),
    [role, choose] = useState(""),
    [el, pick] = useState(""),
    [rating, rate] = useState(""),
    [fav, only] = useState(false)
  const visible = all.filter(
    (c) =>
      (!role || roles(c) === role) &&
      (!el || el === c.element) &&
      (!rating || rating === String(c.star)) &&
      (!fav || m["sp:fav:" + c.id]) &&
      [c.name, c.identity, c.role, c.weapon, ...c.motives.map((x) => x[0])]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  return (
    <>
      <div className="sp-heading">
        <h2>
          {list ? "Tier List" : en ? "Characters" : "Karakter"}{" "}
          <span>{visible.length}</span>
        </h2>
        <button
          className="sp-toggle"
          aria-pressed={fav}
          onClick={() => only(!fav)}
        >
          <Heart fill={fav ? "currentColor" : "none"} />
          {en ? "Favorites" : "Favorit"}
        </button>
      </div>
      {list && (
        <p>
          {en
            ? "Version 1.0 · Overall ratings from Tooltip.GG. Compare within a role before replacing a teammate."
            : "Versi 1.0 · Peringkat umum dari Tooltip.GG. Bandingkan karakter dengan peran yang sama sebelum ganti anggota tim."}
        </p>
      )}
      <div className="sp-tools">
        <label>
          <Search />
          <input
            type="search"
            aria-label={en ? "Find a character" : "Cari karakter"}
            value={query}
            placeholder={
              en ? "Name, role or Motive…" : "Nama, peran, atau Motive…"
            }
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          value={el}
          aria-label={en ? "Element" : "Elemen"}
          onChange={(e) => pick(e.target.value)}
        >
          <option value="">{en ? "Element" : "Elemen"}</option>
          {[...new Set(all.map((x) => x.element))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label={en ? "Role" : "Peran"}
          value={role}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">{en ? "Role" : "Peran"}</option>
          {[...new Set(all.map(roles))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label={en ? "Rarity" : "Raritas"}
          value={rating}
          onChange={(e) => rate(e.target.value)}
        >
          <option value="">{en ? "Rarity" : "Raritas"}</option>
          <option value="5">5 ★</option>
          <option value="4">4 ★</option>
        </select>
      </div>
      {!visible.length && (
        <div className="sp-box">
          <p>
            {fav
              ? en
                ? "Tap the heart on a character page to save them."
                : "Tekan ikon hati di profil karakter untuk menyimpannya di sini."
              : en
                ? "No matches."
                : "Karakter nggak ditemukan."}
          </p>
          <button
            className="sp-toggle"
            onClick={() => {
              only(false)
              pick("")
              choose("")
              rate("")
              search("")
            }}
          >
            Reset filter
          </button>
        </div>
      )}
      {list ? (
        tiers.map((t) => {
          const matching = visible.filter((x) => x.tier === t)
          return matching.length ? (
            <div className="sp-tierrow" key={t}>
              <Tier c={matching[0]} />
              <div className="sp-grid">
                {matching.map((c) => (
                  <Portrait key={c.id} c={c} />
                ))}
              </div>
            </div>
          ) : null
        })
      ) : (
        <div className="sp-grid">
          {visible.map((c) => (
            <Portrait key={c.id} c={c} />
          ))}
        </div>
      )}
    </>
  )
}
function Team({
  c,
  team,
  title,
}: {
  c: Agent
  team: string[][]
  title: string
}) {
  const { en } = useMarks()
  const initial = team.map((v) => v[0])
  const [selected, change] = useState(initial)
  const different = selected.some((v, i) => v !== initial[i])
  return (
    <div className="sp-box sp-team">
      <div className="sp-heading">
        <h3>{title}</h3>
        {different && (
          <button className="sp-link" onClick={() => change(initial)}>
            Reset
          </button>
        )}
      </div>
      <div className="sp-party">
        {selected.map((member, i) => {
          const agent = chars[member],
            pos = roles(chars[initial[i]])
          const subs = Array.from(
            new Set([
              ...team[i],
              ...c.teams.flatMap((t) =>
                t.filter((v) => roles(chars[v[0]]) === pos).flat(),
              ),
              ...all.filter((x) => roles(x) === pos).map((x) => x.id),
            ]),
          ).filter((id) => !selected.includes(id) || id === member)
          return (
            <div key={i} style={accent(agent)}>
              <a href={url(agent)}>
                <img src={agent.pic} alt="" />
                <strong>{agent.name}</strong>
                <small>
                  {roles(agent)} · {agent.element}
                </small>
              </a>
              {initial[i] !== c.id && subs.length > 1 ? (
                <label>
                  <ArrowLeftRight />
                  <select
                    aria-label={(en ? "Swap " : "Ganti ") + agent.name}
                    value={member}
                    onChange={(e) =>
                      change(
                        selected.map((x, j) => (i === j ? e.target.value : x)),
                      )
                    }
                  >
                    {subs.map((id) => (
                      <option key={id} value={id}>
                        {id === member
                          ? en
                            ? "Swap"
                            : "Ganti"
                          : chars[id].name + " · " + chars[id].star + "★"}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <small className="sp-key">
                  <Check />
                  {en ? "Core" : "Inti"}
                </small>
              )}
            </div>
          )
        })}
      </div>
      {different ? (
        <p>
          {en
            ? "Custom lineup. Check elemental buffs after a swap."
            : "Tim racikanmu. Cek lagi kecocokan buff elemen setelah ganti anggota."}
        </p>
      ) : (
        <p>{teamHint(selected, en)}</p>
      )}
    </div>
  )
}
function teamHint(s: string[], en: boolean) {
  const dps = chars[s[0]].name,
    br = s.find((id) => roles(chars[id]) === "Breaker")
  if (
    s.includes("cinderella") &&
    s.includes("cordelia") &&
    s.includes("susan") &&
    s.every((x) => x === "cinderella" || chars[x].star === 4)
  )
    return en
      ? "Use Susan’s buff before switching to Cordelia. Stun, then spend Cinderella’s Ultimate. The other three are all 4★."
      : "Aktifkan buff Susan sebelum masuk ke Cordelia. Picu stun, lalu pakai Ultimate Cinderella. Ketiga pendampingnya 4★."
  if (s.includes("rex") && s.includes("grimm"))
    return en
      ? "Use Grimm’s Skill twice before you bring in Rex to capitalize on Fulmen damage."
      : "Tekan Skill Grimm dua kali sebelum Rex masuk supaya damage Fulmen lebih besar."
  if (br && br !== s[0])
    return en
      ? "Set up team buffs, build stun with " +
          chars[br].name +
          ", then switch to " +
          dps +
          " for the damage window."
      : "Aktifkan buff tim. Pakai " +
          chars[br].name +
          " untuk memicu stun, lalu masuk dengan " +
          dps +
          " saat musuh lengah."
  return en
    ? "Rotate supports first. Keep " +
        dps +
        " on the field while buffs are active."
    : "Pakai skill pendukung dulu. Biarkan " +
        dps +
        " menyerang selama buff masih aktif."
}
function Teams({ agent }: { agent?: Agent }) {
  const { en } = useMarks(),
    [id, pick] = useState("cinderella")
  const c = agent || chars[id]
  const teams = [...c.teams]
  const low = teams.findIndex(
    (t, i) => i > 0 && t.every(([x]) => x === c.id || chars[x].star === 4),
  )
  if (low > 1) teams.splice(1, 0, ...teams.splice(low, 1))
  return (
    <>
      <div className="sp-heading">
        <h2>Best Teams</h2>
        {!agent && (
          <select
            aria-label={en ? "Core character" : "Karakter inti"}
            value={id}
            onChange={(e) => pick(e.target.value)}
          >
            {all.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <p>
        {en
          ? "Keep the core and swap teammates by role. Tap a portrait to open its build."
          : "Pilih Ganti buat cari pengganti sesuai peran. Tekan foto untuk buka build karakter."}
      </p>
      <div className="sp-duo">
        {teams.map((t, i) => (
          <Team
            key={c.id + i}
            c={c}
            team={t}
            title={
              i === 0
                ? en
                  ? "Top pick"
                  : "Rekomendasi utama"
                : i === 1 && low > 0
                  ? en
                    ? "Budget · 4★ teammates"
                    : "Hemat · pendamping 4★"
                  : (en ? "Alternative " : "Alternatif ") + i
            }
          />
        ))}
      </div>
    </>
  )
}
function Equipment({ c }: { c: Agent }) {
  const { en } = useMarks()
  const [budget, limit] = useState(false)
  const order = c.motives.map(([name, badge], idx) => ({
    name,
    badge,
    idx,
    g: gear[name],
  }))
  return (
    <div className="sp-cols">
      <div>
        <div className="sp-heading">
          <h2>{en ? "Best Motives" : "Motive terbaik"}</h2>
          <button
            className="sp-toggle"
            aria-pressed={budget}
            onClick={() => limit(!budget)}
          >
            {budget && <Check />}
            {en ? "Budget only" : "Hemat saja"}
          </button>
        </div>
        <p>
          {en
            ? "Ranked for this character. Values show Lv. 80 and Attunement 1. Only matching Identities activate the passive."
            : "Urut dari yang paling cocok. Angka pakai Lv. 80 dan Attunement 1. Pasif aktif kalau Identity sama."}
        </p>
        <div className="sp-stack">
          {order
            .filter(({ g }) => !budget || g.star <= 4 || g.free)
            .map(({ name, badge, idx, g }) => {
              const short = name.replace(/^The | Mystery$/g, "")
              const note = motiveNotes[short]
              const free = g.free
              return (
                <div
                  key={name}
                  className={"sp-box sp-motive" + (!idx ? " best" : "")}
                >
                  <div className="sp-art">
                    <img alt="" src={g.img} />
                    <b>#{idx + 1}</b>
                  </div>
                  <div>
                    <div className="sp-tags">
                      <span className="sp-rarity">{g.star} ★</span>
                      {!idx && <span>{en ? "Best pick" : "Utama"}</span>}
                      {badge && (
                        <span>
                          {badge === "budget"
                            ? en
                              ? "Budget"
                              : "Hemat"
                            : "Signature"}
                        </span>
                      )}
                      {free && <span>F2P · {free}</span>}
                    </div>
                    <h3>{name}</h3>
                    <p className="sp-values">
                      ATK {g.atk} · HP {g.hp} · {g.bonus}
                    </p>
                    {note && <p>{note[+en]}</p>}
                  </div>
                </div>
              )
            })}
        </div>
        <p className="sp-caption">
          {en
            ? "Budget options can still require pulls. Event rewards depend on availability."
            : "Opsi hemat bisa tetap butuh gacha. Cek ketersediaan event untuk hadiah gratis."}
        </p>
      </div>
      <div className="sp-stack">
        <section className="sp-box">
          <h3>
            <Swords />
            {en ? "Rotation" : "Urutan main"}
          </h3>
          <p>{notes[c.id][+en]}</p>
        </section>
        <section className="sp-box">
          <h3>
            <Zap />
            {en ? "Stat priorities" : "Prioritas stat"}
          </h3>
          <ol className="sp-priority">
            {c.statOrder.map((v, i) => (
              <li key={i}>
                <b>{i + 1}</b>
                {v}
              </li>
            ))}
          </ol>
          <h4>Catalyst</h4>
          <p>{c.cat.join(" · ")}</p>
        </section>
        <section className="sp-box">
          <h3>
            <Layers />
            Implement & Epiphany
          </h3>
          {[
            [en ? "Implement sets" : "Set Implement", c.sets],
            ["Epiphany", c.epi],
          ].map(([tag, arr]) => (
            <div key={String(tag)}>
              <h4>{String(tag)}</h4>
              {(arr as string[][]).map(([n, img], i) => (
                <div key={n} className="sp-smallrow">
                  <img src={img} alt="" />
                  <span>{n}</span>
                  {i === 0 && <Star />}
                </div>
              ))}
            </div>
          ))}
        </section>
        <a className="sp-box sp-click" href={url(c) + "/skills"}>
          <h3>
            {en ? "First skill to max" : "Skill pertama yang dimaksimalkan"}
            <ChevronRight />
          </h3>
          <p>
            {types[c.order[0]]} · {c.skills[c.order[0]][0]}
          </p>
        </a>
        <a className="sp-box sp-click" href={url(c) + "/teams"}>
          <h3>
            Best Teams <ChevronRight />
          </h3>
          <div className="sp-preview">
            {c.teams[0].map(([id]) => (
              <img key={id} alt={chars[id].name} src={chars[id].pic} />
            ))}
          </div>
        </a>
      </div>
    </div>
  )
}
function Sources({ c }: { c?: Agent }) {
  const { en } = useMarks(),
    slug = c?.id === "lorin" ? "chief-inspector-lorin" : c?.id
  const links = [
    [
      "Silver Palace Build",
      "https://www.silverpalacebuild.com/" +
        (slug ? "characters/" + slug + "/build" : "characters"),
    ],
    [
      "Tooltip.GG",
      "https://tooltip.gg/silver-palace/" +
        (c ? "characters/" + c.id + "/" : "tier-list/"),
    ],
    [
      "Clashiverse · Stats",
      "https://clashiverse.com/silver-palace-characters-guide/",
    ],
    [
      "Silver Palace Archive",
      "https://silverpalacearchive.com/characters" +
        (c ? "/" + (c.id === "detective" ? "munin" : c.id) : ""),
    ],
    [
      "Potential Break",
      "https://thegameswiki.com/silver-palace/wiki/potential-break-materials",
    ],
    ["INS & Ounces", "https://tooltip.gg/silver-palace/level-planner/"],
  ]
  return (
    <details className="sp-sources">
      <summary>
        <CircleHelp />
        {en ? "Sources and version" : "Sumber dan versi"}
        <ChevronDown />
      </summary>
      <p>
        {en
          ? "Version 1.0 snapshot. Tier ratings, materials and character art follow Tooltip.GG. Builds combine Silver Palace Build and Tooltip.GG. Team swaps are suggestions."
          : "Data versi 1.0. Tier, material, dan gambar karakter mengacu ke Tooltip.GG. Build dirangkum dari Silver Palace Build dan Tooltip.GG. Pengganti di tiap slot tim adalah saran."}
      </p>
      {links.map(([name, link]) => (
        <a key={link} href={link} target="_blank" rel="noreferrer">
          {name} ↗
        </a>
      ))}
    </details>
  )
}
export function Silver({ view, tab }: { view: string; tab: string }) {
  const { en, m, mark } = useMarks(),
    c = all.find((x) => x.id === view)
  const active = c ? tab : view
  const fav = c && m["sp:fav:" + c.id]
  const tabs = c
    ? ([
        ["build", "Build", Swords],
        ["teams", en ? "Teams" : "Tim", Users],
        ["skills", en ? "Skills" : "Skill", Zap],
        ["stats", en ? "Stats" : "Stat", ChartNoAxesColumn],
        ["materials", en ? "Materials" : "Material", Boxes],
      ] as const)
    : ([
        ["", en ? "Characters" : "Karakter", Sparkles],
        ["teams", "Best Teams", Users],
        ["tier-list", "Tier List", Layers],
      ] as const)
  return (
    <main className="wrap sp" key={view} style={accent(c || chars.cinderella)}>
      <div className="sp-crumb">
        <a href="#/panduan">{en ? "Guides" : "Panduan"}</a>
        <ChevronRight />
        <a href="#/gacha">Gacha</a>
        <ChevronRight />
        {c ? (
          <>
            <a href={base}>Silver Palace</a>
            <ChevronRight />
            {c.name}
          </>
        ) : (
          "Silver Palace"
        )}
      </div>
      <section className="sp-banner">
        <img className="sp-back" src={(c || chars.cinderella).art} alt="" />
        <div className="sp-banner-text">
          <div className="sp-label">
            {c ? (
              <>
                <span>{"★".repeat(c.star)}</span> · {c.element}
              </>
            ) : (
              <>
                <Sparkles />
                Gacha · {en ? "Version" : "Versi"} 1.0
              </>
            )}
          </div>
          <h1>{c?.name || "Silver Palace"}</h1>
          {c ? (
            <>
              <div className="sp-bio">
                <Tier c={c} />
                {c.role} <span>·</span> {c.identity}
              </div>
              <p>{c.weapon}</p>
            </>
          ) : (
            <>
              <p>
                {en
                  ? "Build your characters, pick a team and plan your upgrades."
                  : "Pilih build, susun tim, dan hitung bahan upgrade."}
              </p>
              <a className="sp-cta" href={base + "/cinderella"}>
                Build Cinderella <ArrowRight />
              </a>
            </>
          )}
        </div>
        {c ? (
          <button
            type="button"
            className="sp-save"
            aria-label={en ? "Favorite character" : "Karakter favorit"}
            aria-pressed={!!fav}
            onClick={() => mark("sp:fav:" + c.id, fav ? "" : "1")}
          >
            <Heart fill={fav ? "currentColor" : "none"} />
          </button>
        ) : (
          <SaveGame />
        )}
      </section>
      <div className="sp-nav">
        {tabs.map(([id, title, Icon]) => (
          <a
            key={id}
            href={(c ? url(c) : base) + (id && id !== "build" ? "/" + id : "")}
            aria-current={active === id ? "page" : undefined}
          >
            <Icon />
            {title}
          </a>
        ))}
      </div>
      {c ? (
        <div key={c.id}>
          {tab === "skills" ? (
            <Skills c={c} />
          ) : tab === "stats" ? (
            <Stats c={c} />
          ) : tab === "materials" ? (
            <Materials c={c} />
          ) : tab === "teams" ? (
            <Teams agent={c} />
          ) : (
            <Equipment c={c} />
          )}
        </div>
      ) : view === "teams" ? (
        <Teams />
      ) : (
        <Roster list={view === "tier-list"} />
      )}
      <Sources c={c} />
    </main>
  )
}
