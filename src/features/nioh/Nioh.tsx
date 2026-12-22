import { useState, useRef, useEffect } from "react"
import {
  Bookmark,
  ArrowRight,
  MapPinned,
  Check,
  ChevronRight,
  Swords,
  Shield,
  Footprints,
  ZoomIn,
  X,
  Flame,
} from "lucide-react"
import { useStore, useMarks, toggle } from "../../guest"
import missions from "./nioh.json"
import "./nioh.css"
import { Shots } from "./Shots"
import { Finder, Kodama } from "./Kodama"
import { SideMissions, Video, Training, BossPrep } from "./FieldGuide"
import {
  route,
  lastMission,
  regions,
  zone,
  packs,
  key,
  baseProgress,
  baseSize,
  cleared,
} from "./progress"
export const banner = "./art/nioh/nioh-cover.webp"

function Save() {
  const { data, set } = useStore(),
    on = data.saved.includes("nioh")
  return (
    <button
      className="sp-save"
      aria-label={data.lang === "en" ? "Save Nioh" : "Simpan Nioh"}
      aria-pressed={on}
      onClick={() => set({ saved: toggle(data.saved, "nioh") })}
    >
      <Bookmark fill={on ? "currentColor" : "none"} />
    </button>
  )
}
export function NiohCard() {
  const { en, m } = useMarks()
  return (
    <section className="sp-entry">
      <img alt="" src={banner} />
      <div>
        <div className="sp-label">
          <Swords /> Action RPG
        </div>
        <a href={lastMission(m)}>
          Nioh <ArrowRight />
        </a>
        <p>
          {en
            ? "19 story missions · 8 DLC missions · Builds"
            : "19 misi cerita · 8 misi DLC · Build"}
        </p>
      </div>
      <Save />
    </section>
  )
}
const advice = [
  [
    "Mulai dari sini",
    "Start here",
    "Pilih Kato dan pakai tombak di mid stance. Coba di Isle of Demons setelah prolog. Lock satu bandit, tunggu dia meleset, lalu tusuk sekali dari ujung jangkauan. Ki Pulse dan mundur. Tambah hit kedua kalau masih punya setengah bar Ki.",
    "Try Kato and a mid-stance spear on Isle of Demons after the prologue. Lock onto one bandit, let him miss, then poke once from maximum reach. Ki Pulse and step away. Add a second hit only if half your Ki remains.",
  ],
  [
    "Target stat awal",
    "Early stat targets",
    "Untuk tombak, coba Body 10 dulu supaya HP dan damage naik. Kejar Heart 10 untuk Ki, Spirit 10 untuk bonus Kato dan Stamina secukupnya agar beban di bawah 70%. Cek syarat stat armor di kartu item. Bonus abu-abu berarti belum aktif.",
    "For spear, start with 10 Body for HP and damage. Aim for 10 Heart for Ki, 10 Spirit for Kato and enough Stamina to stay below 70% weight. Check armor requirements on each item. Grey bonuses are inactive.",
  ],
  [
    "Setelah Kyushu",
    "After Kyushu",
    "Contoh target bertahap untuk tombak dan jimat — Body 20, Heart 15, Spirit 10, Magic 15, Dexterity 10. Sesuaikan Strength dan Skill dengan armor. Lanjut Magic dan Dexterity menuju 20 untuk latihan dojo lanjutan. Pilih senjata dengan Attack lebih tinggi selama cerita pertama.",
    "For spear and magic, work toward 20 Body, 15 Heart, 10 Spirit, 15 Magic and 10 Dexterity. Match Strength and Skill to your armor. Later aim for 20 Magic and Dexterity for advanced dojo training. Swap to higher Attack weapons during your first run.",
  ],
  [
    "Lebih suka katana?",
    "Prefer a katana?",
    "Pakai pedang di mid stance. Naikkan Heart dulu setelah Body 10. Latih Kick untuk menguras Ki manusia yang terus menjaga. Setelah musuh kehabisan Ki dan reticle merah, dekati lalu tekan serangan kuat untuk grapple. Jangan mulai Iai di tengah kombo lawan.",
    "Use mid stance. Prioritize Heart after 10 Body. Learn Kick to drain guarding humans. When Ki runs out and the target turns red, get close and press strong attack to grapple. Don’t charge Iai mid-combo.",
  ],
  [
    "Ki habis terus",
    "Always out of Ki",
    "Di kontrol standar PlayStation, tekan R1 saat cahaya biru berkumpul setelah menyerang. Di Xbox pakai RB. Berlatih di luar pertempuran. Lakukan pulse penuh di genangan hitam untuk membersihkannya. Pelajari Running Water untuk stance favorit lalu Flux untuk memulihkan Ki sambil ganti stance.",
    "On default controls tap R1 or RB as blue sparks gather after attacking. Practice outside combat. A full pulse clears a dark Yokai pool. Learn Running Water for your preferred stance, then Flux to regain Ki when switching stances.",
  ],
  [
    "Sering mati dalam dua hit",
    "Dying in two hits",
    "Ganti armor lama dengan pertahanan lebih tinggi sambil jaga Agility B atau A. Tahan L1 atau LB saat kena kombo, lalu dodge setelah ada jeda. Grab berasap perlu dihindari. Pancing satu target pakai batu dan bidik kepala pemanah sebelum maju.",
    "Upgrade defense while keeping Agility B or A. Hold L1 or LB when caught in a combo, then dodge during a gap. Evade smoky grabs. Pull one target with a stone and shoot archers first.",
  ],
  [
    "Jimat dan nyawa cadangan",
    "Magic and insurance",
    "Selesaikan latihan dojo yang terbuka. Beli skill lewat Learn Skills lalu pasang lewat Ready Jutsu di shrine dan masukkan ke shortcut. Coba Weakness untuk pertahanan bos, Sloth untuk memperlambat, dan Quick-Change Scroll dari Ninjutsu sebelum masuk arena. Quick-Change aktif terbatas, segera dodge saat hidup lagi.",
    "Clear available dojo training. Unlock skills in Learn Skills, equip them in Ready Jutsu at a shrine, then assign shortcuts. Try Weakness to lower defense, Sloth to slow a boss and the Ninjutsu Quick-Change Scroll before entering. It expires, so watch the icon and dodge when you revive.",
  ],
  [
    "Elixir habis atau Amrita tertinggal",
    "Out of elixirs or lost Amrita",
    "Cari Kodama hijau. Tiap lima Kodama dalam region yang sama menambah satu jatah Elixir gratis di shrine. Pilih Healer Blessing untuk mencari tambahan. Kalau mati, ambil makam sebelum mati lagi atau gunakan Summoner’s Candle bila punya. Pakai Amrita untuk naik level sebelum coba bos lagi.",
    "Find green Kodama. Every five in a region add one free elixir at its shrines. Choose Healer Blessing for more drops. Recover your grave before dying again or use a Summoner’s Candle if available. Spend Amrita before retrying the boss.",
  ],
]
export function Nioh({ index, focus }: { index: string; focus?: string }) {
  const { en, m, mark } = useMarks(),
    l = Number(en),
    build = index === "build",
    side = index === "side",
    kodama = index === "kodama"
  const i = missions[Number(index) - 1] ? Number(index) - 1 : 0
  const a = missions[i],
    r = zone[i],
    dialog = useRef<HTMLDialogElement>(null)
  const [pic, show] = useState("")
  const [caption, describe] = useState("")
  const zoom = (src: string, label: string) => {
    show(src)
    describe(label)
    dialog.current?.showModal()
  }
  const dl = i >= baseSize
  const done = (j: number) => cleared(m, j)
  const baseCount = baseProgress(m)
  const dlCount = missions
    .slice(baseSize)
    .filter((_, j) => done(j + baseSize)).length
  const { set } = useStore()
  const menu = useRef<HTMLElement>(null)
  const toggleStep = (k: number) => {
    const name = key(i, k)
    mark(name, m[name] ? "" : "1")
  }
  useEffect(() => {
    if (build || side || kodama) return
    const section = dl ? "nioh:last:dlc" : "nioh:last:base"
    if (m["nioh:last"] !== route(i) || m[section] !== route(i))
      set({ marks: { ...m, "nioh:last": route(i), [section]: route(i) } })
    const current = menu.current?.querySelector<HTMLElement>("a[aria-current]")
    if (menu.current && current)
      menu.current.scrollTop = Math.max(
        0,
        current.offsetTop - menu.current.clientHeight / 2,
      )
  }, [i, build, side, dl, kodama])
  const last = lastMission(m)
  const pending = a.steps.findIndex((_, k) => !m[key(i, k)])
  const jump = (id: string) =>
    document
      .getElementById(id)
      ?.scrollIntoView({ block: "center", behavior: "instant" })
  return (
    <main className="wrap sp nio">
      <div className="sp-crumb">
        <a href="#/panduan">{en ? "Guides" : "Panduan"}</a>
        <ChevronRight /> Nioh
      </div>
      <section className="sp-banner">
        <img src={banner} className="sp-back" alt="" />
        <div className="sp-banner-text">
          <div className="sp-label">
            <Flame />
            Way of the Samurai
          </div>
          <h1>Nioh</h1>
          <p>
            {baseCount}/19 {en ? "story missions" : "misi cerita"} · {dlCount}/8
            DLC
          </p>
          <progress max={missions.length} value={baseCount + dlCount} />
        </div>
        <Save />
      </section>
      <div className="sp-nav">
        <a
          aria-current={!build && !side && !dl && !kodama ? "page" : undefined}
          href={lastMission(m, "base")}
        >
          <Footprints />
          {en ? "Story" : "Cerita"}
        </a>
        <a href={lastMission(m, "dlc")} aria-current={dl ? "page" : undefined}>
          DLC
        </a>
        <a href="#/nioh/side" aria-current={side ? "page" : undefined}>
          {en ? "Side missions" : "Sampingan"}
        </a>
        <a href="#/nioh/kodama" aria-current={kodama ? "page" : undefined}>
          Kodama
        </a>
        <a href="#/nioh/build" aria-current={build ? "page" : undefined}>
          <Shield />
          {en ? "Starter builds" : "Build pemula"}
        </a>
      </div>
      {kodama ? (
        <Kodama zoom={zoom} />
      ) : side ? (
        <SideMissions focus={focus} zoom={zoom} />
      ) : build ? (
        <>
          <div className="sp-heading">
            <h2>{en ? "Survive your first run" : "Biar nggak mati terus"}</h2>
          </div>
          <p>
            {en
              ? "Suggested targets for a first run. Adjust them to your gear."
              : "Ini saran buat main pertama kali. Sesuaikan target stat dengan perlengkapan lu."}
          </p>
          <Training />
          <div className="sp-duo">
            {advice.map((v, k) => (
              <section className="sp-box" key={k}>
                <h3>
                  {k + 1}. {v[l]}
                </h3>
                <p>{v[l + 2]}</p>
              </section>
            ))}
          </div>
          <a className="sp-cta" href={last}>
            {en ? "Back to the route" : "Balik ke rute"} <ArrowRight />
          </a>
        </>
      ) : (
        <div className="nio-layout">
          <aside ref={menu} className="sp-box">
            <h3>
              <MapPinned />
              {dl ? "DLC" : en ? "Story missions" : "Misi cerita"}
            </h3>
            <select
              aria-label={en ? "Mission" : "Misi"}
              value={i}
              onChange={(e) => (location.hash = route(+e.target.value))}
            >
              {missions.map((v, j) => (
                <option key={j} value={j}>
                  {done(j) ? "✓ " : ""}
                  {j + 1}. {v.title}
                </option>
              ))}
            </select>
            <div>
              {missions.map(
                (v, j) =>
                  j >= 19 === dl && (
                    <a
                      key={j}
                      href={route(j)}
                      aria-current={i === j ? "page" : undefined}
                    >
                      <b>
                        {done(j) ? <Check /> : String(j + 1).padStart(2, "0")}
                      </b>
                      {v.title}
                    </a>
                  ),
              )}
            </div>
          </aside>
          <article className="sp-stack">
            <div className="sp-label">
              {dl ? packs[r - 8] + " · " : ""}
              {regions[r]} · {dl ? i - 18 + " / 8" : i + 1 + " / 19"}
            </div>
            <h2>{a.title}</h2>
            {dl && (
              <p>
                {en
                  ? "After The Queen’s Eyes, select the DLC region on the map. Play the expansions in order."
                  : "Setelah The Queen’s Eyes, buka region DLC di peta. Mainkan ekspansi sesuai urutan."}
              </p>
            )}
            <a href="#/nioh/build" className="nio-help">
              <Shield />
              {en
                ? "Stuck? Check stats, armor and Ki"
                : "Sering mati? Cek stat, armor, dan Ki"}
              <ChevronRight />
            </a>
            <div className="nio-flow">
              {a.steps.map(([label], k) => (
                <a
                  href={"#" + k}
                  key={k}
                  onClick={(e) => {
                    e.preventDefault()
                    document
                      .getElementById("step" + k)
                      ?.scrollIntoView({ block: "center" })
                  }}
                >
                  {m[key(i, k)] ? <Check /> : k + 1} {label[l]}
                  <ChevronRight />
                </a>
              ))}
            </div>
            <div className="nio-fast">
              <button
                onClick={() => jump(pending < 0 ? "boss" : "step" + pending)}
              >
                {pending < 0
                  ? en
                    ? "Go to boss"
                    : "Ke bos"
                  : (en ? "Continue at " : "Lanjut ke ") +
                    a.steps[pending][0][l]}{" "}
                <ArrowRight />
              </button>
              <button onClick={() => jump("boss")}>
                <Swords /> {en ? "Boss tactics" : "Strategi bos"}
              </button>
            </div>
            <Video i={i} />
            <Finder i={i} zoom={zoom} />
            <BossPrep i={i} />
            {a.maps.length > 0 && (
              <div className="sp-box">
                <h3>
                  <MapPinned />
                  {en
                    ? "Area maps · Tap to zoom"
                    : "Peta area · Tekan buat perbesar"}
                </h3>
                <div className="nio-maps">
                  {a.maps.map((src, j) => (
                    <button
                      key={src}
                      onClick={() => {
                        zoom(src, "Map " + (j + 1))
                      }}
                    >
                      <img src={src} alt={"Map " + (j + 1)} />
                      <span>
                        <ZoomIn /> {j + 1}
                      </span>
                    </button>
                  ))}
                </div>
                <a
                  className="sp-caption"
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://nioh.wiki.fextralife.com/" +
                    [
                      "The_Man_With_The_Guardian_Spirit",
                      "Isle_of_Demons",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "",
                      "The_Samurai_From_Sawayama",
                      "",
                      "The_Queen's_Eyes",
                    ][i]
                  }
                >
                  Nioh Wiki · Fextralife ↗
                </a>
              </div>
            )}
            {a.steps.map(([label, body], k) => (
              <section key={k} className="sp-box nio-step" id={"step" + k}>
                <button
                  aria-pressed={!!m[key(i, k)]}
                  onClick={() => toggleStep(k)}
                  aria-label={label[l]}
                >
                  {m[key(i, k)] ? <Check /> : k + 1}
                </button>
                <div>
                  <h3>{label[l]}</h3>
                  <p>{body[l]}</p>
                  {a.more[k] && (
                    <>
                      <p className="nio-tip">{a.more[k].tip[l]}</p>
                      <Shots
                        pics={a.more[k].pics}
                        label={label[l]}
                        zoom={zoom}
                      />
                    </>
                  )}
                </div>
              </section>
            ))}
            <section id="boss" className="sp-box">
              <div className="sp-label">
                <Swords />
                Boss
              </div>
              <h3>{a.boss}</h3>
              <p>{a.tip[l]}</p>
              <Shots pics={a.combat} label={a.boss} zoom={zoom} />
              {a.video && (
                <a
                  className="nio-video"
                  href={"https://www.youtube.com/watch?v=" + a.video}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img alt={a.boss} src={a.pic} />
                  <span>
                    ▶ PowerPyx ·{" "}
                    {en ? "Watch the fight" : "Lihat cara lawan bos"} ↗
                  </span>
                </a>
              )}
              <label className="sp-check">
                <input
                  type="checkbox"
                  checked={!!m[key(i, a.steps.length)]}
                  onChange={() => toggleStep(a.steps.length)}
                />
                {en ? "Boss defeated" : "Bos dikalahkan"}
              </label>
            </section>
            <div className="nio-next">
              {i > 0 && (
                <a href={route(i - 1)}>← {en ? "Previous" : "Sebelumnya"}</a>
              )}
              <a
                className="sp-cta"
                href={i === missions.length - 1 ? "#/panduan" : route(i + 1)}
              >
                {i === missions.length - 1
                  ? en
                    ? "Guides"
                    : "Panduan"
                  : missions[i + 1].title}
                <ArrowRight />
              </a>
            </div>
            <details className="sp-sources">
              <summary>
                {en ? "Sources and extra videos" : "Sumber dan video tambahan"}{" "}
                <ChevronRight />
              </summary>
              <a href={a.url} target="_blank" rel="noreferrer">
                {i === 26 ? "FuzionByte" : "Samurai Gamers"} · {a.title} ↗
              </a>
              <a
                href="https://www.powerpyx.com/nioh-boss-guide/"
                target="_blank"
                rel="noreferrer"
              >
                PowerPyx · Bosses ↗
              </a>
              {a.refs.map((url, k) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  {url.includes("18183.com/")
                    ? "18183 · Screenshots"
                    : url.includes("browsegames.net/")
                      ? "BrowseGames · Kodama"
                      : url.includes("gamersheroes.com/")
                        ? "Gamers Heroes · Kodama"
                        : "PGR · " + (k ? "Kodama" : "Screenshots")}{" "}
                  ↗
                </a>
              ))}
              {a.times.length > 0 && (
                <a
                  href="https://www.powerpyx.com/nioh-all-kodama-locations/"
                  target="_blank"
                  rel="noreferrer"
                >
                  PowerPyx · Kodama ↗
                </a>
              )}
            </details>
          </article>
        </div>
      )}
      <dialog
        className="nio-modal"
        aria-label={caption}
        ref={dialog}
        onClose={() => show("")}
        onClick={() => dialog.current?.close()}
      >
        <button aria-label={en ? "Close" : "Tutup"}>
          <X />
        </button>
        {pic && (
          <img
            key={pic}
            alt={caption}
            src={pic}
            onClick={(e) => {
              e.stopPropagation()
              e.currentTarget.classList.toggle("big")
            }}
          />
        )}
      </dialog>
    </main>
  )
}
