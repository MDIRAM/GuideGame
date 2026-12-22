import { useState } from "react"
import { ArrowUpRight, Flame, Play, Search, Swords } from "lucide-react"
import { useMarks } from "../../guest"
import side from "./side.json"
import missions from "./nioh.json"

import { regions } from "./progress"
import { Finder } from "./Kodama"
import type { Zoom } from "./Shots"

export function SideMissions({ focus, zoom }: { focus?: string; zoom: Zoom }) {
  const { m, mark, en } = useMarks(),
    item = side[Number(focus) - 1]
  const [q, query] = useState(item?.title || ""),
    [rg, choose] = useState(""),
    [todo, incomplete] = useState(false),
    [detailed, walkthrough] = useState(false)
  const key = (k: number) => "nioh:sub:" + k
  const stepKey = (k: number, j: number) => "nioh:substep:" + k + ":" + j
  const rows = side
    .map((v, k) => ({ ...v, k }))
    .filter(
      (v) =>
        (!rg || v.group === +rg) &&
        (!detailed || !!v.steps) &&
        (!todo || !m[key(v.k)]) &&
        [v.title, regions[v.group], ...v.tip, ...(v.steps?.flat() || [])]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    )
  return (
    <section>
      <div className="sp-heading">
        <h2>
          {en ? "Side missions" : "Misi sampingan"}{" "}
          <span>
            {side.filter((_, k) => m[key(k)]).length} / {side.length}
          </span>
        </h2>
        <button
          className="sp-toggle"
          aria-pressed={todo}
          onClick={() => incomplete(!todo)}
        >
          {en ? "Unfinished" : "Belum selesai"}
        </button>
      </div>
      <p>
        {en
          ? "Quick routes and tactics for the base game and DLC. Levels refer to the first difficulty. Some missions need dojo training or earlier clears."
          : "Rute singkat dan taktik untuk game dasar dan DLC. Level mengacu ke tingkat kesulitan pertama. Beberapa misi baru muncul setelah menyelesaikan dojo atau misi lain."}
      </p>
      <div className="sp-tools">
        <label>
          <Search />
          <input
            type="search"
            aria-label={en ? "Find side mission" : "Cari misi sampingan"}
            value={q}
            onChange={(e) => query(e.target.value)}
            placeholder={
              en
                ? "Try Onryoki, smith, Tohoku…"
                : "Coba Onryoki, pandai besi, Tohoku…"
            }
          />
        </label>
        <select
          aria-label="Region"
          value={rg}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">{en ? "All regions" : "Semua region"}</option>
          {regions.map(
            (s, i) =>
              i !== 0 &&
              i !== 7 && (
                <option key={i} value={i}>
                  {s}
                </option>
              ),
          )}
        </select>
        <button
          className="sp-toggle"
          aria-pressed={detailed}
          onClick={() => walkthrough(!detailed)}
        >
          {en ? "Step-by-step" : "Rute detail"} ·{" "}
          {side.filter((v) => v.steps).length}
        </button>
        {(q || rg || todo || detailed) && (
          <button
            className="sp-toggle"
            onClick={() => {
              query("")
              choose("")
              incomplete(false)
              walkthrough(false)
            }}
          >
            Reset
          </button>
        )}
      </div>
      {!rows.length && (
        <p>
          {en
            ? "No matches. Try clearing the filters."
            : "Belum ada yang cocok. Coba reset filternya."}
        </p>
      )}
      <div className={rows.length === 1 ? "sp-stack" : "sp-duo"}>
        {rows.map((v) => (
          <section className="sp-box" key={v.k}>
            <div className="sp-label">
              {regions[v.group]} {v.level && "· Lv. " + v.level}
              {v.group > 7 && " · DLC"}
            </div>
            <h3>
              <a href={"#/nioh/side/" + (v.k + 1)}>{v.title}</a>
            </h3>
            <p>{v.tip[+en]}</p>
            {v.steps && (
              <details
                className="nio-stages"
                open={rows.length === 1 || detailed}
              >
                <summary>
                  {en ? "Step-by-step" : "Rute detail"} ·{" "}
                  {v.steps.filter((_, j) => m[stepKey(v.k, j)]).length} /{" "}
                  {v.steps.length}
                </summary>
                {v.steps.map((text, j) => {
                  const id = stepKey(v.k, j)
                  return (
                    <label key={j} className="sp-check">
                      <input
                        type="checkbox"
                        checked={!!m[id]}
                        onChange={() => mark(id, m[id] ? "" : "1")}
                      />
                      <span>
                        {j + 1}. {text[+en]}
                      </span>
                    </label>
                  )
                })}
                <a href={v.url} target="_blank" rel="noreferrer">
                  Samurai Gamers ↗
                </a>
              </details>
            )}
            <Finder source="side" i={v.k} zoom={zoom} />
            <label className="sp-check">
              <input
                type="checkbox"
                checked={!!m[key(v.k)]}
                onChange={() => mark(key(v.k), m[key(v.k)] ? "" : "1")}
              />
              {en ? "Mission cleared" : "Misi selesai"}
            </label>
          </section>
        ))}
      </div>
      <div className="sp-sources">
        <a
          href="https://nioh.wiki.fextralife.com/Sub_Missions"
          target="_blank"
          rel="noreferrer"
        >
          Nioh Wiki ↗
        </a>
        <a
          href="https://jp.samurai-gamers.com/nioh/submission/"
          target="_blank"
          rel="noreferrer"
        >
          Samurai Gamers ↗
        </a>
        <a
          href="https://www.fuzionbyte.com/nioh-dlc-pack-3-bloodsheds-end-bringer-of-peace-trophy-guide/"
          target="_blank"
          rel="noreferrer"
        >
          FuzionByte ↗
        </a>
      </div>
    </section>
  )
}
export function Video({ i }: { i: number }) {
  const v = missions[i],
    { en } = useMarks()
  return (
    <a
      className="nio-film"
      href={"https://www.youtube.com/watch?v=" + v.walk}
      target="_blank"
      rel="noreferrer"
    >
      <img src={v.cover} alt="" />
      <div>
        <b>
          <Play />
          {en ? "Watch the route" : "Lihat rute di video"}
        </b>
        <small>YouTube · {v.title}</small>
      </div>
      <ArrowUpRight />
    </a>
  )
}
export function BossPrep({ i }: { i: number }) {
  const { en, m, mark } = useMarks(),
    list =
      i === 17
        ? ["Hino-enma", "Onryoki", "Joro-Gumo", "Nue"]
        : i === 5
          ? [
              en ? "First dock" : "Dermaga awal",
              "Nurikabe",
              en ? "Shrine roof" : "Atap shrine",
            ]
          : i === 20
            ? [1, 2, 3, 4].map((n) => (en ? "Shooter " : "Penembak ") + n)
            : []
  if (!list.length) return null
  return (
    <div className="sp-box">
      <h3>
        <Flame />
        {i === 17
          ? en
            ? "Activate the lift"
            : "Aktifkan lift"
          : i === 5
            ? en
              ? "Keep all three fires lit"
              : "Nyalakan ketiga api"
            : en
              ? "Clear all four towers"
              : "Bersihkan empat menara"}
      </h3>
      {list.map((v, k) => {
        const name = "nioh:prep:" + i + ":" + k
        return (
          <label key={k} className="sp-check">
            <input
              type="checkbox"
              checked={!!m[name]}
              onChange={() => mark(name, m[name] ? "" : "1")}
            />
            {v}
          </label>
        )
      })}
    </div>
  )
}
const weapons = [
  [
    "Spear",
    "Body",
    "Spear Shove → Spearfall",
    "Mid stance untuk jaga jarak. Tusuk dari ujung jangkauan lalu Ki Pulse. Pakai Spear Shove untuk Ki musuh manusia, ganti high stance dan pakai Spearfall saat ada celah. Coba Red Demon setelah duel Ii jika syarat armor terpenuhi.",
    "Poke at max range in mid stance, then pulse. Use Spear Shove against human Ki and high stance Spearfall on a clear opening. Try Red Demon after the Ii duel if you meet armor requirements.",
  ],
  [
    "Katana",
    "Heart",
    "Kick → Iai Quickdraw",
    "Main di mid stance. Sambung serangan cepat ke Kick untuk lawan yang menjaga. Saat lawan jatuh atau masih jauh, siapkan Iai. Kalau lu belum hafal timing, pilih grapple. Coba Warrior of the West dari duel Muneshige.",
    "Stay in mid stance. Chain a quick attack into Kick against guards. Charge Iai on a knockdown or at range. Grapple instead if the timing is new. Try Warrior of the West from Muneshige.",
  ],
  [
    "Dual Swords",
    "Skill",
    "God of Wind → Water Sword",
    "Gunakan serangan pendek dari low stance. God of Wind menguras Ki. Pakai Water Sword di high stance waktu yokai kehabisan Ki dan terjebak di dinding. Lepas tombol sebelum Ki lu habis.",
    "Use short low-stance strings. God of Wind drains Ki. Switch to high stance Water Sword on an exhausted yokai against a wall. Release before running out of Ki.",
  ],
  [
    "Axe",
    "Stamina",
    "Heaven and Earth → Mad Spinner",
    "Pancing pukulan dulu. Satu tebasan berat dari atas cukup untuk mencoba mematahkan tanduk. Mad Spinner cocok di celah panjang. Pilih armor ber-Toughness tinggi selama beban tetap hijau atau biru.",
    "Bait an attack first. A single overhead swing can break horns. Save Mad Spinner for a long opening. Pick high Toughness armor while keeping green or blue weight.",
  ],
  [
    "Kusarigama",
    "Dexterity",
    "Serpent Strike → Reaper",
    "Tarik manusia yang terpisah pakai Serpent Strike. Untuk yokai besar, tunggu Ki kosong dan gunakan Reaper dari samping. Jangan pakai kombo rantai panjang kalau masih dikeroyok.",
    "Pull an isolated human with Serpent Strike. Against large yokai wait for zero Ki and use Reaper from the side. Avoid long strings in crowds.",
  ],
  [
    "Odachi · DLC",
    "Strength",
    "Twin Moons → Moonlit Snow",
    "Gunakan ujung senjata untuk menghentikan laju musuh. Coba Twin Moons setelah serangan cepat high stance. Tunggu lawan jatuh atau kehabisan Ki sebelum menuntaskan Moonlit Snow.",
    "Use your reach to interrupt approaches. Try Twin Moons after a high-stance quick attack. Save Moonlit Snow for knockdowns or empty Ki.",
  ],
  [
    "Tonfa · DLC",
    "Skill",
    "Demon Dance → Pulverize",
    "Tekan musuh dengan pukulan singkat. Lakukan Ki Pulse untuk Demon Dance lalu sambung Pulverize jika masih aman. Latih di satu bandit dulu karena posisi lu ikut bergeser.",
    "Pressure with short strings. Pulse into Demon Dance and follow with Pulverize when safe. Try one bandit first as the move shifts your position.",
  ],
]
export function Training() {
  const { m, mark, en } = useMarks()
  const w = weapons[Number(m["nioh:weapon"])] || weapons[0]
  return (
    <div className="sp-box nio-training">
      <div className="sp-heading">
        <h3>
          <Swords />
          {en ? "Choose a weapon" : "Pilih senjata"}
        </h3>
        <select
          aria-label={en ? "Weapon" : "Senjata"}
          value={weapons.indexOf(w)}
          onChange={(e) => mark("nioh:weapon", e.target.value)}
        >
          {weapons.map(([n], k) => (
            <option value={k} key={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="sp-label">
        {w[0]} · {w[1]}
      </div>
      <h3>{w[2]}</h3>
      <p>{w[3 + Number(en)]}</p>
      <details open>
        <summary>
          {en ? "First playthrough checklist" : "Checklist buat main pertama"}
        </summary>
        {[
          [
            "Usai London, pakai senjata dengan Attack tinggi dan coba dua hit lalu Ki Pulse. Sisakan Ki untuk dodge.",
            "After London, equip a high Attack drop. Practice two hits and a pulse. Leave Ki for a dodge.",
          ],
          [
            "Kejar Body dan Heart 10 dulu. Pilih armor yang syaratnya aktif, jaga beban di bawah 70%.",
            "Aim for 10 Body and Heart. Meet armor requirements and stay under 70% weight.",
          ],
          [
            "Buka Running Water sesuai stance yang sering dipakai. Beli skill pilihan di atas saat syarat dojo terbuka.",
            "Get Running Water for your favorite stance. Learn the suggested skills as dojo gates open.",
          ],
          [
            "Setelah pertahanan nyaman, kejar " +
              w[1] +
              " sekitar 20 bila scaling di kartu senjata sesuai. Utamakan upgrade dari drop sebelum menghabiskan gold untuk Soul Match.",
            "Once comfortable, aim for around 20 " +
              w[1] +
              " if it matches the weapon’s scaling. Check drops before spending gold on Soul Match.",
          ],
          [
            "Menjelang DLC, pakai gear Divine dari misi akhir dan ulangi misi awal Way of the Strong bila damage tertinggal.",
            "Before the DLC, try Divine drops from the finale. Replay early Way of the Strong missions if damage falls behind.",
          ],
        ].map((pair, k) => {
          const id = "nioh:train:" + w[0] + k
          return (
            <label className="sp-check" key={k}>
              <input
                checked={!!m[id]}
                onChange={() => mark(id, m[id] ? "" : "1")}
                type="checkbox"
              />
              {pair[+en]}
            </label>
          )
        })}
      </details>
      <p className="sp-caption">
        {en
          ? "Suggested skill order, not required unlocks. Check the weapon card for scaling."
          : "Urutan skill ini saran. Cek syarat di dojo dan scaling di kartu senjata."}{" "}
        <a
          target="_blank"
          rel="noreferrer"
          href="https://www.rpgsite.net/feature/5267-nioh-stats-leveling-up-guide-what-stats-do-and-which-to-improve"
        >
          RPG Site ↗
        </a>
      </p>
    </div>
  )
}
