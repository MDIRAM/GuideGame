import { useState, useMemo } from "react";
import {
  metadata,
  useGuide,
  catalogs,
  route,
  type Game,
  itemKey,
} from "../../catalog";
import { useMarks, useStore } from "../../guest";
import faces from "./faces.json";
import db from "./fusion.json";
import records from "./records.json";
import { ChevronDown, TriangleAlert } from "lucide-react";
import "./tools.css";
export function Note({ id }: { id: string }) {
  const { m, mark, en } = useMarks(),
    key = id + ":note";
  return (
    <details className="memo">
      <summary>
        {en ? "My note" : "Catatan gue"} {m[key] ? " •" : ""}
      </summary>
      <textarea
        maxLength={2000}
        placeholder={
          en ? "What do you want to remember?" : "Mau ingat apa di sini?"
        }
        value={m[key] || ""}
        onChange={(e) => mark(key, e.target.value)}
      />
    </details>
  );
}
export function Warning({ date }: { date: string }) {
  const { en, m } = useMarks();
  const deadlines: [string, string, string, number, string, string][] = [
    [
      "5/27",
      "5/31",
      "Kawakami",
      1,
      "Baca pesan Mishima dan bantu Kawakami di sekolah sebelum menelepon.",
      "Read Mishima’s text and help Kawakami at school before calling.",
    ],
    [
      "7/1",
      "7/12",
      "Maruki",
      5,
      "Kejar rank 5 sebelum liburan. Masih bisa dikejar sesudahnya.",
      "Aim for rank 5 before summer break. You can catch up later.",
    ],
    [
      "10/24",
      "11/13",
      "Yoshida",
      10,
      "Selesaikan sebelum kampanye berakhir. Cek Minggu malam.",
      "Finish before the campaign ends. Check Sunday nights.",
    ],
    [
      "10/31",
      "11/17",
      "Maruki",
      9,
      "Wajib untuk semester ketiga. Temui di Practice Building 1F paling lambat 17 November.",
      "Needed for semester three. Visit Practice Building 1F by November 17.",
    ],
    [
      "11/1",
      "11/17",
      "Akechi",
      8,
      "Bonus adegan. Menangkan duel sebelum 18 November.",
      "Extra scenes. Win the duel before November 18.",
    ],
    [
      "12/1",
      "12/22",
      "Yoshizawa",
      5,
      "Kejar Faith 5 sebelum liburan untuk lanjut Januari.",
      "Reach Faith 5 before winter break to continue in January.",
    ],
  ];
  const val = (d: string) => {
    const [mo, day] = d.split("/").map(Number);
    return ((mo + 8) % 12) * 32 + day;
  };
  const lines = deadlines
    .filter(
      ([a, b, n, r]) =>
        val(a) <= val(date) &&
        val(date) <= val(b) &&
        Number(m["royal:" + n] || 0) < r,
    )
    .map(([, , n, r, id, eng]) => n + " " + r + " · " + (en ? eng : id));
  if (["11/19", "11/20", "12/23", "12/24", "1/9", "2/1", "2/2"].includes(date))
    lines.push(
      en
        ? "Ending choice ahead. Save in a separate slot before continuing."
        : "Ada keputusan ending. Buat save terpisah sebelum lanjut.",
    );
  return lines.length ? (
    <div className="risk">
      <TriangleAlert size={16} />
      <div>
        {lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </div>
  ) : null;
}
function Tracker() {
  const { contacts } = useGuide(),
    { en, m, mark } = useMarks();
  const [who, setWho] = useState("");
  return (
    <>
      <input
        type="search"
        placeholder={en ? "Find a Confidant" : "Cari Confidant"}
        value={who}
        onChange={(e) => setWho(e.target.value)}
      />
      <div className="facegrid">
        {Object.entries(faces)
          .filter(([n]) => n.toLowerCase().includes(who.trim().toLowerCase()))
          .map(([n, img]) => {
            const p = contacts[n],
              key = "royal:" + n,
              rank = Number(m[key] || 0),
              goal = Number(m[key + ":goal"] || 10);
            return (
              <section key={n}>
                <img loading="lazy" src={img} alt={n} />
                <b>
                  {n} · {p?.arcana || "Strength"}
                </b>
                <progress value={rank} max={goal} />
                <div className="rail">
                  {[false, true].map((t) => (
                    <label key={String(t)}>
                      {t ? "Target" : "Rank"}{" "}
                      <select
                        aria-label={n + (t ? " target" : " rank")}
                        value={t ? goal : rank}
                        onChange={(e) =>
                          mark(key + (t ? ":goal" : ""), e.target.value)
                        }
                      >
                        {Array.from({ length: 11 }, (_, i) => i)
                          .slice(t ? 1 : 0)
                          .map((i) => (
                            <option key={i}>{i}</option>
                          ))}
                      </select>
                    </label>
                  ))}
                </div>
                {p?.answers[9]?.romance && (
                  <select
                    aria-label={n + " romance"}
                    value={m[key + ":love"] || ""}
                    onChange={(e) => mark(key + ":love", e.target.value)}
                  >
                    <option value="">{en ? "Undecided" : "Belum pilih"}</option>
                    <option value="friend">{en ? "Friends" : "Teman"}</option>
                    <option value="date">{en ? "Dating" : "Pacaran"}</option>
                  </select>
                )}
                <details>
                  <summary>{en ? "Next step" : "Langkah berikut"}</summary>
                  <p>
                    {rank >= goal
                      ? en
                        ? "Goal reached"
                        : "Target tercapai"
                      : p?.answers[rank + 1]?.cue ||
                        p?.requirement ||
                        (en
                          ? "Check the Strength dates in Jump to a mission."
                          : "Cek Strength di Lompat ke misi.")}
                  </p>
                  <p>{p?.where}</p>
                </details>
              </section>
            );
          })}
      </div>
      <a
        href="https://www.rpgsite.net/feature/5479"
        target="_blank"
        rel="noreferrer"
      >
        RPG Site ↗
      </a>
    </>
  );
}
type Demon = [string, number, string, string];
function recipes(dlc: boolean) {
  const list = (db.list as Demon[]).filter((a) => dlc || !a[3].includes("DLC"));
  const special: Record<string, string[]> = db.special;
  const normal = list.filter(([n]) => !special[n]);
  const choices = db.races.map((r) => normal.filter((a) => a[2] === r));
  const pairs = new Map<string, string[][]>(
    Object.entries(special)
      .filter(([, v]) => v.length)
      .map(([k, v]) => [k, [v]]),
  );
  const candidates = list.filter((a) => special[a[0]]?.length !== 0);
  for (let i = 0; i < candidates.length; i++)
    for (let j = 0; j < i; j++) {
      const [a, x, r] = candidates[i],
        [b, y, s] = candidates[j];
      if (
        [special.Alice, special.Shiva, special.Ardha].some(
          (pair) => pair.includes(a) && pair.includes(b),
        )
      )
        continue;
      const u = db.races.indexOf(r),
        v = db.races.indexOf(s),
        avg = (x + y) / 2;
      const pool =
        choices[
          r === s
            ? u
            : db.races.indexOf(db.table[Math.max(u, v)]?.[Math.min(u, v)])
        ];
      const result =
        r === s
          ? pool?.filter(([n, l]) => l < avg && n !== a && n !== b).at(-1)
          : pool?.find((d) => d[1] > avg);
      if (result) {
        const name = result[0];
        if (!pairs.has(name)) pairs.set(name, []);
        pairs.get(name)!.push([b, a]);
      }
    }
  return { list, pairs };
}
function FusionTool() {
  const { en, twins } = useGuide();
  const [dlc, change] = useState(true),
    [q, set] = useState("Jack Frost"),
    [ingredient, filter] = useState("");
  const { list, pairs } = useMemo(() => recipes(dlc), [dlc]);
  const norm = (s: string) => s.replace(/[^a-z0-9]/gi, "").toLowerCase();
  const found = list
    .map(([name, l, r, req]) => ({
      name,
      l,
      r,
      req,
      combos: (pairs.get(name) || []).filter((pair) =>
        pair.some((n) => norm(n).includes(norm(ingredient))),
      ),
    }))
    .filter(
      (d) => norm(d.name).includes(norm(q)) && (!ingredient || d.combos.length),
    );
  return (
    <>
      <div className="rail">
        <input
          aria-label="Persona"
          value={q}
          placeholder={en ? "Result" : "Hasil"}
          onChange={(e) => set(e.target.value)}
        />
        <input
          value={ingredient}
          placeholder={en ? "Ingredient" : "Bahan"}
          onChange={(e) => filter(e.target.value)}
        />
        <label>
          <input
            type="checkbox"
            checked={dlc}
            onChange={(e) => change(e.target.checked)}
          />{" "}
          DLC
        </label>
      </div>
      <p>
        {en
          ? "Base levels, regular and special fusions. Treasure Demon pairings are excluded. Check the Velvet Room preview for your DLC setup."
          : "Pakai level dasar, fusion biasa dan khusus. Kombinasi Treasure Demon belum termasuk. Cek preview Velvet Room sesuai DLC lo."}
      </p>
      {found.length === 0 &&
        (en
          ? "No matches. Clear one filter."
          : "Nggak ketemu. Kosongkan salah satu filter.")}
      {found.map(({ name, l, r, req, combos }) => {
        const twin = twins.find((t) => norm(t.result) === norm(name));
        return (
          <details key={name} open={found.length === 1 || undefined}>
            <summary>
              {name} · Lv. {l} · {r} ({combos.length})
            </summary>
            {req && <p>{req}</p>}
            {twin && (
              <p>
                Strength {twin.rank} · {twin.skill} — {twin.note}
              </p>
            )}
            {combos.length === 0 ? (
              <p>
                {en
                  ? "No regular recipe here. Check recruitment or the Registry."
                  : "Resep biasa nggak tersedia. Cek rekrutmen atau Registry."}
              </p>
            ) : (
              combos.map((pair) => <p key={pair.join()}>{pair.join(" + ")}</p>)
            )}
          </details>
        );
      })}
      <a
        target="_blank"
        rel="noreferrer"
        href="https://aqiu384.github.io/megaten-fusion-tool/p5r/personas"
      >
        Fusion data · aqiu384 ↗
      </a>
    </>
  );
}
function Recovery() {
  const { social, en } = useGuide(),
    { data } = useStore();
  const [stat, set] = useState(""),
    [time, choose] = useState("0");
  const order = social.items
    .slice()
    .sort((a, b) => (data.ranks[a.title] || 1) - (data.ranks[b.title] || 1));
  const it = order.find((t) => t.title === stat) || order[0];
  const actions: Record<string, string[][]> = {
    Knowledge: [
      ["Belajar di perpustakaan", "Study in the library"],
      [
        "TTS dulu, lalu belajar di Leblanc",
        "Crossword first, then study at Leblanc",
      ],
    ],
    Guts: [
      ["Uji klinis Takemi atau diner", "Takemi’s trials or the diner"],
      [
        "Big Bang Challenge atau The X Folders",
        "Big Bang Challenge or The X Folders",
      ],
    ],
    Proficiency: [
      ["Tantangan Big Bang Burger", "Big Bang Burger challenge"],
      ["Rakit lockpick di loteng", "Craft lockpicks upstairs"],
    ],
    Charm: [
      ["Kerja di 777", "Work at 777"],
      ["Berendam di Yongen", "Bathhouse in Yongen"],
    ],
    Kindness: [
      ["Kerja di Rafflesia", "Work at Rafflesia"],
      [
        "Pupuk tanaman lalu bersihkan Leblanc",
        "Feed the plant and clean Leblanc",
      ],
    ],
  };
  return (
    <>
      <div className="rail">
        <select value={stat} onChange={(e) => set(e.target.value)}>
          <option value="">{en ? "Lowest stat" : "Stat terendah"}</option>
          {order.map((t) => (
            <option key={t.title}>{t.title}</option>
          ))}
        </select>
        <select value={time} onChange={(e) => choose(e.target.value)}>
          <option value="0">Daytime</option>
          <option value="1">Evening</option>
        </select>
      </div>
      <b>
        {it.title} · {data.ranks[it.title] || 1}/5
      </b>
      <p>{actions[it.title][+time][+en]}</p>
      <p>{it.parts.join(" ")}</p>
      <p>
        {en
          ? "Swap out an optional hangout. Keep Palace deadlines and Maruki’s rank 9 first. If you missed November 17 below rank 9, reload an earlier save."
          : "Tukar satu hangout opsional. Dahulukan tenggat Palace dan Maruki rank 9. Kalau lewat 17 November dan rank masih kurang, muat save sebelumnya."}
      </p>
    </>
  );
}
function CaseTools({ c, tab }: { c: number; tab: number }) {
  const { games, en } = useGuide(),
    { data, set } = useStore();
  const g = games[1],
    ch = g.chapters[c],
    base = catalogs.en.games[1].chapters[c];
  const [q, search] = useState(""),
    [selected, pick] = useState(-1);
  const matches = (s: string) =>
    s.toLowerCase().includes(q.toLowerCase().trim());
  const jump = (i: number) => (
    <a href={route(g, c, i)}>
      #{i + 1} · {ch.items[i].title}
    </a>
  );
  const steps = ch.items
    .map((it, i) => ({ ...it, i }))
    .filter(
      (it) =>
        /Trial|Sidang/.test(it.phase!) === (tab === 3) &&
        matches(it.title + " " + it.phase),
    );
  const evidence = Object.values(records.ev)
    .flatMap(([img, ...names]) =>
      names.map((name) => ({
        img,
        name,
        hits: base.items.flatMap((it, i) =>
          it.parts.some((l) =>
            l
              .split("*")
              .some(
                (part, j) =>
                  j % 2 === 1 &&
                  (part === name ||
                    part.endsWith(" " + name) ||
                    part.startsWith(name + " ") ||
                    part.startsWith(name + "’")),
              ),
          )
            ? [i]
            : [],
        ),
      })),
    )
    .filter((x) => x.hits.length && matches(x.name));
  return (
    <>
      <input
        type="search"
        placeholder={en ? "Search this case" : "Cari di kasus ini"}
        value={q}
        onChange={(e) => {
          search(e.target.value);
          pick(-1);
        }}
      />
      {tab === 1 && (
        <>
          <p>
            {en
              ? "Guide index. Some icons stand for an item type. Open a clue to see when to use it."
              : "Indeks panduan. Sebagian ikon mewakili jenis barang. Buka bukti buat lihat kapan dipakai."}
          </p>
          {evidence.map(({ img, name, hits }) => (
            <details key={name}>
              <summary>
                <img src={img} loading="lazy" alt="" />
                {name} · {hits.length}
              </summary>
              {hits.map((i) => (
                <div key={i}>
                  {jump(i)}
                  <p>
                    {ch.items[i].parts
                      .find((_, j) => base.items[i].parts[j]?.includes(name))
                      ?.replace(/[*!]/g, "") || ch.items[i].hint}
                  </p>
                </div>
              ))}
            </details>
          ))}
        </>
      )}
      {tab === 2 &&
        records.people[c]
          .filter((a) => matches(a[1]))
          .map(([img, n, id, eng]) => (
            <div className="profile" key={n}>
              <img src={img} alt="" loading="lazy" />
              <div>
                <b>{n}</b>
                <p>{en ? eng : id}</p>
              </div>
            </div>
          ))}
      {tab === 3 && (
        <>
          <select value={selected} onChange={(e) => pick(+e.target.value)}>
            <option value="-1">
              {en ? "Pick testimony" : "Pilih kesaksian"}
            </option>
            {steps.map((it) => (
              <option key={it.i} value={it.i}>
                {it.phase} · {it.title}
              </option>
            ))}
          </select>
          {selected >= 0 && (
            <>
              {jump(selected)}
              <p>{ch.items[selected].hint}</p>
              <details key={selected}>
                <summary>Press / Present</summary>
                {ch.items[selected].parts.map((l, i) => (
                  <p key={i}>
                    {l
                      .replace(/[*!]/g, "")
                      .split(/(Press(?: #\d+)?|Present|#\d+)/g)
                      .map((v, j) => (j % 2 ? <b key={j}>{v}</b> : v))}
                  </p>
                ))}
              </details>
            </>
          )}
        </>
      )}
      {tab === 4 &&
        steps.map(({ i, title, phase }) => {
          const k = itemKey(g, c, i);
          const actions = ch.items[i].parts.filter((x) => !x.startsWith("!"));
          const key = k + ":actions";
          const bits = data.done.includes(k)
            ? "1".repeat(actions.length)
            : data.marks[key] || "";
          const update = (v: string) =>
            set({
              done: [
                ...data.done.filter((x) => x !== k),
                ...(v === "1".repeat(actions.length) ? [k] : []),
              ],
              marks: { ...data.marks, [key]: v.includes("0") ? v : "" },
            });
          return (
            <div className="profile" key={k}>
              <input
                type="checkbox"
                aria-label={title}
                checked={data.done.includes(k)}
                onChange={(e) =>
                  update(
                    (e.target.checked ? "1" : "0").repeat(actions.length || 1),
                  )
                }
              />
              <div>
                <small>{phase}</small>
                <div>{jump(i)}</div>
                <p>{ch.items[i].hint}</p>
                {!!actions.length && (
                  <details>
                    <summary>
                      {en ? "Actions" : "Langkah"} ·{" "}
                      {bits.split("1").length - 1}/{actions.length}
                    </summary>
                    {actions.map((a, j) => (
                      <label
                        key={j}
                        style={{ display: "block", marginBlock: 12 }}
                      >
                        <input
                          type="checkbox"
                          checked={bits[j] === "1"}
                          onChange={(e) =>
                            update(
                              actions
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
                        />{" "}
                        {a.replace(/\*/g, "")}
                      </label>
                    ))}
                  </details>
                )}
              </div>
            </div>
          );
        })}
      {!(tab === 1
        ? evidence.length
        : tab === 2
          ? records.people[c].some((a) => matches(a[1]))
          : steps.length) && (
        <p>
          {en
            ? "No matching entries in this case."
            : "Nggak ada entri yang cocok di kasus ini."}
        </p>
      )}
      {tab <= 2 && (
        <a
          href="https://test.attorneyoffline.de/base/evidence/"
          target="_blank"
          rel="noreferrer"
        >
          Icons · Attorney Offline ↗
        </a>
      )}
    </>
  );
}
export function Toolbox({
  g,
  c,
  play,
}: {
  g: Game;
  c: number;
  play: () => void;
}) {
  const { en } = useGuide(),
    { data, set } = useStore();
  const [tab, open] = useState(-1);
  const royal = g.id === "royal";
  const labels = royal
    ? [
        "Overview",
        "Confidant Tracker",
        "Fusion Calculator",
        en ? "Recovery" : "Kejar jadwal",
      ]
    : [
        "Overview",
        "Court Record",
        en ? "Profiles" : "Profil",
        en ? "Testimony" : "Kesaksian",
        en ? "Investigation" : "Investigasi",
      ];
  return (
    <div className="kit">
      <div className="rail">
        {labels.map((t, i) => (
          <button
            aria-expanded={tab === i}
            key={i}
            onClick={() => open(tab === i ? -1 : i)}
          >
            {t}
            <ChevronDown size={14} />
          </button>
        ))}
        {g.chapters[c].type !== "topic" && (
          <button onClick={play}>▶ Play Mode</button>
        )}
        <button
          aria-pressed={data.protect}
          onClick={() =>
            set({
              protect: !data.protect,
              ...(!data.protect ? { hints: true } : {}),
            })
          }
        >
          {en ? "Hide spoilers" : "Sembunyikan spoiler"} ·{" "}
          {data.protect ? "ON" : "OFF"}
        </button>
      </div>
      {tab >= 0 && (
        <div className="tray" key={tab}>
          <h3>
            {labels[tab]} · {g.chapters[c].name}
          </h3>
          {tab === 0 ? (
            <Overview g={g} c={c} />
          ) : royal ? (
            tab === 1 ? (
              <Tracker />
            ) : tab === 2 ? (
              <FusionTool />
            ) : (
              <Recovery />
            )
          ) : (
            <CaseTools c={c} tab={tab} />
          )}
        </div>
      )}
    </div>
  );
}
import { editionAt } from "../../library";
export function Overview({ g, c }: { g: Game; c: number }) {
  const { en } = useGuide(),
    e = editionAt(g, c);
  return (
    <>
      <p>{metadata(e.key, en).summary || e.desc[en ? "en" : "id"]}</p>
      <p>PC · Switch · PlayStation · Xbox</p>
      <b>
        {en
          ? "Rough story time · Guide difficulty"
          : "Perkiraan waktu cerita · Kesulitan panduan"}
      </b>
      <p>
        {g.id === "royal"
          ? "95–120"
          : c < 5
            ? "18–25"
            : c < 9
              ? "15–22"
              : "20–28"}{" "}
        {en ? "hours" : "jam"} ·{" "}
        {g.id === "royal"
          ? en
            ? "Tight schedule"
            : "Jadwal ketat"
          : en
            ? "Moderate · Puzzle solving"
            : "Sedang · Logika"}
      </p>
      <p>
        {g.id === "royal" ? "Royal" : "Phoenix Wright Trilogy"} · Guide ·{" "}
        {metadata(e.key, en).version || "v2 · 2026-12-22"}
      </p>
    </>
  );
}
