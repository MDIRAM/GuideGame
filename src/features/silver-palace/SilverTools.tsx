import { useState } from "react"
import {
  ArrowRight,
  ChevronDown,
  Check,
  Boxes,
  ChartNoAxesColumn,
  Zap,
} from "lucide-react"
import { useMarks } from "../../guest"
import {
  levels,
  plan,
  items,
  types,
  gates,
  skillPrices,
  passives,
  type Agent,
  type Cost,
} from "./silver"
const fmt = (n: number) => n.toLocaleString("en-US")
const ranks = Array.from({ length: 10 }, (_, i) => i + 1)
function Scale({ c, n }: { c: Agent; n: number }) {
  const { en } = useMarks(),
    [lv, select] = useState(1)
  const data = c.scale[n]
  return (
    <div>
      <div className="sp-flex">
        <label>
          {en ? "Compare level" : "Bandingkan level"}{" "}
          <select
            aria-label={types[n] + " level"}
            value={lv}
            onChange={(e) => select(Number(e.target.value))}
          >
            {ranks.slice(0, -1).map((r) => (
              <option key={r} value={r}>
                Lv. {r}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="sp-scroll">
        <table>
          <thead>
            <tr>
              <th>{en ? "Effect" : "Efek"}</th>
              <th>Lv. {lv}</th>
              {lv !== 9 && <th>Lv. {lv + 1}</th>}
              <th>Lv. 10</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                <td>{row[0]}</td>
                <td>{row[lv]}</td>
                {lv !== 9 && <td>{row[lv + 1]}</td>}
                <td>{row[10]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h4>
        {en ? "Next upgrade" : "Upgrade berikutnya"} · {lv} → {lv + 1}
      </h4>
      <p>
        Potential Break {gates[lv - 1]} · {fmt(skillPrices[lv - 1])} Ounces
      </p>
      {Object.entries(c.costs[lv - 1]).map(([name, count]) => (
        <div className="sp-smallrow" key={name}>
          <img src={items[name]} alt="" />
          {name} ×{count}
        </div>
      ))}
    </div>
  )
}
export function Skills({ c }: { c: Agent }) {
  const { en } = useMarks()
  return (
    <>
      <div className="sp-heading">
        <h2>{en ? "Skill priority" : "Prioritas skill"}</h2>
      </div>
      <p>
        {en
          ? "Max the first skill before the others. Open a card to compare multipliers and see the next cost."
          : "Maksimalkan skill nomor satu dulu. Buka tiap kartu untuk lihat perubahan efek dan biaya level berikutnya."}
      </p>
      <div className="sp-cols">
        <div className="sp-stack">
          {c.order.map((n, i) => (
            <details className="sp-box sp-method" key={n} open={i === 0}>
              <summary>
                <b>{i + 1}</b>
                <img alt="" src={c.skills[n][1]} />
                <span>
                  <small>
                    {types[n]} ·{" "}
                    {n === 4 ? (en ? "Unlock" : "Buka pasif") : "Lv. 10"}
                  </small>
                  <strong>{c.skills[n][0]}</strong>
                </span>
                <ChevronDown />
              </summary>
              {n < 4 ? (
                <Scale n={n} c={c} />
              ) : (
                <>
                  <p>{passives[c.id][+en]}</p>
                  <p>
                    {en
                      ? "Unlock once. Its cost is included under bonus nodes."
                      : "Cukup buka satu kali. Biayanya masuk hitungan node bonus."}
                  </p>
                </>
              )}
            </details>
          ))}
        </div>
        <div className="sp-stack">
          <section className="sp-box">
            <h3>
              <Zap />
              {en ? "Bonus nodes" : "Node bonus"}
            </h3>
            <p>
              {en
                ? "Character level needed for each bonus."
                : "Level karakter yang dibutuhkan untuk tiap bonus."}
            </p>
            {[...c.nodes]
              .sort((a, b) => a.level - b.level)
              .map((node, i) => (
                <div key={i} className="sp-node">
                  <small>
                    {node.level
                      ? "Lv. " + node.level + " · " + types[node.skill]
                      : types[4]}
                  </small>
                  <strong>{node.level ? node.label : c.skills[4][0]}</strong>
                </div>
              ))}
          </section>
        </div>
      </div>
    </>
  )
}
export function Stats({ c }: { c: Agent }) {
  const { en } = useMarks()
  const rows = c.stats.flatMap(([level, ...v]) => [
    { level, stats: v.slice(0, 3), up: false },
    ...(v.length === 6 ? [{ level, stats: v.slice(3), up: true }] : []),
  ])
  const [a, setA] = useState(0),
    [b, setB] = useState(rows.length - 1)
  const show = (r: (typeof rows)[number]) =>
    "Lv. " + r.level + (r.up ? " +" : "")
  return (
    <>
      <div className="sp-heading">
        <h2>{en ? "Compare base stats" : "Bandingkan stat dasar"}</h2>
      </div>
      <p>
        {en
          ? "No gear or bonuses. A plus sign marks the same level after a Potential Break. Only published milestones are shown."
          : "Tanpa gear atau bonus. Tanda + berarti level yang sama setelah Potential Break. Pilih dua titik level yang tersedia."}
      </p>
      <div className="sp-box sp-compare">
        <div className="sp-flex">
          {[a, b].map((v, i) => (
            <label key={i}>
              {i ? (en ? "To" : "Tujuan") : en ? "From" : "Awal"}
              <select
                value={v}
                onChange={(e) => (i ? setB : setA)(Number(e.target.value))}
              >
                {rows.map((r, j) => (
                  <option key={j} value={j}>
                    {show(r)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="sp-numbers">
          {["HP", "ATK", "DEF"].map((s, i) => {
            const v = rows[a].stats[i],
              w = rows[b].stats[i]
            return (
              <div key={s}>
                <small>{s}</small>
                <h3>
                  {fmt(v)} <ArrowRight /> {fmt(w)}
                </h3>
                <span>
                  {w - v > 0 ? "+" : ""}
                  {fmt(w - v)} · {((w / v - 1) * 100).toFixed(1)}%
                </span>
              </div>
            )
          })}
        </div>
        <p>CRIT Rate 5% · CRIT DMG 50%</p>
      </div>
      <div className="sp-box sp-scroll">
        <table>
          <thead>
            <tr>
              <th>Level</th>
              <th>HP</th>
              <th>ATK</th>
              <th>DEF</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, j) => (
              <tr key={j} className={a === j || b === j ? "sp-hilight" : ""}>
                <td>{show(r)}</td>
                {r.stats.map((v, i) => (
                  <td key={i}>{fmt(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="sp-caption">
        {en
          ? "Source: Clashiverse. Rounding can vary by one point between databases."
          : "Angka dari Clashiverse. Pembulatan antar sumber bisa beda satu poin."}
      </p>
    </>
  )
}
function Inventory({ data, title }: { data: Cost; title: string }) {
  const { en, m, mark } = useMarks()
  if (!Object.keys(data).length) return null
  return (
    <div className="sp-box sp-cost">
      <h3>{title}</h3>
      <div className="sp-costrow">
        <small>Item</small>
        <small>Total</small>
        <small>{en ? "Owned" : "Punya"}</small>
        <small>{en ? "Need" : "Kurang"}</small>
      </div>
      {Object.entries(data).map(([k, n]) => {
        const name =
          k === "ounces"
            ? "Ounces"
            : k === "the-science-of-all-things-volume-iii"
              ? "The Science of All Things · III"
              : k
        const key = "sp:stock:" + k,
          owned = Number(m[key]) || 0
        return (
          <div className="sp-costrow" key={k}>
            <span>
              <img src={items[k]} alt="" />
              {name}
            </span>
            <b>{fmt(n)}</b>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              aria-label={(en ? "Owned " : "Punya ") + name}
              placeholder="0"
              value={m[key] || ""}
              onChange={(e) =>
                mark(
                  key,
                  e.target.value === ""
                    ? ""
                    : String(
                        Math.max(
                          0,
                          Math.min(999999999, Math.floor(+e.target.value)),
                        ),
                      ),
                )
              }
            />
            <strong>{owned >= n ? <Check /> : fmt(n - owned)}</strong>
          </div>
        )
      })}
    </div>
  )
}
export function Materials({ c }: { c: Agent }) {
  const { en, m, mark } = useMarks()
  const pref = "sp:goal:" + c.id + ":"
  const from = Number(m[pref + "from"]) || 0,
    to = Number(m[pref + "to"]) || 7
  const nodes = m[pref + "nodes"] !== "no",
    include = m[pref + "skills"] !== "no"
  const goals = types
    .slice(0, 4)
    .map((_, n) => (include ? Number(m[pref + n]) || 10 : 1))
  const startCap = 1 + gates.filter((g) => g <= Math.min(from, to - 1)).length
  const current = goals.map((_, n) =>
    Math.min(startCap, Number(m[pref + "skillLv" + n]) || 1),
  )
  const available = c.nodes
    .map((node, i) => ({ ...node, index: i }))
    .filter((node) => node.level <= levels[to])
    .sort((a, b) => a.level - b.level)
  const unlocked = available
    .filter((node) => m[pref + "done" + node.index] === "yes")
    .map((node) => node.index)
  const result = plan(c, from, to, goals, nodes, current, unlocked)
  const { total, ins, max, levelCost, breakCost, methodCost, nodeCost } = result
  const all: Cost = {}
  if (total) all.ounces = total
  if (ins) all["the-science-of-all-things-volume-iii"] = Math.ceil(ins / 10000)
  return (
    <>
      <div className="sp-heading">
        <h2>{en ? "Material calculator" : "Kalkulator material"}</h2>
      </div>
      <p>
        {en
          ? "Starts at level 1 with all skills set to max. Enter your stock to see what’s left. Inventory is shared across characters in this playthrough."
          : "Setelan awal menghitung dari level 1 sampai semua skill maksimal. Isi stok untuk tahu kekurangannya. Stok dipakai bersama antar karakter di playthrough ini."}
      </p>
      <div className="sp-plan">
        <div className="sp-stack">
          <section className="sp-box">
            <h3>
              <ChartNoAxesColumn />
              {en ? "Character level" : "Level karakter"}
            </h3>
            <div className="sp-flex">
              <label>
                {en ? "Current" : "Sekarang"}
                <select
                  value={from}
                  onChange={(e) => mark(pref + "from", e.target.value)}
                >
                  {levels.map((v, i) => (
                    <option key={v} value={i} disabled={i > to}>
                      Lv. {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Target
                <select
                  value={to}
                  onChange={(e) => mark(pref + "to", e.target.value)}
                >
                  {levels.map((v, i) => (
                    <option key={v} value={i} disabled={i < from || i === 0}>
                      Lv. {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p>
              {en
                ? "Level caps are counted before the next Break. Set your current character level first to unlock higher starting skill levels."
                : "Batas level dihitung sebelum Break berikutnya. Pilih level karaktermu dulu supaya level awal skill bisa disesuaikan."}
            </p>
            <label className="sp-check">
              <input
                type="checkbox"
                checked={include}
                onChange={() => mark(pref + "skills", include ? "no" : "yes")}
              />
              {en ? "Include skills" : "Hitung skill"}
            </label>
            {include && (
              <>
                <div className="sp-goal sp-rank">
                  <small>Skill</small>
                  <small>{en ? "Current" : "Awal"}</small>
                  <small>Target</small>
                </div>
                {c.order
                  .filter((n) => n < 4)
                  .map((n) => (
                    <div className="sp-goal sp-rank" key={n}>
                      <span>{types[n]}</span>
                      <select
                        aria-label={(en ? "Current " : "Awal ") + types[n]}
                        value={current[n]}
                        disabled={startCap === 1}
                        onChange={(e) =>
                          mark(pref + "skillLv" + n, e.target.value)
                        }
                      >
                        {ranks.slice(0, startCap).map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label={"Target " + types[n]}
                        value={Math.max(current[n], Math.min(goals[n], max))}
                        onChange={(e) => mark(pref + n, e.target.value)}
                      >
                        {ranks.slice(current[n] - 1, max).map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
              </>
            )}
            <label className="sp-check">
              <input
                type="checkbox"
                checked={nodes}
                onChange={() => mark(pref + "nodes", nodes ? "no" : "yes")}
              />
              {en
                ? "All available nodes + passive"
                : "Semua node tersedia + pasif"}
            </label>
            {nodes && (
              <details className="sp-owned">
                <summary>
                  {en ? "Already unlocked" : "Sudah dibuka"} · {unlocked.length}
                  /{available.length}
                </summary>
                <p>
                  {en
                    ? "Tick the nodes you already have to remove them from the total."
                    : "Centang node yang sudah terbuka supaya biayanya dikurangi dari total."}
                </p>
                {available.map(({ level, label, index }) => (
                  <label className="sp-check" key={index}>
                    <input
                      type="checkbox"
                      checked={unlocked.includes(index)}
                      onChange={(e) =>
                        mark(
                          pref + "done" + index,
                          e.target.checked ? "yes" : "",
                        )
                      }
                    />
                    {level ? "Lv. " + level + " · " + label : c.skills[4][0]}
                  </label>
                ))}
              </details>
            )}
          </section>
          <section className="sp-box sp-total">
            <h3>
              <Boxes />
              Total Ounces
            </h3>
            <strong>{fmt(total)}</strong>
            {[
              "Level",
              "Potential Break",
              "Skill",
              en ? "Nodes + passive" : "Node + pasif",
            ].map((label, i) => (
              <div className="sp-goal" key={label}>
                <span>{label}</span>
                <b>{fmt([levelCost, breakCost, methodCost, nodeCost][i])}</b>
              </div>
            ))}
          </section>
        </div>
        <div className="sp-stack">
          <Inventory data={all} title={en ? "Currency & EXP" : "Uang & EXP"} />
          {ins > 0 && (
            <p className="sp-caption">
              {fmt(ins)} INS ·{" "}
              {en
                ? "Equivalent in Volume III books at 10,000 INS each, rounded up. Smaller volumes can cover the last part."
                : "Setara buku Volume III berisi 10.000 INS per buku, dibulatkan ke atas. Pakai buku kecil untuk sisa EXP."}
            </p>
          )}
          <Inventory data={result.breaks} title="Potential Break" />
          <Inventory
            data={result.skills}
            title={en ? "Skills & nodes" : "Skill & node"}
          />
          {!total && (
            <p>
              {en ? "No upgrades selected." : "Belum ada upgrade yang dipilih."}
            </p>
          )}
        </div>
      </div>
      <p className="sp-caption">
        {en
          ? "Includes the character only. Motives, gear and Psyches are separate."
          : "Hanya untuk upgrade karakter. Biaya Motive, gear, dan Psyche terpisah."}
      </p>
    </>
  )
}
