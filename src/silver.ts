import raw from "./silver.json" with { type: "json" }
export type Cost = Record<string, number>
export type Agent = {
  id: string
  name: string
  star: number
  identity: string
  element: string
  weapon: string
  role: string
  tier: string
  art: string
  pic: string
  stats: number[][]
  motives: string[][]
  sets: string[][]
  epi: string[][]
  statOrder: string[]
  order: number[]
  mats: Cost[]
  costs: Cost[]
  nodes: {
    level: number
    skill: number
    cost: Cost
    oz: number
    label: string
  }[]
  skills: string[][]
  scale: string[][][]
  teams: string[][][]
  cat: string[]
}
type Motive = {
  bonus: string
  star: number
  hp: number
  atk: number
  img: string
  free?: string
}
export const { chars, gear, items } = raw as unknown as {
  chars: Record<string, Agent>
  gear: Record<string, Motive>
  items: Record<string, string>
}
export const all = Object.values(chars).sort(
  (a, b) => b.star - a.star || a.name.localeCompare(b.name),
)
export const base = "#/gacha/silver-palace"
export const types = [
  "Basic Attack",
  "Skill",
  "Ultimate",
  "Tactical Assault",
  "Passive",
]
export const tiers = ["SS", "S", "A", "B", "C"]
export const roles = (c: Agent) =>
  c.role.endsWith("Striker") ? "DPS" : c.role.split(" ").at(-1)!
export const colors: Record<string, string> = {
  Ignis: "#ef633f",
  Glacies: "#53c5e8",
  Alba: "#e2b356",
  Gravitas: "#b387f8",
  Fulmen: "#738bff",
  Ferrugo: "#eb7697",
  Radiatio: "#5bc6ac",
}
export const skillPrices = [
  3750, 7500, 14000, 20000, 30000, 37500, 47500, 65000, 75000,
]
export const gates = [2, 2, 3, 3, 4, 4, 5, 5, 6]
export const levels = [1, 20, 30, 40, 50, 60, 70, 80]
export const brackets = [
  // INS, Ounces, concentrate, local specialty, drop grade, drop count, break fee
  [93650, 22480, 0, 0, 0, 0, 0],
  [140500, 39720, 1, 3, 1, 3, 6000],
  [326000, 96240, 2, 5, 2, 3, 18000],
  [590000, 171600, 4, 10, 2, 5, 30000],
  [828750, 258900, 8, 15, 3, 5, 60000],
  [1157500, 373800, 12, 25, 3, 8, 96000],
  [1635000, 536400, 20, 35, 4, 5, 144000],
]
export function plan(
  c: Agent,
  from: number,
  to: number,
  methods: number[],
  nodes: boolean,
  current: number[] = [],
  unlocked: number[] = [],
) {
  let ins = 0,
    levelCost = 0,
    breakCost = 0,
    methodCost = 0,
    nodeCost = 0
  const breaks: Cost = {},
    skills: Cost = {},
    names = Object.keys(c.mats[1])
  const add = (obj: Cost, key: string, n: number) => {
    if (n) obj[key] = (obj[key] || 0) + n
  }
  for (const [xp, cash, ess, local, grade, drop, fee] of brackets.slice(
    from,
    to,
  )) {
    ins += xp
    levelCost += cash
    breakCost += fee
    add(breaks, names[0], ess)
    add(breaks, names[grade], drop)
    add(breaks, names[5], local)
  }
  const max = 1 + gates.filter((x) => x <= to - 1).length
  for (const [index, rank] of methods.entries()) {
    for (let r = (current[index] ?? 1) - 1; r < Math.min(max, rank) - 1; r++) {
      for (const [name, n] of Object.entries(c.costs[r])) add(skills, name, n)
      methodCost += skillPrices[r]
    }
  }
  if (nodes)
    for (const [index, n] of c.nodes.entries()) {
      if (n.level > levels[to] || unlocked.includes(index)) continue
      nodeCost += n.oz
      for (const [key, value] of Object.entries(n.cost)) add(skills, key, value)
    }
  return {
    ins,
    max,
    levelCost,
    breakCost,
    methodCost,
    nodeCost,
    breaks,
    skills,
    total: levelCost + breakCost + methodCost + nodeCost,
  }
}
export const notes: Record<string, [string, string]> = {
  cinderella: [
    "Masuk lewat Tactical Assault. Lakukan empat serangan Basic, lalu tahan Skill sampai Overheat 120. Tahan Basic untuk melepas serangan bermuatan. Saat musuh stun, aktifkan Ultimate dan ulangi kombo Basic selama 12 detik.",
    "Switch in with Tactical Assault. Land four basics, then hold Skill to reach 120 Overheat. Hold Basic to cash it in. Use Ultimate on a stunned enemy and repeat your basic combo during the 12-second window.",
  ],
  bentham: [
    "Pakai Basic sampai Funds mencapai 40. Aktifkan Skill lalu lepas Charged Attack. Tetap di dalam lingkaran untuk menyelesaikan kombo.",
    "Build 40 Funds with basics, use Skill and charge an attack. Stay inside the circle to finish the combo.",
  ],
  "cynthia-ii": [
    "Masuk lewat Tactical Assault untuk mengisi Fluffiness. Langsung pakai Skill supaya tim dapat buff, lalu lanjutkan empat hit Basic.",
    "Switch in with Tactical Assault to fill Fluffiness. Use Skill right away for the team buff, then land four basics.",
  ],
  cordelia: [
    "Kejar musuh pakai Skill, kemudian selesaikan rangkaian Basic supaya kecepatan gergaji naik. Setelah musuh stun, ganti ke DPS.",
    "Close the gap with Skill, finish your basic strings to speed up the chainsaw and hand the stun window to your DPS.",
  ],
  lorin: [
    "Gunakan Skill saat Street Smarts mencapai 60. Kumpulkan dua Combat Instinct lalu tahan Skill untuk pukulan berat.",
    "Use Skill at 60 Street Smarts. Build two Combat Instinct stacks and hold Skill for the heavy punch.",
  ],
  alf: [
    "Masuk dengan enam peluru lewat Tactical Assault. Gunakan Skill dan tembak sampai peluru khusus penuh, lalu tahan Basic.",
    "Enter with six rounds from Tactical Assault. Use Skill and shoot until your special rounds fill, then hold Basic.",
  ],
  firtho: [
    "Selesaikan enam serangan Basic. Tahan Skill sampai delapan stack untuk buff ATK tim. Lepaskan untuk memulihkan HP.",
    "Land six basics. Hold Skill for eight stacks to buff team ATK, then release it to heal.",
  ],
  argos: [
    "Masuk lewat Tactical Assault dan lanjutkan Basic hingga punya enam Bubbles. Gunakan Skill sebelum DPS Glacies masuk.",
    "Switch in with Tactical Assault and build six Bubbles with basics. Cast Skill before your Glacies DPS takes over.",
  ],
  "captain-kaboom": [
    "Mulai dengan Tactical Assault untuk 60 Pressure. Pakai Skill lalu tahan Basic sampai tahap ketiga untuk mempercepat stun.",
    "Start with Tactical Assault for 60 Pressure. Cast Skill and charge Basic to stage three to build stun quickly.",
  ],
  detective: [
    "Masuk lewat Tactical Assault. Selesaikan lima serangan Basic, sambung Skill lalu Charged Attack. Tahan Skill saat Gravity Overdrive penuh.",
    "Enter with Tactical Assault, chain five basics into Skill and follow with a charged hit. Hold Skill at full Gravity Overdrive.",
  ],
  feys: [
    "Aktifkan mode tembak dengan Skill. Tekan Basic enam kali sampai Snooze penuh, lalu tekan lagi untuk memberi tim perisai.",
    "Start shooting with Skill. Tap Basic six times to fill Snooze and tap again to shield the team.",
  ],
  gratia: [
    "Gunakan Tactical Assault lalu lima Basic. Tekan Skill saat serangan kelima untuk memberi perisai sebelum ganti karakter.",
    "Use Tactical Assault and five basics. Hit Skill during the fifth strike to shield the team before switching.",
  ],
  grimm: [
    "Masuk lewat Tactical Assault. Tekan Skill dua kali dalam sepuluh detik supaya musuh menerima lebih banyak damage Fulmen.",
    "Switch in with Tactical Assault. Use Skill twice within ten seconds to make enemies take more Fulmen damage.",
  ],
  gucia: [
    "Mulai lewat Tactical Assault. Pakai Charged Attack untuk mengisi Zeal, lalu tahan Skill sebelum berganti ke penyerang Alba.",
    "Start with Tactical Assault. Charge an attack to build Zeal, then hold Skill before switching to an Alba attacker.",
  ],
  morgane: [
    "Gunakan Skill, lalu selesaikan lima Basic. Tahan Basic saat Torment penuh untuk menaikkan Resonance CRIT. Pakai Ultimate sebelum ganti.",
    "Use Skill, then finish five basics. Hold Basic at full Torment for Resonance CRIT. Use Ultimate before switching.",
  ],
  "red-rose": [
    "Masuk dengan Tactical Assault untuk enam Rose Petals. Pakai Skill lalu tahan Basic untuk menaikkan damage tim sebelum DPS masuk.",
    "Enter with Tactical Assault for six Rose Petals. Use Skill and hold Basic for a team buff before your DPS takes over.",
  ],
  rex: [
    "Lakukan empat Basic, gunakan Skill dua kali saat Rage cukup, lalu manfaatkan Volt Charge. Simpan Ultimate untuk mengisi Rage saat rendah.",
    "Land four basics, use Skill twice when you have enough Rage, then spend Volt Charge. Save Ultimate for when Rage is low.",
  ],
  skink: [
    "Gabungkan Tactical Assault dan empat Basic untuk enam dart. Tahan Skill agar tim mendapat buff, lalu gunakan Ultimate.",
    "Combine Tactical Assault and four basics for six darts. Hold Skill for the team buff, then use Ultimate.",
  ],
  susan: [
    "Gunakan Tactical Assault untuk buff tim. Saat Single Delivery mencapai enam, pakai Skill lalu tahan Skill untuk Joint Delivery.",
    "Switch in with Tactical Assault for the team buff. At six Single Delivery stacks, use Skill and then hold it for Joint Delivery.",
  ],
  tinsley: [
    "Sambung Tactical Assault dengan Basic dan kumpulkan tiga tembakan. Pakai Skill lalu aktifkan Ultimate saat Piercing Gaze mencapai 12.",
    "Follow Tactical Assault with basics to build three shots. Fire Skill and use Ultimate at 12 Piercing Gaze stacks.",
  ],
}
export const motiveNotes: Record<string, [string, string]> = {
  "Burning Stone": [
    "Basic menumpuk bonus Ignis. Ultimate langsung memberi sepuluh stack dan membuka bonus CRIT DMG.",
    "Basics stack Ignis damage. Ultimate grants all ten stacks and activates the CRIT DMG bonus.",
  ],
  "Little Red Riding Hood": [
    "Gunakan Ultimate sebelum rentetan serangan supaya stack ATK naik selama kombo.",
    "Open with Ultimate so ATK stacks build throughout your combo.",
  ],
  "Toiling Bees": [
    "Setelah Ultimate, Basic mendapat bonus damage selama 16 detik. Cocok untuk seluruh durasi Quenched.",
    "Ultimate buffs basics for 16 seconds, covering the entire Quenched window.",
  ],
  Office: [
    "Skill memberi bonus Glacies hingga 3 stack. Bentham bisa pakai bonus ini, Cinderella hanya dapat tambahan ATK.",
    "Skill stacks Glacies damage up to 3 times. Bentham gets the full effect. Cinderella only gets the ATK boost.",
  ],
  "Burned to Cinders": [
    "Masuk lewat Tactical Assault untuk memicu bonus Ignis. Bisa diambil dari misi Epilogue.",
    "Enter with Tactical Assault to trigger bonus Ignis damage. Available from the Epilogue quest.",
  ],
  Formalism: [
    "Menambah Break DMG. Dodge memberi tambahan damage Fulmen untuk Lorin.",
    "Adds Break DMG. Dodge also gives Lorin extra Fulmen damage.",
  ],
  Curiosity: [
    "Gunakan Skill untuk meningkatkan damage Ignis selama 16 detik.",
    "Use Skill to buff Ignis damage for 16 seconds.",
  ],
  Adolescence: [
    "Menghabiskan stamina menumpuk bonus Ignis hingga enam kali.",
    "Spend stamina to stack the Ignis bonus up to six times.",
  ],
  "Would-Be Adult": [
    "Serangan bermuatan menumpuk bonus Radiatio. Paling berguna untuk Captain Kaboom.",
    "Charged hits build Radiatio damage, especially useful for Captain Kaboom.",
  ],
  "Hatching Fledgling": [
    "Bonus ATK dan damage Skill tanpa menunggu kondisi khusus.",
    "Boosts ATK and Skill damage without a setup.",
  ],
  "Blade Wind": [
    "Jaga HP tetap penuh untuk mempertahankan bonus damage.",
    "Stay at full HP to keep the damage bonus.",
  ],
  Cinderella: [
    "Damage naik saat HP target di bawah separuh. Lebih terasa di akhir pertarungan.",
    "Increases damage against targets below half HP. Best late in a fight.",
  ],
  "Undying Flesh": [
    "Gunakan Skill untuk mengaktifkan bonus damage selama 20 detik.",
    "Use Skill to start a 20-second damage buff.",
  ],
  "Hunted Hunter": [
    "Jaga kombo Basic supaya bonus damage lima detik terus aktif.",
    "Keep landing basics to refresh the five-second damage buff.",
  ],

  Chivalry: [
    "Pasang perisai untuk menaikkan ATK tim dan mempercepat pengisian Ultimate.",
    "Grant a shield to boost team ATK and charge everyone’s Ultimate faster.",
  ],
  "Unrecognised Gear": [
    "Buka dengan Charged Attack untuk bonus Break. Hit dari Skill juga menambah damage Alba.",
    "Open with a charged hit for more Break damage. Skill hits also build Alba damage.",
  ],
  "Clever Tricks": [
    "Tim mengisi Ultimate lebih cepat sejak awal. Saat pemakai mendapat perisai, ATK tim ikut naik.",
    "Your team charges Ultimates faster from the start. Getting a shield adds a team ATK buff.",
  ],
  "Entwined Fates": [
    "Masuk lewat Tactical Assault untuk bonus 18% damage selama 20 detik.",
    "Switch in with Tactical Assault for 18% more damage over the next 20 seconds.",
  ],
  "Heart Rate": [
    "Heal tiga kali untuk menumpuk bonus ATK dan pengisian Ultimate tim.",
    "Heal three times to stack team ATK and Ultimate charge speed.",
  ],
  Resurrection: [
    "Ultimate lebih cepat terisi di menit pertama. Cocok buat pertarungan singkat.",
    "Get extra Ultimate charge speed for the first minute. Handy in short fights.",
  ],
  "Silent Rain": [
    "Pakai Skill dua kali untuk menaikkan damage Gravitas tim sampai 6%.",
    "Use Skill twice to raise the team’s Gravitas damage by up to 6%.",
  ],
  "Wild Ones": [
    "Beri teman perisai untuk menaikkan ATK tim 5% selama 50 detik.",
    "Shield a teammate to give the party 5% ATK for 50 seconds.",
  ],
  Doppelganger: [
    "Masuk lewat Tactical Assault untuk bonus Gravitas. Pakai Skill beruntun untuk menumpuk bonus damage.",
    "Start with Tactical Assault for more Gravitas damage. Chain skills to stack the general damage buff.",
  ],
  Ordinance: [
    "Masuk lewat Tactical Assault dan tetap di arena untuk memaksimalkan CRIT Multiplier Resonance.",
    "Enter with Tactical Assault and stay on the field for the full Resonance CRIT multiplier.",
  ],
  "Peter Pan": [
    "Langsung pakai Skill setelah Tactical Assault. Satu dari empat stack bonus hilang tiap 4 detik.",
    "Fire your Skill right after Tactical Assault. One of the four bonus stacks expires every 4 seconds.",
  ],
  Lucidity: [
    "Selama di arena, pemakai dapat 15% ATK. Ultimate juga lebih cepat terisi.",
    "Gain 15% ATK while on the field and charge Ultimate faster.",
  ],
  "Stolen Silver": [
    "Picu damage Resonance dulu untuk membuka bonus damage 18% selama 10 detik.",
    "Trigger Resonance damage first to get an 18% damage boost for 10 seconds.",
  ],
  "Buried Coffin": [
    "Mulai kombo dengan Ultimate untuk bonus ATK 18% selama 16 detik.",
    "Start your combo with Ultimate for 18% more ATK over 16 seconds.",
  ],
  "Mechanical Creations": [
    "Pakai Skill sebelum ganti ke DPS. Tim dapat 5% ATK selama 50 detik.",
    "Use Skill before swapping to your DPS. The team gets 5% ATK for 50 seconds.",
  ],
  "Scaled Sojourner": [
    "Ultimate memberi tim 6% damage Radiatio selama 50 detik. Pilih kalau penyerangmu pakai Radiatio.",
    "Ultimate gives the party 6% more Radiatio damage for 50 seconds. Pair it with a Radiatio attacker.",
  ],
  Bloodbath: [
    "Tactical Assault memperkuat Ignis pemakai. Dua kali Skill memberi tim hingga 20% damage Ignis.",
    "Tactical Assault boosts your Ignis damage. Cast Skill twice to give the team up to 20% more Ignis damage.",
  ],
  "Snow White": [
    "Pakai Ultimate sebelum DPS masuk untuk memberi tim 8% ATK selama 50 detik.",
    "Cast Ultimate before switching to your DPS for a 50-second team buff of 8% ATK.",
  ],
  "Empty Armour": [
    "Tactical Assault memberi empat stack. Teman yang masuk lewat Tactical Assault memakai satu stack untuk bonus ATK.",
    "Tactical Assault gives four stacks. Each ally who switches in with Tactical Assault spends a stack for extra ATK.",
  ],
  "Fine Stitches": [
    "Pilih kalau bisa memberi heal. Setiap heal memicu bonus ATK tim 5% selama 50 detik.",
    "Pick this if you can heal. Each heal triggers a 5% team ATK boost for 50 seconds.",
  ],
  "Ivory Tower": [
    "Sambung Tactical Assault dengan Skill untuk memberi tim dua stack, total 6% ATK.",
    "Follow Tactical Assault with Skill to grant two stacks for 6% team ATK.",
  ],
  Bullet: [
    "Setelah Tactical Assault, langsung serang. Bonus damage 10% hanya bertahan 6 detik.",
    "Attack right after Tactical Assault. The 10% damage bonus only lasts 6 seconds.",
  ],
  "Little Mermaid": [
    "Gunakan Tactical Assault dan Ultimate untuk bonus ATK tim hingga 8%.",
    "Use Tactical Assault and Ultimate to raise team ATK by up to 8%.",
  ],
  "Love and Death": [
    "Tactical Assault memberi bonus Ferrugo. Setiap hit Skill menambah ATK tim hingga total 10%.",
    "Tactical Assault boosts Ferrugo. Skill hits build up to 10% extra team ATK.",
  ],
  Prosperity: [
    "Serang lima kali untuk memberi tim 5% ATK. Ganti ke DPS setelah stack penuh.",
    "Deal five hits for 5% team ATK, then swap to your DPS.",
  ],
  Daydream: [
    "Tactical Assault menaikkan ATK pemakai. Gunakan Ultimate untuk memberi seluruh tim 10% ATK.",
    "Tactical Assault buffs your own ATK. Cast Ultimate to grant 10% ATK to the whole party.",
  ],
  "Sleeping Beauty": [
    "Masuk lewat Tactical Assault untuk memberi anggota lain 8% damage selama 50 detik.",
    "Enter with Tactical Assault to give your teammates 8% more damage for 50 seconds.",
  ],
  Duplicity: [
    "Pastikan Ultimate kena musuh. Tiap hit memberi tim 3% ATK hingga dua stack.",
    "Make sure Ultimate connects. Each hit gives the team 3% ATK for up to two stacks.",
  ],
  "Festival Drinks": [
    "Aktifkan Ultimate sebelum ganti karakter untuk memberi tim 5% ATK selama 50 detik.",
    "Cast Ultimate before switching for 5% team ATK over 50 seconds.",
  ],
  Flashbulb: [
    "Pakai Skill dua kali untuk memberi tim hingga 6% damage Fulmen.",
    "Cast Skill twice to add up to 6% Fulmen damage for the whole team.",
  ],
  Soulless: [
    "Minta DPS masuk lewat Tactical Assault. Bonus ATK naik tiap detik sampai 5%.",
    "Bring your DPS in with Tactical Assault. The ATK bonus builds each second up to 5%.",
  ],
}
const ultimateBuff: [string, string] = [
  "Setelah Ultimate, semua anggota tim menghasilkan 8% lebih banyak damage selama 50 detik.",
  "Cast Ultimate for 8% more team damage over the next 50 seconds.",
]
export const passives: Record<string, [string, string]> = {
  cinderella: [
    "Selama Quenched aktif, ATK Cinderella naik 12%. Manfaatkan 12 detik ini untuk menyerang terus.",
    "Cinderella gains 12% ATK in Quenched. Keep attacking through the 12-second window.",
  ],
  bentham: [
    "Tactical Assault memberi 6% ATK. Skill menambah hingga 6% lagi. Resonance Glacies juga kena dua kali ekstra.",
    "Tactical Assault gives 6% ATK. Skills add up to 6% more, and Glacies Resonance lands two extra hits.",
  ],
  "cynthia-ii": [
    "Sir Toast bisa menahan satu serangan tiap 10 detik.",
    "Sir Toast can block one hit every 10 seconds.",
  ],
  cordelia: [
    "Jaga Chainsaw Speed di 40 atau lebih agar Basic juga memicu serangan Ignis. Stun memberi 20 Reactor Energy tiap 24 detik.",
    "Keep Chainsaw Speed at 40 or higher for an extra Ignis hit on each basic. Stuns restore 20 Reactor Energy once every 24 seconds.",
  ],
  lorin: [
    "Setelah pakai Skill, manfaatkan bonus Break DMG 12% selama 5 detik. Stun bisa mengembalikan 20 Reactor Energy tiap 24 detik.",
    "Follow up your Skill within 5 seconds for 12% more Break damage. Stuns restore 20 Reactor Energy once every 24 seconds.",
  ],
  alf: [
    "Masuk Zeroth Shell dengan minimal 5 Reserve Ammo. Skill jadi 20% lebih kuat selama 4 detik. Efisiensi Resonance juga naik 40%.",
    "Enter Zeroth Shell with at least 5 Reserve Ammo for 20% more Skill damage over 4 seconds. Resonance Efficiency also increases by 40%.",
  ],
  firtho: [
    "Serum mengurangi damage masuk 15%. Tim dapat tambahan 30% Ultimate Charge Efficiency. Basic memberi 4 Reactor Energy tiap 0,5 detik.",
    "Serum reduces incoming damage by 15%. Team Ultimate Charge Efficiency rises by 30%, and basic hits grant 4 Reactor Energy every 0.5 seconds.",
  ],
  argos: ultimateBuff,
  grimm: ultimateBuff,
  "captain-kaboom": [
    "Habiskan Pressure untuk menaikkan Break DMG 12% selama 8 detik. Stun memberi 20 Reactor Energy tiap 24 detik.",
    "Spend Pressure for 12% more Break damage over 8 seconds. Stunning restores 20 Reactor Energy once every 24 seconds.",
  ],
  detective: [
    "Serangan Skill yang ditahan menambah ATK 6% selama 10 detik. Kena dua kali untuk bonus penuh 12%.",
    "Land a held Skill for 6% ATK over 10 seconds. Hit twice for the full 12%.",
  ],
  feys: [
    "Stress Relief menaikkan ATK tim 8% selama 50 detik. Tim juga dapat 30% Ultimate Charge Efficiency. Basic memberi 4 Reactor Energy tiap 0,5 detik.",
    "Stress Relief grants the team 8% ATK for 50 seconds. The party gains 30% Ultimate Charge Efficiency. Basic hits grant 4 Reactor Energy every 0.5 seconds.",
  ],
  gratia: [
    "Tactical Assault menambah 12% Max HP Gratia selama 50 detik. Tim dapat 45% Ultimate Charge Efficiency. Basic memberi 4 Reactor Energy tiap 0,5 detik.",
    "Tactical Assault raises Gratia’s Max HP by 12% for 50 seconds. Team Ultimate Charge Efficiency rises 45%. Basic hits grant 4 Reactor Energy every 0.5 seconds.",
  ],
  gucia: [
    "Sambungkan Tactical Assault ke Skill. Setiap stack Illumination memberi 6% ATK selama 10 detik, maksimal dua stack.",
    "Follow Tactical Assault with Skill for two Illumination stacks. Each grants 6% ATK for 10 seconds.",
  ],
  morgane: [
    "Picu Torment lewat Charged Attack untuk menambah Resonance CRIT tim 18% selama 50 detik.",
    "Trigger Torment with a charged hit for 18% extra team Resonance CRIT over 50 seconds.",
  ],
  "red-rose": [
    "Kenakan ledakan Rose Bloom ke musuh. Setiap hit menambah damage Ignis tim 2% selama 50 detik, maksimal lima stack.",
    "Land Rose Bloom explosions for 2% more team Ignis damage per stack. Build up to five stacks lasting 50 seconds.",
  ],
  rex: [
    "Hit Dual Truncheons menaikkan ATK 6% selama 16 detik, maksimal dua stack. Resonance Efficiency naik 40,8%.",
    "Dual Truncheons hits grant 6% ATK for 16 seconds, up to twice. Resonance Efficiency also rises by 40.8%.",
  ],
  skink: [
    "Tahan Skill agar seluruh tim menghasilkan 8% lebih banyak damage selama 50 detik.",
    "Hold Skill for 8% more team damage over the next 50 seconds.",
  ],
  susan: [
    "Tarik musuh untuk mengaktifkan Route Planning. Susan mendapat bonus damage 12% selama 5 detik.",
    "Pull an enemy to trigger Route Planning. Susan deals 12% more damage for 5 seconds.",
  ],
  tinsley: [
    "Masuk Artillery Form untuk menaikkan Break DMG 12% selama 20 detik. Stun memberi 20 Reactor Energy tiap 24 detik.",
    "Enter Artillery Form for 12% more Break damage over 20 seconds. Stuns grant 20 Reactor Energy every 24 seconds.",
  ],
}
